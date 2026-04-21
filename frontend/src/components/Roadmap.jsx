import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Check, LogOut, Trophy, Flame, X, Zap } from 'lucide-react';
import API_BASE from '../api';

/* ── Constants ── */
const COLORS = [
  '#fc6c85','#4db8ff','#b161f3','#51d960','#ffd034',
  '#ff8c42','#42e6f5','#e84393','#00b894','#fdcb6e',
  '#6c5ce7','#e17055','#00cec9','#fab1a0','#a29bfe',
  '#55efc4','#fd79a8','#74b9ff','#ffeaa7','#81ecec',
];
const PER_ROW = 5;

/* ── Confetti Particle Component ── */
const Confetti = ({ onDone }) => {
  const particles = useMemo(() =>
    Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: Math.random() * 8 + 4,
      delay: Math.random() * 0.4,
      duration: Math.random() * 1.5 + 1.5,
      rotation: Math.random() * 720 - 360,
      shape: Math.random() > 0.5 ? 'circle' : 'rect',
    })),
  []);

  useEffect(() => {
    const timer = setTimeout(onDone, 3000);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="fixed inset-0 z-[200] pointer-events-none overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: '40vh', x: `${p.x}vw`, opacity: 1, rotate: 0, scale: 1 }}
          animate={{ y: '-20vh', opacity: 0, rotate: p.rotation, scale: 0.3 }}
          transition={{ duration: p.duration, delay: p.delay, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            width: p.size,
            height: p.shape === 'rect' ? p.size * 1.5 : p.size,
            backgroundColor: p.color,
            borderRadius: p.shape === 'circle' ? '50%' : '2px',
          }}
        />
      ))}
      {/* Big flash */}
      <motion.div
        initial={{ opacity: 0.6 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        className="absolute inset-0 bg-white"
      />
    </div>
  );
};

/* ── Floating Side Decorations ── */
const FloatingDecor = () => {
  const items = useMemo(() => {
    const emojis = ['⭐','💎','🔥','✨','🎯','💡','🚀','⚡','🏆','🎮','📚','💻','🧠','🎯','✅'];
    return Array.from({ length: 24 }, (_, i) => ({
      id: i,
      emoji: emojis[i % emojis.length],
      left: i % 2 === 0 ? `${Math.random() * 15}%` : `${85 + Math.random() * 15}%`,
      top: `${(i / 24) * 100}%`,
      size: Math.random() * 14 + 14,
      duration: Math.random() * 6 + 4,
      delay: Math.random() * 5,
      drift: Math.random() * 30 - 15,
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {items.map((item) => (
        <motion.div
          key={item.id}
          className="absolute select-none"
          style={{ left: item.left, top: item.top, fontSize: item.size, opacity: 0.12 }}
          animate={{
            y: [0, item.drift, -item.drift, 0],
            x: [0, -item.drift * 0.5, item.drift * 0.5, 0],
            rotate: [0, 10, -10, 0],
            scale: [1, 1.1, 0.95, 1],
          }}
          transition={{ duration: item.duration, delay: item.delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          {item.emoji}
        </motion.div>
      ))}
      {/* Subtle floating orbs */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={`orb-${i}`}
          className="absolute rounded-full"
          style={{
            width: 80 + i * 30,
            height: 80 + i * 30,
            left: i % 2 === 0 ? '-40px' : 'auto',
            right: i % 2 !== 0 ? '-40px' : 'auto',
            top: `${15 + i * 15}%`,
            background: `radial-gradient(circle, ${COLORS[i * 3 % COLORS.length]}20, transparent)`,
          }}
          animate={{
            y: [0, 20, -20, 0],
            scale: [1, 1.15, 0.9, 1],
          }}
          transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
};

/* ── Roadmap Component ── */
const Roadmap = () => {
  const [topics, setTopics] = useState([]);
  const [completedLevels, setCompletedLevels] = useState([]);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [celebrationTopic, setCelebrationTopic] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { navigate('/login'); return; }
    (async () => {
      try {
        const h = { Authorization: `Bearer ${token}` };
        const [r, p] = await Promise.all([
          axios.get(`${API_BASE}/api/roadmap`, { headers: h }),
          axios.get(`${API_BASE}/api/progress`, { headers: h }),
        ]);
        setTopics(r.data);
        setCompletedLevels(p.data.completed_levels || []);
        setStreak(p.data.streak || 0);
        setMaxStreak(p.data.max_streak || 0);
      } catch (err) {
        if (err.response?.status === 401) { localStorage.removeItem('token'); navigate('/login'); }
      } finally { setLoading(false); }
    })();
  }, [navigate]);

  const toggleLevel = useCallback(async (levelId) => {
    const isSolved = completedLevels.includes(levelId);
    const next = isSolved ? completedLevels.filter(id => id !== levelId) : [...completedLevels, levelId];
    setCompletedLevels(next);

    // Check if a topic just got fully completed
    if (!isSolved) {
      for (const topic of topics) {
        const topicIds = topic.levels.map(l => l.id);
        if (topicIds.includes(levelId)) {
          const allDone = topicIds.every(id => next.includes(id));
          if (allDone) {
            setShowConfetti(true);
            setCelebrationTopic(topic.title);
            setTimeout(() => setCelebrationTopic(null), 3500);
          }
          break;
        }
      }
    }

    try {
      const token = localStorage.getItem('token');
      const tzOffset = new Date().getTimezoneOffset();
      const res = await axios.post(`${API_BASE}/api/progress`, { level_ids: next, timezone_offset: tzOffset }, { headers: { Authorization: `Bearer ${token}` } });
      // Update streak from backend response
      if (res.data.streak !== undefined) setStreak(res.data.streak);
      if (res.data.max_streak !== undefined) setMaxStreak(res.data.max_streak);
    } catch { setCompletedLevels(completedLevels); }
  }, [completedLevels, topics]);

  const totalLevels = useMemo(() => topics.reduce((a, t) => a + t.levels.length, 0), [topics]);
  const pct = totalLevels > 0 ? Math.round((completedLevels.length / totalLevels) * 100) : 0;

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0c1222' }}>
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 animate-pulse">Loading your quest map...</p>
      </div>
    </div>
  );

  const renderBubbles = (topic, tIdx) => {
    const color = COLORS[tIdx % COLORS.length];
    const rows = [];
    for (let i = 0; i < topic.levels.length; i += PER_ROW) rows.push(topic.levels.slice(i, i + PER_ROW));

    return rows.map((row, rIdx) => {
      const rev = rIdx % 2 === 1;
      const ordered = rev ? [...row].reverse() : row;

      return (
        <div key={`${topic.id}-r${rIdx}`}>
          {rIdx > 0 && (
            <div className="flex justify-center">
              <motion.div
                className="w-0.5 h-6"
                style={{ background: `linear-gradient(to bottom, ${color}50, ${color}25)` }}
                animate={{ scaleY: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
          )}
          <div className={`flex items-center gap-1.5 sm:gap-2.5 justify-center py-1 ${rev ? 'flex-row-reverse' : ''}`}>
            {ordered.map((level, lIdx) => {
              const solved = completedLevels.includes(level.id);
              const idx = rIdx * PER_ROW + (rev ? row.length - 1 - lIdx : lIdx);

              return (
                <motion.button
                  key={level.id}
                  initial={{ opacity: 0, scale: 0.3, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: idx * 0.02, type: 'spring', stiffness: 250 }}
                  whileHover={{ scale: 1.2, y: -6, zIndex: 20 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedLevel({ ...level, topic, tIdx, color })}
                  className="relative group"
                  title={level.title}
                >
                  {solved && (
                    <motion.div
                      className="absolute inset-0 rounded-full"
                      style={{ background: `radial-gradient(circle, #10b98150 0%, transparent 70%)`, transform: 'scale(2)' }}
                      animate={{ opacity: [0.4, 0.8, 0.4] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}

                  <div
                    className={`relative w-11 h-11 sm:w-[52px] sm:h-[52px] rounded-full flex items-center justify-center border-[3px] transition-all
                      ${solved ? 'border-emerald-300/60' : 'border-white/15'}`}
                    style={{
                      background: solved
                        ? 'linear-gradient(135deg, #10b981, #34d399)'
                        : `linear-gradient(135deg, ${color}, ${color}aa)`,
                      boxShadow: solved
                        ? '0 0 20px #10b98160, 0 4px 15px rgba(0,0,0,0.4)'
                        : `0 0 12px ${color}25, 0 4px 12px rgba(0,0,0,0.3)`,
                    }}
                  >
                    {solved
                      ? <Check size={16} className="text-white" strokeWidth={3} />
                      : <span className="text-white font-bold text-[11px] sm:text-xs drop-shadow">{idx + 1}</span>
                    }
                  </div>

                  {/* Hover tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-40">
                    <div className="bg-slate-900/95 border border-slate-600 text-white text-[9px] font-medium px-2 py-1 rounded-lg shadow-xl whitespace-nowrap max-w-[140px] truncate">
                      {level.title}
                    </div>
                  </div>
                </motion.button>
              );
            })}

            {/* Connecting dashes between bubbles */}
            {ordered.length > 1 && (
              <svg className="absolute inset-0 pointer-events-none z-[-1]" style={{ opacity: 0 }}>
                {/* invisible, just for alignment */}
              </svg>
            )}
          </div>
        </div>
      );
    });
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden" style={{
      background: 'linear-gradient(180deg, #0c1222 0%, #162447 20%, #1f4068 50%, #162447 80%, #0c1222 100%)',
    }}>
      {/* Floating decorations on sides */}
      <FloatingDecor />

      {/* Confetti */}
      <AnimatePresence>
        {showConfetti && <Confetti onDone={() => setShowConfetti(false)} />}
      </AnimatePresence>

      {/* Topic completion celebration banner */}
      <AnimatePresence>
        {celebrationTopic && (
          <motion.div
            initial={{ y: -80, opacity: 0, scale: 0.8 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -80, opacity: 0, scale: 0.8 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[150] bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 rounded-2xl shadow-2xl shadow-amber-500/40 flex items-center gap-3"
          >
            <span className="text-2xl">🎉</span>
            <div>
              <p className="font-black text-sm">TOPIC COMPLETED!</p>
              <p className="text-xs opacity-90">{celebrationTopic}</p>
            </div>
            <span className="text-2xl">🏆</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Header ── */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-[#0c1222]/80 border-b border-white/5 px-3 py-2.5">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <motion.div
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-md shadow-purple-500/40"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <Flame className="text-white" size={16} />
            </motion.div>
            <span className="font-black text-white hidden sm:inline">DSA Quest</span>
          </div>

          {/* Streak Badge */}
          <motion.div
            className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500/15 border border-orange-500/25 rounded-xl"
            animate={{ scale: [1, 1.03, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Zap size={14} className="text-orange-400" />
            <span className="text-xs font-black text-orange-400">{streak} day streak</span>
            {streak >= maxStreak && streak > 0 && (
              <span className="text-[9px] bg-orange-500/30 px-1 rounded text-orange-300 font-bold">BEST</span>
            )}
          </motion.div>

          {/* Progress bar */}
          <div className="flex items-center gap-2 flex-1 max-w-[160px] mx-3">
            <div className="flex-1 h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <motion.div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-green-400"
                initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1 }} />
            </div>
            <span className="text-[10px] font-bold text-emerald-400 whitespace-nowrap">{completedLevels.length}/{totalLevels}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1 px-2 py-1 bg-amber-500/15 border border-amber-500/25 rounded-lg">
              <Trophy size={11} className="text-amber-400" />
              <span className="text-[10px] font-bold text-amber-400">{pct}%</span>
            </div>
            <button onClick={() => { localStorage.removeItem('token'); navigate('/login'); }}
              className="p-1.5 text-slate-500 hover:text-red-400 transition-colors">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* ── Roadmap ── */}
      <main className="pt-20 pb-32 px-3 max-w-xl mx-auto relative z-10">
        {topics.map((topic, tIdx) => {
          const color = COLORS[tIdx % COLORS.length];
          const solved = topic.levels.filter(l => completedLevels.includes(l.id)).length;
          const allDone = solved === topic.levels.length;

          return (
            <div key={topic.id} className="mb-6">
              {/* Connecting line from previous topic */}
              {tIdx > 0 && (
                <div className="flex justify-center pb-2">
                  <motion.div
                    className="w-0.5 h-10 rounded-full"
                    style={{ background: `linear-gradient(to bottom, ${COLORS[(tIdx - 1) % COLORS.length]}40, ${color}60)` }}
                    animate={{ opacity: [0.4, 0.8, 0.4] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  />
                </div>
              )}

              {/* ── Topic Gate / World Banner ── */}
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: tIdx * 0.04 }}
                className="mx-auto mb-3"
              >
                <div className={`relative mx-auto max-w-[280px] rounded-2xl p-3 border-2 text-center overflow-hidden
                  ${allDone ? 'border-emerald-500/50' : 'border-white/8'}`}
                  style={{
                    background: allDone
                      ? 'linear-gradient(135deg, rgba(16,185,129,0.18), rgba(52,211,153,0.08))'
                      : `linear-gradient(135deg, ${color}12, ${color}06)`,
                  }}
                >
                  {/* Animated shimmer */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.03] to-transparent"
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                  />

                  <div className="text-xl mb-0.5">{topic.emoji || '⭐'}</div>
                  <h3 className="text-xs font-black text-white tracking-wide">{topic.title}</h3>
                  <div className="mt-1.5 flex items-center justify-center gap-2">
                    <div className="w-16 h-1.5 bg-slate-700/50 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${topic.levels.length > 0 ? (solved / topic.levels.length) * 100 : 0}%` }}
                        transition={{ duration: 0.8 }}
                        style={{ background: allDone ? '#10b981' : color }}
                      />
                    </div>
                    <span className="text-[9px] font-bold" style={{ color: allDone ? '#10b981' : color }}>
                      {solved}/{topic.levels.length}
                    </span>
                  </div>

                  {allDone && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-500/20 border border-emerald-500/30 rounded-full"
                    >
                      <Check size={8} className="text-emerald-400" />
                      <span className="text-[8px] font-bold text-emerald-400 uppercase tracking-wider">Completed ✨</span>
                    </motion.div>
                  )}
                </div>
              </motion.div>

              {/* ── Bubble Path ── */}
              {renderBubbles(topic, tIdx)}
            </div>
          );
        })}

        {/* End Trophy */}
        <motion.div
          className="flex flex-col items-center mt-10"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <motion.div
            className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center border-4 border-amber-300/50 shadow-2xl shadow-amber-500/40"
            animate={{ scale: [1, 1.05, 1], rotate: [0, 3, -3, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Trophy size={36} className="text-white drop-shadow-lg" />
          </motion.div>
          <p className="text-amber-400 font-black mt-3 text-sm tracking-wide">🎉 DSA MASTER 🎉</p>
          <p className="text-slate-500 text-xs mt-1">Complete all levels to claim the title!</p>
        </motion.div>
      </main>

      {/* ── Level Detail Modal ── */}
      <AnimatePresence>
        {selectedLevel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={() => setSelectedLevel(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 30 }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: selectedLevel.color }}>
                    {selectedLevel.topic.title}
                  </p>
                  <h3 className="text-lg font-bold text-white leading-tight">{selectedLevel.title}</h3>
                </div>
                <button onClick={() => setSelectedLevel(null)} className="p-1 text-slate-500 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              {selectedLevel.platform && (
                <div className="mb-5">
                  <span className={`text-xs font-bold uppercase px-2 py-1 rounded border
                    ${selectedLevel.platform === 'LeetCode' ? 'text-amber-400 border-amber-500/30 bg-amber-500/10' :
                      selectedLevel.platform === 'GeeksforGeeks' ? 'text-green-400 border-green-500/30 bg-green-500/10' :
                      'text-blue-400 border-blue-500/30 bg-blue-500/10'}`}>
                    {selectedLevel.platform}
                  </span>
                </div>
              )}

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => { toggleLevel(selectedLevel.id); setSelectedLevel(null); }}
                className={`w-full font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all
                  ${completedLevels.includes(selectedLevel.id)
                    ? 'bg-slate-800 text-orange-400 border border-orange-500/30 hover:bg-slate-700'
                    : 'bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-lg shadow-emerald-500/25'}`}
              >
                {completedLevels.includes(selectedLevel.id) ? '↩ Mark as Not Done' : '✓ Mark as Solved'}
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Roadmap;
