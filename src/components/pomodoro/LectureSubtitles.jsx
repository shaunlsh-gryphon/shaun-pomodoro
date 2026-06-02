import React, { useState, useEffect, useRef } from 'react';
import { Captions, CaptionsOff } from 'lucide-react';

export default function LectureSubtitles() {
  const [enabled, setEnabled] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);
  const linesRef = useRef([]);
  const scrollRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      // Cleanup
      recognitionRef.current?.stop();
      recognitionRef.current = null;
      streamRef.current?.getTracks().forEach(t => t.stop());
      streamRef.current = null;
      audioCtxRef.current?.close();
      audioCtxRef.current = null;
      setInterim('');
      return;
    }

    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setError('Speech recognition not supported in this browser.');
      setEnabled(false);
      return;
    }

    // Ask user to share a tab/screen WITH audio — this captures system audio, not mic
    navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
      .then(stream => {
        streamRef.current = stream;

        // Route the system audio into the SpeechRecognition API via Web Audio
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioContext();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const dest = ctx.createMediaStreamDestination();
        source.connect(dest);

        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        const rec = new SR();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-US';
        recognitionRef.current = rec;

        rec.onresult = (e) => {
          let interimText = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const result = e.results[i];
            if (result.isFinal) {
              const text = result[0].transcript.trim();
              if (text) {
                linesRef.current = [...linesRef.current, text];
                if (linesRef.current.length > 60) linesRef.current = linesRef.current.slice(-60);
                setTranscript(linesRef.current.join('\n'));
              }
            } else {
              interimText += result[0].transcript;
            }
          }
          setInterim(interimText);
        };

        rec.onerror = (e) => {
          if (e.error !== 'no-speech') setError(`Error: ${e.error}`);
        };

        rec.onend = () => {
          if (recognitionRef.current) {
            try { recognitionRef.current.start(); } catch {}
          }
        };

        // When user stops sharing
        stream.getVideoTracks()[0]?.addEventListener('ended', () => {
          setEnabled(false);
        });

        rec.start();
        setError(null);
      })
      .catch(err => {
        if (err.name !== 'NotAllowedError') setError('Could not capture system audio.');
        setEnabled(false);
      });

    return () => {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
      streamRef.current?.getTracks().forEach(t => t.stop());
      streamRef.current = null;
      audioCtxRef.current?.close();
      audioCtxRef.current = null;
    };
  }, [enabled]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript, interim]);

  const lines = transcript ? transcript.split('\n').filter(Boolean) : [];

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Captions className="w-3.5 h-3.5" style={{ color: 'rgba(255,255,255,0.3)' }} />
          <p className="text-xs font-heading uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.25)' }}>
            Subtitles
          </p>
        </div>
        <button
          onClick={() => setEnabled(e => !e)}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-heading transition-all"
          style={{
            background: enabled ? 'rgba(74,222,128,0.15)' : 'rgba(255,255,255,0.06)',
            border: `1px solid ${enabled ? 'rgba(74,222,128,0.35)' : 'rgba(255,255,255,0.1)'}`,
            color: enabled ? '#4ade80' : 'rgba(255,255,255,0.35)',
          }}
        >
          {enabled ? <Captions className="w-3 h-3" /> : <CaptionsOff className="w-3 h-3" />}
          {enabled ? 'On' : 'Off'}
        </button>
      </div>

      {error && (
        <p className="text-xs font-heading" style={{ color: '#f87171' }}>{error}</p>
      )}

      {!enabled && !error && (
        <p className="text-xs font-heading" style={{ color: 'rgba(255,255,255,0.2)' }}>
          You'll be asked to share a tab with audio — pick your lecture tab.
        </p>
      )}

      <div
        ref={scrollRef}
        className="rounded-xl p-3 overflow-y-auto"
        style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.08)',
          minHeight: '90px',
          maxHeight: '160px',
        }}
      >
        {!enabled && lines.length === 0 ? (
          <p className="text-xs font-heading text-center mt-4" style={{ color: 'rgba(255,255,255,0.15)' }}>
            Capture a lecture tab's audio
          </p>
        ) : (
          <div className="space-y-1">
            {lines.map((line, i) => (
              <p key={i} className="text-xs font-heading leading-relaxed" style={{ color: 'rgba(255,255,255,0.6)' }}>
                {line}
              </p>
            ))}
            {interim && (
              <p className="text-xs font-heading leading-relaxed italic" style={{ color: 'rgba(255,255,255,0.3)' }}>
                {interim}
              </p>
            )}
            {enabled && lines.length === 0 && !interim && (
              <p className="text-xs font-heading text-center mt-4" style={{ color: 'rgba(255,255,255,0.2)' }}>
                Listening to tab audio…
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}