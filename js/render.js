// Drawing pages, ink, stickers, text and washi tape onto a canvas.
import { getStroke } from '../vendor/perfect-freehand.mjs';
import { bbox, segDist } from './tidy.js';
import { drawAnim } from './bio.js';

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

// ---- pen types
export const PEN_KINDS = [
  { k: 'fine', name: 'Fineliner', thin: 0.1 }, { k: 'ball', name: 'Ballpoint', thin: 0.35 }, { k: 'brush', name: 'Brush pen', thin: 0.65 },
  { k: 'fountain', name: 'Fountain pen' }, { k: 'pencil', name: 'Pencil' }, { k: 'marker', name: 'Marker' },
  { k: 'crayon', name: 'Crayon' }, { k: 'gel', name: 'Glitter gel' }, { k: 'neon', name: 'Neon' },
  { k: 'rainbow', name: 'Rainbow' }, { k: 'dashed', name: 'Dashed' }, { k: 'bubble', name: 'Bubble' },
];
function seeded(id) {
  let h = 2166136261;
  for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
const grain = new Map();
function grainPattern(g, color, coarse) {
  const key = color + coarse;
  let c = grain.get(key);
  if (!c) {
    c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'); const r = seeded(key); const cell = coarse ? 2 : 1;
    x.fillStyle = color;
    for (let i = 0; i < 64; i += cell) for (let j = 0; j < 64; j += cell) {
      const v = r();
      if (v < (coarse ? 0.62 : 0.8)) { x.globalAlpha = coarse ? 0.55 + v * 0.7 : 0.5 + v * 0.6; x.fillRect(i, j, cell, cell); }
    }
    grain.set(key, c);
  }
  return g.createPattern(c, 'repeat');
}
function centerLine(g, pts) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  const l = pts[pts.length - 1]; g.lineTo(l[0], l[1]);
}
const outlineOf = (s, size, thin) => strokeOutline({ ...s, size, thin });
const PEN_DRAW = {
  pencil(g, s) { g.fillStyle = grainPattern(g, s.color, false); g.globalAlpha = 0.92; fillOutline(g, outlineOf(s, s.size * 1.15, 0.2)); },
  crayon(g, s) { g.fillStyle = grainPattern(g, s.color, true); fillOutline(g, outlineOf(s, s.size * 1.7, 0.08)); },
  marker(g, s) { g.globalAlpha = 0.88; fillOutline(g, getStroke(s.pts, { size: s.size * 1.9, thinning: 0, smoothing: 0.6, streamline: 0.5, simulatePressure: false, last: true, start: { cap: false }, end: { cap: false } })); },
  fountain(g, s) {
    const w = s.size * 0.95, a = -Math.PI / 4, nx = Math.cos(a) * w, ny = Math.sin(a) * w;
    const p = s.pts;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      g.beginPath(); g.moveTo(x0 + nx, y0 + ny); g.lineTo(x1 + nx, y1 + ny); g.lineTo(x1 - nx, y1 - ny); g.lineTo(x0 - nx, y0 - ny); g.closePath(); g.fill();
    }
    g.lineWidth = Math.max(0.8, s.size * 0.25); g.strokeStyle = s.color; centerLine(g, p); g.stroke();
  },
  gel(g, s) {
    fillOutline(g, outlineOf(s, s.size * 1.15, 0.2));
    const r = seeded(s.id); const p = s.pts;
    for (let i = 0; i < p.length; i++) {
      if (r() > 0.8) continue;
      const ang = r() * 7, d = r() * s.size * 0.5, x = p[i][0] + Math.cos(ang) * d, y = p[i][1] + Math.sin(ang) * d;
      g.fillStyle = r() < 0.6 ? 'rgba(255,255,255,0.9)' : 'rgba(255,224,130,0.95)';
      g.beginPath(); g.arc(x, y, Math.max(0.8, s.size * (0.14 + r() * 0.2)), 0, 7); g.fill();
    }
  },
  neon(g, s) {
    g.shadowColor = s.color; g.shadowBlur = s.size * 2.2 * Math.abs(g.getTransform().a);
    fillOutline(g, outlineOf(s, s.size * 1.2, 0));
    g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,0.85)';
    fillOutline(g, outlineOf(s, s.size * 0.4, 0));
  },
  rainbow(g, s) {
    const p = s.pts; let len = 0;
    g.lineWidth = s.size * 1.1; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 1; i < p.length; i++) {
      const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      g.strokeStyle = `hsl(${(len * 1.2) % 360},85%,58%)`; len += d;
      g.beginPath(); g.moveTo(p[i - 1][0], p[i - 1][1]); g.lineTo(p[i][0], p[i][1]); g.stroke();
    }
  },
  dashed(g, s) { g.strokeStyle = s.color; g.lineWidth = s.size * 0.8; g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash([s.size * 2.4, s.size * 2.2]); centerLine(g, s.pts); g.stroke(); },
  bubble(g, s) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = s.color; g.lineWidth = s.size * 2.6; centerLine(g, s.pts); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = s.size * 1.3; centerLine(g, s.pts); g.stroke();
  },
};

export function drawStroke(g, s) {
  if (s.tool === 'pen' && PEN_DRAW[s.pen] && s.pts.length > 1) {
    g.save(); g.fillStyle = s.color; PEN_DRAW[s.pen](g, s); g.restore(); return;
  }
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
  else if (t.align === 'center' && (t.style === 'note' || t.style === 'hand')) { g.textAlign = 'center'; x = x + maxW / 2; }
  else if (t.align === 'right' && (t.style === 'note' || t.style === 'hand')) { g.textAlign = 'right'; x = x + maxW; }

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

export const PENCIL_FILTER = 'grayscale(1) contrast(1.45) brightness(1.08)';
export function drawImageItem(g, it, onload) {
  const img = getImg(it.src, onload);
  if (!img) return;
  g.save();
  g.translate(it.x + it.w / 2, it.y + it.h / 2);
  if (it.rot) g.rotate(it.rot);
  if (it.look === 'pencil') g.filter = PENCIL_FILTER;
  if (it.look === 'line') g.globalCompositeOperation = 'multiply'; // white paper of the drawing disappears
  g.drawImage(img, -it.w / 2, -it.h / 2, it.w, it.h);
  g.restore();
}

export function drawItem(g, it, onload, time = 1500) {
  if (it.type === 'stroke') drawStroke(g, it);
  else if (it.type === 'tape') drawTape(g, it);
  else if (it.type === 'text') drawText(g, it);
  else if (it.type === 'image') drawImageItem(g, it, onload);
  else if (it.type === 'shape') drawShape(g, it);
  else if (it.type === 'chart') drawChart(g, it);
  else if (it.type === 'table') drawTable(g, it);
  else if (it.type === 'anim') drawAnim(g, it, time);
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
  if (it.type === 'shape') { const r = it.size / 2 + (isLineShape(it) ? it.size * 4 : 0); return { x: Math.min(it.x1, it.x2) - r, y: Math.min(it.y1, it.y2) - r, w: Math.abs(it.x2 - it.x1) + 2 * r, h: Math.abs(it.y2 - it.y1) + 2 * r }; }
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
  if (it.type === 'shape' && isLineShape(it)) return segDist([x, y], [it.x1, it.y1], [it.x2, it.y2]) < it.size / 2 + r + 4;
  const b = itemBounds(it);
  return x >= b.x - r && x <= b.x + b.w + r && y >= b.y - r && y <= b.y + b.h + r;
}

export function transformItem(it, fn, s) {
  // fn maps (x,y) -> [x,y]; s = uniform scale
  if (it.type === 'stroke') return { ...it, pts: it.pts.map(p => { const [x, y] = fn(p[0], p[1]); return [x, y, p[2]]; }), size: it.size * s };
  if (it.type === 'tape') { const [x1, y1] = fn(it.x1, it.y1), [x2, y2] = fn(it.x2, it.y2); return { ...it, x1, y1, x2, y2, w: (it.w || TAPE_W) * s }; }
  if (it.type === 'shape') { const [x1, y1] = fn(it.x1, it.y1), [x2, y2] = fn(it.x2, it.y2); return { ...it, x1, y1, x2, y2, size: Math.max(1, it.size * Math.sqrt(s)) }; }
  if (it.type === 'text') { const [x, y] = fn(it.x, it.y); return { ...it, x, y, w: it.w * s, size: it.size * s }; }
  const [x, y] = fn(it.x, it.y);
  return { ...it, x, y, w: it.w * s, h: it.h * s };
}

// ---------------------------------------------------------------- vector shapes
export const SHAPE_KINDS = ['rect', 'rrect', 'ellipse', 'triangle', 'diamond', 'hexagon', 'star', 'heart', 'bubble', 'line', 'arrow', 'darrow'];
const LINE_KINDS = new Set(['line', 'arrow', 'darrow']);
export const isLineShape = it => LINE_KINDS.has(it.kind);

export function shapePath(g, kind, x1, y1, x2, y2) {
  const x = Math.min(x1, x2), y = Math.min(y1, y2), w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
  const cx = x + w / 2, cy = y + h / 2;
  g.beginPath();
  if (kind === 'rect') g.rect(x, y, w, h);
  else if (kind === 'rrect') g.roundRect(x, y, w, h, Math.min(w, h) * 0.2);
  else if (kind === 'ellipse') g.ellipse(cx, cy, w / 2 || 0.1, h / 2 || 0.1, 0, 0, Math.PI * 2);
  else if (kind === 'triangle') { g.moveTo(cx, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath(); }
  else if (kind === 'diamond') { g.moveTo(cx, y); g.lineTo(x + w, cy); g.lineTo(cx, y + h); g.lineTo(x, cy); g.closePath(); }
  else if (kind === 'hexagon') { for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i; g.lineTo(cx + Math.cos(a) * w / 2, cy + Math.sin(a) * h / 2); } g.closePath(); }
  else if (kind === 'star') {
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.42 : 1; g.lineTo(cx + Math.cos(a) * w / 2 * r, cy + 0.06 * h + Math.sin(a) * h / 2 * r); }
    g.closePath();
  } else if (kind === 'heart') {
    g.moveTo(cx, y + h);
    g.bezierCurveTo(x - w * 0.1, y + h * 0.55, x + w * 0.05, y - h * 0.05, cx, y + h * 0.25);
    g.bezierCurveTo(x + w * 0.95, y - h * 0.05, x + w * 1.1, y + h * 0.55, cx, y + h);
    g.closePath();
  } else if (kind === 'bubble') {
    const bh = h * 0.78, r = Math.min(w, bh) * 0.25;
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + bh - r); g.quadraticCurveTo(x + w, y + bh, x + w - r, y + bh);
    g.lineTo(x + w * 0.42, y + bh); g.lineTo(x + w * 0.22, y + h); g.lineTo(x + w * 0.26, y + bh);
    g.lineTo(x + r, y + bh); g.quadraticCurveTo(x, y + bh, x, y + bh - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  } else { g.moveTo(x1, y1); g.lineTo(x2, y2); }
}

function arrowHead(g, x1, y1, x2, y2, s) {
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.max(14, s * 4.5);
  g.beginPath();
  g.moveTo(x2 - Math.cos(a - 0.45) * L, y2 - Math.sin(a - 0.45) * L);
  g.lineTo(x2, y2);
  g.lineTo(x2 - Math.cos(a + 0.45) * L, y2 - Math.sin(a + 0.45) * L);
  g.stroke();
}

export function drawShape(g, it) {
  g.save();
  g.lineWidth = it.size; g.lineJoin = 'round'; g.lineCap = 'round';
  g.strokeStyle = it.color;
  shapePath(g, it.kind, it.x1, it.y1, it.x2, it.y2);
  if (!isLineShape(it) && it.fill) { g.fillStyle = it.fill; g.fill(); }
  g.stroke();
  if (it.kind === 'arrow' || it.kind === 'darrow') arrowHead(g, it.x1, it.y1, it.x2, it.y2, it.size);
  if (it.kind === 'darrow') arrowHead(g, it.x2, it.y2, it.x1, it.y1, it.size);
  g.restore();
}

// ---------------------------------------------------------------- charts
export const CHART_COLORS = ['#ff6b8b', '#6c8cff', '#ffc94d', '#4fd1a5', '#b07cff', '#ff9f5a', '#5fd0f0', '#f07ad8'];
export function drawChart(g, c) {
  const { x, y, w, h } = c;
  const vals = c.values.map(v => +v || 0);
  const n = vals.length;
  const fs = Math.max(12, Math.min(26, h / 16));
  g.save();
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.strokeStyle = 'rgba(43,43,58,0.12)'; g.lineWidth = 2;
  g.beginPath(); g.roundRect(x, y, w, h, 18); g.fill(); g.stroke();
  g.fillStyle = '#2b2b3a';
  g.font = `600 ${fs * 1.3}px Fredoka, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'top';
  if (c.title) g.fillText(c.title, x + w / 2, y + fs * 0.6, w - 20);
  const top = y + (c.title ? fs * 2.6 : fs);
  const bottom = y + h - fs * 2.2;
  const left = x + fs * 1.6, right = x + w - fs;
  g.font = `500 ${fs}px Fredoka, sans-serif`;
  const col = i => CHART_COLORS[i % CHART_COLORS.length];
  if (!n) { g.restore(); return; }
  if (c.kind === 'pie' || c.kind === 'donut') {
    const total = vals.reduce((a, b) => a + Math.max(0, b), 0) || 1;
    const r = Math.min((w * 0.55) / 2, (y + h - top - fs) / 2);
    const pcx = x + fs + r, pcy = top + (y + h - top - fs) / 2;
    let a = -Math.PI / 2;
    vals.forEach((v, i) => {
      const da = Math.max(0, v) / total * Math.PI * 2;
      g.beginPath(); g.moveTo(pcx, pcy); g.arc(pcx, pcy, r, a, a + da); g.closePath();
      g.fillStyle = col(i); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
      a += da;
    });
    if (c.kind === 'donut') { g.beginPath(); g.arc(pcx, pcy, r * 0.55, 0, 7); g.fillStyle = '#fff'; g.fill(); }
    g.textAlign = 'left'; g.textBaseline = 'middle';
    const lx = pcx + r + fs * 1.2;
    vals.forEach((v, i) => {
      const ly = top + fs * 0.8 + i * fs * 1.7;
      g.fillStyle = col(i); g.beginPath(); g.roundRect(lx, ly - fs * 0.45, fs * 0.9, fs * 0.9, 4); g.fill();
      g.fillStyle = '#2b2b3a';
      g.fillText(`${c.labels[i] || ''} (${Math.round(Math.max(0, v) / total * 100)}%)`, lx + fs * 1.3, ly, x + w - lx - fs * 1.6);
    });
  } else {
    const max = Math.max(...vals, 0) || 1;
    const min = Math.min(...vals, 0);
    const span = max - min || 1;
    const Y = v => bottom - (v - min) / span * (bottom - top);
    // grid
    g.strokeStyle = 'rgba(43,43,58,0.1)'; g.lineWidth = 1.5;
    for (let k = 0; k <= 4; k++) { const yy = top + (bottom - top) * k / 4; g.beginPath(); g.moveTo(left, yy); g.lineTo(right, yy); g.stroke(); }
    g.strokeStyle = '#2b2b3a'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(left, top - 4); g.lineTo(left, bottom); g.lineTo(right, bottom); g.stroke();
    const slot = (right - left) / n;
    g.textAlign = 'center'; g.textBaseline = 'top';
    if (c.kind === 'line') {
      g.strokeStyle = col(1); g.lineWidth = 4; g.lineJoin = 'round';
      g.beginPath(); vals.forEach((v, i) => g.lineTo(left + slot * (i + 0.5), Y(v))); g.stroke();
    }
    vals.forEach((v, i) => {
      const cx = left + slot * (i + 0.5);
      if (c.kind === 'line') {
        g.fillStyle = '#fff'; g.strokeStyle = col(1); g.lineWidth = 3;
        g.beginPath(); g.arc(cx, Y(v), fs * 0.35, 0, 7); g.fill(); g.stroke();
      } else {
        const bw = slot * 0.62;
        g.fillStyle = col(i);
        g.beginPath(); g.roundRect(cx - bw / 2, Math.min(Y(v), Y(0)), bw, Math.abs(Y(v) - Y(0)) || 1, [8, 8, 0, 0]); g.fill();
      }
      g.fillStyle = '#2b2b3a';
      g.fillText(String(c.labels[i] || ''), cx, bottom + fs * 0.4, slot - 4);
      g.textBaseline = 'bottom';
      g.fillText(String(v), cx, Y(v) - 4);
      g.textBaseline = 'top';
    });
  }
  g.restore();
}

// ---------------------------------------------------------------- tables
function rnd(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function handLine(g, x1, y1, x2, y2, r) {
  const L = Math.hypot(x2 - x1, y2 - y1), j = Math.min(3, L * 0.01);
  const nx = -(y2 - y1) / (L || 1), ny = (x2 - x1) / (L || 1);
  const o1 = (r() - 0.5) * 2 * j, o2 = (r() - 0.5) * 2 * j;
  g.beginPath();
  g.moveTo(x1 + (r() - 0.5) * 4, y1 + (r() - 0.5) * 4);
  g.bezierCurveTo(x1 + (x2 - x1) * 0.33 + nx * o1 * 2, y1 + (y2 - y1) * 0.33 + ny * o1 * 2, x1 + (x2 - x1) * 0.66 + nx * o2 * 2, y1 + (y2 - y1) * 0.66 + ny * o2 * 2, x2 + (r() - 0.5) * 6, y2 + (r() - 0.5) * 6);
  g.stroke();
}
export function drawTable(g, t) {
  const rows = t.cells.length, cols = t.cells[0].length;
  const { x, y, w, h } = t;
  const rh = h / rows, cw = w / cols;
  const hand = t.style === 'hand';
  const r = rnd(t.seed || 7);
  g.save();
  if (t.header) { g.fillStyle = t.color + (hand ? '40' : '30'); if (hand) { g.beginPath(); g.roundRect(x + 2, y + 2, w - 4, rh - 4, 8); g.fill(); } else g.fillRect(x, y, w, rh); }
  if (!hand) { g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(x, y + (t.header ? rh : 0), w, h - (t.header ? rh : 0)); }
  g.strokeStyle = hand ? '#2b2b3a' : t.color; g.lineWidth = hand ? 2.6 : 2; g.lineCap = 'round';
  for (let i = 0; i <= rows; i++) { const yy = y + i * rh; hand ? handLine(g, x, yy, x + w, yy, r) : (g.beginPath(), g.moveTo(x, yy), g.lineTo(x + w, yy), g.stroke()); }
  for (let j = 0; j <= cols; j++) { const xx = x + j * cw; hand ? handLine(g, xx, y, xx, y + h, r) : (g.beginPath(), g.moveTo(xx, y), g.lineTo(xx, y + h), g.stroke()); }
  const fs = Math.max(12, Math.min(28, rh * 0.42));
  g.textBaseline = 'middle'; g.textAlign = 'center';
  t.cells.forEach((row, i) => row.forEach((txt, j) => {
    if (!txt) return;
    const head = t.header && i === 0;
    g.font = hand ? `${head ? 600 : 400} ${fs * (hand ? 1.15 : 1)}px ${head ? 'Kalam' : '"Patrick Hand"'}, cursive` : `${head ? 600 : 400} ${fs}px ${head ? 'Fredoka' : 'Nunito'}, sans-serif`;
    g.fillStyle = '#2b2b3a';
    g.direction = isRtl(txt) ? 'rtl' : 'ltr';
    g.fillText(txt, x + j * cw + cw / 2, y + i * rh + rh / 2, cw - 10);
  }));
  g.restore();
}
