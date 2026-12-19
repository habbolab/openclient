import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as esbuild from 'esbuild';
import { publicFields } from './public-fields.mjs';

const ORDER = 'order.txt';
const LICENSES = 'licenses.txt';
const OUTPUT = { format: 'esm', target: 'esnext', legalComments: 'none', charset: 'utf8' };

const order = (code) => readFileSync(join(code, ORDER), 'utf8').split('\n').map((line) => line.trim()).filter(Boolean);

function assemble(code, { minify = true } = {}) {
  const read = (path) => readFileSync(join(code, path), 'utf8');
  return order(code).map(read).join('\n').replace(/__OC_PROGRAM__\(\s*"([^"]+)"\s*\)/g, (_, path) => {
    const script = esbuild.transformSync(read(path), { ...OUTPUT, minify }).code.trim();
    return `\`${script.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')}\``;
  });
}

export function compile(code, { release, date, builtAt = '', commit = '', bundles = [], readable = false, packed = false }) {
  const define = {
    __OC_RELEASE__: JSON.stringify(release), __OC_BUILD_DATE__: JSON.stringify(date), __OC_BUILT_AT__: JSON.stringify(builtAt),
    __OC_COMMIT__: JSON.stringify(commit), __OC_BUNDLES__: JSON.stringify(bundles), __OC_PACKED__: JSON.stringify(packed),
  };
  const program = publicFields(assemble(code, { minify: !readable }));
  const entry = 'var __ocScriptUrl = typeof document != "undefined" && document.currentScript ? document.currentScript.src : typeof location != "undefined" ? location.href : "";\n';
  const script = esbuild.transformSync(entry + program, { ...OUTPUT, format: 'iife', define: { ...define, 'import.meta.url': '__ocScriptUrl' }, minify: !readable }).code;
  const licenses = readFileSync(join(code, LICENSES), 'utf8').trim().replace(/\*\//g, '* /');
  return `${script}/*! ${licenses}\n*/\n`;
}
