import { copyFile, mkdir } from 'node:fs/promises';
import { build } from 'esbuild';

await mkdir('dist', { recursive: true });
await build({ entryPoints: ['src/content.js'], bundle: true, outfile: 'dist/content.js', target: 'chrome120' });
await copyFile('src/manifest.json', 'dist/manifest.json');
