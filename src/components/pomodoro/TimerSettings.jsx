import React, { useState } from 'react';
import { Settings } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useSounds } from '@/hooks/useSounds';

export default function TimerSettings({ theme, durations, onDurationsChange, portalContainer }) {
  const [local, setLocal] = useState(durations);
  const [open, setOpen] = useState(false);
  const { playClick } = useSounds();

  const save = () => {
    playClick();
    onDurationsChange(local);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-heading transition-all hover:opacity-80"
          style={{ background: 'rgba(255,255,255,0.07)', color: theme.text + '70', border: '1px solid rgba(255,255,255,0.1)' }}
          title="Timer settings"
        >
          <Settings className="w-3.5 h-3.5" />
          Timer
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-4" style={{ background: theme.bg, border: `1px solid ${theme.accent}30` }} container={portalContainer}>
        <div className="space-y-4">
          <p className="text-xs font-heading font-semibold uppercase tracking-widest" style={{ color: theme.text + '80' }}>
            Timer Durations (min)
          </p>
          
          {[
            { key: 'study', label: 'Study' },
            { key: 'shortBreak', label: 'Short Break' },
            { key: 'longBreak', label: 'Long Break' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-3">
              <Label className="text-sm font-heading" style={{ color: theme.text }}>
                {item.label}
              </Label>
              <Input
                type="number"
                min={1}
                max={120}
                value={local[item.key]}
                onChange={(e) => setLocal({ ...local, [item.key]: parseInt(e.target.value) || 1 })}
                className="w-20 text-center font-mono text-sm"
                style={{ 
                  background: theme.accent + '10', 
                  color: theme.text, 
                  border: `1px solid ${theme.accent}30` 
                }}
              />
            </div>
          ))}

          <Button
            onClick={save}
            className="w-full text-xs font-heading"
            style={{ background: theme.accent, color: '#FFFFFF' }}
          >
            Save Settings
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
