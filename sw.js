// Keeps a copy of the app on the device so it opens without internet.
const CACHE = 'petal-notes-v11';
const FILES = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest',
  'js/app.js', 'js/store.js', 'js/tidy.js', 'js/render.js', 'js/stickers.js', 'js/icons.js', 'js/config.js', 'js/onedrive.js', 'js/bio.js', 'vendor/msal-browser.min.js',
  'vendor/perfect-freehand.mjs', 'vendor/pdf.min.mjs', 'vendor/pdf.worker.min.mjs', 'vendor/pdf-lib.min.mjs',
  'vendor/ocr/tesseract.min.js', 'vendor/ocr/worker.min.js', 'vendor/ocr/tesseract-core-lstm.wasm.js', 'vendor/ocr/tesseract-core-simd-lstm.wasm.js',
  'vendor/ocr/lang/eng.traineddata.gz', 'vendor/ocr/lang/ara.traineddata.gz',
  'fonts/fredoka-500.woff2', 'fonts/fredoka-600.woff2', 'fonts/patrick-hand.woff2', 'fonts/caveat-600.woff2',
  'fonts/indie-flower.woff2', 'fonts/shadows-into-light.woff2', 'fonts/kalam.woff2', 'fonts/comic-neue-700.woff2', 'fonts/nunito.woff2', 'fonts/gaegu.woff2', 'fonts/pacifico.woff2',
  'fonts/cairo-latin.woff2', 'fonts/cairo-arabic.woff2', 'fonts/tajawal-latin.woff2', 'fonts/tajawal-arabic.woff2',
  'bio/airways.svg', 'bio/animalcell.svg', 'bio/bacterium.svg', 'bio/bladder.svg', 'bio/brain.svg', 'bio/cycad.svg', 'bio/digestive.svg', 'bio/dna.svg', 'bio/ear.svg', 'bio/er.svg', 'bio/eye.svg', 'bio/flowersection.svg', 'bio/ginkgo.svg', 'bio/golgi.svg', 'bio/heart.svg', 'bio/heartin.svg', 'bio/intestine.svg', 'bio/kidney.svg', 'bio/leaf.svg', 'bio/leafsection.svg', 'bio/liver.svg', 'bio/lungs.svg', 'bio/maize.svg', 'bio/mito.svg', 'bio/moss.svg', 'bio/musclefibre.svg', 'bio/muscles.svg', 'bio/neuron.svg', 'bio/nicotiana.svg', 'bio/pancreas.svg', 'bio/phage.svg', 'bio/plant.svg', 'bio/plantcell.svg', 'bio/prokaryote.svg', 'bio/rbc.svg', 'bio/rootsection.svg', 'bio/skeleton.svg', 'bio/skin.svg', 'bio/skull.svg', 'bio/stomach.svg', 'bio/virus.svg', 'bio/wbc.svg', 'bio/yamflower.svg', 'bio/line/airways.png', 'bio/line/animalcell.png', 'bio/line/bacterium.png', 'bio/line/bladder.png', 'bio/line/brain.png', 'bio/line/cycad.png', 'bio/line/digestive.png', 'bio/line/dna.png', 'bio/line/ear.png', 'bio/line/er.png', 'bio/line/eye.png', 'bio/line/flowersection.png', 'bio/line/ginkgo.png', 'bio/line/golgi.png', 'bio/line/heart.png', 'bio/line/heartin.png', 'bio/line/intestine.png', 'bio/line/kidney.png', 'bio/line/leaf.png', 'bio/line/leafsection.png', 'bio/line/liver.png', 'bio/line/lungs.png', 'bio/line/maize.png', 'bio/line/mito.png', 'bio/line/moss.png', 'bio/line/musclefibre.png', 'bio/line/muscles.png', 'bio/line/neuron.png', 'bio/line/nicotiana.png', 'bio/line/pancreas.png', 'bio/line/phage.png', 'bio/line/plant.png', 'bio/line/plantcell.png', 'bio/line/prokaryote.png', 'bio/line/rbc.png', 'bio/line/rootsection.png', 'bio/line/skeleton.png', 'bio/line/skin.png', 'bio/line/skull.png', 'bio/line/stomach.png', 'bio/line/virus.png', 'bio/line/wbc.png', 'bio/line/yamflower.png',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first (so updates arrive), falling back to the saved copy when offline.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('version.json')) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(res => {
      const copy = res.clone();
      if (res.ok) caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
