import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const checks = [
  {
    file: 'src/styles/stitch-components.css',
    message:
      'Thiếu src/styles/stitch-components.css. Chạy: npm run extract-styles (cần folder stitch_reviewai_tourism_intelligence_platform) hoặc khôi phục file từ git.',
  },
  {
    file: 'src/app/layout.tsx',
    includes: "@/styles/stitch-components.css",
    message:
      'src/app/layout.tsx phải import `@/styles/stitch-components.css`. Không dùng @import trong globals.css — Tailwind v4 resolve sai đường dẫn.',
  },
];

let failed = false;

for (const check of checks) {
  const filePath = path.join(root, check.file);
  if (!fs.existsSync(filePath)) {
    console.error(`\n[verify-setup] ${check.message}\n`);
    failed = true;
    continue;
  }
  if (check.includes) {
    const content = fs.readFileSync(filePath, 'utf-8');
    if (!content.includes(check.includes)) {
      console.error(`\n[verify-setup] ${check.message}\n`);
      failed = true;
    }
  }
}

const globalsPath = path.join(root, 'src/app/globals.css');
if (fs.existsSync(globalsPath)) {
  const globals = fs.readFileSync(globalsPath, 'utf-8');
  if (/stitch-components\.css/.test(globals)) {
    console.error(
      '\n[verify-setup] globals.css không được @import stitch-components.css. Import trong src/app/layout.tsx thay vì vậy.\n'
    );
    failed = true;
  }
}

if (failed) {
  process.exit(1);
}

console.log('[verify-setup] OK');
