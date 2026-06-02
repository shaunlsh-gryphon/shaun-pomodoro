import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

import { Clock, Flame, Brain, TrendingUp, RefreshCw, Sparkles, BarChart2, Star, Coffee, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import { WALLPAPERS } from './WallpaperPicker';
import { db } from '@/services/localBase44';
import ShareCard, { SHARE_TEMPLATES, buildShareStats, fmtDuration } from './ShareCard';
import { renderShareCardJpeg } from '@/lib/exportShareCard';

const QUOTES = [
  { quote: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { quote: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { quote: "Focused, hard work is the real key to success.", author: "John Carmack" },
  { quote: "Don't watch the clock; do what it does — keep going.", author: "Sam Levenson" },
  { quote: "A river cuts through rock not because of its power, but its persistence.", author: "Jim Watkins" },
];

function StatCard({ icon: Icon, label, value, sub, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="rounded-xl p-4 flex flex-col gap-1.5"
      style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)' }}
    >
      <Icon className="w-4 h-4 text-amber-300" />
      <div>
        <p className="text-white text-xl font-heading font-bold">{value}</p>
        {sub && <p className="text-white/40 text-xs font-heading">{sub}</p>}
      </div>
      <p className="text-white/55 text-xs font-heading uppercase tracking-wider">{label}</p>
    </motion.div>
  );
}

export default function StatsScreen({ stats, onReset, wallpaperIdx, name = 'Shaun', theme, customWallpaper, sessionStartTime }) {
  const { totalStudySeconds, totalBreakSeconds = 0, tasksFinished = 0, xpGained = 0, levelUps = 0, streak = 0, daysStudied = 0, durations } = stats;
  const [quote] = useState(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  const [aiSummary, setAiSummary] = useState('');
  const [loadingAI, setLoadingAI] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState(SHARE_TEMPLATES[0]);
  const [cardImageUrl, setCardImageUrl] = useState('');
  const [downloadError, setDownloadError] = useState('');
  const cardRef = useRef(null);

  const totalMins = Math.floor(totalStudySeconds / 60);
  const totalHours = (totalStudySeconds / 3600).toFixed(2);
  // Estimate sessions from total time and study duration
  const sessions = durations?.study > 0 ? Math.max(1, Math.round(totalMins / durations.study)) : 1;
  const avgSessionMins = sessions > 0 ? Math.round(totalMins / sessions) : totalMins;
  const focusScore = Math.min(100, Math.round((totalStudySeconds / (sessions * (durations?.study || 25) * 60)) * 100));
  const breaksTaken = Math.max(0, sessions - 1);
  const calorieBurn = Math.round(totalMins * 1.5);
  const pagesEquivalent = Math.round(totalMins * 0.8);
  const sessionDate = sessionStartTime ? new Date(sessionStartTime) : new Date();

  const bg = customWallpaper
    ? customWallpaper
    : (wallpaperIdx >= 0 && wallpaperIdx < WALLPAPERS.length)
      ? WALLPAPERS[wallpaperIdx].url
      : null;

  const shareStats = buildShareStats(stats, sessionStartTime);

  useEffect(() => {
    db.integrations.Core.InvokeLLM({
      prompt: `${name} finished studying: ${sessions} pomodoros, ${totalMins} minutes, focus score ${focusScore}%. Write 2 sentences — geeky, warm, real. Reference the numbers. No asterisks.`,
    }).then((res) => {
      setAiSummary(typeof res === 'string' ? res : '');
      setLoadingAI(false);
    }).catch(() => setLoadingAI(false));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setDownloadError('');
    setCardImageUrl('');
    const timer = setTimeout(() => {
      if (!cardRef.current) return;
      renderShareCardJpeg(cardRef.current)
        .then((url) => {
          if (!cancelled) setCardImageUrl(url);
        })
        .catch(() => {
          if (!cancelled) setDownloadError('Could not generate the JPEG preview. Try another template or wallpaper.');
        });
    }, 100);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [selectedTemplate.key, bg, theme?.accent, name, shareStats.studyTime, shareStats.breakTime, shareStats.tasksFinished, shareStats.xpGained, shareStats.levelUps]);

  return (
    <motion.div
      className="relative min-h-screen flex flex-col items-center overflow-y-auto py-12"
      style={{
        backgroundImage: bg ? `url(${bg})` : 'linear-gradient(135deg, #0a0a0f 0%, #111118 100%)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.6)' }} />

      <div className="relative z-10 w-full max-w-6xl px-5 sm:px-8 flex flex-col gap-5">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="text-white/50 text-xs font-heading uppercase tracking-[0.3em] mb-1">Done</p>
          <h1 className="text-4xl font-heading font-bold text-white italic">Well done, {name}.</h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="rounded-2xl px-5 py-4"
          style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)' }}
        >
          <div className="flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-amber-300 mt-0.5 flex-shrink-0" />
            {loadingAI ? (
              <div className="space-y-2 flex-1">
                <div className="h-3 bg-white/20 rounded animate-pulse" />
                <div className="h-3 bg-white/15 rounded animate-pulse w-3/4" />
              </div>
            ) : (
              <p className="text-white/80 text-sm font-heading leading-relaxed italic">{aiSummary}</p>
            )}
          </div>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard icon={Flame} label="Pomodoros" value={sessions} delay={0.2} />
          <StatCard icon={Clock} label="Total Focus" value={`${totalMins}m`} sub={`${totalHours}h`} delay={0.3} />
          <StatCard icon={TrendingUp} label="Focus Score" value={`${focusScore}%`} sub="of target" delay={0.4} />
          <StatCard icon={Brain} label="Avg Session" value={`${avgSessionMins}m`} delay={0.5} />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="rounded-2xl px-5 py-4"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <p className="text-white/40 text-xs font-heading uppercase tracking-wider mb-3">Geeky Stats</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-2 gap-x-6">
            {[
              ['Breaks taken', breaksTaken],
              ['Est. calories', `~${calorieBurn} kcal`],
              ['Pages equivalent', `~${pagesEquivalent}`],
              ['Seconds in flow', totalStudySeconds.toLocaleString()],
            ].map(([label, val]) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-white/40 text-xs font-heading">{label}</span>
                <span className="text-white/80 text-xs font-mono font-semibold">{val}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.68 }}
          className="rounded-2xl px-5 py-5"
          style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}
        >
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <div>
              <p className="text-white/40 text-xs font-heading uppercase tracking-wider">Share Card</p>
              <p className="text-white/75 text-sm font-heading mt-1">Choose a 9:16 template, then right-click the image to save or copy.</p>
            </div>
            <div className="flex gap-2">
              {SHARE_TEMPLATES.map(t => (
                <button
                  key={t.key}
                  onClick={() => setSelectedTemplate(t)}
                  className="px-3 py-1.5 rounded-full text-xs font-heading transition-all"
                  style={{
                    background: selectedTemplate.key === t.key ? (theme?.accent || '#4ade80') + '2f' : 'rgba(255,255,255,0.07)',
                    color: selectedTemplate.key === t.key ? (theme?.accent || '#4ade80') : 'rgba(255,255,255,0.55)',
                    border: `1px solid ${selectedTemplate.key === t.key ? (theme?.accent || '#4ade80') + '66' : 'rgba(255,255,255,0.1)'}`,
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] items-start gap-5">
            <div className="relative w-[270px] h-[480px] mx-auto lg:mx-0">
              <div className="absolute -left-[9999px] top-0">
                <ShareCard cardRef={cardRef} template={selectedTemplate} bg={bg} theme={theme} name={name} shareStats={shareStats} />
              </div>
              {cardImageUrl ? (
                <img
                  src={cardImageUrl}
                  alt="Daily recap card"
                  className="w-[270px] h-[480px] rounded-[28px] object-cover select-auto"
                  draggable
                />
              ) : (
                <div className="w-[270px] h-[480px] rounded-[28px] flex flex-col items-center justify-center gap-3 text-white/45" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}>
                  <ImageIcon className="w-8 h-8" />
                  <p className="text-sm font-heading">Generating JPEG...</p>
                </div>
              )}
            </div>
            <div className="w-full space-y-3">
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-2">
                <div className="rounded-xl p-3" style={{ background: 'rgba(0,0,0,0.2)' }}>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 mb-2" />
                  <p className="text-white text-lg font-mono font-bold">{tasksFinished}</p>
                  <p className="text-white/40 text-xs font-heading">tasks finished</p>
                </div>
                <div className="rounded-xl p-3" style={{ background: 'rgba(0,0,0,0.2)' }}>
                  <Star className="w-4 h-4 text-amber-300 mb-2" />
                  <p className="text-white text-lg font-mono font-bold">+{xpGained}</p>
                  <p className="text-white/40 text-xs font-heading">XP gained</p>
                </div>
                <div className="rounded-xl p-3" style={{ background: 'rgba(0,0,0,0.2)' }}>
                  <Coffee className="w-4 h-4 text-sky-300 mb-2" />
                  <p className="text-white text-lg font-mono font-bold">{fmtDuration(totalBreakSeconds)}</p>
                  <p className="text-white/40 text-xs font-heading">break time</p>
                </div>
                <div className="rounded-xl p-3" style={{ background: 'rgba(0,0,0,0.2)' }}>
                  <TrendingUp className="w-4 h-4 text-violet-300 mb-2" />
                  <p className="text-white text-lg font-mono font-bold">{levelUps}</p>
                  <p className="text-white/40 text-xs font-heading">level-ups</p>
                </div>
              </div>

              {downloadError && <p className="text-red-300/80 text-xs font-heading">{downloadError}</p>}
              <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)' }}>
                <div className="flex items-center gap-2 text-white/80">
                  <ImageIcon className="w-4 h-4" />
                  <p className="text-sm font-heading font-semibold">Save or copy the image</p>
                </div>
                <p className="text-white/40 text-xs font-heading mt-1 leading-relaxed">
                  Right-click the card and choose Save image as or Copy image. To get it to your phone without a link, save it into OneDrive/iCloud Drive or copy it into a desktop chat app you already use.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="text-center">
          <p className="text-white/60 text-sm font-heading italic">"{quote.quote}"</p>
          <p className="text-white/30 text-xs font-heading mt-1">— {quote.author}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="flex justify-center gap-3 flex-wrap">
          <button
            onClick={onReset}
            className="flex items-center gap-2 px-8 py-3 rounded-full font-heading text-sm font-medium text-white transition-all hover:scale-105"
            style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.25)' }}
          >
            <RefreshCw className="w-4 h-4" />
            New Session
          </button>
          <a
            href="/trends"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-8 py-3 rounded-full font-heading text-sm font-medium text-white transition-all hover:scale-105"
            style={{ background: 'rgba(74,222,128,0.15)', border: '1px solid rgba(74,222,128,0.35)', color: '#4ade80' }}
          >
            <BarChart2 className="w-4 h-4" />
            View Trends
          </a>
        </motion.div>
      </div>
    </motion.div>
  );
}
