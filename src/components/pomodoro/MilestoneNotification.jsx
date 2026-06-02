import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { useSounds } from '@/hooks/useSounds';

export default function MilestoneNotification({ milestone, onDismiss }) {
  const { playLevelUp } = useSounds();

  useEffect(() => {
    if (milestone) playLevelUp();
  }, [milestone]);

  return (
    <AnimatePresence>
      {milestone && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center cursor-pointer"
          style={{ backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)', background: 'rgba(0,0,0,0.82)' }}
          onClick={onDismiss}
        >
          {/* Particle shimmer lines */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute"
                style={{
                  left: `${10 + i * 12}%`,
                  top: 0,
                  width: '1px',
                  height: '100%',
                  background: `linear-gradient(to bottom, transparent, rgba(255,200,100,${0.06 + i * 0.015}), transparent)`,
                }}
                animate={{ opacity: [0, 1, 0], scaleY: [0.3, 1, 0.3] }}
                transition={{ duration: 2 + i * 0.3, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="text-center px-10 relative"
          >
            <motion.div
              animate={{ rotate: [0, -8, 8, -4, 4, 0], scale: [1, 1.3, 1] }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="flex justify-center mb-6"
            >
              <Trophy className="w-14 h-14" style={{ color: 'rgba(255,200,100,0.9)' }} />
            </motion.div>

            <p className="text-white/35 text-xs font-heading uppercase tracking-[0.5em] mb-4">
              Milestone Reached
            </p>
            <p
              className="font-heading font-bold text-white leading-tight mb-6"
              style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}
            >
              {milestone.title}
            </p>
            <p className="text-white/55 font-heading text-base max-w-xs mx-auto leading-relaxed">
              {milestone.message}
            </p>
            <p className="text-white/20 text-xs font-heading mt-10 tracking-wider">
              tap anywhere to continue
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}