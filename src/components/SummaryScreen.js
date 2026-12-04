/* SummaryScreen.js — level-up interstitials and the final victory screen. */
import { icon } from './Header.js';

const THEME_NOTES = {
  2: '🍂 The season turns: welcome to Golden Ginkgo Avenue — Level 2 territory.',
  3: '🌙 Dusk settles over Twilight Street — Level 3, expert territory.',
  4: '❄️ Snow settles on Winter Pine Lane — Level 4, specialist territory.',
  5: '🍁 The climb ends at Crimson Summit — Level 5, the master tier.'
};
const NEXT_COPY = {
  2: 'applied scenarios with real numbers.',
  3: 'hard judgment calls. Each concept now needs a standard expert question AND a longer deep-scenario check before it counts as cleared.',
  4: 'real application questions and 2026 rule changes, in longer scenarios where two rules meet.',
  5: 'the hardest tier: dense, multi-part scenarios in demanding language. Only concepts you truly understand will pass.'
};

export function renderSummary(el, kind, data, onContinue) {
  if (kind === 'demote') {
    const list = data.names.length
      ? `<p>To climb back, re-clear ${data.names.length === 1 ? 'this concept' : 'these concepts'} at Level ${data.to}:</p>
         <ul class="demote-list">${data.names.map(n => `<li>${n.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</li>`).join('')}</ul>`
      : '';
    el.innerHTML = `
      <div class="summary-screen demote">
        <div class="trophy">${icon('refresh')}</div>
        <h2>Back to Level ${data.to} · ${data.toName}</h2>
        <p>Three misses in a row at Level ${data.from}. That is a sign the foundation needs another pass — it happens to everyone.</p>
        ${list}
        <p>Each one opens with its simple explanation. Clear them and you go straight back up.</p>
        <button class="continue-btn" data-role="go">Rebuild at Level ${data.to} →</button>
      </div>`;
  } else if (kind === 'levelup') {
    const next = data.nextLevel;
    el.innerHTML = `
      <div class="summary-screen">
        <div class="trophy">${icon('star')}</div>
        <h2>Level ${data.clearedLevel} cleared!</h2>
        <p>Every concept answered correctly at the <b>${data.clearedName}</b> tier.</p>
        <p>Next: <b>Level ${next} · ${data.nextName}</b> — the same concepts, ${NEXT_COPY[next] || ''}
        A miss costs XP and rebuilds the basics first; three misses in a row send you back a level.</p>
        <span class="theme-note">${THEME_NOTES[next] || ''}</span><br>
        <button class="continue-btn" data-role="go">Start Level ${next} →</button>
      </div>`;
  } else {
    el.innerHTML = `
      <div class="summary-screen">
        <div class="trophy">${icon('trophy')}</div>
        <h2>Quest complete!</h2>
        <p>Every concept from the Recruiter Cheat Sheet and the application questionnaires cleared at all five levels, deep mastery checks included. </p>
        <div class="stat-row">
          <span class="badge xp">${icon('zap')} ${data.xp} XP</span>
          <span class="badge streak">${icon('flame')} Best streak ${data.best}</span>
        </div>
        <p>The game never truly ends: endless review keeps serving your oldest concepts at random difficulty, and any miss reopens the remediation loop.</p>
        <span class="theme-note">💙 Welcome to Blue Blossom Lane — endless review.</span><br>
        <button class="continue-btn" data-role="go">Enter endless review →</button>
      </div>`;
  }
  const btn = el.querySelector('[data-role="go"]');
  btn.addEventListener('click', onContinue);
  btn.focus({ preventScroll: true });
}
