import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readHab, writeHab } from './hab.mjs';

const EXTENSION = {
  'image/png': '.png', 'text/xml': '.xml', 'text/plain': '.txt', 'application/json': '.json', 'sound/mp3': '.mp3',
  'application/x-font-truetype': '.ttf', 'application/octet-stream': '.bin',
};
const INDEX = 'bundle.json';
const MANIFEST = 'manifest.xml';

export function unpack(buffer, dir) {
  const { meta, entries } = readHab(buffer);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const inFile = typeof meta.manifest === 'string';
  if (inFile) writeFileSync(join(dir, MANIFEST), meta.manifest);
  const rest = inFile ? { ...meta, manifest: null } : meta;
  const used = new Set([INDEX, MANIFEST]);
  const index = entries.map((entry) => {
    const safe = entry.name.replace(/[^\w.$-]/g, '_');
    const typed = safe.match(/^(.+)_(png|xml|txt|json|mp3|ttf|jpg|gif)$/);
    const base = typed ? `${typed[1]}.${typed[2]}` : safe + (EXTENSION[entry.mimeType] ?? '.bin');
    let file = base;
    for (let n = 2; used.has(file.toLowerCase()); n++) file = base.replace(/(\.\w+)$/, `-${n}$1`);
    used.add(file.toLowerCase());
    writeFileSync(join(dir, file), entry.data);
    return { name: entry.name, file, mimeType: entry.mimeType, ...(entry.params ? { params: entry.params } : {}) };
  });
  const lines = index.map((e) => `  ${JSON.stringify(e)}`).join(',\n');
  writeFileSync(join(dir, INDEX), `{\n "meta": ${JSON.stringify(rest)},\n "entries": [\n${lines}\n ]\n}\n`);
  return index.length;
}

export function read(dir) {
  const { meta, entries } = JSON.parse(readFileSync(join(dir, INDEX), 'utf8'));
  if (meta.manifest === null) meta.manifest = readFileSync(join(dir, MANIFEST), 'utf8');
  return {
    meta,
    entries: entries.map((e) => ({ name: e.name, mimeType: e.mimeType, data: readFileSync(join(dir, e.file)), ...(e.params ? { params: e.params } : {}) })),
  };
}

export const pack = (dir) => writeHab(read(dir));
