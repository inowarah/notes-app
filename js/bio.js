// Biology drawings (drawn for this app) in two looks: shaded colour and hand-drawn sketch,
// plus label positions so a "labelled" version can be dropped with editable labels.
// Every drawing uses a 200×200 box. Labels: [pointX, pointY, side ('l' or 'r'), text].

const S = 'stroke="#2b2b3a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const T = 'stroke="#2b2b3a" stroke-width="1.6" stroke-linecap="round" fill="none"';
const grad = (id, a, b) => `<radialGradient id="${id}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
const wrap = (defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs>${defs}<filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter></defs><g class="art">${body}</g></svg>`;

export const BIO = [
  // ---------------- body
  { id: 'skeleton', name: 'Skeleton', group: 'body', svg: wrap(grad('bn', '#ffffff', '#e8dcc0'), `
    <g fill="url(#bn)" ${S}>
      <ellipse cx="100" cy="22" rx="14" ry="16"/>
      <path d="M92 36h16v6H92z"/>
      <path d="M100 42v70" stroke-width="5"/>
      <path d="M80 52c8-4 32-4 40 0M78 60c10-5 34-5 44 0M78 68c10-5 34-5 44 0M80 76c8-4 32-4 40 0M84 84c6-3 26-3 32 0"/>
      <path d="M76 48l-22 6M124 48l22 6"/>
      <path d="M54 54l-10 40M146 54l10 40" stroke-width="4"/>
      <path d="M44 94l-6 36M156 94l6 36" stroke-width="3.5"/>
      <circle cx="37" cy="136" r="5"/><circle cx="163" cy="136" r="5"/>
      <path d="M80 112c8-8 32-8 40 0l-4 12H84z"/>
      <path d="M88 124l-6 36M112 124l6 36" stroke-width="5"/>
      <circle cx="82" cy="162" r="4"/><circle cx="118" cy="162" r="4"/>
      <path d="M82 166l-2 24M118 166l2 24" stroke-width="4"/>
      <path d="M80 190h-10M120 190h10" stroke-width="4"/>
    </g>
    <circle cx="95" cy="20" r="3" fill="#2b2b3a"/><circle cx="105" cy="20" r="3" fill="#2b2b3a"/><path d="M96 30h8" ${T}/>`),
    labels: [[100, 22, 'r', 'Skull'], [100, 66, 'l', 'Ribs'], [100, 95, 'r', 'Spine'], [48, 74, 'l', 'Humerus'], [100, 116, 'r', 'Pelvis'], [86, 142, 'l', 'Femur'], [119, 178, 'r', 'Tibia']] },
  { id: 'skull', name: 'Skull', group: 'body', svg: wrap(grad('sk', '#ffffff', '#e6dcc4'), `
    <path d="M100 18c-44 0-64 30-60 64 2 16 12 24 16 34v20c0 8 8 12 16 12h56c8 0 16-4 16-12v-20c4-10 14-18 16-34 4-34-16-64-60-64z" fill="url(#sk)" ${S}/>
    <ellipse cx="76" cy="96" rx="16" ry="18" fill="#3a3346" ${S}/><ellipse cx="124" cy="96" rx="16" ry="18" fill="#3a3346" ${S}/>
    <path d="M100 112l-8 18h16z" fill="#3a3346" ${S}/>
    <path d="M72 148v14M86 148v16M100 148v16M114 148v16M128 148v14" ${T}/>
    <path d="M60 50c10-12 24-18 40-18" ${T}/>`),
    labels: [[100, 40, 'r', 'Cranium'], [76, 96, 'l', 'Eye socket'], [100, 122, 'r', 'Nasal cavity'], [100, 156, 'l', 'Teeth']] },
  { id: 'heart', name: 'Heart', group: 'body', svg: wrap(grad('ht', '#ff8a8a', '#b3202f') + grad('ht2', '#8fb8ff', '#2d5bc8'), `
    <path d="M80 36c0-14 8-22 16-22M112 34c0-12 4-20 14-22" fill="none" stroke="#2d5bc8" stroke-width="12" stroke-linecap="round"/>
    <path d="M98 40c-4-16 6-26 24-26 14 0 22 8 22 18" fill="none" stroke="#c8303f" stroke-width="14" stroke-linecap="round"/>
    <path d="M100 186C60 160 28 130 30 92c2-30 26-48 50-46 10 0 16 4 20 10 6-8 16-12 28-12 28 2 46 26 42 56-4 34-34 64-70 86z" fill="url(#ht)" ${S}/>
    <path d="M58 80c-6 14-6 30 4 46" fill="none" stroke="url(#ht2)" stroke-width="10" stroke-linecap="round"/>
    <path d="M100 58c-4 30 0 70 10 110" ${T}/>
    <path d="M70 100c10-6 20-6 28 2M110 96c12-8 26-6 34 4" ${T}/>
    <path d="M60 70c4-6 10-10 18-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`),
    labels: [[124, 22, 'r', 'Aorta'], [84, 28, 'l', 'Vena cava'], [72, 84, 'l', 'Right atrium'], [134, 84, 'r', 'Left atrium'], [80, 128, 'l', 'Right ventricle'], [128, 130, 'r', 'Left ventricle']] },
  { id: 'brain', name: 'Brain', group: 'body', svg: wrap(grad('br1', '#e9dcff', '#a98be6') + grad('br2', '#ffd9cc', '#ee9a85') + grad('br3', '#fff4c4', '#f0cf6a') + grad('br4', '#d4f3ff', '#7fc6e6'), `
    <path d="M100 40c-20-14-54-8-64 18-14 6-18 26-8 38-4 16 10 30 26 30 10 10 28 12 40 4z" fill="url(#br1)" ${S}/>
    <path d="M100 40c20-14 50-10 60 12 14 4 22 22 14 36z" fill="url(#br2)" ${S}/>
    <path d="M174 88c6 18-6 36-26 38-8 10-26 12-38 4l-10-2V96z" fill="url(#br4)" ${S}/>
    <path d="M94 130c-10 8-30 6-40-4 4 14 22 22 40 18z" fill="url(#br3)" ${S}/>
    <path d="M118 128c-2 14 6 26 18 30 14 2 22-8 20-20-10 4-26 0-38-10z" fill="#e6e0ef" ${S}/>
    <path d="M104 132v40" stroke="#2b2b3a" stroke-width="9" stroke-linecap="round"/>
    <path d="M46 62c10 4 14 12 10 22M70 50c4 10 0 18-8 22M82 82c10-2 18 4 18 14M128 54c-6 8-4 18 6 22M150 70c-8 4-10 14-4 20M60 104c8-4 18-2 22 6M140 104c-6 6-16 6-22 0M128 146c6 2 12 0 16-4" ${T}/>`),
    labels: [[60, 70, 'l', 'Frontal lobe'], [140, 56, 'r', 'Parietal lobe'], [160, 104, 'r', 'Occipital lobe'], [74, 136, 'l', 'Temporal lobe'], [138, 148, 'r', 'Cerebellum'], [104, 166, 'l', 'Brain stem']] },
  { id: 'lungs', name: 'Lungs', group: 'body', svg: wrap(grad('lg', '#ffc4d0', '#e0687f'), `
    <path d="M100 14v46M100 60l-22 18M100 60l22 18" fill="none" stroke="#dfe4ee" stroke-width="14" stroke-linecap="round"/>
    <path d="M100 14v46M100 60l-22 18M100 60l22 18" fill="none" ${S}/>
    <path d="M78 64c-30 0-50 40-50 84 0 24 14 34 34 30 18-4 24-14 24-40V80z" fill="url(#lg)" ${S}/>
    <path d="M122 64c30 0 50 40 50 84 0 24-14 34-34 30-18-4-24-14-24-40V80z" fill="url(#lg)" ${S}/>
    <path d="M78 80l-20 24M70 96l-10 30M122 80l20 24M130 96l10 30M66 112l-14 10M134 112l14 10" ${T}/>
    <path d="M44 120c-2-20 6-36 18-44" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`),
    labels: [[100, 30, 'r', 'Trachea'], [86, 70, 'l', 'Bronchus'], [48, 140, 'l', 'Left lung'], [152, 140, 'r', 'Right lung'], [66, 112, 'l', 'Bronchioles']] },
  { id: 'eye', name: 'Eye', group: 'body', svg: wrap(grad('ey', '#ffffff', '#e8e6f2') + grad('ir', '#7fc6ff', '#2a5fb8'), `
    <circle cx="96" cy="100" r="70" fill="url(#ey)" ${S}/>
    <path d="M166 100c8-2 20 0 30 6" fill="none" stroke="#f0c84a" stroke-width="10" stroke-linecap="round"/>
    <path d="M44 56c-14 28-14 60 0 88" fill="none" stroke="url(#ir)" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="44" cy="100" rx="10" ry="26" fill="#eaf4ff" ${S}/>
    <path d="M30 60c-10 24-10 56 0 80" fill="none" ${S}/>
    <path d="M160 70c8 20 8 40 0 60" fill="none" stroke="#e86a7a" stroke-width="5" stroke-linecap="round"/>
    <path d="M60 46c-6 4-10 10-12 14M60 154c-6-4-10-10-12-14" ${T}/>`),
    labels: [[30, 70, 'l', 'Cornea'], [44, 100, 'l', 'Lens'], [46, 140, 'l', 'Iris'], [160, 82, 'r', 'Retina'], [186, 104, 'r', 'Optic nerve']] },
  { id: 'tooth', name: 'Tooth', group: 'body', svg: wrap(grad('th', '#ffffff', '#ece4d0'), `
    <path d="M52 30c18-10 30 4 48 4s30-14 48-4c18 12 10 48 2 66-6 14-6 40-14 70-4 14-16 14-18 0-4-24-6-46-18-46s-14 22-18 46c-2 14-14 14-18 0-8-30-8-56-14-70-8-18-16-54 2-66z" fill="url(#th)" ${S}/>
    <path d="M76 64c8 4 40 4 48 0v40c-6 8-42 8-48 0z" fill="#ffc6c6" ${S}/>
    <path d="M40 88h120" stroke="#e86a7a" stroke-width="3" stroke-dasharray="6 5"/>`),
    labels: [[60, 40, 'l', 'Enamel'], [100, 80, 'r', 'Pulp'], [150, 88, 'r', 'Gum line'], [72, 150, 'l', 'Root']] },
  { id: 'kidney', name: 'Kidney', group: 'body', svg: wrap(grad('kd', '#ffb4a2', '#b8493b'), `
    <path d="M100 24c-46 0-70 40-66 82 4 40 34 74 66 70 22-2 24-24 14-38-8-12-8-30 0-42 10-14 8-38-14-72z" transform="translate(10 0)" fill="url(#kd)" ${S}/>
    <path d="M118 98c18 0 28 6 34 18M118 98c10 10 14 40 6 90" fill="none" stroke="#f0c84a" stroke-width="7" stroke-linecap="round"/>
    <path d="M120 84c14-6 30-6 44 0M122 110c14 4 28 4 42 0" fill="none" stroke="#c8303f" stroke-width="6" stroke-linecap="round"/>
    <path d="M60 70c4 8 12 10 20 8M56 110c8 2 16 0 20-6M66 146c6-4 14-4 18 2" ${T}/>`),
    labels: [[60, 100, 'l', 'Cortex'], [160, 84, 'r', 'Renal artery'], [160, 110, 'r', 'Renal vein'], [126, 170, 'r', 'Ureter']] },
  { id: 'stomach', name: 'Stomach', group: 'body', svg: wrap(grad('st', '#ffc8d6', '#e07b96'), `
    <path d="M86 12v30c0 10-12 14-20 24-18 22-26 62 0 90 22 24 70 26 94 4 14-14 10-30-6-30-18 0-28 10-44 6-14-4-16-22-8-38 8-16 12-30 8-56" fill="url(#st)" ${S}/>
    <path d="M86 12h24" ${S}/>
    <path d="M60 100c10 8 26 12 42 8M64 130c14 10 36 12 54 4" ${T}/>`),
    labels: [[98, 22, 'r', 'Oesophagus'], [60, 110, 'l', 'Stomach'], [168, 140, 'r', 'Small intestine']] },
  // ---------------- cells
  { id: 'animalcell', name: 'Animal cell', group: 'cells', svg: wrap(grad('ac', '#fff3d6', '#ffcf8a') + grad('nu', '#c9b6ff', '#7a5ad6'), `
    <path d="M100 16c44 0 82 30 82 80 0 52-36 88-86 88S16 152 18 98c2-50 38-82 82-82z" fill="url(#ac)" ${S}/>
    <circle cx="98" cy="96" r="30" fill="url(#nu)" ${S}/><circle cx="104" cy="90" r="9" fill="#4a3696"/>
    <g fill="#ff9f9f" ${S}><ellipse cx="52" cy="66" rx="16" ry="9" transform="rotate(-20 52 66)"/><ellipse cx="146" cy="130" rx="16" ry="9" transform="rotate(20 146 130)"/></g>
    <path d="M46 64c4 4 8-4 12 0s8-4 12 0M140 128c4 4 8-4 12 0" ${T}/>
    <g fill="#8fd8a8"><circle cx="60" cy="130" r="4"/><circle cx="150" cy="70" r="4"/><circle cx="128" cy="160" r="4"/><circle cx="70" cy="40" r="4"/></g>
    <path d="M130 50c10 4 16 2 22-4M132 60c10 4 18 2 24-4" fill="none" stroke="#5aa0d8" stroke-width="3" stroke-linecap="round"/>`),
    labels: [[100, 20, 'r', 'Cell membrane'], [98, 110, 'l', 'Nucleus'], [52, 66, 'l', 'Mitochondria'], [60, 130, 'l', 'Ribosomes'], [144, 54, 'r', 'Golgi body'], [150, 100, 'r', 'Cytoplasm']] },
  { id: 'plantcell', name: 'Plant cell', group: 'cells', svg: wrap(grad('pc', '#f0ffe0', '#bfe8a0') + grad('nu2', '#c9b6ff', '#7a5ad6') + grad('vc', '#e4f6ff', '#9ad6f5'), `
    <rect x="22" y="18" width="156" height="164" rx="14" fill="#a8d97a" ${S}/>
    <rect x="32" y="28" width="136" height="144" rx="10" fill="url(#pc)" ${S}/>
    <rect x="70" y="56" width="70" height="90" rx="30" fill="url(#vc)" ${S}/>
    <circle cx="146" cy="56" r="16" fill="url(#nu2)" ${S}/>
    <g fill="#4fbf5a" ${S}><ellipse cx="50" cy="60" rx="11" ry="7"/><ellipse cx="52" cy="140" rx="11" ry="7"/><ellipse cx="150" cy="150" rx="11" ry="7"/><ellipse cx="48" cy="100" rx="11" ry="7"/></g>`),
    labels: [[24, 40, 'l', 'Cell wall'], [36, 170, 'l', 'Cell membrane'], [104, 100, 'r', 'Vacuole'], [146, 56, 'r', 'Nucleus'], [50, 60, 'l', 'Chloroplast'], [150, 150, 'r', 'Cytoplasm']] },
  { id: 'neuron', name: 'Neuron', group: 'cells', svg: wrap(grad('nr', '#ffe1f0', '#e889b8'), `
    <path d="M40 60l-24-20M40 60l-28 6M44 50l-6-30M52 58l14-28M44 76l-26 20M50 74l-8 30" fill="none" stroke="#d06a9c" stroke-width="5" stroke-linecap="round"/>
    <circle cx="46" cy="62" r="18" fill="url(#nr)" ${S}/><circle cx="46" cy="62" r="6" fill="#8b4a9c"/>
    <path d="M62 70c30 14 60 30 96 60" fill="none" stroke="#d06a9c" stroke-width="6" stroke-linecap="round"/>
    <g fill="#ffe9a8" ${S}><rect x="76" y="70" width="20" height="12" rx="6" transform="rotate(26 86 76)"/><rect x="102" y="84" width="20" height="12" rx="6" transform="rotate(30 112 90)"/><rect x="128" y="102" width="20" height="12" rx="6" transform="rotate(36 138 108)"/></g>
    <path d="M158 130l18 4M158 130l14 16M158 130l4 20M158 130l20-8" fill="none" stroke="#d06a9c" stroke-width="4" stroke-linecap="round"/>
    <g fill="#d06a9c"><circle cx="178" cy="134" r="4"/><circle cx="173" cy="148" r="4"/><circle cx="162" cy="152" r="4"/><circle cx="180" cy="121" r="4"/></g>`),
    labels: [[30, 30, 'l', 'Dendrites'], [46, 62, 'l', 'Cell body'], [100, 96, 'l', 'Myelin sheath'], [130, 112, 'r', 'Axon'], [176, 140, 'r', 'Axon terminals']] },
  { id: 'rbc', name: 'Red blood cells', group: 'cells', svg: wrap(grad('rb', '#ff7a7a', '#b3202f') + grad('rbc', '#c83040', '#e85a5a'), `
    <g ${S}><ellipse cx="70" cy="80" rx="46" ry="40" fill="url(#rb)"/><ellipse cx="70" cy="80" rx="22" ry="18" fill="url(#rbc)" stroke="none"/>
    <ellipse cx="134" cy="136" rx="44" ry="36" fill="url(#rb)"/><ellipse cx="134" cy="136" rx="20" ry="16" fill="url(#rbc)" stroke="none"/>
    <rect x="118" y="32" width="54" height="30" rx="15" fill="url(#rb)" transform="rotate(20 145 47)"/></g>`),
    labels: [[70, 80, 'l', 'Red blood cell'], [134, 136, 'r', 'No nucleus, dimple shape']] },
  { id: 'dna', name: 'DNA', group: 'cells', svg: wrap('', `
    ${Array.from({ length: 9 }, (_, i) => { const y = 16 + i * 21; const x = Math.sin(i * 0.8) * 40; return `<path d="M${100 - x} ${y}H${100 + x}" stroke="${['#ff7b8a', '#6c8cff', '#ffc94d', '#4fd1a5'][i % 4]}" stroke-width="6" stroke-linecap="round"/>`; }).join('')}
    <path d="M100 16${Array.from({ length: 9 }, (_, i) => `L${100 - Math.sin(i * 0.8) * 40} ${16 + i * 21}`).join('')}" fill="none" stroke="#2b2b3a" stroke-width="4"/>
    <path d="M100 16${Array.from({ length: 9 }, (_, i) => `L${100 + Math.sin(i * 0.8) * 40} ${16 + i * 21}`).join('')}" fill="none" stroke="#2b2b3a" stroke-width="4"/>`),
    labels: [[70, 37, 'l', 'Sugar-phosphate backbone'], [100, 79, 'r', 'Base pair']] },
  { id: 'bacteria', name: 'Bacterium', group: 'cells', svg: wrap(grad('bc', '#d4f5c4', '#7cc86a'), `
    <path d="M150 100c10 0 20 10 40 4M150 108c14 6 22 20 40 18" fill="none" stroke="#5aa04a" stroke-width="3" stroke-linecap="round"/>
    <rect x="30" y="70" width="124" height="64" rx="32" fill="url(#bc)" ${S}/>
    <rect x="40" y="80" width="104" height="44" rx="22" fill="none" stroke="#5aa04a" stroke-width="2"/>
    <path d="M60 96c10-8 20 8 30 0s20 8 30 0" fill="none" stroke="#7a5ad6" stroke-width="3" stroke-linecap="round"/>
    <g fill="#5aa04a"><circle cx="58" cy="114" r="3"/><circle cx="120" cy="114" r="3"/><circle cx="100" cy="88" r="3"/></g>`),
    labels: [[34, 90, 'l', 'Cell wall'], [90, 96, 'l', 'DNA'], [176, 106, 'r', 'Flagellum']] },
  { id: 'virus', name: 'Virus', group: 'cells', svg: wrap(grad('vr', '#ffd6e6', '#e06a9c'), `
    ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${100 + Math.cos(a) * 46} ${100 + Math.sin(a) * 46}L${100 + Math.cos(a) * 66} ${100 + Math.sin(a) * 66}" ${S}/><circle cx="${100 + Math.cos(a) * 68}" cy="${100 + Math.sin(a) * 68}" r="7" fill="#ffc94d" ${S}/>`; }).join('')}
    <circle cx="100" cy="100" r="48" fill="url(#vr)" ${S}/>
    <path d="M80 90c8-10 20 6 30-4s14 14 6 22" fill="none" stroke="#7a5ad6" stroke-width="3" stroke-linecap="round"/>`),
    labels: [[100, 52, 'r', 'Protein coat'], [100, 32, 'l', 'Spikes'], [100, 100, 'l', 'Genetic material']] },
  { id: 'mito', name: 'Mitochondrion', group: 'cells', svg: wrap(grad('mt', '#ffc2a8', '#e0705a'), `
    <ellipse cx="100" cy="100" rx="84" ry="48" fill="url(#mt)" ${S}/>
    <path d="M30 100c10-30 16 30 26 0s16 30 26 0 16 30 26 0 16 30 26 0 16 30 26 0" fill="none" stroke="#fff3e6" stroke-width="6" stroke-linecap="round"/>
    <path d="M30 100c10-30 16 30 26 0s16 30 26 0 16 30 26 0 16 30 26 0 16 30 26 0" ${T}/>`),
    labels: [[100, 52, 'r', 'Outer membrane'], [82, 100, 'l', 'Inner folds (cristae)']] },
  // ---------------- plants
  { id: 'flower', name: 'Flower parts', group: 'plants', svg: wrap(grad('fp', '#ffd0e4', '#f07aa8') + grad('fc', '#fff1a8', '#f2c33a'), `
    <path d="M100 120v74" stroke="#4fae5a" stroke-width="7" stroke-linecap="round"/>
    <path d="M100 160c-20-14-40-10-48 2 18 10 34 8 48-2zM100 176c18-14 36-12 44-2-16 10-30 10-44 2z" fill="#7fd08a" ${S}/>
    <g fill="url(#fp)" ${S}><ellipse cx="62" cy="86" rx="30" ry="18" transform="rotate(-20 62 86)"/><ellipse cx="138" cy="86" rx="30" ry="18" transform="rotate(20 138 86)"/><ellipse cx="100" cy="46" rx="18" ry="30"/></g>
    <path d="M70 116c10 10 50 10 60 0l-8-16H78z" fill="#7fd08a" ${S}/>
    <path d="M100 100V62" stroke="#7a5ad6" stroke-width="4"/><circle cx="100" cy="60" r="6" fill="#7a5ad6"/>
    <path d="M86 100l-8-30M114 100l8-30" stroke="#f2a33a" stroke-width="3"/><g fill="url(#fc)" ${S}><ellipse cx="78" cy="68" rx="5" ry="8"/><ellipse cx="122" cy="68" rx="5" ry="8"/></g>`),
    labels: [[100, 30, 'r', 'Petal'], [100, 62, 'l', 'Stigma'], [122, 68, 'r', 'Anther'], [116, 84, 'r', 'Filament'], [74, 110, 'l', 'Sepal'], [100, 150, 'r', 'Stem'], [60, 160, 'l', 'Leaf']] },
  { id: 'leaf', name: 'Leaf', group: 'plants', svg: wrap(grad('lf', '#b8f0a0', '#3fa04a'), `
    <path d="M30 170C30 80 90 24 176 22c-4 86-56 148-146 148z" fill="url(#lf)" ${S}/>
    <path d="M30 170C70 120 120 70 170 28" fill="none" ${S}/>
    <path d="M70 124c-8-14-8-30 0-44M96 98c0-16 6-30 16-40M120 74c6-12 16-20 28-24M70 124c14 2 30-2 44-12M100 94c14 4 30 0 44-10" ${T}/>
    <path d="M30 170l-12 14" stroke="#3a8a3a" stroke-width="6" stroke-linecap="round"/>`),
    labels: [[100, 100, 'r', 'Midrib'], [70, 104, 'l', 'Veins'], [22, 180, 'l', 'Stalk (petiole)'], [150, 40, 'r', 'Leaf blade']] },
  { id: 'roots', name: 'Plant with roots', group: 'plants', svg: wrap(grad('pt', '#b8f0a0', '#3fa04a'), `
    <rect x="0" y="120" width="200" height="80" fill="#c99a6a" opacity=".45"/>
    <path d="M100 120V40" stroke="#4fae5a" stroke-width="7" stroke-linecap="round"/>
    <path d="M100 70c-20-20-50-16-58-2 20 14 40 14 58 2zM100 56c20-22 50-20 58-6-20 14-40 16-58 6z" fill="url(#pt)" ${S}/>
    <circle cx="100" cy="30" r="14" fill="#ffd95a" ${S}/>
    <path d="M100 120c0 20-10 40-30 58M100 124c4 22 18 40 36 52M100 130v50M84 150l-20 4M116 150l22-2" fill="none" stroke="#8a5a34" stroke-width="4" stroke-linecap="round"/>`),
    labels: [[100, 30, 'r', 'Flower'], [60, 66, 'l', 'Leaf'], [100, 96, 'r', 'Stem'], [76, 170, 'l', 'Roots'], [190, 130, 'r', 'Soil']] },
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
  { kind: 'heartbeat', name: 'Beating heart', w: 260, h: 260, color: '#d62839' },
  { kind: 'lungs', name: 'Breathing lungs', w: 300, h: 300, color: '#e0687f' },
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
    for (let i = 0; i < n; i++) {
      const u = ((i / n) + t * speed) % 1;
      const [cx, cy] = P(u);
      const off = Math.sin(i * 2.3) * thick * 0.25;
      const rx = thick * 0.2, ry = thick * 0.13;
      g.save(); g.translate(cx, cy + off); g.rotate(Math.sin(t * 2 + i) * 0.6);
      g.fillStyle = it.color; g.strokeStyle = '#2b2b3a'; g.lineWidth = 1.5;
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.ellipse(0, 0, rx * 0.45, ry * 0.4, 0, 0, 7); g.fill();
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
    const s = 1 + (beat < 0.12 ? Math.sin(beat / 0.12 * Math.PI) * 0.1 : beat > 0.2 && beat < 0.32 ? Math.sin((beat - 0.2) / 0.12 * Math.PI) * 0.06 : 0);
    const cx = x + w / 2, cy = y + h / 2;
    g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy);
    const hw = w * 0.42, hh = h * 0.4;
    const gr = g.createRadialGradient(cx - hw * 0.3, cy - hh * 0.3, 4, cx, cy, hw * 1.2);
    gr.addColorStop(0, '#ff8a8a'); gr.addColorStop(1, '#a51d2d');
    g.fillStyle = gr; g.strokeStyle = '#2b2b3a'; g.lineWidth = 3;
    g.beginPath();
    g.moveTo(cx, cy + hh);
    g.bezierCurveTo(cx - hw * 1.3, cy + hh * 0.1, cx - hw * 0.8, cy - hh * 1.1, cx, cy - hh * 0.45);
    g.bezierCurveTo(cx + hw * 0.8, cy - hh * 1.1, cx + hw * 1.3, cy + hh * 0.1, cx, cy + hh);
    g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 5;
    g.beginPath(); g.arc(cx - hw * 0.45, cy - hh * 0.35, hw * 0.25, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
    g.restore(); g.save();
    // ECG line
    const ly = y + h - 18;
    g.strokeStyle = '#2bb37f'; g.lineWidth = 2.5;
    g.beginPath();
    for (let i = 0; i <= 100; i++) {
      const px = x + 10 + (w - 20) * i / 100;
      const ph = ((i / 100) * 2 - t / 0.85 * 1) % 1; const q = ph < 0 ? ph + 1 : ph;
      const v = q < 0.05 ? -q * 200 : q < 0.08 ? -10 + (q - 0.05) * 900 : q < 0.11 ? 17 - (q - 0.08) * 560 : 0;
      i ? g.lineTo(px, ly + v * 0.6) : g.moveTo(px, ly + v * 0.6);
    }
    g.stroke();
  } else if (it.kind === 'lungs') {
    const br = (Math.sin(t * Math.PI * 2 / 3.5) + 1) / 2; // in and out every 3.5 s
    const s = 0.88 + br * 0.14;
    const cx = x + w / 2, top = y + h * 0.12;
    g.strokeStyle = '#2b2b3a'; g.lineWidth = 3;
    g.fillStyle = '#e6eaf2';
    g.beginPath(); g.roundRect(cx - w * 0.03, top, w * 0.06, h * 0.3, 6); g.fill(); g.stroke();
    for (const side of [-1, 1]) {
      g.save();
      g.translate(cx + side * w * 0.06, top + h * 0.3); g.scale(s, s);
      const gr = g.createRadialGradient(side * w * 0.12, h * 0.15, 4, side * w * 0.18, h * 0.3, w * 0.3);
      gr.addColorStop(0, '#ffc4d0'); gr.addColorStop(1, '#d95a74');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(side * w * 0.32, -h * 0.05, side * w * 0.4, h * 0.4, side * w * 0.3, h * 0.52);
      g.bezierCurveTo(side * w * 0.2, h * 0.6, side * w * 0.04, h * 0.52, 0, h * 0.4);
      g.closePath(); g.fill(); g.stroke();
      g.restore();
    }
    g.fillStyle = '#2b2b3a'; g.font = `600 ${Math.max(14, h * 0.06)}px Fredoka, sans-serif`; g.textAlign = 'center';
    g.fillText(br > 0.5 ? 'Breathe in…' : 'Breathe out…', cx, y + h - 6);
    // air arrows
    g.strokeStyle = br > 0.5 ? '#3d7be0' : '#9aa0ad'; g.lineWidth = 3;
    const ay = top - 4 + (br > 0.5 ? -1 : 1) * 4;
    g.beginPath(); g.moveTo(cx, ay - 20); g.lineTo(cx, ay); g.stroke();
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
