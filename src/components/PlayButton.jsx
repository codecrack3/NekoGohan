import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const PlayButton = ({ onClick, disabled, playCount }) => {
  const [particles, setParticles] = useState([]);
  const [isPressed, setIsPressed] = useState(false);

  const handleClick = useCallback(() => {
    if (disabled || isPressed) return;

    setIsPressed(true);
    onClick();

    const newParticles = Array.from({ length: 6 }, (_, i) => ({
      id: `p-${Date.now()}-${i}`,
      x: Math.random() * 100 - 50,
      y: Math.random() * -30 - 10,
      color: ['lavender', 'gold', 'matcha'][Math.floor(Math.random() * 3)],
      size: Math.random() * 5 + 2,
      delay: Math.random() * 0.12,
    }));

    setParticles(prev => [...prev, ...newParticles]);

    setTimeout(() => {
      setParticles(prev => prev.filter(p => !newParticles.find(np => np.id === p.id)));
    }, 700);

    setTimeout(() => setIsPressed(false), 150);
  }, [disabled, isPressed, onClick]);

  const colorMap = {
    lavender: 'var(--lavender)',
    gold: 'var(--gold-soft)',
    matcha: 'var(--matcha)',
  };

  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* Ripple glow on press */}
      {!disabled && (
        <motion.div
          style={{
            position: 'absolute',
            inset: -12,
            borderRadius: 24,
            background: 'radial-gradient(circle, var(--lavender) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
          animate={{
            scale: isPressed ? [1, 1.4, 1] : 1,
            opacity: isPressed ? [0, 0.25, 0] : 0,
          }}
          transition={{ duration: 0.4 }}
        />
      )}

      <motion.button
        className="play-button"
        onClick={handleClick}
        disabled={disabled}
        whileHover={disabled ? undefined : { scale: 1.04, y: -2 }}
        whileTap={disabled ? undefined : { scale: 0.96, y: 0 }}
        aria-label="Throw ball for cat"
        tabIndex={0}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Ball icon */}
          <motion.span
            animate={disabled ? {} : {
              rotate: [0, 15, -15, 0],
              y: [0, -3, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatDelay: 1,
            }}
            style={{ fontSize: '1.2rem' }}
          >
            🧶
          </motion.span>

          <span>
            {disabled ? 'Playing' : 'Play'}
          </span>
        </div>
      </motion.button>

      {/* Particles */}
      <AnimatePresence>
        {particles.map(p => (
          <motion.div
            key={p.id}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              background: colorMap[p.color],
              pointerEvents: 'none',
            }}
            initial={{ scale: 0, opacity: 1 }}
            animate={{
              scale: [0, 1, 0.5],
              opacity: [1, 1, 0],
              x: p.x,
              y: p.y,
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 0.5,
              delay: p.delay,
              ease: 'easeOut',
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default PlayButton;
