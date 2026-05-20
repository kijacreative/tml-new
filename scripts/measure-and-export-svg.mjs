#!/usr/bin/env node
/**
 * Measure homepage at 1920px and export editable SVG for Illustrator.
 * Hero video is replaced with poster still in the served HTML.
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const WIDTH = 1920;
const PORT = 8765;
const ASSETS_DIR = path.join(ROOT, 'assets', 'export');
const OUT_SVG = path.join(ROOT, 'TML-homepage-1920.svg');

const BRAND = {
  purpleDeep: '#3a164d',
  purple: '#6a2771',
  mocha: '#a47864',
  mochaLight: '#c49b8a',
  cream: '#f5efe2',
  creamWarm: '#faf8f5',
  cherry: '#993333',
  ink: '#1a1024',
  shady: '#4c4b50',
};

function mimeType(file) {
  if (file.endsWith('.png')) return 'image/png';
  if (file.endsWith('.jpg') || file.endsWith('.jpeg')) return 'image/jpeg';
  if (file.endsWith('.webp')) return 'image/webp';
  return 'application/octet-stream';
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function startServer() {
  const root = ROOT;
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, `http://127.0.0.1:${PORT}`).pathname);
      if (p === '/') p = '/index.html';
      const file = path.join(root, p.replace(/^\//, ''));
      if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(file).toLowerCase();
      const types = {
        '.html': 'text/html',
        '.css': 'text/css',
        '.js': 'text/javascript',
        '.jsx': 'text/javascript',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.svg': 'image/svg+xml',
      };
      res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

async function download(url, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (fs.existsSync(dest) && fs.statSync(dest).size > 500) return dest;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed ${url}: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  return dest;
}

async function main() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const server = await startServer();

  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
  });

  const page = await browser.newPage();
  await page.setViewportSize({ width: WIDTH, height: 1080 });
  await page.goto(`http://127.0.0.1:${PORT}/index.html`, {
    waitUntil: 'networkidle',
    timeout: 120000,
  });

  await page.addStyleTag({
    content: `
      html { scroll-behavior: auto !important; }
      .hero-video { display: none !important; }
      .hero-bg::before { z-index: 1 !important; }
      .hero-bg::after { z-index: 4 !important; }
      .hero-bg .grid-overlay { z-index: 3 !important; }
    `,
  });

  await page.evaluate(() => {
    const bg = document.querySelector('.hero-bg');
    if (!bg) return;
    let still = bg.querySelector('.hero-still-export');
    if (!still) {
      still = document.createElement('img');
      still.className = 'hero-still-export';
      still.src =
        'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=2400&q=85';
      still.setAttribute(
        'style',
        'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;filter:saturate(0.85) contrast(1.02);'
      );
      still.setAttribute('aria-hidden', 'true');
      bg.insertBefore(still, bg.firstChild);
    }
    if (window.lucide) window.lucide.createIcons();
  });

  await page.waitForTimeout(3000);

  const pageHeight = await page.evaluate(() => {
    const b = document.body;
    const html = document.documentElement;
    return Math.max(b.scrollHeight, html.scrollHeight, b.offsetHeight);
  });

  await page.setViewportSize({ width: WIDTH, height: Math.min(pageHeight, 16000) });
  await page.waitForTimeout(500);

  const data = await page.evaluate(() => {
    const SKIP = new Set(['SCRIPT', 'STYLE', 'META', 'LINK', 'HEAD', 'NOSCRIPT', 'SVG', 'PATH']);
    const items = [];

    function rgb(c) {
      if (!c || c === 'transparent' || c === 'rgba(0, 0, 0, 0)') return null;
      return c;
    }

    function fontFamily(ff) {
      const first = (ff || '').split(',')[0].replace(/['"]/g, '').trim();
      return first || 'Inter';
    }

    function walk(el) {
      if (SKIP.has(el.tagName)) return;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0')
        return;

      const rect = el.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      const x = rect.left + window.scrollX;
      const y = rect.top + window.scrollY;

      if (el.tagName === 'IMG') {
        const src = el.currentSrc || el.src;
        if (src && !src.startsWith('data:'))
          items.push({
            type: 'image',
            x,
            y,
            w: rect.width,
            h: rect.height,
            src,
            alt: el.alt || '',
            rx: parseFloat(style.borderRadius) || 0,
          });
        return;
      }

      const bgImg = style.backgroundImage;
      if (bgImg && bgImg !== 'none' && bgImg.includes('url(')) {
        const m = bgImg.match(/url\(["']?([^"')]+)["']?\)/);
        if (m) {
          items.push({
            type: 'image',
            x,
            y,
            w: rect.width,
            h: rect.height,
            src: m[1],
            alt: el.className || 'bg',
            rx: parseFloat(style.borderRadius) || 0,
            isBackground: true,
          });
        }
      }

      const hasText = el.childNodes.length
        ? [...el.childNodes].some(
            (n) => n.nodeType === 3 && n.textContent.trim().length > 0
          )
        : false;
      const onlyElementChildren =
        el.children.length > 0 &&
        ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());

      if (hasText && !onlyElementChildren) {
        const text = el.innerText.replace(/\s+/g, ' ').trim();
        if (text.length > 0 && text.length < 800) {
          const fs = parseFloat(style.fontSize) || 16;
          items.push({
            type: 'text',
            x,
            y: y + fs * 0.82,
            w: rect.width,
            h: rect.height,
            text,
            fontSize: fs,
            fontFamily: fontFamily(style.fontFamily),
            fontWeight: style.fontWeight,
            fontStyle: style.fontStyle,
            fill: rgb(style.color),
            letterSpacing: style.letterSpacing,
            textTransform: style.textTransform,
            lineHeight: style.lineHeight,
            textAlign: style.textAlign,
          });
        }
      }

      const bg = rgb(style.backgroundColor);
      const hasBorder = parseFloat(style.borderWidth) > 0;
      const isLeafish = el.children.length === 0 || el.tagName === 'BUTTON' || el.tagName === 'A';
      if (
        bg &&
        isLeafish &&
        rect.width > 8 &&
        rect.height > 8 &&
        !hasText &&
        el.tagName !== 'IMG'
      ) {
        items.push({
          type: 'rect',
          x,
          y,
          w: rect.width,
          h: rect.height,
          fill: bg,
          rx: parseFloat(style.borderRadius) || 0,
          stroke: hasBorder ? rgb(style.borderColor) : null,
          strokeWidth: parseFloat(style.borderWidth) || 0,
        });
      }

      [...el.children].forEach(walk);
    }

    walk(document.body);

    const sections = [...document.querySelectorAll('header, section, footer')].map((el) => {
      const r = el.getBoundingClientRect();
      return {
        label: el.getAttribute('data-screen-label') || el.className.split(' ')[0] || el.tagName,
        x: r.left + window.scrollX,
        y: r.top + window.scrollY,
        w: r.width,
        h: r.height,
      };
    });

    return {
      width: document.documentElement.scrollWidth,
      height: document.documentElement.scrollHeight,
      items,
      sections,
    };
  });

  await browser.close();
  server.close();

  const urlToLocal = new Map();
  let imgIndex = 0;
  for (const item of data.items) {
    if (item.type !== 'image') continue;
    let url = item.src;
    if (url.startsWith('/')) url = `http://127.0.0.1:${PORT}${url}`;
    if (url.startsWith('assets/')) url = `http://127.0.0.1:${PORT}/${url}`;
    if (urlToLocal.has(url)) {
      item.local = urlToLocal.get(url);
      continue;
    }
    try {
      const ext = path.extname(new URL(url).pathname) || '.jpg';
      const name = `img-${String(imgIndex++).padStart(3, '0')}${ext.split('?')[0]}`;
      const dest = path.join(ASSETS_DIR, name);
      await download(url, dest);
      const rel = path.relative(ROOT, dest);
      urlToLocal.set(url, rel);
      item.local = rel;
    } catch (e) {
      console.warn('Skip image', url, e.message);
    }
  }

  const H = Math.ceil(data.height);
  const W = WIDTH;

  const defs = `
  <style type="text/css"><![CDATA[
    @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Inter:wght@400;500;600;700;800&display=swap');
  ]]></style>
  ${Object.entries(BRAND)
    .map(
      ([n, hex]) =>
        `<rect id="swatch-${n}" width="1" height="1" fill="${hex}" data-swatch-name="TML / ${n}"/>`
    )
    .join('\n')}
`;

  const layers = { backgrounds: [], images: [], text: [] };

  for (const item of data.items) {
    if (item.type === 'rect') {
      const stroke = item.stroke
        ? ` stroke="${esc(item.stroke)}" stroke-width="${item.strokeWidth}"`
        : '';
      const rx = item.rx > 0 ? ` rx="${Math.min(item.rx, item.w / 2)}"` : '';
      layers.backgrounds.push(
        `<rect x="${item.x.toFixed(2)}" y="${item.y.toFixed(2)}" width="${item.w.toFixed(2)}" height="${item.h.toFixed(2)}" fill="${esc(item.fill)}"${rx}${stroke}/>`
      );
    } else if (item.type === 'image' && item.local) {
      const href = esc(item.local);
      const rx = item.rx > 0 ? ` rx="${Math.min(item.rx, item.w / 2)}"` : '';
      if (item.isBackground) {
        layers.images.push(
          `<image x="${item.x.toFixed(2)}" y="${item.y.toFixed(2)}" width="${item.w.toFixed(2)}" height="${item.h.toFixed(2)}" href="${href}" preserveAspectRatio="xMidYMid slice"${rx ? ` clip-path="inset(0 round ${Math.min(item.rx, 20)}px)"` : ''}/>`
        );
      } else {
        layers.images.push(
          `<image x="${item.x.toFixed(2)}" y="${item.y.toFixed(2)}" width="${item.w.toFixed(2)}" height="${item.h.toFixed(2)}" href="${href}" preserveAspectRatio="xMidYMid meet"/>`
        );
      }
    } else if (item.type === 'text' && item.fill) {
      const weight =
        item.fontWeight === '700' || item.fontWeight === 'bold' ? ' font-weight="700"' : '';
      const style = item.fontStyle === 'italic' ? ' font-style="italic"' : '';
      const anchor =
        item.textAlign === 'center'
          ? 'text-anchor="middle"'
          : item.textAlign === 'right'
            ? 'text-anchor="end"'
            : '';
      const tx =
        item.textAlign === 'center'
          ? item.x + item.w / 2
          : item.textAlign === 'right'
            ? item.x + item.w
            : item.x;
      let content = item.text;
      if (item.textTransform === 'uppercase') content = content.toUpperCase();
      layers.text.push(
        `<text x="${tx.toFixed(2)}" y="${item.y.toFixed(2)}" font-family="${esc(item.fontFamily)}, sans-serif" font-size="${item.fontSize}" fill="${esc(item.fill)}"${weight}${style} ${anchor}>${esc(content)}</text>`
      );
    }
  }

  const sectionGuides = data.sections
    .map(
      (s, i) =>
        `<!-- artboard:${esc(s.label)} --><rect x="${s.x.toFixed(0)}" y="${s.y.toFixed(0)}" width="${s.w.toFixed(0)}" height="${s.h.toFixed(0)}" fill="none" stroke="#6a2771" stroke-width="1" stroke-dasharray="8 6" opacity="0.35" data-artboard-name="${esc(s.label)}"/>`
    )
    .join('\n');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
  width="${W}px" height="${H}px" viewBox="0 0 ${W} ${H}">
  <title>Taylor Made Law — Homepage 1920px</title>
  <defs>${defs}</defs>
  <g id="Backgrounds">${layers.backgrounds.join('\n')}</g>
  <g id="Images">${layers.images.join('\n')}</g>
  <g id="Typography">${layers.text.join('\n')}</g>
  <g id="Artboard-Guides" opacity="0.4">${sectionGuides}</g>
</svg>`;

  fs.writeFileSync(OUT_SVG, svg);
  fs.writeFileSync(
    path.join(ROOT, 'exports', 'illustrator-export-meta.json'),
    JSON.stringify(
      {
        width: W,
        height: H,
        svg: path.basename(OUT_SVG),
        imageCount: urlToLocal.size,
        textCount: layers.text.length,
        sections: data.sections,
        brand: BRAND,
      },
      null,
      2
    )
  );

  console.log(`SVG: ${OUT_SVG}`);
  console.log(`Size: ${W} x ${H}px`);
  console.log(`Text layers: ${layers.text.length}, Images: ${urlToLocal.size}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
