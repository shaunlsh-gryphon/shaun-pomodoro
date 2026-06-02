import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, ArrowRight } from 'lucide-react';

export default function NameSetupModal({ onSave }) {
  const [input, setInput] = useState('');

  const handleSave = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    localStorage.setItem('pomodoro-name', trimmed);
    onSave(trimmed);
  };

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(20px)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center gap-6 max-w-sm w-full px-8 text-center"
      >
        <div className="flex flex-col items-center gap-3">
          <User className="w-10 h-10" style={{ color: 'rgba(255,200,100,0.8)' }} />
          <h2 className="text-3xl font-heading font-bold text-white italic">Welcome.</h2>
          <p className="text-white/50 text-sm font-heading">What's your name? I'll personalise everything for you.</p>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="w-full flex flex-col gap-3">
          <input
            autoFocus
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Your name..."
            maxLength={30}
            className="w-full px-5 py-3.5 rounded-2xl text-white text-lg font-heading text-center outline-none placeholder:text-white/25"
            style={{ background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.15)' }}
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl text-white font-heading font-semibold text-base transition-all disabled:opacity-30"
            style={{ background: 'rgba(255,200,100,0.25)', border: '1px solid rgba(255,200,100,0.35)' }}
          >
            Let's go <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}