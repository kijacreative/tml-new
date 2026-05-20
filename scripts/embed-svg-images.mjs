#!/usr/bin/env node
/** Embed linked images as base64 in SVG for portable Illustrator import. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const svgPath = path.join(ROOT, 'TML-homepage-1920.svg');
let svg = fs.readFileSync(svgPath, 'utf8');

svg = svg.replace(/href="([^"]+\.(?:jpg|jpeg|png|webp))"/gi, (_, rel) => {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) return `href="${rel}"`;
  const ext = path.extname(abs).slice(1).toLowerCase();
  const mime = ext === 'png' ? 'image/png' : 'image/jpeg';
  const b64 = fs.readFileSync(abs).toString('base64');
  return `href="data:${mime};base64,${b64}"`;
});

const out = path.join(ROOT, 'TML-homepage-1920-embedded.svg');
fs.writeFileSync(out, svg);
console.log('Wrote', out, `(${Math.round(fs.statSync(out).size / 1024)} KB)`);
