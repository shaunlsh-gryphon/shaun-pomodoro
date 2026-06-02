import React, { useState, useEffect } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Timer, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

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

export default function CountdownWidget({ portalContainer }) {
  const [countdowns, setCountdowns] = useState(loadCountdowns);
  const [addName, setAddName] = useState('');
  const [addDate, setAddDate] = useState('');
  const [adding, setAdding] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(countdowns));
  }, [countdowns]);

  // Refresh once per hour
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 3600000);
    return () => clearInterval(interval);
  }, []);

  const add = () => {
    if (!addName.trim() || !addDate) return;
    setCountdowns(prev => [...prev, { id: Date.now(), name: addName.trim(), date: addDate }]);
    setAddName('');
    setAddDate('');
    setAdding(false);
  };

  const remove = (id) => setCountdowns(prev => prev.filter(c => c.id !== id));

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-heading transition-all hover:opacity-80"
          style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.45)', border: '1px solid rgba(255,255,255,0.1)' }}
          title="Countdowns"
        >
          <Timer className="w-3.5 h-3.5" />
          Countdowns
          {countdowns.length > 0 && (
            <span style={{ color: 'rgba(255,255,255,0.6)' }}>{countdowns.length}</span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-72 p-4 space-y-3"
        style={{ background: 'rgba(10,10,14,0.97)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(16px)' }}
        container={portalContainer}
      >
        <p className="text-xs font-heading font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.35)' }}>
          Countdowns
        </p>

        <AnimatePresence>
          {countdowns.map(c => {
            const left = getTimeLeft(c.date);
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center justify-between py-2 px-3 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}
              >
                <div>
                  <p className="text-xs font-heading text-white/80">{c.name}</p>
                  <p className="text-base font-mono font-bold mt-0.5" style={{ color: left ? 'rgba(255,255,255,0.9)' : 'rgba(255,100,100,0.7)' }}>
                    {left || 'Passed'}
                  </p>
                </div>
                <button onClick={() => remove(c.id)} className="p-1.5 rounded-lg hover:opacity-60 transition-opacity">
                  <Trash2 className="w-3.5 h-3.5" style={{ color: 'rgba(255,255,255,0.3)' }} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {countdowns.length === 0 && !adding && (
          <p className="text-xs font-heading text-center py-3" style={{ color: 'rgba(255,255,255,0.2)' }}>
            No countdowns yet.
          </p>
        )}

        <AnimatePresence>
          {adding && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2 overflow-hidden"
            >
              <input
                autoFocus
                value={addName}
                onChange={e => setAddName(e.target.value)}
                placeholder="Event name..."
                className="w-full px-3 py-2 rounded-lg text-xs font-heading text-white placeholder:text-white/25 outline-none"
                style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)' }}
                onKeyDown={e => e.key === 'Enter' && add()}
              />
              <input
                type="date"
                value={addDate}
                onChange={e => setAddDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs font-heading text-white outline-none"
                style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', colorScheme: 'dark' }}
              />
              <div className="flex gap-2">
                <button
                  onClick={add}
                  className="flex-1 py-2 rounded-lg text-xs font-heading font-semibold text-white transition-all hover:opacity-80"
                  style={{ background: 'rgba(255,255,255,0.18)' }}
                >
                  Add
                </button>
                <button
                  onClick={() => { setAdding(false); setAddName(''); setAddDate(''); }}
                  className="px-3 py-2 rounded-lg text-xs font-heading transition-all hover:opacity-60"
                  style={{ color: 'rgba(255,255,255,0.4)' }}
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!adding && (
          <button
            onClick={() => setAdding(true)}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-heading transition-all hover:opacity-80"
            style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.45)', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            <Plus className="w-3.5 h-3.5" />
            Add Countdown
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
}
