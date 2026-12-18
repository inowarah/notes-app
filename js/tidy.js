// "Neat writing": tidies handwriting automatically.
// 1. Smooths each stroke (removes wobble).
// 2. Turns rough shapes (lines, circles, boxes) into clean ones.
// 3. After a short pause, straightens each written line, lines words up on
//    one baseline, evens out word sizes and the gaps between words.

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function pathLength(pts) {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += dist(pts[i - 1], pts[i]);
  return L;
}

export function bbox(pts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pts) {
    if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
    if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

// Light smoothing that keeps the shape of letters.
export function smooth(pts, strength = 1) {
  if (pts.length < 4) return pts.map(p => p.slice());
  const out = pts.map(p => p.slice());
  const passes = Math.round(2 * strength);
  for (let k = 0; k < passes; k++) {
    for (let i = 1; i < out.length - 1; i++) {
      out[i][0] = (out[i - 1][0] + out[i][0] * 2 + out[i + 1][0]) / 4;
      out[i][1] = (out[i - 1][1] + out[i][1] * 2 + out[i + 1][1]) / 4;
    }
  }
  return out;
}

function densify(corners, step = 6, closed = false) {
  const pts = [];
  const list = closed ? [...corners, corners[0]] : corners;
  for (let i = 0; i < list.length - 1; i++) {
    const a = list[i], b = list[i + 1];
    const n = Math.max(1, Math.ceil(dist(a, b) / step));
    for (let j = 0; j < n; j++) pts.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, 0.5]);
  }
  const last = list[list.length - 1];
  pts.push([last[0], last[1], 0.5]);
  return pts;
}

function snapAngle(a, b) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const deg = ang * 180 / Math.PI;
  const nearest = Math.round(deg / 45) * 45;
  if (Math.abs(deg - nearest) < 7) {
    const L = dist(a, b), r = nearest * Math.PI / 180;
    return [a, [a[0] + Math.cos(r) * L, a[1] + Math.sin(r) * L]];
  }
  return [a, b];
}

// Returns clean points for a recognised shape, or null.
export function recognizeShape(pts, { minSize = 70, force = false } = {}) {
  if (pts.length < 5) return null;
  const b = bbox(pts);
  const size = Math.max(b.w, b.h);
  if (!force && size < minSize) return null;
  const L = pathLength(pts);
  const first = pts[0], last = pts[pts.length - 1];
  const straight = dist(first, last) / L;

  // Straight line
  if (straight > 0.93) {
    const [a, c] = snapAngle(first, last);
    return { kind: 'line', pts: densify([a, c]) };
  }

  const closed = dist(first, last) < Math.max(0.22 * L, 18);
  if (!closed) return null;

  // Ellipse / circle
  const rx = b.w / 2, ry = b.h / 2;
  if (rx > 5 && ry > 5) {
    let sum = 0, sum2 = 0;
    for (const p of pts) {
      const d = Math.hypot((p[0] - b.cx) / rx, (p[1] - b.cy) / ry);
      sum += d; sum2 += d * d;
    }
    const mean = sum / pts.length;
    const sd = Math.sqrt(Math.max(0, sum2 / pts.length - mean * mean));
    if (sd < 0.09 && mean > 0.8) {
      let R = [rx, ry];
      if (Math.abs(rx - ry) / Math.max(rx, ry) < 0.15) { const r = (rx + ry) / 2; R = [r, r]; }
      const out = [];
      const n = 64;
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * Math.PI * 2 - Math.PI / 2;
        out.push([b.cx + Math.cos(t) * R[0], b.cy + Math.sin(t) * R[1], 0.5]);
      }
      return { kind: 'ellipse', pts: out };
    }
  }

  // Rectangle: points sit close to the edges of their bounding box
  let edgeDist = 0;
  for (const p of pts) {
    edgeDist += Math.min(Math.abs(p[0] - b.x), Math.abs(p[0] - (b.x + b.w)), Math.abs(p[1] - b.y), Math.abs(p[1] - (b.y + b.h)));
  }
  edgeDist /= pts.length;
  if (edgeDist / Math.hypot(b.w, b.h) < 0.035) {
    let { x, y, w, h } = b;
    if (Math.abs(w - h) / Math.max(w, h) < 0.12) { const m = (w + h) / 2; x = b.cx - m / 2; y = b.cy - m / 2; w = h = m; } // square
    const c = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    return { kind: 'rect', pts: densify(c, 6, true) };
  }

  // Triangle: three corners where the direction turns sharply
  const corners = findCorners(pts);
  if (corners.length === 3) return { kind: 'triangle', pts: densify(corners, 6, true) };
  if (corners.length >= 4 && corners.length <= 6) return { kind: 'polygon', pts: densify(corners, 6, true) };
  return null;
}

function findCorners(pts) {
  // simplify with Ramer–Douglas–Peucker and count remaining corners
  const b = bbox(pts);
  const eps = Math.max(b.w, b.h) * 0.08;
  const simp = rdp(pts, eps);
  if (simp.length >= 2 && dist(simp[0], simp[simp.length - 1]) < eps * 2) simp.pop();
  return simp.map(p => [p[0], p[1]]);
}

function rdp(pts, eps) {
  if (pts.length < 3) return pts.slice();
  const a = pts[0], b = pts[pts.length - 1];
  let maxD = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = segDist(pts[i], a, b);
    if (d > maxD) { maxD = d; idx = i; }
  }
  if (maxD > eps) {
    const l = rdp(pts.slice(0, idx + 1), eps);
    const r = rdp(pts.slice(idx), eps);
    return l.slice(0, -1).concat(r);
  }
  return [a, b];
}

export function segDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L2 = dx * dx + dy * dy;
  let t = L2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

// Straight highlighter: a roughly straight swipe becomes a perfectly straight one.
export function straightenHighlight(pts) {
  if (pts.length < 3) return null;
  const L = pathLength(pts);
  const first = pts[0], last = pts[pts.length - 1];
  if (L < 30 || dist(first, last) / L < 0.8) return null;
  // horizontal-ish swipe: keep average height
  if (Math.abs(last[1] - first[1]) < Math.abs(last[0] - first[0]) * 0.25) {
    const y = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const xs = pts.map(p => p[0]);
    return densify([[Math.min(...xs), y], [Math.max(...xs), y]]);
  }
  return densify(snapAngle(first, last));
}

const percentile = (arr, q) => {
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.floor(q * (s.length - 1))))];
};
const median = arr => percentile(arr, 0.5);

function transformPts(pts, fn) { return pts.map(p => { const [x, y] = fn(p[0], p[1]); return [x, y, p[2]]; }); }

// Groups writing strokes into lines, then words, and makes them neat.
// strokes: array of stroke items. Returns Map(id -> new pts).
// reference: other strokes already on the page (not moved) used to find the line's baseline.
export function writingLines(strokes) {
  const info = strokes
    .filter(s => s.tool === 'pen' && !s.shape && s.pts.length > 0)
    .map(s => ({ s, b: bbox(s.pts) }))
    .filter(o => o.b.h < 260 && o.b.w < 900);
  return groupLines(info).map(ln => ln.items.map(o => o.s));
}

export function tidyWriting(strokes, { strength = 1, reference = [] } = {}) {
  const result = new Map();
  const info = strokes
    .filter(s => s.tool === 'pen' && !s.shape && s.pts.length > 1)
    .map(s => ({ s, b: bbox(s.pts) }))
    .filter(o => o.b.h < 260 && o.b.w < 900); // big drawings are left alone
  if (!info.length) return result;

  const lines = groupLines(info);
  for (const ln of lines) {
    tidyLine(ln, strength, reference, result);
  }
  return result;
}

function groupLines(info) {
  // --- group into lines, following the order things were written in.
  // A stroke continues a line when it sits next to that line's nearest stroke,
  // so sloping lines stay together; a jump back to the left and down starts a new line.
  const lines = [];
  for (const o of info) {
    let best = null, bestD = Infinity;
    for (const ln of lines) {
      const h = Math.max(16, ln.hMed);
      // nearest stroke of this line, horizontally
      let near = null, nd = Infinity;
      for (const it of ln.items) {
        const dx = Math.max(0, it.b.x - (o.b.x + o.b.w), o.b.x - (it.b.x + it.b.w));
        if (dx < nd) { nd = dx; near = it; }
      }
      // follow the slope of the line so far
      let slope = 0;
      if (ln.items.length >= 3) {
        const n = ln.items.length;
        const mx = ln.items.reduce((s, i) => s + i.b.cx, 0) / n, my = ln.items.reduce((s, i) => s + i.b.cy, 0) / n;
        let num = 0, den = 0;
        for (const i of ln.items) { num += (i.b.cx - mx) * (i.b.cy - my); den += (i.b.cx - mx) ** 2; }
        slope = den > 1 ? Math.max(-0.3, Math.min(0.3, num / den)) : 0;
      }
      const dy = Math.abs(o.b.cy - (near.b.cy + slope * (o.b.cx - near.b.cx)));
      if (nd < h * 5 && dy < h * 1.25 && dy + nd * 0.2 < bestD) { best = ln; bestD = dy + nd * 0.2; }
    }
    if (!best) { best = { items: [], hMed: Math.max(o.b.h, 12) }; lines.push(best); }
    best.items.push(o);
    best.hMed = Math.max(12, median(best.items.map(i => i.b.h)));
  }
  return lines;
}

function tidyLine(ln, strength, reference, result) {
  {
    let pts = new Map(ln.items.map(o => [o.s.id, smooth(o.s.pts, strength)]));
    const all = () => [...pts.values()].flat();

    // --- 1. straighten slope (fit a line through stroke centres)
    if (ln.items.length >= 2) {
      const cs = [...pts.values()].map(p => { const b = bbox(p); return [b.cx, b.y + b.h]; });
      const mx = cs.reduce((s, c) => s + c[0], 0) / cs.length;
      const my = cs.reduce((s, c) => s + c[1], 0) / cs.length;
      let num = 0, den = 0;
      for (const c of cs) { num += (c[0] - mx) * (c[1] - my); den += (c[0] - mx) ** 2; }
      const slope = den > 1 ? num / den : 0;
      const ang = Math.atan(slope);
      if (Math.abs(ang) > 0.01 && Math.abs(ang) < 0.35) {
        const cos = Math.cos(-ang * strength), sin = Math.sin(-ang * strength);
        for (const [id, p] of pts) pts.set(id, transformPts(p, (x, y) => [mx + (x - mx) * cos - (y - my) * sin, my + (x - mx) * sin + (y - my) * cos]));
      }
    }

    // --- 2. split into words (gap between strokes)
    const order = [...pts.entries()].map(([id, p]) => ({ id, p, b: bbox(p) })).sort((a, b) => a.b.x - b.b.x);
    const lineH = Math.max(14, percentile(all().map(p => p[1]), 0.9) - percentile(all().map(p => p[1]), 0.1));
    const words = [];
    let cur = null;
    for (const o of order) {
      if (!cur || o.b.x > cur.x1 + 0.42 * lineH) { cur = { items: [], x0: o.b.x, x1: o.b.x + o.b.w }; words.push(cur); }
      cur.items.push(o);
      cur.x1 = Math.max(cur.x1, o.b.x + o.b.w);
    }
    for (const w of words) {
      const ys = w.items.flatMap(o => o.p.map(p => p[1]));
      w.base = percentile(ys, 0.88);
      w.top = percentile(ys, 0.12);
      w.h = Math.max(6, w.base - w.top);
    }

    // baseline: from already-tidied writing on this line if there is some, else the median
    let baseline = median(words.map(w => w.base));
    const refs = reference.filter(r => r.tool === 'pen' && !r.shape).map(r => bbox(r.pts))
        .filter(b => b.h < 260 && Math.abs(b.y + b.h - baseline) < lineH * 0.6);
    if (refs.length >= 2) baseline = median(refs.map(b => b.y + b.h * 0.9));
    const targetH = median(words.map(w => w.h));

    // --- 3. align baseline, even out size
    for (const w of words) {
      const dy = (baseline - w.base) * Math.min(1, 0.85 * strength);
      const clampDy = Math.max(-lineH * 0.6, Math.min(lineH * 0.6, dy));
      let s = 1 + (targetH / w.h - 1) * 0.5 * strength;
      s = Math.max(0.75, Math.min(1.3, s));
      const ax = w.x0, ay = w.base;
      for (const o of w.items) {
        o.p = transformPts(o.p, (x, y) => [ax + (x - ax) * s, ay + (y - ay) * s + clampDy]);
      }
      w.x1 = w.x0 + (w.x1 - w.x0) * s;
    }

    // --- 4. even gaps between words
    if (words.length >= 3) {
      const gaps = [];
      for (let i = 1; i < words.length; i++) gaps.push(words[i].x0 - words[i - 1].x1);
      const g = Math.max(lineH * 0.45, median(gaps));
      let shift = 0;
      for (let i = 1; i < words.length; i++) {
        const want = g - gaps[i - 1];
        shift += want * 0.6 * strength;
        for (const o of words[i].items) o.p = transformPts(o.p, (x, y) => [x + shift, y]);
      }
    }

    for (const w of words) for (const o of w.items) result.set(o.id, o.p);
  }
  return result;
}
