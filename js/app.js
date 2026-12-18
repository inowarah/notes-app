import * as store from './store.js';
import { icon, fillIcons } from './icons.js';
import { recognizeShape, smooth, straightenHighlight, tidyWriting, writingLines, bbox, pathLength } from './tidy.js';
import {
  PAGE_W, A4_H, PAPERS, PATTERNS, TEXT_STYLES, FONTS, SHAPE_KINDS, shapePath, drawShape, isLineShape, fontFor, isRtl, drawPaper, drawItem, drawStroke, drawTape,
  itemBounds, hitItem, transformItem, getImg, preloadImages, PEN_KINDS,
} from './render.js';
import * as stk from './stickers.js';
import * as onedrive from './onedrive.js';
import { BIO, GROUPS as BIO_GROUPS, sketchSvg, ANIMS, drawAnim } from './bio.js';
import { CHART_COLORS } from './render.js';

const $ = s => document.querySelector(s);
const uid = store.uid;

// ---------------------------------------------------------------- settings
const PEN_COLORS = ['#2b2b3a', '#2f3e8f', '#3d7be0', '#2bb3c0', '#3fb27f', '#f6c945', '#f28c38', '#e8455a', '#ec6aa8', '#8b5cf6', '#8a5a44', '#9aa0ad'];
const HL_COLORS = ['#ffe066', '#ffb3c7', '#ffc59e', '#b5f0c0', '#a8d8ff', '#d9c2ff', '#9ff0e6', '#ffd6f5'];
const TAPE_COLORS = ['#ffb3c7', '#c9b6ff', '#a8d8ff', '#b5f0c0', '#ffe066', '#ffc59e', '#9ff0e6', '#e9e4dc'];
const TAPE_PATTERNS = ['stripes', 'dots', 'grid', 'hearts', 'plain'];
const COVERS = [
  ['web-split', 'web-split'], ['web-red', 'web-red'], ['web-blue', 'web-blue'], ['web-black', 'web-black'],
  ['#ffb5d0', '#ff8fb1'], ['#d2c4ff', '#9f86ff'], ['#a8ecd6', '#5cc9a7'], ['#ffe49a', '#ffc14d'],
  ['#b9e0ff', '#6fb3ff'], ['#ffd0b8', '#ff9b7a'], ['#efe4ff', '#ffc7e5'], ['#4a4370', '#2f2b4a'],
];
const COVER_EMOJI = ['🕷️', '🕸️', '🦸', '🏙️', '🌸', '🧠', '🫀', '🔬', '📚', '🌈', '🦋', '⭐', '🍓', '🐱', '🌙', '🎀'];
const coverCss = c => (String(c[0]).startsWith('web-') ? '' : `linear-gradient(150deg, ${c[0]}, ${c[1]})`);
const coverClass = c => (String(c[0]).startsWith('web-') ? c[0] : '');

const DEFAULTS = {
  neat: false, autoShapes: true, neatMode: 'text', font: 'kalam', lang: 'en', neatStrength: 'gentle', finger: 'auto', eraseAll: false,
  pen: { color: '#2b2b3a', size: 4, thin: 0.35 },
  hl: { color: '#ffe066', size: 26 },
  tape: { color: '#ffb3c7', pattern: 'stripes' },
  shape: { kind: 'rect', color: '#2b2b3a', size: 4, fill: 'none' },
  text: { style: 'note', color: '#e8455a', size: null },
  eraser: { size: 18 },
  quick: [
    { tool: 'pen', color: '#2b2b3a', size: 4 }, { tool: 'pen', color: '#e8455a', size: 4 }, { tool: 'pen', color: '#3d7be0', size: 4 },
    { tool: 'hl', color: '#ffe066', size: 26 }, { tool: 'hl', color: '#ffb3c7', size: 26 }, { tool: 'hl', color: '#a8d8ff', size: 26 },
  ],
};
let S;
try { S = { ...DEFAULTS, ...JSON.parse(localStorage.getItem('petal-settings') || '{}') }; } catch { S = { ...DEFAULTS }; }
const saveSettings = () => localStorage.setItem('petal-settings', JSON.stringify(S));

// ---------------------------------------------------------------- ui helpers
let toastTimer;
function toast(msg, action) {
  const t = $('#toast');
  t.innerHTML = '';
  t.append(Object.assign(document.createElement('span'), { textContent: msg }));
  if (action) {
    const b = document.createElement('button');
    b.textContent = action.label;
    b.onclick = () => { t.hidden = true; action.fn(); };
    t.append(b);
  }
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), action ? 5000 : 2600);
}

let sheetOnClose = null;
function openSheet(html, { wide = false, onClose } = {}) {
  const s = $('#sheet');
  s.className = 'sheet' + (wide ? ' wide' : '');
  s.innerHTML = `<button class="icon-btn close" data-close>${icon('x')}</button>` + html;
  fillIcons(s);
  $('#sheetWrap').hidden = false;
  sheetOnClose = onClose || null;
  s.querySelectorAll('[data-close]').forEach(b => (b.onclick = closeSheet));
  return s;
}
function closeSheet() {
  $('#sheetWrap').hidden = true;
  $('#sheet').innerHTML = '';
  const f = sheetOnClose; sheetOnClose = null;
  if (f) f();
}
$('#sheetWrap').addEventListener('pointerdown', e => { if (e.target.id === 'sheetWrap') closeSheet(); });

function confirmSheet(title, text, okLabel, danger = true) {
  return new Promise(res => {
    const s = openSheet(`<h2>${title}</h2><p>${text}</p><div class="sheet-actions"><button class="pill-btn" data-c>Cancel</button><button class="pill-btn ${danger ? '' : 'primary'}" data-ok style="${danger ? 'background:#e8455a;color:#fff' : ''}">${okLabel}</button></div>`, { onClose: () => res(false) });
    s.querySelector('[data-c]').onclick = () => closeSheet();
    s.querySelector('[data-ok]').onclick = () => { sheetOnClose = null; closeSheet(); res(true); };
  });
}

function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function shareOrDownload(blob, name) {
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ files: [file], title: name }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  download(blob, name);
}
const safeName = s => (s || 'notes').replace(/[^\w\- ]+/g, '').trim() || 'notes';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------------------------------------------------------- library
async function showLibrary() {
  $('#editor').hidden = true;
  $('#library').hidden = false;
  showBackupBanner();
  if (onedrive.available()) autoBackup();
  const books = await store.listBooks();
  const el = $('#books');
  el.innerHTML = '';
  const nb = document.createElement('button');
  nb.className = 'book new-book';
  nb.innerHTML = `<div class="cover"><span class="plus">＋</span></div><div class="book-meta"><span>New notebook</span></div>`;
  nb.onclick = newBookSheet;
  el.append(nb);
  for (const m of books) {
    const b = document.createElement('div');
    b.className = 'book';
    b.innerHTML = `<button class="cover ${coverClass(m.cover || COVERS[0])}" style="background:${coverCss(m.cover || COVERS[0])};width:100%"><div class="label">${esc(m.title)}</div><span class="emoji">${m.emoji || '🌸'}</span></button>
      <div class="book-meta"><span>${m.pageCount} page${m.pageCount === 1 ? '' : 's'}</span><button class="book-menu" title="Options">${icon('more')}</button></div>`;
    b.querySelector('.cover').onclick = () => openBook(m.id);
    b.querySelector('.book-menu').onclick = () => bookMenu(m);
    el.append(b);
  }
}

function bookMenu(m) {
  const s = openSheet(`<h2>${esc(m.title)}</h2><div class="menu-list">
    <button class="menu-item" data-a="rename"><span class="mi-ico">✏️</span>Rename</button>
    <button class="menu-item" data-a="cover"><span class="mi-ico">🎨</span>Change cover</button>
    <button class="menu-item" data-a="backup"><span class="mi-ico">💾</span><span>Back up this notebook<small>Choose where: Huawei Drive, Files, email…</small></span></button>
    <button class="menu-item danger" data-a="delete"><span class="mi-ico">🗑️</span>Delete notebook</button></div>`);
  s.querySelector('[data-a=rename]').onclick = async () => {
    const t = prompt('Notebook name', m.title);
    if (t && t.trim()) { const b = await store.getBook(m.id); b.title = t.trim(); await store.saveBook(b); closeSheet(); showLibrary(); }
  };
  s.querySelector('[data-a=cover]').onclick = async () => { const b = await store.getBook(m.id); bookSettingsSheet(b, () => showLibrary()); };
  s.querySelector('[data-a=backup]').onclick = async () => { const b = await store.getBook(m.id); closeSheet(); backupBook(b); };
  s.querySelector('[data-a=delete]').onclick = async () => {
    closeSheet();
    if (await confirmSheet('Delete this notebook?', `“${esc(m.title)}” and all its pages will be removed from this device.`, 'Delete')) {
      await store.deleteBook(m.id); showLibrary();
    }
  };
}

function bookForm(b) {
  return `
    <h3>Cover</h3><div class="covers">${COVERS.map((c, i) => `<button class="cover-opt ${coverClass(c)} ${String(b.cover) === String(c) ? 'on' : ''}" data-cover="${i}" style="background:${coverCss(c)}"></button>`).join('')}</div>
    <h3>Sticker</h3><div class="row emoji-row">${COVER_EMOJI.map(e => `<button class="${b.emoji === e ? 'on' : ''}" data-emoji="${e}">${e}</button>`).join('')}</div>
    <h3>Paper</h3><div class="paper-opts">${PATTERNS.map(p => `<button class="paper-opt ${b.paper === p ? 'on' : ''}" data-paper="${p}" style="${paperThumb(p, b.paperColor)}">${p}</button>`).join('')}</div>
    <h3>Paper colour</h3><div class="swatches">${Object.entries(PAPERS).map(([k, v]) => `<button class="sw ${b.paperColor === k ? 'on' : ''}" data-pc="${k}" style="background:${v}" title="${k}"></button>`).join('')}</div>`;
}
function paperThumb(p, pc) {
  const bg = PAPERS[pc] || PAPERS.white;
  const ink = 'rgba(80,90,130,.28)';
  const pat = {
    blank: '', dots: `radial-gradient(${ink} 1.2px, transparent 1.4px) 0 0/9px 9px,`,
    lines: `repeating-linear-gradient(${bg} 0 9px, ${ink} 9px 10px),`, grid: `linear-gradient(${ink} 1px, transparent 1px) 0 0/9px 9px, linear-gradient(90deg, ${ink} 1px, transparent 1px) 0 0/9px 9px,`,
    cornell: `linear-gradient(90deg, transparent 30%, rgba(240,120,150,.5) 30% calc(30% + 1.5px), transparent 0), repeating-linear-gradient(${bg} 0 9px, ${ink} 9px 10px),`,
  }[p];
  return `background:${pat} ${bg}`;
}
function wireBookForm(s, b) {
  const re = () => { s.querySelector('#bookForm').innerHTML = bookForm(b); wire(); };
  const wire = () => {
    s.querySelectorAll('[data-cover]').forEach(x => (x.onclick = () => { b.cover = COVERS[x.dataset.cover]; re(); }));
    s.querySelectorAll('[data-emoji]').forEach(x => (x.onclick = () => { b.emoji = x.dataset.emoji; re(); }));
    s.querySelectorAll('[data-paper]').forEach(x => (x.onclick = () => { b.paper = x.dataset.paper; re(); }));
    s.querySelectorAll('[data-pc]').forEach(x => (x.onclick = () => { b.paperColor = x.dataset.pc; re(); }));
  };
  wire();
}

function newBook(title, opts = {}) {
  return {
    id: uid(), title, cover: COVERS[Math.floor(Math.random() * 4)], emoji: COVER_EMOJI[Math.floor(Math.random() * 4)],
    paper: 'dots', paperColor: 'white', created: Date.now(), pages: [{ id: uid(), items: [] }], ...opts,
  };
}

function newBookSheet() {
  const b = newBook('');
  const s = openSheet(`<h2>New notebook</h2><input type="text" id="nbTitle" placeholder="Name it, like “Biology” or “My diary”" maxlength="60"><div id="bookForm">${bookForm(b)}</div>
    <div class="sheet-actions"><button class="pill-btn primary" id="nbCreate">Create</button></div>`);
  wireBookForm(s, b);
  s.querySelector('#nbCreate').onclick = async () => {
    b.title = s.querySelector('#nbTitle').value.trim() || 'My notes';
    await store.saveBook(b);
    closeSheet();
    openBook(b.id);
  };
}

function bookSettingsSheet(b, after) {
  const s = openSheet(`<h2>Notebook style</h2><div id="bookForm">${bookForm(b)}</div><div class="sheet-actions"><button class="pill-btn primary" id="nbSave">Done</button></div>`);
  wireBookForm(s, b);
  s.querySelector('#nbSave').onclick = async () => { await store.saveBook(b); closeSheet(); after && after(); };
}

// ---------------------------------------------------------------- editor state
let book = null;
let views = [];
let zoom = 1;
let undoStack = [], redoStack = [];
let tool = 'pen';
let sel = null; // { pv, ids:Set }
let editing = null; // text editing
let saveTimer = null;

async function openBook(id) {
  book = await store.getBook(id);
  if (!book) return showLibrary();
  undoStack = []; redoStack = []; sel = null; editing = null;
  $('#library').hidden = true;
  $('#editor').hidden = false;
  $('#bookTitle').value = book.title;
  zoom = 1;
  buildPages();
  updateUndoButtons();
  setTool(tool);
  $('#scroller').scrollTop = 0;
}

function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => store.saveBook(book), 700);
}
async function saveNow() { clearTimeout(saveTimer); if (book) await store.saveBook(book); }
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

$('#btnBack').onclick = async () => { finishTextEdit(); flushTidy(); await saveNow(); book = null; showLibrary(); };
$('#bookTitle').onchange = () => { book.title = $('#bookTitle').value.trim() || 'My notes'; scheduleSave(); };

// ---------------------------------------------------------------- page views
const io = new IntersectionObserver(entries => {
  for (const en of entries) {
    const pv = views.find(v => v.el === en.target);
    if (!pv) continue;
    if (en.isIntersecting) mount(pv); else unmount(pv);
  }
}, { root: $('#scroller'), rootMargin: '800px 0px' });

function baseWidth() { return Math.min(980, $('#scroller').clientWidth - 24); }

function buildPages() {
  for (const v of views) io.unobserve(v.el);
  $('#pages').innerHTML = '';
  views = book.pages.map((page, i) => {
    const el = document.createElement('div');
    el.className = 'page';
    el.dataset.i = i;
    el.innerHTML = `<span class="num">${i + 1}</span>`;
    $('#pages').append(el);
    const pv = { page, el, i, main: null, live: null, mounted: false };
    io.observe(el);
    return pv;
  });
  layoutAll();
}

function pageH(page) { return page.h || A4_H; }
function cssW() { return baseWidth() * zoom; }

function layoutAll() {
  const w = cssW();
  $('#pages').style.width = Math.max(w, $('#scroller').clientWidth - 24) + 'px';
  for (const pv of views) {
    pv.el.style.width = w + 'px';
    pv.el.style.height = (w * pageH(pv.page) / PAGE_W) + 'px';
    if (pv.mounted) { sizeCanvases(pv); renderPV(pv); }
  }
  if (sel) placeSelBox();
}

function sizeCanvases(pv) {
  const w = cssW(), h = w * pageH(pv.page) / PAGE_W;
  const ratio = Math.min(window.devicePixelRatio || 1, 2600 / w, 2.5);
  for (const c of [pv.main, pv.anim, pv.live]) {
    if (!c) continue;
    c.width = Math.round(w * ratio); c.height = Math.round(h * ratio);
    const g = c.getContext('2d');
    g.setTransform(c.width / PAGE_W, 0, 0, c.width / PAGE_W, 0, 0);
  }
}

function mount(pv) {
  if (pv.mounted) return;
  pv.main = document.createElement('canvas');
  pv.live = document.createElement('canvas');
  pv.live.className = 'live';
  pv.el.prepend(pv.main, pv.live);
  pv.mounted = true;
  sizeCanvases(pv);
  renderPV(pv);
}
function unmount(pv) {
  if (!pv.mounted || (sel && sel.pv === pv) || (editing && editing.pv === pv)) return;
  pv.main.width = pv.live.width = 0;
  pv.main.remove(); pv.live.remove();
  if (pv.anim) { pv.anim.width = 0; pv.anim.remove(); }
  pv.main = pv.live = pv.anim = null;
  pv.mounted = false;
}

function renderPV(pv, skip) {
  if (!pv.mounted) return;
  const g = pv.main.getContext('2d');
  g.clearRect(0, 0, PAGE_W, pageH(pv.page));
  const reload = () => renderPV(pv, currentSkip(pv));
  if (pv.page.pdf) getImg(pv.page.pdf, reload);
  drawPaper(g, pv.page, book);
  // moving pictures (animations) live on their own layer, redrawn by the animation loop
  pv.animSkip = skip || null;
  const hasAnim = pv.page.items.some(it => it.type === 'anim');
  for (const it of pv.page.items) if ((!skip || !skip.has(it.id)) && it.type !== 'anim') drawItem(g, it, reload);
  if (hasAnim && !pv.anim) {
    pv.anim = document.createElement('canvas');
    pv.anim.className = 'anim';
    pv.main.after(pv.anim);
    sizeCanvases(pv);
  } else if (!hasAnim && pv.anim) { pv.anim.width = 0; pv.anim.remove(); pv.anim = null; }
  if (pv.anim) { drawAnims(pv, performance.now()); startAnimLoop(); }
}

// ---------------------------------------------------------------- animation loop
let animRunning = false, animLast = 0;
const editorOpen = () => !$('#editor').hidden;
function drawAnims(pv, now) {
  const g = pv.anim.getContext('2d');
  g.clearRect(0, 0, PAGE_W, pageH(pv.page));
  for (const it of pv.page.items) {
    if (it.type !== 'anim' || (pv.animSkip && pv.animSkip.has(it.id))) continue;
    drawAnim(g, it, now);
  }
}
function startAnimLoop() {
  if (animRunning) return;
  animRunning = true;
  const tick = now => {
    const live = views.filter(v => v.mounted && v.anim);
    if (!live.length || !editorOpen()) { animRunning = false; return; }
    if (now - animLast > 33) { animLast = now; live.forEach(v => drawAnims(v, now)); }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function currentSkip(pv) {
  if (editing && editing.pv === pv && editing.item) return new Set([editing.item.id]);
  return null;
}
function clearLive(pv) { if (pv.mounted) pv.live.getContext('2d').clearRect(0, 0, PAGE_W, pageH(pv.page)); }

function currentPV() {
  const sc = $('#scroller');
  const mid = sc.scrollTop + sc.clientHeight / 2;
  let best = views[0], bd = Infinity;
  for (const pv of views) {
    const top = pv.el.offsetTop, bot = top + pv.el.offsetHeight;
    const d = mid < top ? top - mid : mid > bot ? mid - bot : 0;
    if (d < bd) { bd = d; best = pv; }
  }
  return best;
}

function toPage(pv, e) {
  const r = pv.el.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width * PAGE_W, (e.clientY - r.top) / r.height * pageH(pv.page)];
}

function setZoom(z, anchor) {
  const sc = $('#scroller');
  z = Math.max(0.5, Math.min(3, z));
  const ax = anchor ? anchor[0] : sc.clientWidth / 2, ay = anchor ? anchor[1] : sc.clientHeight / 2;
  const fx = (sc.scrollLeft + ax) / sc.scrollWidth, fy = (sc.scrollTop + ay) / sc.scrollHeight;
  zoom = z;
  layoutAll();
  sc.scrollLeft = fx * sc.scrollWidth - ax;
  sc.scrollTop = fy * sc.scrollHeight - ay;
}
$('#btnZoomIn').onclick = () => setZoom(zoom * 1.25);
$('#btnZoomOut').onclick = () => setZoom(zoom / 1.25);
window.addEventListener('resize', () => { if (book) layoutAll(); });

// ---------------------------------------------------------------- history
function commit(pv, items, label) {
  undoStack.push({ pageId: pv.page.id, before: pv.page.items, after: items, label });
  if (undoStack.length > 120) undoStack.shift();
  redoStack = [];
  pv.page.items = items;
  renderPV(pv);
  updateUndoButtons();
  scheduleSave();
}
function applyHistory(from, to, key) {
  const e = from.pop();
  if (!e) return;
  to.push(e);
  const pv = views.find(v => v.page.id === e.pageId);
  clearSelection();
  if (!pv) return;
  pv.page.items = e[key];
  renderPV(pv);
  updateUndoButtons();
  scheduleSave();
}
const undo = () => { finishTextEdit(); cancelTidy(); applyHistory(undoStack, redoStack, 'before'); };
const redo = () => { finishTextEdit(); applyHistory(redoStack, undoStack, 'after'); };
function updateUndoButtons() { $('#btnUndo').disabled = !undoStack.length; $('#btnRedo').disabled = !redoStack.length; }
$('#btnUndo').onclick = undo;
$('#btnRedo').onclick = redo;
document.addEventListener('keydown', e => {
  if (!book || editing || e.target.tagName === 'INPUT') return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
  if ((e.key === 'Delete' || e.key === 'Backspace') && sel) deleteSelection();
});

// ---------------------------------------------------------------- input
const pointers = new Map();
let gesture = null;
let penSeen = false;

$('#pages').addEventListener('pointerdown', onDown);
window.addEventListener('pointermove', onMove, { passive: false });
window.addEventListener('pointerup', onUp);
window.addEventListener('pointercancel', onUp);
// safety net: when every finger has left the screen, forget any touch that missed its "up"
window.addEventListener('touchend', e => {
  if (e.touches.length) return;
  for (const [id, pt] of pointers) if (pt.type === 'touch') pointers.delete(id);
  if (gesture && gesture.kind === 'pinch') onUp({ pointerId: gesture.ids[0] });
}, { passive: true });
$('#scroller').addEventListener('pointerdown', e => {
  // finger on the grey area around pages scrolls
  if (!e.target.closest('.page') && e.pointerType !== 'mouse') { pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType }); startPan(e); }
});

function fingerScrolls() { return S.finger === 'scroll' || (S.finger === 'auto' && penSeen); }

function onDown(e) {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (e.target.closest('.selbox, .selbar, .text-editor')) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
  if (e.pointerType === 'pen') penSeen = true;
  hidePopover();
  if (editing) { finishTextEdit(); if (tool === 'text') return; }

  const touches = [...pointers.entries()].filter(([, p]) => p.type === 'touch');
  if (e.pointerType === 'touch') {
    if (touches.length >= 2) {
      if (gesture && gesture.ptype === 'touch' && gesture.kind !== 'pan') cancelGesture();
      startPinch(touches);
      return;
    }
    if (fingerScrolls() || gesture) { startPan(e); return; }
  } else if (gesture && gesture.kind !== 'pan') return;

  const el = e.target.closest('.page');
  if (!el) return;
  const pv = views[+el.dataset.i];
  if (!pv.mounted) mount(pv);
  e.preventDefault();
  holdTidy();
  const pt = toPage(pv, e);
  const base = { id: e.pointerId, pv, ptype: e.pointerType, start: pt, t0: performance.now() };

  if (tool === 'pen' || tool === 'hl') {
    const conf = S[tool];
    gesture = {
      ...base, kind: 'ink',
      item: { id: uid(), type: 'stroke', tool, color: conf.color, size: conf.size, thin: tool === 'pen' ? conf.thin : 0, ...(tool === 'pen' && conf.kind && !['fine', 'ball', 'brush'].includes(conf.kind) ? { pen: conf.kind } : {}), pts: [], pr: false },
      holdAt: pt, holdTimer: null, shape: null,
    };
    if (tool === 'hl') pv.live.style.mixBlendMode = 'multiply';
    addInkPoint(e);
    if (sel) clearSelection();
  } else if (tool === 'eraser') {
    gesture = { ...base, kind: 'erase', removed: new Set() };
    eraseAt(pt);
  } else if (tool === 'lasso') {
    clearSelection();
    gesture = { ...base, kind: 'lasso', path: [pt] };
  } else if (tool === 'text') {
    gesture = { ...base, kind: 'text' };
  } else if (tool === 'shape') {
    gesture = { ...base, kind: 'shape', b: pt };
    if (sel) clearSelection();
  } else if (tool === 'tape') {
    gesture = { ...base, kind: 'tape', b: pt };
    if (sel) clearSelection();
  }
}

function startPan(e) {
  gesture = { kind: 'pan', id: e.pointerId, ptype: e.pointerType, x: e.clientX, y: e.clientY, sl: $('#scroller').scrollLeft, st: $('#scroller').scrollTop, vy: 0, lt: performance.now() };
}
function startPinch(touches) {
  const [a, b] = touches.slice(-2).map(([, p]) => p);
  const sc = $('#scroller').getBoundingClientRect();
  gesture = {
    kind: 'pinch', ptype: 'touch', ids: touches.slice(-2).map(([id]) => id),
    d0: Math.hypot(a.x - b.x, a.y - b.y), mid0: [(a.x + b.x) / 2 - sc.left, (a.y + b.y) / 2 - sc.top],
    sl: $('#scroller').scrollLeft, st: $('#scroller').scrollTop, scale: 1,
  };
}

function cancelGesture() {
  if (!gesture) return;
  if (gesture.pv) { clearLive(gesture.pv); renderPV(gesture.pv); clearTimeout(gesture.holdTimer); }
  gesture = null;
}

function onMove(e) {
  const p = pointers.get(e.pointerId);
  if (p) { p.x = e.clientX; p.y = e.clientY; }
  if (!gesture) return;
  if (gesture.kind === 'pinch') {
    if (!gesture.ids.includes(e.pointerId)) return;
    const [a, b] = gesture.ids.map(id => pointers.get(id));
    if (!a || !b) return;
    const sc = $('#scroller');
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    const r = sc.getBoundingClientRect();
    const mid = [(a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top];
    gesture.scale = Math.max(0.5 / zoom, Math.min(3 / zoom, d / gesture.d0));
    gesture.mid = mid;
    const pg = $('#pages');
    pg.style.transformOrigin = `${gesture.mid0[0] + gesture.sl - pg.offsetLeft}px ${gesture.mid0[1] + gesture.st - pg.offsetTop}px`;
    pg.style.transform = `translate(${mid[0] - gesture.mid0[0]}px, ${mid[1] - gesture.mid0[1]}px) scale(${gesture.scale})`;
    return;
  }
  if (e.pointerId !== gesture.id) return;
  e.preventDefault();
  if (gesture.kind === 'pan') {
    const sc = $('#scroller');
    const now = performance.now();
    if (gesture.ly !== undefined) gesture.vy = (e.clientY - gesture.ly) / Math.max(1, now - gesture.lt);
    gesture.ly = e.clientY; gesture.lt = now;
    sc.scrollLeft = gesture.sl - (e.clientX - gesture.x);
    sc.scrollTop = gesture.st - (e.clientY - gesture.y);
    return;
  }
  const pv = gesture.pv;
  const pt = toPage(pv, e);
  if (gesture.kind === 'ink') addInkPoint(e);
  else if (gesture.kind === 'erase') {
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ce of (evs.length ? evs : [e])) eraseAt(toPage(pv, ce));
  } else if (gesture.kind === 'lasso') {
    gesture.path.push(pt);
    const g = pv.live.getContext('2d');
    clearLive(pv);
    g.save();
    g.setLineDash([10, 8]); g.lineWidth = 3; g.strokeStyle = '#7c5cf6'; g.fillStyle = 'rgba(124,92,246,.07)';
    g.beginPath(); gesture.path.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
    g.fill(); g.stroke(); g.restore();
  } else if (gesture.kind === 'shape') {
    gesture.b = pt;
    clearLive(pv);
    drawShape(pv.live.getContext('2d'), shapeItem(gesture.start, pt));
  } else if (gesture.kind === 'tape') {
    gesture.b = pt;
    clearLive(pv);
    drawTape(pv.live.getContext('2d'), tapeItem(gesture.start, pt));
  } else if (gesture.kind === 'sel') moveSelection(e);
}

function onUp(e) {
  pointers.delete(e.pointerId);
  if (!gesture) return;
  if (gesture.kind === 'pinch') {
    if (!gesture.ids.includes(e.pointerId)) return;
    const g = gesture; gesture = null;
    const pg = $('#pages');
    pg.style.transform = ''; pg.style.transformOrigin = '';
    if (Math.abs(g.scale - 1) > 0.03) setZoom(zoom * g.scale, g.mid0);
    else if (g.mid) { $('#scroller').scrollLeft = g.sl - (g.mid[0] - g.mid0[0]); $('#scroller').scrollTop = g.st - (g.mid[1] - g.mid0[1]); }
    return;
  }
  if (e.pointerId !== gesture.id) return;
  const g = gesture; gesture = null;
  if (g.kind === 'pan') {
    // a little glide after a flick
    let v = -g.vy * 16;
    const sc = $('#scroller');
    if (performance.now() - g.lt < 60 && Math.abs(v) > 4) {
      const step = () => { sc.scrollTop += v; v *= 0.93; if (Math.abs(v) > 0.5 && !gesture) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    return;
  }
  const pv = g.pv;
  if (g.kind === 'ink') finishInk(g);
  else if (g.kind === 'erase') {
    clearLive(pv);
    if (g.removed.size) commit(pv, pv.page.items.filter(it => !g.removed.has(it.id)), 'erase');
  } else if (g.kind === 'lasso') {
    clearLive(pv);
    finishLasso(pv, g.path);
  } else if (g.kind === 'text') {
    const pt = toPage(pv, e);
    if (Math.hypot(pt[0] - g.start[0], pt[1] - g.start[1]) < 14) {
      const hit = [...pv.page.items].reverse().find(it => it.type === 'text' && hitItem(it, pt[0], pt[1], 6));
      if (hit) editText(pv, hit); else createText(pv, pt);
    }
  } else if (g.kind === 'shape') {
    clearLive(pv);
    let a = g.start, b2 = g.b;
    if (Math.hypot(b2[0] - a[0], b2[1] - a[1]) < 14) { // a tap: drop a ready-made shape
      const line = ['line', 'arrow', 'darrow'].includes(S.shape.kind);
      a = line ? [a[0] - 80, a[1]] : [a[0] - 70, a[1] - 60]; b2 = line ? [a[0] + 160, a[1]] : [a[0] + 140, a[1] + 120];
    }
    const it = shapeItem(a, b2);
    commit(pv, [...pv.page.items, it], 'shape');
  } else if (g.kind === 'tape') {
    clearLive(pv);
    if (Math.hypot(g.b[0] - g.start[0], g.b[1] - g.start[1]) > 20) commit(pv, [...pv.page.items, tapeItem(g.start, g.b)], 'tape');
  } else if (g.kind === 'sel') endSelectionMove(e, g);
  releaseTidy();
}

// ---------------------------------------------------------------- ink
function addInkPoint(e) {
  const g = gesture;
  const evs = (e.getCoalescedEvents && e.type === 'pointermove') ? e.getCoalescedEvents() : [];
  for (const ce of (evs.length ? evs : [e])) {
    const pt = toPage(g.pv, ce);
    const realP = ce.pointerType === 'pen' && ce.pressure > 0 && ce.pressure !== 0.5;
    if (realP) g.item.pr = true;
    const last = g.item.pts[g.item.pts.length - 1];
    if (last && Math.hypot(pt[0] - last[0], pt[1] - last[1]) < 0.6) continue;
    g.item.pts.push([pt[0], pt[1], ce.pointerType === 'pen' ? (ce.pressure || 0.5) : 0.5]);
  }
  if (g.shape) return;
  const last = g.item.pts[g.item.pts.length - 1];
  if (last && Math.hypot(last[0] - g.holdAt[0], last[1] - g.holdAt[1]) > 5) {
    g.holdAt = last;
    clearTimeout(g.holdTimer);
    if (g.item.tool === 'pen') g.holdTimer = setTimeout(() => onHold(g), 550);
  }
  drawLiveInk(g);
}

function drawLiveInk(g) {
  const ctx = g.pv.live.getContext('2d');
  clearLive(g.pv);
  if (g.shape) drawStroke(ctx, { ...g.item, pts: g.shape.pts, shape: true });
  else drawStroke(ctx, g.item);
}

// Hold the pen still at the end of a line or loop: it snaps into a clean shape
function onHold(g) {
  if (gesture !== g || pathLength(g.item.pts) < 40) return;
  const sh = recognizeShape(g.item.pts, { force: true });
  if (sh) { g.shape = sh; drawLiveInk(g); if (navigator.vibrate) navigator.vibrate(12); }
}

function finishInk(g) {
  clearTimeout(g.holdTimer);
  const pv = g.pv;
  const it = g.item;
  pv.live.style.mixBlendMode = '';
  clearLive(pv);
  if (!it.pts.length) return;
  if (g.shape) { it.pts = g.shape.pts; it.shape = g.shape.kind; }
  else if ((S.neat || S.autoShapes) && it.tool === 'pen') {
    // circles, boxes, triangles and long lines snap into perfect shapes
    const big = S.neat && S.neatMode === 'text' ? 200 : 110; // small letters like "o" stay letters
    const sh = recognizeShape(it.pts, { minSize: big });
    if (sh && sh.kind !== 'line') { it.pts = sh.pts; it.shape = sh.kind; }
    else if (sh && sh.kind === 'line' && pathLength(it.pts) > big + 50) { it.pts = sh.pts; it.shape = 'line'; }
    else if (S.neat) it.pts = smooth(it.pts, 0.6);
  } else if (S.neat && it.tool === 'hl') {
    const st = straightenHighlight(it.pts);
    if (st) { it.pts = st; it.shape = 'line'; }
  }
  commit(pv, [...pv.page.items, it], 'ink');
  if (S.neat && it.tool === 'pen' && !it.shape) queueTidy(pv, it.id);
  else if (S.neat && S.neatMode === 'text' && it.tool === 'pen' && it.shape === 'line' && tidyQ && tidyQ.pv === pv) {
    // a short straight stroke can be a letter (l, 1, t): let the text reader see it too
    if (pathLength(it.pts) < 120) { it.shape = undefined; queueTidy(pv, it.id); }
  }
}

// ---------------------------------------------------------------- eraser
function eraseAt(pt) {
  const g = gesture, pv = g.pv;
  const r = S.eraser.size / 2;
  let changed = false;
  for (const it of pv.page.items) {
    if (g.removed.has(it.id)) continue;
    if (!S.eraseAll && (it.type === 'image' || it.type === 'text' || it.type === 'anim')) continue;
    if (hitItem(it, pt[0], pt[1], r)) { g.removed.add(it.id); changed = true; }
  }
  if (changed) renderPV(pv, g.removed);
  const ctx = pv.live.getContext('2d');
  clearLive(pv);
  ctx.save(); ctx.strokeStyle = '#7c5cf6'; ctx.lineWidth = 2; ctx.fillStyle = 'rgba(255,255,255,.6)';
  ctx.beginPath(); ctx.arc(pt[0], pt[1], r, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
}

// ---------------------------------------------------------------- shapes
const FILLS = { none: null, light: 'light', solid: 'solid' };
function fillFor(color, mode) {
  if (mode === 'light') return color + '33';
  if (mode === 'solid') return color;
  return null;
}
function shapeItem(a, b) {
  let [x2, y2] = b;
  const c = S.shape;
  if (['line', 'arrow', 'darrow'].includes(c.kind)) {
    // snap to straight across / up-down when close
    if (Math.abs(y2 - a[1]) < Math.abs(x2 - a[0]) * 0.12) y2 = a[1];
    else if (Math.abs(x2 - a[0]) < Math.abs(y2 - a[1]) * 0.12) x2 = a[0];
  }
  return { id: uid(), type: 'shape', kind: c.kind, x1: a[0], y1: a[1], x2, y2, color: c.color, size: c.size, fill: fillFor(c.color, c.fill) };
}
function shapeIconSvg(kind, color = '#2b2b3a') {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  drawShape(g, { kind, x1: 10, y1: ['line', 'arrow', 'darrow'].includes(kind) ? 32 : 12, x2: 54, y2: ['line', 'arrow', 'darrow'].includes(kind) ? 32 : 52, color, size: 4, fill: null });
  return c.toDataURL();
}

// ---------------------------------------------------------------- tape
function tapeItem(a, b) {
  return { id: uid(), type: 'tape', x1: a[0], y1: a[1], x2: b[0], y2: b[1], color: S.tape.color, pattern: S.tape.pattern, w: 46 };
}

// ---------------------------------------------------------------- neat writing (auto tidy)
let tidyQ = null;
function queueTidy(pv, id) {
  if (tidyQ && tidyQ.pv !== pv) flushTidy();
  if (!tidyQ) tidyQ = { pv, ids: new Set(), timer: null };
  tidyQ.ids.add(id);
  armTidy();
}
function armTidy() { if (!tidyQ) return; clearTimeout(tidyQ.timer); tidyQ.timer = setTimeout(flushTidy, S.neatMode === 'text' ? 1400 : 1100); }
function holdTidy() { if (tidyQ) clearTimeout(tidyQ.timer); }
function releaseTidy() { if (tidyQ) armTidy(); }
function cancelTidy() { if (tidyQ) clearTimeout(tidyQ.timer); tidyQ = null; }
function flushTidy() {
  if (!tidyQ) return;
  const { pv, ids } = tidyQ;
  clearTimeout(tidyQ.timer);
  tidyQ = null;
  if (S.neatMode === 'text') convertToText(pv, ids, false); else runTidy(pv, ids, false);
}

// ---------------------------------------------------------------- handwriting -> typed text
// Uses Google's free handwriting reader (the same one used by its on-screen keyboards).
// Only the pen lines are sent, never the rest of the notes. Needs internet.
const READER = 'https://inputtools.google.com/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8';
async function readHandwriting(strokes, lang) {
  const b = bbox(strokes.flatMap(s => s.pts));
  const ink = strokes.map(s => [s.pts.map(p => Math.round(p[0] - b.x)), s.pts.map(p => Math.round(p[1] - b.y)), []]);
  const body = { options: 'enable_pre_space', requests: [{ writing_guide: { writing_area_width: Math.round(b.w + 20), writing_area_height: Math.round(b.h + 20) }, ink, language: lang }] };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(READER, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal });
    const j = await r.json();
    if (j[0] !== 'SUCCESS') throw new Error('reader said no');
    return (j[1][0][1][0] || '').trim();
  } finally { clearTimeout(timer); }
}

// Offline reader: Tesseract (runs inside the phone, no internet). Loaded the first time it's needed.
let ocr = null;
function loadScript(src) {
  return new Promise((res, rej) => { const el = document.createElement('script'); el.src = src; el.onload = res; el.onerror = rej; document.head.append(el); });
}
async function getOcr(lang) {
  const code = lang === 'ar' ? 'ara' : 'eng';
  if (ocr && ocr.code === code) return ocr.worker;
  if (ocr) { const old = ocr; ocr = null; old.worker.terminate(); }
  if (!window.Tesseract) await loadScript(new URL('../vendor/ocr/tesseract.min.js', import.meta.url).href);
  const base = new URL('../vendor/ocr/', import.meta.url).href;
  const worker = await window.Tesseract.createWorker(code, 1, { workerPath: base + 'worker.min.js', corePath: base, langPath: base + 'lang', gzip: true });
  await worker.setParameters({ tessedit_pageseg_mode: '7', preserve_interword_spaces: '1' });
  ocr = { code, worker };
  return worker;
}
function inkToCanvas(strokes) {
  const b = bbox(strokes.flatMap(s => s.pts));
  const k = 90 / Math.max(20, b.h), pad = 40;
  const c = document.createElement('canvas');
  c.width = Math.round(b.w * k + pad * 2); c.height = Math.round(b.h * k + pad * 2);
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = '#000'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(5, 7 * k * 0.6);
  for (const s of strokes) {
    g.beginPath();
    s.pts.forEach((p, i) => { const x = (p[0] - b.x) * k + pad, y = (p[1] - b.y) * k + pad; i ? g.lineTo(x, y) : g.moveTo(x, y); });
    if (s.pts.length === 1) g.lineTo((s.pts[0][0] - b.x) * k + pad + 0.5, (s.pts[0][1] - b.y) * k + pad);
    g.stroke();
  }
  return c;
}
async function readOffline(strokes, lang) {
  const worker = await getOcr(lang);
  const { data } = await worker.recognize(inkToCanvas(strokes));
  return (data.text || '').replace(/\s+/g, ' ').trim();
}
async function readAny(strokes, lang) {
  if (S.reader !== 'device' && navigator.onLine !== false) {
    try { return await readHandwriting(strokes, lang); } catch (e) { console.warn('online reader failed, using offline one', e); }
  }
  return readOffline(strokes, lang);
}

const measureCtx = document.createElement('canvas').getContext('2d');
function textWidth(item) {
  measureCtx.font = fontFor(item);
  return Math.max(...item.text.split('\n').map(l => measureCtx.measureText(l).width));
}

async function convertToText(pv, ids, announce = true) {
  const strokes = pv.page.items.filter(it => ids.has(it.id) && it.type === 'stroke' && it.tool === 'pen');
  const lines = writingLines(strokes);
  if (!lines.length) { if (announce) toast('Select some handwriting first'); return; }
  const lang = S.lang;
  let results;
  const slow = setTimeout(() => toast('🔤 Reading your writing…'), 700);
  try {
    results = [];
    for (const l of lines) results.push(await readAny(l, lang));
  } catch (e) {
    console.warn(e);
    runTidy(pv, ids, false, 'Could not read that, so I tidied your writing instead');
    return;
  } finally { clearTimeout(slow); }
  let items = pv.page.items;
  const removed = new Set();
  const added = [];
  lines.forEach((line, i) => {
    const text = results[i];
    if (!text) return;
    const pts = line.flatMap(s => s.pts);
    const ys = pts.map(p => p[1]).sort((a, b) => a - b);
    const b = bbox(pts);
    const core = ys[Math.floor(ys.length * 0.9)] - ys[Math.floor(ys.length * 0.1)];
    const font = S.font;
    const size = Math.round(Math.max(22, Math.min(90, Math.max(core * 1.35, b.h * 0.75))) / (FONTS[font].scale || 1));
    const colors = line.map(s => s.color);
    const color = colors.sort((a, c) => colors.filter(x => x === c).length - colors.filter(x => x === a).length)[0];
    const rtl = isRtl(text);
    // carry on an earlier line of typed text if this writing continues it
    const prev = [...items].reverse().find(it => it.type === 'text' && it.conv && !removed.has(it.id)
      && Math.abs(it.y - (b.y + b.h - it.size * 1.05)) < it.size * 0.7
      && (rtl ? Math.abs((it.x + it.w - textWidth(it)) - (b.x + b.w)) < it.size * 2.5 : Math.abs(it.x + textWidth(it) - b.x) < it.size * 2.5));
    if (prev) {
      const joined = { ...prev, text: prev.text + ' ' + text };
      joined.w = Math.max(prev.w, Math.min(PAGE_W - prev.x - 10, textWidth(joined) + 30));
      items = items.map(it => (it.id === prev.id ? joined : it));
    } else {
      const item = { id: uid(), type: 'text', style: 'note', conv: true, font, color, size, text, x: b.x, y: b.y + b.h - size * 1.05, w: 100 };
      item.w = Math.max(80, Math.min(PAGE_W - 10 - b.x, textWidth(item) + 30));
      if (rtl) { item.w = Math.max(item.w, b.w); item.x = Math.max(10, b.x + b.w - item.w); }
      added.push(item);
    }
    line.forEach(s => removed.add(s.id));
  });
  if (!removed.size) { if (announce) toast('Sorry, I could not read that'); return; }
  items = [...items.filter(it => !removed.has(it.id)), ...added];
  if (sel && sel.pv === pv) clearSelection();
  commit(pv, items, 'convert');
  toast('🔤 Turned into text', { label: 'Undo', fn: undo });
}

function runTidy(pv, ids, announce = true, doneMsg = '✨ Tidied your writing') {
  const strokes = pv.page.items.filter(it => ids.has(it.id) && it.type === 'stroke');
  const reference = pv.page.items.filter(it => it.type === 'stroke' && !ids.has(it.id) && it.tidied);
  const strength = S.neatStrength === 'strong' ? 1 : 0.65;
  const out = tidyWriting(strokes, { strength, reference });
  // big strokes in a selection: clean shapes too
  const shapes = new Map();
  if (announce) for (const s of strokes) {
    if (out.has(s.id) || s.shape || s.tool !== 'pen') continue;
    const sh = recognizeShape(s.pts, { minSize: 60 });
    if (sh) shapes.set(s.id, sh);
  }
  if (!out.size && !shapes.size) { if (announce) toast('Nothing to tidy here'); return; }
  const from = new Map(strokes.map(s => [s.id, s.pts]));
  const skip = new Set([...out.keys(), ...shapes.keys()]);
  const t0 = performance.now(), dur = 280;
  const frame = now => {
    const k = Math.min(1, (now - t0) / dur);
    const e = 1 - Math.pow(1 - k, 3);
    if (pv.mounted) {
      if (k === 0 || !frame.started) { renderPV(pv, skip); frame.started = true; }
      const ctx = pv.live.getContext('2d');
      clearLive(pv);
      for (const s of strokes) {
        const to = out.get(s.id);
        if (to) {
          const fr = from.get(s.id);
          drawStroke(ctx, { ...s, pts: fr.map((p, i) => [p[0] + (to[i][0] - p[0]) * e, p[1] + (to[i][1] - p[1]) * e, p[2]]) });
        } else if (shapes.has(s.id)) drawStroke(ctx, { ...s, pts: e < 0.5 ? s.pts : shapes.get(s.id).pts, shape: e >= 0.5 });
      }
    }
    if (k < 1) requestAnimationFrame(frame);
    else {
      clearLive(pv);
      const items = pv.page.items.map(it => {
        if (out.has(it.id)) return { ...it, pts: out.get(it.id), tidied: true };
        if (shapes.has(it.id)) { const sh = shapes.get(it.id); return { ...it, pts: sh.pts, shape: sh.kind }; }
        return it;
      });
      commit(pv, items, 'tidy');
      if (sel && sel.pv === pv) placeSelBox();
      toast(doneMsg, { label: 'Undo', fn: undo });
    }
  };
  requestAnimationFrame(frame);
}

function setNeat(on) {
  S.neat = on; saveSettings();
  const m = $('#magic');
  m.classList.toggle('on', on);
  m.querySelector('.magic-state').textContent = on ? (S.neatMode === 'text' ? 'TEXT' : 'TIDY') : 'OFF';
}
function fontGrid(current) {
  return `<div class="font-grid">${Object.entries(FONTS).map(([k, f]) => `<button class="font-opt ${k === current ? 'on' : ''}" data-font="${k}" style="font:${f.css.replace('{s}', Math.round(22 * (f.scale || 1))).replace(/"/g, "'")}">${f.label.includes('عربي') ? 'مرحبا ' + f.label.split(' ')[0] : f.label}</button>`).join('')}</div>`;
}
function magicPopover() {
  const pop = $('#toolOpts');
  pop.classList.add('magic-pop');
  pop.innerHTML = `<h4>✨ Neat writing</h4><div class="mode-list">
      <button class="mode-opt ${S.neat && S.neatMode === 'text' ? 'on' : ''}" data-m="text">🔤<span>Turn into typed text<small>Write, pause, and it becomes neat text in your font</small></span></button>
      <button class="mode-opt ${S.neat && S.neatMode === 'tidy' ? 'on' : ''}" data-m="tidy">✍️<span>Tidy my handwriting<small>Keeps your writing, makes it straight and even</small></span></button>
      <button class="mode-opt ${!S.neat ? 'on' : ''}" data-m="off">⏸️<span>Off</span></button></div>
    <h4>Font</h4>${fontGrid(S.font)}
    <h4>I write in</h4><div class="seg"><button data-l="en" class="${S.lang === 'en' ? 'on' : ''}">English</button><button data-l="ar" class="${S.lang === 'ar' ? 'on' : ''}">العربية</button></div>
    <h4>Handwriting reader</h4><div class="seg"><button data-r="auto" class="${S.reader !== 'device' ? 'on' : ''}">Best (online when possible)</button><button data-r="device" class="${S.reader === 'device' ? 'on' : ''}">Always on this device</button></div>
    <p style="color:var(--muted);font-size:13px;line-height:1.4">Works without internet too. With internet, Google's reader is used because it reads messy writing better. Neat print reads best offline.</p>`;
  showPopover();
  pop.querySelectorAll('[data-m]').forEach(b => (b.onclick = () => {
    const m = b.dataset.m;
    if (m === 'off') setNeat(false); else { S.neatMode = m; setNeat(true); if (tool !== 'pen') setTool('pen'); }
    magicPopover();
    if (m !== 'off') toast(m === 'text' ? '🔤 Write a few words, then pause.' : '✍️ Write a few words, then pause.');
  }));
  pop.querySelectorAll('[data-font]').forEach(b => (b.onclick = () => { S.font = b.dataset.font; if (S.font === 'cairo' || S.font === 'tajawal') S.lang = 'ar'; saveSettings(); magicPopover(); }));
  pop.querySelectorAll('[data-l]').forEach(b => (b.onclick = () => { S.lang = b.dataset.l; saveSettings(); magicPopover(); }));
  pop.querySelectorAll('[data-r]').forEach(b => (b.onclick = () => { S.reader = b.dataset.r; saveSettings(); magicPopover(); }));
}
$('#magic').onclick = () => { if (!$('#toolOpts').hidden && $('#toolOpts').classList.contains('magic-pop')) hidePopover(); else magicPopover(); };

// ---------------------------------------------------------------- selection
function finishLasso(pv, path) {
  let ids;
  if (pathLength(path) < 14) {
    const [x, y] = path[0];
    const hit = [...pv.page.items].reverse().find(it => hitItem(it, x, y, 8));
    ids = hit ? [hit.id] : [];
  } else {
    ids = pv.page.items.filter(it => {
      if (it.type === 'stroke') {
        const inside = it.pts.filter(p => pointInPoly(p, path)).length;
        return inside > it.pts.length * 0.5;
      }
      const b = itemBounds(it);
      return pointInPoly([b.x + b.w / 2, b.y + b.h / 2], path);
    }).map(it => it.id);
  }
  if (ids.length) select(pv, ids);
}

function pointInPoly(p, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function selItems() { return sel ? sel.pv.page.items.filter(it => sel.ids.has(it.id)) : []; }
function selBounds(items = selItems()) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const it of items) { const b = itemBounds(it); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); }
  return { x: x0 - 6, y: y0 - 6, w: x1 - x0 + 12, h: y1 - y0 + 12 };
}

function select(pv, ids) {
  clearSelection();
  sel = { pv, ids: new Set(ids) };
  const box = document.createElement('div');
  box.className = 'selbox';
  box.innerHTML = '<div class="handle"></div>';
  const items = selItems();
  if (items.length === 1 && items[0].type === 'image') box.insertAdjacentHTML('beforeend', '<div class="rot" title="Turn"></div>');
  const bar = document.createElement('div');
  bar.className = 'selbar';
  const hasInk = items.some(it => it.type === 'stroke' && it.tool === 'pen');
  const canColor = items.some(it => it.type !== 'image' && it.type !== 'chart');
  const chart = items.length === 1 && items[0].type === 'chart' ? items[0] : null;
  const hasText = items.some(it => it.type === 'text');
  bar.innerHTML = `${hasInk ? `<button data-a="totext">🔤 Text</button><button data-a="tidy">✨ Tidy</button>` : ''}
    ${hasText ? `<button data-a="font" style="font-weight:600">Aa</button>` : ''}
    ${chart ? `<button data-a="chart">✏️ Edit chart</button>` : ''}
    ${items.length === 1 && items[0].type === 'table' ? `<button data-a="table">✏️ Edit table</button>` : ''}
    ${canColor ? `<button data-a="color">${icon('palette')}</button>` : ''}
    <button data-a="dup" title="Copy">${icon('copy')}</button>
    <button data-a="front" title="Bring to front">${icon('front')}</button>
    <button data-a="del" title="Delete">${icon('trash')}</button>`;
  pv.el.append(box, bar);
  sel.box = box; sel.bar = bar;
  box.addEventListener('pointerdown', startSelectionMove);
  bar.querySelector('[data-a=dup]').onclick = duplicateSelection;
  bar.querySelector('[data-a=del]').onclick = deleteSelection;
  bar.querySelector('[data-a=front]').onclick = () => {
    const keep = pv.page.items.filter(it => !sel.ids.has(it.id));
    commit(pv, [...keep, ...selItems()], 'front');
  };
  const tt = bar.querySelector('[data-a=totext]');
  if (tt) tt.onclick = () => convertToText(pv, new Set(sel.ids), true);
  const cbtn = bar.querySelector('[data-a=chart]');
  if (cbtn) cbtn.onclick = () => chartEditor(pv, chart);
  const tbtn = bar.querySelector('[data-a=table]');
  if (tbtn) tbtn.onclick = () => tableEditor(pv, items[0]);
  const fb = bar.querySelector('[data-a=font]');
  if (fb) fb.onclick = () => fontPopover();
  const tb = bar.querySelector('[data-a=tidy]');
  if (tb) tb.onclick = () => runTidy(pv, new Set(sel.ids), true);
  const cb = bar.querySelector('[data-a=color]');
  if (cb) cb.onclick = () => recolorPopover(cb);
  placeSelBox();
}

function placeSelBox(b = selBounds()) {
  if (!sel) return;
  const H = pageH(sel.pv.page);
  Object.assign(sel.box.style, { left: b.x / PAGE_W * 100 + '%', top: b.y / H * 100 + '%', width: b.w / PAGE_W * 100 + '%', height: b.h / H * 100 + '%' });
  const scale = sel.pv.el.offsetWidth / PAGE_W;
  const barH = 44;
  const top = b.y * scale - barH - 14 - (sel.box.querySelector('.rot') ? 40 : 0);
  sel.bar.style.top = (top < 4 ? (b.y + b.h) * scale + 22 : top) + 'px';
  const bw = sel.bar.offsetWidth || 220;
  sel.bar.style.left = Math.max(4, Math.min(sel.pv.el.offsetWidth - bw - 4, (b.x + b.w / 2) * scale - bw / 2)) + 'px';
}

function clearSelection() {
  if (!sel) return;
  sel.box.remove(); sel.bar.remove();
  sel = null;
  hidePopover();
}

function startSelectionMove(e) {
  if (gesture) return;
  e.stopPropagation(); e.preventDefault();
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
  const pv = sel.pv;
  const mode = e.target.classList.contains('handle') ? 'scale' : e.target.classList.contains('rot') ? 'rot' : 'move';
  const b = selBounds();
  gesture = { kind: 'sel', id: e.pointerId, pv, mode, start: toPage(pv, e), items: selItems(), b, moved: false, ptype: e.pointerType };
  renderPV(pv, sel.ids);
  drawSelPreview(gesture, x => x);
}

function selTransform(g, pt) {
  const { b } = g;
  if (g.mode === 'move') {
    const dx = pt[0] - g.start[0], dy = pt[1] - g.start[1];
    return { fn: (x, y) => [x + dx, y + dy], s: 1, box: { ...b, x: b.x + dx, y: b.y + dy } };
  }
  if (g.mode === 'scale') {
    const s = Math.max(0.15, ((pt[0] - b.x) + (pt[1] - b.y)) / (b.w + b.h));
    return { fn: (x, y) => [b.x + (x - b.x) * s, b.y + (y - b.y) * s], s, box: { ...b, w: b.w * s, h: b.h * s } };
  }
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  const a = Math.atan2(pt[1] - cy, pt[0] - cx) - Math.atan2(g.start[1] - cy, g.start[0] - cx);
  return { rot: a, s: 1, fn: (x, y) => [x, y], box: b };
}

function drawSelPreview(g, t) {
  const ctx = g.pv.live.getContext('2d');
  clearLive(g.pv);
  for (const it of g.items) {
    let n = t.fn ? transformItem(it, t.fn, t.s) : it;
    if (t.rot) n = { ...n, rot: (n.rot || 0) + t.rot };
    drawItem(ctx, n);
  }
}

function moveSelection(e) {
  const g = gesture;
  const pt = toPage(g.pv, e);
  if (Math.hypot(pt[0] - g.start[0], pt[1] - g.start[1]) > 4) g.moved = true;
  const t = selTransform(g, pt);
  drawSelPreview(g, t);
  placeSelBox(t.box);
}

function endSelectionMove(e, g) {
  const pv = sel.pv;
  clearLive(pv);
  const pt = toPage(pv, e);
  if (!g.moved) {
    renderPV(pv);
    const items = selItems();
    if (items.length === 1 && items[0].type === 'text') { const it = items[0]; clearSelection(); editText(pv, it); }
    return;
  }
  const t = selTransform(g, pt);
  const map = new Map(g.items.map(it => {
    let n = transformItem(it, t.fn, t.s);
    if (t.rot) n = { ...n, rot: (n.rot || 0) + t.rot };
    return [it.id, n];
  }));
  commit(pv, pv.page.items.map(it => map.get(it.id) || it), 'move');
  placeSelBox();
}

function duplicateSelection() {
  const pv = sel.pv;
  const copies = selItems().map(it => ({ ...transformItem(it, (x, y) => [x + 30, y + 30], 1), id: uid() }));
  commit(pv, [...pv.page.items, ...copies], 'dup');
  select(pv, copies.map(c => c.id));
}
function deleteSelection() {
  const pv = sel.pv, ids = sel.ids;
  clearSelection();
  commit(pv, pv.page.items.filter(it => !ids.has(it.id)), 'delete');
}

function fontPopover() {
  const pop = $('#toolOpts');
  _hp();
  const cur = selItems().find(it => it.type === 'text');
  pop.innerHTML = `<h4>Font</h4>${fontGrid(cur && cur.font)}`;
  showPopover();
  pop.querySelectorAll('[data-font]').forEach(b => (b.onclick = () => {
    const f = b.dataset.font, pv = sel.pv;
    const items = pv.page.items.map(it => {
      if (!sel.ids.has(it.id) || it.type !== 'text') return it;
      const n = { ...it, font: f, style: it.style === 'title' || it.style === 'pill' || it.style === 'badge' || it.style === 'list' ? it.style : 'note' };
      if (n.style === 'note') n.w = Math.max(it.w, Math.min(PAGE_W - it.x - 10, textWidth(n) + 30));
      return n;
    });
    commit(pv, items, 'font');
    placeSelBox();
    fontPopover();
  }));
}

function recolorPopover(anchor) {
  const pop = $('#toolOpts');
  _hp();
  pop.innerHTML = `<h4>Change colour</h4>${swatchesHtml([...PEN_COLORS, ...HL_COLORS], null)}`;
  showPopover();
  pop.querySelectorAll('[data-color]').forEach(b => (b.onclick = () => {
    const c = b.dataset.color;
    const pv = sel.pv;
    const items = pv.page.items.map(it => {
      if (!sel.ids.has(it.id) || it.type === 'image' || it.type === 'chart') return it;
      if (it.type === 'shape' && it.fill) return { ...it, color: c, fill: it.fill.length === 9 ? c + '33' : c };
      return { ...it, color: c };
    });
    commit(pv, items, 'color');
    hidePopover();
  }));
}

// ---------------------------------------------------------------- text
function createText(pv, pt) {
  const st = S.text.style;
  const size = S.text.size || TEXT_STYLES[st].size;
  const x = Math.min(pt[0], PAGE_W - 200);
  const item = {
    id: uid(), type: 'text', style: st, color: S.text.color, size, text: '',
    x, y: Math.max(10, pt[1] - size * 0.8), w: st === 'title' ? Math.min(880, PAGE_W - x - 30) : Math.min(st === 'pill' ? 480 : 620, PAGE_W - x - 30),
  };
  if (st === 'note' && S.text.font && S.text.font !== 'neat') item.font = S.text.font;
  if (st === 'badge') item.num = pv.page.items.filter(it => it.type === 'text' && it.style === 'badge').length + 1;
  editText(pv, item, true);
}

function editText(pv, item, isNew = false) {
  finishTextEdit();
  clearSelection();
  const ta = document.createElement('textarea');
  ta.className = 'text-editor';
  ta.value = item.text;
  const scale = pv.el.offsetWidth / PAGE_W;
  const st = TEXT_STYLES[item.style];
  ta.style.font = fontFor(item).replace(/[\d.]+px/, (item.size * scale) + 'px');
  ta.style.lineHeight = st.lh;
  ta.style.color = item.style === 'title' || item.style === 'note' || item.style === 'hand' ? item.color : '#2b2b3a';
  const H = pageH(pv.page);
  const padL = item.style === 'pill' ? 22 : item.style === 'badge' ? item.size * 1.6 : item.style === 'list' ? item.size * 0.9 : 0;
  Object.assign(ta.style, {
    left: item.x / PAGE_W * 100 + '%', top: item.y / H * 100 + '%', width: item.w / PAGE_W * 100 + '%',
    paddingLeft: padL * scale + 'px', paddingTop: (item.style === 'pill' ? 9 : 0) * scale + 'px',
  });
  ta.placeholder = 'Type here…';
  ta.dir = 'auto';
  const grow = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 4 + 'px'; };
  ta.addEventListener('input', grow);
  ta.addEventListener('blur', () => setTimeout(() => { if (editing && editing.ta === ta) finishTextEdit(); }, 120));
  pv.el.append(ta);
  editing = { pv, item, ta, isNew };
  renderPV(pv, new Set([item.id]));
  grow();
  ta.focus();
}

function finishTextEdit() {
  if (!editing) return;
  const { pv, item, ta, isNew } = editing;
  editing = null;
  const text = ta.value.replace(/\s+$/, '');
  ta.remove();
  if (isNew) {
    if (text) commit(pv, [...pv.page.items, { ...item, text }], 'text'); else renderPV(pv);
  } else if (text !== item.text) {
    commit(pv, text ? pv.page.items.map(it => (it.id === item.id ? { ...it, text } : it)) : pv.page.items.filter(it => it.id !== item.id), 'text');
  } else renderPV(pv);
}

// ---------------------------------------------------------------- palette & tool options
function setTool(t) {
  if (t !== tool) { finishTextEdit(); if (t !== 'lasso') clearSelection(); }
  tool = t;
  document.querySelectorAll('#palette [data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === t));
  updateToolDots();
  renderQuickPens();
}
function updateToolDots() {
  for (const [t, c] of [['pen', S.pen.color], ['hl', S.hl.color], ['tape', S.tape.color], ['text', S.text.color], ['shape', S.shape.color]]) {
    const b = document.querySelector(`#palette [data-tool=${t}]`);
    let d = b.querySelector('.dot');
    if (!d) { d = document.createElement('span'); d.className = 'dot'; b.append(d); }
    d.style.background = c;
  }
}
document.querySelectorAll('#palette [data-tool]').forEach(b => (b.onclick = () => {
  const t = b.dataset.tool;
  if (tool === t && $('#toolOpts').hidden) { toolOptions(t); return; }
  hidePopover();
  setTool(t);
}));
document.querySelector('#palette [data-action=stickers]').onclick = stickerSheet;
document.querySelector('#palette [data-action=diagram]').onclick = () => diagramSheet('diagrams');
document.querySelector('#palette [data-action=bio]').onclick = () => bioSheet();
document.querySelector('#palette [data-action=photo]').onclick = () => pickImage(canvas => stickerMaker(canvas));

function renderQuickPens() {
  const el = $('#quickPens');
  el.innerHTML = '';
  S.quick.forEach(q => {
    const b = document.createElement('button');
    b.className = 'qp';
    const on = tool === q.tool && S[q.tool].color === q.color;
    b.classList.toggle('on', on);
    b.title = q.tool === 'hl' ? 'Highlighter' : 'Pen';
    b.innerHTML = q.tool === 'hl'
      ? `<svg viewBox="0 0 40 16"><path d="M4 8h32" stroke="${q.color}" stroke-width="10" stroke-linecap="butt" opacity=".9"/></svg>`
      : `<svg viewBox="0 0 40 16"><path d="M4 11c6-8 10 2 16-3s8-4 16-2" fill="none" stroke="${q.color}" stroke-width="3.2" stroke-linecap="round"/></svg>`;
    b.onclick = () => { S[q.tool] = { ...S[q.tool], color: q.color, size: q.size }; saveSettings(); hidePopover(); setTool(q.tool); };
    el.append(b);
  });
}

function swatchesHtml(colors, current, custom = true) {
  return `<div class="swatches">${colors.map(c => `<button class="sw ${c === current ? 'on' : ''}" data-color="${c}" style="background:${c}"></button>`).join('')}${custom ? `<label class="sw custom" title="Any colour"><input type="color" data-custom value="${current || '#000000'}"></label>` : ''}</div>`;
}
function showPopover() { $('#toolOpts').hidden = false; }
const _hp = () => $('#toolOpts').classList.remove('magic-pop');
function hidePopover() { $('#toolOpts').hidden = true; _hp(); }

const penKind = () => S.pen.kind || (S.pen.thin < 0.2 ? 'fine' : S.pen.thin > 0.5 ? 'brush' : 'ball');
function toolOptions(t) {
  const pop = $('#toolOpts');
  let html = '';
  if (t === 'pen') {
    html = `<h4>Pen colour</h4>${swatchesHtml(PEN_COLORS, S.pen.color)}
      <h4>Thickness</h4><div class="size-preview"><svg width="200" height="30"><path d="M10 20c30-16 50 10 90-4s60-8 90 0" fill="none" stroke="${S.pen.color}" stroke-width="${S.pen.size * 0.9}" stroke-linecap="round"/></svg></div>
      <input type="range" min="1" max="18" step="0.5" value="${S.pen.size}" data-size>
      <h4>Pen type</h4><div class="pen-grid">${PEN_KINDS.map(p => `<button class="pen-opt ${penKind() === p.k ? 'on' : ''}" data-pen="${p.k}"><canvas width="120" height="40"></canvas><span>${p.name}</span></button>`).join('')}</div>`;
  } else if (t === 'hl') {
    html = `<h4>Highlighter colour</h4>${swatchesHtml(HL_COLORS, S.hl.color)}
      <h4>Width</h4><input type="range" min="10" max="60" value="${S.hl.size}" data-size>
      <p style="color:var(--muted);font-size:14px">With ✨ Neat writing on, highlights snap into straight lines.</p>`;
  } else if (t === 'eraser') {
    html = `<h4>Eraser size</h4><input type="range" min="6" max="70" value="${S.eraser.size}" data-esize>
      <label class="toggle"><span>Also erase stickers & text</span><input type="checkbox" data-eall ${S.eraseAll ? 'checked' : ''}></label>`;
  } else if (t === 'tape') {
    html = `<h4>Tape colour</h4>${swatchesHtml(TAPE_COLORS, S.tape.color)}
      <h4>Pattern</h4><div class="row">${TAPE_PATTERNS.map(p => `<button class="chip ${S.tape.pattern === p ? 'on' : ''}" data-pattern="${p}">${p}</button>`).join('')}</div>
      <p style="color:var(--muted);font-size:14px">Drag across the page to stick a strip of tape.</p>`;
  } else if (t === 'text') {
    html = `<h4>Text style</h4><div class="style-list">${Object.entries(TEXT_STYLES).map(([k, v]) => `<button class="style-item ${S.text.style === k ? 'on' : ''}" data-style="${k}" style="font:${v.font.replace('{s}', k === 'title' ? 22 : k === 'hand' ? 24 : 17).replace(/"/g, "'")}">${v.label}</button>`).join('')}</div>
      <h4>Colour</h4>${swatchesHtml(PEN_COLORS, S.text.color)}
      ${S.text.style === 'note' ? `<h4>Font</h4>${fontGrid(S.text.font || 'neat')}` : ''}
      <p style="color:var(--muted);font-size:14px">Tap the page to type. Tap text again to change it.</p>`;
  } else if (t === 'shape') {
    html = `<h4>Shape</h4><div class="shape-grid">${SHAPE_KINDS.map(k => `<button class="shape-opt ${S.shape.kind === k ? 'on' : ''}" data-kind="${k}"><img src="${shapeIconSvg(k)}" alt="${k}"></button>`).join('')}</div>
      <h4>Colour</h4>${swatchesHtml(PEN_COLORS, S.shape.color)}
      <h4>Inside</h4><div class="seg">${[['none', 'Empty'], ['light', 'Light'], ['solid', 'Full']].map(([v, n]) => `<button data-fill="${v}" class="${S.shape.fill === v ? 'on' : ''}">${n}</button>`).join('')}</div>
      <h4>Line thickness</h4><input type="range" min="1" max="14" step="0.5" value="${S.shape.size}" data-size>
      <p style="color:var(--muted);font-size:14px">Drag on the page to draw it, or tap to drop one.</p>`;
  } else if (t === 'lasso') {
    html = `<h4>Select</h4><p style="font-size:15px;line-height:1.45">Draw a loop around writing or stickers to move, resize, recolour, copy or ✨ tidy them. Tap a sticker or text to pick just that one.</p>`;
  }
  pop.innerHTML = html;
  _hp();
  showPopover();
  const conf = S[t];
  pop.querySelectorAll('[data-color]').forEach(b => (b.onclick = () => { conf.color = b.dataset.color; saveSettings(); updateToolDots(); renderQuickPens(); toolOptions(t); }));
  const cu = pop.querySelector('[data-custom]');
  if (cu) cu.onchange = () => { conf.color = cu.value; saveSettings(); updateToolDots(); toolOptions(t); };
  const sz = pop.querySelector('[data-size]');
  if (sz) sz.oninput = () => { conf.size = +sz.value; saveSettings(); const p = pop.querySelector('.size-preview path'); if (p) p.setAttribute('stroke-width', conf.size * 0.9); };
  pop.querySelectorAll('[data-pen]').forEach(b => {
    const k = b.dataset.pen, def = PEN_KINDS.find(p => p.k === k);
    const cv = b.querySelector('canvas'), g = cv.getContext('2d');
    g.scale(2, 2);
    const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([6 + u * 48, 10 + Math.sin(u * 6.3) * 4.5, 0.3 + 0.4 * Math.sin(u * 3.1)]); }
    drawStroke(g, { id: 'prev' + k, tool: 'pen', color: S.pen.color, size: Math.min(4, S.pen.size), thin: def.thin ?? 0.35, pen: def.thin == null ? k : undefined, pts, pr: true });
    b.onclick = () => { S.pen.kind = k; if (def.thin != null) S.pen.thin = def.thin; saveSettings(); toolOptions(t); };
  });
  const es = pop.querySelector('[data-esize]');
  if (es) es.oninput = () => { S.eraser.size = +es.value; saveSettings(); };
  const ea = pop.querySelector('[data-eall]');
  if (ea) ea.onchange = () => { S.eraseAll = ea.checked; saveSettings(); };
  pop.querySelectorAll('[data-kind]').forEach(b => (b.onclick = () => { S.shape.kind = b.dataset.kind; saveSettings(); toolOptions(t); }));
  pop.querySelectorAll('[data-fill]').forEach(b => (b.onclick = () => { S.shape.fill = b.dataset.fill; saveSettings(); toolOptions(t); }));
  pop.querySelectorAll('[data-pattern]').forEach(b => (b.onclick = () => { S.tape.pattern = b.dataset.pattern; saveSettings(); toolOptions(t); }));
  pop.querySelectorAll('[data-font]').forEach(b => (b.onclick = () => { S.text.font = b.dataset.font; saveSettings(); toolOptions(t); }));
  pop.querySelectorAll('[data-style]').forEach(b => (b.onclick = () => { S.text.style = b.dataset.style; S.text.size = null; saveSettings(); toolOptions(t); }));
}

// ---------------------------------------------------------------- inserting pictures & stickers
async function insertImage(src, width = 200) {
  const pv = currentPV();
  if (!pv.mounted) mount(pv);
  const img = await stk.loadImage(src);
  const sc = $('#scroller');
  const r = pv.el.getBoundingClientRect(), sr = sc.getBoundingClientRect();
  const cy = ((sr.top + sr.height / 2) - r.top) / r.height * pageH(pv.page);
  const w = width, h = width * img.height / img.width;
  const x = PAGE_W / 2 - w / 2 + (Math.random() * 60 - 30);
  const y = Math.max(20, Math.min(pageH(pv.page) - h - 20, cy - h / 2));
  const item = { id: uid(), type: 'image', src, x, y, w, h };
  getImg(src);
  commit(pv, [...pv.page.items, item], 'image');
  setTool('lasso');
  select(pv, [item.id]);
}

async function stickerSheet() {
  const mine = await store.listStickers();
  let tab = 'doodles';
  const s = openSheet(`<h2>Stickers</h2><div class="sticker-tabs">
      <button class="chip on" data-tab="doodles">Cute</button><button class="chip" data-tab="hero">🕷️ Hero</button><button class="chip" data-tab="school">School</button><button class="chip" data-tab="emoji">Emoji</button><button class="chip" data-tab="mine">My photo stickers</button></div>
      <div class="sticker-grid" id="stGrid"></div>`, { wide: true });
  const draw = () => {
    s.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    const g = s.querySelector('#stGrid');
    g.innerHTML = '';
    if (tab === 'doodles' || tab === 'hero' || tab === 'school') ({ doodles: stk.DOODLES, hero: stk.HERO, school: stk.SCHOOL })[tab].forEach(d => {
      const b = document.createElement('button'); const src = stk.svgToDataUrl(d.svg);
      b.innerHTML = `<img src="${src}" alt="${d.name}">`; b.title = d.name;
      b.onclick = () => { closeSheet(); insertImage(src, 150); };
      g.append(b);
    });
    if (tab === 'emoji') stk.EMOJI.forEach(e => {
      const b = document.createElement('button'); b.innerHTML = `<span class="emoji-cell">${e}</span>`;
      b.onclick = () => { closeSheet(); insertImage(stk.emojiToDataUrl(e), 110); };
      g.append(b);
    });
    if (tab === 'mine') {
      if (!mine.length) g.innerHTML = '<p class="empty" style="grid-column:1/-1">No photo stickers yet. Use the picture button on the tool bar to turn a photo into a sticker.</p>';
      mine.forEach(st => {
        const b = document.createElement('button');
        b.innerHTML = `<img src="${st.src}"><span class="del" title="Remove">✕</span>`;
        b.onclick = ev => {
          if (ev.target.classList.contains('del')) { store.deleteSticker(st.id); mine.splice(mine.indexOf(st), 1); draw(); return; }
          closeSheet(); insertImage(st.src, 220);
        };
        g.append(b);
      });
    }
  };
  s.querySelectorAll('[data-tab]').forEach(b => (b.onclick = () => { tab = b.dataset.tab; draw(); }));
  draw();
}

function pickImage(cb) {
  const inp = $('#fileImage');
  inp.value = '';
  inp.onchange = async () => {
    const f = inp.files[0];
    if (!f) return;
    try { cb(await stk.fileToImage(f, 1000)); } catch { toast('Sorry, that picture could not be opened'); }
  };
  inp.click();
}

function stickerMaker(photo, startMode = 'auto') {
  let mode = startMode, tol = 38, outline = true, path = null, result = null;
  const s = openSheet(`<h2>Photo to sticker</h2><div class="maker">
    <div class="maker-modes">
      <button class="chip" data-mode="auto">✨ Auto cut-out</button>
      <button class="chip" data-mode="draw">✂️ Draw around it</button>
      <button class="chip" data-mode="whole">🖼️ Whole photo</button>
    </div>
    <div class="maker-stage"><canvas id="mkCanvas"></canvas></div>
    <div id="mkTol"><h3 style="margin:0 0 4px">How much background to remove</h3><input type="range" min="8" max="90" value="${tol}" id="mkTolR"></div>
    <p id="mkHint" style="margin:0;color:var(--muted)"></p>
    <label class="toggle"><span>White sticker border</span><input type="checkbox" id="mkOutline" checked></label>
    </div><div class="sheet-actions"><button class="pill-btn" data-close>Cancel</button><button class="pill-btn primary" id="mkAdd">Add to page</button></div>`, { wide: true });
  const cv = s.querySelector('#mkCanvas');
  const compute = () => {
    let c;
    if (mode === 'auto') c = stk.removeBackground(photo, tol);
    else if (mode === 'draw') c = path && path.length > 5 ? stk.cutWithPath(photo, path) : photo;
    else c = stk.roundCorners(photo, Math.min(photo.width, photo.height) * 0.06);
    result = c;
    show();
  };
  const show = () => {
    const out = outline && (mode !== 'draw' || path) ? stk.addOutline(result, Math.max(6, Math.round(Math.max(result.width, result.height) / 70))) : result;
    const showDraw = mode === 'draw' && !path;
    const src = showDraw ? photo : out;
    cv.width = src.width; cv.height = src.height;
    const g = cv.getContext('2d');
    g.drawImage(src, 0, 0);
    cv._out = out;
    s.querySelector('#mkTol').hidden = mode !== 'auto';
    s.querySelector('#mkHint').textContent = mode === 'auto' ? 'Works best when the thing is on a plain background. Slide to remove more or less.'
      : mode === 'draw' ? (path ? 'Not quite? Draw around it again.' : 'With your finger or pen, draw a loop around the part you want to keep.') : 'Keeps the whole picture with soft round corners.';
    s.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
  };
  s.querySelectorAll('[data-mode]').forEach(b => (b.onclick = () => { mode = b.dataset.mode; path = null; compute(); }));
  s.querySelector('#mkTolR').onchange = e => { tol = +e.target.value; compute(); };
  s.querySelector('#mkOutline').onchange = e => { outline = e.target.checked; show(); };
  // draw-around cutting
  let drawing = null;
  cv.addEventListener('pointerdown', e => {
    if (mode !== 'draw') return;
    e.preventDefault();
    cv.setPointerCapture(e.pointerId);
    path = null; result = photo; show();
    drawing = [];
  });
  cv.addEventListener('pointermove', e => {
    if (!drawing) return;
    const r = cv.getBoundingClientRect();
    const p = [(e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height];
    drawing.push(p);
    const g = cv.getContext('2d');
    g.drawImage(photo, 0, 0);
    g.save(); g.setLineDash([12, 8]); g.lineWidth = Math.max(3, cv.width / 200); g.strokeStyle = '#ff4f9a';
    g.beginPath(); drawing.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); g.restore();
  });
  cv.addEventListener('pointerup', () => { if (!drawing) return; path = drawing.length > 5 ? drawing : null; drawing = null; compute(); });
  s.querySelector('#mkAdd').onclick = async () => {
    if (mode === 'draw' && !path) { toast('Draw a loop around the part you want first'); return; }
    let out = stk.trim(cv._out);
    const max = 700;
    if (Math.max(out.width, out.height) > max) {
      const k = max / Math.max(out.width, out.height);
      const c = document.createElement('canvas'); c.width = Math.round(out.width * k); c.height = Math.round(out.height * k);
      c.getContext('2d').drawImage(out, 0, 0, c.width, c.height); out = c;
    }
    const src = out.toDataURL('image/png');
    if (mode !== 'whole') await store.saveSticker({ id: uid(), src, created: Date.now() });
    closeSheet();
    insertImage(src, mode === 'whole' ? 360 : 240);
  };
  compute();
}

// ---------------------------------------------------------------- diagrams, charts, tables
function viewCenter(pv) {
  const sc = $('#scroller');
  const r = pv.el.getBoundingClientRect(), sr = sc.getBoundingClientRect();
  return [PAGE_W / 2, Math.max(150, Math.min(pageH(pv.page) - 150, ((sr.top + sr.height / 2) - r.top) / r.height * pageH(pv.page)))];
}
function placeItems(pv, items) {
  // items are built around (0,0): move them to the middle of what is on screen
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const it of items) { const b = itemBounds(it); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); }
  const [cx, cy] = viewCenter(pv);
  const dx = cx - (x0 + x1) / 2, dy = Math.max(20 - y0, Math.min(pageH(pv.page) - 20 - y1, cy - (y0 + y1) / 2));
  return items.map(it => transformItem(it, (x, y) => [x + dx, y + dy], 1));
}
function insertItems(items, editFirst) {
  const pv = currentPV();
  if (!pv.mounted) mount(pv);
  const placed = placeItems(pv, items);
  commit(pv, [...pv.page.items, ...placed], 'insert');
  setTool('lasso');
  select(pv, placed.map(i => i.id));
  return { pv, placed };
}

const SH = (kind, x1, y1, x2, y2, color, fill = 'light', size = 3.5) => ({ id: uid(), type: 'shape', kind, x1, y1, x2, y2, color, size, fill: fill === 'light' ? color + '33' : fill === 'solid' ? color : null });
const TX = (text, x, y, w, size = 28, color = '#2b2b3a', extra = {}) => ({ id: uid(), type: 'text', style: 'note', font: S.font === 'cairo' || S.font === 'tajawal' ? S.font : 'neat', text, x, y, w, size, color, align: 'center', ...extra });
const C = CHART_COLORS;
const DIAGRAMS = {
  mindmap: { label: '🧠 Mind map', build: () => {
    const out = [];
    const boxes = [[0, 0], [440, 0], [0, 330], [440, 330]];
    boxes.forEach(([x, y], i) => out.push(SH('line', 300, 200, x + 80, y + 35, '#2b2b3a', null, 3)));
    out.push(SH('ellipse', 190, 140, 410, 260, C[4], 'light', 4), TX('Main idea', 200, 178, 200, 34, '#2b2b3a', { font: 'kalam' }));
    boxes.forEach(([x, y], i) => out.push(SH('rrect', x, y, x + 160, y + 70, C[i], 'solid', 3), TX(`Idea ${i + 1}`, x + 5, y + 16, 150, 28)));
    return out;
  } },
  cycle: { label: '🔄 Cycle', build: () => {
    const out = [], R = 180, r = 70;
    const pts = [0, 1, 2, 3].map(i => [300 + Math.cos(-Math.PI / 2 + i * Math.PI / 2) * R, 260 + Math.sin(-Math.PI / 2 + i * Math.PI / 2) * R]);
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % 4];
      const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
      out.push(SH('arrow', p[0] + Math.cos(a) * (r + 12), p[1] + Math.sin(a) * (r + 12), q[0] - Math.cos(a) * (r + 16), q[1] - Math.sin(a) * (r + 16), '#2b2b3a', null, 3.5));
    });
    pts.forEach((p, i) => out.push(SH('ellipse', p[0] - r, p[1] - r, p[0] + r, p[1] + r, C[i], 'light', 4), TX(`Step ${i + 1}`, p[0] - r + 6, p[1] - 18, 2 * r - 12, 26)));
    return out;
  } },
  flow: { label: '➡️ Flow chart', build: () => {
    const out = [];
    const st = [['rrect', 'Start', C[3]], ['rect', 'Do this', C[1]], ['diamond', 'Yes or no?', C[2]], ['rrect', 'Finish', C[0]]];
    st.forEach(([k, t, c], i) => {
      const y = i * 150, h = k === 'diamond' ? 110 : 80, x = k === 'diamond' ? 40 : 60;
      out.push(SH(k, x, y, 360 - x + 40, y + h, c, 'light', 3.5), TX(t, x + 10, y + h / 2 - 20, 360 - 2 * x + 20, 28));
      if (i < st.length - 1) out.push(SH('arrow', 200, y + h + 6, 200, (i + 1) * 150 - 8, '#2b2b3a', null, 3.5));
    });
    out.push(SH('arrow', 360, 360, 470, 360, '#2b2b3a', null, 3.5), TX('No', 380, 318, 60, 24));
    return out;
  } },
  venn: { label: '⚪ Venn', build: () => [
    SH('ellipse', 0, 0, 340, 300, C[0], 'light', 4), SH('ellipse', 220, 0, 560, 300, C[1], 'light', 4),
    TX('Group A', 30, 130, 170, 30, '#2b2b3a', { font: 'kalam' }), TX('Both', 215, 130, 130, 28), TX('Group B', 360, 130, 170, 30, '#2b2b3a', { font: 'kalam' }),
  ] },
  timeline: { label: '📅 Timeline', build: () => {
    const out = [SH('arrow', 0, 100, 720, 100, '#2b2b3a', null, 4)];
    for (let i = 0; i < 5; i++) {
      const x = 60 + i * 150;
      out.push(SH('ellipse', x - 14, 86, x + 14, 114, C[i], 'solid', 3), TX('Date', x - 60, 30, 120, 24, C[i]), TX('What happened', x - 70, 130, 140, 22));
    }
    return out;
  } },
  compare: { label: '⚖️ Compare', build: () => [
    SH('rrect', 0, 0, 280, 60, C[0], 'solid', 3), TX('Thing 1', 10, 12, 260, 30), SH('rrect', 0, 70, 280, 360, C[0], 'light', 3),
    SH('rrect', 320, 0, 600, 60, C[1], 'solid', 3), TX('Thing 2', 330, 12, 260, 30), SH('rrect', 320, 70, 600, 360, C[1], 'light', 3),
  ] },
};

function diagramSheet(tab = 'diagrams') {
  const s = openSheet(`<h2>Diagrams, charts & tables</h2><div class="sticker-tabs">
    <button class="chip" data-tab="diagrams">🧩 Diagrams</button><button class="chip" data-tab="charts">📊 Charts</button><button class="chip" data-tab="tables">▦ Tables</button><button class="chip" data-tab="shapes">⬟ Shapes</button></div><div id="dgBody"></div>`, { wide: true });
  const body = s.querySelector('#dgBody');
  const draw = () => {
    s.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    if (tab === 'diagrams') {
      body.innerHTML = `<div class="tpl-grid">${Object.entries(DIAGRAMS).map(([k, d]) => `<button class="tpl" data-d="${k}"><canvas width="240" height="170"></canvas><span>${d.label}</span></button>`).join('')}</div><p style="color:var(--muted)">Tap a word in the diagram with the Text tool to change it.</p>`;
      body.querySelectorAll('[data-d]').forEach(b => {
        const items = DIAGRAMS[b.dataset.d].build();
        previewItems(b.querySelector('canvas'), items);
        b.onclick = () => { closeSheet(); insertItems(DIAGRAMS[b.dataset.d].build()); };
      });
    } else if (tab === 'charts') {
      const kinds = [['bar', 'Bar chart'], ['line', 'Line chart'], ['pie', 'Pie chart'], ['donut', 'Donut chart']];
      body.innerHTML = `<div class="tpl-grid">${kinds.map(([k, n]) => `<button class="tpl" data-c="${k}"><canvas width="240" height="170"></canvas><span>${n}</span></button>`).join('')}</div>`;
      body.querySelectorAll('[data-c]').forEach(b => {
        previewItems(b.querySelector('canvas'), [sampleChart(b.dataset.c)]);
        b.onclick = () => { closeSheet(); chartEditor(currentPV(), null, b.dataset.c); };
      });
    } else if (tab === 'tables') {
      body.innerHTML = `<div class="tpl-grid">${[['hand', 'Hand-drawn'], ['regular', 'Regular']].map(([k, n]) => `<button class="tpl" data-t="${k}"><canvas width="240" height="170"></canvas><span>${n} table</span></button>`).join('')}</div>`;
      body.querySelectorAll('[data-t]').forEach(b => {
        previewItems(b.querySelector('canvas'), [newTable(b.dataset.t, 3, 3)]);
        b.onclick = () => { closeSheet(); const { pv, placed } = insertItems([newTable(b.dataset.t, 4, 3)]); tableEditor(pv, placed[0]); };
      });
    } else {
      body.innerHTML = `<div class="shape-grid big">${SHAPE_KINDS.map(k => `<button class="shape-opt" data-k="${k}"><img src="${shapeIconSvg(k)}"></button>`).join('')}</div><p style="color:var(--muted)">Picks the Shapes tool. Drag on the page to draw the shape.</p>`;
      body.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { S.shape.kind = b.dataset.k; saveSettings(); closeSheet(); setTool('shape'); toast('Drag on the page to draw it'); }));
    }
  };
  s.querySelectorAll('[data-tab]').forEach(b => (b.onclick = () => { tab = b.dataset.tab; draw(); }));
  draw();
}

// ---------------------------------------------------------------- biology
const svgUrl = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg width="800" height="800" '));
const bioSrc = (d, look) => d.file ? (look === 'pencil' ? `bio/line/${d.id}.png` : d.file) : svgUrl(look === 'pencil' ? sketchSvg(d.svg) : d.svg);
function bioItems(d, look, labelled) {
  const ar = d.w ? d.w / d.h : 1;
  const long = ar < 0.6 ? 620 : 440;
  const W = ar >= 1 ? long : long * ar, H = ar >= 1 ? long / ar : long;
  const src = bioSrc(d, look);
  getImg(src);
  const img = { id: uid(), type: 'image', src, x: 0, y: 0, w: W, h: H };
  if (d.file && look === 'pencil') img.look = 'line';
  const out = [img];
  if (!labelled) return out;
  const ink = '#2b2b3a', col = S.pen && S.pen.color && S.pen.color !== '#2b2b3a' ? S.pen.color : '#e0457b';
  out.push(TX(d.name, 0, -64, W, 36, col, { font: 'kalam' }));
  for (const side of ['l', 'r']) {
    const labs = d.labels.filter(l => l[2] === side).map(l => ({ px: l[0] * W, py: l[1] * H, text: l[3] })).sort((a, b) => a.py - b.py);
    let last = -Infinity;
    for (const l of labs) {
      const ty = Math.max(l.py, last + 38); last = ty;
      const lx = side === 'l' ? -24 : W + 24;
      out.push(SH('line', lx, ty, l.px, l.py, ink, null, 2));
      out.push(SH('ellipse', l.px - 4, l.py - 4, l.px + 4, l.py + 4, ink, 'solid', 1));
      out.push(TX(l.text, side === 'l' ? lx - 254 : lx + 10, ty - 17, 244, 24, ink, { font: 'kalam', align: side === 'l' ? 'right' : 'left' }));
    }
  }
  return out;
}
function animItem(a) { return { id: uid(), type: 'anim', kind: a.kind, color: a.color, x: 0, y: 0, w: a.w, h: a.h }; }

function bioSheet(tab = 'body') {
  S.bio = S.bio || { look: 'color', labelled: true };
  if (S.bio.look === 'sketch') S.bio.look = 'pencil';
  const s = openSheet(`<h2>Biology</h2><div class="sticker-tabs">
    ${BIO_GROUPS.map(([k, n]) => `<button class="chip" data-tab="${k}">${n}</button>`).join('')}<button class="chip" data-tab="anim">🎬 Moving</button></div>
    <div class="row bio-opts" id="bioOpts"><div class="seg" id="bioLook"><button data-v="color">🎨 Colour</button><button data-v="pencil">✏️ Pencil</button></div>
    <label class="check"><input type="checkbox" id="bioLab"> With labels</label></div>
    <div id="bioBody"></div>`, { wide: true });
  const body = s.querySelector('#bioBody');
  let raf = 0;
  const stop = () => cancelAnimationFrame(raf);
  const draw = () => {
    stop();
    s.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    s.querySelectorAll('#bioLook [data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === S.bio.look));
    s.querySelector('#bioLab').checked = S.bio.labelled;
    s.querySelector('#bioOpts').style.display = tab === 'anim' ? 'none' : '';
    if (tab === 'anim') {
      body.innerHTML = `<div class="tpl-grid">${ANIMS.map(a => `<button class="tpl" data-a="${a.kind}"><canvas width="240" height="170"></canvas><span>${a.name}</span></button>`).join('')}</div>
        <p style="color:var(--muted)">These move on the page. In a PDF export they show as a still picture.</p>`;
      const cvs = [...body.querySelectorAll('[data-a]')].map(b => {
        const a = ANIMS.find(x => x.kind === b.dataset.a);
        b.onclick = () => { stop(); closeSheet(); insertItems([animItem(a)]); };
        return [b.querySelector('canvas'), animItem(a)];
      });
      const loop = now => {
        for (const [cv, it] of cvs) {
          const g = cv.getContext('2d'), k = Math.min((cv.width - 12) / it.w, (cv.height - 12) / it.h);
          g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
          g.setTransform(k, 0, 0, k, (cv.width - it.w * k) / 2, (cv.height - it.h * k) / 2);
          drawAnim(g, it, now);
        }
        if (s.isConnected) raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    } else {
      const list = BIO.filter(d => d.group === tab);
      body.innerHTML = `<div class="bio-grid">${list.map(d => `<button class="bio-tile" data-b="${d.id}"><img alt="" loading="lazy" src="${bioSrc(d, S.bio.look)}"><span>${d.name}</span></button>`).join('')}</div>
        <p style="color:var(--muted)">Labels are normal text: tap one with the Text tool to change it, or move it with the lasso. <a href="#" id="bioCredits">Picture credits</a></p>`;
      body.querySelector('#bioCredits').onclick = e => {
        e.preventDefault();
        const seen = new Map();
        BIO.filter(d => d.credit).forEach(d => seen.set(d.credit, [...(seen.get(d.credit) || []), d.name]));
        openSheet(`<h2>Picture credits</h2><p>Thank you to the artists who share their science drawings for free.</p><ul class="credits">${[...seen].map(([c, n]) => `<li><b>${esc(c)}</b><br><small>${esc(n.join(', '))}</small></li>`).join('')}</ul><p><small>Servier Medical Art: smart.servier.com. CC BY 3.0 and 4.0: creativecommons.org/licenses. Some pictures were cropped or had their printed labels removed.</small></p>`);
      };
      body.querySelectorAll('[data-b]').forEach(b => (b.onclick = () => {
        closeSheet();
        insertItems(bioItems(BIO.find(d => d.id === b.dataset.b), S.bio.look, S.bio.labelled));
      }));
    }
  };
  s.querySelectorAll('[data-tab]').forEach(b => (b.onclick = () => { tab = b.dataset.tab; draw(); }));
  s.querySelectorAll('#bioLook [data-v]').forEach(b => (b.onclick = () => { S.bio.look = b.dataset.v; saveSettings(); draw(); }));
  s.querySelector('#bioLab').onchange = e => { S.bio.labelled = e.target.checked; saveSettings(); };
  draw();
}

function previewItems(canvas, items) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const it of items) { drawItem(document.createElement('canvas').getContext('2d'), it); const b = itemBounds(it); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); }
  const g = canvas.getContext('2d');
  const k = Math.min((canvas.width - 16) / (x1 - x0), (canvas.height - 16) / (y1 - y0));
  g.save();
  g.translate(canvas.width / 2, canvas.height / 2); g.scale(k, k); g.translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
  items.forEach(it => drawItem(g, it));
  g.restore();
}

function sampleChart(kind) {
  return { id: uid(), type: 'chart', kind, title: 'My chart', labels: ['Mon', 'Tue', 'Wed', 'Thu'], values: [3, 5, 2, 6], x: 0, y: 0, w: 520, h: 360 };
}
function newTable(style, rows, cols) {
  const cells = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => (i === 0 ? `Title ${j + 1}` : '')));
  return { id: uid(), type: 'table', style, header: true, color: style === 'hand' ? '#ff6b8b' : '#6c8cff', cells, x: 0, y: 0, w: Math.min(900, cols * 190), h: rows * 64, seed: Math.floor(Math.random() * 1e9) };
}

function chartEditor(pv, chart, kind = 'bar') {
  const c = chart ? structuredClone(chart) : sampleChart(kind);
  const s = openSheet(`<h2>${chart ? 'Edit chart' : 'New chart'}</h2>
    <div class="row" id="ceKinds">${[['bar', '📊 Bar'], ['line', '📈 Line'], ['pie', '🥧 Pie'], ['donut', '🍩 Donut']].map(([k, n]) => `<button class="chip" data-k="${k}">${n}</button>`).join('')}</div>
    <h3>Title</h3><input type="text" id="ceTitle" value="${esc(c.title || '')}">
    <h3>Data</h3><div id="ceRows" class="ce-rows"></div><button class="pill-btn" id="ceAdd" style="margin-top:8px">＋ Add a row</button>
    <canvas id="cePrev" width="520" height="360" class="ce-prev"></canvas>
    <div class="sheet-actions"><button class="pill-btn" data-close>Cancel</button><button class="pill-btn primary" id="ceSave">${chart ? 'Save' : 'Add to page'}</button></div>`, { wide: true });
  const prev = () => { const cv = s.querySelector('#cePrev'); cv.getContext('2d').clearRect(0, 0, 520, 360); drawItem(cv.getContext('2d'), { ...c, x: 0, y: 0, w: 520, h: 360 }); };
  const rows = () => {
    const el = s.querySelector('#ceRows');
    el.innerHTML = c.labels.map((l, i) => `<div class="ce-row"><span class="ce-dot" style="background:${CHART_COLORS[i % CHART_COLORS.length]}"></span><input type="text" data-l="${i}" value="${esc(l)}" placeholder="Name"><input type="text" inputmode="decimal" data-v="${i}" value="${c.values[i]}" placeholder="Number"><button class="icon-btn" data-x="${i}">${icon('x')}</button></div>`).join('');
    el.querySelectorAll('[data-l]').forEach(inp => (inp.oninput = () => { c.labels[+inp.dataset.l] = inp.value; prev(); }));
    el.querySelectorAll('[data-v]').forEach(inp => (inp.oninput = () => { c.values[+inp.dataset.v] = parseFloat(inp.value.replace(',', '.')) || 0; prev(); }));
    el.querySelectorAll('[data-x]').forEach(b => (b.onclick = () => { if (c.labels.length > 1) { c.labels.splice(+b.dataset.x, 1); c.values.splice(+b.dataset.x, 1); rows(); prev(); } }));
  };
  const kinds = () => s.querySelectorAll('#ceKinds [data-k]').forEach(b => b.classList.toggle('on', b.dataset.k === c.kind));
  s.querySelectorAll('#ceKinds [data-k]').forEach(b => (b.onclick = () => { c.kind = b.dataset.k; kinds(); prev(); }));
  s.querySelector('#ceTitle').oninput = e => { c.title = e.target.value; prev(); };
  s.querySelector('#ceAdd').onclick = () => { c.labels.push(''); c.values.push(0); rows(); prev(); };
  s.querySelector('#ceSave').onclick = () => {
    closeSheet();
    if (chart) { commit(pv, pv.page.items.map(it => (it.id === chart.id ? c : it)), 'chart'); select(pv, [c.id]); }
    else insertItems([c]);
  };
  kinds(); rows(); prev();
}

function tableEditor(pv, table) {
  const t = structuredClone(table);
  const s = openSheet(`<h2>Table</h2>
    <div class="row"><div class="seg" id="teStyle"><button data-v="hand">✍️ Hand-drawn</button><button data-v="regular">📏 Regular</button></div>
    <label class="row" style="gap:6px"><input type="checkbox" id="teHead"> Header row</label></div>
    <h3>Colour</h3><div id="teColors"></div>
    <h3>Cells</h3><div id="teGrid" class="te-grid"></div>
    <div class="row" style="margin-top:10px"><button class="pill-btn" data-op="r+">＋ Row</button><button class="pill-btn" data-op="r-">－ Row</button><button class="pill-btn" data-op="c+">＋ Column</button><button class="pill-btn" data-op="c-">－ Column</button></div>
    <div class="sheet-actions"><button class="pill-btn" data-close>Cancel</button><button class="pill-btn primary" id="teSave">Save</button></div>`, { wide: true });
  const grid = () => {
    const el = s.querySelector('#teGrid');
    el.style.gridTemplateColumns = `repeat(${t.cells[0].length}, minmax(80px, 1fr))`;
    el.innerHTML = t.cells.map((row, i) => row.map((v, j) => `<input type="text" dir="auto" data-i="${i}" data-j="${j}" value="${esc(v)}" class="${t.header && i === 0 ? 'head' : ''}">`).join('')).join('');
    el.querySelectorAll('input').forEach(inp => (inp.oninput = () => { t.cells[+inp.dataset.i][+inp.dataset.j] = inp.value; }));
  };
  const opts = () => {
    s.querySelectorAll('#teStyle button').forEach(b => b.classList.toggle('on', b.dataset.v === t.style));
    s.querySelector('#teHead').checked = !!t.header;
    s.querySelector('#teColors').innerHTML = swatchesHtml(CHART_COLORS.concat(PEN_COLORS.slice(0, 4)), t.color, false);
    s.querySelectorAll('#teColors [data-color]').forEach(b => (b.onclick = () => { t.color = b.dataset.color; opts(); }));
  };
  s.querySelectorAll('#teStyle button').forEach(b => (b.onclick = () => { t.style = b.dataset.v; opts(); }));
  s.querySelector('#teHead').onchange = e => { t.header = e.target.checked; grid(); };
  s.querySelectorAll('[data-op]').forEach(b => (b.onclick = () => {
    const rows = t.cells.length, cols = t.cells[0].length, rh = t.h / rows, cw = t.w / cols;
    const op = b.dataset.op;
    if (op === 'r+' && rows < 20) { t.cells.push(Array(cols).fill('')); t.h += rh; }
    if (op === 'r-' && rows > 1) { t.cells.pop(); t.h -= rh; }
    if (op === 'c+' && cols < 8) { t.cells.forEach(r => r.push('')); t.w = Math.min(PAGE_W - t.x - 10, t.w + cw); }
    if (op === 'c-' && cols > 1) { t.cells.forEach(r => r.pop()); t.w -= cw; }
    grid();
  }));
  s.querySelector('#teSave').onclick = () => { closeSheet(); commit(pv, pv.page.items.map(it => (it.id === table.id ? t : it)), 'table'); select(pv, [t.id]); };
  opts(); grid();
}

// ---------------------------------------------------------------- pages
function pagesSheet() {
  const cur = currentPV();
  const s = openSheet(`<h2>Pages</h2><div class="thumbs" id="thumbs"></div><div class="sheet-actions"><button class="pill-btn primary" id="pgAdd">${icon('plus')} Add page</button></div>`, { wide: true });
  const thumbs = s.querySelector('#thumbs');
  book.pages.forEach((page, i) => {
    const d = document.createElement('div');
    d.className = 'thumb' + (views[i] === cur ? ' current' : '');
    const c = document.createElement('canvas');
    c.width = 220; c.height = Math.round(220 * pageH(page) / PAGE_W);
    const g = c.getContext('2d');
    g.scale(220 / PAGE_W, 220 / PAGE_W);
    drawPaper(g, page, book);
    for (const it of page.items) drawItem(g, it);
    d.append(c);
    d.insertAdjacentHTML('beforeend', `<div class="t-actions"><button data-a="up" title="Move up">${icon('up')}</button><button data-a="down" title="Move down">${icon('down')}</button><button data-a="dup" title="Copy page">${icon('copy')}</button><button data-a="del" title="Delete page">${icon('trash')}</button></div>`);
    c.onclick = () => { closeSheet(); views[i].el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    d.querySelector('[data-a=up]').onclick = () => movePage(i, -1);
    d.querySelector('[data-a=down]').onclick = () => movePage(i, 1);
    d.querySelector('[data-a=dup]').onclick = () => { book.pages.splice(i + 1, 0, { ...structuredClone(page), id: uid() }); pagesChanged(); };
    d.querySelector('[data-a=del]').onclick = async () => {
      if (book.pages.length === 1) { toast('A notebook needs at least one page'); return; }
      closeSheet();
      if (await confirmSheet('Delete this page?', `Page ${i + 1} will be removed. This can’t be undone.`, 'Delete')) { book.pages.splice(i, 1); pagesChanged(false); }
    };
    thumbs.append(d);
  });
  s.querySelector('#pgAdd').onclick = () => { closeSheet(); addPage(); };
}
function movePage(i, d) {
  const j = i + d;
  if (j < 0 || j >= book.pages.length) return;
  [book.pages[i], book.pages[j]] = [book.pages[j], book.pages[i]];
  pagesChanged();
}
function pagesChanged(reopen = true) {
  clearSelection(); undoStack = []; redoStack = []; updateUndoButtons();
  buildPages(); scheduleSave();
  if (reopen) pagesSheet();
}
function addPage(after = currentPV()) {
  const idx = after ? after.i + 1 : book.pages.length;
  const page = { id: uid(), items: [] };
  book.pages.splice(idx, 0, page);
  clearSelection();
  buildPages();
  scheduleSave();
  requestAnimationFrame(() => views[idx].el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  toast(`Page ${idx + 1} added`);
}
$('#btnPages').onclick = pagesSheet;

$('#btnAdd').onclick = () => {
  const s = openSheet(`<h2>Add</h2><div class="menu-list">
    <button class="menu-item" data-a="page"><span class="mi-ico">📄</span><span>New page<small>Added after the page you are on</small></span></button>
    <button class="menu-item" data-a="sticker"><span class="mi-ico">✂️</span><span>Photo to sticker<small>Cut out something from a photo</small></span></button>
    <button class="menu-item" data-a="picture"><span class="mi-ico">🖼️</span><span>Picture<small>Add a whole photo</small></span></button>
    <button class="menu-item" data-a="stickers"><span class="mi-ico">⭐</span><span>Stickers</span></button>
    <button class="menu-item" data-a="diagram"><span class="mi-ico">🧩</span><span>Diagram<small>Mind map, cycle, flow chart, Venn, timeline, table</small></span></button>
    <button class="menu-item" data-a="bio"><span class="mi-ico">🫀</span><span>Biology<small>Skeleton, organs, cells, plants, moving blood and more</small></span></button>
    <button class="menu-item" data-a="chart"><span class="mi-ico">📊</span><span>Chart<small>Bar, pie, donut or line chart</small></span></button>
    <button class="menu-item" data-a="pdf"><span class="mi-ico">📕</span><span>PDF pages<small>Add a PDF to this notebook to write on it</small></span></button>
    <button class="menu-item" data-a="paper"><span class="mi-ico">🎨</span><span>Paper & cover<small>Dots, lines, grid, colours</small></span></button></div>`);
  s.querySelector('[data-a=page]').onclick = () => { closeSheet(); addPage(); };
  s.querySelector('[data-a=sticker]').onclick = () => { closeSheet(); pickImage(c => stickerMaker(c)); };
  s.querySelector('[data-a=picture]').onclick = () => { closeSheet(); pickImage(c => stickerMaker(c, 'whole')); };
  s.querySelector('[data-a=stickers]').onclick = () => { closeSheet(); stickerSheet(); };
  s.querySelector('[data-a=diagram]').onclick = () => { closeSheet(); diagramSheet('diagrams'); };
  s.querySelector('[data-a=bio]').onclick = () => { closeSheet(); bioSheet(); };
  s.querySelector('[data-a=chart]').onclick = () => { closeSheet(); chartEditor(currentPV(), null); };
  s.querySelector('[data-a=pdf]').onclick = () => { closeSheet(); pickPdf(file => importPdf(file, book)); };
  s.querySelector('[data-a=paper]').onclick = () => { closeSheet(); bookSettingsSheet(book, () => { layoutAll(); views.forEach(v => renderPV(v)); }); };
};

// ---------------------------------------------------------------- settings
$('#btnSettings').onclick = () => {
  const s = openSheet(`<h2>Settings</h2>
    <div class="toggle"><span>✨ Neat writing<small>When you pause, turns your handwriting into typed text, or tidies it. Choose which with the ✨ button.</small></span><input type="checkbox" id="stNeat" ${S.neat ? 'checked' : ''}></div>
    <div class="toggle"><span>Fix my shapes<small>Circles, squares, triangles and long lines you draw turn into perfect shapes.</small></span><input type="checkbox" id="stShapes" ${S.autoShapes ? 'checked' : ''}></div>
    <div class="toggle"><span>How much tidying</span><div class="seg" id="stStrength"><button data-v="gentle">Gentle</button><button data-v="strong">Strong</button></div></div>
    <div class="toggle"><span>Drawing with fingers<small>“Auto” lets fingers draw until a stylus is used, then fingers scroll instead (so your hand on the screen doesn’t draw).</small></span><div class="seg" id="stFinger"><button data-v="auto">Auto</button><button data-v="draw">Draw</button><button data-v="scroll">Scroll</button></div></div>
    <p style="color:var(--muted);line-height:1.5;font-size:14px">Tip: hold your pen still at the end of a line, circle or box for a moment and it turns into a neat shape.<br>Your notes are saved on this device. Use “Back up” in the share menu now and then to keep a copy.</p>
    <p style="color:var(--muted);font-size:13px">Version ${APP_VERSION}</p>`);
  const segs = () => {
    s.querySelectorAll('#stStrength button').forEach(b => b.classList.toggle('on', b.dataset.v === S.neatStrength));
    s.querySelectorAll('#stFinger button').forEach(b => b.classList.toggle('on', b.dataset.v === S.finger));
  };
  segs();
  s.querySelector('#stNeat').onchange = e => setNeat(e.target.checked);
  s.querySelector('#stShapes').onchange = e => { S.autoShapes = e.target.checked; saveSettings(); };
  s.querySelectorAll('#stStrength button').forEach(b => (b.onclick = () => { S.neatStrength = b.dataset.v; saveSettings(); setNeat(S.neat); segs(); }));
  s.querySelectorAll('#stFinger button').forEach(b => (b.onclick = () => { S.finger = b.dataset.v; if (b.dataset.v !== 'auto') penSeen = false; saveSettings(); segs(); }));
};

// ---------------------------------------------------------------- export
$('#btnExport').onclick = () => {
  const s = openSheet(`<h2>Save or share</h2><div class="menu-list">
    <button class="menu-item" data-a="pdf"><span class="mi-ico">📕</span><span>Whole notebook as PDF<small>Good for printing or sending to a teacher</small></span></button>
    <button class="menu-item" data-a="png"><span class="mi-ico">🖼️</span><span>This page as a picture</span></button>
    <button class="menu-item" data-a="backup"><span class="mi-ico">💾</span><span>Back up this notebook<small>Choose where: Huawei Drive, Files, email…</small></span></button>
    <button class="menu-item" data-a="backupall"><span class="mi-ico">🗂️</span><span>Back up everything<small>All notebooks in one file</small></span></button></div>`);
  s.querySelector('[data-a=pdf]').onclick = () => { closeSheet(); exportPdf(); };
  s.querySelector('[data-a=png]').onclick = () => { closeSheet(); exportPng(); };
  s.querySelector('[data-a=backup]').onclick = () => { closeSheet(); backupBook(book); };
  s.querySelector('[data-a=backupall]').onclick = () => { closeSheet(); backupEverything(); };
};

async function renderPageCanvas(page, width) {
  await preloadImages([page.pdf, ...page.items.filter(i => i.type === 'image').map(i => i.src)].filter(Boolean));
  const c = document.createElement('canvas');
  c.width = width; c.height = Math.round(width * pageH(page) / PAGE_W);
  const g = c.getContext('2d');
  g.scale(width / PAGE_W, width / PAGE_W);
  drawPaper(g, page, book);
  for (const it of page.items) drawItem(g, it);
  return c;
}

async function exportPng() {
  finishTextEdit();
  const pv = currentPV();
  const c = await renderPageCanvas(pv.page, 2000);
  c.toBlob(b => shareOrDownload(b, `${safeName(book.title)} - page ${pv.i + 1}.png`), 'image/png');
}

function progressSheet(title) {
  const s = openSheet(`<h2>${title}</h2><p id="pgText" style="color:var(--muted)">Starting…</p><div class="progress"><div id="pgBar"></div></div>`);
  s.querySelector('.close').hidden = true;
  return (done, total, text) => {
    s.querySelector('#pgBar').style.width = (100 * done / total) + '%';
    s.querySelector('#pgText').textContent = text || `${done} of ${total}`;
  };
}

async function exportPdf() {
  finishTextEdit();
  await saveNow();
  const prog = progressSheet('Making your PDF');
  try {
    const { PDFDocument } = await import('../vendor/pdf-lib.min.mjs');
    const doc = await PDFDocument.create();
    doc.setTitle(book.title);
    for (let i = 0; i < book.pages.length; i++) {
      prog(i, book.pages.length, `Page ${i + 1} of ${book.pages.length}`);
      const c = await renderPageCanvas(book.pages[i], 1600);
      const bytes = await new Promise(r => c.toBlob(b => b.arrayBuffer().then(r), 'image/jpeg', 0.9));
      const jpg = await doc.embedJpg(bytes);
      const W = 595.28, H = W * pageH(book.pages[i]) / PAGE_W;
      doc.addPage([W, H]).drawImage(jpg, { x: 0, y: 0, width: W, height: H });
    }
    const out = await doc.save();
    closeSheet();
    shareOrDownload(new Blob([out], { type: 'application/pdf' }), `${safeName(book.title)}.pdf`);
  } catch (e) {
    console.error(e); closeSheet(); toast('Sorry, the PDF could not be made');
  }
}

function backupBook(b) {
  const blob = new Blob([JSON.stringify({ app: 'petal-notes', version: 1, book: b })], { type: 'application/json' });
  saveAs(blob, `${safeName(b.title)} backup.json`);
}
// Save a file where she chooses: the system "Save as" box if the browser has one,
// otherwise the share menu (Huawei Drive, Files, email…), otherwise Downloads.
async function saveAs(blob, name) {
  if (window.showSaveFilePicker) {
    try {
      const h = await window.showSaveFilePicker({ suggestedName: name, types: [{ description: 'Notes backup', accept: { 'application/json': ['.json'] } }] });
      const w = await h.createWritable(); await w.write(blob); await w.close();
      return true;
    } catch (e) { if (e.name === 'AbortError') return false; }
  }
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
  }
  download(blob, name);
  return true;
}
const dayStamp = () => new Date().toISOString().slice(0, 10);
async function makeFullBackup() {
  const metas = await store.listBooks();
  const books = [];
  for (const m of metas) books.push(await store.getBook(m.id));
  const stickers = await store.listStickers();
  return new Blob([JSON.stringify({ app: 'petal-notes', version: 2, created: Date.now(), books, stickers })], { type: 'application/json' });
}
async function backupEverything() {
  if (book) await saveNow();
  const blob = await makeFullBackup();
  const ok = await saveAs(blob, `Spider-Man Notes backup ${dayStamp()}.json`);
  if (ok) { S.lastBackup = Date.now(); S.snoozeUntil = 0; saveSettings(); toast('💾 Backup saved'); showBackupBanner(); }
  return ok;
}
function restoreBackup() {
  const inp = $('#fileBackup');
  inp.value = '';
  inp.onchange = async () => {
    try {
      const data = JSON.parse(await inp.files[0].text());
      if (data.app !== 'petal-notes' || !(data.book || data.books)) throw new Error('not a backup');
      if (data.book) {
        const b = data.book; b.id = uid();
        await store.saveBook(b);
        toast(`“${b.title}” restored`);
      } else {
        const have = new Map((await store.listBooks()).map(m => [m.id, m]));
        let added = 0, updated = 0;
        for (const b of data.books) {
          const cur = have.get(b.id);
          if (!cur) { await store.saveBook({ ...b }); added++; }
          else if ((b.updated || 0) > cur.updated) { await store.saveBook({ ...b }); updated++; }
        }
        for (const st of data.stickers || []) await store.saveSticker(st);
        toast(`Restored: ${added} new, ${updated} updated notebook${added + updated === 1 ? '' : 's'}`);
      }
      showLibrary();
    } catch { toast('That file is not a notes backup'); }
  };
  inp.click();
}

// ---------------------------------------------------------------- backup schedule
const EVERY = { daily: 864e5, weekly: 7 * 864e5, off: Infinity };
// OneDrive: back up by itself when due
let odBusy = false;
async function backupToOneDrive({ interactive = false } = {}) {
  if (!onedrive.available() || odBusy) return false;
  odBusy = true;
  try {
    await onedrive.init();
    if (!onedrive.account()) { if (interactive) await onedrive.signIn('backup'); return false; }
    if (book) await saveNow();
    const blob = await makeFullBackup();
    const r = await onedrive.upload(blob, `Spider-Man Notes backup ${dayStamp()}.json`);
    if (r === 'signin') { if (interactive) await onedrive.signIn('backup'); else S.odNeedsSignin = true, saveSettings(); return false; }
    S.lastBackup = Date.now(); S.lastCloud = Date.now(); S.snoozeUntil = 0; S.odNeedsSignin = false; saveSettings();
    toast('☁️ Backed up to OneDrive');
    showBackupBanner();
    return true;
  } catch (e) {
    console.warn(e);
    if (interactive) toast('Could not reach OneDrive. Check the internet and try again.');
    return false;
  } finally { odBusy = false; }
}
async function autoBackup() {
  if (!onedrive.available() || S.odAuto === false || !navigator.onLine) return;
  await onedrive.init();
  if (onedrive.account() && await backupDue()) await backupToOneDrive();
}

async function backupDue() {
  const every = EVERY[S.backupEvery || 'weekly'];
  if (every === Infinity || (S.snoozeUntil || 0) > Date.now()) return false;
  const books = await store.listBooks();
  if (!books.length) return false;
  const changed = books.some(m => m.updated > (S.lastBackup || 0));
  return changed && Date.now() - (S.lastBackup || 0) > every;
}
async function showBackupBanner() {
  let el = $('#backupBanner');
  const due = await backupDue();
  if (!due) { if (el) el.remove(); return; }
  if (!el) {
    el = document.createElement('div');
    el.id = 'backupBanner'; el.className = 'backup-banner';
    const od = onedrive.available() && onedrive.account();
    el.innerHTML = `<span>🕸️ Time to back up your notes${S.lastBackup ? '' : ' (never backed up yet)'}</span>${od ? '<button class="pill-btn primary" data-b="od">☁️ Back up to OneDrive</button>' : ''}<button class="pill-btn ${od ? '' : 'primary'}" data-b="now">${od ? 'Save a file' : 'Back up now'}</button><button class="pill-btn" data-b="later">Tomorrow</button>`;
    $('#library .lib-title').after(el);
    const odb = el.querySelector('[data-b=od]');
    if (odb) odb.onclick = () => backupToOneDrive({ interactive: true });
    el.querySelector('[data-b=now]').onclick = () => backupEverything();
    el.querySelector('[data-b=later]').onclick = () => { S.snoozeUntil = Date.now() + 864e5; saveSettings(); el.remove(); };
  }
}
function backupSheet() {
  const last = S.lastBackup ? new Date(S.lastBackup).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'never';
  const s = openSheet(`<h2>Backups</h2>
    <p style="margin-top:0">Last backup: <b>${last}</b></p>
    <div class="menu-list">
      <button class="menu-item" data-a="all"><span class="mi-ico">💾</span><span>Back up everything<small>All notebooks and photo stickers in one file. Choose where: Huawei Drive, Files, email…</small></span></button>
      <button class="menu-item" data-a="restore"><span class="mi-ico">📥</span><span>Restore a backup<small>Brings back notebooks from a backup file</small></span></button>
    </div>
    ${onedrive.available() ? `<h3>☁️ OneDrive</h3><div id="odBox"></div>` : ''}
    <h3>Back up how often</h3>
    <div class="seg" id="bkEvery"><button data-v="daily">Every day</button><button data-v="weekly">Every week</button><button data-v="off">Never</button></div>
    <p style="color:var(--muted);font-size:14px;line-height:1.45">${onedrive.available() ? 'With OneDrive connected, the backup goes up by itself when it is due and the app is open. Otherwise a reminder' : 'When a backup is due, a reminder'} shows on the notebooks screen.</p>`);
  const odBox = s.querySelector('#odBox');
  const drawOd = async () => {
    if (!odBox) return;
    await onedrive.init();
    const acc = onedrive.account();
    const lastC = S.lastCloud ? new Date(S.lastCloud).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'not yet';
    odBox.innerHTML = acc
      ? `<p style="margin:0 0 8px">Connected as <b>${esc(acc)}</b>. Last OneDrive backup: <b>${lastC}</b>${S.odNeedsSignin ? '<br><span style="color:#e8455a">Microsoft wants you to sign in again.</span>' : ''}</p>
         <div class="row"><button class="pill-btn primary" data-od="now">☁️ Back up to OneDrive now</button><button class="pill-btn" data-od="out">Disconnect</button></div>
         <label class="toggle"><span>Back up automatically when due</span><input type="checkbox" data-od="auto" ${S.odAuto !== false ? 'checked' : ''}></label>`
      : `<div class="row"><button class="pill-btn primary" data-od="in">Connect OneDrive</button></div><p style="color:var(--muted);font-size:13px">Saves into OneDrive › Apps. The app can only see its own folder.</p>`;
    const b = k => odBox.querySelector(`[data-od=${k}]`);
    if (b('in')) b('in').onclick = () => onedrive.signIn('backup');
    if (b('now')) b('now').onclick = async () => { closeSheet(); await backupToOneDrive({ interactive: true }); };
    if (b('out')) b('out').onclick = async () => { await onedrive.signOut(); drawOd(); };
    if (b('auto')) b('auto').onchange = e => { S.odAuto = e.target.checked; saveSettings(); };
  };
  drawOd();
  const seg = () => s.querySelectorAll('#bkEvery button').forEach(b => b.classList.toggle('on', b.dataset.v === (S.backupEvery || 'weekly')));
  s.querySelectorAll('#bkEvery button').forEach(b => (b.onclick = () => { S.backupEvery = b.dataset.v; saveSettings(); seg(); showBackupBanner(); }));
  s.querySelector('[data-a=all]').onclick = () => { closeSheet(); backupEverything(); };
  s.querySelector('[data-a=restore]').onclick = () => { closeSheet(); restoreBackup(); };
  seg();
}

// ---------------------------------------------------------------- PDF import
function pickPdf(cb) {
  const inp = $('#filePdf');
  inp.value = '';
  inp.onchange = () => inp.files[0] && cb(inp.files[0]);
  inp.click();
}

async function importPdf(file, intoBook = null) {
  const prog = progressSheet('Opening your PDF');
  try {
    const pdfjs = await import('../vendor/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdf.worker.min.mjs', import.meta.url).href;
    const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    const n = doc.numPages;
    const pages = [];
    for (let i = 1; i <= n; i++) {
      prog(i - 1, n, `Page ${i} of ${n}`);
      const p = await doc.getPage(i);
      const vp1 = p.getViewport({ scale: 1 });
      const vp = p.getViewport({ scale: 1500 / vp1.width });
      const c = document.createElement('canvas');
      c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      await p.render({ canvasContext: g, viewport: vp }).promise;
      pages.push({ id: uid(), items: [], pdf: c.toDataURL('image/jpeg', 0.85), h: PAGE_W * vp1.height / vp1.width });
    }
    closeSheet();
    if (intoBook) {
      const at = currentPV().i + 1;
      intoBook.pages.splice(at, 0, ...pages);
      undoStack = []; redoStack = []; updateUndoButtons();
      buildPages(); await saveNow();
      requestAnimationFrame(() => views[at].el.scrollIntoView({ block: 'start' }));
      toast(`${n} PDF page${n > 1 ? 's' : ''} added`);
    } else {
      const b = newBook(file.name.replace(/\.pdf$/i, ''), { pages, emoji: '📕' });
      await store.saveBook(b);
      openBook(b.id);
    }
  } catch (e) {
    console.error(e); closeSheet(); toast('Sorry, that PDF could not be opened');
  }
}

// ---------------------------------------------------------------- library buttons
$('#btnNewBook').onclick = newBookSheet;
$('#btnImportPdf').onclick = () => pickPdf(f => importPdf(f));
$('#btnLibMenu').onclick = () => {
  const s = openSheet(`<h2>More</h2><div class="menu-list">
    <button class="menu-item" data-a="backups"><span class="mi-ico">💾</span><span>Backups<small>Back up everything, restore, reminders</small></span></button>
    <button class="menu-item" data-a="welcome"><span class="mi-ico">🌸</span><span>Add the welcome notebook again<small>Shows what the tools can do</small></span></button></div>`);
  s.querySelector('[data-a=backups]').onclick = () => { closeSheet(); backupSheet(); };
  s.querySelector('[data-a=welcome]').onclick = async () => { closeSheet(); await store.saveBook(welcomeBook()); showLibrary(); };
};

let installEvt = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); installEvt = e;
  const h = $('#installHint');
  h.innerHTML = '';
  const b = document.createElement('button');
  b.className = 'pill-btn primary'; b.textContent = '📲 Put Spider-Man Notes on the home screen';
  b.onclick = async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; h.innerHTML = ''; };
  h.append(b);
});

// ---------------------------------------------------------------- welcome notebook
function welcomeBook() {
  const T = (style, text, x, y, color, w = 600, extra = {}) => ({ id: uid(), type: 'text', style, text, x, y, color, w, size: TEXT_STYLES[style].size, ...extra });
  const I = (doodle, x, y, w) => {
    const d = stk.DOODLES.find(d => d.name === doodle);
    const [, , vw, vh] = (d.svg.match(/viewBox="([^"]+)"/)[1]).split(' ').map(Number);
    return { id: uid(), type: 'image', src: stk.svgToDataUrl(d.svg), x, y, w, h: w * vh / vw };
  };
  const HL = (x1, x2, y, color) => ({ id: uid(), type: 'stroke', tool: 'hl', color, size: 30, pts: [[x1, y, .5], [(x1 + x2) / 2, y, .5], [x2, y, .5]], shape: 'line' });
  const items = [
    { id: uid(), type: 'tape', x1: 700, y1: 40, x2: 930, y2: 90, color: '#c9b6ff', pattern: 'stripes', w: 46 },
    T('title', 'Welcome Notes', 70, 70, '#e8455a', 800),
    I('Sparkles', 520, 50, 90),
    T('pill', 'Your tools', 70, 190, '#8b5cf6', 300),
    T('badge', 'Pen & highlighters: tap a tool twice for colours and sizes', 70, 260, '#8b5cf6', 820, { num: 1 }),
    T('badge', 'The ✨ button turns your handwriting into neat text', 70, 335, '#8b5cf6', 820, { num: 2 }),
    T('badge', 'Stickers, washi tape and photo cut-outs', 70, 410, '#8b5cf6', 820, { num: 3 }),
    T('badge', 'Open a PDF to highlight and write on it', 70, 485, '#8b5cf6', 820, { num: 4 }),
    HL(108, 290, 357, '#ffe066'),
    T('pill', 'Little tricks', 70, 590, '#f28c38', 320),
    T('list', 'Hold the pen still after drawing a circle, box or line: it turns neat\nUse the lasso to move, resize, recolour or tidy anything\nTwo fingers scroll and zoom\nEverything saves by itself', 70, 660, '#f28c38', 700),
    HL(96, 300, 683, '#ffb3c7'),
    I('Light bulb', 760, 600, 140),
    I('Heart', 820, 800, 90),
    T('hand', 'Have fun making pretty notes!', 120, 980, '#3d7be0', 700),
    I('Flower', 80, 1080, 110),
    I('Rainbow', 760, 1040, 150),
    I('Star', 640, 1150, 80),
    { id: uid(), type: 'tape', x1: 60, y1: 1330, x2: 300, y2: 1300, color: '#ffb3c7', pattern: 'dots', w: 46 },
  ];
  return {
    id: uid(), title: 'Welcome', cover: COVERS[0], emoji: '🕷️', paper: 'dots', paperColor: 'white', created: Date.now(),
    pages: [{ id: uid(), items }, { id: uid(), items: [], pattern: 'lines' }],
  };
}

// ---------------------------------------------------------------- dark / light
function applyTheme() {
  const dark = S.theme === 'dark';
  document.body.classList.toggle('dark', dark);
  document.querySelector('meta[name=theme-color]').content = dark ? '#15142a' : '#c8102e';
  document.querySelectorAll('[data-theme-btn]').forEach(b => { b.innerHTML = icon(dark ? 'sun' : 'moon'); b.title = dark ? 'Light mode' : 'Dark mode'; });
}
document.querySelectorAll('[data-theme-btn]').forEach(b => (b.onclick = () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; saveSettings(); applyTheme(); toast(S.theme === 'dark' ? '🌙 Dark mode' : '☀️ Light mode'); }));

// ---------------------------------------------------------------- start
async function start() {
  if (!S.theme) S.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  applyTheme();
  fillIcons();
  setNeat(S.neat);
  renderQuickPens();
  updateToolDots();
  store.askPersistentStorage();
  await Promise.all(['600 20px Fredoka', '500 20px Fredoka', '400 20px "Patrick Hand"', '600 20px Caveat', ...Object.values(FONTS).map(f => f.css.replace('{s}', 20))].map(f => document.fonts.load(f).catch(() => {})));
  if (!localStorage.getItem('petal-started')) {
    localStorage.setItem('petal-started', '1');
    const list = await store.listBooks();
    if (!list.length) await store.saveBook(welcomeBook());
  }
  const isHuawei = /huawei|honor|hmscore|harmony/i.test(navigator.userAgent);
  $('#installHint').textContent = isHuawei
    ? 'Tip: in the Huawei browser, open the menu (☰) and choose “Add to home screen” so Spider-Man Notes opens like an app and works offline.'
    : 'Tip: open your browser menu and choose “Add to home screen” or “Install app” so Spider-Man Notes opens like an app and works offline.';
  showLibrary();
  // finish a OneDrive sign-in that just came back, then do the backup it was for
  if (onedrive.available()) {
    onedrive.init().then(() => {
      if (onedrive.takeAfter() === 'backup' && onedrive.account()) backupToOneDrive({ interactive: true });
      else autoBackup();
    }).catch(e => console.warn(e));
  }
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then(r => (swReg = r)).catch(() => {});
    checkForUpdate();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkForUpdate(); });
    setInterval(checkForUpdate, 30 * 60 * 1000);
  }
}

// ---------------------------------------------------------------- updates
// The home screen app can stay open in the background for days, so it asks for the latest version number
// whenever it comes back to the front, and offers to update when there is a newer one.
const APP_VERSION = 11;
let swReg = null, lastUpdateCheck = 0, updateOffered = false;
async function checkForUpdate() {
  if (!navigator.onLine || Date.now() - lastUpdateCheck < 60 * 1000) return;
  lastUpdateCheck = Date.now();
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    const { v } = await r.json();
    if (v > APP_VERSION && !updateOffered) {
      updateOffered = true;
      if (swReg) swReg.update().catch(() => {});
      showUpdateBanner(v);
    }
  } catch { /* offline or blocked: try again later */ }
}
function showUpdateBanner() {
  if (document.querySelector('.update-banner')) return;
  const b = document.createElement('div');
  b.className = 'update-banner';
  b.innerHTML = '<span>🕷️ A new version of Spider-Man Notes is ready.</span><button class="pill-btn primary">Update now</button>';
  b.querySelector('button').onclick = async () => {
    b.querySelector('button').textContent = 'Updating…';
    try { finishTextEdit(); flushTidy(); await saveNow(); } catch { /* nothing open */ }
    try { if (swReg) { await swReg.update(); } } catch { /* fine */ }
    location.reload();
  };
  document.body.append(b);
}
start();
