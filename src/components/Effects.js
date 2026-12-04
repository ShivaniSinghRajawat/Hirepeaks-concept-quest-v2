/* Effects.js — confetti, and the garden companion (the growing plant).

   The plant is the game's positive-reinforcement loop:
   - every correct answer grows it one step; a wrong answer makes it droop one step
     (never below zero), with an encouraging message either way;
   - at MAX_GROWTH it reaches full bloom: a full-screen celebration plays, that flower
     is planted in the garden FOREVER (wrong answers can't remove it), it decorates
     the question card, and a new seedling starts;
   - consecutive correct answers make the card's flowers richer (renderFlora);
   - the sprout has four hearts: a miss costs one, a correct answer restores one;
     at zero hearts the current sprout dies (a short farewell animation) and a
     fresh seed is planted. Bloomed flowers are never lost.                        */

const CONFETTI_COLORS = ['#2563EB', '#7C3AED', '#16A34A', '#D97706', '#DC2626', '#FBBF24', '#FF9EC0'];

export function confetti(big = false) {
  const count = big ? 140 : 32;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    const size = 6 + Math.random() * (big ? 10 : 6);
    p.style.width = size + 'px';
    p.style.height = size * (Math.random() < 0.4 ? 1 : 0.5) + 'px';
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    p.style.setProperty('--cx', (Math.random() * 160 - 80) + 'px');
    p.style.setProperty('--cr', (Math.random() * 720 - 360) + 'deg');
    p.style.animationDuration = (big ? 2.2 : 1.3) + Math.random() * (big ? 1.6 : 0.7) + 's';
    p.style.animationDelay = Math.random() * (big ? 0.8 : 0.15) + 's';
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 5000);
  }
}

/* ---------- The plant ---------- */
export const MAX_GROWTH = 20;

export function stageOf(g) {
  if (g >= MAX_GROWTH) return 'Full bloom';
  if (g >= 16) return 'Budding';
  if (g >= 12) return 'Leafy plant';
  if (g >= 7) return 'Sapling';
  if (g >= 3) return 'Sprout';
  return 'Seedling';
}

/* Each bloom is a different flower. The plant on screen is variety (garden % 5). */
export const VARIETIES = [
  { name: 'Sakura Rose',    petal: '#FF7FAE', light: '#FFB7D0', core: '#FFD43B' },
  { name: 'Sunny Marigold', petal: '#FF9F1C', light: '#FFD27A', core: '#8A4B00' },
  { name: 'Bluebell',       petal: '#4C8DF6', light: '#A9CBFF', core: '#FFF3B0' },
  { name: 'Violet Star',    petal: '#9B5DE5', light: '#D0B3FF', core: '#FFD43B' },
  { name: 'Scarlet Poppy',  petal: '#E5484D', light: '#FF9A9E', core: '#2B2B2B' }
];
export const varietyOf = (n) => VARIETIES[((n % VARIETIES.length) + VARIETIES.length) % VARIETIES.length];

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const GROW_LINES = [
  "Yes! I felt that one — I just grew a little.",
  "That's pure sunshine to me. Keep going!",
  "Roots deeper, leaves wider. Lovely work.",
  "You're on it — I'm stretching taller!",
  "Another right answer, another new leaf.",
  "You really know this. I can feel it in my stem."
];
const WITHER_LINES = [
  "A little droop — but my roots are still strong. We'll get the next one.",
  "Wrong answers are just rain. And rain helps me grow too.",
  "Shake it off — every expert sprout wilted a few times first.",
  "No worries. Read the explanation and I'll perk right back up.",
  "That one was tricky. Now we both know it better."
];
export const plantLines = {
  idle: "Hi! Every right answer helps me grow. Let's bloom together.",
  grow: () => pick(GROW_LINES),
  wither: () => pick(WITHER_LINES),
  streak: (n) => `${n} in a row! I'm growing faster than ever.`,
  stage: (s) => `Look at me — I just became a ${s.toLowerCase()}!`,
  bloom: "FULL BLOOM! You grew a whole flower. It's in your garden forever — let's grow another!",
  bloomSafe: "Don't worry — a bloomed flower never wilts. It's yours to keep.",
  hurt: (left) => left <= 1
    ? "I'm down to my last heart… one more miss and I won't make it. Try the hint first!"
    : "Ouch, that cost me a heart. A right answer will give it back.",
  reborn: "A fresh seed is in the pot. Every gardener loses a sprout sometimes — let's grow this one tall."
};

const px = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;

export function plantSvg(g, v = VARIETIES[0]) {
  const G1 = '#3FB950', G2 = '#2A8F3C', G3 = '#7ADB86',
        POT = '#D9773F', POT_L = '#EE9A62', POT_D = '#B55A28', SOIL = '#5C4327',
        INK = '#3B2416', CHEEK = '#FF9EB0', PINK = v.petal, PINK_L = v.light, GOLD = v.core;
  let a = '';
  // pot with a friendly face
  a += px(11, 50, 26, 3, POT_L);
  a += px(13, 53, 22, 10, POT);
  a += px(13, 53, 3, 10, POT_L);
  a += px(32, 53, 3, 10, POT_D);
  a += px(15, 63, 18, 1, POT_D);
  a += px(13, 49, 22, 1, SOIL);
  a += px(19, 56, 2, 2, INK) + px(27, 56, 2, 2, INK);             // eyes
  a += px(21, 59, 1, 1, INK) + px(22, 60, 4, 1, INK) + px(26, 59, 1, 1, INK); // smile
  a += px(16, 58, 2, 1, CHEEK) + px(30, 58, 2, 1, CHEEK);         // cheeks

  if (g <= 0) { // a seed, waiting
    a += px(23, 47, 2, 2, '#8A6A3A');
    return a;
  }
  // stem
  const stemH = Math.min(36, Math.round(g * 1.8));
  const topY = 49 - stemH;
  const xAt = (i) => 23 + ((Math.floor(i / 6) % 2) ? 1 : 0);
  for (let i = 0; i < stemH; i++) a += px(xAt(i), 48 - i, 2, 1, i % 4 === 0 ? G2 : G1);
  // leaves — a new pair every few steps, bigger lower down
  const leafCount = Math.floor(stemH / 5);
  for (let i = 0; i < leafCount; i++) {
    const y = 46 - i * 5 - 2, x = xAt(48 - y);
    const big = i < leafCount - 2 ? 1 : 0;
    if (i % 2 === 0) {
      a += px(x - 5 - big, y, 5 + big, 2, G1) + px(x - 7 - big, y - 1, 4, 2, G3) + px(x - 4, y + 2, 3, 1, G2);
    } else {
      a += px(x + 2, y, 5 + big, 2, G1) + px(x + 5 + big, y - 1, 4, 2, G3) + px(x + 3, y + 2, 3, 1, G2);
    }
  }
  const tx = xAt(stemH - 1);
  if (g >= MAX_GROWTH) {
    // full flower
    const cx = tx - 1, cy = topY - 5;
    a += px(cx, cy - 4, 4, 4, PINK) + px(cx, cy + 4, 4, 4, PINK) + px(cx - 4, cy, 4, 4, PINK) + px(cx + 4, cy, 4, 4, PINK);
    a += px(cx - 3, cy - 3, 3, 3, PINK_L) + px(cx + 4, cy - 3, 3, 3, PINK_L) + px(cx - 3, cy + 4, 3, 3, PINK_L) + px(cx + 4, cy + 4, 3, 3, PINK_L);
    a += px(cx, cy, 4, 4, GOLD) + px(cx + 1, cy + 1, 1, 1, '#FFF3B0');
    // two side blossoms
    a += px(tx - 9, topY + 9, 3, 3, PINK_L) + px(tx - 8, topY + 10, 1, 1, GOLD);
    a += px(tx + 8, topY + 14, 3, 3, PINK_L) + px(tx + 9, topY + 15, 1, 1, GOLD);
  } else if (g >= 16) {
    a += px(tx - 1, topY - 4, 4, 4, PINK) + px(tx, topY - 5, 2, 1, PINK_L) + px(tx - 1, topY - 1, 4, 1, G2);
  } else if (g >= 12) {
    a += px(tx - 1, topY - 3, 4, 3, G2) + px(tx, topY - 4, 2, 1, G3);
  } else {
    a += px(tx - 3, topY - 1, 3, 2, G3) + px(tx + 2, topY - 2, 3, 2, G3);
  }
  return a;
}

export function flowerSvg(v, cls = 'mini-flower') {
  return `<svg class="${cls}" viewBox="0 0 11 11" shape-rendering="crispEdges" aria-hidden="true">
  <rect x="4" y="0" width="3" height="4" fill="${v.petal}"/><rect x="4" y="7" width="3" height="4" fill="${v.petal}"/>
  <rect x="0" y="4" width="4" height="3" fill="${v.petal}"/><rect x="7" y="4" width="4" height="3" fill="${v.petal}"/>
  <rect x="1" y="1" width="3" height="3" fill="${v.light}"/><rect x="7" y="1" width="3" height="3" fill="${v.light}"/>
  <rect x="1" y="7" width="3" height="3" fill="${v.light}"/><rect x="7" y="7" width="3" height="3" fill="${v.light}"/>
  <rect x="4" y="4" width="3" height="3" fill="${v.core}"/></svg>`;
}
const LEAF = `<svg class="flora-leaf" viewBox="0 0 8 5" shape-rendering="crispEdges" aria-hidden="true">
  <rect x="0" y="2" width="6" height="2" fill="#3FB950"/><rect x="2" y="1" width="5" height="2" fill="#7ADB86"/><rect x="1" y="4" width="3" height="1" fill="#2A8F3C"/></svg>`;

/* Render the garden companion panel.
   state: { plant, garden }   opts: { pulse: 'grow' | 'wither' | 'bloom' | null, message } */
export function renderGarden(el, state, opts = {}) {
  const g = Math.max(0, Math.min(MAX_GROWTH, state.plant));
  const stage = stageOf(g);
  const pct = Math.round((g / MAX_GROWTH) * 100);
  const total = state.garden || 0;
  const shown = Math.min(total, 12);
  const extra = total - shown;
  const variety = varietyOf(g >= MAX_GROWTH ? total - 1 : total);
  const wilt = g >= MAX_GROWTH ? 0 : Math.min(3, state.wilt || 0);
  const flowers = Array.from({ length: shown }, (_, i) => flowerSvg(varietyOf(total - shown + i))).join('');
  const sparks = (opts.pulse === 'grow' || opts.pulse === 'bloom')
    ? Array.from({ length: opts.pulse === 'bloom' ? 9 : 5 }, (_, i) =>
        `<span class="spark" style="left:${15 + Math.random() * 70}%;top:${10 + Math.random() * 55}%;animation-delay:${(i * 0.07).toFixed(2)}s">✦</span>`).join('')
    : '';
  el.innerHTML = `
    <div class="garden-title">Your sprout</div>
    <div class="garden-plant">
      <svg class="plant-svg wilt-${wilt}" viewBox="0 0 48 64" shape-rendering="crispEdges" role="img" aria-label="Your plant: ${stage}">${plantSvg(g, variety)}</svg>
      ${g >= MAX_GROWTH ? '' : '<div class="garden-goal">bloom line</div>'}
      ${sparks}
    </div>
    <div class="garden-info">
      <div class="garden-stage">${stage} <span class="garden-variety">· ${variety.name}</span></div>
      <div class="garden-health" aria-label="Plant health">${[0, 1, 2, 3].map(i => `<span class="heart${i < 4 - wilt ? ' on' : ''}">♥</span>`).join('')}</div>
      <div class="garden-meter" aria-hidden="true"><span style="width:${pct}%"></span></div>
      <div class="garden-count">${g >= MAX_GROWTH ? 'A new seed is waiting!' : `${g} / ${MAX_GROWTH} to full bloom`}</div>
      <div class="garden-bubble">${opts.message || plantLines.idle}</div>
      <div class="garden-row">${flowers}${extra > 0 ? `<span class="garden-extra">+${extra}</span>` : ''}</div>
      <div class="garden-caption">${state.garden ? `Garden: ${state.garden} bloom${state.garden === 1 ? '' : 's'} — yours to keep` : 'Bloom a flower to start your garden'}</div>
    </div>`;
  el.classList.remove('grow', 'wither', 'bloom', 'death');
  if (opts.pulse) { void el.offsetWidth; el.classList.add(opts.pulse); }
}

/* ---------- Flowers on the question card ----------
   Once a flower has bloomed, it decorates the card. The current streak of correct
   answers decides how rich the decoration is:
   tier 1 (streak 0-2) one flower · tier 2 (3-5) a small spray · tier 3 (6-9) a garland
   · tier 4 (10+) a full garland with sparkles.                                        */
export function floraTier(state) {
  if (!state.garden) return 0;
  const s = state.streak || 0;
  return s >= 10 ? 4 : s >= 6 ? 3 : s >= 3 ? 2 : 1;
}
let lastTier = 0;
export function renderFlora(el, state) {
  if (!el) return;
  const tier = floraTier(state);
  if (!tier) { el.innerHTML = ''; el.dataset.tier = '0'; lastTier = 0; return; }
  const total = state.garden;
  const last = varietyOf(total - 1);
  const mix = (i) => (tier >= 3 ? varietyOf(total - 1 - (i % Math.min(total, VARIETIES.length))) : last);
  // positions are % from the right edge of the card; size in px
  const SPOTS = {
    1: [[3, 34]],
    2: [[3, 36], [12, 24], [20, 20]],
    3: [[3, 38], [12, 26], [21, 30], [31, 22], [41, 26], [52, 20], [94, 30]],
    4: [[3, 42], [11, 28], [19, 34], [28, 24], [37, 32], [46, 24], [55, 30], [64, 22], [73, 28], [82, 24], [94, 38]]
  }[tier];
  const fresh = tier > lastTier;
  let html = `<span class="flora-vine t${tier}"></span>`;
  SPOTS.forEach(([right, size], i) => {
    html += `<span class="flora-item${fresh ? ' pop' : ''}" style="right:${right}%;width:${size}px;height:${size}px;animation-delay:${(i * 0.06).toFixed(2)}s">${flowerSvg(mix(i), 'flora-flower')}</span>`;
    if (tier >= 2 && i % 2 === 0) html += `<span class="flora-item leaf${fresh ? ' pop' : ''}" style="right:${right + 5}%;width:18px;height:11px;top:26px;animation-delay:${(i * 0.06 + 0.05).toFixed(2)}s">${LEAF}</span>`;
  });
  if (tier === 4) {
    html += Array.from({ length: 7 }, (_, i) =>
      `<span class="flora-spark" style="right:${6 + i * 13}%;animation-delay:${(i * 0.35).toFixed(2)}s">✦</span>`).join('');
  }
  el.innerHTML = html;
  el.dataset.tier = String(tier);
  el.setAttribute('title', tier === 4 ? 'Full garland — 10+ in a row!' : 'Your bloomed flowers. Keep a streak going to grow the garland.');
  lastTier = tier;
}

/* ---------- Full-screen moments ---------- */
function overlay(cls, inner, ms) {
  document.querySelectorAll('.moment').forEach(n => n.remove());
  const o = document.createElement('div');
  o.className = `moment ${cls}`;
  o.setAttribute('role', 'status');
  o.innerHTML = inner;
  const close = () => { o.classList.add('out'); setTimeout(() => o.remove(), 450); };
  o.addEventListener('click', close);
  document.body.appendChild(o);
  setTimeout(close, ms);
  return o;
}

/* The big one: a flower has fully bloomed. */
export function bloomCelebration(variety, count) {
  const petals = Array.from({ length: 46 }, (_, i) => {
    const ang = (i / 46) * Math.PI * 2 + Math.random() * 0.3;
    const dist = 28 + Math.random() * 34;
    const size = 8 + Math.floor(Math.random() * 3) * 4;
    return `<span class="burst-petal" style="--bx:${(Math.cos(ang) * dist).toFixed(1)}vmin;--by:${(Math.sin(ang) * dist).toFixed(1)}vmin;` +
      `--br:${Math.floor(Math.random() * 720 - 360)}deg;width:${size}px;height:${size}px;` +
      `background:${Math.random() < 0.6 ? variety.petal : variety.light};animation-delay:${(0.55 + Math.random() * 0.5).toFixed(2)}s"></span>`;
  }).join('');
  const sparks = Array.from({ length: 14 }, () =>
    `<span class="moment-spark" style="left:${8 + Math.random() * 84}%;top:${8 + Math.random() * 70}%;animation-delay:${(0.4 + Math.random() * 1.8).toFixed(2)}s">✦</span>`).join('');
  overlay('bloom-moment', `
    <div class="moment-rays"></div>
    ${sparks}
    <div class="moment-stage">
      ${petals}
      <svg class="moment-plant" viewBox="0 0 48 64" shape-rendering="crispEdges" aria-hidden="true">${plantSvg(MAX_GROWTH, variety)}</svg>
      ${flowerSvg(variety, 'moment-flower')}
    </div>
    <div class="moment-text">
      <div class="moment-title">Full bloom!</div>
      <div class="moment-sub">You grew a <b>${variety.name}</b> — flower #${count} in your garden.</div>
      <div class="moment-note">It now decorates your question card. Keep a streak going and the garland grows.</div>
    </div>`, 4200);
  confetti(true);
  setTimeout(() => confetti(true), 700);
}

/* The sad one: the sprout took too many hits. Short, gentle, and it ends with a new seed. */
export function wiltFarewell(growth, variety, gardenCount) {
  const leaves = Array.from({ length: 10 }, (_, i) =>
    `<span class="fall-leaf" style="left:${38 + Math.random() * 24}%;--fx:${(Math.random() * 40 - 20).toFixed(0)}vmin;` +
    `animation-delay:${(0.5 + i * 0.12).toFixed(2)}s;background:${i % 3 ? '#B8A15A' : '#8A6A3A'}"></span>`).join('');
  overlay('wilt-moment', `
    <div class="moment-stage">
      ${leaves}
      <svg class="moment-plant dying" viewBox="0 0 48 64" shape-rendering="crispEdges" aria-hidden="true">${plantSvg(Math.max(4, growth), variety)}</svg>
      <svg class="moment-plant seedling" viewBox="0 0 48 64" shape-rendering="crispEdges" aria-hidden="true">${plantSvg(1, variety)}</svg>
    </div>
    <div class="moment-text">
      <div class="moment-title">Your sprout wilted…</div>
      <div class="moment-sub">It ran out of hearts. But look — a <b>fresh seed</b> is already in the pot.</div>
      <div class="moment-note">${gardenCount ? `Your ${gardenCount} bloomed flower${gardenCount === 1 ? ' is' : 's are'} safe in the garden.` : 'Read the explanation, take the next one slowly, and it will grow back.'}</div>
    </div>`, 3800);
}
