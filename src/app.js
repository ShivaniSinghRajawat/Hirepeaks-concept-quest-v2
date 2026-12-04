/* app.js — main game state, adaptive engine, and routing.
   Data-driven: all questions load from /data/ (style-guide.md, Golden Rules).

   Engine summary:
   - Every concept opens with an ELI-12 explainer screen (analogy + visual + examples).
     Three wrong answers in the same concept bring the explainer back before the retry.
   - Levels 1→5; a level is cleared when EVERY concept that has questions at that level
     is answered correctly at it (a concept with no questions at a level is skipped there).
   - Level 3 needs two clears where a deep scenario exists (standard + deep); concepts
     without a deep question clear with one. Any Level 3 miss resets that concept's L3.
   - Three wrong answers IN A ROW send the player back to the previous level: the missed
     concepts must be re-cleared there before climbing again.
   - A miss queues: prerequisites (Level 1, lesson shown) → lower levels of the same
     concept → a retry at the missed level. It also costs XP and withers the plant.
   - XP: gain (6 + 4×level) + streak bonus; a miss costs (3 + 2×level); a hint costs 2.
   - The plant grows with correct answers; a full bloom plays a full-screen celebration
     and decorates the question card. Too many hits and the sprout dies (new seed follows).
   - The world theme changes per level; after all five levels: endless review.        */

import { renderStats, renderProgress, startTimezoneClock, icon } from './components/Header.js';
import { renderQuizCard } from './components/QuizCard.js';
import { renderFeedback, esc } from './components/FeedbackBanner.js';
import { renderSummary } from './components/SummaryScreen.js';
import { renderExplainer } from './components/ExplainerScreen.js';
import { confetti, renderGarden, renderFlora, plantLines, stageOf, MAX_GROWTH, varietyOf, bloomCelebration, wiltFarewell } from './components/Effects.js';
import { buildScene } from './components/Scene.js';

const SAVE_KEY = 'hirepeaks-concept-quest-v3';

let META = null;
let BANK = {};
let IDS = [];
let LEVEL_NAMES = {};
const MAX_LEVEL = 5;
const LEVELS = [1, 2, 3, 4, 5];
const MISS_LIMIT = 3;   // wrong answers in a row before dropping a level
const WILT_LIMIT = 4;   // the sprout has four hearts: a miss costs one, a correct answer restores one

let S = null;
let cur = null;
let mode = 'loading'; // 'question' | 'summary' | 'explainer' | 'loading'
let pendingItem = null;

const $ = (sel) => document.querySelector(sel);

/* ---------- persistence ---------- */
const freshState = () => ({
  level: 1, prog: {}, l3: {}, queue: [],
  xp: 0, streak: 0, best: 0,
  lastAsked: {}, lastQ: {},
  seenEx: {}, needEx: {}, wrongCount: {},
  plant: 3, garden: 0, wilt: 0,
  missRun: 0, missIds: [], demoted: null,
  endless: false, won: false
});
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
function load() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }

/* ---------- helpers ---------- */
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function shuffleIndexes(n) {
  const idx = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}
const depth = (id) => BANK[id].prereqs.length ? 1 + Math.max(...BANK[id].prereqs.map(depth)) : 0;
const hasQ = (id, lv) => (BANK[id].questions[lv] || []).length > 0;
const cleared = (id, lv) => !hasQ(id, lv) || (S.prog[id] || 0) >= lv;
const topLevel = (id) => Math.max(...LEVELS.filter(l => hasQ(id, l)));
const hasDeep = (id) => (BANK[id].questions[3] || []).some(q => q.deep);
const l3Needed = (id) => hasDeep(id) ? 2 : 1;
const qKey = (it) => `${it.id}:${it.level}:${it.retry ? 'r' : 'b'}`;
function enqueue(item) { if (!S.queue.some(x => qKey(x) === qKey(item))) S.queue.unshift(item); }

/* ---------- theme ---------- */
function applyTheme() {
  document.body.dataset.theme = S.endless ? 'endless' : `l${S.level}`;
}

/* ---------- engine ---------- */
function pendingAtLevel(lv) { return IDS.filter(id => hasQ(id, lv) && (S.prog[id] || 0) < lv); }
/* The game level is always the lowest level that still has something to clear. */
function lowestPendingLevel() { return LEVELS.find(lv => pendingAtLevel(lv).length) || null; }

function nextItem() {
  if (S.queue.length) return S.queue.shift();
  if (S.endless) {
    const oldest = [...IDS].sort((a, b) => (S.lastAsked[a] || 0) - (S.lastAsked[b] || 0)).slice(0, 6);
    const id = pick(oldest);
    return { id, level: pick(LEVELS.filter(l => hasQ(id, l))), endless: true };
  }
  const pend = pendingAtLevel(S.level);
  if (!pend.length) return null;
  const ready = pend.filter(id => BANK[id].prereqs.every(p => cleared(p, S.level)));
  const pool = ready.length ? ready : pend;
  const minD = Math.min(...pool.map(depth));
  return { id: pick(pool.filter(id => depth(id) === minD)), level: S.level };
}

function pickQuestion(item) {
  const c = BANK[item.id];
  let qs = hasQ(item.id, item.level) ? c.questions[item.level] : c.questions[LEVELS.find(l => hasQ(item.id, l))];
  if (item.level === 3 && !item.endless && hasDeep(item.id)) {
    const wantDeep = (S.l3[item.id] || 0) >= 1;
    const subset = qs.filter(q => wantDeep ? q.deep : !q.deep);
    if (subset.length) qs = subset;
  }
  const alt = qs.filter(q => q.question !== S.lastQ[item.id]);
  return pick(alt.length ? alt : qs);
}

function qidOf(id, level, q) {
  const i = (BANK[id].questions[level] || []).indexOf(q);
  return `${id}-L${level}-${i + 1}`;
}

function bannerFor(item, q) {
  const c = BANK[item.id];
  if (item.building) return `Building block for "${BANK[item.parent].title}" — let's make this solid first.`;
  if (item.stepdown) return `Stepping down a level on "${c.title}" to rebuild it.`;
  if (item.retry) return `Back to "${c.title}" at Level ${item.level}. You've got the foundation now.`;
  if (item.endless) return `Endless review — keeping every concept sharp.`;
  if (item.level === 3 && (S.l3[item.id] || 0) === 1 && q.deep)
    return `Deep mastery check for "${c.title}" — pass this and the concept is truly yours.`;
  return '';
}

/* ---------- scrolling ---------- */
let booted = false; // don't auto-scroll on the very first screen — let players see the title first
function showStageTop() {
  if (!booted) return;
  const r = $('#stage').getBoundingClientRect();
  if (r.top < 0 || r.top > window.innerHeight * 0.55) {
    window.scrollTo({ top: window.scrollY + r.top - 12, behavior: 'smooth' });
  }
}
function showFeedback() {
  const fb = document.querySelector('.feedback-banner');
  if (fb) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ---------- the garden companion ---------- */
function growPlant() {
  if (S.plant >= MAX_GROWTH) S.plant = 2;           // last flower is in the garden; a new seedling starts
  const before = stageOf(S.plant);
  S.plant += 1;
  S.wilt = Math.max(0, (S.wilt || 0) - 1);
  if (S.plant >= MAX_GROWTH) {
    S.wilt = 0;
    S.garden = (S.garden || 0) + 1;
    return { pulse: 'bloom', message: plantLines.bloom, variety: varietyOf(S.garden - 1) };
  }
  const after = stageOf(S.plant);
  if (after !== before) return { pulse: 'grow', message: plantLines.stage(after) };
  if ([3, 5, 10, 15, 20].includes(S.streak)) return { pulse: 'grow', message: plantLines.streak(S.streak) };
  return { pulse: 'grow', message: plantLines.grow() };
}
function witherPlant() {
  if (S.plant >= MAX_GROWTH) return { pulse: 'wither', message: plantLines.bloomSafe }; // blooms never wilt
  const before = S.plant;
  S.plant = Math.max(0, S.plant - 1);
  S.wilt = (S.wilt || 0) + 1;
  if (S.wilt >= WILT_LIMIT) {                        // out of hearts: this sprout dies, a new seed starts
    S.plant = 1;
    S.wilt = 0;
    return { pulse: 'death', message: plantLines.reborn, diedAt: before, variety: varietyOf(S.garden || 0) };
  }
  if (S.wilt >= 1) return { pulse: 'wither', message: plantLines.hurt(WILT_LIMIT - S.wilt) };
  return { pulse: 'wither', message: plantLines.wither() };
}

/* ---------- presenting ---------- */
function present(item, skipExplainer = false) {
  if (item === null) return showSummary();
  const id = item.id;
  if (!skipExplainer && (!S.seenEx[id] || S.needEx[id])) {
    mode = 'explainer';
    pendingItem = item;
    const reason = S.seenEx[id] ? 'remedial' : 'new';
    S.seenEx[id] = true;
    S.needEx[id] = false;
    save();
    renderExplainer($('#stage'), BANK[id], reason, () => present(pendingItem, true));
    renderAll();
    showStageTop();
    return;
  }
  mode = 'question';
  const q = pickQuestion(item);
  const order = shuffleIndexes(q.options.length);
  cur = {
    item, q,
    options: order.map(i => q.options[i]),
    correctIndex: order.indexOf(q.correctIndex),
    answered: false, selectedIndex: null,
    hintShown: false, exampleShown: false, feedback: null
  };
  draw();
  save();
  showStageTop();
}

function draw() {
  const stage = $('#stage');
  const c = BANK[cur.item.id];
  const slot = renderQuizCard(stage, {
    banner: bannerFor(cur.item, cur.q),
    lessonVisible: !!(cur.item.building || cur.item.retry || cur.item.stepdown),
    lesson: c.lesson,
    moduleTitle: META.modules[c.moduleIndex].title,
    conceptTitle: c.title,
    level: cur.item.level,
    levelName: LEVEL_NAMES[cur.item.level],
    deep: !!cur.q.deep,
    qid: qidOf(cur.item.id, cur.item.level, cur.q),
    question: cur.q.question,
    options: cur.options,
    answered: cur.answered,
    selectedIndex: cur.selectedIndex,
    correctIndex: cur.correctIndex,
    hintShown: cur.hintShown,
    hint: `Hint: ${cur.q.hint}`,
    exampleShown: cur.exampleShown,
    example: `Example: ${c.example}`
  }, {
    onAnswer: answer,
    onHint: () => {
      if (cur.answered || cur.hintShown) return;
      cur.hintShown = true;
      S.xp = Math.max(0, S.xp - 2);
      save(); draw();
    },
    onExplain: () => {
      mode = 'explainer';
      renderExplainer($('#stage'), c, 'manual', () => { mode = 'question'; draw(); });
    }
  });
  renderFeedback(slot, cur.feedback, advance);
  renderAll();
}

/* ---------- moving on (a pending level drop is shown first) ---------- */
function advance() {
  if (S.demoted) {
    const info = S.demoted;
    S.demoted = null;
    save();
    mode = 'summary';
    applyTheme();
    renderSummary($('#stage'), 'demote', info, () => present(nextItem()));
    renderAll();
    showStageTop();
    return;
  }
  present(nextItem());
}

/* Three misses in a row: drop to the previous level and re-clear the missed concepts there. */
function dropLevel() {
  const from = S.level;
  const target = from - 1;
  const ids = [...new Set(S.missIds)];
  const names = [];
  ids.forEach(id => {
    const lv = [...LEVELS].reverse().find(l => l <= target && hasQ(id, l));
    if (!lv) return;
    S.prog[id] = Math.min(S.prog[id] || 0, lv - 1);
    if (lv <= 3) S.l3[id] = 0;
    S.needEx[id] = true;                 // re-read the simple explanation first
    names.push(BANK[id].title);
  });
  S.queue = [];
  S.missRun = 0;
  S.missIds = [];
  const to = lowestPendingLevel() || target;
  if (to >= from) return false;
  S.level = to;
  S.demoted = { from, to, toName: LEVEL_NAMES[to], names };
  return true;
}

/* ---------- answering ---------- */
function answer(i) {
  if (!cur || cur.answered || mode !== 'question') return;
  cur.answered = true;
  cur.selectedIndex = i;
  const item = cur.item, id = item.id, c = BANK[id];
  const correct = i === cur.correctIndex;
  S.lastAsked[id] = Date.now();
  S.lastQ[id] = cur.q.question;

  if (correct) {
    S.streak += 1;
    S.missRun = 0;
    S.missIds = [];
    S.best = Math.max(S.best, S.streak);
    const plantFx = growPlant();
    const gain = (6 + 4 * item.level) + 2 * Math.min(S.streak, 5);
    S.xp += gain;
    let milestone = '';
    if (!item.building && !item.stepdown && !item.endless) {
      if (item.level === 3 && (S.prog[id] || 0) < 3) {
        S.l3[id] = (S.l3[id] || 0) + 1;
        if (S.l3[id] >= l3Needed(id)) { S.prog[id] = 3; milestone = `${c.title} — Level 3 fully cleared`; }
        else milestone = `Expert check 1 of 2 passed — the deep scenario for "${c.title}" is still ahead.`;
      } else if ((S.prog[id] || 0) < item.level) {
        S.prog[id] = item.level;
        milestone = `${c.title} — Level ${item.level} cleared`;
      }
    }
    cur.feedback = {
      ok: true,
      verdict: `Correct! +${gain} XP${S.streak >= 3 ? ` · ${S.streak} in a row` : ''}`,
      bodyHtml: esc(cur.q.why),
      milestone
    };
    confetti(false);
    save();
    draw();
    renderGarden($('#garden'), S, plantFx);
    if (plantFx.pulse === 'bloom') bloomCelebration(plantFx.variety, S.garden);
    showFeedback();
  } else {
    S.streak = 0;
    S.missRun = (S.missRun || 0) + 1;
    S.missIds = [...(S.missIds || []), id].slice(-MISS_LIMIT);
    const plantFx = witherPlant();
    const pen = 3 + 2 * item.level;
    S.xp = Math.max(0, S.xp - pen);
    if (item.level === 3) S.l3[id] = 0;
    S.wrongCount[id] = (S.wrongCount[id] || 0) + 1;
    let explainNote = '';
    if (S.wrongCount[id] >= 3) {
      S.wrongCount[id] = 0;
      S.needEx[id] = true;
      explainNote = ` We'll walk through "${c.title}" from scratch before the next try.`;
    }
    enqueue({ id, level: item.level, retry: true, endless: item.endless });
    for (let lv = item.level - 1; lv >= 1; lv--) if (hasQ(id, lv)) enqueue({ id, level: lv, stepdown: true });
    [...c.prereqs].reverse().forEach(p => enqueue({ id: p, level: 1, building: true, parent: id }));
    const plan = (c.prereqs.length || item.level > 1)
      ? `Let's rebuild the foundation under this — basics first, then back up to this exact level.`
      : `Let's look at it again — the lesson is one click away, and this question returns until it's yours.`;
    let runNote = '';
    if (!item.endless && S.level > 1) {
      if (S.missRun >= MISS_LIMIT) {
        if (dropLevel()) runNote = `<br><b>${esc(`That's ${MISS_LIMIT} misses in a row — we're stepping back to Level ${S.level} to rebuild before climbing again.`)}</b>`;
      } else if (S.missRun === MISS_LIMIT - 1) {
        runNote = `<br><b>${esc(`Careful: one more miss in a row sends you back to Level ${S.level - 1}. Use the hint or the lesson first.`)}</b>`;
      }
    } else if (S.missRun >= MISS_LIMIT) { S.missRun = 0; S.missIds = []; }
    cur.feedback = {
      ok: false,
      verdict: `Not quite · −${pen} XP`,
      bodyHtml: `The answer: <i>${esc(cur.q.options[cur.q.correctIndex])}</i><br>${esc(cur.q.why)}<br>${esc(plan + explainNote)}`
        + (item.level === 3 && hasDeep(id) ? `<br>${esc('(Level 3 mastery resets: both the standard and the deep check must be passed again.)')}` : '')
        + runNote,
      milestone: ''
    };
    cur.exampleShown = true;
    save();
    draw();
    renderGarden($('#garden'), S, plantFx);
    if (plantFx.pulse === 'death') wiltFarewell(plantFx.diedAt, plantFx.variety, S.garden || 0);
    showFeedback();
    const stage = $('#stage');
    stage.classList.remove('jolt');
    void stage.offsetWidth;
    stage.classList.add('jolt');
    setTimeout(() => stage.classList.remove('jolt'), 400);
  }
}

/* ---------- summary screens ---------- */
function showSummary() {
  mode = 'summary';
  const stage = $('#stage');
  const nextLv = lowestPendingLevel();
  if (nextLv) {
    const clearedLevel = S.level;
    S.level = nextLv;
    save();
    applyTheme();
    confetti(true);
    renderSummary(stage, 'levelup', {
      clearedLevel, clearedName: LEVEL_NAMES[clearedLevel],
      nextLevel: S.level, nextName: LEVEL_NAMES[S.level]
    }, () => present(nextItem()));
  } else if (!S.won) {
    S.won = true;
    S.endless = true;
    save();
    applyTheme();
    confetti(true);
    setTimeout(() => confetti(true), 900);
    renderSummary(stage, 'victory', { xp: S.xp, best: S.best }, () => present(nextItem()));
  } else {
    S.endless = true;
    applyTheme();
    present(nextItem());
  }
  renderAll();
  if (mode === 'summary') showStageTop();
}

/* ---------- header, progress, mastery map ---------- */
function renderAll() {
  renderStats($('#stats'), S, LEVEL_NAMES);
  const done = IDS.filter(id => cleared(id, S.level)).length;
  renderProgress($('#progress'), done, IDS.length, S, LEVEL_NAMES);
  renderMap();
  renderFlora($('#flora'), S);
  applyTheme();
}

function renderMap() {
  const el = $('#map');
  el.innerHTML = '';
  META.modules.forEach((mod, mi) => {
    const group = IDS.filter(id => BANK[id].moduleIndex === mi).sort((a, b) => depth(a) - depth(b));
    if (!group.length) return;
    const g = document.createElement('div');
    g.className = 'module-group';
    g.innerHTML = `<h3>${esc(mod.title)}</h3>`;
    const grid = document.createElement('div');
    grid.className = 'concept-grid';
    group.forEach(id => {
      const p = S.prog[id] || 0;
      const node = document.createElement('div');
      node.className = 'concept-node'
        + (p >= topLevel(id) ? ' done' : (cur && mode === 'question' && cur.item.id === id ? ' active' : ''));
      const pipFor = (l) => {
        if (!hasQ(id, l)) return '<span class="pip na" title="No questions at this level"></span>';
        if (p >= l) return '<span class="pip on"></span>';
        if (l === 3 && hasDeep(id) && (S.l3[id] || 0) === 1) return '<span class="pip half"></span>';
        return '<span class="pip"></span>';
      };
      node.innerHTML = `${esc(BANK[id].title)}<div class="pip-row">${LEVELS.map(pipFor).join('')}</div>`;
      grid.appendChild(node);
    });
    g.appendChild(grid);
    el.appendChild(g);
  });
}

/* ---------- wiring ---------- */
function wireGlobal() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
    if (mode !== 'question' || !cur) return;
    if (/^[1-4]$/.test(e.key) && !cur.answered && cur.options[+e.key - 1] !== undefined) answer(+e.key - 1);
  });

  const drawer = $('#drawer'), backdrop = $('#drawerBackdrop'), toggle = $('#mapToggle');
  const openDrawer = () => { drawer.classList.add('open'); backdrop.classList.add('open'); toggle.setAttribute('aria-expanded', 'true'); };
  function closeDrawer() { drawer.classList.remove('open'); backdrop.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
  window.closeDrawer = closeDrawer;
  toggle.addEventListener('click', () => drawer.classList.contains('open') ? closeDrawer() : openDrawer());
  backdrop.addEventListener('click', closeDrawer);
  $('#drawerClose').addEventListener('click', closeDrawer);

  let armed = false;
  const resetBtn = $('#reset');
  resetBtn.addEventListener('click', () => {
    if (!armed) {
      armed = true;
      resetBtn.innerHTML = `${icon('refresh')} Click again to confirm reset`;
      setTimeout(() => { armed = false; resetBtn.innerHTML = `${icon('refresh')} Reset progress`; }, 3000);
      return;
    }
    S = freshState();
    save();
    renderGarden($('#garden'), S);
    present(nextItem());
  });
}

/* ---------- boot ---------- */
async function loadData() {
  const metaRes = await fetch('data/modules.json');
  if (!metaRes.ok) throw new Error(`modules.json: HTTP ${metaRes.status}`);
  META = await metaRes.json();
  LEVEL_NAMES = META.levels;
  const files = await Promise.all(META.modules.map(m => fetch(m.file).then(r => {
    if (!r.ok) throw new Error(`${m.file}: HTTP ${r.status}`);
    return r.json();
  })));
  files.forEach((modData, mi) => {
    modData.concepts.forEach(c => {
      BANK[c.id] = {
        title: c.title, moduleIndex: mi, prereqs: c.prereqs,
        lesson: c.lesson, example: c.example, explainer: c.explainer,
        questions: Object.fromEntries(LEVELS.map(l => [l, c.questions[String(l)] || []]))
      };
    });
  });
  IDS = Object.keys(BANK);
}

async function boot() {
  try {
    await loadData();
  } catch (err) {
    $('#stage').innerHTML = `
      <div class="summary-screen">
        <h2>Couldn't load the question data</h2>
        <p>${esc(String(err))}</p>
        <p>The quiz loads its questions from the <b>/data/</b> folder with <code>fetch()</code>,
        which browsers block when the page is opened as a plain file. Serve the folder over HTTP —
        on GitHub Pages it just works, or locally run <code>python3 -m http.server</code>
        in the project folder and open <code>http://localhost:8000</code>.</p>
      </div>`;
    return;
  }
  S = load();
  if (!S || !S.prog || !Array.isArray(S.queue)) S = freshState();
  ['l3', 'seenEx', 'needEx', 'wrongCount'].forEach(k => { if (!S[k]) S[k] = {}; });
  if (typeof S.plant !== 'number') S.plant = 3;
  if (typeof S.garden !== 'number') S.garden = 0;
  if (typeof S.wilt !== 'number') S.wilt = 0;
  if (typeof S.missRun !== 'number') S.missRun = 0;
  if (!Array.isArray(S.missIds)) S.missIds = [];
  // Drop anything saved for concepts or levels that no longer exist, then find the right level
  S.queue = S.queue.filter(it => BANK[it.id] && hasQ(it.id, it.level));
  const lowest = lowestPendingLevel();
  if (lowest) { S.level = lowest; S.endless = false; S.won = false; }
  else { S.endless = true; S.won = true; S.level = MAX_LEVEL; }
  buildScene($('#scene'));
  startTimezoneClock($('#tz'));
  wireGlobal();
  renderGarden($('#garden'), S);
  applyTheme();
  present(nextItem());
  booted = true;
}

boot();
