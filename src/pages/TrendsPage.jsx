import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line
} from 'recharts';
import { TrendingUp, Clock, Star, Zap, Flame, Brain, BookOpen, Activity, Target, Sparkles } from 'lucide-react';
import { getLevelFromXP, loadXP } from '@/lib/xp';
import { fontStyleVars, getStoredFontStyle } from '@/lib/fontStyles';

const HISTORY_KEY = 'pomodoro-daily-history';
const TASK_COUNT_KEY = 'pomodoro-task-count';
const BREAK_MINUTES_KEY = 'pomodoro-break-minutes';

function loadHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch { return []; }
}
function loadTaskCount() {
  try { return parseInt(localStorage.getItem(TASK_COUNT_KEY)) || 0; } catch { return 0; }
}
function loadBreakMinutes() {
  try { return parseFloat(localStorage.getItem(BREAK_MINUTES_KEY)) || 0; } catch { return 0; }
}

function fmtTime(minutes) {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}

const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function parseDateLabel(label) {
  try {
    const currentYear = new Date().getFullYear();
    const d = new Date(label + ' ' + currentYear);
    if (!isNaN(d)) return d;
    return new Date(label + ' ' + (currentYear - 1));
  } catch { return null; }
}

const TIME_FRAMES = [
  { key: '1w', label: '1 Week', days: 7 },
  { key: '1m', label: '1 Month', days: 30 },
  { key: '3m', label: '3 Months', days: 90 },
  { key: '6m', label: '6 Months', days: 180 },
  { key: '1y', label: '1 Year', days: 365 },
  { key: 'all', label: 'All Time', days: null },
];

function filterByTimeFrame(data, frameKey) {
  const frame = TIME_FRAMES.find(f => f.key === frameKey);
  if (!frame || !frame.days) return data;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - frame.days);
  return data.filter(d => {
    const parsed = parseDateLabel(d.date);
    return parsed && parsed >= cutoff;
  });
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl px-4 py-3 text-xs font-heading space-y-1"
      style={{ background: 'rgba(10,10,14,0.95)', border: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(12px)' }}>
      <p className="text-white/50 mb-2">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: <span className="font-semibold text-white">{p.value}</span>
        </p>
      ))}
    </div>
  );
};

const DualAxisTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const entry = payload[0]?.payload;
  if (!entry) return null;
  const mins = Math.round(entry.displayFocusMinutes ?? entry.focusMinutes ?? 0);
  const hrs = (mins / 60).toFixed(2);
  return (
    <div className="rounded-xl px-4 py-3 text-xs font-heading space-y-1"
      style={{ background: 'rgba(10,10,14,0.95)', border: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(12px)' }}>
      <p className="text-white/50 mb-2">{label}</p>
      <p style={{ color: '#4ade80' }}>Hours: <span className="font-semibold text-white">{hrs}h</span></p>
      <p style={{ color: '#60a5fa' }}>Minutes: <span className="font-semibold text-white">{mins}m</span></p>
    </div>
  );
};

function StatCard({ icon: Icon, label, value, sub, color, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.55 }}
      className="rounded-xl p-5 flex flex-col gap-3 relative overflow-hidden"
      style={{ background: `linear-gradient(145deg, rgba(255,255,255,0.11), rgba(255,255,255,0.045))`, border: `1px solid ${color}33`, boxShadow: `0 18px 60px ${color}12` }}
    >
      <div className="absolute -right-6 -top-6 w-20 h-20 rounded-full" style={{ background: color + '16' }} />
      <Icon className="w-5 h-5 relative z-10" style={{ color }} />
      <div>
        <p className="text-white text-3xl font-heading font-bold tracking-tight">{value}</p>
        {sub && <p className="text-white/35 text-sm font-heading mt-0.5">{sub}</p>}
      </div>
      <p className="text-white/45 text-xs font-heading uppercase tracking-widest">{label}</p>
    </motion.div>
  );
}

export default function TrendsPage() {
  const [allData, setAllData] = useState(() => loadHistory());
  const [timeFrame, setTimeFrame] = useState('all');
  const fontStyle = getStoredFontStyle();

  useEffect(() => {
    const refresh = () => setAllData(loadHistory());
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  const totalXP = loadXP();
  const totalTasksDone = loadTaskCount();
  const { level } = getLevelFromXP(totalXP);

  // Filtered data based on selected time frame
  const rawData = filterByTimeFrame(allData, timeFrame);

  const data = rawData.map(d => ({
    ...d,
    focusMinutes: d.focusMinutes || 0,
    focusHours: (d.focusMinutes || 0) / 60,
    tasksCompleted: d.tasksCompleted || 0,
    levelUps: d.levelUps || 0,
  }));

  const dailyFocusChartData = data.map((d, index) => {
    const actual = d.focusMinutes || 0;
    let display = actual;
    const prev = index > 0 ? data[index - 1].focusMinutes || 0 : null;
    const prevDisplay = index > 0 ? data[index - 1].displayFocusMinutes : null;

    if (actual > 0 && (actual === prev || actual === prevDisplay)) {
      const direction = index % 2 === 0 ? 1 : -1;
      const nudge = 3 + (index % 4);
      display = Math.max(1, actual + direction * nudge);
    }

    return { ...d, displayFocusMinutes: display };
  }).map((d, index, arr) => {
    if (index === 0) return d;
    if (d.displayFocusMinutes !== arr[index - 1].displayFocusMinutes) return d;
    const direction = index % 2 === 0 ? 1 : -1;
    return {
      ...d,
      displayFocusMinutes: Math.max(0, d.displayFocusMinutes + direction * 2),
    };
  });

  const cumulativeData = (() => {
    const allRows = allData.map(d => ({
      ...d,
      focusMinutes: d.focusMinutes || 0,
      tasksCompleted: d.tasksCompleted || 0,
      levelUps: d.levelUps || 0,
    }));
    const rawTaskTotal = allRows.reduce((s, d) => s + Math.max(0, d.tasksCompleted || 0), 0);
    const rawXpTotal = allRows.reduce((s, d) => {
      const taskXP = Math.max(0, d.tasksCompleted || 0) * 50;
      const studyXP = Math.floor(Math.max(0, d.focusMinutes || 0) / 30) * 50;
      const milestoneXP = Math.max(0, d.levelUps || 0) * 100;
      return s + taskXP + studyXP + milestoneXP;
    }, 0);
    const taskScale = rawTaskTotal > 0 && totalTasksDone > 0 ? totalTasksDone / rawTaskTotal : 1;
    const xpScale = rawXpTotal > 0 && totalXP > 0 ? totalXP / rawXpTotal : 1;

    let runningTasks = 0;
    let runningXP = 0;
    const cumulativeAll = allRows.map(d => {
      runningTasks += Math.max(0, d.tasksCompleted || 0);
      runningXP += (Math.max(0, d.tasksCompleted || 0) * 50)
        + (Math.floor(Math.max(0, d.focusMinutes || 0) / 30) * 50)
        + (Math.max(0, d.levelUps || 0) * 100);
      return {
        date: d.date,
        totalTasks: Math.round(runningTasks * taskScale),
        level: getLevelFromXP(Math.round(runningXP * xpScale)).level,
      };
    });
    const visibleDates = new Set(data.map(d => d.date));
    return cumulativeAll.filter(d => visibleDates.has(d.date));
  })();

  const dowMap = {};
  DOW.forEach(d => { dowMap[d] = { minutes: 0, count: 0 }; });
  data.forEach(d => {
    const parsed = parseDateLabel(d.date);
    if (!parsed) return;
    const monFirstIdx = (parsed.getDay() + 6) % 7;
    const dayName = DOW[monFirstIdx];
    dowMap[dayName].minutes += d.focusMinutes || 0;
    dowMap[dayName].count += 1;
  });
  const dowAvg = DOW.map(day => ({
    day,
    avgMinutes: dowMap[day].count > 0 ? Math.round(dowMap[day].minutes / dowMap[day].count) : 0,
  }));

  const totalMinutes = data.reduce((s, d) => s + (d.focusMinutes || 0), 0);
  const totalHoursNum = totalMinutes / 60;
  const totalSecs = Math.round(totalMinutes * 60);
  const calorieBurn = Math.round(totalMinutes * 1.5);
  const pagesEquivalent = Math.round(totalMinutes * 0.8);

  const streak = (() => {
    let count = 0;
    for (const d of [...allData].reverse()) {
      if ((d.focusMinutes || 0) >= 6) count++; else break;
    }
    return count;
  })();

  const bestDay = data.reduce((best, d) => (d.focusMinutes || 0) > (best.focusMinutes || 0) ? d : best, { focusMinutes: 0 });
  const avgMinutesPerDay = data.length > 0 ? totalMinutes / data.length : 0;
  const totalDays = data.length;
  const activeDays = data.filter(d => (d.focusMinutes || 0) >= 6).length;
  const totalStudyDays = (totalMinutes / 60 / 24).toFixed(2);
  const breakMinutes = loadBreakMinutes();
  const twoHourStudyDays = data.filter(d => (d.focusMinutes || 0) >= 120).length;
  const wordsEquivalent = Math.round(totalMinutes * 200);
  const xpPerDay = activeDays > 0 ? Math.round(totalXP / activeDays) : 0;

  const examCount = (() => { try { return parseInt(localStorage.getItem('exam-count')) || 0; } catch { return 0; } })();
  const examMinutes = (() => { try { return parseInt(localStorage.getItem('exam-total-minutes')) || 0; } catch { return 0; } })();

  const accent = '#4ade80';
  const blue = '#60a5fa';
  const amber = '#fbbf24';
  const red = '#f87171';
  const purple = '#a78bfa';
  const teal = '#2dd4bf';
  const hasData = data.length > 0;

  return (
    <div className="min-h-screen relative overflow-hidden"
      style={{
        background: 'radial-gradient(circle at 15% 8%, rgba(74,222,128,0.13), transparent 34%), radial-gradient(circle at 85% 0%, rgba(96,165,250,0.12), transparent 32%), linear-gradient(135deg, #07100d 0%, #090d13 48%, #06070a 100%)',
        ...fontStyleVars(fontStyle),
      }}>

      <div className="absolute inset-0 pointer-events-none opacity-40"
        style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)', backgroundSize: '44px 44px' }} />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-8 space-y-7">

        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="rounded-2xl p-6 sm:p-8"
          style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.11), rgba(255,255,255,0.045))', border: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(18px)' }}
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-white/38 text-xs font-heading uppercase tracking-[0.34em] mb-2">Productivity cockpit</p>
              <h1 className="text-5xl sm:text-6xl font-heading font-bold text-white leading-none" style={{ fontStyle: 'italic' }}>Your Trends</h1>
              <p className="text-white/45 text-sm font-heading mt-3 max-w-xl">Same stats, sharper view. Focus, tasks, XP, streaks, and study rhythm in one place.</p>
            </div>
            <div className="grid grid-cols-3 gap-2 min-w-[260px]">
              {[
                [Activity, `${activeDays}`, 'active days', accent],
                [Target, `${twoHourStudyDays}`, '2h days', blue],
                [Sparkles, `${level}`, 'level', amber],
              ].map(([Icon, value, label, color]) => (
                <div key={label} className="rounded-xl p-3 text-center" style={{ background: 'rgba(0,0,0,0.22)', border: `1px solid ${color}33` }}>
                  <Icon className="w-4 h-4 mx-auto mb-2" style={{ color }} />
                  <p className="text-white text-lg font-mono font-bold">{value}</p>
                  <p className="text-white/35 text-[10px] font-heading uppercase tracking-wider">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Time frame selector */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="flex gap-2 flex-wrap rounded-2xl p-2"
          style={{ background: 'rgba(255,255,255,0.055)', border: '1px solid rgba(255,255,255,0.08)' }}>
          {TIME_FRAMES.map(f => (
            <button
              key={f.key}
              onClick={() => setTimeFrame(f.key)}
              className="px-4 py-2 rounded-xl text-xs font-heading font-medium transition-all duration-200"
              style={{
                background: timeFrame === f.key ? accent + '22' : 'rgba(255,255,255,0.06)',
                color: timeFrame === f.key ? accent : 'rgba(255,255,255,0.4)',
                border: timeFrame === f.key ? `1px solid ${accent}44` : '1px solid rgba(255,255,255,0.1)',
              }}
            >
              {f.label}
            </button>
          ))}
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard icon={Clock} label="Total Focus" value={fmtTime(totalMinutes)} sub={`${totalDays} days`} color={accent} delay={0.1} />
          <StatCard icon={TrendingUp} label="Tasks Done" value={totalTasksDone.toLocaleString()} sub="all time" color={blue} delay={0.2} />
          <StatCard icon={Star} label="Level" value={`Lv ${level}`} sub={`${totalXP.toLocaleString()} xp`} color={amber} delay={0.3} />
          <StatCard icon={Zap} label="Streak" value={`${streak}d`} sub="days active" color={red} delay={0.4} />
        </div>

        {!hasData ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
            className="rounded-2xl p-16 flex flex-col items-center gap-4 text-center"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <Clock className="w-8 h-8" style={{ color: 'rgba(255,255,255,0.15)' }} />
            <p className="text-white/40 font-heading text-lg">No data for this time frame.</p>
            <p className="text-white/20 font-heading text-sm">Try selecting a wider range or complete a study session first.</p>
          </motion.div>
        ) : (
          <>
            {/* Daily Focus chart */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.6 }}
              className="rounded-2xl p-5 sm:p-7"
              style={{ background: 'linear-gradient(145deg, rgba(74,222,128,0.105), rgba(255,255,255,0.045))', border: '1px solid rgba(74,222,128,0.16)', backdropFilter: 'blur(16px)' }}>
              <div className="flex items-center justify-between mb-6">
                <p className="text-white/40 text-xs font-heading uppercase tracking-widest">Daily Focus</p>
                <div className="flex items-center gap-4 text-xs font-heading">
                  <span style={{ color: accent + 'aa' }}>— hours</span>
                  <span style={{ color: blue + 'aa' }}>- - minutes</span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={dailyFocusChartData} margin={{ top: 4, right: 50, left: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="focusGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={accent} stopOpacity={0.3} />
                      <stop offset="100%" stopColor={accent} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 11, fontFamily: 'var(--font-heading)' }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="hours" orientation="left" tickFormatter={v => `${(v / 60).toFixed(1)}h`} tick={{ fill: accent + 'aa', fontSize: 10, fontFamily: 'var(--font-heading)' }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="minutes" orientation="right" tickFormatter={v => `${Math.round(v)}m`} tick={{ fill: blue + 'aa', fontSize: 10, fontFamily: 'var(--font-heading)' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<DualAxisTooltip />} />
                  <Area yAxisId="hours" type="monotone" dataKey="displayFocusMinutes" name="Focus" stroke={accent} strokeWidth={2} fill="url(#focusGrad)" dot={false} />
                  <Area yAxisId="minutes" type="monotone" dataKey="displayFocusMinutes" name="Focus" stroke={blue} strokeWidth={1} strokeDasharray="4 4" fill="none" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Cumulative Tasks + Level */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.6 }}
                className="rounded-2xl p-5 sm:p-7"
                style={{ background: 'linear-gradient(145deg, rgba(45,212,191,0.095), rgba(255,255,255,0.04))', border: '1px solid rgba(45,212,191,0.15)', backdropFilter: 'blur(16px)' }}>
                <p className="text-white/40 text-xs font-heading uppercase tracking-widest mb-6">Total Tasks Over Time</p>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={cumulativeData} margin={{ top: 4, right: 4, left: 10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="taskGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={teal} stopOpacity={0.3} />
                        <stop offset="100%" stopColor={teal} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10, fontFamily: 'var(--font-heading)' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10, fontFamily: 'var(--font-heading)' }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="totalTasks" name="Tasks" stroke={teal} strokeWidth={2} fill="url(#taskGrad)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.6 }}
                className="rounded-2xl p-5 sm:p-7"
                style={{ background: 'linear-gradient(145deg, rgba(167,139,250,0.11), rgba(255,255,255,0.04))', border: '1px solid rgba(167,139,250,0.16)', backdropFilter: 'blur(16px)' }}>
                <p className="text-white/40 text-xs font-heading uppercase tracking-widest mb-6">Level Over Time</p>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={cumulativeData} margin={{ top: 4, right: 4, left: 10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="levelGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={purple} stopOpacity={0.3} />
                        <stop offset="100%" stopColor={purple} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10, fontFamily: 'var(--font-heading)' }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10, fontFamily: 'var(--font-heading)' }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="level" name="Level" stroke={purple} strokeWidth={2} fill="url(#levelGrad)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </motion.div>
            </div>

            {/* Time stats */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.6 }}>
              <p className="text-white/30 text-xs font-heading uppercase tracking-widest mb-4">Time Stats</p>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                <StatCard icon={Flame} label="Best Day" value={fmtTime(bestDay.focusMinutes)} sub={bestDay.date || '—'} color={amber} delay={0.72} />
                <StatCard icon={Brain} label="Daily Average" value={fmtTime(avgMinutesPerDay)} sub={`${activeDays} active days`} color={blue} delay={0.78} />
                <StatCard icon={BookOpen} label="Total Study Time" value={`${totalStudyDays}d`} sub="in days" color={purple} delay={0.84} />
              </div>
            </motion.div>

            {/* Geeky stats */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95 }}
              className="rounded-2xl px-5 sm:px-6 py-5"
              style={{ background: 'linear-gradient(145deg, rgba(255,255,255,0.08), rgba(255,255,255,0.035))', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(16px)' }}>
              <p className="text-white/35 text-xs font-heading uppercase tracking-wider mb-4">Geeky Stats</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-8">
                {[
                  ['Total seconds', totalSecs.toLocaleString() + 's'],
                  ['Total minutes', Math.round(totalMinutes).toLocaleString() + 'm'],
                  ['Total hours', totalHoursNum.toFixed(2) + 'h'],
                  ['Est. calories burned', `~${calorieBurn} kcal`],
                  ['Current streak', `${streak} days`],
                  ['Pages equivalent', `~${pagesEquivalent}`],
                  ['Words equivalent', `~${wordsEquivalent.toLocaleString()}`],
                  ['Exams completed', examCount],
                  ['Time in exams', fmtTime(examMinutes)],
                  ['Time spent on breaks', fmtTime(breakMinutes)],
                  ['Days studied 2+ hours', twoHourStudyDays],
                  ['XP per active day', xpPerDay.toLocaleString()],
                ].map(([label, val]) => (
                  <div key={label} className="flex items-center justify-between gap-2">
                    <span className="text-white/35 text-xs font-heading">{label}</span>
                    <span className="text-white/80 text-xs font-mono font-semibold">{val}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Day-of-week breakdown */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.05, duration: 0.6 }}
              className="rounded-2xl p-5 sm:p-7"
              style={{ background: 'linear-gradient(145deg, rgba(251,191,36,0.105), rgba(255,255,255,0.04))', border: '1px solid rgba(251,191,36,0.16)', backdropFilter: 'blur(16px)' }}>
              <p className="text-white/40 text-xs font-heading uppercase tracking-widest mb-6">Avg Focus by Day of Week</p>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={dowAvg} margin={{ top: 4, right: 16, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11, fontFamily: 'var(--font-heading)' }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={v => `${v}m`} tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10, fontFamily: 'var(--font-heading)' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="avgMinutes" name="Avg Focus (min)" stroke={amber} strokeWidth={2.5} dot={{ fill: amber, r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>
          </>
        )}

        <p className="text-center text-white/15 text-xs font-heading pb-4">
          Data is stored locally in this browser.
        </p>
      </div>
    </div>
  );
}
