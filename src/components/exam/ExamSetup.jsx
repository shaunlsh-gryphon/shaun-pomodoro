import React, { useState } from 'react';
import { motion } from 'framer-motion';

function parseHHMM(val) {
  // Accepts h:mm, hh:mm, or plain minutes
  const parts = val.split(':');
  if (parts.length === 2) {
    const h = parseInt(parts[0]) || 0;
    const m = parseInt(parts[1]) || 0;
    return h * 3600 + m * 60;
  }
  const mins = parseInt(val) || 0;
  return mins * 60;
}

export default function ExamSetup({ onStart }) {
  const containerRef = React.useRef(null);
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) { setError('Please enter the exam name.'); return; }
    const secs = parseHHMM(duration);
    if (secs <= 0) { setError('Please enter a valid duration (e.g. 2:30 for 2h 30m).'); return; }
    containerRef.current?.requestFullscreen?.().catch(() => {});
    onStart({ name: name.trim(), durationSeconds: secs });
  };

  return (
    <div ref={containerRef} className="flex-1 flex flex-col items-center justify-center px-6 py-12"
      style={{ background: '#000', minHeight: '100vh' }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md space-y-8"
      >
        <div>
          <p className="text-white/30 text-xs font-heading uppercase tracking-[0.3em] mb-2">Exam Mode</p>
          <h1 className="text-4xl font-heading font-bold text-white" style={{ fontStyle: 'italic' }}>
            Set Up Your Exam
          </h1>
          <p className="text-white/40 text-sm font-heading mt-2">
            A 3-minute prep countdown will begin before your exam timer starts.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-heading uppercase tracking-widest text-white/40">Exam Name</label>
            <input
              autoFocus
              value={name}
              onChange={e => { setName(e.target.value); setError(''); }}
              placeholder="e.g. Chemistry Paper 2"
              className="w-full px-4 py-3 rounded-xl text-sm font-heading text-white placeholder:text-white/20 outline-none"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-heading uppercase tracking-widest text-white/40">
              Duration — <span className="normal-case">h:mm format (e.g. 2:30 = 2h 30m)</span>
            </label>
            <input
              value={duration}
              onChange={e => { setDuration(e.target.value); setError(''); }}
              placeholder="1:30"
              className="w-full px-4 py-3 rounded-xl text-sm font-mono text-white placeholder:text-white/20 outline-none"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}
            />
          </div>

          {error && (
            <p className="text-red-400 text-xs font-heading">{error}</p>
          )}

          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="w-full py-4 rounded-xl font-heading font-semibold text-base tracking-wide text-white transition-all"
            style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.25)' }}
          >
            Okay — Start Prep Countdown
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
