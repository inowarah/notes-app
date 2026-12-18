// Drawing pages, ink, stickers, text and washi tape onto a canvas.
import { getStroke } from '../vendor/perfect-freehand.mjs';
import { bbox, segDist } from './tidy.js';

export const PAGE_W = 1000;
export const A4_H = 1414;

export const PAPERS = {
  white: '#fffefb', cream: '#fbf5e9', pink: '#fff0f4', mint: '#edf9f3', lilac: '#f4efff', sky: '#edf5ff', night: '#2a2740',
};
export const PATTERNS = ['blank', 'dots', 'lines', 'grid', 'cornell'];

const imgCache = new Map();
export function getImg(src, onload) {
  let rec = imgCache.get(src);
  if (!rec) {
    const img = new Image();
    rec = { img, ready: false, waiters: [] };
    imgCache.set(src, rec);
    img.onload = () => { rec.ready = true; rec.waiters.splice(0).forEach(f => f()); };
    img.src = src;
  }
  if (!rec.ready && onload) rec.waiters.push(onload);
  return rec.ready ? rec.img : null;
}
export function preloadImages(srcs) {
  return Promise.all(srcs.map(s => new Promise(res => { if (getImg(s, res)) res(); })));
}

export function drawPaper(g, page, book) {
  const H = page.h || A4_H;
  const color = PAPERS[page.paperColor || book.paperColor] || PAPERS.white;
  const pattern = page.pattern || book.paper || 'dots';
  const dark = color === PAPERS.night;
  g.fillStyle = color;
  g.fillRect(0, 0, PAGE_W, H);
  if (page.pdf) {
    const img = getImg(page.pdf);
    if (img) g.drawImage(img, 0, 0, PAGE_W, H);
    return;
  }
  const ink = dark ? 'rgba(255,255,255,0.18)' : 'rgba(80,90,130,0.2)';
  if (pattern === 'dots') {
    g.fillStyle = ink;
    for (let y = 40; y < H; y += 40) for (let x = 40; x < PAGE_W; x += 40) { g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); }
  } else if (pattern === 'lines' || pattern === 'cornell') {
    g.strokeStyle = ink; g.lineWidth = 1.5;
    const start = pattern === 'cornell' ? 150 : 120;
    const end = pattern === 'cornell' ? H - 240 : H;
    for (let y = start; y < end; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(PAGE_W, y); g.stroke(); }
    g.strokeStyle = dark ? 'rgba(255,150,180,0.4)' : 'rgba(240,120,150,0.45)'; g.lineWidth = 2;
    const mx = pattern === 'cornell' ? 260 : 90;
    g.beginPath(); g.moveTo(mx, pattern === 'cornell' ? 110 : 0); g.lineTo(mx, end); g.stroke();
    if (pattern === 'cornell') {
      g.beginPath(); g.moveTo(0, 110); g.lineTo(PAGE_W, 110); g.stroke();
      g.beginPath(); g.moveTo(0, H - 240); g.lineTo(PAGE_W, H - 240); g.stroke();
      g.fillStyle = dark ? 'rgba(255,255,255,0.4)' : 'rgba(120,110,160,0.55)';
      g.font = '500 22px Fredoka, sans-serif';
      g.fillText('Key ideas', 24, H - 260 > 140 ? 145 : 145);
      g.fillText('Summary', 24, H - 205);
    }
  } else if (pattern === 'grid') {
    g.strokeStyle = ink; g.lineWidth = 1;
    for (let y = 40; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(PAGE_W, y); g.stroke(); }
    for (let x = 40; x < PAGE_W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  }
}

function strokeOutline(s) {
  const hl = s.tool === 'hl';
  return getStroke(s.pts, {
    size: s.size,
    thinning: hl || s.shape ? 0 : (s.thin ?? 0.45),
    smoothing: 0.6,
    streamline: s.shape ? 0 : 0.45,
    simulatePressure: !s.pr && !hl && !s.shape,
    last: true,
    start: { cap: !hl, taper: 0 },
    end: { cap: !hl, taper: 0 },
  });
}

function fillOutline(g, outline) {
  if (!outline.length) return;
  g.beginPath();
  g.moveTo(outline[0][0], outline[0][1]);
  for (let i = 1; i < outline.length - 1; i++) {
    const a = outline[i], b = outline[i + 1];
    g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  }
  g.closePath();
  g.fill();
}

export function drawStroke(g, s) {
  g.save();
  if (s.tool === 'hl') {
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = 0.55;
  }
  g.fillStyle = s.color;
  if (s.pts.length === 1) {
    const p = s.pts[0];
    g.beginPath(); g.arc(p[0], p[1], s.size / 2, 0, 7); g.fill();
  } else fillOutline(g, strokeOutline(s));
  g.restore();
}

// ---- washi tape
const TAPE_W = 46;
export function drawTape(g, t) {
  const dx = t.x2 - t.x1, dy = t.y2 - t.y1;
  const L = Math.max(10, Math.hypot(dx, dy));
  const w = t.w || TAPE_W;
  g.save();
  g.translate(t.x1, t.y1);
  g.rotate(Math.atan2(dy, dx));
  // zig-zag torn ends
  g.beginPath();
  const z = 5, step = w / 6;
  g.moveTo(0, -w / 2);
  g.lineTo(L, -w / 2);
  for (let i = 0; i <= 6; i++) g.lineTo(L + (i % 2 ? -z : 0), -w / 2 + i * step);
  g.lineTo(0, w / 2);
  for (let i = 6; i >= 0; i--) g.lineTo(i % 2 ? z : 0, -w / 2 + i * step);
  g.closePath();
  g.globalAlpha = 0.78;
  g.fillStyle = t.color;
  g.fill();
  g.clip();
  g.globalAlpha = 0.5;
  g.fillStyle = '#ffffff';
  g.strokeStyle = '#ffffff';
  if (t.pattern === 'stripes') {
    g.lineWidth = 7;
    for (let x = -w; x < L + w; x += 20) { g.beginPath(); g.moveTo(x, w / 2); g.lineTo(x + w, -w / 2); g.stroke(); }
  } else if (t.pattern === 'dots') {
    for (let x = 10; x < L; x += 18) for (let y = -w / 2 + 10; y < w / 2; y += 16) { g.beginPath(); g.arc(x + ((y / 16) % 2 ? 9 : 0), y, 3.2, 0, 7); g.fill(); }
  } else if (t.pattern === 'grid') {
    g.lineWidth = 2;
    for (let x = 0; x < L; x += 12) { g.beginPath(); g.moveTo(x, -w / 2); g.lineTo(x, w / 2); g.stroke(); }
    for (let y = -w / 2; y < w / 2; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(L, y); g.stroke(); }
  } else if (t.pattern === 'hearts') {
    g.font = '18px sans-serif'; g.textBaseline = 'middle';
    for (let x = 6; x < L - 10; x += 30) g.fillText('♥', x, 0);
  }
  g.restore();
}

// ---- text styles
export const TEXT_STYLES = {
  title: { label: 'Title', font: '600 {s}px Fredoka, sans-serif', size: 54, lh: 1.15 },
  pill: { label: 'Heading', font: '500 {s}px Fredoka, sans-serif', size: 26, lh: 1.25 },
  badge: { label: 'Numbered', font: '500 {s}px Fredoka, sans-serif', size: 26, lh: 1.25 },
  note: { label: 'Neat print', font: '400 {s}px "Patrick Hand", "Comic Sans MS", sans-serif', size: 28, lh: 1.3 },
  list: { label: 'Bullets', font: '400 {s}px "Patrick Hand", "Comic Sans MS", sans-serif', size: 28, lh: 1.35 },
  hand: { label: 'Script', font: '600 {s}px Caveat, cursive', size: 38, lh: 1.15 },
};
// Fonts she can pick for typed text (and for handwriting turned into text)
export const FONTS = {
  neat: { label: 'Neat print', css: '400 {s}px "Patrick Hand", sans-serif' },
  kalam: { label: 'Kalam', css: '400 {s}px Kalam, cursive' },
  indie: { label: 'Indie Flower', css: '400 {s}px "Indie Flower", cursive' },
  shadows: { label: 'Shadows', css: '400 {s}px "Shadows Into Light", cursive' },
  caveat: { label: 'Caveat', css: '600 {s}px Caveat, cursive' },
  gaegu: { label: 'Gaegu', css: '400 {s}px Gaegu, cursive' },
  comic: { label: 'Comic', css: '700 {s}px "Comic Neue", sans-serif' },
  pacifico: { label: 'Pacifico', css: '400 {s}px Pacifico, cursive', scale: 0.85 },
  fredoka: { label: 'Rounded', css: '500 {s}px Fredoka, sans-serif' },
  nunito: { label: 'Clean', css: '400 {s}px Nunito, sans-serif' },
  cairo: { label: 'Cairo عربي', css: '400 {s}px Cairo, sans-serif' },
  tajawal: { label: 'Tajawal عربي', css: '400 {s}px Tajawal, sans-serif' },
};
export const fontFor = t => (t.font && FONTS[t.font] ? FONTS[t.font].css : TEXT_STYLES[t.style].font).replace('{s}', t.size);
export const isRtl = s => /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/.test(s || '');

function wrap(g, text, maxW) {
  const out = [];
  for (const para of text.split('\n')) {
    const words = para.split(' ');
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (g.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test;
    }
    out.push(line);
  }
  return out;
}

const textBoxes = new WeakMap();
export function textBox(item) {
  return textBoxes.get(item) || { x: item.x, y: item.y, w: item.w, h: item.size * 1.4 };
}

export function drawText(g, t) {
  const st = TEXT_STYLES[t.style] || TEXT_STYLES.note;
  g.save();
  g.font = fontFor(t);
  g.textBaseline = 'alphabetic';
  const lh = t.size * st.lh;
  let x = t.x, y = t.y, maxW = t.w;
  let padL = 0;
  if (t.style === 'pill') padL = 22;
  if (t.style === 'badge') padL = t.size * 1.6;
  if (t.style === 'list') padL = t.size * 0.9;
  const lines = wrap(g, t.text || '', maxW - padL - (t.style === 'pill' ? 52 : 0));
  const h = lines.length * lh + (t.style === 'pill' ? 18 : 6);
  const textW = Math.max(...lines.map(l => g.measureText(l).width), 10);
  textBoxes.set(t, { x, y, w: t.w, h, textW });
  const rtl = isRtl(t.text) && (t.style === 'note' || t.style === 'hand');
  if (rtl) { g.direction = 'rtl'; g.textAlign = 'right'; x = x + maxW; }

  if (t.style === 'pill') {
    const pw = Math.min(maxW, textW + padL + 52);
    g.fillStyle = t.color + '40';
    g.beginPath(); g.roundRect(x, y, pw, h, h / 2); g.fill();
    // little star
    drawStar(g, x + pw - 26, y + h / 2, 11, t.color);
  }
  if (t.style === 'badge') {
    const r = t.size * 0.62;
    g.fillStyle = t.color;
    g.beginPath(); g.arc(x + r, y + lh / 2 + 3, r, 0, 7); g.fill();
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.fillText(String(t.num || 1), x + r, y + lh / 2 + t.size * 0.36);
    g.textAlign = 'left';
    g.strokeStyle = t.color; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(x + padL, y + lines.length * lh + 4); g.lineTo(x + padL + textW + 8, y + lines.length * lh + 4); g.stroke();
  }

  lines.forEach((ln, i) => {
    const by = y + (t.style === 'pill' ? 9 : 0) + lh * (i + 1) - lh * 0.22;
    if (t.style === 'title') {
      // first word in colour, the rest in ink
      const sp = ln.indexOf(' ');
      if (i === 0 && sp > 0) {
        const a = ln.slice(0, sp + 1);
        g.fillStyle = t.color; g.fillText(a, x, by);
        g.fillStyle = '#2b2b3a'; g.fillText(ln.slice(sp + 1), x + g.measureText(a).width, by);
      } else { g.fillStyle = i === 0 ? t.color : '#2b2b3a'; g.fillText(ln, x, by); }
    } else if (t.style === 'list') {
      g.fillStyle = t.color;
      if (ln.trim()) { g.beginPath(); g.arc(x + t.size * 0.3, by - t.size * 0.3, t.size * 0.13, 0, 7); g.fill(); }
      g.fillStyle = '#2b2b3a'; g.fillText(ln, x + padL, by);
    } else if (t.style === 'pill' || t.style === 'badge') {
      g.fillStyle = '#2b2b3a'; g.fillText(ln, x + padL, by);
    } else {
      g.fillStyle = t.color; g.fillText(ln, x, by);
    }
  });
  g.restore();
}

function drawStar(g, cx, cy, r, color) {
  g.save();
  g.strokeStyle = color; g.lineWidth = 2.5; g.lineJoin = 'round';
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  g.closePath(); g.stroke();
  g.restore();
}

export function drawImageItem(g, it, onload) {
  const img = getImg(it.src, onload);
  if (!img) return;
  g.save();
  g.translate(it.x + it.w / 2, it.y + it.h / 2);
  if (it.rot) g.rotate(it.rot);
  g.drawImage(img, -it.w / 2, -it.h / 2, it.w, it.h);
  g.restore();
}

export function drawItem(g, it, onload) {
  if (it.type === 'stroke') drawStroke(g, it);
  else if (it.type === 'tape') drawTape(g, it);
  else if (it.type === 'text') drawText(g, it);
  else if (it.type === 'image') drawImageItem(g, it, onload);
}

export function drawPage(g, page, book, { skip, onload } = {}) {
  drawPaper(g, page, book);
  for (const it of page.items) if (it !== skip) drawItem(g, it, onload);
}

// ---- geometry helpers
export function itemBounds(it) {
  if (it.type === 'stroke') { const b = bbox(it.pts); const r = it.size / 2; return { x: b.x - r, y: b.y - r, w: b.w + 2 * r, h: b.h + 2 * r }; }
  if (it.type === 'tape') { const w = (it.w || TAPE_W) / 2; return { x: Math.min(it.x1, it.x2) - w, y: Math.min(it.y1, it.y2) - w, w: Math.abs(it.x2 - it.x1) + 2 * w, h: Math.abs(it.y2 - it.y1) + 2 * w }; }
  if (it.type === 'text') { const b = textBox(it); return { x: b.x, y: b.y, w: b.w, h: b.h }; }
  return { x: it.x, y: it.y, w: it.w, h: it.h };
}

export function hitItem(it, x, y, r = 8) {
  if (it.type === 'stroke') {
    const rr = r + it.size / 2;
    const p = it.pts;
    if (p.length === 1) return Math.hypot(p[0][0] - x, p[0][1] - y) < rr;
    for (let i = 1; i < p.length; i++) if (segDist([x, y], p[i - 1], p[i]) < rr) return true;
    return false;
  }
  if (it.type === 'tape') return segDist([x, y], [it.x1, it.y1], [it.x2, it.y2]) < (it.w || TAPE_W) / 2 + r;
  const b = itemBounds(it);
  return x >= b.x - r && x <= b.x + b.w + r && y >= b.y - r && y <= b.y + b.h + r;
}

export function transformItem(it, fn, s) {
  // fn maps (x,y) -> [x,y]; s = uniform scale
  if (it.type === 'stroke') return { ...it, pts: it.pts.map(p => { const [x, y] = fn(p[0], p[1]); return [x, y, p[2]]; }), size: it.size * s };
  if (it.type === 'tape') { const [x1, y1] = fn(it.x1, it.y1), [x2, y2] = fn(it.x2, it.y2); return { ...it, x1, y1, x2, y2, w: (it.w || TAPE_W) * s }; }
  if (it.type === 'text') { const [x, y] = fn(it.x, it.y); return { ...it, x, y, w: it.w * s, size: it.size * s }; }
  const [x, y] = fn(it.x, it.y);
  return { ...it, x, y, w: it.w * s, h: it.h * s };
}
