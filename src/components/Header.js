/* Header.js — stats badges, live time-zone strip, progress bar.
   Also exports the shared inline-SVG icon helper (Lucide-style strokes,
   stroke-width 2, rounded caps — see style-guide.md Section 5). */

const PATHS = {
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
  flask: '<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>'
};

export function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] || ''}</svg>`;
}

const ZONES = [
  ['Eastern', 'America/New_York'],
  ['Central', 'America/Chicago'],
  ['Mountain', 'America/Denver'],
  ['Pacific', 'America/Los_Angeles'],
  ['India', 'Asia/Kolkata']
];

export function renderStats(el, state, levelNames) {
  const levelLabel = state.endless
    ? 'Endless review'
    : `Level ${state.level} · ${levelNames[state.level]}`;
  el.innerHTML = `
    <span class="badge level">${icon('target')} ${levelLabel}</span>
    <span class="badge xp">${icon('zap')} ${state.xp} XP</span>
    <span class="badge streak">${icon('flame')} Streak ${state.streak}</span>
    <span class="badge">${icon('trophy')} Best ${state.best}</span>`;
}

export function renderProgress(el, done, total, state, levelNames) {
  const label = state.endless
    ? 'All five levels cleared'
    : `Level ${state.level} · ${levelNames[state.level]} progress`;
  const count = `${done}/${total} concepts`;
  const pct = state.endless ? 100 : Math.round((done / total) * 100);
  el.innerHTML = `
    <div class="progress-meta"><span>${label}</span><span>${count}</span></div>
    <div class="progress-track"><span class="progress-fill" style="width:${pct}%"></span></div>`;
}

export function startTimezoneClock(el) {
  const tick = () => {
    try {
      const now = new Date();
      el.innerHTML = `<span class="zone note">${icon('clock')} Live</span>` + ZONES.map(([label, tz]) => {
        const t = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(now);
        const abbr = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'short' })
          .formatToParts(now).find(p => p.type === 'timeZoneName').value;
        const shown = tz === 'Asia/Kolkata' ? 'IST' : abbr;
        return `<span class="zone${label === 'India' ? ' ist' : ''}">${label} <b>${t}</b> ${shown}</span>`;
      }).join('');
    } catch (e) { el.textContent = ''; }
  };
  tick();
  setInterval(tick, 30000);
}
