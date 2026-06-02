import React, { useState } from 'react';
import ExamSetup from '../components/exam/ExamSetup';
import ExamCountdown from '../components/exam/ExamCountdown';
import ExamTimer from '../components/exam/ExamTimer';

// Phases: 'setup' | 'countdown' | 'exam'
export default function ExamMode() {
  const [phase, setPhase] = useState('setup');
  const [examName, setExamName] = useState('');
  const [examDuration, setExamDuration] = useState(0); // in seconds

  const handleStart = ({ name, durationSeconds }) => {
    setExamName(name);
    setExamDuration(durationSeconds);
    setPhase('countdown');
  };

  const handleCountdownDone = () => {
    setPhase('exam');
  };

  const handleReset = () => {
    setPhase('setup');
    setExamName('');
    setExamDuration(0);
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {phase === 'setup' && <ExamSetup onStart={handleStart} />}
      {phase === 'countdown' && (
        <ExamCountdown examName={examName} onDone={handleCountdownDone} />
      )}
      {phase === 'exam' && (
        <ExamTimer examName={examName} durationSeconds={examDuration} onReset={handleReset} />
      )}
    </div>
  );
}