import React from 'react';
import { motion } from 'framer-motion';

const DIARY_KEY = 'pomodoro-diary';

function loadDiary() {
  try { return JSON.parse(localStorage.getItem(DIARY_KEY)) || []; } catch { return []; }
}

function parseDateLabel(label) {
  try {
    const y = new Date().getFullYear();
    const d = new Date(label + ' ' + y);
    return isNaN(d) ? new Date(label + ' ' + (y - 1)) : d;
  } catch { return null; }
}

function computeBadges({ history, totalXP, totalTasksDone, examCount, level }) {
  const badges = [];

  const totalMins = history.reduce((s, d) => s + (d.focusMinutes || 0), 0);
  const activeDays = history.filter(d => (d.focusMinutes || 0) >= 6).length;
  const streak = (() => {
    let count = 0;
    for (const d of [...history].reverse()) {
      if ((d.focusMinutes || 0) >= 6) count++; else break;
    }
    return count;
  })();

  const diaryEntries = loadDiary();

  // Early Bird — any session started before 9am (check diary entries)
  const earlyEntry = diaryEntries.find(e => new Date(e.timestamp).getHours() < 9);
  // Early Bird — exam completed before 9am
  const examEarlyCount = (() => { try { return parseInt(localStorage.getItem('exam-early-count') || '0'); } catch { return 0; } })();

  const ALL_BADGES = [
    {
      id: 'first_session',
      emoji: '🌱',
      name: 'First Step',
      desc: 'Completed your first study session',
      earned: activeDays >= 1,
      color: '#4ade80',
    },
    {
      id: 'early_bird',
      emoji: '🌅',
      name: 'Early Bird',
      desc: 'Wrote a diary entry or studied before 9 AM',
      earned: !!earlyEntry || examEarlyCount > 0,
      color: '#fbbf24',
    },
    {
      id: 'marathoner',
      emoji: '🏃',
      name: 'Marathoner',
      desc: 'Accumulated 4+ hours of focus in a single day',
      earned: history.some(d => (d.focusMinutes || 0) >= 240),
      color: '#f87171',
    },
    {
      id: 'scholar',
      emoji: '🎓',
      name: 'Scholar',
      desc: 'Completed 10 exams',
      earned: examCount >= 10,
      color: '#60a5fa',
    },
    {
      id: 'centurion',
      emoji: '💯',
      name: 'Centurion',
      desc: 'Completed 100 tasks',
      earned: totalTasksDone >= 100,
      color: '#a78bfa',
    },
    {
      id: 'consistent',
      emoji: '🔥',
      name: 'On Fire',
      desc: '7-day study streak',
      earned: streak >= 7,
      color: '#fb923c',
    },
    {
      id: 'night_owl',
      emoji: '🦉',
      name: 'Night Owl',
      desc: 'Studied past midnight (diary entry after 12 AM)',
      earned: diaryEntries.some(e => new Date(e.timestamp).getHours() === 0 || new Date(e.timestamp).getHours() >= 23),
      color: '#818cf8',
    },
    {
      id: 'philosopher',
      emoji: '📖',
      name: 'Philosopher',
      desc: 'Wrote 20+ diary entries',
      earned: diaryEntries.length >= 20,
      color: '#2dd4bf',
    },
    {
      id: 'level_10',
      emoji: '⚔️',
      name: 'Veteran',
      desc: 'Reached Level 10',
      earned: level >= 10,
      color: '#e879f9',
    },
    {
      id: 'centurion_hours',
      emoji: '⏱️',
      name: 'Time Lord',
      desc: '100+ total hours of focus',
      earned: totalMins >= 6000,
      color: '#f59e0b',
    },
    {
      id: 'month_streak',
      emoji: '📅',
      name: 'Ironclad',
      desc: '30-day study streak',
      earned: streak >= 30,
      color: '#64748b',
    },
    {
      id: 'deep_work',
      emoji: '🧠',
      name: 'Deep Worker',
      desc: 'Accumulated 50+ total hours of focus',
      earned: totalMins >= 3000,
      color: '#38bdf8',
    },
  ];

  return ALL_BADGES;
}

export default function BadgesPanel({ history, totalXP, totalTasksDone, examCount, level }) {
  const badges = computeBadges({ history, totalXP, totalTasksDone, examCount, level });
  const earned = badges.filter(b => b.earned);
  const locked = badges.filter(b => !b.earned);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.1 }}
      className="rounded-2xl px-6 py-5"
      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)' }}
    >
      <p className="text-white/35 text-xs font-heading uppercase tracking-wider mb-4">
        Badges — {earned.length}/{badges.length}
      </p>

      {earned.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-5">
          {earned.map(b => (
            <motion.div
              key={b.id}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center gap-1 px-3 py-2.5 rounded-xl"
              style={{ background: b.color + '15', border: `1px solid ${b.color}35`, minWidth: '80px' }}
              title={b.desc}
            >
              <span style={{ fontSize: '1.6rem', lineHeight: 1 }}>{b.emoji}</span>
              <p className="text-xs font-heading font-semibold text-center" style={{ color: b.color }}>{b.name}</p>
              <p className="text-white/30 text-xs font-heading text-center leading-tight" style={{ fontSize: '0.65rem' }}>{b.desc}</p>
            </motion.div>
          ))}
        </div>
      )}

      {locked.length > 0 && (
        <>
          <p className="text-white/20 text-xs font-heading uppercase tracking-wider mb-3">Locked</p>
          <div className="flex flex-wrap gap-2">
            {locked.map(b => (
              <div
                key={b.id}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
                title={b.desc}
              >
                <span style={{ fontSize: '1rem', filter: 'grayscale(1)', opacity: 0.3 }}>{b.emoji}</span>
                <div>
                  <p className="text-white/25 text-xs font-heading">{b.name}</p>
                  <p className="text-white/15 font-heading leading-tight" style={{ fontSize: '0.6rem' }}>{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </motion.div>
  );
}