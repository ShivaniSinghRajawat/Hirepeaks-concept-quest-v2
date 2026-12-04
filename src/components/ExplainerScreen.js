/* ExplainerScreen.js — the "explain it like I'm 12" section intro.
   Shown before a concept's first question, and again after 3 wrong answers
   in the same concept. Renders the concept's visual (flow / timeline / compare / pills). */
import { icon } from './Header.js';
import { esc } from './FeedbackBanner.js';

function renderVisual(v) {
  if (!v) return '';
  if (v.type === 'flow') {
    return `<div class="viz"><div class="viz-title">How it flows</div>
      <div class="viz-flow">${v.steps.map((s, i) =>
        (i ? '<span class="viz-arrow">→</span>' : '') + `<span class="viz-step">${esc(s)}</span>`
      ).join('')}</div></div>`;
  }
  if (v.type === 'timeline') {
    return `<div class="viz"><div class="viz-title">${esc(v.unit || 'At a glance')}</div>
      ${v.bars.map(b => {
        const pct = Math.max(4, Math.min(100, (b.value / b.max) * 100));
        return `<div class="viz-bar-row"><span>${esc(b.label)}</span>
          <span class="viz-bar-track"><span class="viz-bar-fill" style="width:${pct}%"></span>
          <span class="viz-bar-tag">${esc(b.tag || String(b.value))}</span></span></div>`;
      }).join('')}</div>`;
  }
  if (v.type === 'compare') {
    return `<div class="viz"><div class="viz-title">Side by side</div>
      <div class="viz-compare">${v.cols.map(c =>
        `<div class="viz-col"><h4>${esc(c.title)}</h4>${c.lines.map(l => `<div>${esc(l)}</div>`).join('')}</div>`
      ).join('')}</div></div>`;
  }
  if (v.type === 'pills') {
    return `<div class="viz"><div class="viz-title">The rules of thumb</div>
      <div class="viz-pills">${v.items.map(p =>
        `<span class="viz-pill ${p.good ? 'good' : 'bad'}">${p.good ? '✓' : '✗'} ${esc(p.label)}</span>`
      ).join('')}</div></div>`;
  }
  return '';
}

export function renderExplainer(el, concept, reason, onContinue) {
  const ex = concept.explainer || {};
  const tag = reason === 'remedial'
    ? `${icon('refresh')} Let's rebuild this one`
    : `${icon('book')} ${reason === 'manual' ? 'Explained simply' : 'New concept'}`;
  const continueLabel = reason === 'remedial' ? 'Got it — try again →'
    : reason === 'manual' ? 'Back to the question →'
    : 'Got it — start the questions →';
  el.innerHTML = `
    <div class="explainer">
      <span class="tag">${tag}</span>
      <h2>${esc(concept.title)}</h2>
      <p class="kid">${esc(ex.kid || concept.lesson)}</p>
      ${renderVisual(ex.visual)}
      <div class="examples">
        ${(ex.examples || []).map(e => `<div class="example-item">${icon('flask')} ${esc(e)}</div>`).join('')}
      </div>
      <button class="continue-btn" data-role="go">${continueLabel}</button>
    </div>`;
  const btn = el.querySelector('[data-role="go"]');
  btn.addEventListener('click', onContinue);
  btn.focus({ preventScroll: true });
}
