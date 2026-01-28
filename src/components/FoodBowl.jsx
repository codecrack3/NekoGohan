import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const FoodType = {
  FISH: 'fish',
  TREAT: 'treat',
};

const FoodBowl = ({ foodAmount = 0, onAnimationComplete, onDispense }) => {
  const [animatedAmount, setAnimatedAmount] = useState(foodAmount);
  const [isDispensing, setIsDispensing] = useState(false);
  const [particles, setParticles] = useState([]);
  const [foodType, setFoodType] = useState(FoodType.FISH);
  const dispenseTimeoutRef = useRef(null);
  const sparkleTimeoutRef = useRef(null);

  const getBowlState = () => {
    if (animatedAmount === 0) return 'empty';
    if (animatedAmount <= 30) return 'low';
    if (animatedAmount <= 70) return 'half';
    return 'full';
  };

  const handleDispense = useCallback(() => {
    setIsDispensing(true);
    setFoodType(Math.random() > 0.5 ? FoodType.FISH : FoodType.TREAT);

    const newParticles = Array.from({ length: 5 }, (_, i) => ({
      id: `sparkle-${Date.now()}-${i}`,
      x: Math.random() * 60 - 30,
      y: Math.random() * -25,
      size: Math.random() * 4 + 3,
    }));
    setParticles(newParticles);

    if (sparkleTimeoutRef.current) clearTimeout(sparkleTimeoutRef.current);
    sparkleTimeoutRef.current = setTimeout(() => setParticles([]), 800);

    if (dispenseTimeoutRef.current) clearTimeout(dispenseTimeoutRef.current);
    dispenseTimeoutRef.current = setTimeout(() => {
      setAnimatedAmount(foodAmount);
      setIsDispensing(false);
      if (onAnimationComplete) onAnimationComplete();
      if (onDispense) onDispense();
    }, 400);
  }, [foodAmount, onAnimationComplete, onDispense]);

  useEffect(() => {
    if (foodAmount > animatedAmount) {
      const id = setTimeout(() => handleDispense(), 0);
      return () => clearTimeout(id);
    }
    if (foodAmount < animatedAmount) {
      const id = setTimeout(() => setAnimatedAmount(foodAmount), 0);
      return () => clearTimeout(id);
    }
  }, [animatedAmount, foodAmount, handleDispense]);

  useEffect(() => {
    return () => {
      if (dispenseTimeoutRef.current) clearTimeout(dispenseTimeoutRef.current);
      if (sparkleTimeoutRef.current) clearTimeout(sparkleTimeoutRef.current);
    };
  }, []);

  const bowlState = getBowlState();
  const foodEmoji = foodType === FoodType.FISH ? '🐟' : '🍡';

  return (
    <div className="food-bowl-container">
      {/* Bowl shadow */}
      <div
        style={{
          position: 'absolute',
          bottom: -4,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '80%',
          height: 6,
          background: 'rgba(45, 48, 71, 0.08)',
          borderRadius: '50%',
          filter: 'blur(3px)',
        }}
      />

      {/* Main bowl */}
      <motion.div
        animate={isDispensing ? { scale: [1, 1.06, 1] } : { scale: 1 }}
        transition={{ duration: 0.35 }}
      >
        <div className="ceramic-bowl">
          {/* Food inside */}
          <AnimatePresence>
            {animatedAmount > 0 && (
              <motion.div
                className={`bowl-food ${foodType} ${bowlState}`}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35 }}
              >
                {/* Food icon */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    fontSize: '1.1rem',
                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.1))',
                  }}
                >
                  {bowlState === 'full' && foodEmoji}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Shimmer on dispense */}
        {isDispensing && (
          <motion.div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(circle, rgba(255,255,255,0.7) 0%, transparent 70%)',
              borderRadius: '8px 8px 40% 40%',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.8, 0], scale: [1, 1.05, 1] }}
            transition={{ duration: 0.5 }}
          />
        )}
      </motion.div>

      {/* Particles */}
      <AnimatePresence>
        {particles.map(p => (
          <motion.div
            key={p.id}
            style={{
              position: 'absolute',
              left: '50%',
              top: '30%',
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              background: foodType === FoodType.FISH ? 'var(--coral-soft)' : 'var(--gold-soft)',
              boxShadow: foodType === FoodType.FISH
                ? '0 0 6px rgba(240,130,108,0.4)'
                : '0 0 6px rgba(212,168,83,0.4)',
            }}
            initial={{ scale: 0, opacity: 1 }}
            animate={{
              scale: [0, 1.2, 0],
              opacity: [1, 1, 0],
              x: p.x,
              y: p.y,
            }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
        ))}
      </AnimatePresence>

      {/* Bowl label */}
      <div style={{ marginTop: '8px', textAlign: 'center' }}>
        <span className="stat-label">{bowlState === 'empty' ? 'Empty' : bowlState}</span>
      </div>
    </div>
  );
};

export default FoodBowl;
