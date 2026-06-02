export const XP_KEY = 'pomodoro-xp';

export function loadXP() {
  try {
    return parseInt(localStorage.getItem(XP_KEY), 10) || 0;
  } catch {
    return 0;
  }
}

export function xpForLevel(level) {
  return 400 + (level - 1) * 50;
}

export function getLevelFromXP(xp) {
  let level = 1;
  let accumulated = 0;
  while (true) {
    const needed = xpForLevel(level);
    if (accumulated + needed > xp) {
      return { level, progress: xp - accumulated, needed };
    }
    accumulated += needed;
    level++;
  }
}

export function addXP(amount) {
  const prev = loadXP();
  const next = Math.max(0, prev + amount);
  const levelBefore = getLevelFromXP(prev).level;
  const levelAfter = getLevelFromXP(next).level;
  localStorage.setItem(XP_KEY, String(next));
  return { prev, next, amount, levelBefore, levelAfter, levelUps: Math.max(0, levelAfter - levelBefore) };
}
