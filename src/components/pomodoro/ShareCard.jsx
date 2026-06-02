import React from 'react';

export const SHARE_TEMPLATES = [
  { key: 'editorial', label: 'Editorial', mood: 'clean' },
  { key: 'cinematic', label: 'Cinematic', mood: 'wallpaper' },
  { key: 'neonGrid', label: 'Neon Grid', mood: 'bold' },
];

export function fmtDuration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function buildShareStats(stats, sessionStartTime) {
  const totalStudySeconds = stats.totalStudySeconds || 0;
  const totalMins = Math.floor(totalStudySeconds / 60);
  const sessionDate = sessionStartTime ? new Date(sessionStartTime) : new Date();
  return {
    studyTime: fmtDuration(totalStudySeconds),
    shortStudyTime: fmtDuration(totalStudySeconds).split(':').slice(0, 2).join(':'),
    breakTime: fmtDuration(stats.totalBreakSeconds || 0),
    tasksFinished: stats.tasksFinished || 0,
    xpGained: stats.xpGained || 0,
    levelUps: stats.levelUps || 0,
    calories: Math.round(totalMins * 1.5),
    streak: stats.streak || 0,
    pages: Math.round(totalMins * 0.8),
    words: Math.round(totalMins * 200).toLocaleString(),
    daysStudied: stats.daysStudied || 0,
    date: sessionDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
    dayName: sessionDate.toLocaleDateString('en-GB', { weekday: 'long' }),
  };
}

export function encodeSharePayload(payload) {
  const json = JSON.stringify(payload);
  return btoa(unescape(encodeURIComponent(json)));
}

export function decodeSharePayload(encoded) {
  const json = decodeURIComponent(escape(atob(encoded)));
  return JSON.parse(json);
}

function Row({ label, value }) {
  return (
    <div className="min-h-[31px] flex items-center justify-between gap-3 border-b border-black/10 last:border-b-0">
      <span className="text-[8px] uppercase tracking-[0.18em] leading-none opacity-50">{label}</span>
      <span className="text-[13px] font-mono font-semibold tabular-nums text-right leading-none">{value}</span>
    </div>
  );
}

function Tile({ label, value, dark = false }) {
  return (
    <div
      className="rounded-xl px-2.5 py-2 min-w-0 min-h-[52px] flex flex-col items-center justify-center text-center"
      style={{
        background: dark ? 'rgba(0,0,0,0.32)' : 'rgba(255,255,255,0.12)',
        border: `1px solid ${dark ? 'rgba(255,255,255,0.11)' : 'rgba(255,255,255,0.16)'}`,
      }}
    >
      <p className="w-full text-[7px] uppercase tracking-[0.13em] leading-none opacity-55 truncate">{label}</p>
      <p className="w-full text-[12px] font-mono font-bold leading-none mt-1.5 truncate">{value}</p>
    </div>
  );
}

export default function ShareCard({ cardRef, template, bg, theme, name, shareStats }) {
  const accent = theme?.accent || '#4ade80';
  const templateKey = template?.key || 'editorial';
  const coreStats = [
    ['Breaks', shareStats.breakTime],
    ['Tasks', shareStats.tasksFinished],
    ['XP', `+${shareStats.xpGained}`],
    ['Streak', `${shareStats.streak}d`],
    ['Pages', `~${shareStats.pages}`],
    ['Words', `~${shareStats.words}`],
  ];

  if (templateKey === 'cinematic') {
    return (
      <div
        ref={cardRef}
        className="relative overflow-hidden rounded-[30px] p-6 text-white flex flex-col justify-between"
        style={{
          width: 270,
          height: 480,
          backgroundImage: bg
            ? `linear-gradient(180deg, rgba(0,0,0,0.22), rgba(0,0,0,0.76)), url(${bg})`
            : `linear-gradient(160deg, #0a0a0f, ${accent}33 58%, #000)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          border: '1px solid rgba(255,255,255,0.22)',
          boxShadow: `0 24px 90px ${accent}2f`,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[8px] uppercase tracking-[0.32em] text-white/55">Daily Study</p>
            <h2 className="mt-2 text-[29px] font-heading font-bold italic leading-[0.95]">{name}</h2>
          </div>
          <div className="h-6 rounded-full px-2 text-[8px] font-mono flex items-center justify-center leading-none" style={{ background: accent, color: '#050505' }}>
            {shareStats.streak}d
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[60px] font-mono font-bold leading-none tabular-nums" style={{ color: accent }}>{shareStats.shortStudyTime}</p>
          <p className="text-[9px] uppercase tracking-[0.28em] text-white/58">hours focused today</p>
        </div>

        <div className="space-y-2">
          {coreStats.slice(0, 4).map(([label, value]) => (
            <div key={label} className="min-h-[34px] flex items-center justify-between rounded-xl px-3" style={{ background: 'rgba(0,0,0,0.34)', border: '1px solid rgba(255,255,255,0.12)' }}>
              <span className="text-[8px] uppercase tracking-[0.18em] leading-none text-white/48">{label}</span>
              <span className="text-[13px] font-mono font-semibold leading-none">{value}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-4 text-[9px] text-white/52">
          <span>{shareStats.date}</span>
          <span className="text-right">{shareStats.dayName}</span>
        </div>
      </div>
    );
  }

  if (templateKey === 'neonGrid') {
    return (
      <div
        ref={cardRef}
        className="relative overflow-hidden rounded-[24px] p-4 text-white"
        style={{
          width: 270,
          height: 480,
          background: `radial-gradient(circle at 18% 8%, ${accent}66, transparent 25%), linear-gradient(145deg, #05070b, #0d1420 58%, #020204)`,
          border: `1.5px solid ${accent}88`,
          boxShadow: `0 0 42px ${accent}28`,
        }}
      >
        <div className="h-full grid grid-rows-[auto_auto_1fr_auto] gap-3">
          <div className="flex items-center justify-between">
            <p className="text-[8px] uppercase tracking-[0.28em] text-white/45">Recap</p>
            <p className="h-6 flex items-center justify-center text-[8px] font-mono px-2 rounded-full leading-none" style={{ color: '#050505', background: accent }}>+{shareStats.xpGained} XP</p>
          </div>

          <div>
            <h2 className="text-[22px] font-heading font-bold leading-none">{name}</h2>
            <p className="text-[9px] text-white/42 mt-1">{shareStats.date}</p>
          </div>

          <div className="content-center grid grid-cols-2 gap-1.5">
            <div className="col-span-2 rounded-2xl p-3" style={{ background: 'rgba(255,255,255,0.1)', border: `1px solid ${accent}33` }}>
              <p className="text-[8px] uppercase tracking-[0.2em] leading-none text-white/45">study time</p>
              <p className="text-[32px] font-mono font-black leading-none mt-1 tabular-nums" style={{ color: accent }}>{shareStats.studyTime}</p>
            </div>
            {coreStats.slice(0, 6).map(([label, value]) => <Tile key={label} label={label} value={value} dark />)}
          </div>

          <div className="min-h-[34px] rounded-2xl px-3 flex justify-between items-center gap-3 text-[9px] leading-none" style={{ background: 'rgba(255,255,255,0.075)' }}>
            <span>{shareStats.levelUps} level-ups</span>
            <span className="text-right">{shareStats.daysStudied} days studied</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      className="relative overflow-hidden rounded-[28px] p-6 flex flex-col"
      style={{
        width: 270,
        height: 480,
        background: 'linear-gradient(180deg, #fbf7ef 0%, #eee4d5 100%)',
        color: '#15110b',
        border: '1px solid rgba(0,0,0,0.1)',
        boxShadow: '0 24px 70px rgba(0,0,0,0.18)',
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[8px] uppercase tracking-[0.3em] text-black/45">Study Log</p>
        <p className="h-6 flex items-center justify-center text-[8px] font-mono px-2 rounded-full whitespace-nowrap leading-none" style={{ background: accent, color: '#050505' }}>{shareStats.dayName}</p>
      </div>

      <div className="mt-8">
        <h2 className="text-[27px] font-heading font-bold italic leading-[0.98]">{name}'s<br />daily focus</h2>
        <div className="w-14 h-1 mt-4 rounded-full" style={{ background: accent }} />
      </div>

      <div className="mt-7">
        <p className="text-[8px] uppercase tracking-[0.26em] leading-none text-black/45">total study</p>
        <p className="text-[36px] font-mono font-black leading-none mt-2 tabular-nums">{shareStats.studyTime}</p>
      </div>

      <div className="mt-6 rounded-2xl p-3" style={{ background: 'rgba(255,255,255,0.52)', border: '1px solid rgba(0,0,0,0.08)' }}>
        {[
          ['Breaks', shareStats.breakTime],
          ['Tasks', shareStats.tasksFinished],
          ['XP gained', `+${shareStats.xpGained}`],
          ['Streak', `${shareStats.streak} days`],
          ['Pages / words', `~${shareStats.pages} / ${shareStats.words}`],
        ].map(([label, value]) => <Row key={label} label={label} value={value} />)}
      </div>

      <div className="mt-auto flex items-end justify-between gap-4 text-[9px] text-black/45">
        <span>{shareStats.date}</span>
        <span className="text-right">~{shareStats.calories} kcal</span>
      </div>
    </div>
  );
}
