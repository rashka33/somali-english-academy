# Merge report: bug fixes onto live main, plus item 7

- **Where:** `~/Projects/sea-f56-phase2`, on `main`.
- **What was merged:** `bugfix-nov28` (`4126a74`, cut from the older `sea-f57` main) into `main` at `2270bf9` (`sea-f59-pictures-b001`, live). It's one merge commit, with item 7, the coat registry update and the cache bump in the same commit.
- **Not pushed.** GitHub `main` is still `2270bf9`. Nuur verifies first.

## Conflicts

### 1. `app/core.js`: the bug-fix branch's audio system, with the robot-voice rule kept

There were two conflict hunks. Both took the bug-fix side, which brings:
- the device voice removed (as before);
- `stopAllAudio()` on every screen change;
- the epoch guard for delayed speech;
- one fallback and one start window (5 s media, 8 s Web Audio) for every caller;
- the compact `#spkToast` status pill.

The bug-fix version dropped `window.__audioRegistry.lastMissing`. I added it back in the same style, in both places:

- **No clip:**
  - `speak()` → `noClip(btn, text)` now records `lastMissing` next to its existing `lastRoute = "none"` and `lastError`.
  - Both callers pass the text: the clip-list-still-loading path and the plain miss.
  - Result: silence, plus the bug-fix message "Codka su’aashan weli lama diyaarin."
- **A clip that fails to play:** the Web Audio `fallback()` keeps the bug-fix single path (`recDone(seq,false); speakToast()`) and records `lastMissing` beside `lastRoute = "none"`. Result: stop, plus "Codku ma bilaaban…".

**What `main` lost in the merge:** its own `noClip(text, btn)` helper (the robot-voice fix) is gone. The bug-fix `noClip` covers the same job, with `lastMissing` now included. `main`'s `voiceschanged` listener also went, because the bug-fix branch had removed the voice helpers. Nothing speaks.

**Grep, all shipped `.js`/`.html`:** zero matches for `SpeechSynthesisUtterance`, `speakDevice` and `.speak(`.

### 2. `academy.css`: both sides kept

- **Main:** the picture sizes, `.pic-wait`, `.vocab-pic` and the about-credits rule.
- **Bug-fix branch:** the compact audio pill (`#spkToast`), the next-lesson card (`.p1-next…`) and the citizenship count (`.p1-cz-count`).

Both blocks are in the file, one after the other. Nothing was dropped.

### A merge interaction (no textual conflict)

The bug-fix branch made the dictionary local-first: an exact course word shows the new `localEntryHTML` entry, and no live lookup is made. That entry is now what shows for apple, coat and every other course word, and it had no picture slot.

I gave it the same photo-above-the-entry slot as the live entry (`picOr(e.en, '', 'vp-lg')`). Without it, the dictionary would have lost its photos for every course word. This was needed for "coat shows its photo in the dictionary".

## Item 7

### (a) About page headings

In the in-app About view, each heading's Somali and English spans ran together, for example "Yaa sameeyay?Who created it?". The FAQ questions did the same.

- **Fix:** CSS only, in `academy.css`, scoped to `#app .about-page`. The Somali stays the heading. The English goes on its own line under it, in the body font at 1 rem, weight 600, in the secondary ink. FAQ summaries get the same treatment, with the expand arrow kept next to the Somali.
- **Standalone `about.html`:** unchanged. It already shows one language at a time.
- **Checked:** every two-language heading's English line starts below its Somali line. Screenshot `reports/merge/about_headings.png`.

### (b) GED Math lesson 1: "in three clothes"

The lesson is in `app/academies.js`, GED Math `lessons[0]` (`id: "fracpct"`, "Fractions, decimals and percents are the same idea").

| | Text |
|---|---|
| English, before | "1/2, 0.5 and 50% are the same amount **in three clothes**. To change a fraction to a percent: divide the top by the bottom, then multiply by 100." |
| Somali (unchanged) | "1/2, 0.5 iyo 50% waa isku qiyaas **saddex dhar oo kala duwan**. …" |
| **English, after** | "1/2, 0.5 and 50% are the same amount **written in three different ways**. To change a fraction to a percent: divide the top by the bottom, then multiply by 100." |

- **The Somali:** "saddex dhar oo kala duwan" means "three different outfits", a figure of speech for one amount shown in three forms. The English now says that plainly.
- **Audio:** this sentence has no recorded clip, so no audio was affected.
- **Grep of all GED content** for clothing words, in English (clothes, clothing, outfit, dress, wear, shirt, coat, jacket, shoes, uniform) and Somali (dhar, labbis, maro, shaati, kabo, jaakad):
  - "three clothes" was the only mistranslation.
  - The other hits are real clothing in price problems, and their Somali matches: a $40 shirt at 50% off; $80, $120 and $90 jackets or coats; $120 shoes; a $25 shirt with tax; "a shirt costs x dollars"; and "A work uniform", a deliberate wrong option in a vocabulary question.
- **FOR ZAMZAM CHECK:** the Somali "saddex dhar oo kala duwan" is itself the clothing image. Zamzam may prefer a plainer wording such as "saddex qaab oo kala duwan". I didn't change the Somali.

### (c) "Macallinka AI" now opens the AI tutor itself

**The cause:** `window.__seaTutor` opened the learner's next lesson (Lesson 2 for this learner) and expanded that lesson's help panel. Home's `#p1Tutor`, More's `moreTutor`, Profile's `#homeAiTutor` and the "Ask the AI tutor" tool all call it.

**The fix, in `academy-ui.js`:**
- **Shared form:** the tutor's notice, question box and answer are now built by one function, `tutorForm`. The lesson help panel uses it unchanged, still sending that lesson as context.
- **New `tutor` view (`renderTutor`):**
  - its own page, with a "Hoyga / Home" back button and the title "Macallinka AI";
  - the same privacy note and form;
  - each question is sent with the learner's next lesson as context, which keeps answers grounded as before.
- **Router:** knows the `tutor` view.
- **`__seaTutor`:** now opens that view. All four entry points open the tutor, not a lesson.

**No new Somali strings.** Every label already existed: "Macallinka AI", "Hoyga", and the panel's own texts.

**Checked:** Home → Macallinka AI shows the tutor page (`view === 'tutor'`) with no lesson help panel. A question gets an answer, and Back returns to Home. Screenshot `reports/merge/tutor_page.png`.

### (d) The games code is no longer fetched

- **Router:** `academy-ui.js` no longer lazy-loads `world.js` and `games.js` for `play`. A comment marks why.
- **Service worker CORE:** it also precached both files on every install, which still downloaded the games code. I removed them from CORE.
- **Kept:** the files stay in the repo, untouched.
- **Unreachable as before:** no button links to them, and the `play` route now loads nothing and draws no games screen.
- **Checked:** calling the old route makes no request for either file, and `renderPlay` and `__GM` don't exist.

## Coat

- **Registry:** `python3 tools/pictures_index.py` reports "index.json: 100 words · aliases.json: 41 phrases · no picture file: none". **The registry count is 100.**
- **About credits:** the section now lists **100** credits, "Show all 100 picture credits".
- **Coat shows its photo** in Lesson 92's New words and in the dictionary. Screenshots `reports/merge/L92_coat_photo.png` and `dict_coat_photo.png`.

## Service worker

- `CACHE` is now **`sea-f60-bugfix-merge`**.
- `sea-images` is unchanged and still kept across bumps.
- CORE has no images, and no longer has `games.js` or `world.js`.

## Gates (on the merged main)

| Gate | Expected | Result |
|---|---|---|
| Full suite (`node --test tests/*.cjs`) | 14/14 | **14 / 14** |
| `reports/phase1/p1_checks.cjs` | 121/121 | **121 / 121** |
| `reports/phase2/p2_shots.cjs all` | 82/82 | **82 / 82** |
| `reports/phase2/listen_checks.cjs` | 30/30 | **30 / 30** |
| `reports/bugfix/bugfix_checks.cjs` | 30/30 | **30 / 30** |
| `reports/pictures-b001/manual_check.cjs` | 34/34 | **36 / 36** (see below) |
| Robot-voice scenarios (`reports/merge/robotvoice_check.cjs`) | – | **16 / 16** |
| Merge manual pass (`reports/merge/manual_pass.cjs`) | – | **12 / 12** |

The logs are in `reports/merge/gates/`.

**Robot-voice scenarios:**
- **No clip:** silence and the message, with `lastMissing` recorded and 0 `speak` calls and 0 utterances. A second miss behaves the same.
- **A 404 clip:** silence, "Codku ma bilaaban…", and `lastMissing` recorded, with 0 device-voice calls.
- **A normal clip:** lesson 1's "A book is on the table." plays its recorded clip (route `media`), with 0 device-voice calls.

**Merge manual pass:**
- **Home:** the next-lesson button is there ("XIGA · CASHARKA 1 Alifbeetada A ilaa F · Sii wad barashada").
- **Lesson 1:** the picture cards render (apple on the first screen; apple, book, cat, dog, egg and fish under New words).
- **Coat:** its photo shows in Lesson 92 and the dictionary.
- **Item 7:** 7a, 7b, 7c and 7d are all checked.
- **Page errors:** none.

## Test changes, and why

Each one is an assertion that encoded the behaviour item 7 removes:

1. **`tests/ui.cjs`, games block:** it opened the games by route and tested Word Town's canvas, which depends on the loads 7(d) removes. It now asserts the opposite: the `play` route fetches neither file and no games code or state exists. The test count is still 14.
2. **`tests/ui.cjs`, the `#homeAiTutor` step:** it expected the lesson help panel (`open=""`) and left through the lesson's back button. It now expects the tutor view and leaves through `#tutorBack`.
3. **`reports/phase1/p1_checks.cjs`, `home.route.p1Tutor`:** it expected a lesson with an open help panel, which was the 7(c) bug. It now expects the tutor view. The count is still 121.
4. **`reports/pictures-b001/manual_check.cjs`:**
   - **Counts:** the registry and credits counts went from 99 to 100, and the cache name to `sea-f60-bugfix-merge`.
   - **The no-photo cases** moved from coat to "sunny" (no photo), in the lesson, dictionary and word bank.
   - **Two new checks** confirm coat's photo in Lesson 92 and the dictionary. That's why it's 36 checks, not 34.
5. **The robot-voice scenario check** was copied from the `robotvoice-fix` branch, where it lived, into `reports/merge/`. It now expects the bug-fix message texts. The old "toast shows once" check became "a second miss gives the same message, still no voice", because the bug-fix message has no 8 s throttle.

## Failures along the way (all fixed before this report)

- **First suite run, 13/14:** the stale tutor assertion (item 2 above). After fixing it, the suite stopped at the stale `#backPath` step. Both were updated.
- **First pictures run:** the hard-coded cache name `sea-f59-pictures-b001`, now updated.
- **First merge manual pass:** my check's text match was case-sensitive, and the Home button shows "CASHARKA" in capitals.

None of these was a product bug. **Nothing is failing now.**

## FOR ZAMZAM CHECK

- **No new Somali strings.**
- **Optional:** whether "saddex dhar oo kala duwan" in GED Math lesson 1 should become a plainer "saddex qaab oo kala duwan" (see 7b).
- **Still open from earlier:** the four English picture-credit labels from batch 1.
