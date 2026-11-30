import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');

const [major, minor] = process.versions.node.split('.').map(Number);
const supportsStyleText = major > 20 || (major === 20 && minor >= 12);

let result;
if (!supportsStyleText) {
  result = spawnSync('bun', ['--bun', viteBin, 'build'], {
    cwd: rootDir,
    stdio: 'inherit',
  });
  if (result.error) {
    console.error(
      `Vite build requires Node.js >= 20.12 (detected ${process.version}). Please set Node.js to version 20 or 22 in your hosting panel.`
    );
    process.exit(1);
  }
} else {
  result = spawnSync(process.execPath, [viteBin, 'build'], {
    cwd: rootDir,
    stdio: 'inherit',
  });
}

process.exit(result.status ?? 1);
