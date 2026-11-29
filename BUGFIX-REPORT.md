# Bug-fix job, Nov 28: report

- **Where:** `~/Projects/sea-f56-phase2`, branch `bugfix-nov28`, cut from live `main` at `c3ea016` (`sea-f57-phase2`).
- **Not published:** nothing was pushed, the push URL is set to `DISABLED-no-publish`, and `sw.js` is still `sea-f57-phase2`.

## Gates

| Gate | Result |
|---|---|
| Full suite (`node --test tests/*.cjs`) | **14 / 14** |
| `reports/phase1/p1_checks.cjs` | **121 / 121** (12 new: Home routing) |
| `reports/phase2/p2_shots.cjs all` (device dark, phone + wide) | **82 / 82** |
| `reports/phase2/listen_checks.cjs` | **30 / 30** |
| `reports/bugfix/bugfix_checks.cjs` (new) | **30 / 30** |

Screenshots are in `reports/bugfix/shots/`, covering every screen. They were shot with the device in dark mode.

## 1. Audio: strict everywhere ✅

- **No device voice:**
  - `speakDevice()` and every device-voice helper are removed from `app/core.js`: the voice scoring and picking, and the `voiceschanged` listeners.
  - No file in the app calls `SpeechSynthesisUtterance` or `speechSynthesis.speak(` any more, and a check scans the shipped code for this.
  - The only `speechSynthesis` left is `cancel()`, which stops anything a browser might still have queued; it never speaks.
- **`speak()` behaviour:**
  - **Clip exists:** it plays the recorded clip.
  - **No clip:** nothing plays, and the existing message "Codka su’aashan weli lama diyaarin." is shown (the exact existing string, with the ’ apostrophe).
  - **Clip list still loading:** `speak()` waits for it, then plays the clip, unless something else started or the screen changed in the meantime.
- **Same fallback for every caller:** a recorded clip that fails to start now stops and shows the existing "Codku ma bilaaban" message, for every caller, not only the citizenship Listen controls. Every caller also gets the same patient start window (5 s for the media element, 8 s for Web Audio). With the device voice gone, the old 1.2 s window would have shown the failure message on a cold first tap.
- **One sound at a time:** the new `stopAllAudio()` stops recorded playback and anything still loading. It also pauses the dictionary's own pronunciation player and clears the notice. It runs:
  - **On every screen change:** a change of view, lesson step, or check/exercise question, or a citizenship mode change. Taps inside the same screen don't cut their own audio.
  - **When the dictionary's pronunciation player starts.**
  - **Through an "epoch" counter:** delayed speech, such as the games' `sayWord` timer, checks it and does nothing if the screen changed meanwhile.
  - Starting any clip already replaced the previous one, and still does.
- **The toast:**
  - "Codku ma bilaaban" is now a small dark-teal status pill above the bottom nav, not the large amber card over the content;
  - it never takes taps;
  - it clears itself after 4 s and on every screen change.
- **Inert settings hidden:** the two "Codka aad doorbidayso / Preferred voice" pickers in the legacy settings would now do nothing, so they are hidden (`hidden`), with their elements and save code kept.
- **Checks:**
  - a missing clip shows the message with zero device-voice calls, and the toast clears itself and on navigation;
  - a second sound replaces the first;
  - audio that hadn't started yet when the learner left the screen never plays;
  - with every audio file returning 404, the result is stop + message with zero device-voice calls.

## 2. Home routing ✅

- **New next-lesson button:** the first card on Home, a solid teal button reading "Xiga · Casharka n", the lesson title, and "Sii wad barashada →". It opens the learner's next unfinished English lesson.
- **Citizenship card (QORSHAHA MAANTA):**
  - it still points to Citizenship, opening today's session;
  - its button reads **"Bilow →"** as an outline button, since "Sii wad barashada" now belongs to the English lesson;
  - it shows the citizenship count on the card: "24 / 128 su’aalood oo aad baratay".
- **Safarkaaga (the journey):**
  - **"Baro"** opens the next unfinished English lesson.
  - **"Is tijaabi"** opens the check (Hubin) of the learner's most recently finished lesson in their current stage, or of the current lesson if none in the stage is finished yet. *See decision 1: the app has no separate stage-level test.*
  - **"Ku celceli"** opens English Review (Ku celceli). *My call; the brief didn't say.*
  - The done marks follow English progress:
    - Baro is done once a lesson in the current stage is finished;
    - Ku celceli is done when the learner has cards and none are due;
    - Is tijaabi is done when the whole stage is finished.
- **Horumarkaaga ring:** counts completed lessons out of 1,000 ("cashir oo la dhammeeyay", "/ 1,000").
- **Tests:** `tests/ui.cjs` reads the "Continue learning" label from the new button. `p1_checks` now asserts the ring (3 / 1000), the citizenship count on its card, the next-lesson button and all three journey routes.

## 3. Lesson check (Hubin) ✅

- **No repeats:**
  - **Rule:** a check keys each item on the answer it tests (sentences ignore punctuation), drops duplicates, and tops up from the lesson's other exercises in a fixed order.
  - **Ordinary lessons:** they keep their same first five items; none had duplicates.
  - **Assessment lessons (250, 400, 600, 800, 1000):** these had 6 repeats each. They now have 20 unique items.
  - **Coverage:** all 1,000 checks are verified (995 × 5 and 5 × 20 unique items).
  - **Hints:** a hint-assisted answer was re-asked at the end of the same check. That re-queue now happens only in the practice exercises (step 8), never in a check (step 9).
- **Instruction matches the item:** the picture-tap listening item showed "…kadib qor / then type what you hear" under its listen buttons. It now shows just the listen buttons and its own line ("Dhegeyso erayga, kadib taabo sawirka saxda ah."). The listen-and-type line appears only on dictation items, and this is verified across all 1,000 checks.
- **Writing and speaking steps:**
  - "Sii wad" starts **disabled**, and a visible **"Ka bood / Skip"** button moves on;
  - **Writing:** "Sii wad" turns on while the text field has text, and off again if it's cleared;
  - **Speaking:** "Sii wad" turns on after the microphone check or "Waan ku dhawaaqay".
- **Bug found while testing:** the generic `render()` doesn't redraw a lesson step; `renderLesson()` does. The "Is tijaabi" route uses `renderLesson()`.

## 4. N-400: no change, needs a look ⚠️

The N-400 list in this build already holds **33 questions, all unique**, and the torture question appears **once**. I checked both the data and the rendered screen.

The row that looks like its twin is the separate N-400 question about **persecution**. It opens with the same long clause ("Have you EVER ordered, incited, called for, committed, assisted, helped with, or otherwise participated in any of the following:") and continues "Causing harm or suffering to any person because of his or her race, religion…". Its Somali explanation and key words are different too.

Removing either question would leave 32 and drop a real question, which goes against "33 unique". So I didn't change the data. I added a check that the list stays at 33 unique questions with the torture question appearing once. *See decision 2.*

## 5. Review (Ku celceli) ✅

- **New button:** when nothing is due, the "Ma jiraan wax maanta ku sugaya" card now has a **"Ku celceli erayada / Review your words"** button. It opens the learner's existing cards, soonest-due first, up to 20, in the normal card player.
- **Reviewing early doesn't move cards forward:**
  - "Waan gartay" and "Waan aqaanaa" leave a card's schedule unchanged;
  - "Ma aqaan" (Again) resets it as usual.
- **Label:** the button reuses an existing app string (Profile → "Tababar iyo muuqaal"), so it adds no new Somali.

## 6. Dictionary ✅

- **Local first:** a search checks the academy's own dictionary (lesson words, the word bank, the core glossary) first.
  - **Local hit:** shown at once (well under a second in the checks) and **no external request is made**.
  - **Exact local word:** shown in the existing entry layout: the word, its lesson number, save and listen buttons, the Somali translation in teal, and the example sentence with its Somali. Other local matches are listed below.
- **External lookup:** the Free Dictionary API, with Somali via Wiktionary, is called only when there's no local hit. The external lookup's timeout is now **6 s** (it was 9 s). After that, the existing "saved definition / unable to connect" handling takes over.
- **Tests:** `tests/ui.cjs` keeps testing the external path (definitions, extra meanings, attribution, saving, offline cache) with a word that has no local entry, "howdy". It now also asserts that a local word ("hello") makes zero external requests.

## 7. MINOR: not done

The request was cut off at "**7. MINOR — (a) About page:**". I didn't guess what it asks. Please resend item 7.

## FOR ZAMZAM CHECK: new Somali strings

**None.** Every Somali label used in this job already existed in the app:
- "Ka bood"
- "Ku celceli erayada"
- "Bilow"
- "Xiga · Casharka n"
- "cashir oo la dhammeeyay"
- "Codka su’aashan weli lama diyaarin."
- "Codku ma bilaaban…"

## Decisions for the owner

1. **"Is tijaabi":** there's no stage-level English test in the app. It opens the most recent lesson check in the current stage. A real stage test (say, ten questions drawn from the stage's lessons) would be a new feature.
2. **N-400:** please confirm the "duplicate" is the persecution question, which is a different real N-400 question that I kept. If it was seen somewhere else, tell me where.
3. **Citizenship card button:** it now reads "Bilow →" so that "Sii wad barashada" can mean the English lesson. I can change that.
4. **Item 7:** needs resending.

## Diff summary (from live `c3ea016`)

```
 academy-ui.js        |  36 ++/-8   Home: next-lesson card, English journey + ring, stage check; screen-change audio stop; local-first dictionary
 academy.css          |  17 +      next-lesson card, citizenship count, compact audio notice
 app/core.js          | 115 +/--   device voice removed; noClip / audioNotice / stopAllAudio / epoch; one fallback + start window for every caller
 app/learn.js         |  19 +/-    no hint re-queue in checks; picture-tap item without the typing line; review anyway; voice picker hidden
 app/lessons.js       |  11 +/-    unique check items (quizKey / quizUnique); assessments draw on every lesson word
 app/placement.js     |  11 +      speaking/writing: "Sii wad" waits for input, "Ka bood" skip
 app/extras.js        |   3 +/-    review anyway keeps the schedule except for "Again"
 app/design.js        |   2 +/-    legacy voice picker hidden
 citizenship.js       |   2 +/-    a mode change stops audio
 dictionary-client.js |   2 +/-    external lookup timeout 9 s -> 6 s
 games.js             |   2 +/-    delayed word audio skips after a screen change
 tests/ui.cjs         |  16 +/-    expectations for the new Home label and local-first dictionary
 reports/phase1/p1_checks.cjs | 16 +  Home routing checks
 reports/bugfix/      bugfix_checks.cjs (+ json, screenshots)
```
