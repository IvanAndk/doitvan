import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const svg = await readFile(resolve(root, 'public/icon.svg'));

await sharp(svg)
  .resize(192, 192)
  .png()
  .toFile(resolve(root, 'public/pwa-192.png'));

await sharp(svg)
  .resize(512, 512)
  .png()
  .toFile(resolve(root, 'public/pwa-512.png'));

await sharp(svg)
  .resize(180, 180)
  .flatten({ background: '#0F5C4A' })
  .png()
  .toFile(resolve(root, 'public/apple-touch-icon.png'));

await sharp(svg)
  .resize(64, 64)
  .png()
  .toFile(resolve(root, 'public/favicon.png'));

console.log('Generated PWA icons in public/');
