import { useState, useEffect, useCallback, useRef } from 'react';

const HUNGRY_THRESHOLD = 70;
const EATING_DURATION = 2500; // 2.5 seconds
const HAPPY_DURATION = 4000; // 4 seconds
const PLAYING_DURATION = 5000; // 5 seconds
const PETTING_DURATION = 3000; // 3 seconds
const HUNGER_INCREMENT = 10; // Hunger increases by 10 every 30 seconds
const HUNGER_DECREMENT = 30; // Hunger decreases by 30 when fed
const HUNGER_INTERVAL = 30000; // 30 seconds

// Moods: idle | hungry | eating | happy | playing | being_petted

/**
 * Custom hook to manage cat state
 * Tracks hunger, mood, feed/play/pet counts
 * Handles automatic hunger increase and mood transitions
 */
export const useCatState = () => {
  const [hunger, setHunger] = useState(50); // 0-100 scale
  const [mood, setMood] = useState('idle');
  const [feedCount, setFeedCount] = useState(0);
  const [playCount, setPlayCount] = useState(0);
  const [petCount, setPetCount] = useState(0);

  const eatingTimerRef = useRef(null);
  const happyTimerRef = useRef(null);
  const playingTimerRef = useRef(null);
  const pettingTimerRef = useRef(null);
  const hungerTimerRef = useRef(null);

  /**
   * Calculate mood based on hunger level and current state
   */
  const calculateMood = useCallback((currentHunger, previousMood) => {
    // During special states, don't change mood
    if (
      previousMood === 'eating' ||
      previousMood === 'happy' ||
      previousMood === 'playing' ||
      previousMood === 'being_petted'
    ) {
      return previousMood;
    }

    // After eating/playing, don't immediately show hungry
    if (currentHunger < HUNGRY_THRESHOLD) {
      return 'idle';
    }

    return 'hungry';
  }, []);

  /**
   * Feed the cat
   */
  const feedCat = useCallback(() => {
    // Don't feed if cat is currently in a special state
    if (mood === 'eating' || mood === 'happy' || mood === 'playing' || mood === 'being_petted') {
      return;
    }

    // Clear any existing timers
    if (eatingTimerRef.current) {
      clearTimeout(eatingTimerRef.current);
    }
    if (happyTimerRef.current) {
      clearTimeout(happyTimerRef.current);
    }

    // Set mood to eating
    setMood('eating');

    // Start eating animation
    eatingTimerRef.current = setTimeout(() => {
      // Decrease hunger
      setHunger(prev => {
        const newHunger = Math.max(0, prev - HUNGER_DECREMENT);
        return newHunger;
      });

      // Set to happy
      setMood('happy');

      // Increment feed count
      setFeedCount(prev => prev + 1);

      // After happy animation, return to normal
      happyTimerRef.current = setTimeout(() => {
        setHunger(prev => {
          setMood(prev > HUNGRY_THRESHOLD ? 'hungry' : 'idle');
          return prev;
        });
      }, HAPPY_DURATION);
    }, EATING_DURATION);
  }, [mood]);

  /**
   * Throw ball for the cat to play
   */
  const throwBall = useCallback(() => {
    // Don't play if cat is currently in a special state
    if (mood === 'eating' || mood === 'happy' || mood === 'playing' || mood === 'being_petted') {
      return;
    }

    // Clear any existing timers
    if (playingTimerRef.current) {
      clearTimeout(playingTimerRef.current);
    }

    // Set mood to playing
    setMood('playing');

    // Increment play count
    setPlayCount(prev => prev + 1);

    // After playing animation, return to normal
    playingTimerRef.current = setTimeout(() => {
      setHunger(prev => {
        setMood(prev > HUNGRY_THRESHOLD ? 'hungry' : 'idle');
        return prev;
      });
    }, PLAYING_DURATION);
  }, [mood]);

  /**
   * Pet the cat
   */
  const petCat = useCallback(() => {
    // Don't pet if cat is currently in a special state
    if (mood === 'eating' || mood === 'happy' || mood === 'playing' || mood === 'being_petted') {
      return;
    }

    // Clear any existing timers
    if (pettingTimerRef.current) {
      clearTimeout(pettingTimerRef.current);
    }

    // Set mood to being_petted
    setMood('being_petted');

    // Increment pet count
    setPetCount(prev => prev + 1);

    // After petting animation, return to normal
    pettingTimerRef.current = setTimeout(() => {
      setHunger(prev => {
        setMood(prev > HUNGRY_THRESHOLD ? 'hungry' : 'idle');
        return prev;
      });
    }, PETTING_DURATION);
  }, [mood]);

  /**
   * Clear all timers on cleanup
   */
  const clearAllTimers = useCallback(() => {
    if (eatingTimerRef.current) {
      clearTimeout(eatingTimerRef.current);
      eatingTimerRef.current = null;
    }
    if (happyTimerRef.current) {
      clearTimeout(happyTimerRef.current);
      happyTimerRef.current = null;
    }
    if (playingTimerRef.current) {
      clearTimeout(playingTimerRef.current);
      playingTimerRef.current = null;
    }
    if (pettingTimerRef.current) {
      clearTimeout(pettingTimerRef.current);
      pettingTimerRef.current = null;
    }
    if (hungerTimerRef.current) {
      clearInterval(hungerTimerRef.current);
      hungerTimerRef.current = null;
    }
  }, []);

  /**
   * Reset the game (for development/debugging)
   */
  const resetGame = useCallback(() => {
    clearAllTimers();
    setHunger(50);
    setMood('idle');
    setFeedCount(0);
    setPlayCount(0);
    setPetCount(0);
  }, [clearAllTimers]);

  /**
   * Auto-hunger subsystem
   * Gradually increases hunger every 30 seconds
   */
  useEffect(() => {
    hungerTimerRef.current = setInterval(() => {
      setHunger(prev => {
        const newHunger = Math.min(100, prev + HUNGER_INCREMENT);
        setMood(currentMood => calculateMood(newHunger, currentMood));
        return newHunger;
      });
    }, HUNGER_INTERVAL);

    return () => {
      if (hungerTimerRef.current) {
        clearInterval(hungerTimerRef.current);
      }
    };
  }, [calculateMood]);

  /**
   * Cleanup timers on unmount
   */
  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  return {
    hunger,
    mood,
    feedCount,
    playCount,
    petCount,
    feedCat,
    throwBall,
    petCat,
    resetGame
  };
};
