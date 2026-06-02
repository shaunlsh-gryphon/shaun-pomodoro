import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Send } from 'lucide-react';

const DIARY_KEY = 'pomodoro-diary';

function loadEntries() {
  try { return JSON.parse(localStorage.getItem(DIARY_KEY)) || []; } catch { return []; }
}

function saveEntries(entries) {
  localStorage.setItem(DIARY_KEY, JSON.stringify(entries));
}

function formatTimestamp(iso) {
  const d = new Date(iso);
  return d.toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function DiaryPanel() {
  const [entries, setEntries] = useState(loadEntries);
  const [input, setInput] = useState('');
  const scrollRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  const submit = () => {
    const text = input.trim();
    if (!text) return;
    const entry = { id: Date.now(), text, timestamp: new Date().toISOString() };
    const next = [...entries, entry];
    setEntries(next);
    saveEntries(next);
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="space-y-2.5 flex flex-col">
      <div className="flex items-center gap-1.5">
        <BookOpen className="w-3.5 h-3.5" style={{ color: 'rgba(255,255,255,0.3)' }} />
        <p className="text-xs font-heading uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.25)' }}>
          Diary
        </p>
      </div>

      {/* Entries list */}
      <div
        ref={scrollRef}
        className="rounded-xl p-3 overflow-y-auto space-y-3"
        style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.08)',
          minHeight: '100px',
          maxHeight: '200px',
        }}
      >
        {entries.length === 0 ? (
          <p className="text-xs font-heading text-center mt-3" style={{ color: 'rgba(255,255,255,0.15)' }}>
            No entries yet. Write something.
          </p>
        ) : (
          entries.map(e => (
            <div key={e.id} className="space-y-0.5">
              <p className="text-white/20 text-xs font-mono">{formatTimestamp(e.timestamp)}</p>
              <p className="text-white/70 text-xs font-heading leading-relaxed whitespace-pre-wrap">{e.text}</p>
            </div>
          ))
        )}
      </div>

      {/* Input */}
      <div className="flex gap-2 items-end">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a note…"
          rows={2}
          className="flex-1 resize-none px-3 py-2 rounded-lg text-xs font-heading text-white placeholder:text-white/20 outline-none"
          style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
        />
        <button
          onClick={submit}
          className="p-2 rounded-lg transition-all hover:opacity-70 flex-shrink-0"
          style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)' }}
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}