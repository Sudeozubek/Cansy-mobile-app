/**
 * Generates Expo app icons from SVG (v4 indigo brand).
 * Run: node apps/mobile/scripts/generate-app-icons.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsDir = path.resolve(__dirname, '../assets');

const ICON_SVG = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4F46E5"/>
      <stop offset="100%" stop-color="#6366F1"/>
    </linearGradient>
    <radialGradient id="glow" cx="80%" cy="18%" r="45%">
      <stop offset="0%" stop-color="#C7D2FE" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#4F46E5" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1024" height="1024" rx="228" fill="url(#bg)"/>
  <rect width="1024" height="1024" rx="228" fill="url(#glow)"/>
  <text x="512" y="610" font-family="ui-sans-serif, -apple-system, BlinkMacSystemFont, sans-serif"
    font-size="430" font-weight="600" fill="#FFFFFF" text-anchor="middle">c</text>
</svg>`;

const ADAPTIVE_SVG = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4F46E5"/>
      <stop offset="100%" stop-color="#6366F1"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <text x="512" y="610" font-family="ui-sans-serif, -apple-system, BlinkMacSystemFont, sans-serif"
    font-size="380" font-weight="600" fill="#FFFFFF" text-anchor="middle">c</text>
</svg>`;

const SPLASH_SVG = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4F46E5"/>
      <stop offset="100%" stop-color="#6366F1"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="114" fill="url(#bg)"/>
  <text x="256" y="305" font-family="ui-sans-serif, -apple-system, BlinkMacSystemFont, sans-serif"
    font-size="215" font-weight="600" fill="#FFFFFF" text-anchor="middle">c</text>
</svg>`;

async function writePng(name, svg, width, height = width) {
  const out = path.join(assetsDir, name);
  await sharp(Buffer.from(svg)).resize(width, height).png().toFile(out);
  console.log(`wrote ${out}`);
}

await mkdir(assetsDir, { recursive: true });
await writePng('icon.png', ICON_SVG, 1024);
await writePng('adaptive-icon.png', ADAPTIVE_SVG, 1024);
await writePng('splash-icon.png', SPLASH_SVG, 512);

// Notification icon (Android) — white glyph on transparent, 96px
const NOTIFICATION_SVG = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="96" height="96" viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
  <text x="48" y="64" font-family="ui-sans-serif, sans-serif" font-size="56" font-weight="700"
    fill="#FFFFFF" text-anchor="middle">c</text>
</svg>`;
await writePng('notification-icon.png', NOTIFICATION_SVG, 96);

console.log('App icons generated.');
