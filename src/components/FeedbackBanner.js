/* FeedbackBanner.js — slide-up explanation banner shown after every answer,
   with the Continue button (style-guide.md Section 4, "Feedback Panel"). */
import { icon } from './Header.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renderFeedback(slotEl, fb, onContinue) {
  if (!fb) { slotEl.innerHTML = ''; return; }
  slotEl.innerHTML = `
    <div class="feedback-banner show ${fb.ok ? 'ok' : 'no'}">
      <div class="verdict">${icon(fb.ok ? 'check' : 'x')} ${esc(fb.verdict)}</div>
      <div>${fb.bodyHtml}</div>
      ${fb.milestone ? `<div class="milestone">${esc(fb.milestone)}</div>` : ''}
      <button class="continue-btn" data-role="continue">Continue →</button>
    </div>`;
  const btn = slotEl.querySelector('[data-role="continue"]');
  btn.addEventListener('click', onContinue);
  btn.focus({ preventScroll: true });
}

export { esc };
