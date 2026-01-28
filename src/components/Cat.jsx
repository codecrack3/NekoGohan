import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import baseCatSprite from '../assets/cat-sprites/cat-1-optimized.png';
import playingCatSprite from '../assets/cat-sprites/cat-1-playing-optimized.png';

// Sprite sheet layout: 6 columns x 3 rows
// Both images are 576x288, each cell is 96x96
const COLS = 6;
const ROWS = 3;

// Display size for the cat sprite on screen
const DISPLAY_SIZE = 160;

// Animation sequences for base sprite (walk, idle, feed/happy)
// [row, col] pairs — row 0=walk, row 1=idle, row 2=feed/happy
const BASE_ANIMATIONS = {
  idle: {
    frames: [
      [1, 0], [1, 0], [1, 1], [1, 0], [1, 2], [1, 0], [1, 5], [1, 5],
    ],
    frameDuration: 400,
    loop: true,
  },
  hungry: {
    frames: [
      [1, 0], [1, 3], [1, 4], [1, 4], [1, 3], [1, 0], [1, 2], [1, 0],
    ],
    frameDuration: 300,
    loop: true,
  },
  eating: {
    frames: [
      [2, 0], [2, 1], [2, 2], [2, 1], [2, 2], [2, 3], [2, 1], [2, 2],
    ],
    frameDuration: 300,
    loop: true,
  },
  happy: {
    frames: [
      [2, 3], [2, 4], [2, 5], [2, 4], [2, 5], [0, 0], [0, 1], [0, 2],
    ],
    frameDuration: 280,
    loop: true,
  },
};

// Animation sequences for playing/petting sprite
// [row, col] pairs — row 0=playing, row 1=being petted, row 2=happy/affectionate
const PLAYING_ANIMATIONS = {
  playing: {
    frames: [
      [0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 2], [0, 1],
    ],
    frameDuration: 250,
    loop: true,
  },
  being_petted: {
    frames: [
      [1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 0], [2, 1],
    ],
    frameDuration: 300,
    loop: true,
  },
};

// Determine which sprite and animation to use based on mood
const getAnimationForMood = (mood) => {
  if (PLAYING_ANIMATIONS[mood]) {
    return { animation: PLAYING_ANIMATIONS[mood], sprite: 'playing' };
  }
  return { animation: BASE_ANIMATIONS[mood] || BASE_ANIMATIONS.idle, sprite: 'base' };
};

/**
 * Loads sprite sheet onto an offscreen canvas for frame extraction.
 */
function loadSpriteCanvas(image) {
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);
  return canvas;
}

const Cat = ({ mood, onPet }) => {
  const canvasRef = useRef(null);
  const baseSpriteCanvasRef = useRef(null);
  const playingSpriteCanvasRef = useRef(null);
  const frameIndexRef = useRef(0);
  const animFrameRef = useRef(null);
  const lastFrameTimeRef = useRef(0);
  const [spriteReady, setSpriteReady] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Load both sprite sheets once
  useEffect(() => {
    let loaded = 0;
    const checkReady = () => {
      loaded++;
      if (loaded === 2) setSpriteReady(true);
    };

    const baseImg = new Image();
    baseImg.crossOrigin = 'anonymous';
    baseImg.onload = () => {
      baseSpriteCanvasRef.current = loadSpriteCanvas(baseImg);
      checkReady();
    };
    baseImg.src = baseCatSprite;

    const playingImg = new Image();
    playingImg.crossOrigin = 'anonymous';
    playingImg.onload = () => {
      playingSpriteCanvasRef.current = loadSpriteCanvas(playingImg);
      checkReady();
    };
    playingImg.src = playingCatSprite;
  }, []);

  // Reset frame index when mood changes
  useEffect(() => {
    frameIndexRef.current = 0;
    lastFrameTimeRef.current = 0;
  }, [mood]);

  // Animation loop
  const drawFrame = useCallback((timestamp) => {
    if (!canvasRef.current) {
      animFrameRef.current = requestAnimationFrame(drawFrame);
      return;
    }

    const { animation, sprite } = getAnimationForMood(mood);
    const spriteCanvas = sprite === 'playing'
      ? playingSpriteCanvasRef.current
      : baseSpriteCanvasRef.current;

    if (!spriteCanvas) {
      animFrameRef.current = requestAnimationFrame(drawFrame);
      return;
    }

    const elapsed = timestamp - lastFrameTimeRef.current;

    if (elapsed >= animation.frameDuration || lastFrameTimeRef.current === 0) {
      lastFrameTimeRef.current = timestamp;

      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      const cellW = spriteCanvas.width / COLS;
      const cellH = spriteCanvas.height / ROWS;

      const [row, col] = animation.frames[frameIndexRef.current];
      const sx = col * cellW;
      const sy = row * cellH;

      // Clear and draw
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false; // crisp pixel art
      ctx.drawImage(
        spriteCanvas,
        sx, sy, cellW, cellH,   // source rectangle
        0, 0, canvas.width, canvas.height  // destination
      );

      // Advance frame
      frameIndexRef.current++;
      if (frameIndexRef.current >= animation.frames.length) {
        frameIndexRef.current = animation.loop ? 0 : animation.frames.length - 1;
      }
    }

    animFrameRef.current = requestAnimationFrame(drawFrame);
  }, [mood]);

  useEffect(() => {
    if (spriteReady) {
      animFrameRef.current = requestAnimationFrame(drawFrame);
    }
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [spriteReady, drawFrame]);

  const handleCatClick = useCallback(() => {
    if (onPet && mood === 'idle') {
      onPet();
    }
  }, [onPet, mood]);

  return (
    <div style={{
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    }}>
      <motion.div
        style={{ position: 'relative', cursor: mood === 'idle' ? 'pointer' : 'default' }}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        onClick={handleCatClick}
        animate={
          mood === 'happy'
            ? { y: [0, -6, 0] }
            : mood === 'hungry'
            ? { rotate: [-1, 1, -1] }
            : mood === 'playing'
            ? { x: [-8, 8, -8] }
            : mood === 'being_petted'
            ? { scale: [1, 1.05, 1] }
            : {}
        }
        transition={
          mood === 'happy'
            ? { duration: 0.6, ease: [0.68, -0.55, 0.265, 1.55] }
            : mood === 'hungry'
            ? { duration: 0.5, repeat: 2 }
            : mood === 'playing'
            ? { duration: 0.8, repeat: 3, ease: 'easeInOut' }
            : mood === 'being_petted'
            ? { duration: 0.4, ease: 'easeInOut' }
            : {}
        }
      >
        <canvas
          ref={canvasRef}
          width={DISPLAY_SIZE}
          height={DISPLAY_SIZE}
          style={{
            width: DISPLAY_SIZE,
            height: DISPLAY_SIZE,
            imageRendering: 'pixelated',
            display: 'block',
            filter: isHovered && mood === 'idle' ? 'brightness(1.1)' : 'none',
            transition: 'filter 0.2s',
          }}
        />

        {/* Ball during play animation */}
        <AnimatePresence>
          {mood === 'playing' && (
            <motion.div
              style={{
                position: 'absolute',
                right: -20,
                bottom: 10,
                fontSize: '1.5rem',
                pointerEvents: 'none',
              }}
              animate={{
                x: [0, 30, 0],
                y: [0, -15, 0],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              🧶
            </motion.div>
          )}
        </AnimatePresence>

        {/* Happiness sparkles overlay */}
        <AnimatePresence>
          {mood === 'happy' && (
            <>
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={`sparkle-${i}`}
                  style={{
                    position: 'absolute',
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: i % 2 === 0 ? 'var(--gold-soft)' : 'var(--lavender)',
                    top: `${10 + i * 14}%`,
                    left: `${10 + i * 20}%`,
                    pointerEvents: 'none',
                  }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{
                    opacity: [0, 1, 0],
                    scale: [0, 1.5, 0],
                    y: -25 - i * 6,
                  }}
                  exit={{ opacity: 0, scale: 0 }}
                  transition={{ duration: 0.8, delay: i * 0.08 }}
                />
              ))}
              <motion.div
                style={{
                  position: 'absolute',
                  right: -16,
                  top: '10%',
                  fontSize: '1.1rem',
                  pointerEvents: 'none',
                }}
                initial={{ opacity: 0, scale: 0, y: 0 }}
                animate={{ opacity: [0, 1, 0], scale: [0, 1, 0.8], y: -18 }}
                transition={{ duration: 1 }}
              >
                💕
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Heart particles when being petted */}
        <AnimatePresence>
          {mood === 'being_petted' && (
            <>
              {[...Array(4)].map((_, i) => (
                <motion.div
                  key={`heart-${i}`}
                  style={{
                    position: 'absolute',
                    fontSize: '0.9rem',
                    top: `${20 + i * 12}%`,
                    left: `${60 + i * 8}%`,
                    pointerEvents: 'none',
                  }}
                  initial={{ opacity: 0, scale: 0, y: 0 }}
                  animate={{
                    opacity: [0, 1, 0],
                    scale: [0, 1.2, 0.8],
                    y: -20 - i * 5,
                  }}
                  exit={{ opacity: 0, scale: 0 }}
                  transition={{ duration: 0.7, delay: i * 0.15 }}
                >
                  {'❤️'}
                </motion.div>
              ))}
            </>
          )}
        </AnimatePresence>

        {/* Hungry thought bubble */}
        <AnimatePresence>
          {mood === 'hungry' && (
            <motion.div
              style={{
                position: 'absolute',
                right: -20,
                top: -4,
                fontSize: '1.3rem',
                pointerEvents: 'none',
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: [0, 1.1, 1] }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ type: 'spring', damping: 12 }}
            >
              💭
            </motion.div>
          )}
        </AnimatePresence>

        {/* Petting hint on hover */}
        <AnimatePresence>
          {isHovered && mood === 'idle' && (
            <motion.div
              style={{
                position: 'absolute',
                top: -12,
                left: '50%',
                transform: 'translateX(-50%)',
                fontSize: '0.75rem',
                color: 'var(--ink-light)',
                background: 'rgba(255, 255, 255, 0.9)',
                padding: '2px 8px',
                borderRadius: '12px',
                whiteSpace: 'nowrap',
                pointerEvents: 'none',
              }}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
            >
              pet me 🐾
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default Cat;
