// Cuts the separated Hero layers (wall, person, titles, the colour copies for the middle strip
// and the hand) into web images. Every source is a square in the same frame coordinates as the
// opening photo; a layer that only ever shows inside one band keeps just the rows around it.
// The sources live outside the repo: node scripts/build-hero-depth.mjs <directory with the PNGs>
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const PROJECT_DIRECTORY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OPENING_DIRECTORY = path.resolve(PROJECT_DIRECTORY, 'src', 'assets', 'opening');
const CONFIG = JSON.parse(await readFile(path.resolve(PROJECT_DIRECTORY, 'src', 'components', 'opening', 'heroDepth.json'), 'utf8'));
const sourceDirectory = process.argv[2];

if (!sourceDirectory) {
  throw new Error('Pass the directory that holds the layer PNGs.');
}

const layers = [...CONFIG.layers, ...CONFIG.middle, CONFIG.hand];

for (const layer of layers) {
  const sourcePath = layer.source === 'hero-hand-phone.png'
    ? path.resolve(OPENING_DIRECTORY, layer.source)
    : path.resolve(sourceDirectory, layer.source);
  const { width, height } = await sharp(sourcePath).metadata();

  if (width !== height) {
    throw new Error(`${layer.source} must be a square in frame coordinates.`);
  }

  const [fromPercent, toPercent] = layer.rows ?? [0, 100];

  for (const outputWidth of CONFIG.widths) {
    const top = Math.floor(outputWidth * fromPercent / 100);
    const bottom = Math.ceil(outputWidth * toPercent / 100);
    const output = `hero-depth-${layer.id}-${outputWidth}.webp`;
    await sharp(sourcePath)
      .resize(outputWidth, outputWidth, { kernel: 'lanczos3' })
      .extract({ left: 0, top, width: outputWidth, height: bottom - top })
      .webp({ quality: 82, alphaQuality: 90, effort: 6 })
      .toFile(path.resolve(OPENING_DIRECTORY, output));
    const { size } = await stat(path.resolve(OPENING_DIRECTORY, output));
    console.log(`${output}: ${outputWidth}x${bottom - top}, ${size} bytes`);
  }
}
