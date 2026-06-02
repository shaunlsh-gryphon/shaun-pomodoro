import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Circle, CheckCircle2, ListTodo, GripVertical, Star, Zap, ChevronRight, ChevronDown, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSounds } from '@/hooks/useSounds';
import { XP_KEY, addXP, getLevelFromXP, loadXP } from '@/lib/xp';

const STORAGE_KEY = 'pomodoro-todos-v2';
// Monotonically increasing semitone count — never resets so pitch only goes up
const TASK_COUNT_KEY = 'pomodoro-task-count';

const ENCOURAGEMENTS = [
  "One less thing standing between you and mastery.",
  "That's the compound effect in action.",
  "The brain that shipped is sharper than the one that didn't.",
  "Momentum is real. You just proved it.",
  "Every done item is a vote for who you're becoming.",
  "Clean execution. Keep the streak alive.",
  "Attention is your most finite resource. You spent it well.",
  "The checklist doesn't lie — you're winning.",
  "Focus is a muscle. You just did a rep.",
  "Done beats perfect, and you did both.",
  "Systems thinkers celebrate small wins. So should you.",
  "Neurons that fire together, wire together. Task: wired.",
  "Compounding in real time. Respect.",
  "Every expert was once someone who didn't quit.",
];

function loadTodos() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; }
}
function loadTaskCount() {
  try { return parseInt(localStorage.getItem(TASK_COUNT_KEY)) || 0; } catch { return 0; }
}

function XPBar({ xp }) {
  const { level, progress, needed } = getLevelFromXP(xp);
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5">
          <Star className="w-3 h-3" style={{ color: 'rgba(255,200,100,0.8)' }} />
          <span className="text-xs font-mono font-semibold" style={{ color: 'rgba(255,200,100,0.8)' }}>Lv {level}</span>
        </div>
        <span className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.25)' }}>{progress}/{needed} xp</span>
      </div>
      <div className="w-full h-0.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: 'rgba(255,200,100,0.6)' }}
          animate={{ width: `${(progress / needed) * 100}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

export default function TodoList({ theme, onTaskMilestone, onTaskComplete, onLevelUp, onXPAwarded }) {
  const [todos, setTodos] = useState(loadTodos);
  const [input, setInput] = useState('');
  const [xp, setXP] = useState(loadXP);
  const [celebration, setCelebration] = useState(null); // { message, xp }
  const [levelUpMsg, setLevelUpMsg] = useState(null);
  const [dragIdx, setDragIdx] = useState(null);
  const [overIdx, setOverIdx] = useState(null);
  const [expanded, setExpanded] = useState({});
  const [subtaskInputs, setSubtaskInputs] = useState({});
  const [completedTodoIds, setCompletedTodoIds] = useState(() => new Set());
  const [completedSubtaskIds, setCompletedSubtaskIds] = useState(() => new Set());
  const celebrationTimerRef = useRef(null);
  const xpBatchTimerRef = useRef(null);
  const pendingXpRef = useRef(0);
  const pendingMessageRef = useRef(null);
  const pendingRemovalRef = useRef([]);
  const { playClick, playPop, playTaskDone, playLevelUp } = useSounds();

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(todos)); }, [todos]);
  useEffect(() => { localStorage.setItem(XP_KEY, String(xp)); }, [xp]);

  const xpPerTask = 50;

  const flushXPBatch = () => {
    const gained = pendingXpRef.current;
    if (gained <= 0) return;
    const msg = pendingMessageRef.current || ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
    pendingXpRef.current = 0;
    pendingMessageRef.current = null;

    const result = addXP(gained);
    setXP(result.next);
    onXPAwarded?.({ amount: gained, levelUps: result.levelUps });
    if (result.levelUps > 0) {
      for (let i = 0; i < result.levelUps; i++) onLevelUp?.();
    }

    clearTimeout(celebrationTimerRef.current);
    playTaskDone();
    setCelebration({ message: msg, xp: gained });
    celebrationTimerRef.current = setTimeout(() => setCelebration(null), 10000);

    const removals = pendingRemovalRef.current;
    pendingRemovalRef.current = [];
    removals.forEach(remove => remove());

    if (result.levelUps > 0) {
      playLevelUp();
      setLevelUpMsg(`Level ${result.levelAfter}`);
      setTimeout(() => setLevelUpMsg(null), 3500);
    }
  };

  const awardXPBatch = (count = 1, msg) => {
    const amount = xpPerTask * count;
    pendingXpRef.current += amount;
    pendingMessageRef.current = msg;
    clearTimeout(xpBatchTimerRef.current);
    xpBatchTimerRef.current = setTimeout(flushXPBatch, 1400);
    return loadXP() + pendingXpRef.current;
  };

  const dismissCelebration = () => {
    clearTimeout(celebrationTimerRef.current);
    setCelebration(null);
  };

  const addTodo = () => {
    if (!input.trim()) return;
    playPop();
    setTodos([...todos, { id: Date.now(), text: input.trim(), subtasks: [] }]);
    setInput('');
  };

  const completeTodo = (id) => {
    if (completedTodoIds.has(id)) return;
    const todo = todos.find(t => t.id === id);
    const subtaskCount = (todo?.subtasks || []).length;
    const totalItems = 1 + subtaskCount; // task + all subtasks

    setCompletedTodoIds(prev => new Set(prev).add(id));
    const msg = ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
    awardXPBatch(totalItems, msg);
    onTaskComplete?.(totalItems);

    // Increment global task counter by total items for milestone tracking
    const prevCount = loadTaskCount();
    const nextCount = prevCount + totalItems;
    localStorage.setItem(TASK_COUNT_KEY, String(nextCount));
    onTaskMilestone?.(nextCount);

    pendingRemovalRef.current.push(() => {
      setTodos(prev => prev.filter(t => t.id !== id));
      setCompletedTodoIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    });
  };

  const completeSubtask = (todoId, subId) => {
    const completedKey = `${todoId}:${subId}`;
    if (completedSubtaskIds.has(completedKey)) return;
    setCompletedSubtaskIds(prev => new Set(prev).add(completedKey));
    const msg = ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
    awardXPBatch(1, msg);
    onTaskComplete?.(1);

    const prevCount = loadTaskCount();
    const nextCount = prevCount + 1;
    localStorage.setItem(TASK_COUNT_KEY, String(nextCount));
    onTaskMilestone?.(nextCount);

    pendingRemovalRef.current.push(() => {
      setTodos(prev => prev.map(t =>
        t.id === todoId
          ? { ...t, subtasks: (t.subtasks || []).filter(s => s.id !== subId) }
          : t
      ));
      setCompletedSubtaskIds(prev => {
        const next = new Set(prev);
        next.delete(completedKey);
        return next;
      });
    });
  };

  const removeTodo = (id) => {
    playClick();
    setTodos(todos.filter(t => t.id !== id));
  };

  const addSubtask = (todoId) => {
    const text = (subtaskInputs[todoId] || '').trim();
    if (!text) return;
    playPop();
    setTodos(prev => prev.map(t =>
      t.id === todoId
        ? { ...t, subtasks: [...(t.subtasks || []), { id: Date.now(), text }] }
        : t
    ));
    setSubtaskInputs(prev => ({ ...prev, [todoId]: '' }));
  };

  const toggleExpanded = (id) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDragStart = (i) => setDragIdx(i);
  const handleDragOver = (e, i) => { e.preventDefault(); setOverIdx(i); };
  const handleDrop = (i) => {
    if (dragIdx === null || dragIdx === i) { setDragIdx(null); setOverIdx(null); return; }
    const reordered = [...todos];
    const [moved] = reordered.splice(dragIdx, 1);
    reordered.splice(i, 0, moved);
    setTodos(reordered);
    setDragIdx(null); setOverIdx(null);
  };
  const handleDragEnd = () => { setDragIdx(null); setOverIdx(null); };

  return (
    <div className="h-full flex flex-col relative">
      {/* Level up toast — minimalist, top of panel */}
      <AnimatePresence>
        {levelUpMsg && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
            className="absolute top-0 left-0 right-0 z-30 flex items-center justify-center gap-2 py-2 rounded-xl"
            style={{ background: 'rgba(255,200,100,0.18)', border: '1px solid rgba(255,200,100,0.35)' }}
          >
            <Trophy className="w-3.5 h-3.5" style={{ color: 'rgba(255,200,100,0.9)' }} />
            <span className="text-xs font-heading font-semibold tracking-widest uppercase" style={{ color: 'rgba(255,200,100,0.95)' }}>
              {levelUpMsg} Unlocked
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Celebration overlay — 10s, click to dismiss */}
      <AnimatePresence>
        {celebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl cursor-pointer"
            style={{ backdropFilter: 'blur(14px)', background: 'rgba(0,0,0,0.5)' }}
            onClick={dismissCelebration}
          >
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="flex flex-col items-center gap-3 px-6 text-center"
            >
              <motion.div
                animate={{ rotate: [0, -10, 10, -5, 5, 0], scale: [1, 1.25, 1] }}
                transition={{ duration: 0.5 }}
              >
                <Zap className="w-8 h-8" style={{ color: 'rgba(255,200,100,0.9)' }} />
              </motion.div>
              <p className="text-white font-heading text-sm leading-snug italic max-w-[200px]">{celebration.message}</p>
              <p className="text-xs font-mono" style={{ color: 'rgba(255,200,100,0.7)' }}>+{celebration.xp} xp</p>
              <p className="text-xs font-heading" style={{ color: 'rgba(255,255,255,0.2)' }}>tap to dismiss</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* XP Bar */}
      <XPBar xp={xp} />

      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <ListTodo className="w-4 h-4" style={{ color: theme.accent }} />
          <h2 className="text-sm font-heading font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.7)' }}>
            Tasks
          </h2>
        </div>
        <span className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.25)' }}>
          {todos.length} remaining
        </span>
      </div>

      {/* Input */}
      <form onSubmit={(e) => { e.preventDefault(); addTodo(); }} className="flex gap-2 mb-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a task..."
          className="flex-1 px-3 py-2 rounded-lg text-sm font-heading text-white placeholder:text-white/30 outline-none"
          style={{ background: 'rgba(255,255,255,0.07)' }}
        />
        <button
          type="submit"
          className="p-2 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95"
          style={{ background: theme.accent + 'cc', color: '#000' }}
        >
          <Plus className="w-4 h-4" />
        </button>
      </form>

      {/* Todo Items */}
      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
        <AnimatePresence>
          {todos.map((todo, i) => {
            const isExp = !!expanded[todo.id];
            const subtasks = todo.subtasks || [];
            const isCompleted = completedTodoIds.has(todo.id);
            return (
              <motion.div
                key={todo.id}
                layout
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0, scale: dragIdx === i ? 1.02 : 1 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.18 }}
                className="rounded-lg overflow-hidden"
                style={{
                  background: overIdx === i && dragIdx !== i ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.06)',
                  border: isCompleted ? '1px solid rgba(74,222,128,0.35)' : overIdx === i && dragIdx !== i ? '1px solid rgba(255,255,255,0.18)' : '1px solid transparent',
                  opacity: isCompleted ? 0.72 : 1,
                }}
              >
                {/* Main task row */}
                <div
                  className="group flex items-center gap-2 px-2 py-2 cursor-grab active:cursor-grabbing"
                  draggable
                  onDragStart={() => handleDragStart(i)}
                  onDragOver={(e) => handleDragOver(e, i)}
                  onDrop={() => handleDrop(i)}
                  onDragEnd={handleDragEnd}
                >
                  <GripVertical className="w-3.5 h-3.5 flex-shrink-0 opacity-0 group-hover:opacity-25 transition-opacity text-white" />

                  {/* Complete button — larger hit target */}
                  <button
                    onClick={() => completeTodo(todo.id)}
                    disabled={isCompleted}
                    className="flex-shrink-0 transition-all duration-200 hover:scale-110 active:scale-95 p-2 -m-1 rounded-full"
                    style={{ color: isCompleted ? 'rgba(74,222,128,0.9)' : 'rgba(255,255,255,0.3)' }}
                    title="Complete task"
                  >
                    {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                  </button>

                  <span className="flex-1 text-sm font-heading" style={{ color: isCompleted ? 'rgba(255,255,255,0.48)' : 'rgba(255,255,255,0.85)', textDecoration: isCompleted ? 'line-through' : 'none' }}>
                    {todo.text}
                  </span>

                  {/* Expand subtasks — always visible, large */}
                  <button
                    onClick={() => toggleExpanded(todo.id)}
                    className="p-2 rounded-full transition-all hover:opacity-70"
                    style={{ color: 'rgba(255,255,255,0.5)' }}
                    title="Subtasks"
                  >
                    {isExp
                      ? <ChevronDown className="w-5 h-5" />
                      : <ChevronRight className="w-5 h-5" />}
                  </button>
                  {subtasks.length > 0 && (
                    <span className="text-xs font-mono -ml-1" style={{ color: 'rgba(255,255,255,0.3)' }}>
                      {subtasks.length}
                    </span>
                  )}

                  <button
                    onClick={() => removeTodo(todo.id)}
                    className="p-2 opacity-0 group-hover:opacity-60 transition-opacity duration-200 rounded-full"
                    style={{ color: 'rgba(255,255,255,0.4)' }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Subtasks */}
                <AnimatePresence>
                  {isExp && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-2 space-y-1" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                        {subtasks.map((sub) => {
                          const subCompleted = completedSubtaskIds.has(`${todo.id}:${sub.id}`);
                          return (
                          <motion.div
                            key={sub.id}
                            layout
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 8, height: 0 }}
                            className="group flex items-center gap-2 py-1"
                          >
                            {/* Subtask complete — larger */}
                            <button
                              onClick={() => completeSubtask(todo.id, sub.id)}
                              disabled={subCompleted || isCompleted}
                              className="flex-shrink-0 p-1.5 -m-1 rounded-full transition-all hover:scale-110"
                              style={{ color: subCompleted ? 'rgba(74,222,128,0.85)' : 'rgba(255,255,255,0.3)' }}
                            >
                              {subCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                            </button>
                            <span className="flex-1 text-xs font-heading" style={{ color: subCompleted ? 'rgba(255,255,255,0.38)' : 'rgba(255,255,255,0.65)', textDecoration: subCompleted ? 'line-through' : 'none' }}>
                              {sub.text}
                            </span>
                          </motion.div>
                        );})}
                        {/* Add subtask input */}
                        <form
                          onSubmit={(e) => { e.preventDefault(); addSubtask(todo.id); }}
                          className="flex gap-2 mt-2"
                        >
                          <input
                            value={subtaskInputs[todo.id] || ''}
                            onChange={(e) => setSubtaskInputs(prev => ({ ...prev, [todo.id]: e.target.value }))}
                            placeholder="Add subtask..."
                            className="flex-1 px-3 py-2 rounded-lg text-xs font-heading text-white placeholder:text-white/25 outline-none"
                            style={{ background: 'rgba(255,255,255,0.05)' }}
                          />
                          <button
                            type="submit"
                            className="px-3 py-2 rounded-lg text-xs font-heading transition-all hover:opacity-80"
                            style={{ background: theme.accent + '55', color: 'white' }}
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </form>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {todos.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 gap-2">
            <ListTodo className="w-5 h-5" style={{ color: 'rgba(255,255,255,0.1)' }} />
            <p className="text-xs font-heading" style={{ color: 'rgba(255,255,255,0.2)' }}>No tasks yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
