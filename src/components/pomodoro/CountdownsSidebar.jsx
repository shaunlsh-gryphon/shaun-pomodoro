import React, { useState, useEffect } from 'react';

const STORAGE_KEY = 'pomodoro-countdowns';

function loadCountdowns() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; }
}

function getTimeLeft(targetDate) {
  const now = new Date();
  const target = new Date(targetDate);
  let diff = target - now;
  if (diff <= 0) return null;

  const years = Math.floor(diff / (1000 * 60 * 60 * 24 * 365));
  diff -= years * (1000 * 60 * 60 * 24 * 365);
  const months = Math.floor(diff / (1000 * 60 * 60 * 24 * 30));
  diff -= months * (1000 * 60 * 60 * 24 * 30);
  const weeks = Math.floor(diff / (1000 * 60 * 60 * 24 * 7));
  diff -= weeks * (1000 * 60 * 60 * 24 * 7);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  const parts = [];
  if (years > 0) parts.push(`${years}y`);
  if (months > 0) parts.push(`${months}mo`);
  if (weeks > 0) parts.push(`${weeks}w`);
  if (days > 0 || parts.length === 0) parts.push(`${days}d`);
  return parts.join(' ');
}

export default function CountdownsSidebar() {
  const [countdowns, setCountdowns] = useState(loadCountdowns);

  // Sync when storage changes (e.g. CountdownWidget adds one)
  useEffect(() => {
    const onStorage = () => setCountdowns(loadCountdowns());
    window.addEventListener('storage', onStorage);
    // Also poll every 5s so changes from same tab show up
    const interval = setInterval(() => setCountdowns(loadCountdowns()), 5000);
    return () => { window.removeEventListener('storage', onStorage); clearInterval(interval); };
  }, []);

  if (countdowns.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-xs font-heading uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.25)', textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}>
        Countdowns
      </p>
      {countdowns.map(c => {
        const left = getTimeLeft(c.date);
        return (
          <div
            key={c.id}
            className="flex items-center justify-between px-3 py-2 rounded-xl"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <div>
              <p className="text-xs font-heading" style={{ color: 'rgba(255,255,255,0.5)', textShadow: '0 1px 3px rgba(0,0,0,0.7)' }}>
                {c.name}
              </p>
              <p className="text-sm font-mono font-bold" style={{ color: left ? 'rgba(255,255,255,0.9)' : 'rgba(255,100,100,0.7)', textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
                {left || 'Passed'}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}