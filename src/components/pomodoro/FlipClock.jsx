import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function FlipDigit({ value, prev }) {
  const changed = value !== prev;
  return (
    <div className="relative inline-flex flex-col items-center"
      style={{ width: '2.2rem', height: '3.2rem', perspective: '200px' }}>
      {/* Static bottom half (new value) */}
      <div className="w-full h-full flex items-center justify-center rounded-lg overflow-hidden"
        style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}>
        <span className="font-mono font-bold text-white" style={{ fontSize: '2rem', lineHeight: 1 }}>
          {value}
        </span>
      </div>

      {/* Flip animation overlay */}
      <AnimatePresence>
        {changed && (
          <motion.div
            key={value}
            className="absolute inset-0 flex items-center justify-center rounded-lg overflow-hidden"
            style={{
              background: 'rgba(255,255,255,0.12)',
              border: '1px solid rgba(255,255,255,0.15)',
              transformOrigin: 'center bottom',
              originX: '50%',
              originY: '100%',
            }}
            initial={{ rotateX: -90, opacity: 1 }}
            animate={{ rotateX: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <span className="font-mono font-bold text-white" style={{ fontSize: '2rem', lineHeight: 1 }}>
              {value}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FlipClock() {
  const [time, setTime] = useState(() => {
    const now = new Date();
    const h = now.getHours() % 12 || 12;
    const m = now.getMinutes();
    const ampm = now.getHours() >= 12 ? 'PM' : 'AM';
    return { h: String(h).padStart(2, '0'), m: String(m).padStart(2, '0'), ampm };
  });
  const [prev, setPrev] = useState(time);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const h = now.getHours() % 12 || 12;
      const m = now.getMinutes();
      const ampm = now.getHours() >= 12 ? 'PM' : 'AM';
      const next = { h: String(h).padStart(2, '0'), m: String(m).padStart(2, '0'), ampm };
      setPrev(t => t);
      setTime(prev => {
        setPrev(prev);
        return next;
      });
    };

    // Align to next minute boundary
    const now = new Date();
    const msToNext = (60 - now.getSeconds()) * 1000 - now.getMilliseconds();
    const initial = setTimeout(() => {
      tick();
      const interval = setInterval(tick, 60000);
      return () => clearInterval(interval);
    }, msToNext);

    return () => clearTimeout(initial);
  }, []);

  const dayName = new Date().toLocaleDateString('en-GB', { weekday: 'long' });

  return (
    <div className="flex flex-col items-center gap-1.5">
      <p className="text-xs font-heading uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.2)' }}>
        {dayName}
      </p>
      <div className="flex items-center gap-1.5">
        {/* Hours */}
        <div className="flex gap-0.5">
          <FlipDigit value={time.h[0]} prev={prev.h[0]} />
          <FlipDigit value={time.h[1]} prev={prev.h[1]} />
        </div>
        <span className="font-mono font-bold text-white/40 text-2xl -mt-1">:</span>
        {/* Minutes */}
        <div className="flex gap-0.5">
          <FlipDigit value={time.m[0]} prev={prev.m[0]} />
          <FlipDigit value={time.m[1]} prev={prev.m[1]} />
        </div>
        <span className="font-mono text-xs font-semibold self-end mb-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
          {time.ampm}
        </span>
      </div>
    </div>
  );
}