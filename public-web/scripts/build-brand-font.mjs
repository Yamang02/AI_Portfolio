import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const directory = path.dirname(fileURLToPath(import.meta.url));
const source = path.resolve(directory, '../../frontend/public/Griun_PolSensibility-Rg.ttf');
const destination = path.resolve(directory, '../public/fonts/brand/griun-yamanglog-v1.woff2');

const fontSubset = await subsetFont(await readFile(source), '야망록', { targetFormat: 'woff2' });
await mkdir(path.dirname(destination), { recursive: true });
await writeFile(destination, fontSubset);

const bytes = (await stat(destination)).size;
if (bytes > 10 * 1024) {
  throw new Error(`Subset font exceeds the 10 KB budget (${bytes} bytes)`);
}

console.log(`Created ${destination} (${bytes} bytes)`);
