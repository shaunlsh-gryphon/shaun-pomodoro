import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import FlipClock from '../pomodoro/FlipClock';
import { RotateCcw, Maximize, Minimize } from 'lucide-react';
import { useFullscreenShortcut } from '@/hooks/useFullscreenShortcut';

export default function ExamTimer({ examName, durationSeconds, onReset }) {
  const [timeLeft, setTimeLeft] = useState(durationSeconds);
  const [isRunning, setIsRunning] = useState(true);
  const [done, setDone] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef(null);
  const startTimeRef = useRef(performance.now());
  const baseTimeRef = useRef(durationSeconds);
  const pausedAtRef = useRef(null); // performance.now() when paused
  useFullscreenShortcut(containerRef);

  // Auto-fullscreen on mount
  useEffect(() => {
    containerRef.current?.requestFullscreen?.().catch(() => {});
  }, []);

  // Tab title
  useEffect(() => {
    const hh = String(Math.floor(timeLeft / 3600)).padStart(2, '0');
    const mm = String(Math.floor((timeLeft % 3600) / 60)).padStart(2, '0');
    const ss = String(timeLeft % 60).padStart(2, '0');
    document.title = done ? `${examName} — Done` : `${hh}:${mm}:${ss} — ${examName}`;
  }, [timeLeft, done, examName]);

  // Wall-clock based interval — accurate even after tab switch
  useEffect(() => {
    if (!isRunning || done) return;

    const interval = setInterval(() => {
      const elapsed = (performance.now() - startTimeRef.current) / 1000;
      const next = Math.max(0, Math.round(baseTimeRef.current - elapsed));
      setTimeLeft(next);
      if (next <= 0) {
        clearInterval(interval);
        setIsRunning(false);
        setDone(true);
        // Save exam stats
        const prevCount = parseInt(localStorage.getItem('exam-count') || '0');
        localStorage.setItem('exam-count', String(prevCount + 1));
        const prevMins = parseInt(localStorage.getItem('exam-total-minutes') || '0');
        localStorage.setItem('exam-total-minutes', String(prevMins + Math.round(durationSeconds / 60)));
      }
    }, 500);

    return () => clearInterval(interval);
  }, [isRunning, done]);

  const handlePauseResume = () => {
    if (isRunning) {
      // Pause: snapshot how much time has elapsed so far
      pausedAtRef.current = performance.now();
      setIsRunning(false);
    } else {
      // Resume: shift startTime forward by the paused duration
      const pauseDuration = performance.now() - pausedAtRef.current;
      startTimeRef.current += pauseDuration;
      pausedAtRef.current = null;
      setIsRunning(true);
    }
  };

  // Fullscreen sync
  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  const hh = String(Math.floor(timeLeft / 3600)).padStart(2, '0');
  const mm = String(Math.floor((timeLeft % 3600) / 60)).padStart(2, '0');
  const ss = String(timeLeft % 60).padStart(2, '0');
  const progress = durationSeconds > 0 ? (durationSeconds - timeLeft) / durationSeconds : 0;

  return (
    <div ref={containerRef} className="flex-1 flex flex-col items-center justify-between min-h-screen bg-black px-6 py-8">
      {/* Top bar */}
      <div className="w-full flex items-center justify-between">
        <div>
          <p className="text-white/25 text-xs font-heading uppercase tracking-[0.3em] mb-0.5">Exam</p>
          <p className="text-white font-heading font-semibold text-lg">{examName}</p>
        </div>
        <div className="flex items-center gap-4">
          <FlipClock />
          <button
            onClick={toggleFullscreen}
            className="p-2.5 rounded-full transition-all hover:opacity-60"
            style={{ color: 'rgba(255,255,255,0.3)' }}
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Center — timer */}
      <div className="flex flex-col items-center gap-6">
        {done ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-4"
          >
            <p className="text-white/30 text-xs font-heading uppercase tracking-[0.3em]">Time's Up</p>
            <p className="font-heading font-bold text-white" style={{ fontSize: 'clamp(2rem, 6vw, 4rem)' }}>
              Pens down.
            </p>
            <p className="text-white/40 font-heading text-base">
              You've completed your {examName}.
            </p>
          </motion.div>
        ) : (
          <>
            <p className="text-white/25 text-xs font-heading uppercase tracking-widest">Time Remaining</p>
            <motion.p
              className="font-mono font-bold"
              style={{
                fontSize: 'clamp(4rem, 16vw, 11rem)',
                lineHeight: 1,
                letterSpacing: '-0.02em',
                color: timeLeft <= 300 ? '#f87171' : 'rgba(255,255,255,0.92)',
              }}
              animate={timeLeft <= 60 ? { opacity: [1, 0.6, 1] } : { opacity: 1 }}
              transition={timeLeft <= 60 ? { duration: 1, repeat: Infinity } : {}}
            >
              {hh}:{mm}:{ss}
            </motion.p>

            {/* Progress bar */}
            <div className="w-64 h-0.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ background: 'rgba(255,255,255,0.3)', width: `${progress * 100}%` }}
              />
            </div>
          </>
        )}
      </div>

      {/* Bottom controls */}
      <div className="flex items-center gap-4">
        {!done && (
          <button
            onClick={handlePauseResume}
            className="px-6 py-2.5 rounded-xl text-xs font-heading font-semibold text-white/60 transition-all hover:text-white"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            {isRunning ? 'Pause' : 'Resume'}
          </button>
        )}
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-heading font-semibold text-white/40 transition-all hover:text-white"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          New Exam
        </button>
      </div>
    </div>
  );
}
