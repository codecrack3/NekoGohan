import sharp from 'sharp';
import fs from 'fs';

const INPUT = './cat-feeding-game/src/assets/cat-sprites/cat-1-playing-and-happy.png';
const OUTPUT = './src/assets/cat-sprites/cat-1-playing-optimized.png';

// Target dimensions for optimized sprite
const TARGET_WIDTH = 576;
const TARGET_HEIGHT = 288;

// Magenta color to remove (RGB)
const MAGENTA = { r: 255, g: 0, b: 255 };

// Color distance threshold for detecting magenta
const MAGENTA_THRESHOLD = 80;

async function processSprite() {
  console.log('Loading sprite sheet...');

  // Get image info
  const metadata = await sharp(INPUT).metadata();
  console.log(`Original size: ${metadata.width}x${metadata.height}`);

  // Load image as raw RGBA data
  const { data, info } = await sharp(INPUT)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  console.log('Removing magenta background...');

  // Process each pixel
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];

    // Skip already transparent pixels
    if (a === 0) continue;

    // Calculate color distance to magenta
    const dr = r - MAGENTA.r;
    const dg = g - MAGENTA.g;
    const db = b - MAGENTA.b;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);

    // Replace magenta pixels with transparent
    if (dist < MAGENTA_THRESHOLD) {
      data[i + 3] = 0; // Set alpha to 0
    }
  }

  console.log('Resizing with nearest-neighbor...');

  // Create sharp instance from processed data and resize
  const processed = sharp(data, {
    raw: {
      width: info.width,
      height: info.height,
      channels: 4,
    },
  });

  // Resize with nearest-neighbor for crisp pixel art
  await processed
    .resize(TARGET_WIDTH, TARGET_HEIGHT, {
      kernel: sharp.kernel.nearest,
    })
    .png({ compressionLevel: 9 })
    .toFile(OUTPUT);

  const outputStats = await sharp(OUTPUT).metadata();
  console.log(`Output size: ${outputStats.width}x${outputStats.height}`);

  const outputSize = (fs.statSync(OUTPUT).size / 1024).toFixed(2);
  console.log(`Output file: ${OUTPUT} (${outputSize} KB)`);
}

processSprite().catch(console.error);
