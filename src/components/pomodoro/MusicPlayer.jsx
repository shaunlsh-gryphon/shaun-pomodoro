import React, { useState } from 'react';
import { Music, ChevronUp, ChevronDown, Link } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function extractVideoId(input) {
  if (!input) return null;
  const trimmed = input.trim();
  const short = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]+)/);
  if (short) return short[1];
  const full = trimmed.match(/[?&]v=([a-zA-Z0-9_-]+)/);
  if (full) return full[1];
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  return null;
}

const DEFAULT_VIDEO_ID = 'EWrX250Zhko';

export default function MusicPlayer() {
  const [expanded, setExpanded] = useState(false);
  const [inputVal, setInputVal] = useState('');
  const [videoId, setVideoId] = useState(DEFAULT_VIDEO_ID);
  const [showInput, setShowInput] = useState(false);
  const [error, setError] = useState('');

  const handleLoad = () => {
    const id = extractVideoId(inputVal);
    if (id) {
      setVideoId(id);
      setError('');
      setShowInput(false);
      setInputVal('');
      setExpanded(true);
    } else {
      setError('Paste a valid YouTube URL or video ID');
    }
  };

  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`;

  return (
    <div className="w-full">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex-1 flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200"
          style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <div className="flex items-center gap-2">
            <Music className="w-4 h-4 text-white/60" />
            <span className="text-xs font-heading font-medium text-white/70">Music</span>
          </div>
          {expanded ? <ChevronDown className="w-4 h-4 text-white/30" /> : <ChevronUp className="w-4 h-4 text-white/30" />}
        </button>
        <button
          onClick={() => { setShowInput(!showInput); setError(''); }}
          className="p-3 rounded-xl transition-all duration-200 hover:opacity-80"
          style={{ background: showInput ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
          title="Change YouTube video"
        >
          <Link className="w-4 h-4 text-white/50" />
        </button>
      </div>

      <AnimatePresence>
        {showInput && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pt-2 space-y-1.5">
              <div className="flex gap-2">
                <input
                  autoFocus
                  value={inputVal}
                  onChange={(e) => { setInputVal(e.target.value); setError(''); }}
                  placeholder="Paste YouTube URL or video ID..."
                  className="flex-1 px-3 py-2 rounded-lg text-xs font-heading text-white placeholder:text-white/30 outline-none"
                  style={{ background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.15)' }}
                  onKeyDown={(e) => e.key === 'Enter' && handleLoad()}
                />
                <button
                  onClick={handleLoad}
                  className="px-4 py-2 rounded-lg text-xs font-heading font-semibold text-white transition-all hover:opacity-80"
                  style={{ background: 'rgba(255,255,255,0.18)' }}
                >
                  Load
                </button>
              </div>
              {error && <p className="text-xs text-red-400 font-heading px-1">{error}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* iframe always mounted so music keeps playing when collapsed */}
      <div
        className="overflow-hidden transition-all duration-300"
        style={{ maxHeight: expanded ? '300px' : '0px', opacity: expanded ? 1 : 0 }}
      >
        <div className="pt-2">
          <div className="relative w-full rounded-xl overflow-hidden" style={{ paddingBottom: '56.25%' }}>
            <iframe
              key={videoId}
              className="absolute inset-0 w-full h-full"
              src={embedUrl}
              title="Music Player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </div>
  );
}
