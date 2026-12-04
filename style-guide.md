# Onboarding Quiz Game — Style Guide & Project Structure

> **Instructions for Claude:** Reference this document for every screen, component, and asset you generate. Do not invent new colors, fonts, or folder paths outside of what is defined here.

---

## 1. Visual Direction & Tone
* **Style:** Clean, flat, UI-first (inspired by modern learning apps like Duolingo).
* **Tone:** Encouraging, clear, and professional—never cluttered or overly childish.
* **Layout:** Centered single-column quiz container (`max-width: 720px`) with generous whitespace so new hires can focus on one question at a time.

---

## 2. Color Palette
*(Replace the Brand Primary/Secondary hex codes with your company's colors if desired.)*

| Role | Hex Code | Usage |
| :--- | :--- | :--- |
| **Brand Primary** | `#2563EB` | Primary buttons, active borders, progress bar fill |
| **Brand Primary Hover** | `#1D4ED8` | Hover state for primary buttons |
| **Brand Accent** | `#7C3AED` | XP badges, level-up highlights, streaks |
| **Background (Page)** | `#F8FAFC` | Main app canvas |
| **Surface (Cards)** | `#FFFFFF` | Question cards, answer options, modals |
| **Text Primary** | `#0F172A` | Headings, question text |
| **Text Secondary** | `#475569` | Subtitles, hints, helper text |
| **Border Default** | `#E2E8F0` | Card outlines, dividers, unselected options |
| **Success (Correct)** | `#16A34A` | Correct answer highlight, checkmarks (BG: `#DCFCE7`) |
| **Error (Incorrect)** | `#DC2626` | Incorrect answer highlight, warnings (BG: `#FEE2E2`) |
| **Warning / Streak** | `#D97706` | Streak flames, timers, "almost there" alerts (BG: `#FEF3C7`) |

---

## 3. Typography
* **Font Family:** `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
* **Scale:**
  * **Page / Module Title:** `28px` (Bold, `700`)
  * **Question Text:** `20px` (Semi-Bold, `600`, line-height `1.4`)
  * **Answer Option Text:** `16px` (Medium, `500`)
  * **Body / Explanations:** `15px` (Regular, `400`, line-height `1.6`)
  * **Badges / Labels:** `12px` (Bold, `700`, uppercase, letter-spacing `0.05em`)

---

## 4. UI Components & Micro-Interactions
* **Border Radius:** `12px` for cards and modals; `8px` for buttons and answer options; `9999px` (pill) for badges and progress bars.
* **Shadows:** Subtle elevation only (`0 4px 6px -1px rgba(15, 23, 42, 0.06)`).
* **Answer Buttons:**
  * Default: White background, `2px solid #E2E8F0` border.
  * Hover: Slight lift (`translateY(-1px)`) and `#2563EB` border.
  * Selected (Correct): `#DCFCE7` background, `#16A34A` border, subtle pop animation.
  * Selected (Incorrect): `#FEE2E2` background, `#DC2626` border, quick horizontal shake animation (`300ms`).
* **Feedback Panel:** After every answer, display a clean slide-up banner explaining *why* the answer is right or wrong before allowing the user to click **Continue**.

---

## 5. Graphics & Asset Rules
1. **Icons:** Use **Lucide Icons** (or inline SVGs with `stroke-width="2"` and rounded caps) for all UI icons (checkmarks, locks, trophies, arrows, sound toggles).
2. **Illustrations & Badges:** Use inline SVGs generated cleanly in code, or drop cohesive files from a single licensed pack (e.g., Kenney.nl or unDraw) into `/assets/images/`.
3. **No Random External Links:** Never hotlink external image URLs. Every visual must either be an inline SVG or a local file in `/assets/`.
4. **Accessibility:** Maintain a minimum `4.5:1` contrast ratio for all text and ensure all quiz options are selectable via keyboard (`1`–`4` keys or `Tab` + `Enter`).

---

## 6. Project Folder Structure
Keep game logic, quiz content, and visual assets strictly separated so non-developers can easily update onboarding questions later.

```text
onboarding-quiz-game/
├── style-guide.md            # This file (master design reference)
├── index.html                # Main entry point
├── assets/
│   ├── icons/                # Local SVG icons (if not using CDN/inline)
│   ├── images/               # Cohesive onboarding illustrations & badges
│   └── audio/                # Optional short UI sounds (correct.mp3, wrong.mp3)
├── data/
│   ├── modules.json          # List of onboarding topics/levels
│   └── questions/
│       ├── 01-company-culture.json
│       ├── 02-tools-and-security.json
│       └── 03-team-workflows.json
└── src/
    ├── styles/
    │   └── main.css          # CSS variables matching Section 2 & animations
    ├── components/
    │   ├── Header.js         # Progress bar, XP counter, mute toggle
    │   ├── QuizCard.js       # Question display & answer buttons
    │   ├── FeedbackBanner.js # Right/wrong explanation drawer
    │   └── SummaryScreen.js  # Final score, earned badge, retry button
    └── app.js                # Main game state & routing logic
```

---

## 7. Golden Rules for Claude
* **Graybox First:** Build the working quiz loop and state management before adding animations or sound effects.
* **Data-Driven:** Never hardcode quiz questions inside HTML or JS components—always load them from the `/data/` JSON files.
* **Responsive:** Ensure the layout works cleanly on both desktop monitors and laptops (and gracefully scales down to mobile).