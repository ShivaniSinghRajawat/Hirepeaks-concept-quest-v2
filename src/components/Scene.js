/* Scene.js — the living pixel world behind the quiz.
   Everything is drawn in code (SVG squares + CSS), original art, no image files.
   Colours come from CSS variables, so the whole scene re-themes per level:
   Sakura Morning → Golden Ginkgo → Twilight Street → Blue Blossom Lane.        */

// Small seeded RNG so the scene looks the same on every visit
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rect = (x, y, w, h, cls) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}"/>`;

/* Rasterise a union of circles into a grid of squares ("pixel blob"). */
function blob(circles, cell, classFor) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  circles.forEach(([cx, cy, r]) => {
    minX = Math.min(minX, cx - r); maxX = Math.max(maxX, cx + r);
    minY = Math.min(minY, cy - r); maxY = Math.max(maxY, cy + r);
  });
  let out = '';
  for (let y = Math.floor(minY / cell) * cell; y < maxY; y += cell) {
    for (let x = Math.floor(minX / cell) * cell; x < maxX; x += cell) {
      const px = x + cell / 2, py = y + cell / 2;
      const hit = circles.find(([cx, cy, r]) => (px - cx) ** 2 + (py - cy) ** 2 <= r * r);
      if (hit) out += rect(x, y, cell, cell, classFor(px, py, hit));
    }
  }
  return out;
}

function cloud(scale, seed) {
  const r = rng(seed);
  const s = scale;
  const circles = [
    [0, 0, 62 * s], [70 * s, -22 * s, 78 * s], [150 * s, -4 * s, 66 * s],
    [215 * s, 14 * s, 46 * s], [-58 * s, 16 * s, 42 * s], [100 * s, -70 * s, 50 * s]
  ];
  const floor = 26 * s; // flat cloud bottom
  return blob(circles, 14, (px, py) => py > floor ? 'skip' : (py > floor - 30 * s || r() < 0.06 ? 'cl2' : 'cl1'))
    .replace(/<rect[^>]*class="skip"\/>/g, '');
}

function tree(x, baseY, s, seed) {
  const r = rng(seed);
  let out = '';
  // trunk + branches
  out += rect(x - 16 * s, baseY - 250 * s, 32 * s, 250 * s, 'tr1');
  out += rect(x - 16 * s, baseY - 250 * s, 10 * s, 250 * s, 'tr2');
  out += rect(x + 10 * s, baseY - 300 * s, 16 * s, 70 * s, 'tr1');
  out += rect(x - 46 * s, baseY - 280 * s, 34 * s, 14 * s, 'tr1');
  out += rect(x + 24 * s, baseY - 260 * s, 40 * s, 14 * s, 'tr2');
  // canopy
  const canopy = [
    [x, baseY - 380 * s, 150 * s], [x - 120 * s, baseY - 320 * s, 100 * s],
    [x + 125 * s, baseY - 330 * s, 105 * s], [x - 20 * s, baseY - 480 * s, 105 * s],
    [x + 70 * s, baseY - 440 * s, 95 * s], [x - 95 * s, baseY - 430 * s, 85 * s]
  ];
  out += blob(canopy, 14, (px, py) => {
    const v = r();
    if (py > baseY - 300 * s) return v < 0.6 ? 'bl3' : 'bl2';   // shaded underside
    return v < 0.5 ? 'bl1' : v < 0.82 ? 'bl2' : v < 0.94 ? 'bl3' : 'bl4';
  });
  return out;
}

function skyline(seed) {
  const r = rng(seed);
  let out = '', x = -20;
  while (x < 1640) {
    const w = 48 + Math.floor(r() * 5) * 16;
    const h = 60 + Math.floor(r() * 9) * 16;
    const top = 772 - h;
    out += rect(x, top, w, h, r() < 0.5 ? 'sk1' : 'sk2');
    if (r() < 0.45) out += rect(x + 8, top - 14, w - 16, 14, 'sk2'); // rooftop detail
    for (let wy = top + 14; wy < 750; wy += 28) {
      for (let wx = x + 10; wx < x + w - 14; wx += 22) {
        if (r() < 0.38) out += rect(wx, wy, 10, 12, 'win');
      }
    }
    x += w + (r() < 0.3 ? 16 : 0);
  }
  return out;
}

function ground(seed) {
  const r = rng(seed);
  let out = rect(0, 772, 1600, 30, 'gr1');
  for (let x = 0; x < 1600; x += 32) if ((x / 32) % 2) out += rect(x, 772, 32, 30, 'gr2');
  out += rect(0, 802, 1600, 100, 'pv1');
  for (let y = 802; y < 900; y += 34) {
    for (let x = ((y - 802) / 34) % 2 ? 0 : 34; x < 1600; x += 68) out += rect(x, y, 34, 34, 'pv2');
  }
  out += rect(0, 768, 1600, 5, 'edge');
  // little flowers and fallen petals
  for (let i = 0; i < 70; i++) {
    const fx = Math.floor(r() * 200) * 8, onGrass = r() < 0.55;
    out += rect(fx, onGrass ? 776 + Math.floor(r() * 3) * 7 : 810 + Math.floor(r() * 10) * 8, 7, 7, r() < 0.6 ? 'pt' : 'bl4');
  }
  return out;
}

function bush(x, y, seed) {
  const r = rng(seed);
  return blob([[x, y, 44], [x + 46, y + 6, 34], [x - 40, y + 8, 30]], 12,
    (px, py) => {
      if (py > y + 20) return 'skip'; // flat bottom, sits on the ground line
      const v = r();
      return v < 0.12 ? 'bl1' : v < 0.2 ? 'bl2' : v < 0.6 ? 'bu1' : 'bu2';
    }).replace(/<rect[^>]*class="skip"\/>/g, '');
}

function stars(seed) {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < 70; i++) {
    const s = r() < 0.2 ? 6 : 4;
    out += `<rect x="${Math.floor(r() * 1600)}" y="${Math.floor(r() * 520)}" width="${s}" height="${s}" class="st" style="animation-delay:${(r() * 4).toFixed(1)}s"/>`;
  }
  return out;
}

export function buildScene(el) {
  const svg = `
  <svg class="scene-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges" aria-hidden="true">
    <g class="stars">${stars(11)}</g>
    <g class="celestial">
      <rect x="268" y="52" width="136" height="136" class="halo"/>
      <rect x="284" y="68" width="104" height="104" class="halo"/>
      <rect x="316" y="84" width="40" height="72" class="sun"/>
      <rect x="300" y="100" width="72" height="40" class="sun"/>
      <rect x="308" y="92" width="56" height="56" class="sun"/>
      <rect x="316" y="100" width="16" height="16" class="sun-hi"/>
    </g>
    <g class="cloud-g" style="animation-duration:170s;animation-delay:-30s"><g transform="translate(0 250)">${cloud(1.0, 3)}</g></g>
    <g class="cloud-g" style="animation-duration:230s;animation-delay:-140s"><g transform="translate(0 150)">${cloud(0.7, 7)}</g></g>
    <g class="cloud-g" style="animation-duration:200s;animation-delay:-85s"><g transform="translate(0 420)">${cloud(0.85, 5)}</g></g>
    <g class="cloud-g" style="animation-duration:280s;animation-delay:-215s"><g transform="translate(0 330)">${cloud(0.55, 9)}</g></g>
    <g class="skyline">${skyline(21)}</g>
    ${bush(330, 752, 31)}${bush(1240, 754, 33)}${bush(760, 758, 35)}
    ${ground(41)}
    ${tree(150, 790, 1, 51)}
    ${tree(1470, 792, 0.82, 53)}
  </svg>`;
  // Falling petals (plain divs so they fall across the whole viewport)
  const r = rng(77);
  let petals = '';
  for (let i = 0; i < 26; i++) {
    const size = 6 + Math.floor(r() * 3) * 2;
    petals += `<span class="petal" style="left:${(r() * 100).toFixed(1)}vw;width:${size}px;height:${size}px;` +
      `animation-duration:${(9 + r() * 10).toFixed(1)}s;animation-delay:-${(r() * 18).toFixed(1)}s;` +
      `--sway:${(40 + r() * 120).toFixed(0)}px"></span>`;
  }
  el.innerHTML = svg + petals;
}
