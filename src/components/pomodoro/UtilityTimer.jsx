import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Timer, Watch, ChevronUp, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function pad(n) { return String(Math.floor(n)).padStart(2, '0'); }

export default function UtilityTimer() {
  const [mode, setMode] = useState('stopwatch'); // 'stopwatch' | 'timer'
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0); // seconds
  const [timerDuration, setTimerDuration] = useState(5 * 60); // seconds
  const [remaining, setRemaining] = useState(timerDuration);
  const [settingDuration, setSettingDuration] = useState(false);
  const [draftMins, setDraftMins] = useState(5);
  const [draftSecs, setDraftSecs] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const intervalRef = useRef(null);

  // Clear interval on unmount
  useEffect(() => () => clearInterval(intervalRef.current), []);

  useEffect(() => {
    clearInterval(intervalRef.current);
    if (!running) return;

    intervalRef.current = setInterval(() => {
      if (mode === 'stopwatch') {
        setElapsed(e => e + 1);
      } else {
        setRemaining(r => {
          if (r <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            return 0;
          }
          return r - 1;
        });
      }
    }, 1000);
  }, [running, mode]);

  const reset = () => {
    setRunning(false);
    clearInterval(intervalRef.current);
    if (mode === 'stopwatch') setElapsed(0);
    else setRemaining(timerDuration);
  };

  const switchMode = (m) => {
    setRunning(false);
    clearInterval(intervalRef.current);
    setElapsed(0);
    setRemaining(timerDuration);
    setMode(m);
    setSettingDuration(false);
  };

  const applyDuration = () => {
    const secs = (draftMins * 60) + draftSecs;
    setTimerDuration(secs);
    setRemaining(secs);
    setRunning(false);
    setSettingDuration(false);
  };

  const display = mode === 'stopwatch' ? elapsed : remaining;
  const hours = Math.floor(display / 3600);
  const mins = Math.floor((display % 3600) / 60);
  const secs = display % 60;

  return (
    <div className="w-full">
      {/* Collapse toggle */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl transition-all"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}
      >
        <div className="flex items-center gap-2">
          {mode === 'stopwatch'
            ? <Watch className="w-3.5 h-3.5" style={{ color: 'rgba(255,255,255,0.4)' }} />
            : <Timer className="w-3.5 h-3.5" style={{ color: 'rgba(255,255,255,0.4)' }} />
          }
          <span className="text-xs font-heading" style={{ color: 'rgba(255,255,255,0.35)' }}>
            {mode === 'stopwatch' ? 'Stopwatch' : 'Timer'}
          </span>
          <span className="text-xs font-mono ml-1" style={{ color: 'rgba(255,255,255,0.5)' }}>
            {hours > 0 ? `${pad(hours)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`}
          </span>
        </div>
        {expanded ? <ChevronUp className="w-3.5 h-3.5" style={{ color: 'rgba(255,255,255,0.3)' }} /> : <ChevronDown className="w-3.5 h-3.5" style={{ color: 'rgba(255,255,255,0.3)' }} />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="pt-3 space-y-3">
              {/* Mode tabs */}
              <div className="flex rounded-full p-0.5 gap-0.5" style={{ background: 'rgba(255,255,255,0.07)' }}>
                {(['stopwatch', 'timer']).map(m => (
                  <button
                    key={m}
                    onClick={() => switchMode(m)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-full text-xs font-heading transition-all duration-200"
                    style={{
                      background: mode === m ? 'rgba(255,255,255,0.15)' : 'transparent',
                      color: mode === m ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.35)',
                    }}
                  >
                    {m === 'stopwatch' ? <><Watch className="w-3 h-3" />Stopwatch</> : <><Timer className="w-3 h-3" />Timer</>}
                  </button>
                ))}
              </div>

              {/* Time display */}
              <div className="text-center">
                <span className="font-mono font-bold text-white" style={{ fontSize: '2.4rem', letterSpacing: '-0.02em', textShadow: '0 2px 12px rgba(0,0,0,0.7)' }}>
                  {hours > 0 ? `${pad(hours)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`}
                </span>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={reset}
                  className="p-2.5 rounded-full transition-all hover:opacity-60"
                  style={{ color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.07)' }}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setRunning(r => !r)}
                  disabled={mode === 'timer' && remaining === 0}
                  className="w-14 h-14 rounded-full flex items-center justify-center transition-all hover:opacity-90 active:scale-95"
                  style={{ background: 'rgba(255,255,255,0.12)', border: '1.5px solid rgba(255,255,255,0.25)' }}
                >
                  {running
                    ? <Pause className="w-5 h-5 text-white" />
                    : <Play className="w-5 h-5 ml-0.5 text-white" />
                  }
                </button>
                {mode === 'timer' && (
                  <button
                    onClick={() => {
                      setDraftMins(Math.floor(timerDuration / 60));
                      setDraftSecs(timerDuration % 60);
                      setSettingDuration(s => !s);
                    }}
                    className="p-2.5 rounded-full transition-all hover:opacity-60"
                    style={{ color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.07)' }}
                  >
                    <Timer className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Duration setter */}
              <AnimatePresence>
                {settingDuration && mode === 'timer' && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden"
                  >
                    <div className="flex items-center gap-2 justify-center">
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-xs font-heading" style={{ color: 'rgba(255,255,255,0.3)' }}>min</span>
                        <input
                          type="number"
                          min={0}
                          max={99}
                          value={draftMins}
                          onChange={e => setDraftMins(Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-16 text-center font-mono text-white text-lg rounded-lg outline-none py-1"
                          style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}
                        />
                      </div>
                      <span className="text-white/40 font-mono text-xl mt-4">:</span>
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-xs font-heading" style={{ color: 'rgba(255,255,255,0.3)' }}>sec</span>
                        <input
                          type="number"
                          min={0}
                          max={59}
                          value={draftSecs}
                          onChange={e => setDraftSecs(Math.min(59, Math.max(0, parseInt(e.target.value) || 0)))}
                          className="w-16 text-center font-mono text-white text-lg rounded-lg outline-none py-1"
                          style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}
                        />
                      </div>
                      <button
                        onClick={applyDuration}
                        className="px-3 py-1.5 rounded-lg text-xs font-heading transition-all hover:opacity-80 mt-5"
                        style={{ background: 'rgba(255,255,255,0.15)', color: 'white' }}
                      >
                        Set
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {mode === 'timer' && remaining === 0 && (
                <p className="text-center text-xs font-heading" style={{ color: 'rgba(255,100,100,0.8)' }}>
                  Time's up!
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}