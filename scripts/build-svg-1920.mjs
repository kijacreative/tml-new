#!/usr/bin/env node
/**
 * Build editable 1920px SVG from structured homepage spec (fonts, colors, linked images).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = path.join(ROOT, 'assets', 'export');
const OUT = path.join(ROOT, 'TML-homepage-1920.svg');

const W = 1920;
const CONTENT = 1280;
const MX = (W - CONTENT) / 2; // 320 side margins

const C = {
  creamWarm: '#faf8f5',
  cream: '#f5efe2',
  ink: '#1a1024',
  shady: '#4c4b50',
  muted: '#6f6e74',
  purpleDeep: '#3a164d',
  purple: '#6a2771',
  mocha: '#a47864',
  mochaLight: '#c49b8a',
  cherry: '#993333',
  white: '#ffffff',
  onPurple: '#f5efe2',
};

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function img(name, x, y, w, h, opts = {}) {
  const p = path.join(ASSETS, name);
  if (!fs.existsSync(p)) return '';
  const rel = path.relative(ROOT, p).replace(/\\/g, '/');
  const clip = opts.round
    ? ` clip-path="inset(0 round ${opts.round}px)"`
    : '';
  const pr = opts.cover ? 'xMidYMid slice' : 'xMidYMid meet';
  return `<image x="${x}" y="${y}" width="${w}" height="${h}" href="${esc(rel)}" preserveAspectRatio="${pr}"${clip}/>`;
}

function rect(x, y, w, h, fill, opts = {}) {
  const rx = opts.rx ? ` rx="${opts.rx}"` : '';
  const stroke = opts.stroke ? ` stroke="${opts.stroke}" stroke-width="${opts.strokeWidth || 1}"` : '';
  const op = opts.opacity != null ? ` opacity="${opts.opacity}"` : '';
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${rx}${stroke}${op}/>`;
}

function text(x, y, content, opts = {}) {
  const ff = opts.display ? 'DM Serif Display' : 'Inter';
  const fs = opts.size || 16;
  const fill = opts.fill || C.ink;
  const weight = opts.bold ? ' font-weight="700"' : '';
  const style = opts.italic ? ' font-style="italic"' : '';
  const anchor = opts.center ? ' text-anchor="middle"' : '';
  const tx = opts.center ? x : x;
  const ls = opts.tracking ? ` letter-spacing="${opts.tracking}"` : '';
  const tt = opts.uppercase ? content.toUpperCase() : content;
  return `<text x="${tx}" y="${y}" font-family="${ff}, sans-serif" font-size="${fs}" fill="${fill}"${weight}${style}${anchor}${ls}>${esc(tt)}</text>`;
}

function eyebrow(x, y, label) {
  return (
    rect(x, y + 6, 28, 1, C.mocha) +
    text(x + 40, y + 14, label, { size: 12, bold: true, fill: C.mocha, tracking: '0.18em', uppercase: true })
  );
}

const parts = [];
let y = 0;

function section(name, h, draw) {
  const sy = y;
  parts.push(`<!-- ${name} -->`);
  draw(sy);
  parts.push(
    `<rect x="0" y="${sy}" width="${W}" height="${h}" fill="none" stroke="${C.purple}" stroke-width="1" stroke-dasharray="6 4" opacity="0.25" data-artboard="${esc(name)}"/>`
  );
  y += h;
}

// ── NAV ──
section('00 — Nav', 132, (sy) => {
  parts.push(rect(0, sy, W, 44, C.cherry));
  parts.push(text(MX + 32, sy + 28, 'Tailored legal matches — bespoke representation for every case.', { size: 12.5, fill: C.white }));
  parts.push(text(MX + CONTENT - 32, sy + 28, '(800) 555-1234', { size: 12.5, fill: C.white, center: false }));
  const ny = sy + 44;
  parts.push(rect(0, ny, W, 88, C.purpleDeep));
  parts.push(text(MX + 32, ny + 52, 'Taylor Made Law', { display: true, size: 22, fill: C.onPurple, bold: true }));
  const links = ['Find a Lawyer', 'Practice Areas', 'How It Works', 'Resources', 'About'];
  links.forEach((l, i) => {
    parts.push(text(MX + 280 + i * 130, ny + 52, l, { size: 14.5, bold: true, fill: C.onPurple }));
  });
  parts.push(rect(MX + CONTENT - 200, ny + 28, 150, 44, C.cherry, { rx: 22 }));
  parts.push(text(MX + CONTENT - 125, ny + 58, 'Get Fitted', { size: 14.5, bold: true, fill: C.white, center: true }));
});

// ── HERO ──
section('01 — Hero', 980, (sy) => {
  parts.push(img('hero-still.jpg', 0, sy, W, 980, { cover: true }));
  parts.push(rect(0, sy, W, 980, C.purpleDeep, { opacity: 0.55 }));
  parts.push(rect(0, sy, W * 0.65, 980, C.ink, { opacity: 0.35 }));
  parts.push(eyebrow(MX + 32, sy + 200, 'A Private Legal Marketplace'));
  parts.push(
    text(MX + 32, sy + 320, 'Find the right lawyer near you.', {
      display: true,
      size: 88,
      fill: C.onPurple,
    })
  );
  parts.push(
    text(MX + 32, sy + 420, 'Taylor Made Law is the smarter way to find a personal injury lawyer, car accident attorney, criminal defense lawyer, or any legal expert you need, matched to your exact case, location, and budget.', {
      size: 19.5,
      fill: C.onPurple,
    })
  );
  parts.push(rect(MX + 32, sy + 520, 200, 56, C.cherry, { rx: 28 }));
  parts.push(text(MX + 132, sy + 555, 'Get Fitted', { size: 16, bold: true, fill: C.white, center: true }));
  parts.push(rect(MX + 250, sy + 520, 240, 56, 'none', { rx: 28, stroke: C.onPurple, strokeWidth: 1.5 }));
  parts.push(text(MX + 370, sy + 555, 'See How It Works', { size: 16, bold: true, fill: C.onPurple, center: true }));
  for (let i = 0; i < 4; i++) {
    parts.push(img(`avatar-${i + 1}.jpg`, MX + 32 + i * 28, sy + 620, 72, 72, { round: 36 }));
  }
  parts.push(text(MX + 170, sy + 660, '★★★★★ 4.9 / 5', { size: 13, bold: true, fill: C.mochaLight }));
  parts.push(text(MX + 170, sy + 682, 'Trusted by 5,000+ clients matched with vetted attorneys', { size: 13, fill: C.onPurple }));
});

// ── TRUST STRIP ──
section('02 — Trust Strip', 100, (sy) => {
  parts.push(rect(0, sy, W, 100, C.creamWarm));
  parts.push(text(MX + 32, sy + 55, 'AS FEATURED IN', { size: 12, bold: true, fill: C.muted, tracking: '0.16em', uppercase: true }));
  parts.push(
    text(MX + 280, sy + 55, 'Above the Law  ·  Law360  ·  The American Lawyer  ·  Legal Tech News  ·  Bloomberg Law', {
      display: true,
      size: 24,
      fill: C.muted,
    })
  );
});

// ── SMARTER WAY ──
section('03 — Smarter Way', 820, (sy) => {
  parts.push(rect(0, sy, W, 820, C.creamWarm));
  parts.push(img('smarter-p1.jpg', MX, sy + 120, 520, 560, { round: 20 }));
  parts.push(img('smarter-p2.jpg', MX + 540, sy + 120, 360, 260, { round: 20 }));
  parts.push(img('smarter-p3.jpg', MX + 540, sy + 400, 360, 280, { round: 20 }));
  parts.push(rect(MX - 20, sy + 500, 240, 120, C.cherry, { rx: 20 }));
  parts.push(text(MX + 80, sy + 560, '5,000+', { display: true, size: 56, fill: C.onPurple, center: true }));
  parts.push(text(MX + 80, sy + 600, 'CLIENTS MATCHED', { size: 11, fill: C.onPurple, center: true, tracking: '0.04em', uppercase: true }));
  parts.push(eyebrow(MX + 640, sy + 140, 'About Taylor Made Law'));
  parts.push(
    text(MX + 640, sy + 220, 'The smarter way to find qualified legal help near you.', {
      display: true,
      size: 56,
      fill: C.ink,
    })
  );
  parts.push(
    text(MX + 640, sy + 300, 'Unlike legal directories that simply list attorneys, Taylor Made Law is an independent legal referral service. We analyze your case details, location, and needs to connect you with a top vetted attorney.', {
      size: 19,
      fill: C.shady,
    })
  );
  parts.push(text(MX + 640, sy + 420, 'Matched to Your Exact Case and Location', { size: 17, bold: true, fill: C.ink }));
  parts.push(text(MX + 640, sy + 450, 'We hand pick attorneys with verified experience in your specific practice area.', { size: 14.5, fill: C.shady }));
  parts.push(text(MX + 640, sy + 520, 'Independently Vetted Attorneys Only', { size: 17, bold: true, fill: C.ink }));
  parts.push(text(MX + 640, sy + 550, 'Every lawyer in our network has cleared our credentialing process.', { size: 14.5, fill: C.shady }));
});

// ── PRACTICE AREAS ──
section('04 — Practice Areas', 920, (sy) => {
  parts.push(rect(0, sy, W, 920, C.purpleDeep));
  parts.push(eyebrow(MX + CONTENT / 2 - 80, sy + 80, 'Practice Areas'));
  parts.push(
    text(W / 2, sy + 160, 'Find a lawyer for your case type.', {
      display: true,
      size: 64,
      fill: C.onPurple,
      center: true,
    })
  );
  parts.push(
    text(W / 2, sy + 240, 'Taylor Made Law matches clients with licensed attorneys across all major practice areas.', {
      size: 19,
      fill: C.onPurple,
      center: true,
    })
  );
  const cards = [
    ['Family Law', 'Divorce, custody, child support, modifications.'],
    ['Criminal Defense', 'DUI, felony, misdemeanor, drug charges.'],
    ['Employment Law', 'Wrongful termination, discrimination, wage disputes.'],
    ['Personal Injury', 'Auto, slip and fall, medical malpractice.'],
    ['Immigration Law', 'Visas, green cards, deportation defense.'],
    ['All practice areas', 'Estate planning, business law, real estate, IP, tax.'],
  ];
  const cw = 400;
  const ch = 220;
  cards.forEach((c, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const cx = MX + col * (cw + 20);
    const cy = sy + 300 + row * (ch + 20);
    const glass = i === 5;
    parts.push(rect(cx, cy, cw, ch, glass ? C.purple : C.white, { rx: 20, opacity: glass ? 0.25 : 1, stroke: glass ? C.onPurple : null, strokeWidth: 1 }));
    parts.push(text(cx + 28, cy + 60, c[0], { display: true, size: 28, fill: glass ? C.onPurple : C.ink }));
    parts.push(text(cx + 28, cy + 100, c[1], { size: 14, fill: glass ? C.onPurple : C.shady }));
    parts.push(text(cx + 28, cy + 180, 'Read more →', { size: 13, bold: true, fill: glass ? C.mochaLight : C.purpleDeep }));
  });
});

// ── NETWORK (simplified) ──
section('05 — The Network', 1200, (sy) => {
  parts.push(rect(0, sy, W, 1200, C.creamWarm));
  parts.push(eyebrow(MX + 32, sy + 80, 'The Lawyer Portal'));
  parts.push(
    text(MX + 32, sy + 140, 'Behind every match, a platform built for lawyers.', {
      display: true,
      size: 56,
      fill: C.ink,
    })
  );
  parts.push(
    text(MX + 32, sy + 220, 'Our attorneys exchange vetted cases, build communities of practice, refer clients, and message each other directly.', {
      size: 19,
      fill: C.shady,
    })
  );
  parts.push(rect(MX, sy + 320, CONTENT, 520, C.purpleDeep, { rx: 28 }));
  parts.push(text(MX + 40, sy + 400, 'Case Exchange', { size: 14, fill: C.mochaLight, tracking: '0.16em', uppercase: true }));
  parts.push(
    text(MX + 40, sy + 460, 'Pre-screened cases, tailored to your practice.', {
      display: true,
      size: 48,
      fill: C.onPurple,
    })
  );
  const cards = ['Circles', 'Referral Tracker', 'Direct Messaging'];
  cards.forEach((t, i) => {
    const cx = MX + i * 430;
    parts.push(rect(cx, sy + 880, 410, 260, C.white, { rx: 24, stroke: '#e8e2d4', strokeWidth: 1 }));
    parts.push(text(cx + 28, sy + 940, t, { display: true, size: 30, fill: C.ink }));
  });
});

// ── CITIES ──
section('08 — Cities', 760, (sy) => {
  parts.push(rect(0, sy, W, 760, C.creamWarm));
  parts.push(eyebrow(W / 2 - 80, sy + 80, 'Case Studies'));
  parts.push(
    text(W / 2, sy + 160, 'Find a lawyer in your city.', {
      display: true,
      size: 56,
      fill: C.ink,
      center: true,
    })
  );
  const cities = ['Los Angeles', 'New York', 'Chicago', 'Houston', 'Phoenix', 'Atlanta'];
  cities.forEach((city, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const cw = 290;
    const ch = row === 0 && col === 0 ? 500 : 220;
    const cx = MX + col * (cw + 16);
    const cy = sy + 260 + row * (ch + 16);
    parts.push(img(`city-${i + 1}.jpg`, cx, cy, cw, ch, { round: 18, cover: true }));
    parts.push(rect(cx, cy + ch - 120, cw, 120, C.purpleDeep, { opacity: 0.75 }));
    parts.push(text(cx + 20, cy + ch - 50, city, { display: true, size: 24, fill: C.white }));
  });
});

// ── TESTIMONIALS ──
section('09 — Testimonials', 640, (sy) => {
  parts.push(rect(0, sy, W, 640, C.cream));
  parts.push(eyebrow(MX + 32, sy + 80, 'Testimonials'));
  parts.push(
    text(MX + 32, sy + 140, 'What our clients say about us.', {
      display: true,
      size: 52,
      fill: C.ink,
    })
  );
  parts.push(rect(MX, sy + 260, 560, 320, C.purpleDeep, { rx: 20 }));
  parts.push(
    text(MX + 40, sy + 360, 'The intake was already done. I signed the client the same week.', {
      display: true,
      size: 30,
      fill: C.onPurple,
    })
  );
  parts.push(rect(MX + 590, sy + 260, 340, 320, C.white, { rx: 20, stroke: '#e8e2d4', strokeWidth: 1 }));
  parts.push(
    text(MX + 620, sy + 340, 'Attorney was attentive and let me ask whatever I needed.', {
      display: true,
      size: 22,
      fill: C.ink,
    })
  );
});

// ── BLOG ──
section('11 — Blog', 700, (sy) => {
  parts.push(rect(0, sy, W, 700, C.creamWarm));
  parts.push(eyebrow(MX + 32, sy + 80, 'Our Blog'));
  parts.push(text(MX + 32, sy + 140, 'Latest news and articles.', { display: true, size: 52, fill: C.ink }));
  parts.push(img('blog-feature.jpg', MX, sy + 240, 720, 400, { round: 20, cover: true }));
  parts.push(text(MX + 32, sy + 660, 'How to vet a referral network.', { display: true, size: 28, fill: C.ink }));
  parts.push(rect(MX + 760, sy + 240, 500, 190, C.white, { rx: 20, stroke: '#e8e2d4', strokeWidth: 1 }));
  parts.push(rect(MX + 760, sy + 450, 500, 190, C.white, { rx: 20, stroke: '#e8e2d4', strokeWidth: 1 }));
});

// ── HOW IT WORKS ──
section('06 — How It Works', 640, (sy) => {
  parts.push(rect(0, sy, W, 640, C.creamWarm));
  parts.push(eyebrow(MX + 32, sy + 80, 'How It Works'));
  parts.push(
    text(MX + 32, sy + 140, 'Get matched with a lawyer. Free. No obligation.', {
      display: true,
      size: 56,
      fill: C.ink,
    })
  );
  const steps = [
    ['STEP 01', 'Book an Appointment', 'Select a personal consult with our team today.'],
    ['STEP 02', 'Get Your Schedule', 'View and manage your upcoming appointments easily.'],
    ['STEP 03', 'Get Fitted With Your Lawyer', 'Connect with our local expert for personalized advice.'],
    ['STEP 04', 'Your Problem Solved', 'Get back to peace of mind with experts on your side.'],
  ];
  steps.forEach((s, i) => {
    const cx = MX + i * 310;
    parts.push(rect(cx, sy + 280, 290, 300, C.white, { rx: 20, stroke: '#e8e2d4', strokeWidth: 1 }));
    parts.push(text(cx + 24, sy + 320, s[0], { size: 14, fill: C.cherry, tracking: '0.1em', uppercase: true }));
    parts.push(text(cx + 24, sy + 380, s[1], { display: true, size: 23, fill: C.ink }));
    parts.push(text(cx + 24, sy + 430, s[2], { size: 14, fill: C.shady }));
  });
});

// ── WHY CHOOSE US ──
section('07 — Why Choose Us', 880, (sy) => {
  parts.push(rect(0, sy, W, 880, C.purpleDeep));
  parts.push(eyebrow(MX + 32, sy + 80, 'Why Choose Us'));
  parts.push(
    text(MX + 32, sy + 160, 'We are committed to take care of clients seriously.', {
      display: true,
      size: 64,
      fill: C.onPurple,
    })
  );
  parts.push(
    text(MX + 32, sy + 260, "Taylor Made Law's content and attorney matching standards are overseen by licensed legal professionals.", {
      size: 19,
      fill: C.onPurple,
    })
  );
  parts.push(text(MX + 32, sy + 380, '92%', { display: true, size: 48, fill: C.onPurple }));
  parts.push(text(MX + 140, sy + 380, 'Clients Satisfied', { display: true, size: 22, fill: C.onPurple }));
  parts.push(text(MX + 400, sy + 380, '96%', { display: true, size: 48, fill: C.onPurple }));
  parts.push(text(MX + 510, sy + 380, 'Case Success', { display: true, size: 22, fill: C.onPurple }));
  parts.push(rect(MX + 32, sy + 480, 200, 56, C.cherry, { rx: 28 }));
  parts.push(text(MX + 132, sy + 515, 'Get Fitted', { size: 16, bold: true, fill: C.white, center: true }));
  parts.push(img('concierge.jpg', MX + 820, sy + 100, 460, 680, { round: 28 }));
  parts.push(rect(MX + 980, sy + 620, 280, 140, C.white, { rx: 18 }));
  parts.push(
    text(MX + 1120, sy + 700, 'Justice without service is just an empty robe.', {
      display: true,
      size: 18,
      fill: C.ink,
      center: true,
    })
  );
});

// ── FINAL CTA ──
section('10 — Final CTA', 720, (sy) => {
  parts.push(img('final-cta-bg.jpg', 0, sy, W, 720, { cover: true }));
  parts.push(rect(0, sy, W, 720, C.purpleDeep, { opacity: 0.82 }));
  parts.push(eyebrow(W / 2 - 100, sy + 120, 'Ready When You Are'));
  parts.push(
    text(W / 2, sy + 220, 'Get matched with the right lawyer. Right now.', {
      display: true,
      size: 80,
      fill: C.onPurple,
      center: true,
    })
  );
  parts.push(
    text(W / 2, sy + 340, "Don't settle for the first lawyer you find. Let Taylor Made Law find the attorney who is truly fitted to your case.", {
      size: 19,
      fill: C.onPurple,
      center: true,
    })
  );
  parts.push(rect(W / 2 - 220, sy + 440, 200, 56, C.cherry, { rx: 28 }));
  parts.push(text(W / 2 - 120, sy + 475, 'Get Fitted', { size: 16, bold: true, fill: C.white, center: true }));
});

// ── FOOTER ──
section('12 — Footer', 520, (sy) => {
  parts.push(rect(0, sy, W, 520, C.ink));
  parts.push(text(MX + 32, sy + 80, 'Taylor Made Law', { display: true, size: 20, fill: C.onPurple, bold: true }));
  parts.push(
    text(MX + 32, sy + 120, 'Taylor Made Law connects you with vetted, licensed attorneys across all 50 states. Your digital tailor for a better legal fit.', {
      size: 14,
      fill: C.onPurple,
    })
  );
  const cols = [
    ['FOR CLIENTS', ['Find a Lawyer', 'How it Works', 'Submit a Case']],
    ['FOR LAWYERS', ['Apply to the Network', 'Case Exchange', 'Circles']],
    ['COMPANY', ['About', 'Press', 'Careers']],
  ];
  cols.forEach((col, i) => {
    const cx = MX + 520 + i * 220;
    parts.push(text(cx, sy + 80, col[0], { size: 12, bold: true, fill: C.mochaLight, tracking: '0.16em', uppercase: true }));
    col[1].forEach((link, j) => {
      parts.push(text(cx, sy + 120 + j * 28, link, { size: 14, fill: C.onPurple }));
    });
  });
  parts.push(text(MX + 32, sy + 460, '© 2026 Taylor Made Law. All rights reserved.', { size: 12, fill: C.muted }));
});

const H = y;

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
  width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <title>Taylor Made Law — Homepage (1920px, editable)</title>
  <defs>
    <style type="text/css"><![CDATA[
      @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Inter:wght@400;500;600;700;800&display=swap');
    ]]></style>
  </defs>
  ${parts.join('\n')}
</svg>`;

fs.writeFileSync(OUT, svg);
console.log(`Wrote ${OUT} (${W}×${H}px)`);
