# Pictures batch 1 (b001): report

- **Where:** `~/Projects/sea-f56-phase2`, branch `pictures-b001`, cut from GitHub `main` at `e0e5235` (`sea-f58-robotfix`, the robot-voice fix). Local `main` was fast-forwarded first.
- **Not published:** nothing was pushed, and the push URL is still `DISABLED-no-publish`.
- **Committed:** on the branch only.

## Registry

| | |
|---|---|
| `images/index.json` | **99 words** → `"b001/<word>.webp"`, generated from `images/b001/words.json` |
| `images/aliases.json` | 41 lesson phrases → their word (see below) |
| `words.json` entries | 100: **"coat" has no photo file and no credit**, so it is left out of the registry and renders as before |
| Credits | 99, one per photo |

- **How to rebuild:** `python3 tools/pictures_index.py` regenerates both registry files and the credits list. Run it again for each new batch (`images/b002/…`).
- **Aliases:**
  - **Why:** 41 words are first taught inside a phrase. In lesson 101 the card reads "clean bedroom", not "bedroom". An exact word match would never show those photos in the lesson that teaches them.
  - **What it does:** `aliases.json` maps each `taught_as` phrase from `words.json` to its word, so lesson 101 shows the bedroom, bathroom, garden, window and floor photos.
  - **Effect on the registry:** none. `index.json` stays the plain 99-word mapping.

## Files changed

| File | Change |
|---|---|
| `app/pictures.js` (new) | Loads the registry and has `picOr(word, fallback, size)`. For a registry word it returns a lazily loaded `<img>`; otherwise it returns exactly the HTML the slot showed before. A failed image removes itself (`onerror="this.remove()"`). Before the registry has loaded, a slot holds an invisible `display:contents` marker that is swapped in place once it arrives, with no re-render. |
| `app/learn.js` | Four call sites, slot only: the word row on lesson 1's first screen; each "New words" card (lesson step 2); the review flashcard's picture stages 1 and 2; its "Show picture" hint. |
| `app/extras.js` | Word-bank grid: the photo in the tile's existing picture slot. |
| `academy-ui.js` | Dictionary: the photo at the start of each search-result row and each lesson-word tile, and above the main English entry (not on the "Other entries" repeats or Somali entries). |
| `academy.html` | Loads `app/pictures.js` after `app/core.js`. |
| `academy.css` | Picture sizes. Every photo is rounded with `object-fit: cover`. |
| `about.html` | New **Picture credits** section inside `#aboutContent`, generated from `credits.json`. It has all 99 attributions, each with a Source link, in a "Show all 99 picture credits" list. It appears on `about.html` and in the in-app About view. |
| `sw.js` | See "Service worker" below. |
| `tools/pictures_index.py` (new) | Builds `index.json`, `aliases.json` and the credits section. |

**Picture sizes in `academy.css`:**

| Where | Size |
|---|---|
| Lesson, flashcard and word-bank cards | 128 × 96 |
| Dictionary rows and tiles | 64 × 48 |
| Dictionary entry | 144 × 108 |

**What a photo replaces:**
- **Words with a photo:** in the slots above, the photo replaces the slot's emoji or drawing. Apple used to show 🍎 and now shows the photo.
- **Words without one:** byte-for-byte the same HTML as before (checked for coat against an empty registry).
- **Left as they were:** the picture-choice quizzes (pick the right picture) and the scenes, so quiz behaviour doesn't change.

### Service worker

- **Cache version:** `CACHE` bumped `sea-f58-robotfix` → **`sea-f59-pictures-b001`**.
- **`CORE`:** the only addition is `./app/pictures.js`. **No images are in `CORE`.**
- **New runtime cache `sea-images`:** cache-first for picture files under `/images/` (`.webp`, `.jpg`, `.png`, `.avif`). A photo is fetched the first time it's viewed, then served from the cache, including offline.
- **The registry files stay network-first:** `images/index.json` and `images/aliases.json` don't go cache-first, so a new batch shows up without a manual cache clear. They're still cached for offline through the normal path.
- **`activate` keeps `sea-images`:** it no longer deletes that cache on a `CACHE` bump, so viewed photos survive updates.

## Gates

| Gate | Robot-voice fix | This branch |
|---|---|---|
| Full suite (`node --test tests/*.cjs`) | 14 / 14 | **14 / 14** |
| `reports/phase1/p1_checks.cjs` | 109 / 109 | **109 / 109** |
| `reports/phase2/p2_shots.cjs all` | 82 / 82 | **82 / 82** |
| `reports/phase2/listen_checks.cjs` | 30 / 30 | **30 / 30** |
| `reports/pictures-b001/manual_check.cjs` (new) | – | **34 / 34** |

- **Logs:** `reports/pictures-b001/gates/` holds the logs and result JSON.
- **Tracked file restored:** `reports/phase1/p1_checks.json` was put back, so the diff holds no result churn.

## Manual pass

The script is `reports/pictures-b001/manual_check.cjs`, run against this branch on 127.0.0.1 in a 390 px phone viewport. The screenshots are in `reports/pictures-b001/`.

**Lessons**
- **Lesson 1, first screen:** the apple photo is in the word row. The welcome page loads no photos. Screenshot `L1_first_apple.png`.
- **Lesson 1, New words:** apple ✅ and book ✅. Cat, dog, egg and fish also have photos. All are `loading="lazy"` and 96 px tall. The one card without a photo (the letter "a") is unchanged. Screenshot `L1_new_words.png`.
- **Lesson 5:** sun ✅, school ✅. Screenshot `L5_new_words.png`.
- **Lesson 61:** banana ✅, water ✅. Bread, rice, milk, tea and meat also have photos. Screenshot `L61_new_words.png`.
- **Coat (lesson 92):**
  - no photo, no marker, no empty box;
  - it keeps its existing drawing;
  - its HTML is identical to a build with no pictures.
  - Screenshot `L92_coat_no_picture.png`.
- **Lesson 101:** "clean bedroom" shows the bedroom photo through the alias.
- **Locked lessons:** lessons 5, 61, 92 and 101 are locked for a new learner, so the check opened each one with the same steps `openLesson()` uses once a lesson is unlocked.

**Dictionary**
- **Searches:** apple, banana, water, school, book and sun each show the photo above the entry and in the result row. Screenshot `dict_apple.png`.
- **Coat:** no photo, and the page looks normal. Screenshot `dict_coat.png`.

**Other views**
- **Review flashcard (stage 1):** the apple photo shows. Screenshot `review_flashcard_apple.png`.
- **Word bank:** chicken shows its photo and coat shows none. Only chicken and flour from this batch are in the 1,000-word bank.

**Failures and credits**
- **A photo that fails (404):** it removes itself, and the card and page keep working. There were no page errors.
- **Credits:** `about.html` lists 99 credits with 99 Source links, with no sideways scroll on a phone. The in-app About view lists the same 99. Screenshot `about_picture_credits.png`.

**Service worker**
- **Active cache:** `sea-f59-pictures-b001`.
- **Precache:** contains no `/images/` entries.
- **After viewing banana:** `sea-images` holds `/images/b001/banana.webp`, which still loads with the network off.

## FOR ZAMZAM CHECK

These labels are English for now. Each needs a Somali version:

1. **"Picture credits":** the About section heading.
2. **"The word pictures are photos shared under Creative Commons licences or in the public domain. They were resized and converted to WebP for this site. Each one is credited below.":** the About intro line.
3. **"Show all 99 picture credits":** the button that expands the list.
4. **"Source":** the link after each credit.

No other new text. The attributions themselves stay in English, as their licences give them.

## Notes for the owner

- **Licences:** 61 CC BY 2.0, 32 CC BY-SA 2.0, 5 CC0 1.0 and 1 Public Domain Mark 1.0. That's why the intro says "or in the public domain".
- **Photos were changed:** they were resized and converted. CC BY asks that changes be noted, so the intro says so.
- **Coat:** it needs a photo and a credit in a later batch.
- **Word bank:** it overlaps this batch on only two words (chicken, flour). The lesson cards, flashcards and dictionary are where these photos show.

## Diff

```
 about.html    | 110 +   Picture credits section (generated)
 academy-ui.js |  12 +/- dictionary rows, tiles, main entry
 academy.css   |  10 +   picture sizes
 academy.html  |   1 +   app/pictures.js
 app/extras.js |   2 +/- word-bank tile
 app/learn.js  |   8 +/- lesson 1 row, New words cards, flashcard stages + hint
 sw.js         |  24 +/- CACHE sea-f59-pictures-b001, sea-images cache-first, kept on activate
 + app/pictures.js, tools/pictures_index.py, images/index.json, images/aliases.json, images/b001/ (99 webp + words.json + credits.json)
 + reports/pictures-b001/ (manual check, logs, screenshots)
```
