// Built-in doodle stickers, emoji stickers and the "photo to sticker" maker.

const O = 'stroke="#2b2b3a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const svg = (body, vb = '0 0 120 120') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`;

export const DOODLES = [
  { name: 'Star', svg: svg(`<path d="M60 10l14 30 33 4-24 23 6 33-29-16-29 16 6-33-24-23 33-4z" fill="#ffd95a" ${O}/>`) },
  { name: 'Sparkles', svg: svg(`<path d="M50 14c4 22 10 28 32 32-22 4-28 10-32 32-4-22-10-28-32-32 22-4 28-10 32-32z" fill="#fff2a8" ${O}/><path d="M92 66c2 10 5 13 15 15-10 2-13 5-15 15-2-10-5-13-15-15 10-2 13-5 15-15z" fill="#c9b6ff" ${O}/>`) },
  { name: 'Heart', svg: svg(`<path d="M60 104S14 76 14 44c0-16 12-28 26-28 10 0 17 6 20 13 3-7 10-13 20-13 14 0 26 12 26 28 0 32-46 60-46 60z" fill="#ff9fb8" ${O}/><path d="M32 40c2-8 8-12 14-12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`) },
  { name: 'Flower', svg: svg(`<g fill="#ffb8d2" ${O}><circle cx="60" cy="30" r="18"/><circle cx="90" cy="52" r="18"/><circle cx="78" cy="88" r="18"/><circle cx="42" cy="88" r="18"/><circle cx="30" cy="52" r="18"/></g><circle cx="60" cy="62" r="15" fill="#ffd95a" ${O}/>`) },
  { name: 'Light bulb', svg: svg(`<path d="M60 12c-22 0-36 16-36 34 0 14 8 22 14 30 3 4 4 8 4 12h36c0-4 1-8 4-12 6-8 14-16 14-30 0-18-14-34-36-34z" fill="#fff07a" ${O}/><path d="M44 96h32M47 106h26" ${O}/><path d="M48 52c4-10 10-14 18-14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`) },
  { name: 'Check', svg: svg(`<circle cx="60" cy="60" r="46" fill="#9be7b4" ${O}/><path d="M38 62l15 15 30-32" fill="none" stroke="#2b2b3a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`) },
  { name: 'Cloud', svg: svg(`<path d="M30 92c-14 0-22-10-22-21 0-12 10-21 22-20 2-16 15-27 30-27 14 0 26 9 29 22 14 0 23 11 23 23 0 13-10 23-23 23z" fill="#cfe8ff" ${O}/>`) },
  { name: 'Rainbow', svg: svg(`<g fill="none" stroke-width="12" stroke-linecap="round"><path d="M14 92a46 46 0 0 1 92 0" stroke="#ff8a9b"/><path d="M27 92a33 33 0 0 1 66 0" stroke="#ffd166"/><path d="M40 92a20 20 0 0 1 40 0" stroke="#7fd8be"/></g><ellipse cx="18" cy="96" rx="14" ry="9" fill="#fff" ${O}/><ellipse cx="102" cy="96" rx="14" ry="9" fill="#fff" ${O}/>`) },
  { name: 'Smile', svg: svg(`<circle cx="60" cy="60" r="46" fill="#ffe27a" ${O}/><circle cx="44" cy="50" r="5" fill="#2b2b3a"/><circle cx="76" cy="50" r="5" fill="#2b2b3a"/><path d="M40 68c8 14 32 14 40 0" fill="none" ${O}/><circle cx="34" cy="68" r="7" fill="#ffaabd"/><circle cx="86" cy="68" r="7" fill="#ffaabd"/>`) },
  { name: 'Crown', svg: svg(`<path d="M18 88l-6-52 26 22 22-34 22 34 26-22-6 52z" fill="#ffd95a" ${O}/><path d="M18 88h84v14H18z" fill="#ffb84d" ${O}/><circle cx="60" cy="68" r="7" fill="#ff8fb1" ${O}/>`) },
  { name: 'Pin', svg: svg(`<path d="M56 76l-30 32" ${O}/><path d="M44 30l46 46c-12 6-24 4-32-4L36 50c-8-8-8-20-2-28z" fill="#ff7b8a" ${O}/><path d="M66 12l42 42-14 6-34-34z" fill="#ff9fab" ${O}/>`) },
  { name: 'Bow', svg: svg(`<path d="M60 58C44 34 14 30 14 46s14 30 46 16c32 14 46 0 46-16S76 34 60 58z" fill="#ffb3cf" ${O}/><path d="M54 62l-14 40 12-4 6 10 6-44" fill="#ff8fb7" ${O}/><path d="M66 62l14 40-12-4-6 10" fill="#ff8fb7" ${O}/><circle cx="60" cy="58" r="9" fill="#ff8fb7" ${O}/>`) },
  { name: 'Arrow', svg: svg(`<path d="M14 84c20-46 54-60 86-44" fill="none" stroke="#7c6cf2" stroke-width="7" stroke-linecap="round"/><path d="M84 26l18 15-21 9" fill="none" stroke="#7c6cf2" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`) },
  { name: 'Note label', svg: svg(`<rect x="8" y="34" width="144" height="52" rx="26" fill="#d9ccff" ${O}/><text x="80" y="70" font-family="Fredoka, sans-serif" font-size="28" font-weight="600" text-anchor="middle" fill="#2b2b3a">Remember!</text>`, '0 0 160 120') },
  { name: 'Exam label', svg: svg(`<path d="M10 40h140l-12 20 12 20H10l12-20z" fill="#ffc7a8" ${O}/><text x="80" y="70" font-family="Fredoka, sans-serif" font-size="26" font-weight="600" text-anchor="middle" fill="#2b2b3a">EXAM TIP</text>`, '0 0 160 120') },
  { name: 'Speech bubble', svg: svg(`<path d="M20 20h80c8 0 12 4 12 12v40c0 8-4 12-12 12H52l-22 20 4-20H20c-8 0-12-4-12-12V32c0-8 4-12 12-12z" fill="#fff" ${O}/><circle cx="40" cy="52" r="5" fill="#2b2b3a"/><circle cx="60" cy="52" r="5" fill="#2b2b3a"/><circle cx="80" cy="52" r="5" fill="#2b2b3a"/>`) },
  { name: 'Brain', svg: svg(`<path d="M58 18c-10-6-26-2-28 10-12 0-20 12-14 22-8 8-6 22 6 26 0 12 14 20 24 14 6 8 14 8 18 2V18z" fill="#d8c8ff" ${O}/><path d="M62 18c10-6 26-2 28 10 12 0 20 12 14 22 8 8 6 22-6 26 0 12-14 20-24 14-6 8-14 8-18 2V18z" fill="#ffc2b3" ${O}/><path d="M30 46c8 0 12 6 12 12M88 46c-8 0-12 6-12 12M40 80c4-6 12-6 16 0M80 80c-4-6-12-6-16 0" fill="none" stroke="#2b2b3a" stroke-width="4" stroke-linecap="round"/>`) },
  { name: 'Planet', svg: svg(`<ellipse cx="60" cy="62" rx="54" ry="14" fill="none" stroke="#7c6cf2" stroke-width="6" transform="rotate(-18 60 62)"/><circle cx="60" cy="60" r="30" fill="#9fd8ff" ${O}/><path d="M8 78c30 8 74-6 104-36" fill="none" stroke="#7c6cf2" stroke-width="6" stroke-linecap="round"/>`) },
];

export const EMOJI = ['🌸', '🌷', '🌈', '⭐', '✨', '💖', '🦋', '🍓', '🍀', '🐱', '🐶', '🐰', '🦄', '🐼', '🌙', '☀️', '📌', '📚', '✏️', '🧠', '🫀', '🔬', '🧪', '🌍', '💡', '✅', '❗', '❓', '🎀', '🎉', '🍰', '🧁'];

export const svgToDataUrl = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);

export function emojiToDataUrl(e) {
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const g = c.getContext('2d');
  g.font = '128px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(e, 80, 88);
  return c.toDataURL('image/png');
}

export function loadImage(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

export function fileToImage(file, maxSide = 1000) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, maxSide / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c);
    };
    img.onerror = e => { URL.revokeObjectURL(url); rej(e); };
    img.src = url;
  });
}

// --- background removal: flood fill from the photo's edges through similar colours
export function removeBackground(srcCanvas, tolerance = 40) {
  const w = srcCanvas.width, h = srcCanvas.height;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(srcCanvas, 0, 0);
  const im = g.getImageData(0, 0, w, h);
  const d = im.data;
  const n = w * h;
  const bg = new Uint8Array(n);
  const seed = new Int32Array(n).fill(-1);
  const queue = new Int32Array(n);
  let qh = 0, qt = 0;
  const push = (i, s) => { bg[i] = 1; seed[i] = s; queue[qt++] = i; };
  for (let x = 0; x < w; x++) { push(x, x); push((h - 1) * w + x, (h - 1) * w + x); }
  for (let y = 1; y < h - 1; y++) { push(y * w, y * w); push(y * w + w - 1, y * w + w - 1); }
  const t1 = tolerance * tolerance * 0.25, t2 = (tolerance * 2.2) ** 2;
  const cd = (a, b) => { const r = d[a * 4] - d[b * 4], gg = d[a * 4 + 1] - d[b * 4 + 1], bb = d[a * 4 + 2] - d[b * 4 + 2]; return r * r + gg * gg + bb * bb; };
  while (qh < qt) {
    const i = queue[qh++];
    const x = i % w, y = (i / w) | 0;
    const nb = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1];
    for (const j of nb) {
      if (j < 0 || bg[j]) continue;
      if (d[j * 4 + 3] < 10 || (cd(i, j) < t1 && cd(seed[i], j) < t2)) push(j, seed[i]);
    }
  }
  // soften the edge a little
  const a = new Uint8ClampedArray(n);
  for (let i = 0; i < n; i++) a[i] = bg[i] ? 0 : 255;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    if (!bg[i]) {
      const cnt = bg[i - 1] + bg[i + 1] + bg[i - w] + bg[i + w];
      if (cnt) a[i] = 255 - cnt * 45;
    }
  }
  for (let i = 0; i < n; i++) d[i * 4 + 3] = Math.min(d[i * 4 + 3], a[i]);
  g.putImageData(im, 0, 0);
  return c;
}

// --- keep only what is inside a hand-drawn loop
export function cutWithPath(srcCanvas, path) {
  const c = document.createElement('canvas');
  c.width = srcCanvas.width; c.height = srcCanvas.height;
  const g = c.getContext('2d');
  g.beginPath();
  path.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  g.closePath();
  g.save(); g.clip(); g.drawImage(srcCanvas, 0, 0); g.restore();
  return c;
}

export function roundCorners(srcCanvas, r = 40) {
  const c = document.createElement('canvas');
  c.width = srcCanvas.width; c.height = srcCanvas.height;
  const g = c.getContext('2d');
  g.beginPath(); g.roundRect(0, 0, c.width, c.height, r); g.clip();
  g.drawImage(srcCanvas, 0, 0);
  return c;
}

export function trim(srcCanvas, pad = 0) {
  const w = srcCanvas.width, h = srcCanvas.height;
  const d = srcCanvas.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (d[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) return srcCanvas;
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  const c = document.createElement('canvas');
  c.width = x1 - x0 + 1; c.height = y1 - y0 + 1;
  c.getContext('2d').drawImage(srcCanvas, -x0, -y0);
  return c;
}

// White die-cut border + soft shadow, like a real sticker
export function addOutline(srcCanvas, r = 10) {
  const src = trim(srcCanvas);
  const pad = r + 14;
  const w = src.width + pad * 2, h = src.height + pad * 2;
  const sil = document.createElement('canvas'); sil.width = w; sil.height = h;
  const sg = sil.getContext('2d');
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    sg.drawImage(src, pad + Math.cos(a) * r, pad + Math.sin(a) * r);
  }
  sg.drawImage(src, pad, pad);
  sg.globalCompositeOperation = 'source-in';
  sg.fillStyle = '#fff'; sg.fillRect(0, 0, w, h);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.shadowColor = 'rgba(60,40,90,0.28)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
  g.drawImage(sil, 0, 0);
  g.shadowColor = 'transparent';
  g.drawImage(src, pad, pad);
  return trim(c);
}
