// Cuts the hand + phone cut-out (frame-sized, transparent) down to the rows around the
// second divider, which is the only part the final Hero shows. Run: node scripts/build-hero-foreground.mjs
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const PROJECT_DIRECTORY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OPENING_DIRECTORY = path.resolve(PROJECT_DIRECTORY, 'src', 'assets', 'opening');
const CONFIG = JSON.parse(await readFile(path.resolve(PROJECT_DIRECTORY, 'src', 'components', 'opening', 'heroForeground.json'), 'utf8'));

const sourcePath = path.resolve(OPENING_DIRECTORY, CONFIG.source);
const outputPath = path.resolve(OPENING_DIRECTORY, CONFIG.output);
const { width, height, hasAlpha } = await sharp(sourcePath).metadata();

if (width !== CONFIG.sourceSize || height !== CONFIG.sourceSize || !hasAlpha) {
  throw new Error(`${CONFIG.source} must be ${CONFIG.sourceSize}x${CONFIG.sourceSize} with an alpha channel, in frame coordinates.`);
}

const top = CONFIG.stripTopRow;
const bottom = CONFIG.stripBottomRow;

await sharp(sourcePath)
  .extract({ left: 0, top, width, height: bottom - top })
  .webp({ quality: 92, alphaQuality: 100, effort: 6 })
  .toFile(outputPath);

const { size } = await stat(outputPath);
console.log(`${CONFIG.output}: ${width}x${bottom - top}, ${size} bytes`);
