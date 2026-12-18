// Biology pictures for the Biology sheet.
// Realistic drawings are files in /bio (credits in bio/CREDITS.md). The plant cartoons further down are drawn for this app
// in a 200×200 box. Labels: [x, y, side ('l' or 'r'), text] with x and y as fractions of the picture (0..1).

import { getImg } from './render.js';

const S = 'stroke="#2b2b3a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const T = 'stroke="#2b2b3a" stroke-width="1.6" stroke-linecap="round" fill="none"';
const grad = (id, a, b) => `<radialGradient id="${id}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
const wrap = (defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs>${defs}<filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter></defs><g class="art">${body}</g></svg>`;

// Biology pictures. Realistic drawings are files in /bio (see bio/CREDITS.md); the plant cartoons below are drawn for this app.
// Labels: [x, y, side, text] with x and y as fractions of the picture (0..1).
export const BIO = [
  { id: 'skeleton', name: 'Skeleton', group: 'body', file: 'bio/skeleton.svg', w: 453, h: 1000, credit: 'Mariana Ruiz Villarreal / Mikael Häggström (public domain)', labels: [[0.44, 0.06, 'l', 'Skull'], [0.62, 0.205, 'r', 'Collarbone (clavicle)'], [0.44, 0.27, 'r', 'Breastbone (sternum)'], [0.3, 0.3, 'l', 'Ribs'], [0.13, 0.27, 'l', 'Humerus'], [0.44, 0.4, 'r', 'Spine (vertebrae)'], [0.3, 0.46, 'l', 'Pelvis'], [0.83, 0.48, 'r', 'Radius & ulna'], [0.86, 0.58, 'r', 'Hand bones'], [0.33, 0.62, 'l', 'Femur'], [0.36, 0.74, 'l', 'Kneecap (patella)'], [0.3, 0.84, 'l', 'Fibula'], [0.51, 0.83, 'r', 'Tibia'], [0.55, 0.97, 'r', 'Foot bones']] },
  { id: 'skull', name: 'Skull', group: 'body', file: 'bio/skull.svg', w: 994, h: 1000, credit: 'Wikimedia Commons, Human skull side simplified (public domain)', labels: [[0.2, 0.3, 'l', 'Frontal bone'], [0.18, 0.47, 'l', 'Eye socket'], [0.31, 0.43, 'l', 'Sphenoid bone'], [0.2, 0.6, 'l', 'Cheekbone (zygomatic)'], [0.1, 0.68, 'l', 'Upper jaw (maxilla)'], [0.18, 0.8, 'l', 'Teeth'], [0.32, 0.88, 'l', 'Lower jaw (mandible)'], [0.65, 0.2, 'r', 'Parietal bone'], [0.5, 0.47, 'r', 'Temporal bone'], [0.9, 0.55, 'r', 'Occipital bone']] },
  { id: 'heart', name: 'Heart', group: 'body', file: 'bio/heart.svg', w: 726, h: 1000, credit: 'Servier Medical Art (CC BY 3.0)', labels: [[0.22, 0.15, 'l', 'Superior vena cava'], [0.18, 0.55, 'l', 'Right atrium'], [0.45, 0.72, 'l', 'Right ventricle'], [0.15, 0.88, 'l', 'Inferior vena cava'], [0.55, 0.12, 'r', 'Aorta'], [0.75, 0.27, 'r', 'Pulmonary artery'], [0.85, 0.42, 'r', 'Left atrium'], [0.7, 0.6, 'r', 'Coronary arteries'], [0.85, 0.75, 'r', 'Left ventricle']] },
  { id: 'heartin', name: 'Inside the heart', group: 'body', file: 'bio/heartin.svg', w: 789, h: 1000, credit: 'Servier Medical Art (CC BY 3.0)', labels: [[0.2, 0.17, 'l', 'Superior vena cava'], [0.2, 0.55, 'l', 'Right atrium'], [0.35, 0.8, 'l', 'Right ventricle'], [0.2, 0.92, 'l', 'Inferior vena cava'], [0.45, 0.08, 'r', 'Aorta'], [0.62, 0.3, 'r', 'Pulmonary artery'], [0.72, 0.45, 'r', 'Left atrium'], [0.5, 0.7, 'r', 'Septum'], [0.72, 0.78, 'r', 'Left ventricle']] },
  { id: 'lungs', name: 'Lungs', group: 'body', file: 'bio/lungs.svg', w: 882, h: 1000, credit: 'Servier Medical Art (CC BY 3.0)', labels: [[0.48, 0.07, 'l', 'Larynx'], [0.48, 0.3, 'l', 'Trachea (windpipe)'], [0.2, 0.6, 'l', 'Right lung'], [0.8, 0.6, 'r', 'Left lung'], [0.95, 0.65, 'r', 'Ribs'], [0.6, 0.94, 'r', 'Diaphragm']] },
  { id: 'airways', name: 'Windpipe & bronchi', group: 'body', file: 'bio/airways.svg', w: 885, h: 1000, credit: 'Servier Medical Art (CC BY 3.0)', labels: [] },
  { id: 'brain', name: 'Brain', group: 'body', file: 'bio/brain.svg', w: 982, h: 1000, credit: 'Servier Medical Art (CC BY 3.0)', labels: [[0.35, 0.15, 'l', 'Parietal lobe'], [0.06, 0.4, 'l', 'Occipital lobe'], [0.22, 0.72, 'l', 'Cerebellum'], [0.8, 0.3, 'r', 'Frontal lobe'], [0.7, 0.6, 'r', 'Temporal lobe'], [0.47, 0.88, 'r', 'Brain stem']] },
  { id: 'eye', name: 'Eye', group: 'body', file: 'bio/eye.svg', w: 1000, h: 877, credit: 'Servier Medical Art (CC BY 3.0)', labels: [[0.13, 0.35, 'l', 'Iris'], [0.06, 0.42, 'l', 'Cornea'], [0.1, 0.5, 'l', 'Pupil'], [0.19, 0.56, 'l', 'Lens'], [0.55, 0.06, 'r', 'Sclera'], [0.7, 0.15, 'r', 'Retina'], [0.65, 0.3, 'r', 'Blood vessels'], [0.92, 0.55, 'r', 'Optic nerve'], [0.45, 0.65, 'r', 'Vitreous humour']] },
  { id: 'ear', name: 'Ear', group: 'body', file: 'bio/ear.svg', w: 1000, h: 834, credit: 'Servier Medical Art (CC BY 3.0)', labels: [] },
  { id: 'kidney', name: 'Kidney', group: 'body', file: 'bio/kidney.svg', w: 574, h: 1000, credit: 'Servier Medical Art (CC BY 3.0)', labels: [[0.3, 0.5, 'l', 'Kidney'], [0.75, 0.45, 'r', 'Renal hilum'], [0.85, 0.8, 'r', 'Ureter']] },
  { id: 'stomach', name: 'Stomach', group: 'body', file: 'bio/stomach.svg', w: 976, h: 1000, credit: 'Servier Medical Art (CC BY 3.0)', labels: [] },
  { id: 'liver', name: 'Liver', group: 'body', file: 'bio/liver.svg', w: 1000, h: 843, credit: 'Servier Medical Art (CC BY 3.0)', labels: [] },
  { id: 'pancreas', name: 'Pancreas', group: 'body', file: 'bio/pancreas.svg', w: 1000, h: 443, credit: 'Servier Medical Art (CC BY 3.0)', labels: [] },
  { id: 'intestine', name: 'Small intestine', group: 'body', file: 'bio/intestine.svg', w: 989, h: 1000, credit: 'Servier Medical Art (CC BY 3.0)', labels: [] },
  { id: 'digestive', name: 'Digestive system', group: 'body', file: 'bio/digestive.svg', w: 297, h: 1000, credit: 'Servier Medical Art (CC BY 3.0)', labels: [[0.3, 0.17, 'l', 'Mouth'], [0.25, 0.57, 'l', 'Liver'], [0.22, 0.61, 'l', 'Gallbladder'], [0.13, 0.75, 'l', 'Large intestine'], [0.2, 0.87, 'l', 'Appendix'], [0.52, 0.33, 'r', 'Oesophagus'], [0.65, 0.6, 'r', 'Stomach'], [0.55, 0.67, 'r', 'Pancreas'], [0.55, 0.78, 'r', 'Small intestine'], [0.5, 0.95, 'r', 'Rectum']] },
  { id: 'bladder', name: 'Bladder', group: 'body', file: 'bio/bladder.svg', w: 630, h: 1000, credit: 'Servier Medical Art (CC BY 3.0)', labels: [] },
  { id: 'skin', name: 'Skin', group: 'body', file: 'bio/skin.svg', w: 1000, h: 965, credit: 'Servier Medical Art (CC BY 3.0)', labels: [] },
  { id: 'muscles', name: 'Muscles', group: 'body', file: 'bio/muscles.svg', w: 404, h: 1000, credit: 'Servier Medical Art (CC BY 3.0)', labels: [] },
  { id: 'animalcell', name: 'Animal cell', group: 'cells', file: 'bio/animalcell.svg', w: 1000, h: 949, credit: 'Servier Medical Art (CC BY 3.0)', labels: [[0.03, 0.5, 'l', 'Cell membrane'], [0.3, 0.26, 'l', 'Golgi body'], [0.34, 0.42, 'l', 'Nucleus'], [0.38, 0.6, 'l', 'Rough ER'], [0.57, 0.24, 'r', 'Lysosome'], [0.7, 0.43, 'r', 'Mitochondrion'], [0.55, 0.49, 'r', 'Centrioles'], [0.8, 0.66, 'r', 'Vacuole'], [0.62, 0.72, 'r', 'Ribosomes'], [0.5, 0.85, 'r', 'Cytoplasm']] },
  { id: 'plantcell', name: 'Plant cell', group: 'cells', file: 'bio/plantcell.svg', w: 1000, h: 723, credit: 'Made for this app, using Servier Medical Art (CC BY 3.0) parts', labels: [[0.02, 0.4, 'l', 'Cell wall'], [0.06, 0.28, 'l', 'Cell membrane'], [0.12, 0.2, 'l', 'Chloroplast'], [0.25, 0.42, 'l', 'Nucleus'], [0.17, 0.7, 'l', 'Rough ER'], [0.55, 0.45, 'r', 'Vacuole'], [0.88, 0.4, 'r', 'Mitochondrion'], [0.86, 0.69, 'r', 'Golgi body'], [0.7, 0.8, 'r', 'Cytoplasm']] },
  { id: 'mito', name: 'Mitochondrion', group: 'cells', file: 'bio/mito.svg', w: 1000, h: 507, credit: 'Servier Medical Art (CC BY 3.0)', labels: [[0.3, 0.4, 'l', 'Cristae (folds)'], [0.5, 0.03, 'r', 'Outer membrane'], [0.55, 0.8, 'r', 'Matrix']] },
  { id: 'golgi', name: 'Golgi body', group: 'cells', file: 'bio/golgi.svg', w: 1000, h: 466, credit: 'Servier Medical Art (CC BY 3.0)', labels: [] },
  { id: 'er', name: 'Endoplasmic reticulum', group: 'cells', file: 'bio/er.svg', w: 1000, h: 404, credit: 'Servier Medical Art (CC BY 3.0)', labels: [] },
  { id: 'rbc', name: 'Red blood cell', group: 'cells', file: 'bio/rbc.svg', w: 1000, h: 971, credit: 'Servier Medical Art (CC BY 3.0)', labels: [] },
  { id: 'wbc', name: 'White blood cell', group: 'cells', file: 'bio/wbc.svg', w: 960, h: 1000, credit: 'Servier Medical Art (CC BY 3.0)', labels: [] },
  { id: 'neuron', name: 'Neuron', group: 'cells', file: 'bio/neuron.svg', w: 495, h: 1000, credit: 'DBCLS (CC BY 4.0)', labels: [[0.3, 0.18, 'l', 'Dendrites'], [0.58, 0.45, 'l', 'Myelin sheath'], [0.4, 0.88, 'l', 'Axon terminals'], [0.57, 0.24, 'r', 'Cell body'], [0.61, 0.19, 'r', 'Nucleus'], [0.6, 0.55, 'r', 'Axon'], [0.6, 0.95, 'r', 'Muscle']] },
  { id: 'musclefibre', name: 'Muscle fibre', group: 'cells', file: 'bio/musclefibre.svg', w: 1000, h: 486, credit: 'Servier Medical Art (CC BY 3.0)', labels: [] },
  { id: 'bacterium', name: 'Bacterium', group: 'cells', file: 'bio/bacterium.svg', w: 895, h: 1000, credit: 'Servier Medical Art (CC BY 3.0)', labels: [[0.3, 0.25, 'l', 'Pili'], [0.18, 0.45, 'l', 'Capsule'], [0.47, 0.47, 'l', 'Ribosomes'], [0.2, 0.7, 'l', 'Flagellum'], [0.75, 0.2, 'r', 'Cell wall'], [0.72, 0.32, 'r', 'Cell membrane'], [0.55, 0.37, 'r', 'DNA']] },
  { id: 'prokaryote', name: 'Bacterium (inside)', group: 'cells', file: 'bio/prokaryote.svg', w: 1000, h: 653, credit: 'Mariana Ruiz Villarreal (public domain)', labels: [] },
  { id: 'virus', name: 'Virus', group: 'cells', file: 'bio/virus.svg', w: 938, h: 1000, credit: 'Servier Medical Art (CC BY 3.0)', labels: [] },
  { id: 'phage', name: 'Bacteriophage', group: 'cells', file: 'bio/phage.svg', w: 585, h: 1000, credit: 'Servier Medical Art (CC BY 3.0)', labels: [] },
  { id: 'dna', name: 'DNA', group: 'cells', file: 'bio/dna.svg', w: 385, h: 1000, credit: 'James Lloyd (CC0)', labels: [] },
  // ---------------- plants
  { id: 'flowersection', name: 'Flower (inside)', group: 'plants', file: 'bio/flowersection.svg', w: 976, h: 1000, credit: 'Made for this app', labels: [[0.11, 0.29, 'l', 'Petal'], [0.287, 0.143, 'l', 'Anther'], [0.331, 0.342, 'l', 'Filament'], [0.278, 0.584, 'l', 'Sepal'], [0.419, 0.661, 'l', 'Receptacle'], [0.499, 0.877, 'r', 'Stem'], [0.499, 0.083, 'r', 'Stigma'], [0.499, 0.273, 'r', 'Style'], [0.531, 0.532, 'r', 'Ovule'], [0.561, 0.601, 'r', 'Ovary']] },
  { id: 'leaf', name: 'Leaf', group: 'plants', file: 'bio/leaf.svg', w: 478, h: 1000, credit: 'Made for this app', labels: [[0.503, 0.398, 'l', 'Midrib'], [0.193, 0.474, 'l', 'Veins'], [0.399, 0.882, 'l', 'Petiole (leaf stalk)'], [0.446, 0.027, 'r', 'Tip'], [0.826, 0.352, 'r', 'Leaf blade'], [0.959, 0.262, 'r', 'Toothed edge']] },
  { id: 'leafsection', name: 'Leaf (inside)', group: 'plants', file: 'bio/leafsection.svg', w: 1000, h: 585, credit: 'Made for this app', labels: [[0.086, 0.102, 'l', 'Cuticle'], [0.055, 0.147, 'l', 'Upper epidermis'], [0.076, 0.302, 'l', 'Palisade layer'], [0.097, 0.571, 'l', 'Spongy layer'], [0.496, 0.508, 'r', 'Xylem (water)'], [0.496, 0.61, 'r', 'Phloem (food)'], [0.917, 0.284, 'r', 'Chloroplasts'], [0.885, 0.779, 'r', 'Lower epidermis'], [0.717, 0.786, 'r', 'Guard cell'], [0.696, 0.795, 'r', 'Stoma']] },
  { id: 'plant', name: 'Plant with roots', group: 'plants', file: 'bio/plant.svg', w: 683, h: 1000, credit: 'Frédéric Bouché (CC BY 4.0)', labels: [[0.5, 0.06, 'r', 'Leaves'], [0.5, 0.25, 'r', 'Stem'], [0.25, 0.33, 'l', 'Side roots'], [0.52, 0.78, 'r', 'Main root']] },
  { id: 'maize', name: 'Maize (corn)', group: 'plants', file: 'bio/maize.svg', w: 557, h: 1000, credit: 'Guillaume Lobet (CC BY 4.0)', labels: [[0.75, 0.2, 'r', 'Leaf'], [0.45, 0.45, 'l', 'Stem'], [0.4, 0.85, 'l', 'Roots']] },
  { id: 'nicotiana', name: 'Potted plant', group: 'plants', file: 'bio/nicotiana.svg', w: 671, h: 1000, credit: 'Connor Tansley (CC BY 4.0)', labels: [] },
  { id: 'yamflower', name: 'Flower (yam)', group: 'plants', file: 'bio/yamflower.svg', w: 833, h: 1000, credit: 'DBCLS (CC BY 4.0)', labels: [] },
  { id: 'rootsection', name: 'Root (inside)', group: 'plants', file: 'bio/rootsection.svg', w: 1000, h: 1000, credit: 'Frédéric Bouché (CC BY 4.0)', labels: [] },
  { id: 'moss', name: 'Moss', group: 'plants', file: 'bio/moss.svg', w: 675, h: 1000, credit: 'James Lloyd (CC0)', labels: [] },
  { id: 'cycad', name: 'Cycad (palm-like plant)', group: 'plants', file: 'bio/cycad.svg', w: 834, h: 1000, credit: 'DBCLS (CC BY 4.0)', labels: [] },
  { id: 'ginkgo', name: 'Ginkgo branch', group: 'plants', file: 'bio/ginkgo.svg', w: 1000, h: 987, credit: 'DBCLS (CC BY 4.0)', labels: [] },
];

export const GROUPS = [['body', '🦴 Body'], ['cells', '🔬 Cells & tiny life'], ['plants', '🌱 Plants']];

// Hand-drawn look: no shading, wobbly lines
export function sketchSvg(svg) {
  return svg
    .replace(/fill="url\(#[^)]+\)"/g, 'fill="#fffdf8"')
    .replace(/fill="#(?!2b2b3a|fff)[0-9a-fA-F]{3,6}"/g, 'fill="none"')
    .replace(/stroke="url\(#[^)]+\)"/g, 'stroke="#2b2b3a"')
    .replace(/stroke="#(?!2b2b3a|fff)[0-9a-fA-F]{3,6}"/g, 'stroke="#2b2b3a"')
    .replace('<g class="art">', '<g class="art" filter="url(#rough)">');
}

// ---------------------------------------------------------------- animations
export const ANIMS = [
  { kind: 'blood', name: 'Blood flowing (artery)', w: 520, h: 200, color: '#d62839' },
  { kind: 'vein', name: 'Blood flowing (vein)', w: 520, h: 200, color: '#3d5bd6' },
  { kind: 'heartbeat', name: 'Beating heart', w: 320, h: 420, color: '#d62839' },
  { kind: 'lungs', name: 'Breathing lungs', w: 340, h: 420, color: '#e0687f' },
  { kind: 'nerve', name: 'Nerve signal', w: 520, h: 200, color: '#d06a9c' },
  { kind: 'photo', name: 'Leaf making oxygen', w: 360, h: 300, color: '#3fa04a' },
];

function tube(g, x, y, w, h) {
  // gently curving vessel through the box; returns a point function
  const p = t => [x + 20 + (w - 40) * t, y + h / 2 + Math.sin(t * Math.PI * 2) * h * 0.18];
  return p;
}

export function drawAnim(g, it, time) {
  const { x, y, w, h } = it;
  const t = time / 1000;
  g.save();
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (it.kind === 'blood' || it.kind === 'vein') {
    const P = tube(g, x, y, w, h);
    const thick = h * 0.42;
    g.beginPath(); for (let i = 0; i <= 60; i++) { const [px, py] = P(i / 60); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.strokeStyle = '#2b2b3a'; g.lineWidth = thick + 6; g.stroke();
    g.strokeStyle = it.kind === 'vein' ? '#c9d4ff' : '#ffd0d4'; g.lineWidth = thick; g.stroke();
    // cells
    const n = 14, speed = it.kind === 'vein' ? 0.07 : 0.12;
    const rbc = getImg('bio/rbc.svg');
    for (let i = 0; i < n; i++) {
      const u = ((i / n) + t * speed) % 1;
      const [cx, cy] = P(u);
      const off = Math.sin(i * 2.3) * thick * 0.25;
      const rx = thick * 0.2, ry = thick * 0.13;
      g.save(); g.translate(cx, cy + off); g.rotate(Math.sin(t * 2 + i) * 0.6);
      if (rbc && it.kind === 'blood') { g.scale(1, 0.72); g.drawImage(rbc, -rx * 1.1, -rx * 1.1, rx * 2.2, rx * 2.2); }
      else {
        g.fillStyle = it.color; g.strokeStyle = '#2b2b3a'; g.lineWidth = 1.5;
        g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill(); g.stroke();
        g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.ellipse(0, 0, rx * 0.45, ry * 0.4, 0, 0, 7); g.fill();
      }
      g.restore();
    }
    // a few white cells / platelets
    for (let i = 0; i < 2; i++) {
      const u = ((i / 2) + 0.3 + t * speed * 0.8) % 1;
      const [cx, cy] = P(u);
      g.fillStyle = '#fff'; g.strokeStyle = '#2b2b3a'; g.lineWidth = 1.5;
      g.beginPath(); g.arc(cx, cy - thick * 0.15, thick * 0.17, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#b7a0e8'; g.beginPath(); g.arc(cx, cy - thick * 0.15, thick * 0.08, 0, 7); g.fill();
    }
    // direction arrow
    g.fillStyle = '#2b2b3a'; g.font = `600 ${Math.max(14, h * 0.1)}px Fredoka, sans-serif`;
    g.fillText(it.kind === 'vein' ? 'Vein → back to the heart' : 'Artery → away from the heart', x + 20, y + h - 8);
  } else if (it.kind === 'heartbeat') {
    const beat = t % 0.85;
    const pulse = beat < 0.12 ? Math.sin(beat / 0.12 * Math.PI) : beat > 0.2 && beat < 0.32 ? Math.sin((beat - 0.2) / 0.12 * Math.PI) * 0.6 : 0;
    const img = getImg('bio/heart.svg');
    const ih = h - 60, iw = ih * 0.726;
    const cx = x + w / 2, cy = y + ih / 2 + 4;
    g.save();
    g.translate(cx, cy + ih * 0.1); g.scale(1 + pulse * 0.05, 1 + pulse * 0.07); g.translate(-cx, -(cy + ih * 0.1));
    if (img) g.drawImage(img, cx - iw / 2, cy - ih / 2, iw, ih);
    if (pulse > 0.05) { // a soft red glow on each beat
      const glow = g.createRadialGradient(cx, cy + ih * 0.15, 10, cx, cy + ih * 0.15, iw * 0.7);
      glow.addColorStop(0, `rgba(255,60,80,${0.22 * pulse})`); glow.addColorStop(1, 'rgba(255,60,80,0)');
      g.fillStyle = glow; g.fillRect(cx - iw, cy - ih / 2, iw * 2, ih);
    }
    g.restore();
    // heart-rate line
    const ly = y + h - 26;
    g.strokeStyle = '#2bb37f'; g.lineWidth = 2.5;
    g.beginPath();
    for (let i = 0; i <= 100; i++) {
      const px = x + 10 + (w - 20) * i / 100;
      const ph = ((i / 100) * 2 - t / 0.85) % 1; const q = ph < 0 ? ph + 1 : ph;
      const v = q < 0.05 ? -q * 200 : q < 0.08 ? -10 + (q - 0.05) * 900 : q < 0.11 ? 17 - (q - 0.08) * 560 : 0;
      i ? g.lineTo(px, ly + v * 0.6) : g.moveTo(px, ly + v * 0.6);
    }
    g.stroke();
    g.fillStyle = '#2b2b3a'; g.font = '600 15px Fredoka, sans-serif'; g.textAlign = 'center';
    g.fillText('about 70 beats a minute', cx, y + h - 2);
  } else if (it.kind === 'lungs') {
    const br = (Math.sin(t * Math.PI * 2 / 3.5) + 1) / 2; // in and out every 3.5 s
    const img = getImg('bio/lungs.svg');
    const ih = h - 70, iw = ih * 0.882;
    const cx = x + w / 2, top = y + 30;
    g.save();
    g.translate(cx, top + ih * 0.3); g.scale(0.94 + br * 0.08, 0.95 + br * 0.06); g.translate(-cx, -(top + ih * 0.3));
    if (img) g.drawImage(img, cx - iw / 2, top, iw, ih);
    g.restore();
    // air going in or out of the windpipe
    const dir = Math.cos(t * Math.PI * 2 / 3.5) > 0 ? 1 : -1; // 1 = breathing in
    g.strokeStyle = dir > 0 ? '#3d7be0' : '#9aa0ad'; g.fillStyle = g.strokeStyle; g.lineWidth = 4;
    for (const off of [-26, 26]) {
      const ax = cx + off, a0 = y + 2, a1 = y + 26;
      g.beginPath(); g.moveTo(ax, a0); g.lineTo(ax, a1); g.stroke();
      const tip = dir > 0 ? a1 + 6 : a0 - 6, bk = dir > 0 ? a1 - 4 : a0 + 4;
      g.beginPath(); g.moveTo(ax, tip); g.lineTo(ax - 7, bk); g.lineTo(ax + 7, bk); g.closePath(); g.fill();
    }
    g.fillStyle = '#2b2b3a'; g.font = '600 18px Fredoka, sans-serif'; g.textAlign = 'center';
    g.fillText(dir > 0 ? 'Breathe in… the lungs fill up' : 'Breathe out… the lungs get smaller', cx, y + h - 8);
  } else if (it.kind === 'nerve') {
    const P = u => [x + 40 + (w - 80) * u, y + h * 0.5 + Math.sin(u * Math.PI) * -h * 0.1];
    g.strokeStyle = '#d06a9c'; g.lineWidth = 7;
    g.beginPath(); for (let i = 0; i <= 40; i++) { const [px, py] = P(i / 40); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
    // body + dendrites
    const [bx, by] = P(0);
    g.lineWidth = 4;
    for (let k = 0; k < 6; k++) { const a = Math.PI * 0.6 + k * 0.3; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a) * 46, by - Math.sin(a) * 36 + 10); g.stroke(); }
    g.fillStyle = '#f5b3d1'; g.strokeStyle = '#2b2b3a'; g.lineWidth = 3;
    g.beginPath(); g.arc(bx, by, 22, 0, 7); g.fill(); g.stroke();
    // myelin
    for (let k = 1; k < 6; k++) { const [mx, my] = P(k / 6.5); g.fillStyle = '#ffe9a8'; g.beginPath(); g.roundRect(mx - 18, my - 8, 36, 16, 8); g.fill(); g.stroke(); }
    // terminals
    const [ex, ey] = P(1);
    for (let k = -2; k <= 2; k++) { g.strokeStyle = '#d06a9c'; g.lineWidth = 4; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + 26, ey + k * 14); g.stroke(); g.fillStyle = '#d06a9c'; g.beginPath(); g.arc(ex + 28, ey + k * 14, 5, 0, 7); g.fill(); }
    // travelling signal
    const u = (t * 0.6) % 1;
    const [sx, sy] = P(u);
    const glow = g.createRadialGradient(sx, sy, 0, sx, sy, 26);
    glow.addColorStop(0, 'rgba(255,240,120,1)'); glow.addColorStop(1, 'rgba(255,200,0,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(sx, sy, 26, 0, 7); g.fill();
    g.fillStyle = '#2b2b3a'; g.font = `600 ${Math.max(14, h * 0.1)}px Fredoka, sans-serif`;
    g.fillText('⚡ signal travels along the axon', x + 20, y + h - 8);
  } else if (it.kind === 'photo') {
    // sun
    const sx = x + w * 0.16, sy = y + h * 0.18;
    g.strokeStyle = '#ffb84d'; g.lineWidth = 4;
    for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 + t * 0.4; g.beginPath(); g.moveTo(sx + Math.cos(a) * 30, sy + Math.sin(a) * 30); g.lineTo(sx + Math.cos(a) * 42, sy + Math.sin(a) * 42); g.stroke(); }
    g.fillStyle = '#ffd95a'; g.strokeStyle = '#2b2b3a'; g.lineWidth = 2.5; g.beginPath(); g.arc(sx, sy, 24, 0, 7); g.fill(); g.stroke();
    // light rays
    g.strokeStyle = 'rgba(255,200,60,0.7)'; g.setLineDash([8, 8]); g.lineDashOffset = -t * 30; g.lineWidth = 3;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(sx + 30, sy + 10 + k * 14); g.lineTo(x + w * 0.5, y + h * 0.45 + k * 16); g.stroke(); }
    g.setLineDash([]);
    // leaf
    const lx = x + w * 0.55, ly = y + h * 0.6;
    const gr = g.createLinearGradient(lx - 80, ly + 60, lx + 80, ly - 60); gr.addColorStop(0, '#3fa04a'); gr.addColorStop(1, '#b8f0a0');
    g.fillStyle = gr; g.strokeStyle = '#2b2b3a'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(lx - 100, ly + 60); g.bezierCurveTo(lx - 90, ly - 30, lx + 20, ly - 80, lx + 110, ly - 70); g.bezierCurveTo(lx + 100, ly + 10, lx, ly + 70, lx - 100, ly + 60); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(lx - 100, ly + 60); g.quadraticCurveTo(lx, ly, lx + 105, ly - 66); g.stroke();
    // bubbles of oxygen rising
    g.font = `600 ${Math.max(11, h * 0.045)}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let k = 0; k < 5; k++) {
      const ph = (t * 0.35 + k / 5) % 1;
      const bx = lx - 40 + k * 26 + Math.sin(t * 2 + k) * 6, by = ly - 30 - ph * h * 0.45;
      g.globalAlpha = 1 - ph;
      g.fillStyle = '#dff4ff'; g.strokeStyle = '#3d7be0'; g.lineWidth = 2;
      g.beginPath(); g.arc(bx, by, 13, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#2f3e8f'; g.fillText('O₂', bx, by + 1);
    }
    g.globalAlpha = 1;
    // CO2 going in
    for (let k = 0; k < 3; k++) {
      const ph = (t * 0.3 + k / 3) % 1;
      const bx = x + w - 30 - ph * w * 0.25, by = y + h * 0.85 - k * 18;
      g.globalAlpha = 1 - ph; g.fillStyle = '#eee'; g.strokeStyle = '#777'; g.lineWidth = 2;
      g.beginPath(); g.arc(bx, by, 14, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#444'; g.fillText('CO₂', bx, by + 1);
    }
    g.globalAlpha = 1;
  }
  g.restore();
}
