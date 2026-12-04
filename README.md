# HirePeaks Concept Quest

An adaptive, infinite-loop learning game built from the **HirePeaks Recruiter Cheat Sheet** and real application questionnaires.
39 concepts · 409 questions · 5 difficulty levels · ELI-12 section explainers · deep mastery checks · prerequisite-based remediation · a plant that grows with you.

## How the game works

- **Section explainers.** Every concept opens with an "explain it like I'm 12" screen — an analogy, a visual (flow / timeline / comparison / rules-of-thumb), and worked examples. Three wrong answers in the same concept bring the explainer back before the retry. The "Explain simply" button reopens it anytime.

- **Five levels.** Level 1 (Basics, easy language) → Level 2 (Practitioner, applied scenarios) → Level 3 (Expert) → Level 4 (Specialist, real application questions and 2026 rule changes) → Level 5 (Master, the hardest multi-part scenarios). A level is cleared only when **every** concept that has questions at that tier is answered correctly. A concept with no questions at a level is skipped there (dashed pip on the map).
- **Three misses in a row drop a level.** The player is sent back to the previous level and must re-clear the concepts they missed (each reopens with its simple explanation) before climbing again.
- **Deep mastery checks.** At Level 3 each concept needs two clears: a standard expert question, then a longer multi-aspect scenario. Any Level 3 miss resets both.
- **Remediation loop.** A wrong answer queues the concept's prerequisite concepts (with lessons), steps down through the lower levels of the same concept, then retries the missed question. Basics are rebuilt before the learner moves back up.
- **XP.** Correct: `(6 + 4 × level) + streak bonus`. Wrong: `−(3 + 2 × level)`. Hint: `−2`.
- **A living world.** A pixel-art street scene (blossom trees, drifting clouds, falling petals, a little skyline) drawn entirely in code, re-themed per level: Sakura Morning (L1) → Golden Ginkgo (L2) → Twilight Street (L3) → Winter Pine Lane (L4) → Crimson Summit (L5) → Blue Blossom Lane (endless).
- **The garden companion.** A plant with a friendly face grows one step per correct answer and droops one step per wrong one, always with an encouraging message. It has four hearts: a miss costs one, a correct answer restores one, and at zero the sprout wilts (a short farewell animation) and a fresh seed is planted.
- **Full bloom.** At 20 growth the plant blooms with a full-screen celebration (rays, petals, confetti). Each bloom is a different flower (Sakura Rose, Sunny Marigold, Bluebell, Violet Star, Scarlet Poppy) and stays in the garden forever — wrong answers can never remove it.
- **Flowers on the question card.** Bloomed flowers decorate the card, and a streak makes the decoration richer: one flower (streak 0–2), a spray (3–5), a garland (6–9), a full sparkling garland (10+).
- **No exit.** After all five levels: endless review mode, oldest concepts first; a miss reopens remediation.
- Progress is saved per browser via `localStorage`.

## Hosting on GitHub Pages

1. Create a repository and push this folder's contents (with `index.html` at the repo root).
2. Repo **Settings → Pages → Deploy from a branch** → select `main` and `/ (root)`.
3. Open `https://<username>.github.io/<repo>/` and share it (QR code works nicely).

### Local preview

Questions are loaded with `fetch()`, which browsers block for pages opened straight from disk.
Run a tiny server in this folder instead:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Editing questions (no code needed)

All content lives in `/data/` — never in the HTML/JS (see `style-guide.md`, Golden Rules).

- `data/modules.json` — the module list and level names.
- `data/questions/*.json` — one file per module. Each concept has:
  - `id`, `title`, `prereqs` (concept ids drilled when this one is missed),
  - `lesson` (shown during remediation), `example`,
  - `questions` keyed by level `"1"` to `"5"` (a level may be an empty list); each question has `question`, `options`,
    `correctIndex` (position of the right answer in `options`), `hint`, `why`
    (the explanation shown after answering), and on Level 3 `deep: true` marks
    the deep mastery scenarios. Concepts without a deep question clear Level 3 with
    a single correct answer.
  - each concept also has an `explainer`: `kid` (the simple-language story),
    `examples`, and a `visual` of type `flow`, `timeline`, `compare` or `pills`.

Question IDs shown in-game (e.g. `clocks-L3-2`) mean: concept `clocks`, Level 3, 2nd question
in that level's array — so reported questions are easy to find and edit.

## House standards built into the answers

Some answers are HirePeaks policy, not general fact. If a policy changes, edit the matching questions and lessons:

- Future sponsorship: **No** (HirePeaks sponsors any H-1B) — concept `sponsorq`, plus `independent` and `opt`.
- Relatives at the company: **No** (a true yes means the posting is skipped); previously applied: **No**; ever dismissed: **No** — `conflictq`, `historyq`.
- Non-compete: **No** — `agreements`. Background, credit and drug checks: **Yes** — `logisticsq`.
- Start date: at least 7 days out and after the notice period — `logisticsq`.
- Salary expectation by years of experience (70–85k / 85–100k / 100–115k USD) — `salaryq`.

## Project structure

See `style-guide.md` (master design reference) for the palette, typography, component rules
and the folder layout. The `assets/` folders are reserved for future icons, images and audio;
all current icons are inline SVGs.
