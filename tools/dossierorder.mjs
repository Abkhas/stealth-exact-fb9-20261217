// List source files included and left out by the dossier text cap.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const d = JSON.parse(readFileSync('out/dossier.json', 'utf8'));
const included = new Set([...d.text.matchAll(/### (game\/[^\s]+) \(/g)].map((x) => x[1]));
const files = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (p.endsWith('.js') || p.endsWith('.html')) files.push(p.split('\\').join('/'));
  }
})('game');
const missing = files.filter((f) => !included.has(f));
console.log(`included ${included.size} total ${files.length} missing ${missing.length}`);
for (const f of missing) console.log(f, statSync(f).size);
