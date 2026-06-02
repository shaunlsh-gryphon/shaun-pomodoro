import React, { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ImageIcon, X, Plus } from 'lucide-react';

const CUSTOM_WALLPAPERS_KEY = 'pomodoro-custom-wallpapers';

// Each wallpaper has a suggested theme name to match it
export const WALLPAPERS = [
  {
    label: 'Misty Forest',
    url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=200&q=70',
    theme: 'Buckle-Buckley',
  },
  {
    label: 'Alpine Summit',
    url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=200&q=70',
    theme: 'Morrison-Richardson',
  },
  {
    label: 'Northern Lights',
    url: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=200&q=70',
    theme: 'Raffles',
  },
  {
    label: 'Desert Dunes',
    url: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=200&q=70',
    theme: 'Bayley-Waddle',
  },
  {
    label: 'Snow Peaks',
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=200&q=70',
    theme: 'Moor-Tarbet',
  },
  {
    label: 'Foggy Lake',
    url: 'https://images.unsplash.com/photo-1520962880247-cfaf541c8724?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1520962880247-cfaf541c8724?w=200&q=70',
    theme: 'Morrison-Richardson',
  },
  {
    label: 'Autumn Forest',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=70',
    theme: 'Bayley-Waddle',
  },
  {
    label: 'Golden Prairie',
    url: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=200&q=70',
    theme: 'Bayley-Waddle',
  },
  {
    label: 'Birch Grove',
    url: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=200&q=70',
    theme: 'Buckle-Buckley',
  },
  {
    label: 'Rocky Coastline',
    url: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=200&q=70',
    theme: 'Morrison-Richardson',
  },
  {
    label: 'Sunrise Valley',
    url: 'https://images.unsplash.com/photo-1470770903676-69b98201ea1c?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1470770903676-69b98201ea1c?w=200&q=70',
    theme: 'Bayley-Waddle',
  },
  {
    label: 'Mountain Lake',
    url: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=200&q=70',
    theme: 'Raffles',
  },
  {
    label: 'Volcanic Lava',
    url: 'https://images.unsplash.com/photo-1510915228340-29c85a43dcfe?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1510915228340-29c85a43dcfe?w=200&q=70',
    theme: 'Moor-Tarbet',
  },
  {
    label: 'Arctic Tundra',
    url: 'https://images.unsplash.com/photo-1491002052546-bf38f186af56?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1491002052546-bf38f186af56?w=200&q=70',
    theme: 'Morrison-Richardson',
  },
];

// No-wallpaper option
export const NO_WALLPAPER = { label: 'None', url: null, thumb: null, theme: 'Hadley-Hullet' };

function loadCustomWallpapers() {
  try { return JSON.parse(localStorage.getItem(CUSTOM_WALLPAPERS_KEY)) || []; } catch { return []; }
}
function saveCustomWallpapers(list) {
  localStorage.setItem(CUSTOM_WALLPAPERS_KEY, JSON.stringify(list));
}

export default function WallpaperPicker({ theme, wallpaperIdx, onWallpaperChange, customWallpaper, onCustomWallpaper, onDeleteCustomWallpaper, portalContainer }) {
  const [urlInput, setUrlInput] = useState('');
  const [customWallpapers, setCustomWallpapers] = useState(() => loadCustomWallpapers());

  const handleAddUrl = () => {
    const url = urlInput.trim();
    if (!url) return;
    const updated = [...customWallpapers, { url, thumb: url }];
    setCustomWallpapers(updated);
    saveCustomWallpapers(updated);
    onCustomWallpaper(url);
    setUrlInput('');
  };

  const handleDeleteCustom = (idx, e) => {
    e.stopPropagation();
    const updated = customWallpapers.filter((_, i) => i !== idx);
    setCustomWallpapers(updated);
    saveCustomWallpapers(updated);
    // If we deleted the currently active custom wallpaper, clear it
    if (customWallpaper === customWallpapers[idx]?.url) {
      onWallpaperChange(-1);
    }
  };

  const isNone = wallpaperIdx === -1 && !customWallpaper;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="p-2.5 rounded-full transition-all duration-200 hover:scale-110"
          style={{ color: 'rgba(255,255,255,0.5)' }}
          title="Wallpaper"
        >
          <ImageIcon className="w-4 h-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="p-3"
        style={{ background: 'rgba(10,10,14,0.96)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(16px)', width: '22rem' }}
        container={portalContainer}
      >
        <p className="text-xs font-heading font-semibold uppercase tracking-widest mb-3" style={{ color: 'rgba(255,255,255,0.4)' }}>
          Wallpaper
        </p>

        {/* None button */}
        <button
          onClick={() => onWallpaperChange(-1)}
          className="w-full mb-3 py-2 rounded-lg text-xs font-heading transition-all duration-200"
          style={{
            background: isNone ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)',
            border: isNone ? '1px solid rgba(255,255,255,0.4)' : '1px solid rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.7)',
          }}
        >
          None
        </button>

        {/* URL input */}
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddUrl()}
            placeholder="Paste image URL..."
            className="flex-1 px-3 py-1.5 rounded-lg text-xs font-heading bg-transparent outline-none"
            style={{ border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.8)', background: 'rgba(255,255,255,0.05)' }}
          />
          <button
            onClick={handleAddUrl}
            className="px-2.5 py-1.5 rounded-lg text-xs font-heading transition-all hover:opacity-70 flex items-center gap-1"
            style={{ background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.15)' }}
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>

        {/* Scrollable wallpaper grid */}
        <div className="overflow-y-auto" style={{ maxHeight: '260px', scrollbarWidth: 'none' }}>
          {/* Custom wallpapers */}
          {customWallpapers.length > 0 && (
            <>
              <p className="text-xs font-heading mb-2" style={{ color: 'rgba(255,255,255,0.25)' }}>Custom</p>
              <div className="grid grid-cols-4 gap-2 mb-3">
                {customWallpapers.map((w, i) => (
                  <div key={i} className="relative group">
                    <button
                      onClick={() => onCustomWallpaper(w.url)}
                      className="relative rounded-lg overflow-hidden transition-all duration-200 hover:scale-105 w-full"
                      style={{
                        aspectRatio: '16/9',
                        border: customWallpaper === w.url ? '2px solid rgba(255,255,255,0.75)' : '2px solid transparent',
                      }}
                    >
                      <img src={w.thumb} alt="custom" className="w-full h-full object-cover" onError={e => { e.target.style.display = 'none'; }} />
                      <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.3)' }} />
                    </button>
                    {/* Delete button */}
                    <button
                      onClick={(e) => handleDeleteCustom(i, e)}
                      className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ background: 'rgba(200,50,50,0.9)' }}
                    >
                      <X className="w-2.5 h-2.5 text-white" />
                    </button>
                  </div>
                ))}
              </div>
              <p className="text-xs font-heading mb-2" style={{ color: 'rgba(255,255,255,0.25)' }}>Presets</p>
            </>
          )}

          {/* Preset wallpapers */}
          <div className="grid grid-cols-4 gap-2">
            {WALLPAPERS.map((w, i) => (
              <button
                key={i}
                onClick={() => onWallpaperChange(i)}
                className="relative rounded-lg overflow-hidden transition-all duration-200 hover:scale-105"
                style={{
                  aspectRatio: '16/9',
                  border: !customWallpaper && wallpaperIdx === i ? '2px solid rgba(255,255,255,0.75)' : '2px solid transparent',
                }}
                title={w.label}
              >
                <img src={w.thumb} alt={w.label} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}