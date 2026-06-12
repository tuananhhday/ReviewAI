import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nextDir = path.join(root, '.next');

function removeDir(target) {
  if (!fs.existsSync(target)) {
    return true;
  }
  try {
    fs.rmSync(target, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
    return true;
  } catch {
    return false;
  }
}

// Remove stale Next caches moved aside on previous runs (best effort).
for (const name of fs.readdirSync(root)) {
  if (name.startsWith('_next_stale_')) {
    removeDir(path.join(root, name));
  }
}

if (fs.existsSync(nextDir)) {
  if (!removeDir(nextDir)) {
    // Windows EPERM: move entire .next away so a fresh cache is created.
    const stale = path.join(root, `_next_stale_${Date.now()}`);
    try {
      fs.renameSync(nextDir, stale);
    } catch (err) {
      console.warn(`[clean-dev-cache] Could not reset .next: ${err.message}`);
      console.warn(
        '[clean-dev-cache] Close other `npm run dev` terminals, then run again.',
      );
      process.exit(1);
    }
  }
}
