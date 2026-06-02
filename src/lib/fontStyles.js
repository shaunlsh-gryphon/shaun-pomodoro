export const FONT_STYLE_KEY = 'pomodoro-font-style';

export const FONT_STYLES = [
  {
    key: 'normal',
    label: 'Normal',
    description: 'Clean, readable, focused.',
    heading: "'Space Grotesk', sans-serif",
    mono: "'JetBrains Mono', monospace",
  },
  {
    key: 'futuristic',
    label: 'Futuristic',
    description: 'Geometric, sci-fi, Orbitron-like.',
    heading: "'Orbitron', sans-serif",
    mono: "'JetBrains Mono', monospace",
  },
  {
    key: 'classy',
    label: 'Classy',
    description: 'Editorial, calm, refined.',
    heading: "'DM Serif Display', serif",
    mono: "'IBM Plex Mono', monospace",
  },
];

export function getStoredFontStyle() {
  const stored = localStorage.getItem(FONT_STYLE_KEY);
  return FONT_STYLES.find(style => style.key === stored) || FONT_STYLES[0];
}

export function fontStyleVars(style) {
  return {
    '--font-heading': style.heading,
    '--font-mono': style.mono,
  };
}
