import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSounds } from '@/hooks/useSounds';

const MODES = [
  { key: 'study', label: 'Study' },
  { key: 'shortBreak', label: 'Short Break' },
  { key: 'longBreak', label: 'Long Break' },
];

const SESSION_MESSAGES = [
  "Well done. Go drink some water.",
  "Breathe. Step outside for a moment.",
  "Great work. Wash your face — it resets.",
  "Session complete. Stand up and stretch.",
  "Done. Look at something far away for 20 seconds.",
  "Excellent focus. Rest your eyes.",
  "That was a solid session. Hydrate.",
  "Brain recharged. Take a slow breath.",
  "Nice. Roll your shoulders back.",
  "Session banked. Move your body.",
  "Well done. Close your eyes for 30 seconds.",
  "That's growth. Smile — you earned it.",
];

const LOCK_IN_MESSAGES = [
  "Break's over. Time to lock in.",
  "Rest complete. The work is waiting.",
  "Back to it. This is where growth happens.",
  "Enough rest. Let's make the next one count.",
  "Eyes forward. Mind sharp. Begin.",
  "Break done. Now go earn the next one.",
  "The timer doesn't wait. Neither should you.",
  "Refreshed and ready. Lock. In.",
];

function withAlpha(color, alphaHex) {
  if (typeof color === 'string' && /^#[0-9a-fA-F]{6}$/.test(color)) return color + alphaHex;
  return color || 'rgba(255,255,255,0.7)';
}

export default function Timer({ theme, durations, onSessionComplete, onStudySecond, onBreakSecond, onStudyBreakStart, autoStart }) {
  const [mode, setMode] = useState('study');
  const [timeLeft, setTimeLeft] = useState(durations.study * 60);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [sessions, setSessions] = useState(0);
  const [sessionMsg, setSessionMsg] = useState(null);
  const sessionsRef = useRef(0);

  // Wall-clock refs — immune to background tab throttling
  const startTimeRef = useRef(null);      // performance.now() when timer last started
  const baseSecondsRef = useRef(durations.study * 60); // seconds remaining when timer last started
  const intervalRef = useRef(null);

  const countdownBeepedRef = useRef(new Set());
  const sessionEndedRef = useRef(false);
  const breakWarnedRef = useRef(false);
  const lastStudySecondRef = useRef(null); // tracks last whole-second for onStudySecond
  const lastBreakSecondRef = useRef(null);
  const activeStudyLoggedRef = useRef(false);

  const { playClick, playPop, playCountdownTick, playBreakStart, playStudyStart, playBreakWarning } = useSounds();

  const accent = theme?.accent || 'rgba(255,255,255,0.7)';
  const themeText = theme?.text || '#FFFFFF';
  const mutedText = withAlpha(themeText, '88');

  // Helper: reset all per-session refs
  const resetRefs = () => {
    countdownBeepedRef.current = new Set();
    sessionEndedRef.current = false;
    breakWarnedRef.current = false;
    lastStudySecondRef.current = null;
    lastBreakSecondRef.current = null;
  };

  const logStudySession = () => {
    if (activeStudyLoggedRef.current) return sessionsRef.current;
    activeStudyLoggedRef.current = true;
    const next = sessionsRef.current + 1;
    sessionsRef.current = next;
    setSessions(next);
    return next;
  };

  // When durations change externally, reset current mode
  useEffect(() => {
    const total = durations[mode] * 60;
    baseSecondsRef.current = total;
    startTimeRef.current = null;
    setTimeLeft(total);
    setIsRunning(false);
    resetRefs();
  }, [durations]);

  // When mode changes, reset everything
  useEffect(() => {
    const total = durations[mode] * 60;
    baseSecondsRef.current = total;
    startTimeRef.current = null;
    setTimeLeft(total);
    resetRefs();
    if (mode === 'study') activeStudyLoggedRef.current = false;
    if (autoStart) {
      setTimeout(() => setIsRunning(true), 600);
    } else {
      setIsRunning(false);
    }
  }, [mode]);

  // Main tick loop — wall-clock based
  useEffect(() => {
    clearInterval(intervalRef.current);

    if (isRunning) {
      // Record wall-clock start
      if (startTimeRef.current === null) {
        startTimeRef.current = performance.now();
      }

      intervalRef.current = setInterval(() => {
        const elapsed = (performance.now() - startTimeRef.current) / 1000;
        const next = Math.max(0, Math.round(baseSecondsRef.current - elapsed));

        setTimeLeft(next);

        // onStudySecond — fire once per elapsed second
        if (mode === 'study') {
          const elapsedWhole = Math.floor(elapsed);
          if (elapsedWhole > 0 && lastStudySecondRef.current !== elapsedWhole) {
            lastStudySecondRef.current = elapsedWhole;
            logStudySession();
            onStudySecond?.();
          }
        } else {
          const elapsedWhole = Math.floor(elapsed);
          if (elapsedWhole > 0 && lastBreakSecondRef.current !== elapsedWhole) {
            lastBreakSecondRef.current = elapsedWhole;
            onBreakSecond?.();
          }
        }

        // 30s break warning
        if (mode !== 'study' && next === 30 && !breakWarnedRef.current) {
          breakWarnedRef.current = true;
          playBreakWarning();
        }

        // 5s countdown beeps
        if (next <= 5 && next > 0 && !countdownBeepedRef.current.has(next)) {
          countdownBeepedRef.current.add(next);
          playCountdownTick(next);
        }

        // Session ended
        if (next <= 0 && !sessionEndedRef.current) {
          sessionEndedRef.current = true;
          clearInterval(intervalRef.current);
          setIsRunning(false);
          startTimeRef.current = null;

          if (mode === 'study') {
            const loggedSessions = logStudySession();
            onSessionComplete?.();
            playBreakStart();
            const msg = SESSION_MESSAGES[Math.floor(Math.random() * SESSION_MESSAGES.length)];
            const xp = onStudyBreakStart?.() || 0;
            setSessionMsg({ text: msg, type: 'study', xp });
            const nextMode = loggedSessions % 4 === 0 ? 'longBreak' : 'shortBreak';
            setTimeout(() => setMode(nextMode), 600);
          } else {
            playStudyStart();
            const lockMsg = LOCK_IN_MESSAGES[Math.floor(Math.random() * LOCK_IN_MESSAGES.length)];
            setSessionMsg({ text: lockMsg, type: 'break' });
            setTimeout(() => setMode('study'), 600);
          }
        }
      }, 250); // poll 4x/sec — accurate but cheap
    } else {
      // Paused: snapshot current remaining time as new base
      if (startTimeRef.current !== null) {
        const elapsed = (performance.now() - startTimeRef.current) / 1000;
        baseSecondsRef.current = Math.max(0, Math.round(baseSecondsRef.current - elapsed));
        startTimeRef.current = null;
      }
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, mode]);

  const reset = useCallback(() => {
    playClick();
    setIsRunning(false);
    const total = durations[mode] * 60;
    baseSecondsRef.current = total;
    startTimeRef.current = null;
    setTimeLeft(total);
    resetRefs();
  }, [mode, durations]);

  const handleModeClick = (key) => {
    playPop();
    setMode(key);
  };

  const handlePlayPause = () => {
    playClick();
    setIsRunning(r => !r);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  // Document title
  useEffect(() => {
    const modeLabel = MODES.find(m => m.key === mode)?.label || '';
    const mm = String(minutes).padStart(2, '0');
    const ss = String(seconds).padStart(2, '0');
    document.title = isRunning ? `${mm}:${ss} — ${modeLabel}` : `Shaun Pomodoro`;
    return () => { document.title = 'Shaun Pomodoro'; };
  }, [minutes, seconds, mode, isRunning]);

  return (
    <div className="flex flex-col items-center gap-6 w-full relative">
      {/* Session end overlay */}
      <AnimatePresence>
        {sessionMsg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center cursor-pointer"
            style={{ backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', background: sessionMsg?.type === 'break' ? 'rgba(0,0,0,0.82)' : 'rgba(0,0,0,0.75)' }}
            onClick={() => setSessionMsg(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="text-center px-8"
            >
              <p className="text-sm font-heading uppercase tracking-[0.4em] mb-6" style={{ color: withAlpha(themeText, '66') }}>
                {sessionMsg?.type === 'break' ? 'Break Complete' : 'Session Complete'}
              </p>
              <p className="font-heading font-bold leading-tight"
                style={{
                  fontSize: 'clamp(2rem, 5vw, 4.5rem)',
                  maxWidth: '16ch',
                  color: sessionMsg?.type === 'break' ? themeText : themeText,
                  textShadow: sessionMsg?.type === 'break' ? `0 0 40px ${accent}55` : 'none',
                }}>
                {sessionMsg?.text}
              </p>
              {sessionMsg?.xp > 0 && (
                <p className="text-amber-200/90 text-lg font-mono mt-6">+{sessionMsg.xp} xp banked</p>
              )}
              <p className="text-sm font-heading mt-10 tracking-wider" style={{ color: withAlpha(themeText, '44') }}>tap anywhere to continue</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mode Tabs */}
      <div className="flex rounded-full p-1 gap-1" style={{ background: 'rgba(255,255,255,0.07)' }}>
        {MODES.map((m) => (
          <button
            key={m.key}
            onClick={() => handleModeClick(m.key)}
            className="relative px-5 py-2 rounded-full text-sm font-heading font-medium transition-all duration-300"
            style={{
              color: mode === m.key ? themeText : withAlpha(themeText, '66'),
              background: mode === m.key ? accent + '44' : 'transparent',
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Time Display */}
      <div className="flex flex-col items-center justify-center py-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center"
          >
            <span
              style={{
                fontSize: 'clamp(5.5rem, 16vw, 11rem)',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                lineHeight: 1,
                fontFamily: 'var(--font-heading)',
                color: themeText,
                textShadow: '0 4px 24px rgba(0,0,0,0.6)',
              }}
            >
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
            <span
              className="text-xs font-heading uppercase tracking-[0.4em] mt-4"
              style={{ color: mutedText, textShadow: '0 2px 8px rgba(0,0,0,0.8)' }}
            >
              {MODES.find(m => m.key === mode)?.label}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-8">
        <button
          onClick={reset}
          className="p-3 rounded-full transition-all duration-200 hover:opacity-60"
          style={{ color: withAlpha(themeText, '99') }}
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        <button
          onClick={handlePlayPause}
          className="w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 hover:opacity-90 active:scale-95"
          style={{
            background: accent + '22',
            border: `1.5px solid ${accent}66`,
          }}
        >
          {isRunning
            ? <Pause className="w-7 h-7" style={{ color: themeText }} />
            : <Play className="w-7 h-7 ml-1" style={{ color: themeText }} />
          }
        </button>

        <div className="w-11 h-11" />
      </div>

      {/* Session dots */}
      <div className="flex items-center gap-2.5">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="rounded-full transition-all duration-500"
            style={{
              width: i < (sessions % 4) ? '9px' : '7px',
              height: i < (sessions % 4) ? '9px' : '7px',
              background: i < (sessions % 4) ? themeText : withAlpha(themeText, '22'),
            }}
          />
        ))}
        <span className="text-xs font-heading ml-2" style={{ color: withAlpha(themeText, '66'), textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
          {sessions} logged
        </span>
      </div>
    </div>
  );
}
