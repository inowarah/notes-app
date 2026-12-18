// Saves notebooks and stickers inside the browser (IndexedDB), so it works offline.
const DB_NAME = 'petal-notes';
const DB_VERSION = 1;
let dbPromise = null;

function open() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('books')) db.createObjectStore('books', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('stickers')) db.createObjectStore('stickers', { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function tx(store, mode, fn) {
  return open().then(db => new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const s = t.objectStore(store);
    const out = fn(s);
    t.oncomplete = () => resolve(out && 'result' in out ? out.result : out);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  }));
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export function metaOf(book) {
  return {
    id: book.id, title: book.title, cover: book.cover, emoji: book.emoji,
    paper: book.paper, updated: book.updated || Date.now(), pageCount: book.pages.length,
  };
}

export const listBooks = () => tx('meta', 'readonly', s => s.getAll())
  .then(list => list.sort((a, b) => b.updated - a.updated));
export const getBook = id => tx('books', 'readonly', s => s.get(id));
export async function saveBook(book) {
  book.updated = Date.now();
  await tx('books', 'readwrite', s => s.put(book));
  await tx('meta', 'readwrite', s => s.put(metaOf(book)));
}
export async function deleteBook(id) {
  await tx('books', 'readwrite', s => s.delete(id));
  await tx('meta', 'readwrite', s => s.delete(id));
}
export const listStickers = () => tx('stickers', 'readonly', s => s.getAll())
  .then(list => list.sort((a, b) => b.created - a.created));
export const saveSticker = st => tx('stickers', 'readwrite', s => s.put(st));
export const deleteSticker = id => tx('stickers', 'readwrite', s => s.delete(id));

export function askPersistentStorage() {
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
