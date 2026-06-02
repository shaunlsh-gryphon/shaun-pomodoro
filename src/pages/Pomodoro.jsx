import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Timer from '../components/pomodoro/Timer';
import ThemePicker, { PRESET_THEMES } from '../components/pomodoro/ThemePicker';
import TimerSettings from '../components/pomodoro/TimerSettings';
import TodoList from '../components/pomodoro/TodoList';
import MusicPlayer from '../components/pomodoro/MusicPlayer';
import StartScreen from '../components/pomodoro/StartScreen';
import StatsScreen from '../components/pomodoro/StatsScreen';
import { WALLPAPERS } from '../components/pomodoro/WallpaperPicker';
import MilestoneNotification from '../components/pomodoro/MilestoneNotification';
import FlipClockToggle from '../components/pomodoro/FlipClockToggle';
import CountdownWidget from '../components/pomodoro/CountdownWidget';
import CountdownsSidebar from '../components/pomodoro/CountdownsSidebar';
import FlipClock from '../components/pomodoro/FlipClock';
import NameSetupModal from '../components/pomodoro/NameSetupModal';
import TutorialOverlay from '../components/pomodoro/TutorialOverlay';
import UtilityTimer from '../components/pomodoro/UtilityTimer';
import LectureSpeedCalc from '../components/pomodoro/LectureSpeedCalc';
import ManualTimeLogger from '../components/pomodoro/ManualTimeLogger';
import { addXP } from '@/lib/xp';
import { fontStyleVars, getStoredFontStyle } from '@/lib/fontStyles';
import { CheckCircle, Pencil, Check, Maximize, Minimize, BarChart2, HelpCircle, GraduationCap } from 'lucide-react';
import { useSounds } from '@/hooks/useSounds';

const HISTORY_KEY = 'pomodoro-daily-history';
const TODAY_KEY = 'pomodoro-today';
const NAME_KEY = 'pomodoro-name';
const BREAK_MINUTES_KEY = 'pomodoro-break-minutes';
const STUDY_XP_SECONDS_KEY = 'pomodoro-study-xp-seconds';
const TODAY_BREAK_SECONDS_KEY = 'pomodoro-today-break-seconds';
const TODAY_XP_KEY = 'pomodoro-today-xp';

function getTodayLabel() {
  return new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function getDateLabelFromInput(value) {
  const date = value ? new Date(`${value}T00:00:00`) : new Date();
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function sortHistoryByDate(records) {
  return [...records].sort((a, b) => new Date(`${a.date} 2026`) - new Date(`${b.date} 2026`));
}

function getStoredName() {
  return localStorage.getItem(NAME_KEY) || null;
}
function getStoredNote() {
  return localStorage.getItem('pomodoro-header-note') || '';
}

const DEFAULT_THEME = {
  name: 'Raffles',
  bg: '#145A45',
  text: '#FFFFFF',
  accent: '#7CFFC4',
};

const DEFAULT_DURATIONS = { study: 45, shortBreak: 15, longBreak: 30 };

function randomIdx() {
  return Math.floor(Math.random() * WALLPAPERS.length);
}

function defaultNote(name) {
  return `Stay focused, ${name}. You've got this.`;
}

function themeBackground(theme) {
  const bg = theme?.bg || '#0a0a0f';
  const accent = theme?.accent || '#4ade80';
  return `radial-gradient(circle at 20% 12%, ${accent}1f 0%, transparent 30%), linear-gradient(135deg, ${bg} 0%, #030506 58%, #010203 100%)`;
}

function requestFullscreenRoot() {
  document.documentElement?.requestFullscreen?.().catch(() => {});
}

// Returns luminance 0–1 from a hex color
function hexLuminance(hex) {
  try {
    const c = hex.replace('#', '');
    const r = parseInt(c.substring(0, 2), 16) / 255;
    const g = parseInt(c.substring(2, 4), 16) / 255;
    const b = parseInt(c.substring(4, 6), 16) / 255;
    const toL = x => x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    return 0.2126 * toL(r) + 0.7152 * toL(g) + 0.0722 * toL(b);
  } catch { return 0.5; }
}

// Note text color: use accent if it's bright enough; if too dark, use white
function noteColor(theme) {
  try {
    const accentLum = hexLuminance(theme.accent);
    // Dark accent (e.g. pure black) → use white so it's visible on dark bg
    // Bright accent → use the accent color itself (visible on semi-dark overlay)
    return accentLum < 0.08 ? '#FFFFFF' : theme.accent;
  } catch { return '#FFFFFF'; }
}

// Note text-shadow for readability
function noteShadow(theme) {
  try {
    const accentLum = hexLuminance(theme.accent);
    if (accentLum < 0.08) return '0 1px 6px rgba(255,255,255,0.4)';
    if (accentLum > 0.7) return '0 1px 6px rgba(0,0,0,0.7)'; // bright accent on dark bg
    return '0 1px 4px rgba(0,0,0,0.6)';
  } catch { return '0 1px 4px rgba(0,0,0,0.7)'; }
}

function loadTodayProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(TODAY_KEY));
    if (stored && stored.date === getTodayLabel()) return stored;
  } catch {}
  return null;
}

function loadTodayNumber(key) {
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    if (stored && stored.date === getTodayLabel()) return Number(stored.value) || 0;
  } catch {}
  return 0;
}

function addTodayNumber(key, amount) {
  const next = loadTodayNumber(key) + amount;
  localStorage.setItem(key, JSON.stringify({ date: getTodayLabel(), value: next }));
  return next;
}

function checkMilestones(prevStats, nextStats, name) {
  const milestones = [];
  const n = name || 'You';

  const prevHours = Math.floor((prevStats.focusMinutes || 0) / 60 / 10);
  const nextHours = Math.floor((nextStats.focusMinutes || 0) / 60 / 10);
  if (nextHours > prevHours && nextHours > 0) {
    const hrs = nextHours * 10;
    milestones.push({
      title: `${hrs} Hours Focused`,
      message: `${n} has accumulated ${hrs} total hours of deep work. That's extraordinary.`,
    });
  }

  const prevTasks = Math.floor((prevStats.tasks || 0) / 100);
  const nextTasks = Math.floor((nextStats.tasks || 0) / 100);
  if (nextTasks > prevTasks && nextTasks > 0) {
    milestones.push({
      title: `${nextTasks * 100} Tasks Done`,
      message: `${nextTasks * 100} tasks completed, ${n}. Every single one was a choice to keep going.`,
    });
  }

  const prevStreak = Math.floor((prevStats.streak || 0) / 10);
  const nextStreak = Math.floor((nextStats.streak || 0) / 10);
  if (nextStreak > prevStreak && nextStreak > 0) {
    milestones.push({
      title: `${nextStats.streak}-Day Streak`,
      message: `${nextStats.streak} days in a row, ${n}. Consistency is the rarest superpower.`,
    });
  }

  return milestones[0] || null;
}

function computeStreak(history) {
  let count = 0;
  const rev = [...history].reverse();
  for (const d of rev) {
    if ((d.focusMinutes || 0) >= 6) count++;
    else break;
  }
  return count;
}

function isFirstTime() {
  const xp = (() => { try { return parseInt(localStorage.getItem('pomodoro-xp')) || 0; } catch { return 0; } })();
  const history = (() => { try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch { return []; } })();
  const totalMins = history.reduce((s, d) => s + (d.focusMinutes || 0), 0);
  return xp === 0 && totalMins === 0;
}

export default function Pomodoro() {
  const storedName = getStoredName();
  const [name, setName] = useState(storedName || '');
  const [showNameModal, setShowNameModal] = useState(!storedName);
  const [showTutorial, setShowTutorial] = useState(false);

  const [screen, setScreen] = useState('start');
  const [durations, setDurations] = useState(DEFAULT_DURATIONS);
  // Compute once so wallpaperIdx and theme are always in sync at init
  const [{ wallpaperIdx, theme }, setWallpaperAndTheme] = useState(() => {
    const idx = randomIdx();
    const matched = PRESET_THEMES.find(t => t.name === WALLPAPERS[idx]?.theme);
    return { wallpaperIdx: idx, theme: matched || DEFAULT_THEME };
  });
  const setTheme = (t) => setWallpaperAndTheme(prev => ({ ...prev, theme: t }));
  const setWallpaperIdx = (idx) => setWallpaperAndTheme(prev => ({ ...prev, wallpaperIdx: idx }));
  const [fontStyle, setFontStyle] = useState(() => getStoredFontStyle());
  const [customWallpaper, setCustomWallpaper] = useState(null);
  const [headerNote, setHeaderNote] = useState(() => getStoredNote() || defaultNote(getStoredName() || 'there'));
  const [editingNote, setEditingNote] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const [autoStart, setAutoStart] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showClock, setShowClock] = useState(true);
  const [milestone, setMilestone] = useState(null);

  const [todayMinutes, setTodayMinutes] = useState(() => loadTodayProgress()?.focusMinutes || 0);
  const [sessionStudySeconds, setSessionStudySeconds] = useState(0);
  const [sessionBreakSeconds, setSessionBreakSeconds] = useState(0);
  const [sessionTasksFinished, setSessionTasksFinished] = useState(0);
  const [sessionXpGained, setSessionXpGained] = useState(0);
  const [sessionLevelUps, setSessionLevelUps] = useState(0);
  const sessionStartRef = useRef(new Date());
  const studyXpSecondsRef = useRef(() => {
    try { return parseInt(localStorage.getItem(STUDY_XP_SECONDS_KEY), 10) || 0; } catch { return 0; }
  });
  if (typeof studyXpSecondsRef.current === 'function') studyXpSecondsRef.current = studyXpSecondsRef.current();
  const pendingStudyXpRef = useRef(0);

  const containerRef = useRef(null);
  const [portalContainer, setPortalContainer] = useState(null);
  const { playClick, playGong } = useSounds();

  // After name is set, check if first timer and show tutorial
  const handleNameSave = (n) => {
    setName(n);
    setHeaderNote(getStoredNote() || defaultNote(n));
    setShowNameModal(false);
    if (isFirstTime()) {
      setTimeout(() => setShowTutorial(true), 400);
    }
  };

  // F key → fullscreen toggle (only when not typing in an input)
  useEffect(() => {
    const handler = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || document.activeElement?.isContentEditable) return;
      if (e.key === 'f' || e.key === 'F') {
        if (!document.fullscreenElement) {
          requestFullscreenRoot();
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Fullscreen sync — portal container for popovers in fullscreen
  useEffect(() => {
    const handleFsChange = () => {
      const isFull = !!document.fullscreenElement;
      setIsFullscreen(isFull);
      setPortalContainer(isFull ? containerRef.current : document.body);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Default portal to document.body so popovers always work
  useEffect(() => {
    setPortalContainer(document.body);
  }, []);

  const saveNote = () => {
    const n = noteInput.trim() || headerNote;
    setHeaderNote(n);
    localStorage.setItem('pomodoro-header-note', n);
    setEditingNote(false);
  };

  const handleWallpaperChange = (idx) => {
    setCustomWallpaper(null);
    if (idx >= 0 && idx < WALLPAPERS.length) {
      const matched = PRESET_THEMES.find(t => t.name === WALLPAPERS[idx].theme);
      setWallpaperAndTheme({ wallpaperIdx: idx, theme: matched || DEFAULT_THEME });
    } else {
      setWallpaperIdx(idx);
    }
  };

  const handleCustomWallpaper = (url) => {
    setCustomWallpaper(url);
    setWallpaperIdx(-2);
  };

  const toggleFullscreen = () => {
    playClick();
    if (!document.fullscreenElement) {
      requestFullscreenRoot();
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const wallpaperUrl = customWallpaper
    ? customWallpaper
    : (wallpaperIdx >= 0 && wallpaperIdx < WALLPAPERS.length)
      ? WALLPAPERS[wallpaperIdx].url
      : null;

  // Save today's focus minutes to history (accumulated — never overwrites with less)
  const saveTodayProgress = (focusMinutes) => {
    const history = (() => { try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch { return []; } })();
    const today = getTodayLabel();
    const idx = history.findIndex(d => d.date === today);
    const entry = idx >= 0 ? { ...history[idx] } : { date: today, focusMinutes: 0 };
    if (focusMinutes > (entry.focusMinutes || 0)) entry.focusMinutes = focusMinutes;
    if (idx >= 0) history[idx] = entry; else history.push(entry);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(sortHistoryByDate(history)));
    localStorage.setItem(TODAY_KEY, JSON.stringify({ date: today, focusMinutes }));
  };

  const incrementTodayStat = (field, amount = 1) => {
    const history = (() => { try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch { return []; } })();
    const today = getTodayLabel();
    const idx = history.findIndex(d => d.date === today);
    const entry = idx >= 0 ? { ...history[idx] } : { date: today, focusMinutes: 0 };
    entry[field] = (entry[field] || 0) + amount;
    if (idx >= 0) history[idx] = entry; else history.push(entry);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  };

  const handleManualTimeLog = ({ date, minutes }) => {
    const history = (() => { try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch { return []; } })();
    const label = getDateLabelFromInput(date);
    const today = getTodayLabel();
    const idx = history.findIndex(d => d.date === label);
    const entry = idx >= 0 ? { ...history[idx] } : { date: label, focusMinutes: 0 };
    entry.focusMinutes = (entry.focusMinutes || 0) + minutes;
    if (idx >= 0) history[idx] = entry; else history.push(entry);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));

    if (label === today) {
      const next = todayMinutes + minutes;
      setTodayMinutes(next);
      localStorage.setItem(TODAY_KEY, JSON.stringify({ date: today, focusMinutes: next }));
    }
  };

  const awardPomodoroXP = (amount, { deferToBreak = false } = {}) => {
    if (amount <= 0) return { levelUps: 0 };
    const result = addXP(amount);
    addTodayNumber(TODAY_XP_KEY, amount);
    setSessionXpGained(prev => prev + amount);
    if (result.levelUps > 0) {
      setSessionLevelUps(prev => prev + result.levelUps);
      incrementTodayStat('levelUps', result.levelUps);
    }
    if (deferToBreak) {
      pendingStudyXpRef.current += amount;
    }
    return result;
  };

  const handleStudySecond = () => {
    setSessionStudySeconds(prev => prev + 1);
    studyXpSecondsRef.current += 1;
    if (studyXpSecondsRef.current >= 1800) {
      const awards = Math.floor(studyXpSecondsRef.current / 1800);
      studyXpSecondsRef.current = studyXpSecondsRef.current % 1800;
      localStorage.setItem(STUDY_XP_SECONDS_KEY, String(studyXpSecondsRef.current));
      awardPomodoroXP(awards * 50, { deferToBreak: true });
    } else if (studyXpSecondsRef.current % 30 === 0) {
      localStorage.setItem(STUDY_XP_SECONDS_KEY, String(studyXpSecondsRef.current));
    }
    setTodayMinutes(prev => {
      const next = prev + 1 / 60;
      if (Math.floor(next * 2) > Math.floor(prev * 2)) {
        saveTodayProgress(next);
      }
      return next;
    });
  };

  const handleBreakSecond = () => {
    setSessionBreakSeconds(prev => prev + 1);
    addTodayNumber(TODAY_BREAK_SECONDS_KEY, 1);
    try {
      const current = parseFloat(localStorage.getItem(BREAK_MINUTES_KEY)) || 0;
      localStorage.setItem(BREAK_MINUTES_KEY, String(current + (1 / 60)));
    } catch {}
  };

  const consumePendingStudyXP = () => {
    const xp = pendingStudyXpRef.current;
    pendingStudyXpRef.current = 0;
    return xp;
  };

  const handleSessionComplete = () => {
    const history = (() => { try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch { return []; } })();
    const taskCount = (() => { try { return parseInt(localStorage.getItem('pomodoro-task-count')) || 0; } catch { return 0; } })();
    const streak = computeStreak(history);
    const totalFocusMinutes = history.reduce((s, d) => s + (d.focusMinutes || 0), 0);
    const m = checkMilestones(
      { focusMinutes: totalFocusMinutes - durations.study, tasks: taskCount, streak: streak - 1 },
      { focusMinutes: totalFocusMinutes, tasks: taskCount, streak },
      name
    );
    if (m) {
      awardPomodoroXP(100);
      setTimeout(() => setMilestone(m), 3000);
    }
  };

  const handleTaskMilestone = (taskCount) => {
    const history = (() => { try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch { return []; } })();
    const totalFocusMinutes = history.reduce((s, d) => s + (d.focusMinutes || 0), 0);
    const streak = computeStreak(history);
    const m = checkMilestones(
      { focusMinutes: totalFocusMinutes, tasks: taskCount - 1, streak },
      { focusMinutes: totalFocusMinutes, tasks: taskCount, streak },
      name
    );
    if (m) {
      awardPomodoroXP(100);
      setMilestone(m);
    }
  };

  const handleDone = () => {
    playGong();
    requestFullscreenRoot();
    // Don't clear TODAY_KEY — keep accumulated minutes across sessions
    setScreen('stats');
  };

  const handleBeginSession = () => {
    requestFullscreenRoot();
    sessionStartRef.current = new Date();
    setSessionStudySeconds(0);
    setSessionBreakSeconds(0);
    setSessionTasksFinished(0);
    setSessionXpGained(0);
    setSessionLevelUps(0);
    pendingStudyXpRef.current = 0;
    setScreen('main');
  };

  const handleReset = () => {
    const idx = randomIdx();
    setCustomWallpaper(null);
    const matched = PRESET_THEMES.find(t => t.name === WALLPAPERS[idx]?.theme);
    setWallpaperAndTheme({ wallpaperIdx: idx, theme: matched || DEFAULT_THEME });
    setScreen('start');
  };

  // Show name modal first
  if (showNameModal) {
    return <NameSetupModal onSave={handleNameSave} />;
  }

  if (screen === 'start') {
    return <StartScreen onStart={handleBeginSession} wallpaperIdx={wallpaperIdx} name={name} customWallpaper={customWallpaper} theme={theme} fontStyle={fontStyle} />;
  }
  if (screen === 'stats') {
    const history = (() => { try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch { return []; } })();
    const todayEntry = history.find(d => d.date === getTodayLabel()) || {};
    return (
      <div ref={containerRef} className="min-h-screen overflow-y-auto" style={{ background: themeBackground(theme), ...fontStyleVars(fontStyle) }}>
        <StatsScreen
          stats={{
            totalStudySeconds: Math.round(todayMinutes * 60),
            totalBreakSeconds: Math.round(loadTodayNumber(TODAY_BREAK_SECONDS_KEY)),
            tasksFinished: todayEntry.tasksCompleted || 0,
            xpGained: Math.round(loadTodayNumber(TODAY_XP_KEY)),
            levelUps: todayEntry.levelUps || 0,
            streak: computeStreak(history),
            daysStudied: history.filter(d => (d.focusMinutes || 0) >= 6).length,
            durations,
          }}
          onReset={handleReset}
          wallpaperIdx={wallpaperIdx}
          name={name}
          theme={theme}
          customWallpaper={customWallpaper}
          sessionStartTime={sessionStartRef.current}
        />
      </div>
    );
  }

  const focusMinutesDisplay = Math.floor(todayMinutes);
  const focusHoursDisplay = Math.floor(todayMinutes / 60);
  const focusMinRemainder = Math.floor(todayMinutes % 60);

  const accentColor = theme.accent;
  const noteTextColor = noteColor(theme);
  const noteShadowStyle = noteShadow(theme);

  return (
    <motion.div
      ref={containerRef}
      className="min-h-screen relative overflow-hidden"
      style={fontStyleVars(fontStyle)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* Tutorial overlay */}
      <AnimatePresence>
        {showTutorial && (
          <TutorialOverlay name={name} onClose={() => setShowTutorial(false)} />
        )}
      </AnimatePresence>

      {/* Milestone notification */}
      <MilestoneNotification milestone={milestone} onDismiss={() => setMilestone(null)} />

      {/* Wallpaper / Background */}
      <AnimatePresence>
        {wallpaperUrl ? (
          <motion.div
            key={wallpaperUrl}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            style={{ backgroundImage: `url(${wallpaperUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
          />
        ) : (
          <motion.div
            key="no-wallpaper"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            style={{ background: themeBackground(theme) }}
          />
        )}
      </AnimatePresence>
      <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.38)' }} />

      {/* 3-column layout */}
      <div className="relative z-10 h-screen flex flex-col">
        {/* Top bar */}
        <header className="flex items-center justify-between gap-4 px-6 py-3 lg:px-8">
          <div className="flex items-center gap-2 min-w-0">
            {editingNote ? (
              <div className="flex items-center gap-1.5">
                <input
                  autoFocus
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') saveNote(); if (e.key === 'Escape') setEditingNote(false); }}
                  maxLength={60}
                  placeholder={headerNote}
                  className="text-sm font-heading bg-transparent border-b outline-none text-white w-56"
                  style={{ borderColor: accentColor + '60' }}
                />
                <button onClick={saveNote}><Check className="w-3.5 h-3.5" style={{ color: accentColor }} /></button>
              </div>
            ) : (
              <button
                className="flex items-center gap-1.5 group min-w-0"
                onClick={() => { setNoteInput(headerNote); setEditingNote(true); }}
              >
                <p
                  className="text-sm font-heading truncate italic"
                  style={{
                    color: noteTextColor,
                    textShadow: noteShadowStyle,
                  }}
                >
                  {headerNote}
                </p>
                <Pencil className="w-3 h-3 flex-shrink-0 opacity-0 group-hover:opacity-40 transition-opacity" style={{ color: noteTextColor }} />
              </button>
            )}
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {/* Exam mode button */}
            <a
              href="/exam"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-heading transition-all duration-200 hover:opacity-80"
              style={{
                background: 'rgba(255,255,255,0.06)',
                color: 'rgba(255,255,255,0.45)',
                border: '1px solid rgba(255,255,255,0.1)',
              }}
              title="Open Exam Mode"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Exam
            </a>

            {/* Tutorial button */}
            <button
              onClick={() => setShowTutorial(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-heading transition-all hover:opacity-80"
              style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.45)', border: '1px solid rgba(255,255,255,0.1)' }}
              title="Show tutorial"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Help
            </button>
            <FlipClockToggle showClock={showClock} onToggle={() => setShowClock(s => !s)} portalContainer={portalContainer} />
            <CountdownWidget portalContainer={portalContainer} />
            <ManualTimeLogger
              accent={accentColor}
              onLog={handleManualTimeLog}
              variant="popover"
              portalContainer={portalContainer}
            />
            <button
              onClick={() => setAutoStart(a => !a)}
              className="px-3 py-1.5 rounded-full text-xs font-heading transition-all duration-200"
              style={{
                background: autoStart ? accentColor + '33' : 'rgba(255,255,255,0.06)',
                color: autoStart ? accentColor : 'rgba(255,255,255,0.35)',
                border: `1px solid ${autoStart ? accentColor + '55' : 'transparent'}`,
              }}
              title="Toggle auto-start after session"
            >
              Auto Start
            </button>
            <TimerSettings
              theme={{ ...theme, bg: 'rgba(10,10,14,0.95)', text: '#FFFFFF', accent: 'rgba(255,255,255,0.6)' }}
              durations={durations}
              onDurationsChange={setDurations}
              portalContainer={portalContainer}
            />
            <ThemePicker
              currentTheme={theme}
              onThemeChange={setTheme}
              fontStyle={fontStyle}
              onFontStyleChange={setFontStyle}
              wallpaperIdx={wallpaperIdx}
              onWallpaperChange={handleWallpaperChange}
              customWallpaper={customWallpaper}
              onCustomWallpaper={handleCustomWallpaper}
              portalContainer={portalContainer}
            />
            <button
              onClick={toggleFullscreen}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-heading transition-all hover:opacity-80"
              style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.45)', border: '1px solid rgba(255,255,255,0.1)' }}
              title="Toggle fullscreen"
            >
              {isFullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
              {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            </button>
          </div>
        </header>

        {/* 3 columns */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">

          {/* LEFT */}
          <div
            className="w-full lg:w-[300px] flex-shrink-0 p-6 lg:p-8 flex flex-col gap-5 overflow-y-auto"
            style={{
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              background: 'linear-gradient(to right, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.18) 70%, transparent 100%)',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
            }}
          >
            {/* Flip clock (toggleable) */}
            <AnimatePresence>
              {showClock && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <FlipClock />
                </motion.div>
              )}
            </AnimatePresence>

            <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)' }} />

            {/* Countdowns in sidebar */}
            <CountdownsSidebar />

            <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)' }} />

            {/* Today's stats */}
            <div className="space-y-1.5">
              <p className="text-xs font-heading uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.25)' }}>Today</p>
              <p className="text-4xl font-heading font-light" style={{ color: accentColor }}>
                {focusHoursDisplay > 0
                  ? <>{focusHoursDisplay}<span className="text-base ml-1 font-normal" style={{ color: 'rgba(255,255,255,0.35)' }}>h</span>{' '}
                    {focusMinRemainder}<span className="text-base ml-0.5 font-normal" style={{ color: 'rgba(255,255,255,0.35)' }}>m</span></>
                  : <>{focusMinutesDisplay}<span className="text-base ml-1.5 font-normal" style={{ color: 'rgba(255,255,255,0.35)' }}>m focused</span></>
                }
              </p>
            </div>

            <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)' }} />

            {/* Lecture speed calculator */}
            <LectureSpeedCalc />

            <div className="flex-1 min-h-8" />

            {/* Bottom actions */}
            <a
              href="/trends"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-xs font-heading px-3 py-2 rounded-xl transition-all hover:opacity-70"
              style={{ color: 'rgba(255,255,255,0.35)', background: 'rgba(255,255,255,0.05)' }}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              View Trends ↗
            </a>
            <MusicPlayer />
          </div>

          {/* CENTER — Timer */}
          <div className="flex-1 flex flex-col items-center justify-center px-6 py-4 relative">
            <Timer
              theme={theme}
              durations={durations}
              onSessionComplete={handleSessionComplete}
              onStudySecond={handleStudySecond}
              onBreakSecond={handleBreakSecond}
              onStudyBreakStart={consumePendingStudyXP}
              autoStart={autoStart}
            />

            {/* Utility Timer — independent stopwatch/timer */}
            <div className="mt-8 w-full max-w-xs">
              <UtilityTimer />
            </div>

            <motion.button
              onClick={() => { playClick(); handleDone(); }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="mt-6 flex items-center justify-center gap-3 py-5 px-12 rounded-2xl font-heading font-semibold text-base transition-all duration-200"
              style={{
                background: accentColor + '18',
                border: `1px solid ${accentColor}44`,
                color: accentColor,
                minWidth: '260px',
                textShadow: '0 1px 4px rgba(0,0,0,0.5)',
              }}
            >
              <CheckCircle className="w-5 h-5" />
              Done for today
            </motion.button>
          </div>

          {/* RIGHT — Tasks */}
          <aside
            className="w-full lg:w-[340px] lg:min-h-0 p-6 lg:p-8 overflow-y-auto"
            style={{
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              background: 'linear-gradient(to left, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.18) 70%, transparent 100%)',
            }}
          >
            <TodoList
              theme={{ ...theme, bg: 'transparent', text: '#FFFFFF', accent: accentColor }}
              onTaskMilestone={handleTaskMilestone}
              onTaskComplete={(count) => {
                setSessionTasksFinished(prev => prev + count);
                incrementTodayStat('tasksCompleted', count);
              }}
              onLevelUp={() => incrementTodayStat('levelUps')}
              onXPAwarded={({ amount, levelUps }) => {
                addTodayNumber(TODAY_XP_KEY, amount);
                setSessionXpGained(prev => prev + amount);
                if (levelUps > 0) setSessionLevelUps(prev => prev + levelUps);
              }}
            />
          </aside>
        </div>
      </div>
    </motion.div>
  );
}
