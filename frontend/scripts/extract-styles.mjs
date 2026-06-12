import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STITCH_DIR = path.resolve(__dirname, '../../stitch_reviewai_tourism_intelligence_platform');
const OUT = path.resolve(__dirname, '../src/styles/stitch-components.css');

const folders = fs.readdirSync(STITCH_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

const blocks = new Set();

for (const folder of folders) {
  const htmlPath = path.join(STITCH_DIR, folder, 'code.html');
  if (!fs.existsSync(htmlPath)) continue;
  const html = fs.readFileSync(htmlPath, 'utf-8');
  const matches = html.matchAll(/<style>([\s\S]*?)<\/style>/gi);
  for (const match of matches) {
    const css = match[1].trim();
    if (css) blocks.add(css);
  }
}

const merged = [...blocks].join('\n\n');

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(
  OUT,
  `/* Auto-extracted from Stitch HTML exports */\n${merged}\n`
);

console.log(`Extracted ${blocks.size} style blocks -> stitch-components.css`);
