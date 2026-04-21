from fastapi import FastAPI, Depends, HTTPException, status, Query
from fastapi.middleware.cors import CORSMiddleware
from datetime import timedelta, datetime, timezone, date as dt_date
from typing import List, Optional
import os

from .database import users_collection, progress_collection, get_roadmap_data
from .models import UserCreate, UserLogin, Token, ProgressUpdate
from .auth import (
    create_access_token,
    verify_password,
    ACCESS_TOKEN_EXPIRE_MINUTES,
    get_password_hash,
    get_current_user,
)

app = FastAPI(title="DSA Roadmap API")

# In production, set FRONTEND_URL env var to your Vercel domain
_frontend_url = os.environ.get("FRONTEND_URL", "")
_origins = [_frontend_url] if _frontend_url else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _get_user_today(tz_offset_minutes: Optional[int] = None) -> str:
    """Return today's date string in the user's local timezone.

    Args:
        tz_offset_minutes: The user's timezone offset from UTC **in minutes**
            (same sign as JavaScript's getTimezoneOffset, which is
            *negative* for IST, etc.  We negate it to build the
            proper UTC offset.)
    """
    if tz_offset_minutes is not None:
        # JS getTimezoneOffset() returns minutes *behind* UTC,
        # e.g. IST (+05:30) → -330.  We negate to get the real offset.
        user_tz = timezone(timedelta(minutes=-tz_offset_minutes))
    else:
        user_tz = timezone.utc
    return datetime.now(user_tz).strftime("%Y-%m-%d")


async def _update_streak(username: str, tz_offset_minutes: Optional[int] = None) -> dict:
    """Recalculate and persist the streak for *username*.

    Called on every login **and** every progress save so that even a
    single problem-mark on a new calendar day bumps the streak.

    Returns the updated streak fields so callers can return them.
    """
    today = _get_user_today(tz_offset_minutes)
    progress = await progress_collection.find_one({"username": username})

    if not progress:
        # First-time – create a bare progress document
        doc = {
            "username": username,
            "completed_levels": [],
            "streak": 1,
            "last_active_date": today,
            "max_streak": 1,
            "total_days_active": 1,
        }
        await progress_collection.insert_one(doc)
        return {"streak": 1, "max_streak": 1, "total_days_active": 1}

    last_date = progress.get("last_active_date", "")
    current_streak = progress.get("streak", 0)
    max_streak = progress.get("max_streak", 0)
    total_days = progress.get("total_days_active", 0)

    if last_date == today:
        # Already counted today – no change needed
        return {
            "streak": current_streak,
            "max_streak": max_streak,
            "total_days_active": total_days,
        }

    # --- new calendar day ---
    try:
        last = dt_date.fromisoformat(last_date)
        now = dt_date.fromisoformat(today)
        diff = (now - last).days
        if diff == 1:
            current_streak += 1
        elif diff > 1:
            current_streak = 1
        else:
            # diff <= 0 can happen with tz edge-cases; treat as same day
            return {
                "streak": current_streak,
                "max_streak": max_streak,
                "total_days_active": total_days,
            }
    except (ValueError, TypeError):
        current_streak = 1

    total_days += 1
    max_streak = max(max_streak, current_streak)

    await progress_collection.update_one(
        {"username": username},
        {"$set": {
            "streak": current_streak,
            "last_active_date": today,
            "max_streak": max_streak,
            "total_days_active": total_days,
        }},
    )

    return {
        "streak": current_streak,
        "max_streak": max_streak,
        "total_days_active": total_days,
    }


@app.post("/api/signup", response_model=Token)
async def signup(user: UserCreate):
    existing_user = await users_collection.find_one({"username": user.username})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered"
        )

    hashed_password = get_password_hash(user.password)
    new_user = {
        "username": user.username,
        "hashed_password": hashed_password
    }
    await users_collection.insert_one(new_user)

    today = _get_user_today()
    # Initialize progress for the user with streak tracking
    await progress_collection.insert_one({
        "username": user.username,
        "completed_levels": [],
        "streak": 1,
        "last_active_date": today,
        "max_streak": 1,
        "total_days_active": 1,
    })

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}


@app.post("/api/login", response_model=Token)
async def login(user: UserLogin):
    db_user = await users_collection.find_one({"username": user.username})
    if not db_user or not verify_password(user.password, db_user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Update streak on login (use UTC as fallback; frontend will also
    # update streak with proper tz on every progress save)
    await _update_streak(user.username)

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}


@app.get("/api/roadmap")
async def get_roadmap(current_user: dict = Depends(get_current_user)):
    data = get_roadmap_data()
    return data


@app.get("/api/progress")
async def get_progress(current_user: dict = Depends(get_current_user)):
    progress = await progress_collection.find_one({"username": current_user["username"]})
    if not progress:
        return {"completed_levels": [], "streak": 0, "max_streak": 0, "total_days_active": 0}
    return {
        "completed_levels": progress.get("completed_levels", []),
        "streak": progress.get("streak", 0),
        "max_streak": progress.get("max_streak", 0),
        "total_days_active": progress.get("total_days_active", 0),
    }


@app.post("/api/progress")
async def update_progress(update: ProgressUpdate, current_user: dict = Depends(get_current_user)):
    username = current_user["username"]

    # Update streak FIRST — this ensures marking a problem on a new day
    # always bumps the streak, even without a fresh login.
    streak_info = await _update_streak(username, update.timezone_offset)

    await progress_collection.update_one(
        {"username": username},
        {"$set": {"completed_levels": update.level_ids}},
        upsert=True,
    )

    return {
        "status": "success",
        "completed_levels": update.level_ids,
        **streak_info,
    }
