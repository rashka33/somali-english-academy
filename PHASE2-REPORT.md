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

## Section 7: Watch + Speaking + the remaining citizenship modes ✅

- **Citizenship modes:** most already looked right with the shared skin from Sections 1–6. Three changes were left:
  - **Reveal buttons:** "Muuji jawaabta" in the flashcards mode and the interview "Waan jawaabay — i tus jawaabaha" were solid teal buttons. They are now the solid pale-teal reveal card used in Phase 1. The Phase 1 session's own reveal card, which has the same `#czShow` id, is excluded.
  - **Intro boxes:** the grey intro boxes (`.cz-brief`) in the mock civics test and in "Ilmahaagu ha noqdo sarkaalka" are pale teal.
  - **Cards:** the citizenship flashcard and "say it" cards get 20 px corners and the Phase 1 shadow.
- **Watch:** the "Ka bilow halkan" video cards get 20 px corners, the shadow and a teal hover. In the screenshots the thumbnails are blank only because the harness blocks the YouTube image host; real devices show them.
- **Unchanged:** the topic rings on "Mawduuc mawduuc u baro" keep their own colours (they mark each topic). The N-400 legal notice keeps its gold warning look.
- **Harness:** the dark-surface check now ignores the two brand teals (`#0E7C66` and `#0A5C4C`). The listen player is a deliberate deep-teal card, not dark-mode leaking through.
- **Gate:** suite 14/14 · p1_checks 109/109 · p2_shots 34/34 · listen_checks 30/30.
- **Screenshots:** `reports/phase2/7-watch-speaking-cit/` (watch, speaking, and every citizenship mode, including `cit_audio`, the new listen mode, and `cit_listen_playing`).

## Job 2: citizenship listen-only mode (Dhegeyso) ✅

**Where it is:**
- **Entry:** a wide "Dhegeyso — dhammaan su’aalaha" row on the Jinsiyadda home, directly under "Wareysi tijaabo ah" in Qaybaha imtixaanka.
- **Replaces:** "Dhegeyso adigoo mashquul ah", which used the device voice and a shuffled subset. Its row is removed from "Siyaabo kale". The new screen keeps the route name `audio`, so links to the old mode now open the new one.

**What it plays:**
- **Which questions:** the whole bank for the learner's chosen edition, in bank order: 128 for 2025, 100 for 2008, and the 20 starred questions in 65/20 mode.
- **For each question:**
  1. the question clip, played twice (switch: "Su’aasha laba jeer");
  2. every accepted answer clip from the bank;
  3. the Somali explanation clip (switch: "Sharaxa Soomaaliga").
- **Hands-free:** the next question starts by itself, and the mode stops with a short completion line after the last question.

**Controls:**
- one big play/pause button (88 px), with previous and next buttons (56 px) either side;
- the two switches above;
- a counter, "Su’aasha 12 / 128", plus a progress bar;
- the part being spoken is named in the card ("· Su’aasha / Jawaabta / Sharaxa Soomaaliga"), and the answer or explanation text shows while it plays.

**Position:**
- the mode remembers its place for each edition and for 65/20, and resumes there;
- it is saved inside the existing `S.citizenship` store as a new `listen` field (`{explain, twice, pos}`); no storage key was renamed or added.

**Audio:**
- **Clips only:** it plays only registered clips, always through the strict player (`playRecorded(…, strict=true, opts)`), so it never uses the device voice. If a clip ever failed to play, the mode stops with a message instead of falling back.
- **Coverage:** every line it can play has a clip (1,143 lines across both banks, checked).

**Screen off:** carries on as far as the web platform allows.
- **One element, never paused:** a single media element plays the whole session and is not paused between clips. It plays 0.35 s of the bundle's own silence after each clip as a natural gap, then seeks to the next clip. Pausing and restarting an element in the background is what usually stops audio on phones.
- **Lock-screen controls:** Media Session shows "Su’aasha n / total" with the question on the lock screen, and its play, pause, next and previous buttons drive the mode.
- **No wake lock:** the old mode requested one; the new mode doesn't, so the screen can turn off.
- **Limit (honest):** when the next clip is in a different audio file (bundle), the element has to load that file. Chrome on Android normally continues in the background. iOS Safari may hold the audio at a file change until the phone is woken, and only a real-device test can confirm which. A headless browser cannot lock a screen, so I couldn't test this.

**Leaving the screen:** going to another part of the app stops playback.

**Strict-player change (`app/core.js`):**
- `playRecorded()` takes an optional sixth argument `opts`: `onDone(ok)`, `tail` and `keepPlaying`.
- `stopRecorded(keep)` / `stopMedia(keep)` can leave the element playing.
- A seek on an element that is already playing now counts as started, because no new "playing" event fires.
- Every existing caller passes no `opts` and behaves exactly as before.

**Checks:** `reports/phase2/listen_checks.cjs`, 30/30.
- **Real audio:**
  - question 1 plays in exactly the expected clip order (question ×2, then the answers, then the explanation);
  - every call is strict and uses keepPlaying, and the route is media;
  - it moves on to question 2 by itself.
- **Fast full runs:** with the player stubbed so each clip ends instantly, the whole bank plays in the exact expected order and finishes, for:
  - 2025 (128 questions), 2008 (100) and 65/20 (20);
  - 2025 with both switches off.
- **Controls and state:**
  - pause really pauses the element;
  - next and previous move the counter;
  - the position survives a reload;
  - the Media Session title is set;
  - leaving the Jinsiyadda view stops playback.
- **Never:** zero device-voice calls and no page errors.

## Final gate (all sections together)

- suite **14/14**
- p1_checks **109/109**
- p2_shots **78/78** (39 screens × phone + wide, device dark mode, learner's saved theme set to dark)
- listen_checks **30/30**
- **Screenshots:** `reports/phase2/all/` (every screen in one place); per-section folders as listed above. `reports/phase2/before/` is the starting state.

## FOR ZAMZAM CHECK: new Somali strings (draft, not final)

| Where | Somali | English |
|---|---|---|
| Jinsiyadda home row | Dhegeyso — dhammaan su’aalaha | Listen — every question |
| Listen intro | Dhammaan su’aalaha ayaa si toos ah loo akhrinayaa, midba midka kale: su’aasha, jawaabta, kadibna sharaxa Soomaaliga. | Every question plays by itself, one after another: the question, the answer, then the Somali explanation. |
| Part label / switch | Sharaxa Soomaaliga | Somali explanation |
| Switch | Su’aasha laba jeer | Question twice |
| Button labels (screen readers) | Su’aashii hore / Su’aasha xigta / Jooji | Previous question / Next question / Pause |
| Error | Codka lama shidi karin. Mar kale taabo Dhegeyso. | The audio could not play. Tap Listen again. |
| Finished | Waad dhegeysatay dhammaan su’aalaha. Mar kale taabo si aad bilowga uga bilowdo. | You listened to every question. Tap again to start from the beginning. |
| Screen-off note | Shaashadda waad demin kartaa; codku wuu socdaa inta taleefanku u oggol yahay. | You can turn the screen off; the audio keeps going as far as your phone allows. |

Every other Somali string in Phase 2 already existed.

## Open items / decisions for the owner

1. **About page body:** it never loads (`about.html` has no `#aboutContent`), and this is already the case on live. It's a one-line behaviour fix; say if you want it.
2. **Background playback across file changes:** needs a real-device test, especially on an iPhone with the screen locked.
3. **Removed theme setting:** the Iftiin/Mugdi/Aalad choice is gone from Profile → Muuqaalka because of the light lock; the larger-text switch stays.
4. **Tab icons:** the Dugsiyo tab chips mix drawn icons and emoji depending on the view (existing markup).
5. **Publishing:** nothing is published or pushed, and `sw.js` is still `sea-f56-phase1`. When the owner decides to publish, bump `sw.js` then.

## Diff summary (from live `0cd6727`, excluding `reports/`)

```
 PHASE2-REPORT.md |  this report
 academy-ui.js    |   6 ++-   flag icon registered early; Appearance page without theme choices
 academy.css      | 158 ++++    Phase 2 skin (shared parts + sections 1–7) and the listen-mode styles
 academy.html     |   5 +-    light from first paint (data-theme, color-scheme), paper theme-color
 app/core.js      |  34 +++--  strict-player sequence options (onDone / tail / keepPlaying)
 app/design.js    |   2 +-    legacy theme picker hidden
 app/learn.js     |   4 +-    applyPrefs always light; legacy theme select hidden
 citizenship.js   | 110 +++-- listen-only mode replaces the device-voice loop; hub entry
 index.html       |  10 ++--  dark palette removed; paper theme-color in both schemes; full-screen metas
 manifest.json    |   4 +-    background #FAF5EC, theme #0E7C66
 tests/ui.cjs     |   2 +-    Appearance: no theme choices, stays light
 + reports/phase2/ (p2_shots.cjs, listen_checks.cjs, screenshots) and the updated expectation in reports/phase1/p1_checks.cjs
```

## Publish step (owner-approved, Nov 28)

1. **About fix:**
   - **Change:** `about.html` gains `<div id="aboutContent">` around its body sections, from "Waa maxay Somali English Academy?" down to the hidden placeholders, so `renderAbout()` now loads the About text in the app. The standalone page is unaffected: none of its CSS depends on those sections being direct children of `<main>`.
   - **Why not on `<main>`:** the id goes around the body only, not on `<main>`, so the in-app screen doesn't repeat the hero dedication or its "Open the academy" link.
   - **Seen once it loaded, not changed:** the in-app About shows both languages, so each bilingual heading runs together (for example "…Academy?What is Somali English Academy?"). That comes from `about.html`'s own markup, which the standalone page handles with its language toggle. A one-line CSS fix is available if wanted.
2. **Games unlinked (owner's order):**
   - **Links removed:** the More row "Ku celceli & ciyaar / Review & Play" (`#morePlay`) and its click handler; the welcome page's "Ku celceli & ciyaar" item in "Waxa aad baran karto" (this is the third games link, the same label and route as the More row); and "ciyaar / games" from the home "Wax kale" line.
   - **Kept:** the games code and data (`games.js`, `world.js`, the `play` route) stay in the repo, unlinked. Nothing was deleted.
   - **Tests:** `tests/ui.cjs` now expects four welcome items, checks that More has no games row, and opens the games by route for its game tests. The games are still tested, just not reached through a link.
3. **Gates:** suite 14/14 · p1_checks 109/109 · p2_shots 82/82 · listen_checks 30/30.
   - **New `p2_shots` checks:** About must show its body ("Waa maxay Somali English Academy?") at both widths, and More must show no games row.
4. **Service worker:** cache bumped `sea-f56-phase1` → `sea-f57-phase2`.
