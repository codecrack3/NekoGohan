/**
 * One-time script to process the cat sprite sheet:
 * 1. Replace magenta (#FF00FF) background with transparency
 * 2. Downscale to 576x288 using nearest-neighbor (crisp pixel art)
 * 3. Save as optimized PNG
 */
import sharp from 'sharp';

const INPUT = './cat-feeding-game/src/assets/cat-sprites/cat-1.png';
const OUTPUT = './src/assets/cat-sprites/cat-1-optimized.png';

async function processSprite() {
  // Load the full-res image as raw RGBA pixels
  const image = sharp(INPUT);
  const { width, height } = await image.metadata();
  console.log(`Input: ${width}x${height}`);

  const rawBuffer = await image.raw().toBuffer();

  // Process pixels: replace magenta with transparent
  const THRESHOLD = 80; // color distance threshold
  for (let i = 0; i < rawBuffer.length; i += 4) {
    const r = rawBuffer[i];
    const g = rawBuffer[i + 1];
    const b = rawBuffer[i + 2];

    // Distance to pure magenta (255, 0, 255)
    const dr = r - 255;
    const dg = g;
    const db = b - 255;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);

    if (dist < THRESHOLD) {
      rawBuffer[i + 3] = 0; // fully transparent
    }
  }

  // Reconstruct image from processed pixels, then resize with nearest-neighbor
  await sharp(rawBuffer, {
    raw: { width, height, channels: 4 },
  })
    .resize(576, 288, { kernel: 'nearest' })
    .png({ compressionLevel: 9 })
    .toFile(OUTPUT);

  const info = await sharp(OUTPUT).metadata();
  console.log(`Output: ${info.width}x${info.height}, saved to ${OUTPUT}`);
}

processSprite().catch(console.error);
