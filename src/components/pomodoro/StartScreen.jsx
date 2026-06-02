import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import { Sparkles } from 'lucide-react';
import { WALLPAPERS } from './WallpaperPicker';
import { db } from '@/services/localBase44';
import { fontStyleVars } from '@/lib/fontStyles';

const FALLBACK_NOTES = [
  "Curiosity compounds. Let it run today.",
  "The neural pathways you forge now are permanent. Make them count.",
  "Mastery is just focus repeated until it becomes instinct.",
  "Every expert was once someone who refused to quit at the hard part.",
  "Boredom is the threshold to deep work. Push through.",
];

function themeBackground(theme) {
  const bg = theme?.bg || '#0a0a0f';
  const accent = theme?.accent || '#4ade80';
  return `radial-gradient(circle at 18% 10%, ${accent}1f 0%, transparent 30%), linear-gradient(135deg, ${bg} 0%, #030506 58%, #010203 100%)`;
}

export default function StartScreen({ onStart, wallpaperIdx, name = 'Shaun', customWallpaper, theme, fontStyle }) {
  const containerRef = React.useRef(null);
  const askedFullscreenRef = React.useRef(false);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    db.integrations.Core.InvokeLLM({
      prompt: `Write ONE sentence (max 15 words) of encouragement for ${name} starting a study session. Be intellectual, varied, and never generic. No quotes, no asterisks. Theme: ${['focus','curiosity','mastery','discipline','growth'][Math.floor(Math.random()*5)]}.`,
    }).then((res) => {
      if (!cancelled) {
        setNote(typeof res === 'string' ? res.trim() : FALLBACK_NOTES[Math.floor(Math.random() * FALLBACK_NOTES.length)]);
        setLoading(false);
      }
    }).catch(() => {
      if (!cancelled) {
        setNote(FALLBACK_NOTES[Math.floor(Math.random() * FALLBACK_NOTES.length)]);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, []);

  const bg = customWallpaper
    ? customWallpaper
    : (wallpaperIdx >= 0 && wallpaperIdx < WALLPAPERS.length)
      ? WALLPAPERS[wallpaperIdx].url
      : null;

  return (
    <motion.div
      ref={containerRef}
      className="fixed inset-0 flex flex-col items-center justify-center"
      onPointerDownCapture={() => {
        if (askedFullscreenRef.current || document.fullscreenElement) return;
        askedFullscreenRef.current = true;
        document.documentElement?.requestFullscreen?.().catch(() => {});
      }}
      style={{
        backgroundImage: bg ? `url(${bg})` : themeBackground(theme),
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        ...fontStyleVars(fontStyle),
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.52)' }} />

      <div className="relative z-10 flex flex-col items-center text-center max-w-xl px-8 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
        >
          <p className="text-white/50 text-sm font-heading uppercase tracking-[0.3em] mb-2">
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h1 className="text-5xl font-heading font-bold text-white mb-1" style={{ fontStyle: 'italic' }}>
            Hello, {name}.
          </h1>
          <p className="text-white/60 text-base font-heading">Ready to make today count?</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.7 }}
          className="rounded-2xl px-6 py-5 max-w-md"
          style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.15)' }}
        >
          <div className="flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-amber-300 mt-0.5 flex-shrink-0" />
            {loading ? (
              <div className="h-3 bg-white/20 rounded animate-pulse flex-1" />
            ) : (
              <p className="text-white/85 text-sm font-heading leading-relaxed italic">{note}</p>
            )}
          </div>
        </motion.div>

        <motion.button
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0, duration: 0.5 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            document.documentElement?.requestFullscreen?.().catch(() => {});
            onStart();
          }}
          className="px-12 py-4 rounded-full text-white font-heading font-semibold text-base tracking-wide"
          style={{
            background: 'rgba(255,255,255,0.15)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.3)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
          }}
        >
          Begin Session
        </motion.button>
      </div>
    </motion.div>
  );
}
