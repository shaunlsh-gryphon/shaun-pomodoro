import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '@/services/localBase44';
import { useFullscreenShortcut } from '@/hooks/useFullscreenShortcut';

import { Maximize, Minimize } from 'lucide-react';
import FlipClock from '../pomodoro/FlipClock';

const PREP_SECONDS = 180;
const ALERT_AT = 30;
const BEEP_AT = 5;

function useExamSounds() {
  function getCtx() {
    return new (window.AudioContext || window.webkitAudioContext)();
  }

  function playLoudAlert() {
    const ctx = getCtx();
    [0, 0.35, 0.70].forEach(delay => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.connect(g); g.connect(ctx.destination);
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, ctx.currentTime + delay);
      g.gain.setValueAtTime(0, ctx.currentTime + delay);
      g.gain.linearRampToValueAtTime(0.7, ctx.currentTime + delay + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.28);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.3);
    });
  }

  function playMonoBeep() {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.connect(g); g.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    g.gain.setValueAtTime(0.5, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.2);
  }

  return { playLoudAlert, playMonoBeep };
}

export default function ExamCountdown({ examName, onDone }) {
  const [timeLeft, setTimeLeft] = useState(PREP_SECONDS);
  const [showMessage, setShowMessage] = useState(false);
  const [message, setMessage] = useState('');
  const [loadingMsg, setLoadingMsg] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const alertedRef = useRef(false);
  const beepedRef = useRef(new Set());
  const startTimeRef = useRef(performance.now());
  const baseTimeRef = useRef(PREP_SECONDS);
  const { playLoudAlert, playMonoBeep } = useExamSounds();
  const containerRef = useRef(null);
  useFullscreenShortcut(containerRef);

  // Fetch message once
  useEffect(() => {
    db.integrations.Core.InvokeLLM({
      prompt: `Write ONE powerful, short (max 20 words) encouraging message for a student about to sit their "${examName}" exam. Be specific to the exam name, intellectual, and bold. No asterisks, no quotes.`,
    }).then(res => {
      setMessage(typeof res === 'string' ? res.trim() : 'You are ready. Trust your preparation.');
      setLoadingMsg(false);
    }).catch(() => {
      setMessage('You are ready. Trust your preparation.');
      setLoadingMsg(false);
    });
  }, []);

  // Single interval — uses wall clock to stay accurate across tab switches
  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = (performance.now() - startTimeRef.current) / 1000;
      const next = Math.max(0, Math.round(baseTimeRef.current - elapsed));

      setTimeLeft(next);

      // 30s warning
      if (next <= ALERT_AT && !alertedRef.current) {
        alertedRef.current = true;
        playLoudAlert();
        setShowMessage(true);
      }

      // 5s beeps
      if (next <= BEEP_AT && next > 0 && !beepedRef.current.has(next)) {
        beepedRef.current.add(next);
        playMonoBeep();
      }

      if (next <= 0) {
        clearInterval(interval);
        onDone();
      }
    }, 500); // poll every 500ms so tab switches don't drift

    return () => clearInterval(interval);
  }, []);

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

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const ss = String(timeLeft % 60).padStart(2, '0');

  return (
    <div ref={containerRef} className="flex-1 flex flex-col items-center justify-center min-h-screen bg-black px-6 py-8 relative">
      {/* Flip clock top center */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2">
        <FlipClock />
      </div>

      {/* Fullscreen button */}
      <button
        onClick={toggleFullscreen}
        className="absolute top-6 right-6 p-2.5 rounded-full transition-all hover:opacity-60"
        style={{ color: 'rgba(255,255,255,0.3)' }}
      >
        {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
      </button>

      <AnimatePresence mode="wait">
        {!showMessage ? (
          <motion.div
            key="prep"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center gap-6 text-center"
          >
            <p className="text-white/30 text-xs font-heading uppercase tracking-[0.3em]">Preparing</p>
            <h2 className="text-2xl font-heading font-semibold text-white/80">{examName}</h2>
            <p className="font-mono font-bold"
              style={{ fontSize: 'clamp(4rem, 12vw, 8rem)', lineHeight: 1, color: 'rgba(255,255,255,0.9)' }}>
              {mm}:{ss}
            </p>
            <p className="text-white/25 text-sm font-heading">Get everything ready. Exam starts soon.</p>
          </motion.div>
        ) : (
          <motion.div
            key="message"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center gap-8 text-center max-w-xl"
          >
            <p className="text-white/30 text-xs font-heading uppercase tracking-[0.3em]">{examName}</p>
            {loadingMsg ? (
              <div className="h-6 w-64 bg-white/10 rounded animate-pulse" />
            ) : (
              <p className="font-heading font-bold text-white leading-tight"
                style={{ fontSize: 'clamp(1.8rem, 5vw, 3.5rem)' }}>
                {message}
              </p>
            )}
            <p className="font-mono font-bold text-white/90"
              style={{ fontSize: 'clamp(2.5rem, 8vw, 5rem)', lineHeight: 1 }}>
              {mm}:{ss}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
