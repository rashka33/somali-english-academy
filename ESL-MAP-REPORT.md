# ESL map: report

- **Where:** `~/Projects/sea-f56-phase2`, branch `esl-map`, cut from `main` at `17923e8` (`sea-f60-bugfix-merge`, live).
- **Not pushed, not published.** Committed on the branch only. GitHub `main` is still `17923e8`.

## What was built

The 1,000 lessons are now organised as **5 CEFR levels × 12 units**:

| Level | Lessons |
|---|---|
| A1 | 1–200 |
| A2 | 201–400 |
| B1 | 401–600 |
| B2 | 601–800 |
| C1 | 801–1000 |

The map adds **unit tests**, **stop-and-checks** and **four-skill level gates**, a **Map view**, and a **Home card**. It's structure only: no lesson content changed, and citizenship, GED, dictionary and pictures code is untouched.

- **The data comes from the rule, with no lesson lists typed in:**
  - `app/esl-map.js` holds only the unit table from the brief (title · can-do · skill).
  - Every range is computed: 200 lessons per level; units 1–8 have 17 lessons and units 9–12 have 16, with offsets accumulating.
  - The checks confirm A1 Unit 9 starts at **137** and A1 Unit 12 is **185–200**.
- **Progress** (done / current / locked) comes from `S.completed` only. No new tracking store was added.
  - **Where results go:** unit-test, stop-and-check and gate results go in the existing `S.skillLog`, as `{skill, map, score, of, ok, date}` entries.
  - **`S.completed` is untouched:** about a dozen screens count `Object.keys(S.completed).length` as lessons done, so it has to stay lessons-only.
- **Unit test:**
  - Offered when a unit's lessons are all done.
  - **10 questions drawn only from that unit's lessons' own check items** (`quizList`, unique per lesson since the Nov 28 bug fix). No new questions were written.
  - Spread across the unit, with no answer asked twice. Pass is 7 or more.
  - It uses the lesson check's own question markup and answer rule (`norm` plus the `accept` list), so questions look and score as they do in a lesson.
- **Stop-and-check after units 4, 8 and 12:**
  - Mixed review of the four units just finished: 10 items from those units' check items only.
  - On a fail, the missed words go into Review, and the result screen offers **"Ku celceli"**, which opens Review.
  - It never locks anything.
- **Level gate** (A1→A2, A2→B1, B1→B2, B2→C1): four short tasks, each built from the level's own content. The lesson for each task comes from the last unit with that skill focus. **All four must pass to open the next level's first lesson.**
  - **Listening:** 3 of the level's example sentences, each played from a recorded clip; choose the sentence you heard from 4 level sentences.
  - **Reading:** a level lesson's reading text and 3 of that lesson's own check items.
  - **Writing:** that lesson's own writing prompt, with a minimum word count for the level and at least one of the lesson's words.
  - **Speaking:** record a short answer about a level can-do line, played back to the learner.
- **Map view** (route `map`):
  - The 5 levels form a vertical path, and the learner's level opens by default.
  - Its 12 units are steps marked done, current ("You are here") or locked. Each shows its lessons, skill focus, title, can-do line and a listen button for the can-do clip.
  - **Actions:** open the next lesson; take the unit test (a ✓ once passed); the stop-and-check rows; the gate card.
  - The view scrolls to the learner's place.
- **Home:** one new card under the next-lesson button, **"Your learning map"**, showing the current level and unit (for example "B1 · Unit 6" plus the unit title). Tapping it opens the Map at the learner's position.
  - **Behind a gate:** the card shows "A1 · Level gate", and the next-lesson button opens the gate. Without this, Home's main button would silently do nothing.

## Files changed

| File | Change |
|---|---|
| `app/esl-map.js` (new, 367 lines) | Map data and rule, progress, unit tests, stop-and-checks, gate tasks, the gate lock (wraps `isUnlocked`), Map view, Home card, and the list of lines the clip tool reads |
| `academy-ui.js` | Router only: `map` added to the views and the dispatch (2 lines) |
| `academy.html` | Loads `app/esl-map.js` after `academy-ui.js` |
| `academy.css` | Map and Home-card styles (light paper `#FAF5EC` / teal `#0E7C66`, big text, no dark-mode variants) |
| `sw.js` | `CACHE` bumped `sea-f60-bugfix-merge` → **`sea-f61-esl-map`**; `app/esl-map.js` added to CORE |
| `audio/index.json`, `audio/bundle-17.mp3`, `-18.mp3`, `-19.mp3` (new) | 189 new English clips (4 MB) |
| `tools/esl_map_clips.py` (new) | Clip tool: reads the lines from `app/esl-map.js` itself and reuses `tools/phase1_clips.py` for synthesis and bundling |
| `reports/esl-map/` (new) | `map_checks.cjs` (51 checks), logs, screenshots, the clip manifest, the grep output |
| `reports/pictures-b001/manual_check.cjs` | The expected cache name only (`sea-f61-esl-map`) |

## Audio

**English clips:** generated with Edge TTS (`en-US-AriaNeural`, the existing registry voice and bundle format). 191 map lines in all:

| What | Lines |
|---|---|
| Level names | 5 |
| Unit titles | 60 |
| Can-do statements | 60 |
| New UI strings, including "Unit 1"–"Unit 12" | 54 |
| Gate listening sentences | 12 |

- **Generated now:** 189 of the 191; 2 listening sentences already had clips.
- **Every map line has a clip:** the map check `audio.everyMapLineHasClip` confirms it in the browser.
- **The 12 listening sentences:** they are existing level example sentences. Above A1 the existing registry had no clips for lesson sentences, so the A2, B1 and B2 listening tasks had nothing to play. I generated clips for the sentences those tasks use.
- **Somali:**
  - **No Somali map clips were generated, and no Somali map strings ship.** `nameSo`, `titleSo` and `canDoSo` are `null` for all 5 levels and 60 units.
  - **Wiring:** the map shows a Somali line and its listen button only when the text exists. The button uses the same `speak()` → clip-registry lookup as the English.
  - **To add later:** put the verified text in `app/esl-map.js` and run the clip tool. That's a data change; the code stays the same.
- **Missing clip:** behaves exactly as the robot-fix build does: silence, plus "Codka su’aashan weli lama diyaarin.", with `lastMissing` recorded. Checked with zero device-voice calls.

### Device-voice grep (`reports/esl-map/device_voice_grep.txt`)

It covers 34 shipped `.js`/`.html` files: every tracked file outside `tests/` and `reports/`, plus `app/esl-map.js`.

```
pattern SpeechSynthesisUtterance     -> 0 matches
pattern speakDevice                  -> 0 matches
pattern speechSynthesis\.speak\(     -> 0 matches
pattern \.speak\(                    -> 0 matches
```

What remains of `speechSynthesis` is only `cancel()`: 2 places in `app/core.js` and 1 in `academy-ui.js`. Nothing speaks.

## Gates

| Gate | Target | Result |
|---|---|---|
| Full suite (`node --test tests/*.cjs`) | 14/14 | **14 / 14** |
| `reports/phase1/p1_checks.cjs` | 121 | **121 / 121** |
| `reports/phase2/p2_shots.cjs all` | 82 | **82 / 82** |
| `reports/phase2/listen_checks.cjs` | 30 | **30 / 30** |
| `reports/bugfix/bugfix_checks.cjs` | 30 | **30 / 30** |
| `reports/pictures-b001/manual_check.cjs` | 36 | **36 / 36** |
| Robot-voice scenarios (`reports/merge/robotvoice_check.cjs`) | 16 | **16 / 16** |
| Merge manual pass (`reports/merge/manual_pass.cjs`) | 12 | **12 / 12** |
| **New:** `reports/esl-map/map_checks.cjs` | – | **51 / 51** |

The logs are in `reports/esl-map/gates/`. **Nothing is failing.**

### What the 51 map checks cover

- **Data:**
  - 5 levels × 60 units; every level sums to 200.
  - Level ranges are exactly 1–200, 201–400, 401–600, 601–800 and 801–1000.
  - **No gaps and no overlaps** across all 60 units, and they run contiguously.
  - Unit sizes are 17×8 then 16×4; A1 Unit 9 starts at 137, and A1 Unit 12 is 185–200.
  - Every unit has a title, a can-do line and a skill; no unverified Somali.
- **Tests:**
  - For all 60 unit tests and all 15 stop-and-checks, **every question comes from its own unit's (or its four units') lessons** and is in that lesson's check pool.
  - Each test has 10 questions, with no repeats, spread across the unit.
- **Placement display:**

  | Placed at | Map shows | Lesson unlocked | Home card |
  |---|---|---|---|
  | 1 | A1 · Unit 1 | yes | right |
  | 201 | A2 · Unit 1 | yes | right |
  | 501 | B1 · Unit 6 | yes | right (see flag 1) |
  | 801 | C1 · Unit 1 | yes | right |

- **Gate:**
  - After lessons 1–200, lesson 201 stays locked, and Home's next-lesson button opens the gate.
  - Listening plays recorded clips; reading uses a level text; writing fails when too short and passes properly; speaking uses a level topic.
  - It's still locked at 3 of 4, and all four open 201.
  - A learner already past 201 is never locked.
  - Every gated level can build all four tasks.
- **Unit test flow:** 10/10 is recorded and shown as "Passed ✓" on the map; `S.completed` keeps lesson keys only.
- **Stop-and-check flow:** a fail offers Ku celceli, which opens Review with the missed words, and lesson 69 stays open.
- **Audio:** the can-do clip plays recorded; every map line has a clip; a missing line is silent with the note; zero device-voice calls.
- **Manual pass at A1, B1 and C1:**
  - the learner's level is open with 12 units;
  - the right units are done, now and locked: A1 0 done / now Unit 1; B1 5 done / now Unit 6; C1 0 done / now Unit 1;
  - 12 can-do listen buttons per level; only one level open;
  - another level opens on tap; a unit's button opens its lesson; the Home card opens the map at the learner's position;
  - no page errors.
  - Screenshots: `map_A1.png`, `map_B1.png`, `map_C1.png` (plus `_full`), `home_map_card.png`, `check_fail_review.png`, `gate_A1_ready.png`.

## Flagged instead of guessed

1. **Lesson 501 isn't at the start of a unit.**
   - **The conflict:** the brief says placement at 501 "displays as B1 with units 1–6 passed". But by the brief's own rule, B1 Unit 6 is **lessons 486–502**, so 501 sits inside Unit 6, with 501 and 502 still to do.
   - **What I did:** progress has to come from lesson completion, so the map shows a learner placed at 501 as **"B1 · Unit 6"**, with units 1–5 done and 2 lessons left in Unit 6.
   - **To match the brief exactly, pick one:** move that placement band to **503** (B1 Unit 7's first lesson), or change the unit sizes. Either is a one-line change, but it's the owner's call.
2. **"Khariidada Barashada" isn't an existing app string.** It appears nowhere in the codebase; the only near match is "Khariidadaha maskaxda" (mind maps). Following "do not invent new Somali UI text", the Home card and map title show **"Your learning map"** in English until Zamzam confirms the Somali.
3. **Level names weren't given.** The brief asks for clips of "5 level names" but doesn't list them. I used the standard CEFR names: A1 Beginner, A2 Elementary, B1 Intermediate, B2 Upper Intermediate, C1 Advanced.
4. **Gate pass rules are my defaults:**
   - Listening and reading: 2 of 3 questions.
   - Writing: at least 5 / 10 / 20 / 35 / 50 words for A1 / A2 / B1 / B2 / C1, plus one of the lesson's own words.
   - **Speaking:** the app has no speech scoring. It passes with a recording of at least 3 seconds, or with "I said it out loud" when there's no microphone. That's the same self-report the lesson speaking step uses. It keeps learners without a microphone from being locked out, but it means **the speaking task can't really fail**. Please decide whether that's acceptable for a gate.
5. **Stop-and-check size and pass mark:** not given; I used 10 questions and a pass of 7, the same as the unit test.
6. **Unit tests don't lock anything.** The brief doesn't say they should. A unit counts as done when its lessons are done; the test is offered at the unit end and its pass is shown with a ✓. Only the level gate locks.
7. **Gate lock and current learners:** a level's gate counts as already passed if the learner is placed past it, has been unlocked past it, or has already done the next level's first lesson. So **no current learner is locked out**. A learner who has finished lesson 200 but not started 201 now meets the A1 gate, as the brief intends.
   - **Lesson 200's finish screen** still says "the next one is unlocked". That's existing lesson text, which I left alone because this build is structure only. It's worth a wording change.
8. **Two progress structures now coexist on Home:** the existing "Safarkaaga" journey uses the older 12-stage model, and the new map card uses 5 levels × 12 units. I didn't remove or change the journey. The owner may want to retire one.
9. **No navigation tab** for the map; it's reached from the Home card, as the brief says.
10. **The speaking task plays the learner's own recording back.** That's the learner's voice, not a device voice.
11. **The cache version** was bumped to `sea-f61-esl-map`, the normal practice when shipped files change. The brief didn't mention it.

## FOR ZAMZAM CHECK

**No new Somali shipped.** Where the map shows Somali, it reuses existing app strings: "Hoyga", "Dhegeyso", "Waad gudubtay!", "Ku dhawaaday!", "Mar kale isku day", "Ku celceli", "Sii wad", "Sax! Correct!", "Ma saxna. Not quite.", and "Jawaabta saxda ah".

These need Somali before they can show in Somali mode; they're English for now:

- **Home card and map title:** "Khariidada Barashada" (from the brief, but not found in the app) / "Your learning map".
- **The 5 level names:** Beginner, Elementary, Intermediate, Upper Intermediate, Advanced.
- **The 60 unit titles and 60 can-do lines** (the brief notes they're pending). When they're verified, they go in `titleSo` and `canDoSo`, and their clips come from `tools/esl_map_clips.py`.
- **The map's UI labels** (all in `ESL_UI` in `app/esl-map.js`):
  - Unit, Lessons, Done, You are here, Locked, Open lesson, Unit test, Stop and check, Level gate, Passed, Not passed yet, Start, Back to the map;
  - the test, check and gate notes;
  - Listening, Speaking, Reading, Writing (the lesson steps already use "Dhegeysi", "Hadal", "Akhris" and "Qoraal", which may fit);
  - the gate task instructions: Record, Stop, Check, words, and "I said it out loud";
  - Your score, Try again, Task passed, and "Not yet. Try again."

**Pass/fail headings:** the result screens reuse "Waad gudubtay!" / "Ku dhawaaday!".
