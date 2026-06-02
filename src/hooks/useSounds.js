// Web Audio API sound engine — C pentatonic scale across A3–G6
// All notes strictly pentatonic for a musical feel

// Reset task-tone counter on each page load so tones restart fresh
if (typeof window !== 'undefined') {
  const SESSION_TONE_KEY = 'pomodoro-session-task-count';
  localStorage.removeItem(SESSION_TONE_KEY);
}

const SESSION_TONE_KEY = 'pomodoro-session-task-count';

const C_PENTATONIC = [
  220.00,  // A3
  261.63,  // C4
  293.66,  // D4
  329.63,  // E4
  392.00,  // G4
  440.00,  // A4
  523.25,  // C5
  587.33,  // D5
  659.25,  // E5
  783.99,  // G5
  880.00,  // A5
  1046.50, // C6
  1174.66, // D6
  1318.51, // E6
  1567.98, // G6
];

function randomPent() {
  return C_PENTATONIC[Math.floor(Math.random() * C_PENTATONIC.length)];
}

function semitone(freq, n) {
  return freq * Math.pow(1.059463, n);
}

export function useSounds() {
  function getCtx() {
    return new (window.AudioContext || window.webkitAudioContext)();
  }

  function playClick() {
    const ctx = getCtx();
    const freq = randomPent();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.connect(g); g.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.85, ctx.currentTime + 0.07);
    g.gain.setValueAtTime(0.18, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.1);
  }

  function playPop() {
    const ctx = getCtx();
    const freq = randomPent();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.connect(g); g.connect(ctx.destination);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    g.gain.setValueAtTime(0.22, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.09);
  }

  // One tick per second for the last 5 seconds — ascending each tick
  function playCountdownTick(secondsLeft) {
    const ctx = getCtx();
    // 5→1 maps to lower→higher pitch
    const pitchMap = { 5: C_PENTATONIC[4], 4: C_PENTATONIC[6], 3: C_PENTATONIC[8], 2: C_PENTATONIC[10], 1: C_PENTATONIC[13] };
    const freq = pitchMap[secondsLeft] || C_PENTATONIC[8];
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.connect(g); g.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    g.gain.setValueAtTime(0.35, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.18);
  }

  // Majestic accomplished chord — study session done
  // Major 7th chord: C E G B, layered with reverb-like decay
  function playBreakStart() {
    const ctx = getCtx();
    // C major 7 chord spread over time
    const chord = [
      { freq: 261.63, delay: 0,    dur: 2.5, vol: 0.38 }, // C4
      { freq: 329.63, delay: 0.08, dur: 2.4, vol: 0.32 }, // E4
      { freq: 392.00, delay: 0.16, dur: 2.3, vol: 0.28 }, // G4
      { freq: 493.88, delay: 0.24, dur: 2.2, vol: 0.24 }, // B4
      { freq: 523.25, delay: 0.32, dur: 2.0, vol: 0.20 }, // C5 octave
      { freq: 659.25, delay: 0.05, dur: 1.8, vol: 0.16 }, // E5
    ];
    chord.forEach(({ freq, delay, dur, vol }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.connect(g); g.connect(ctx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
      g.gain.setValueAtTime(vol, ctx.currentTime + delay);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + dur);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + dur);
    });
    // Shimmer high note
    const shimOsc = ctx.createOscillator();
    const shimG = ctx.createGain();
    shimOsc.connect(shimG); shimG.connect(ctx.destination);
    shimOsc.type = 'sine';
    shimOsc.frequency.setValueAtTime(1046.50, ctx.currentTime + 0.6);
    shimG.gain.setValueAtTime(0.14, ctx.currentTime + 0.6);
    shimG.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.0);
    shimOsc.start(ctx.currentTime + 0.6);
    shimOsc.stop(ctx.currentTime + 2.0);
  }

  // Lock-in meditation bell — break done, time to focus
  // Deep resonant bowl-like tone with harmonics
  function playStudyStart() {
    const ctx = getCtx();
    // Primary bell tone
    const bowl = [
      { freq: 196.00, vol: 0.45, dur: 3.0 }, // G3 fundamental
      { freq: 392.00, vol: 0.22, dur: 2.5 }, // G4 octave
      { freq: 588.00, vol: 0.14, dur: 2.0 }, // near E5 (5th harmonic)
      { freq: 784.00, vol: 0.10, dur: 1.6 }, // G5
    ];
    bowl.forEach(({ freq, vol, dur }, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.connect(g); g.connect(ctx.destination);
      osc.type = i === 0 ? 'sine' : 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      g.gain.setValueAtTime(vol, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + dur);
    });
    // Strike transient — short click to simulate mallet hit
    const transOsc = ctx.createOscillator();
    const transG = ctx.createGain();
    transOsc.connect(transG); transG.connect(ctx.destination);
    transOsc.type = 'square';
    transOsc.frequency.setValueAtTime(196, ctx.currentTime);
    transG.gain.setValueAtTime(0.3, ctx.currentTime);
    transG.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    transOsc.start(ctx.currentTime);
    transOsc.stop(ctx.currentTime + 0.06);
  }

  // Task done — ascending semitone per task within this session (resets on page load)
  function playTaskDone() {
    const ctx = getCtx();
    const baseFreq = 220.00; // A3
    const maxSemitones = 36;
    const sessionCount = (() => { try { return parseInt(localStorage.getItem(SESSION_TONE_KEY)) || 0; } catch { return 0; } })();
    localStorage.setItem(SESSION_TONE_KEY, String(sessionCount + 1));
    const shift = Math.min(sessionCount, maxSemitones);
    
    // 4-note ascending arpeggio, each note also shifted up by shift
    const intervals = [0, 3, 7, 12]; // minor pentatonic intervals in semitones
    intervals.forEach((interval, i) => {
      const freq = semitone(baseFreq, shift + interval);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = i === intervals.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
      gain.gain.setValueAtTime(0.30, ctx.currentTime + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.55);
      osc.start(ctx.currentTime + i * 0.1);
      osc.stop(ctx.currentTime + i * 0.1 + 0.55);
    });
    // Sparkle top note
    const topFreq = semitone(baseFreq, shift + 19);
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc2.connect(g2); g2.connect(ctx.destination);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(topFreq, ctx.currentTime + 0.38);
    g2.gain.setValueAtTime(0.14, ctx.currentTime + 0.38);
    g2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.1);
    osc2.start(ctx.currentTime + 0.38);
    osc2.stop(ctx.currentTime + 1.1);
  }

  // Majestic level-up fanfare
  function playLevelUp() {
    const ctx = getCtx();
    // Triumphant ascending flourish: C–E–G–C–E octave
    const fanfare = [
      { freq: 261.63, delay: 0,    dur: 0.35, vol: 0.38 }, // C4
      { freq: 329.63, delay: 0.18, dur: 0.35, vol: 0.38 }, // E4
      { freq: 392.00, delay: 0.36, dur: 0.35, vol: 0.38 }, // G4
      { freq: 523.25, delay: 0.54, dur: 0.55, vol: 0.42 }, // C5
      { freq: 659.25, delay: 0.72, dur: 0.8,  vol: 0.36 }, // E5
      { freq: 783.99, delay: 0.90, dur: 1.2,  vol: 0.30 }, // G5
    ];
    fanfare.forEach(({ freq, delay, dur, vol }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.connect(g); g.connect(ctx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
      g.gain.setValueAtTime(vol, ctx.currentTime + delay);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + dur);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + dur);
    });
    // Final chord: C major triad sustained
    [261.63, 329.63, 392.00, 523.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.connect(g); g.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + 1.1);
      g.gain.setValueAtTime(0.18, ctx.currentTime + 1.1);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.5);
      osc.start(ctx.currentTime + 1.1);
      osc.stop(ctx.currentTime + 2.5);
    });
  }

  // Warm gong — "Done for today" — higher pitch, longer ~20s decay
  function playGong() {
    const ctx = getCtx();
    // Raised frequencies by roughly a perfect 5th compared to original
    const partials = [
      { freq: 130,  vol: 0.50, dur: 20 }, // C3
      { freq: 196,  vol: 0.28, dur: 18 }, // G3
      { freq: 261,  vol: 0.20, dur: 16 }, // C4
      { freq: 330,  vol: 0.14, dur: 13 }, // E4
      { freq: 392,  vol: 0.10, dur: 11 }, // G4
      { freq: 165,  vol: 0.18, dur: 17 }, // E3 shimmer
    ];
    partials.forEach(({ freq, vol, dur }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.connect(g); g.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + dur);
    });
    // Bright upper shimmer for warmth
    const shimOsc = ctx.createOscillator();
    const shimG = ctx.createGain();
    shimOsc.connect(shimG); shimG.connect(ctx.destination);
    shimOsc.type = 'triangle';
    shimOsc.frequency.setValueAtTime(523.25, ctx.currentTime + 0.1); // C5
    shimG.gain.setValueAtTime(0.18, ctx.currentTime + 0.1);
    shimG.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 8);
    shimOsc.start(ctx.currentTime + 0.1);
    shimOsc.stop(ctx.currentTime + 8);
    // Strike transient
    const hit = ctx.createOscillator();
    const hitG = ctx.createGain();
    hit.connect(hitG); hitG.connect(ctx.destination);
    hit.type = 'square';
    hit.frequency.setValueAtTime(150, ctx.currentTime);
    hitG.gain.setValueAtTime(0.45, ctx.currentTime);
    hitG.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    hit.start(ctx.currentTime);
    hit.stop(ctx.currentTime + 0.1);
  }

  // Urgent alert — 30s before break ends: 3 rapid descending pulses
  function playBreakWarning() {
    const ctx = getCtx();
    const pulses = [
      { freq: 880, delay: 0,    vol: 0.28, dur: 0.18 },
      { freq: 783, delay: 0.22, vol: 0.28, dur: 0.18 },
      { freq: 659, delay: 0.44, vol: 0.35, dur: 0.28 },
    ];
    pulses.forEach(({ freq, delay, vol, dur }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.connect(g); g.connect(ctx.destination);
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
      g.gain.setValueAtTime(vol, ctx.currentTime + delay);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + dur);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + dur);
    });
  }

  return { playClick, playPop, playCountdownTick, playBreakStart, playStudyStart, playTaskDone, playLevelUp, playGong, playBreakWarning };
}