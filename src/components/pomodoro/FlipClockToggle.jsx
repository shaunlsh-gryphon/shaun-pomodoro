import React from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Clock } from 'lucide-react';
import FlipClock from './FlipClock';

export default function FlipClockToggle({ showClock, onToggle, portalContainer }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-heading transition-all hover:opacity-80"
          style={{
            background: showClock ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.07)',
            color: showClock ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.35)',
            border: `1px solid ${showClock ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.1)'}`,
          }}
          title="Clock"
        >
          <Clock className="w-3.5 h-3.5" />
          Clock
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-56 p-4 space-y-4"
        style={{ background: 'rgba(10,10,14,0.97)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(16px)' }}
        container={portalContainer}
      >
        <p className="text-xs font-heading font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.35)' }}>
          Clock
        </p>
        {showClock && (
          <div className="flex justify-center">
            <FlipClock />
          </div>
        )}
        <button
          onClick={onToggle}
          className="w-full py-2 rounded-xl text-xs font-heading font-medium transition-all hover:opacity-80"
          style={{
            background: showClock ? 'rgba(255,100,100,0.15)' : 'rgba(255,255,255,0.12)',
            color: showClock ? 'rgba(255,150,150,0.9)' : 'rgba(255,255,255,0.7)',
            border: `1px solid ${showClock ? 'rgba(255,100,100,0.2)' : 'rgba(255,255,255,0.15)'}`,
          }}
        >
          {showClock ? 'Hide Clock' : 'Show Clock'}
        </button>
      </PopoverContent>
    </Popover>
  );
}
