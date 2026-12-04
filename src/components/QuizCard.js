/* QuizCard.js — question display, answer buttons, hint/lesson/example/explain helpers. */
import { icon } from './Header.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renderQuizCard(el, view, handlers) {
  const metaTags = [
    `<span>${esc(view.moduleTitle)} · ${esc(view.conceptTitle)}</span>`,
    view.deep
      ? `<span class="deep-tag">Level 3 · Deep mastery check</span>`
      : `<span class="level-tag">Level ${view.level} · ${esc(view.levelName)}</span>`,
    `<span class="qid">${esc(view.qid)}</span>`
  ].join('');

  el.innerHTML = `
    ${view.banner ? `<div class="context-banner">${esc(view.banner)}</div>` : ''}
    <div class="lesson-panel" data-role="lesson" style="display:${view.lessonVisible ? 'block' : 'none'}">
      <b>${icon('book')} ${esc(view.conceptTitle)}</b><br>${esc(view.lesson)}
    </div>
    <div class="meta-row">${metaTags}</div>
    <p class="question-text">${esc(view.question)}</p>
    <div class="options" data-role="options" role="group" aria-label="Answer options"></div>
    <div class="helper-row">
      <button class="ghost-btn" data-role="hint" ${view.answered || view.hintShown ? 'disabled' : ''}>${icon('lightbulb')} Hint (−2 XP)</button>
      <button class="ghost-btn" data-role="lessonBtn">${icon('book')} Lesson</button>
      <button class="ghost-btn" data-role="exampleBtn">${icon('flask')} Example</button>
      <button class="ghost-btn" data-role="explainBtn">${icon('target')} Explain simply</button>
    </div>
    <div class="helper-note ${view.hintShown ? 'show' : ''}" data-role="hintNote">${esc(view.hint)}</div>
    <div class="helper-note ${view.exampleShown ? 'show' : ''}" data-role="exampleNote">${esc(view.example)}</div>
    <div data-role="feedbackSlot"></div>`;

  const optionsEl = el.querySelector('[data-role="options"]');
  view.options.forEach((text, i) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.disabled = view.answered;
    if (view.answered && i === view.correctIndex) btn.classList.add('correct');
    if (view.answered && i === view.selectedIndex && view.selectedIndex !== view.correctIndex) btn.classList.add('incorrect');
    btn.innerHTML = `<span class="key">${i + 1}.</span>${esc(text)}`;
    btn.addEventListener('click', () => handlers.onAnswer(i));
    optionsEl.appendChild(btn);
  });

  el.querySelector('[data-role="hint"]').addEventListener('click', handlers.onHint);
  el.querySelector('[data-role="explainBtn"]').addEventListener('click', handlers.onExplain);
  el.querySelector('[data-role="lessonBtn"]').addEventListener('click', () => {
    const p = el.querySelector('[data-role="lesson"]');
    p.style.display = p.style.display === 'block' ? 'none' : 'block';
  });
  el.querySelector('[data-role="exampleBtn"]').addEventListener('click', () => {
    el.querySelector('[data-role="exampleNote"]').classList.toggle('show');
  });

  return el.querySelector('[data-role="feedbackSlot"]');
}
