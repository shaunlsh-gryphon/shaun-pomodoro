import React, { useState } from 'react';
import { Clock, Plus } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

function todayInputValue() {
  const today = new Date();
  const offset = today.getTimezoneOffset() * 60000;
  return new Date(today.getTime() - offset).toISOString().slice(0, 10);
}

export default function ManualTimeLogger({ accent, onLog, variant = 'inline', portalContainer }) {
  const [date, setDate] = useState(todayInputValue());
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');
  const [message, setMessage] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const total = (Number(hours) || 0) * 60 + (Number(minutes) || 0);
    if (total <= 0) {
      setMessage('Enter a time first.');
      return;
    }
    onLog?.({ date, minutes: total });
    setHours('');
    setMinutes('');
    setMessage(`Logged ${total}m.`);
    setTimeout(() => setMessage(''), 2500);
  };

  const form = (
    <form
      onSubmit={submit}
      className="rounded-xl p-3 space-y-2"
      style={{
        background: variant === 'popover' ? 'transparent' : 'rgba(255,255,255,0.06)',
        border: variant === 'popover' ? 'none' : '1px solid rgba(255,255,255,0.1)',
      }}
    >
      <div className="flex items-center gap-2">
        <Clock className="w-3.5 h-3.5" style={{ color: accent }} />
        <p className="text-xs font-heading uppercase tracking-widest text-white/45">Manual Log</p>
      </div>
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="w-full px-2.5 py-2 rounded-lg text-xs font-heading text-white outline-none"
        style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}
      />
      <div className="grid grid-cols-2 gap-2">
        <input
          type="number"
          min="0"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          placeholder="Hours"
          className="px-2.5 py-2 rounded-lg text-xs font-heading text-white placeholder:text-white/25 outline-none"
          style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}
        />
        <input
          type="number"
          min="0"
          max="59"
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          placeholder="Minutes"
          className="px-2.5 py-2 rounded-lg text-xs font-heading text-white placeholder:text-white/25 outline-none"
          style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}
        />
      </div>
      <button
        type="submit"
        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-heading font-semibold transition-all hover:scale-[1.01]"
        style={{ background: accent + 'cc', color: '#050505' }}
      >
        <Plus className="w-3.5 h-3.5" />
        Add Study Time
      </button>
      {message && <p className="text-[11px] font-heading text-white/35">{message}</p>}
    </form>
  );

  if (variant !== 'popover') return form;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-heading transition-all hover:opacity-80"
          style={{
            background: 'rgba(255,255,255,0.07)',
            color: 'rgba(255,255,255,0.55)',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
          title="Manual Log"
        >
          <Clock className="w-3.5 h-3.5" />
          Manual Log
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-72 p-2"
        style={{ background: 'rgba(10,10,14,0.97)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(16px)' }}
        container={portalContainer}
      >
        {form}
      </PopoverContent>
    </Popover>
  );
}
