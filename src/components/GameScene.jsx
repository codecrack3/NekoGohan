import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Cat from './Cat';
import FoodButton from './FoodButton';
import PlayButton from './PlayButton';
import { useCatState } from '../hooks/useCatState';

// Sakura petal component
const SakuraPetal = ({ delay, x, size, duration }) => (
  <motion.div
    className="sakura-petal"
    style={{
      left: `${x}%`,
      top: -20,
      width: size,
      height: size,
    }}
    initial={{ y: -20, x: 0, rotate: 0, opacity: 0 }}
    animate={{
      y: '110vh',
      x: [0, 30, -20, 40, 0],
      rotate: [0, 120, 240, 360],
      opacity: [0, 0.6, 0.6, 0.4, 0],
    }}
    transition={{
      duration,
      delay,
      repeat: Infinity,
      ease: 'linear',
    }}
  />
);

const GameScene = () => {
  const {
    hunger,
    mood,
    feedCount,
    playCount,
    petCount,
    feedCat,
    throwBall,
    petCat,
    resetGame
  } = useCatState();

  // Generate sakura petals once
  const petals = useMemo(() =>
    Array.from({ length: 8 }, (_, i) => ({
      id: i,
      delay: i * 2.2,
      x: 5 + Math.random() * 90,
      size: 8 + Math.random() * 10,
      duration: 12 + Math.random() * 8,
    })), []);

  const handleFeed = () => {
    feedCat();
  };

  const handlePet = () => {
    petCat();
  };

  const isActionDisabled = () => {
    return mood === 'eating' || mood === 'happy' || mood === 'playing' || mood === 'being_petted';
  };

  const moodLabel = {
    idle: 'Relaxed',
    hungry: 'Hungry',
    eating: 'Eating',
    happy: 'Purring',
    playing: 'Playing',
    being_petted: 'Loved',
  };

  const moodEmoji = {
    idle: '🍃',
    hungry: '💭',
    eating: '🐟',
    happy: '✨',
    playing: '🧶',
    being_petted: '💕',
  };

  return (
    <motion.div
      className="relative w-full min-h-screen flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* Sakura petals */}
      {petals.map(petal => (
        <SakuraPetal key={petal.id} {...petal} />
      ))}

      <motion.div
        className="game-scene"
        initial={{ scale: 0.92, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{
          delay: 0.15,
          type: 'spring',
          stiffness: 200,
          damping: 22,
        }}
      >
        {/* Title */}
        <motion.div
          className="text-center"
          style={{ marginBottom: '2rem' }}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, type: 'spring', damping: 18 }}
        >
          <h1 className="game-title">
            Neko Gohan
          </h1>
          <p className="game-subtitle" style={{ marginTop: '4px' }}>
            a moment of calm
          </p>
        </motion.div>

        {/* Cat centered */}
        <motion.div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '2rem',
          }}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.45, type: 'spring', damping: 18 }}
        >
          <Cat mood={mood} onPet={handlePet} />
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '1.5rem' }}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, type: 'spring', damping: 18 }}
        >
          <FoodButton
            onClick={handleFeed}
            disabled={isActionDisabled()}
            feedCount={feedCount}
          />
          <PlayButton
            onClick={throwBall}
            disabled={isActionDisabled()}
            playCount={playCount}
          />
        </motion.div>

        {/* Stats Bar */}
        <motion.div
          className="stats-bar"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.75 }}
        >
          {/* Mood Badge */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '2px' }}>
            <span className="stat-label">Mood</span>
            <div className={`mood-badge ${mood}`}>
              <span>{moodEmoji[mood]}</span>
              <span>{moodLabel[mood]}</span>
            </div>
          </div>

          {/* Stats Counts */}
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
              <span className="stat-label">Fed</span>
              <motion.span
                className="stat-value"
                key={feedCount}
                initial={{ scale: 0.7, opacity: 0.5 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 12 }}
                style={{ fontSize: '1.1rem' }}
              >
                {feedCount}
              </motion.span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
              <span className="stat-label">Played</span>
              <motion.span
                className="stat-value"
                key={playCount}
                initial={{ scale: 0.7, opacity: 0.5 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 12 }}
                style={{ fontSize: '1.1rem' }}
              >
                {playCount}
              </motion.span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
              <span className="stat-label">Petted</span>
              <motion.span
                className="stat-value"
                key={petCount}
                initial={{ scale: 0.7, opacity: 0.5 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 12 }}
                style={{ fontSize: '1.1rem' }}
              >
                {petCount}
              </motion.span>
            </div>
          </div>

          {/* Hunger Meter */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
            <span className="stat-label">Hunger {hunger}%</span>
            <div className="hunger-meter">
              <motion.div
                className="hunger-meter-fill"
                animate={{ width: `${hunger}%` }}
                transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
              />
            </div>
          </div>
        </motion.div>

        {/* Reset */}
        <motion.div
          style={{ textAlign: 'center', marginTop: '12px' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          <button onClick={resetGame} className="reset-link">
            Reset
          </button>
        </motion.div>
      </motion.div>

      {/* First-time instruction */}
      <AnimatePresence>
        {feedCount === 0 && playCount === 0 && petCount === 0 && (
          <motion.div
            style={{
              position: 'fixed',
              bottom: '2rem',
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              zIndex: 10,
            }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ delay: 1.4, duration: 0.4 }}
          >
            <div className="instruction-pill">
              <span>Feed, play, or pet your cat</span>
              <motion.span
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 1.2, repeat: Infinity }}
              >
                🐾
              </motion.span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default GameScene;
