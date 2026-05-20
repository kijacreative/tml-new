#!/usr/bin/env node
/**
 * Capture homepage sections as PNGs for Illustrator artboard placement.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'exports', 'sections');
const VIEWPORT_WIDTH = 1440;
const HTML_URL = `file://${path.join(ROOT, 'index.html')}`;

const SECTIONS = [
  { name: '00 — Nav', selector: 'header.nav-wrap' },
  { name: '01 — Hero', selector: 'section.hero' },
  { name: '02 — Trust Strip', selector: 'section.trust-strip' },
  { name: '03 — Smarter Way', selector: 'section.smarter' },
  { name: '04 — Practice Areas', selector: 'section.pa-section' },
  { name: '05 — The Network', selector: 'section.network' },
  { name: '06 — How It Works', selector: 'section.how' },
  { name: '07 — Why Choose Us', selector: 'section.why' },
  { name: '08 — Cities', selector: 'section.cities' },
  { name: '09 — Testimonials', selector: 'section.testi' },
  { name: '10 — Final CTA', selector: 'section.final-cta' },
  { name: '11 — Blog', selector: 'section.blog' },
  { name: '12 — Footer', selector: 'footer.footer' },
];

function slug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });

  const chromePath =
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: VIEWPORT_WIDTH, height: 900, deviceScaleFactor: 2 });
  await page.goto(HTML_URL, { waitUntil: 'networkidle2', timeout: 120000 });

  // Let web fonts and lucide icons settle
  await page.evaluate(() => {
    if (window.lucide) window.lucide.createIcons();
  });
  await new Promise((r) => setTimeout(r, 2500));

  const manifest = [];

  for (const section of SECTIONS) {
    const el = await page.$(section.selector);
    if (!el) {
      console.warn(`Missing: ${section.selector}`);
      continue;
    }
    const fileName = `${slug(section.name)}.png`;
    const filePath = path.join(OUT, fileName);
    await el.screenshot({ path: filePath, type: 'png' });
    const box = await el.boundingBox();
    manifest.push({
      name: section.name,
      fileName,
      filePath,
      width: Math.round(box?.width ?? VIEWPORT_WIDTH),
      height: Math.round(box?.height ?? 800),
    });
    console.log(`Captured ${section.name} → ${fileName} (${manifest.at(-1).width}×${manifest.at(-1).height})`);
  }

  // Full-page reference
  const fullPath = path.join(ROOT, 'exports', 'homepage-full.png');
  await page.screenshot({ path: fullPath, fullPage: true, type: 'png' });
  console.log(`Full page → ${fullPath}`);

  fs.writeFileSync(
    path.join(ROOT, 'exports', 'manifest.json'),
    JSON.stringify({ viewportWidth: VIEWPORT_WIDTH, sections: manifest }, null, 2)
  );

  await browser.close();
  console.log('Done.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
