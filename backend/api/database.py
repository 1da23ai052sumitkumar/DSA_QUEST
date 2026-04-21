import os
import json
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

# Load .env from root project directory (dsa_road_map/.env)
# __file__ = backend/api/database.py -> dirname x2 = backend/ -> dirname x1 more = dsa_road_map/
root_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
load_dotenv(os.path.join(root_dir, ".env"))

# Read mongo URI - your .env uses "mondo_cluster" as the key
raw_uri = os.getenv("MONGODB_URI") or os.getenv("mondo_cluster", "mongodb://localhost:27017")

# Fix: if password contains '@' (like Sumit@dsa), it breaks the connection string parser.
# The URI has format: mongodb+srv://user:pass@host  -- if pass has '@', there are multiple '@' signs.
if raw_uri.count('@') > 1:
    # Split from the RIGHT so we keep the host part intact
    parts = raw_uri.rsplit('@', 1)
    # In the left part, encode the '@' inside the password
    parts[0] = parts[0].replace('@', '%40', parts[0].count('@'))
    # But we need to keep the protocol's :// intact - there's no @ there, so this is fine
    raw_uri = parts[0] + '@' + parts[1]

MONGODB_URI = raw_uri
print(f"[DB] Connecting to MongoDB...")
client = AsyncIOMotorClient(MONGODB_URI)
db = client.dsa_tracker

users_collection = db.users
progress_collection = db.progress

def get_roadmap_data():
    """Load the roadmap JSON file from the backend directory."""
    # When running from backend/ dir: __file__ is backend/api/database.py
    # os.path.dirname(os.path.dirname(__file__)) = backend/
    backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    json_path = os.path.join(backend_dir, "roadmap.json")

    if not os.path.exists(json_path):
        # Fallback: maybe roadmap.json is in the project root
        json_path = os.path.join(root_dir, "roadmap.json")

    try:
        with open(json_path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        print(f"[DB] Error loading roadmap data from {json_path}: {e}")
        return []
