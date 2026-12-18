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


export const SCHOOL = [
  { name: 'Pencil', svg: svg(`<path d="M24 96l8-26 58-58 18 18-58 58z" fill="#ffd95a" ${O}/><path d="M24 96l8-26 18 18z" fill="#ffe2c2" ${O}/><path d="M76 26l18 18" ${O}/><path d="M90 12l18 18 6-6c4-4 4-8 0-12l-6-6c-4-4-8-4-12 0z" fill="#ff9fb8" ${O}/>`) },
  { name: 'Book', svg: svg(`<path d="M12 28c16-6 32-6 48 4v70c-16-10-32-10-48-4z" fill="#a8d8ff" ${O}/><path d="M108 28c-16-6-32-6-48 4v70c16-10 32-10 48-4z" fill="#c9b6ff" ${O}/><path d="M24 44c8-2 16-2 24 2M24 58c8-2 16-2 24 2M72 46c8-4 16-4 24-2M72 60c8-4 16-4 24-2" fill="none" stroke="#2b2b3a" stroke-width="3" stroke-linecap="round"/>`) },
  { name: 'Ruler', svg: svg(`<rect x="10" y="44" width="100" height="32" rx="6" fill="#ffd95a" ${O}/><path d="M24 44v12M38 44v8M52 44v12M66 44v8M80 44v12M94 44v8" stroke="#2b2b3a" stroke-width="3" stroke-linecap="round"/>`) },
  { name: 'Calculator', svg: svg(`<rect x="26" y="10" width="68" height="100" rx="12" fill="#b5f0c0" ${O}/><rect x="36" y="20" width="48" height="22" rx="4" fill="#fff" ${O}/><g fill="#2b2b3a"><circle cx="44" cy="58" r="5"/><circle cx="60" cy="58" r="5"/><circle cx="76" cy="58" r="5"/><circle cx="44" cy="76" r="5"/><circle cx="60" cy="76" r="5"/><circle cx="76" cy="76" r="5"/><circle cx="44" cy="94" r="5"/><circle cx="60" cy="94" r="5"/></g><rect x="70" y="88" width="12" height="12" rx="3" fill="#ff7b8a"/>`) },
  { name: 'Globe', svg: svg(`<circle cx="60" cy="54" r="38" fill="#9fd8ff" ${O}/><path d="M38 34c10 4 8 14 18 14s8 12 0 16-4 14-12 10M74 22c-4 10 6 12 12 18s0 14 8 18" fill="#9be7b4" stroke="#2b2b3a" stroke-width="4" stroke-linejoin="round"/><path d="M60 92v14M40 108h40" ${O}/>`) },
  { name: 'Apple', svg: svg(`<path d="M60 36c-10-8-40-8-42 22-2 26 16 48 30 48 6 0 8-3 12-3s6 3 12 3c14 0 32-22 30-48-2-30-32-30-42-22z" fill="#ff6b7d" ${O}/><path d="M60 36c0-10 2-18 8-24" ${O}/><path d="M66 22c8-10 20-10 26-6-6 10-18 12-26 6z" fill="#7fd8a0" ${O}/><path d="M34 54c2-6 6-10 12-10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`) },
  { name: 'Atom', svg: svg(`<g fill="none" stroke="#7c6cf2" stroke-width="5"><ellipse cx="60" cy="60" rx="48" ry="18"/><ellipse cx="60" cy="60" rx="48" ry="18" transform="rotate(60 60 60)"/><ellipse cx="60" cy="60" rx="48" ry="18" transform="rotate(-60 60 60)"/></g><circle cx="60" cy="60" r="10" fill="#ff8fb1" ${O}/>`) },
  { name: 'DNA', svg: svg(`<path d="M40 10c0 30 40 30 40 50s-40 20-40 50" fill="none" stroke="#ff7b8a" stroke-width="6" stroke-linecap="round"/><path d="M80 10c0 30-40 30-40 50s40 20 40 50" fill="none" stroke="#6c8cff" stroke-width="6" stroke-linecap="round"/><path d="M46 24h28M52 36h16M52 84h16M46 96h28M44 60h32" stroke="#2b2b3a" stroke-width="4" stroke-linecap="round"/>`) },
  { name: 'Magnifier', svg: svg(`<circle cx="50" cy="50" r="30" fill="#dff1ff" ${O}/><path d="M72 72l30 30" stroke="#2b2b3a" stroke-width="12" stroke-linecap="round"/><path d="M36 42c4-8 10-12 18-12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`) },
  { name: 'Trophy', svg: svg(`<path d="M36 14h48v30c0 16-10 26-24 26S36 60 36 44z" fill="#ffd95a" ${O}/><path d="M36 22H18c0 16 8 24 20 24M84 22h18c0 16-8 24-20 24" fill="none" ${O}/><path d="M52 70h16v14H52zM38 84h44v18H38z" fill="#ffb84d" ${O}/><path d="M60 28l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#fff"/>`) },
  { name: 'Clock', svg: svg(`<circle cx="60" cy="62" r="44" fill="#fff" ${O}/><path d="M60 34v28l18 12" ${O}/><circle cx="60" cy="62" r="4" fill="#2b2b3a"/><path d="M24 22l14-8M96 22l-14-8" ${O}/>`) },
  { name: 'Music', svg: svg(`<path d="M44 86V26l50-10v58" fill="none" ${O}/><ellipse cx="34" cy="88" rx="14" ry="10" fill="#c9b6ff" ${O}/><ellipse cx="84" cy="76" rx="14" ry="10" fill="#ff9fb8" ${O}/><path d="M44 40l50-10" ${O}/>`) },
  { name: 'Paperclip', svg: svg(`<path d="M44 92V30a14 14 0 0 1 28 0v56a22 22 0 0 1-44 0V40" fill="none" stroke="#9aa0ad" stroke-width="7" stroke-linecap="round"/>`) },
  { name: 'Sun', svg: svg(`<g stroke="#ffb84d" stroke-width="7" stroke-linecap="round"><path d="M60 8v14M60 98v14M8 60h14M98 60h14M23 23l10 10M87 87l10 10M23 97l10-10M87 33l10-10"/></g><circle cx="60" cy="60" r="28" fill="#ffd95a" ${O}/>`) },
  { name: 'Cupcake', svg: svg(`<path d="M28 62h64l-8 44H36z" fill="#a8d8ff" ${O}/><path d="M24 62c-6-20 12-30 22-26 2-14 26-14 28 0 10-4 28 6 22 26z" fill="#ffb3cf" ${O}/><circle cx="60" cy="24" r="7" fill="#ff6b7d" ${O}/><path d="M44 72l4 26M60 72v26M76 72l-4 26" stroke="#2b2b3a" stroke-width="3"/>`) },
  { name: 'Butterfly', svg: svg(`<path d="M58 58C40 22 8 24 14 46c4 14 22 16 44 12zM62 58c18-36 50-34 44-12-4 14-22 16-44 12z" fill="#c9b6ff" ${O}/><path d="M58 62C40 74 26 98 42 102c10 2 16-16 16-40zM62 62c18 12 32 36 16 40-10 2-16-16-16-40z" fill="#ffb3cf" ${O}/><path d="M60 40v66" ${O}/><path d="M60 40l-8-14M60 40l8-14" ${O}/>`) },
];

const K = 'stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
function webSvg(color) {
  let d = '';
  const rays = 7;
  for (let i = 0; i < rays; i++) { const a = Math.PI / 2 * i / (rays - 1); d += `M0 0L${(118 * Math.cos(a)).toFixed(1)} ${(118 * Math.sin(a)).toFixed(1)}`; }
  for (let k = 1; k <= 5; k++) {
    const r = 22 * k;
    for (let i = 0; i < rays - 1; i++) {
      const a = Math.PI / 2 * i / (rays - 1), b = Math.PI / 2 * (i + 1) / (rays - 1), m = (a + b) / 2;
      d += `M${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}Q${(r * 0.85 * Math.cos(m)).toFixed(1)} ${(r * 0.85 * Math.sin(m)).toFixed(1)} ${(r * Math.cos(b)).toFixed(1)} ${(r * Math.sin(b)).toFixed(1)}`;
    }
  }
  return svg(`<path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`);
}
const burst = (fill, text, size = 30) => svg(`<path d="M80 6l12 24 26-12-6 28 30 6-24 18 22 20-30 2 4 28-24-16-14 26-12-26-26 14 6-28-30-4 22-20-22-18 30-6-8-28 26 12z" fill="${fill}" ${K}/><text x="80" y="78" font-family="Impact, 'Arial Black', sans-serif" font-size="${size}" font-weight="900" text-anchor="middle" fill="#fff" stroke="#111" stroke-width="2" transform="rotate(-8 80 70)">${text}</text>`, '0 0 160 140');
export const HERO = [
  { name: 'Web corner', svg: webSvg('#111') },
  { name: 'White web', svg: webSvg('#ffffff').replace('<svg ', '<svg style="filter:drop-shadow(0 0 2px #0005)" ') },
  { name: 'Spider', svg: svg(`<g ${K} fill="none"><path d="M54 50L30 30 22 38M54 56L24 50 14 60M54 66L26 72 18 90M56 74L38 92 36 108M66 50l24-20 8 8M66 56l30-6 10 10M66 66l28 6 8 18M64 74l18 18 2 16"/></g><ellipse cx="60" cy="48" rx="9" ry="10" fill="#111"/><ellipse cx="60" cy="70" rx="13" ry="18" fill="#111"/><path d="M60 58l-6 10 6 10 6-10z" fill="#e0213a"/>`) },
  { name: 'Hanging spider', svg: svg(`<path d="M60 0v52" stroke="#111" stroke-width="2"/><g ${K} fill="none" transform="translate(0 20)"><path d="M54 50L34 40 30 48M54 58L32 58 26 68M54 66L36 76 34 86M66 50l20-10 4 8M66 58l22 0 6 10M66 66l18 10 2 10"/></g><ellipse cx="60" cy="72" rx="8" ry="9" fill="#111"/><ellipse cx="60" cy="90" rx="11" ry="14" fill="#111"/>`) },
  { name: 'THWIP!', svg: burst('#e0213a', 'THWIP!') },
  { name: 'POW!', svg: burst('#ffcc00', 'POW!', 38) },
  { name: 'WOW!', svg: burst('#2f6bff', 'WOW!', 38) },
  { name: 'BAM!', svg: burst('#ff7a00', 'BAM!', 38) },
  { name: 'City', svg: svg(`<g fill="#2541b2" ${K}><rect x="6" y="50" width="26" height="62"/><rect x="34" y="26" width="30" height="86"/><rect x="66" y="40" width="22" height="72"/><rect x="90" y="16" width="26" height="96"/></g><g fill="#ffd95a"><rect x="12" y="58" width="6" height="8"/><rect x="22" y="72" width="6" height="8"/><rect x="40" y="34" width="6" height="8"/><rect x="52" y="48" width="6" height="8"/><rect x="40" y="62" width="6" height="8"/><rect x="72" y="50" width="6" height="8"/><rect x="96" y="26" width="6" height="8"/><rect x="106" y="42" width="6" height="8"/><rect x="96" y="60" width="6" height="8"/></g>`) },
  { name: 'Lightning', svg: svg(`<path d="M70 6L24 66h30l-10 48 52-66H66z" fill="#ffd95a" ${K}/>`) },
  { name: 'Hero star', svg: svg(`<circle cx="60" cy="60" r="50" fill="#e0213a" ${K}/><circle cx="60" cy="60" r="36" fill="#fff" ${K}/><circle cx="60" cy="60" r="24" fill="#2541b2" ${K}/><path d="M60 40l6 13 14 1-11 9 4 14-13-8-13 8 4-14-11-9 14-1z" fill="#fff"/>`) },
  { name: 'Speech: Wow', svg: svg(`<path d="M16 16h108c8 0 12 4 12 12v48c0 8-4 12-12 12H66l-24 22 4-22H16c-8 0-12-4-12-12V28c0-8 4-12 12-12z" fill="#fff" ${K}/><text x="70" y="64" font-family="Impact, 'Arial Black', sans-serif" font-size="30" text-anchor="middle" fill="#e0213a">AMAZING!</text>`, '0 0 140 120') },
  { name: 'Mask eyes', svg: svg(`<path d="M10 40c20-12 40-10 50 6 10-16 30-18 50-6-2 30-22 44-50 30-28 14-48 0-50-30z" fill="#e0213a" ${K}/><path d="M22 44c10-6 22-4 30 10-12 10-26 4-30-10zM98 44c-10-6-22-4-30 10 12 10 26 4 30-10z" fill="#fff" ${K}/>`) },
];

export const EMOJI = ['🌸', '🌷', '🌈', '⭐', '✨', '💖', '🦋', '🍓', '🍀', '🐱', '🐶', '🐰', '🦄', '🐼', '🌙', '☀️', '📌', '📚', '✏️', '🧠', '🫀', '🔬', '🧪', '🌍', '💡', '✅', '❗', '❓', '🎀', '🎉', '🍰', '🧁', '🕷️', '🕸️', '🦸', '💥', '⚡', '🏙️', '🚀', '🎨', '📝', '📐', '🧮', '🌟', '💫', '🔥', '🎯', '🏆', '🧲', '🔭', '🧬', '🌋', '🐬', '🦖', '🌻', '🍉', '🎵', '💯', '👍', '😍', '🤓'];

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
