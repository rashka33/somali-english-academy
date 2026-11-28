# Phase 2: full-site restyle + citizenship listen-only mode

Running report, updated after each section. Workspace: `~/Projects/sea-f56-phase2`. It is a fresh clone of live `main` at `0cd6727` (sea-f56-phase1), on branch `phase2`. **Not published.** The clone's push URL is set to `DISABLED-no-publish`, so a push can't happen by accident, and `sw.js` is not bumped.

**Gate after every section:**
- the full suite (`node --test tests/*.cjs`);
- `reports/phase1/p1_checks.cjs`;
- `reports/phase2/p2_shots.cjs <section>`. This opens every screen in the section as a returning learner whose *saved theme is "dark"*, at 390 px and 1280 px, with the **device in dark mode**. It saves a screenshot and asserts:
  - `<html data-theme="light">`;
  - a paper `#FAF5EC` body;
  - no large dark surface (no element covering at least 25% of the viewport with luminance below 0.5);
  - no horizontal scroll.

## Light look locked app-wide (done first, before the sections)

- **`app/learn.js`:** `applyPrefs()` always applies light. The learner's stored `S.profile.theme` is kept as it is; it is just no longer applied. Large text still works.
- **`academy.html`:** the `<html>` tag starts as `data-theme="light"` with `color-scheme:light`, plus `<meta name="color-scheme" content="light">`. This stops a dark flash before the app's code runs. The theme-color meta is now paper (it was `#faf7f1`).
- **`academy.css`:** the two device-dark rules that weren't guarded (`.opt.wrong` and `.creditlink`) are now guarded like the rest, so no device-dark rule can apply.
- **`index.html` (the door page):** the dark palette block is removed, and so is `color-scheme: light dark`.
- **Result:** before any restyling, all 29 screens already passed the dark-mode checks (see `reports/phase2/before/`).

## App-install colours (addendum)

Each value was checked first:

| File | Was | Now |
|---|---|---|
| `manifest.json` `background_color` | `#12294D` (old navy) | `#FAF5EC` |
| `manifest.json` `theme_color` | `#1B3A6B` (old navy) | `#0E7C66` |
| `index.html` theme-color, light | `#faf5ec` | `#FAF5EC` |
| `index.html` theme-color, dark | `#161511` (dark tint) | `#FAF5EC` |
| `index.html` `mobile-web-app-capable` / `apple-mobile-web-app-capable` | missing | added (`yes`) |

`academy.html` already had both full-screen metas, and `manifest.json` already has `"display": "standalone"`.

## Expectations updated by the lock (intended)

- **`tests/ui.cjs`:** choosing "Dark" under Appearance now leaves `data-theme="light"`. It used to expect `dark`.
- **`p1_checks.cjs`:** `dark otherScreens.followDevice` becomes `dark otherScreens.light`. Every screen now stays light.

## Section 1: Lessons list + lesson player ✅

- **Shared parts:** this section also adds the Phase 2 versions of the shared parts that later sections use too:
  - page titles at 30 px (36 px wide), weight 750;
  - `.card` as a white 20 px card with the Phase 1 shadow;
  - `.btn` as the teal primary (48 px, 14 px corners, soft shadow), with `.secondary` and `.ghost` as outline buttons;
  - folded `<details>` sections as white cards;
  - listen pills (`.audio-btn`) in pale teal, and 14 px corners on form fields.
- **Lessons list:**
  - the unit header and the lesson list are white cards;
  - done lessons get a pale-teal check instead of the stage colour;
  - the next lesson is a solid teal row;
  - the double outline ring around the current unit is gone.
- **Lesson player:**
  - on phones the brand no longer wraps onto two lines in the header (it is hidden below 520 px, as on the Phase 1 screens);
  - "Ka bax casharka" and "Weydii macallinka" are outlined pills with space before the title;
  - the current-step chip is pale teal;
  - the bottom bar (Dib / Qayb n / Sii wad) is a white 20 px card with the new buttons.
- **Gate:** suite 14/14 · p1_checks 109/109 · p2_shots 8/8.
- **Screenshots:** `reports/phase2/1-lessons/` (lessons, lesson, lesson_mid; phone + wide; device dark).

## Section 2: Review (Ku celceli) + flashcards ✅

- **Ratings:** "Ma aqaan" (`.btn.amber`) is now outlined, so the screen has one primary rating ("Waan aqaanaa") and two outlined ones. All three sit in an even row on phones and stack below 360 px.
- **Card:** the card count is a pale-teal chip, and the prompt word is set at 36 px, weight 750.
- **"Muuji jawaabta":** a solid pale-teal reveal card (96 px), like Phase 1.
- **Answer:** sits in a pale-teal card with a 32 px answer; the key explaining the ratings is now small text.
- **Unchanged:** the empty states ("Wali kaarar ma jiraan" and "Ma jiraan wax maanta ku sugaya") just pick up the shared card and button skin.
- **Harness:** `p2_shots` now seeds three due flashcards in the same `{en, so, box, due}` shape the lessons write, and scrolls the answer into view for the answer shot.
- **Gate:** suite 14/14 · p1_checks 109/109 · p2_shots 8/8.
- **Screenshots:** `reports/phase2/2-review/` (review_empty, review_card, review_answer).

## Section 3: Dictionary (Qaamuus) ✅

- **Search:** the search bar is a white 20 px card that turns teal when it has focus. "Raadi" is a 44 px teal button.
- **Clear button:** the browser's own blue clear "×" is replaced with a teal one. It is the same native control, restyled.
- **Tiles:** the course-word tiles ("Erayada casharrada") are 20 px cards with the Phase 1 shadow and 750-weight words.
- **Results:** search results sit together in one white card, divided by lines.
- **Icons:** the listen and save icon buttons are teal across the app, with a pale-teal hover.
- **Definition view:** the full definition is a white card with the Somali translation in teal.
- **Gate:** suite 14/14 · p1_checks 109/109 · p2_shots 8/8.
- **Screenshots:** `reports/phase2/3-dictionary/` (dictionary, dictionary_search, dictionary_entry).

## Section 4: More (Wax kale) + Profile + About ✅

- **More:**
  - each group is one white 20 px card;
  - each row has a 48 px pale-teal icon tile and a 700-weight title, with a pale-teal hover;
  - group labels are small teal capitals (CASHARRO, DIYAARGAROW, …).
- **Missing icon fixed:** the Jinsiyadda row on More showed a blank icon, because the `flag` icon was only defined once `citizenship.js` lazy-loads. `academy-ui.js` now registers the same icon up front, but only if it is missing.
- **Profile:**
  - the name block is a pale-teal hero card with a solid teal avatar;
  - the settings rows sit in one white card with teal icons;
  - the footer (with the Capitol photo credit) sits inside that card.
- **Appearance under the light lock:**
  - the Appearance page no longer offers the Iftiin / Mugdi / Aalad theme choices, which would now do nothing; the larger-text switch is still there and works;
  - the Profile row reads just "Muuqaalka" and no longer shows "Mugdi";
  - the two legacy theme pickers ("Dejimo kale" in `app/learn.js` and the settings sheet in `app/design.js`) are marked `hidden` instead of removed, so their save code keeps working;
  - the stored `S.profile.theme` value is untouched;
  - `tests/ui.cjs` now checks that no theme choice is offered and that the page stays light.
- **About:** the dedication card picks up the Phase 1 corners and shadow.
- **Found, not fixed — About page body:** `renderAbout()` looks for `#aboutContent` in `about.html`, but `about.html` has no element with that id. So the in-app About screen always shows only the dedication and the "needs internet" line, even when online. This is already the case on live. It's a behaviour fix rather than a skin change, so I've left it for your call (a one-line fix).
- **Gate:** suite 14/14 · p1_checks 109/109 · p2_shots 8/8.
- **Screenshots:** `reports/phase2/4-more-profile-about/` (more, profile, about).

## Section 5: Forms ✅

- **Shared tabs and rows:** this section restyles the shared Dugsiyo tab chips and list rows. GED (Section 6) inherits them.
  - The active tab chip is teal (it was black); the other chips are white 44 px pills.
  - Each form is a white 20 px card row with a 48 px pale-teal icon tile and a teal play arrow.
- **Inside a form:**
  - the fictional sample card (`.card.u-bg-soft`) is pale teal;
  - fields are 52 px, with 14 px corners and a teal focus ring;
  - "← Foomamka" is an outlined pill.
- **Unchanged:** the "Practice only" safety text, the field hints and the checking behaviour.
- **Harness:** adds two screens, an opened form and its fields, and returns to the form list first when a form is already open.
- **Gate:** suite 14/14 · p1_checks 109/109 · p2_shots 8/8.
- **Screenshots:** `reports/phase2/5-forms/` (forms, form_open, form_fields).

## Section 6: GED ✅

- **Inherited:** GED picks up the Section 5 tabs and rows and the shared card and button skin.
- **New in this section:**
  - The "← Dugsiga GED" and "← <subject>" back buttons are outlined pills with space before the card (Forms' "← Foomamka" too).
  - Question chips such as "Su'aal 1 / 10" are pale teal.
  - Progress bars fill teal instead of orange, except the lesson-unit header, which keeps its stage colour next to the stage dot.
  - Answer options get 14 px corners with a teal hover and focus ring.
- **Unchanged:** the "Tababar aan rasmi ahayn" (unofficial practice) notice keeps its gold warning look on purpose.
- **Noted, not changed:** the Dugsiyo tab chips show drawn icons on some GED views and emoji (📚 ✍️ 🏙️ 🧩) on others, because two different renderers draw them. That's existing markup, so I left it.
- **Harness:** adds three screens: a subject (Mathematical Reasoning), a mini-lesson, and the starting check (Hubinta bilowga) question view.
- **Gate:** suite 14/14 · p1_checks 109/109 · p2_shots 10/10.
- **Screenshots:** `reports/phase2/6-ged/` (ged, ged_subject, ged_lesson, ged_check).
