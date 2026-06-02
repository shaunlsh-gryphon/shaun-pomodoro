import React, { useState } from 'react';
import { FastForward } from 'lucide-react';

function parseMmSs(input) {
  // Accepts mm:ss or just minutes (e.g. "90" or "1:30")
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (trimmed.includes(':')) {
    const [mm, ss] = trimmed.split(':').map(Number);
    if (isNaN(mm) || isNaN(ss)) return null;
    return mm * 60 + ss;
  }
  const mins = parseFloat(trimmed);
  if (isNaN(mins)) return null;
  return mins * 60;
}

function fmtMmSs(totalSecs) {
  const m = Math.floor(totalSecs / 60);
  const s = Math.round(totalSecs % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function LectureSpeedCalc() {
  const [duration, setDuration] = useState('');
  const [speed, setSpeed] = useState('');

  const durationSecs = parseMmSs(duration);
  const speedNum = parseFloat(speed);
  const valid = durationSecs !== null && !isNaN(speedNum) && speedNum > 0;
  const result = valid ? durationSecs / speedNum : null;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-1.5 mb-1">
        <FastForward className="w-3.5 h-3.5" style={{ color: 'rgba(255,255,255,0.3)' }} />
        <p className="text-xs font-heading uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.25)' }}>
          Lecture Speed
        </p>
      </div>

      <div className="flex gap-2">
        <div className="flex-1">
          <input
            value={duration}
            onChange={e => setDuration(e.target.value)}
            placeholder="mm:ss"
            className="w-full px-3 py-2 rounded-lg text-sm font-mono text-white placeholder:text-white/20 outline-none text-center"
            style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
          />
          <p className="text-center text-white/20 text-xs font-heading mt-1">duration</p>
        </div>
        <div className="flex-1">
          <input
            value={speed}
            onChange={e => setSpeed(e.target.value)}
            placeholder="1.25×"
            className="w-full px-3 py-2 rounded-lg text-sm font-mono text-white placeholder:text-white/20 outline-none text-center"
            style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
          />
          <p className="text-center text-white/20 text-xs font-heading mt-1">speed</p>
        </div>
      </div>

      <div
        className="flex items-center justify-center py-2.5 rounded-xl"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        {result !== null ? (
          <div className="text-center">
            <span className="font-mono font-bold text-xl" style={{ color: 'rgba(255,255,255,0.9)' }}>
              {fmtMmSs(result)}
            </span>
            <span className="text-xs font-heading ml-2" style={{ color: 'rgba(255,255,255,0.3)' }}>
              at {speedNum}×
            </span>
          </div>
        ) : (
          <span className="text-xs font-heading" style={{ color: 'rgba(255,255,255,0.18)' }}>
            result appears here
          </span>
        )}
      </div>
    </div>
  );
}