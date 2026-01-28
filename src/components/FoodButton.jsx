import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const FoodButton = ({ onClick, disabled, feedCount }) => {
  const [particles, setParticles] = useState([]);
  const [isPressed, setIsPressed] = useState(false);

  const handleClick = useCallback(() => {
    if (disabled || isPressed) return;

    setIsPressed(true);
    onClick();

    const newParticles = Array.from({ length: 8 }, (_, i) => ({
      id: `p-${Date.now()}-${i}`,
      x: Math.random() * 140 - 70,
      y: Math.random() * -40 - 10,
      color: ['coral', 'gold', 'matcha', 'lavender'][Math.floor(Math.random() * 4)],
      size: Math.random() * 6 + 3,
      delay: Math.random() * 0.15,
    }));

    setParticles(prev => [...prev, ...newParticles]);

    setTimeout(() => {
      setParticles(prev => prev.filter(p => !newParticles.find(np => np.id === p.id)));
    }, 900);

    setTimeout(() => setIsPressed(false), 150);
  }, [disabled, isPressed, onClick]);

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleClick();
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleClick]);

  const colorMap = {
    coral: 'var(--coral-soft)',
    gold: 'var(--gold-soft)',
    matcha: 'var(--matcha)',
    lavender: 'var(--lavender)',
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
            background: 'radial-gradient(circle, var(--coral-soft) 0%, transparent 70%)',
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
        className="feed-button"
        onClick={handleClick}
        disabled={disabled}
        whileHover={disabled ? undefined : { scale: 1.04, y: -2 }}
        whileTap={disabled ? undefined : { scale: 0.96, y: 0 }}
        aria-label="Feed the cat"
        tabIndex={0}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Fish icon */}
          <motion.span
            animate={disabled ? {} : {
              rotate: [0, 8, -8, 0],
              y: [0, -2, 0],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              repeatDelay: 1.5,
            }}
            style={{ fontSize: '1.2rem' }}
          >
            🐟
          </motion.span>

          <span>
            {disabled ? 'Satisfied' : 'Feed Cat'}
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
              duration: 0.6,
              delay: p.delay,
              ease: 'easeOut',
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default FoodButton;
