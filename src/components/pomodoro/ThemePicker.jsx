import React, { useState } from 'react';
import { Palette, ChevronDown, Check, ImageIcon, Plus, X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { FONT_STYLE_KEY, FONT_STYLES } from '@/lib/fontStyles';
import { WALLPAPERS } from './WallpaperPicker';

const CUSTOM_WALLPAPERS_KEY = 'pomodoro-custom-wallpapers';

export const PRESET_THEMES = [
  {
    name: 'Raffles',
    bg: '#145A45',
    text: '#FFFFFF',
    accent: '#7CFFC4',
  },
  {
    name: 'Hadley-Hullet',
    bg: '#F8F5FF',
    text: '#1A1A2E',
    accent: '#7C3AED',
  },
  {
    name: 'Bayley-Waddle',
    bg: '#FFFBF0',
    text: '#1A1A1A',
    accent: '#F97316',
  },
  {
    name: 'Morrison-Richardson',
    bg: '#1E3A5F',
    text: '#FFFFFF',
    accent: '#60A5FA',
  },
  {
    name: 'Moor-Tarbet',
    bg: '#FFFFFF',
    text: '#1A1A1A',
    accent: '#DC2626',
  },
  {
    name: 'Buckle-Buckley',
    bg: '#F0FFF4',
    text: '#1A1A1A',
    accent: '#16A34A',
  },
];

function loadCustomWallpapers() {
  try { return JSON.parse(localStorage.getItem(CUSTOM_WALLPAPERS_KEY)) || []; } catch { return []; }
}

function saveCustomWallpapers(list) {
  localStorage.setItem(CUSTOM_WALLPAPERS_KEY, JSON.stringify(list));
}

export default function ThemePicker({
  currentTheme,
  onThemeChange,
  fontStyle,
  onFontStyleChange,
  wallpaperIdx,
  onWallpaperChange,
  customWallpaper,
  onCustomWallpaper,
  portalContainer,
}) {
  const [customBg, setCustomBg] = useState(currentTheme.bg);
  const [customText, setCustomText] = useState(currentTheme.text);
  const [customAccent, setCustomAccent] = useState(currentTheme.accent);
  const [urlInput, setUrlInput] = useState('');
  const [customWallpapers, setCustomWallpapers] = useState(() => loadCustomWallpapers());

  const applyCustom = () => {
    onThemeChange({ name: 'Custom', bg: customBg, text: customText, accent: customAccent });
  };

  const handleAddWallpaper = () => {
    const url = urlInput.trim();
    if (!url) return;
    const updated = [...customWallpapers, { url, thumb: url }];
    setCustomWallpapers(updated);
    saveCustomWallpapers(updated);
    onCustomWallpaper?.(url);
    setUrlInput('');
  };

  const handleDeleteWallpaper = (idx, e) => {
    e.stopPropagation();
    const updated = customWallpapers.filter((_, i) => i !== idx);
    setCustomWallpapers(updated);
    saveCustomWallpapers(updated);
    if (customWallpaper === customWallpapers[idx]?.url) {
      onWallpaperChange?.(-1);
    }
  };

  const isNoneWallpaper = wallpaperIdx === -1 && !customWallpaper;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-heading font-medium transition-all duration-300 hover:scale-105"
          title="Change theme"
          style={{ 
            background: currentTheme.accent + '20', 
            color: currentTheme.text,
            border: `1px solid ${currentTheme.accent}30`
          }}
        >
          <Palette className="w-4 h-4" />
          Customize
          <ChevronDown className="w-3 h-3" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[24rem] p-0" style={{ background: currentTheme.bg, border: `1px solid ${currentTheme.accent}30` }} container={portalContainer}>
        <div className="p-4 space-y-4 max-h-[78vh] overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
          <p className="text-xs font-heading font-semibold uppercase tracking-widest" style={{ color: currentTheme.text + '80' }}>
            Preset Themes
          </p>
          <div className="grid grid-cols-2 gap-2">
            {PRESET_THEMES.map((theme) => (
              <button
                key={theme.name}
                onClick={() => onThemeChange(theme)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-heading font-medium transition-all duration-200 hover:scale-[1.02]"
                style={{
                  background: theme.bg,
                  color: theme.text,
                  border: currentTheme.name === theme.name ? `2px solid ${theme.accent}` : `1px solid ${theme.accent}30`,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}
              >
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: theme.accent }} />
                {theme.name}
                {currentTheme.name === theme.name && <Check className="w-3 h-3 ml-auto" />}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t" style={{ borderColor: currentTheme.accent + '20' }}>
            <p className="text-xs font-heading font-semibold uppercase tracking-widest mb-3 flex items-center gap-2" style={{ color: currentTheme.text + '80' }}>
              <ImageIcon className="w-3.5 h-3.5" />
              Wallpaper
            </p>

            <button
              onClick={() => onWallpaperChange?.(-1)}
              className="w-full mb-3 py-2 rounded-lg text-xs font-heading transition-all duration-200"
              style={{
                background: isNoneWallpaper ? currentTheme.accent + '24' : 'rgba(255,255,255,0.06)',
                border: isNoneWallpaper ? `1px solid ${currentTheme.accent}66` : '1px solid rgba(255,255,255,0.1)',
                color: currentTheme.text,
              }}
            >
              None
            </button>

            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={urlInput}
                onChange={e => setUrlInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddWallpaper()}
                placeholder="Paste image URL..."
                className="flex-1 px-3 py-1.5 rounded-lg text-xs font-heading bg-transparent outline-none"
                style={{ border: '1px solid rgba(255,255,255,0.15)', color: currentTheme.text, background: 'rgba(255,255,255,0.06)' }}
              />
              <button
                onClick={handleAddWallpaper}
                className="px-2.5 py-1.5 rounded-lg text-xs font-heading transition-all hover:opacity-70 flex items-center gap-1"
                style={{ background: currentTheme.accent + '22', color: currentTheme.text, border: `1px solid ${currentTheme.accent}44` }}
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>

            {customWallpapers.length > 0 && (
              <>
                <p className="text-xs font-heading mb-2" style={{ color: currentTheme.text + '65' }}>Custom</p>
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {customWallpapers.map((w, i) => (
                    <div key={i} className="relative group">
                      <button
                        onClick={() => onCustomWallpaper?.(w.url)}
                        className="relative rounded-lg overflow-hidden transition-all duration-200 hover:scale-105 w-full"
                        style={{
                          aspectRatio: '16/9',
                          border: customWallpaper === w.url ? `2px solid ${currentTheme.accent}` : '2px solid transparent',
                        }}
                      >
                        <img src={w.thumb} alt="custom wallpaper" className="w-full h-full object-cover" onError={e => { e.target.style.display = 'none'; }} />
                        <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.22)' }} />
                      </button>
                      <button
                        onClick={(e) => handleDeleteWallpaper(i, e)}
                        className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ background: 'rgba(200,50,50,0.9)' }}
                      >
                        <X className="w-2.5 h-2.5 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            <p className="text-xs font-heading mb-2" style={{ color: currentTheme.text + '65' }}>Presets</p>
            <div className="grid grid-cols-4 gap-2">
              {WALLPAPERS.map((w, i) => (
                <button
                  key={w.label}
                  onClick={() => onWallpaperChange?.(i)}
                  className="relative rounded-lg overflow-hidden transition-all duration-200 hover:scale-105"
                  style={{
                    aspectRatio: '16/9',
                    border: !customWallpaper && wallpaperIdx === i ? `2px solid ${currentTheme.accent}` : '2px solid transparent',
                  }}
                  title={w.label}
                >
                  <img src={w.thumb} alt={w.label} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t" style={{ borderColor: currentTheme.accent + '20' }}>
            <p className="text-xs font-heading font-semibold uppercase tracking-widest mb-3" style={{ color: currentTheme.text + '80' }}>
              Font Style
            </p>
            <div className="grid grid-cols-1 gap-2 mb-4">
              {FONT_STYLES.map((style) => (
                <button
                  key={style.key}
                  onClick={() => {
                    localStorage.setItem(FONT_STYLE_KEY, style.key);
                    onFontStyleChange?.(style);
                  }}
                  className="text-left px-3 py-2.5 rounded-lg transition-all duration-200"
                  style={{
                    background: fontStyle?.key === style.key ? currentTheme.accent + '24' : 'rgba(255,255,255,0.06)',
                    border: fontStyle?.key === style.key ? `1px solid ${currentTheme.accent}66` : '1px solid rgba(255,255,255,0.1)',
                    color: currentTheme.text,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm" style={{ fontFamily: style.heading }}>{style.label}</span>
                    {fontStyle?.key === style.key && <Check className="w-3 h-3" />}
                  </div>
                  <p className="text-[10px] mt-1" style={{ color: currentTheme.text + '75', fontFamily: style.mono }}>{style.description}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t" style={{ borderColor: currentTheme.accent + '20' }}>
            <p className="text-xs font-heading font-semibold uppercase tracking-widest mb-3" style={{ color: currentTheme.text + '80' }}>
              Custom Colours
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label className="text-xs w-16 flex-shrink-0" style={{ color: currentTheme.text }}>Background</Label>
                <Input
                  type="color"
                  value={customBg}
                  onChange={(e) => setCustomBg(e.target.value)}
                  className="w-8 h-8 p-0 border-0 cursor-pointer rounded"
                />
                <span className="text-xs font-mono" style={{ color: currentTheme.text + '60' }}>{customBg}</span>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs w-16 flex-shrink-0" style={{ color: currentTheme.text }}>Text</Label>
                <Input
                  type="color"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  className="w-8 h-8 p-0 border-0 cursor-pointer rounded"
                />
                <span className="text-xs font-mono" style={{ color: currentTheme.text + '60' }}>{customText}</span>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs w-16 flex-shrink-0" style={{ color: currentTheme.text }}>Accent</Label>
                <Input
                  type="color"
                  value={customAccent}
                  onChange={(e) => setCustomAccent(e.target.value)}
                  className="w-8 h-8 p-0 border-0 cursor-pointer rounded"
                />
                <span className="text-xs font-mono" style={{ color: currentTheme.text + '60' }}>{customAccent}</span>
              </div>
              <Button
                onClick={applyCustom}
                className="w-full mt-2 text-xs font-heading"
                style={{ background: customAccent, color: '#FFFFFF' }}
              >
                Apply Custom Theme
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
