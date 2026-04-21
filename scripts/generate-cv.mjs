import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');
const inputFile = path.join(scriptDir, 'cv-source.html');
const outputFile = path.join(rootDir, 'public', 'cv.pdf');
const chromePath =
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

if (!existsSync(chromePath)) {
  throw new Error(
    'Google Chrome is required at /Applications/Google Chrome.app'
  );
}

if (!existsSync(inputFile)) {
  throw new Error(`Missing CV source file: ${inputFile}`);
}

execFileSync(
  chromePath,
  [
    '--headless',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--allow-file-access-from-files',
    '--run-all-compositor-stages-before-draw',
    '--virtual-time-budget=2000',
    '--print-to-pdf-no-header',
    `--print-to-pdf=${outputFile}`,
    pathToFileURL(inputFile).href,
  ],
  {
    cwd: rootDir,
    stdio: 'inherit',
  }
);
