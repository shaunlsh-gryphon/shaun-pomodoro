import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, Loader2 } from 'lucide-react';
import { db } from '@/services/localBase44';

const DIARY_KEY = 'pomodoro-diary';

function getSessionDiaryEntries(sessionStartTime) {
  try {
    const all = JSON.parse(localStorage.getItem(DIARY_KEY)) || [];
    return all.filter(e => new Date(e.timestamp) >= sessionStartTime);
  } catch { return []; }
}

export default function ProductivityInsight({ sessionStartTime, totalMins, sessions, tasks }) {
  const [insight, setInsight] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const diaryEntries = getSessionDiaryEntries(sessionStartTime);
    const diaryText = diaryEntries.length > 0
      ? diaryEntries.map(e => `[${new Date(e.timestamp).toLocaleTimeString()}] ${e.text}`).join('\n')
      : 'No diary entries this session.';

    const taskSummary = tasks?.length > 0
      ? tasks.map(t => `- ${t.title} (${t.status === 'done' ? 'completed' : 'in progress'})`).join('\n')
      : 'No tasks tracked.';

    const hour = new Date().getHours();
    const timeOfDay = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';

    db.integrations.Core.InvokeLLM({
      prompt: `You are a productivity coach. A student just finished a study session.

Session data:
- Time of day: ${timeOfDay} (${hour}:00)
- Duration: ${totalMins} minutes across ${sessions} pomodoro(s)
- Tasks: ${taskSummary}
- Diary entries written during this session: ${diaryText}

Write a "Productivity Insight" — 3 short punchy bullet points (use • not *). Based on the diary and tasks, identify: 1) one peak focus observation, 2) one specific improvement suggestion, 3) one motivational pattern you noticed. Be specific, use the actual data. No generic advice. Keep each bullet under 20 words.`,
    }).then(res => {
      setInsight(typeof res === 'string' ? res : '');
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.5 }}
      className="rounded-2xl px-5 py-4"
      style={{ background: 'rgba(167,139,250,0.08)', border: '1px solid rgba(167,139,250,0.2)' }}
    >
      <div className="flex items-center gap-2 mb-3">
        <Lightbulb className="w-4 h-4 flex-shrink-0" style={{ color: '#a78bfa' }} />
        <p className="text-xs font-heading uppercase tracking-wider" style={{ color: '#a78bfa' }}>
          Productivity Insight
        </p>
      </div>
      {loading ? (
        <div className="flex items-center gap-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ color: 'rgba(167,139,250,0.5)' }} />
          <p className="text-xs font-heading" style={{ color: 'rgba(255,255,255,0.3)' }}>Analysing your session…</p>
        </div>
      ) : (
        <div className="space-y-1.5">
          {insight.split('\n').filter(l => l.trim()).map((line, i) => (
            <p key={i} className="text-sm font-heading leading-relaxed" style={{ color: 'rgba(255,255,255,0.75)' }}>
              {line}
            </p>
          ))}
        </div>
      )}
    </motion.div>
  );
}
