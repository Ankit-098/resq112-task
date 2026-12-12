import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const PAIRS = [
  ['console/src/shared/lib/backoff.ts', 'mobile/src/shared/backoff.ts'],
  ['console/src/shared/lib/backoff.test.ts', 'mobile/src/shared/backoff.test.ts'],
];

let hasMismatch = false;

for (const [leftRel, rightRel] of PAIRS) {
  const leftPath = resolve(process.cwd(), leftRel);
  const rightPath = resolve(process.cwd(), rightRel);

  const left = readFileSync(leftPath, 'utf8').replace(/\r\n/g, '\n');
  const right = readFileSync(rightPath, 'utf8').replace(/\r\n/g, '\n');

  if (left !== right) {
    console.error(`Mismatch detected between:\n  - ${leftRel}\n  - ${rightRel}`);
    hasMismatch = true;
  }
}

if (hasMismatch) {
  process.exit(1);
}

console.log('check:shared passed — shared files match identically.');
