import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, ChevronLeft, Timer, ListTodo, Music, Palette, Image, BarChart2, Clock, Zap, GraduationCap, Calculator } from 'lucide-react';

const STEPS = [
  {
    icon: Timer,
    title: 'The Pomodoro Timer',
    desc: 'Study in focused sessions, then take short and long breaks. Defaults are 45/15/30 min. Hit play to start — the timer tracks your deep work automatically.',
    color: '#4ade80',
  },
  {
    icon: ListTodo,
    title: 'Task List & XP',
    desc: 'Add tasks on the right panel. Completing them earns XP and levels you up. Expand any task to add subtasks. Your progress is saved automatically.',
    color: '#fbbf24',
  },
  {
    icon: Clock,
    title: 'Flip Clock & Countdowns',
    desc: 'The left panel shows a real-time flip clock. Add countdowns to important events (exams, deadlines) using the countdown button in the top bar.',
    color: '#60a5fa',
  },
  {
    icon: Zap,
    title: 'Utility Timer',
    desc: 'Below the main timer is a standalone stopwatch/countdown — perfect for timing individual questions or tasks, independent from your Pomodoro sessions.',
    color: '#f87171',
  },
  {
    icon: Calculator,
    title: 'Lecture Speed Calc',
    desc: 'In the left panel, enter a lecture duration and playback speed to instantly see how long it will take — great for planning revision sessions.',
    color: '#2dd4bf',
  },
  {
    icon: Music,
    title: 'Music Player',
    desc: 'Play any YouTube video as background music. Paste a URL or video ID in the music player at the bottom of the left panel.',
    color: '#a78bfa',
  },
  {
    icon: Palette,
    title: 'Themes & Wallpapers',
    desc: 'Pick from preset themes or create your own colours. For wallpapers, choose a preset or paste any image URL to use as a custom background. Custom wallpapers are saved permanently.',
    color: '#fb923c',
  },
  {
    icon: GraduationCap,
    title: 'Exam Mode',
    desc: 'Click the Exam button in the top bar to open Exam Mode in a new tab — a distraction-free timed environment designed for sitting practice papers.',
    color: '#e879f9',
  },
  {
    icon: Clock,
    title: 'Manual Time Log',
    desc: 'Use Manual Log in the top bar to add study time for today or a previous date. It updates your local history and Trends page immediately.',
    color: '#34d399',
  },
  {
    icon: BarChart2,
    title: 'Trends Page',
    desc: 'View your focus history, tasks, level progress and streaks. Filter by time frame: 1 week, 1 month, 3 months, 6 months, 1 year, or all time.',
    color: '#38bdf8',
  },
];

export default function TutorialOverlay({ name, onClose }) {
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  const Icon = current.icon;
  const isLast = step === STEPS.length - 1;

  return (
    <motion.div
      className="fixed inset-0 z-[150] flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(24px)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <button
        onClick={onClose}
        className="absolute top-5 right-5 p-2.5 rounded-full transition-all hover:opacity-60"
        style={{ color: 'rgba(255,255,255,0.4)' }}
      >
        <X className="w-5 h-5" />
      </button>

      <div className="flex flex-col items-center gap-8 max-w-md w-full px-8 text-center">
        {/* Step indicators */}
        <div className="flex gap-1.5 flex-wrap justify-center">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className="rounded-full transition-all duration-300 cursor-pointer"
              onClick={() => setStep(i)}
              style={{
                width: i === step ? '20px' : '6px',
                height: '6px',
                background: i === step ? current.color : 'rgba(255,255,255,0.15)',
              }}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center gap-5"
          >
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ background: current.color + '22', border: `1px solid ${current.color}44` }}
            >
              <Icon className="w-7 h-7" style={{ color: current.color }} />
            </div>
            <div>
              <p className="text-white/30 text-xs font-heading mb-1">{step + 1} / {STEPS.length}</p>
              <h2 className="text-2xl font-heading font-bold text-white mb-2">{current.title}</h2>
              <p className="text-white/55 font-heading text-sm leading-relaxed">{current.desc}</p>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center gap-3 w-full">
          {step > 0 && (
            <button
              onClick={() => setStep(s => s - 1)}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-heading transition-all hover:opacity-70"
              style={{ color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.06)' }}
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
          )}
          <button
            onClick={isLast ? onClose : () => setStep(s => s + 1)}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-heading font-semibold transition-all hover:opacity-90"
            style={{ background: current.color + '33', color: current.color, border: `1px solid ${current.color}55` }}
          >
            {isLast ? `Let's go, ${name}!` : <>Next <ChevronRight className="w-4 h-4" /></>}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
