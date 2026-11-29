// Pictures batch 1 (+ coat, Nov 28 merge): manual pass -> reports/pictures-b001/manual_check.json + screenshots
// NODE_PATH=... CHROMIUM_PATH=... node reports/pictures-b001/manual_check.cjs [port]   (static server on 127.0.0.1)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ORIGIN = 'http://127.0.0.1:' + (process.argv[2] || '8780');
const BASE = ORIGIN + '/academy.html', OUT = __dirname;
const R = {}, fails = [];
const ok = (id, cond, detail) => { R[id] = { pass: !!cond, detail }; if (!cond) fails.push(id); console.log((cond ? 'PASS ' : 'FAIL ') + id, detail === undefined ? '' : JSON.stringify(detail)); };
// every loaded picture on screen: word it belongs to (from its src) + whether it decoded
const pics = p => p.evaluate(() => Array.from(document.querySelectorAll('#app img.vocab-pic')).map(i => ({ word: decodeURIComponent(i.getAttribute('src').split('/').pop().replace('.webp', '')), loaded: i.complete && i.naturalWidth > 0, lazy: i.loading, w: Math.round(i.getBoundingClientRect().width), h: Math.round(i.getBoundingClientRect().height) })));
// lessons past 1 are locked for a new learner; this opens one the way openLesson() does once it is unlocked
const show = (p, n, st) => p.evaluate(([n, st]) => { cur = LESSONS[n - 1]; step = st; setNav('lesson'); renderLesson(); }, [n, st]);
// lazy pictures load when they scroll near the screen: bring each one into view and wait there until it has loaded or failed
const loadAll = async p => { await p.evaluate(async () => { for (const i of document.querySelectorAll('#app img.vocab-pic')) { i.scrollIntoView({ block: 'center' }); for (let t = 0; t < 40 && !i.complete; t++) await new Promise(r => setTimeout(r, 100)); } window.scrollTo(0, 0); }); await sleep(200); };

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await c.route(/cloudflareinsights|ytimg|youtube/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const reqs = []; p.on('request', r => { if (/\/images\/.+\.webp/.test(r.url())) reqs.push(r.url().split('/images/')[1]); });
  await p.goto(BASE); await sleep(1200);
  ok('setup.noPicturesOnWelcome', reqs.length === 0, reqs);
  await p.click('#welcomeStart'); await sleep(1200);
  await p.evaluate(() => { S.profile.sndNote = true; save(); });
  ok('registry.loaded', await p.evaluate(() => PIC_REG && Object.keys(PIC_REG).length === 100 && Object.keys(PIC_ALIAS).length === 41), await p.evaluate(() => [Object.keys(PIC_REG || {}).length, Object.keys(PIC_ALIAS).length]));

  // lesson 1, first screen: the word row (apple)
  await p.evaluate(() => { openLesson(1); }); await sleep(900); await loadAll(p);
  let ps = await pics(p);
  ok('L1.first.applePicture', ps.some(x => x.word === 'apple' && x.loaded), ps);
  await p.screenshot({ path: path.join(OUT, 'L1_first_apple.png') });
  // lesson 1, New words step: apple and book
  await p.evaluate(() => { step = 2; renderLesson(); }); await sleep(700); await loadAll(p);
  ps = await pics(p);
  ok('L1.words.apple', ps.some(x => x.word === 'apple' && x.loaded), ps.map(x => x.word));
  ok('L1.words.book', ps.some(x => x.word === 'book' && x.loaded));
  ok('L1.words.lazy', ps.length > 0 && ps.every(x => x.lazy === 'lazy'));
  ok('L1.words.sameHeight', new Set(ps.map(x => x.h)).size === 1, [...new Set(ps.map(x => x.h))]);
  // words without a picture in that list render as before: emoji / svg / nothing, never an empty picture box
  const l1 = await p.evaluate(() => cur.vocab.map(v => ({ en: v.en, pic: !!picSrc(v.en), vis: !!visualFor(v.en) })));
  const noPic = await p.evaluate(() => Array.from(document.querySelectorAll('#app .vitem')).filter(el => !el.querySelector('img.vocab-pic')).map(el => ({ t: el.querySelector('b').textContent, emptyHost: !!el.querySelector('.pic-host:empty'), wait: !!el.querySelector('.pic-wait') })));
  ok('L1.words.noPicRowsUnchanged', noPic.every(x => !x.emptyHost && !x.wait), noPic.length + ' rows without a picture');
  await p.screenshot({ path: path.join(OUT, 'L1_new_words.png'), fullPage: true });

  // lesson 5: sun and school
  await show(p, 5, 2); await sleep(800); await loadAll(p);
  ps = await pics(p);
  ok('L5.words.sun', ps.some(x => x.word === 'sun' && x.loaded), ps.map(x => x.word));
  ok('L5.words.school', ps.some(x => x.word === 'school' && x.loaded));
  await p.screenshot({ path: path.join(OUT, 'L5_new_words.png'), fullPage: true });

  // lesson 61: banana and water
  await show(p, 61, 2); await sleep(800); await loadAll(p);
  ps = await pics(p);
  ok('L61.words.banana', ps.some(x => x.word === 'banana' && x.loaded), ps.map(x => x.word));
  ok('L61.words.water', ps.some(x => x.word === 'water' && x.loaded));
  await p.screenshot({ path: path.join(OUT, 'L61_new_words.png'), fullPage: true });

  // lesson 92: coat now has its photo (merge, Nov 28); "sunny" (no picture) renders exactly as before; lesson 101 (taught as "clean bedroom"): alias works
  await show(p, 92, 2); await sleep(800);
  await loadAll(p);
  ps = await pics(p);
  ok('L92.coat.hasPicture', ps.some(x => x.word === 'coat' && x.loaded), ps.map(x => x.word));
  const coat = await p.evaluate(() => { const row = Array.from(document.querySelectorAll('#app .vitem')).find(el => /^sunny$/i.test(el.querySelector('b').textContent.trim())); if (!row) return null; return { img: !!row.querySelector('img'), wait: !!row.querySelector('.pic-wait'), emptyHost: !!row.querySelector('.pic-host:empty'), visual: !!row.querySelector('.visEm,.visSvg,.visTile'), visualExpected: !!visualFor('sunny'), html: row.innerHTML.length }; });
  ok('L92.noPicture.sunnyRendersNormally', coat && !coat.img && !coat.wait && !coat.emptyHost && coat.visual === coat.visualExpected, coat);
  await p.screenshot({ path: path.join(OUT, 'L92_coat_and_sunny.png'), fullPage: true });
  await show(p, 101, 2); await sleep(800); await loadAll(p);
  ps = await pics(p);
  ok('L101.alias.cleanBedroom', ps.some(x => x.word === 'bedroom' && x.loaded), { vocab: await p.evaluate(() => cur.vocab.map(v => v.en)), pics: ps.map(x => x.word) });

  // a word without a picture (sunny): the same markup as a build without pictures: compare against an empty registry
  await show(p, 92, 2);
  const before = await p.evaluate(() => { return Array.from(document.querySelectorAll('#app .vitem')).find(el => /^sunny$/i.test(el.querySelector('b').textContent.trim())).outerHTML; });
  const without = await p.evaluate(() => { const keep = PIC_REG; PIC_REG = {}; renderLesson(); const h = Array.from(document.querySelectorAll('#app .vitem')).find(el => /^sunny$/i.test(el.querySelector('b').textContent.trim())).outerHTML; PIC_REG = keep; return h; });
  ok('L92.noPicture.identicalToNoPictures', before === without);

  // dictionary: course rows, lesson tiles and the full entry
  await p.evaluate(() => { window.__seaGo('dict'); }); await sleep(900);
  for (const w of ['apple', 'banana', 'water', 'school', 'book', 'sun']) {
    await p.fill('#dictionaryQuery', w); await p.evaluate(() => document.getElementById('dictionaryForm').requestSubmit()); await sleep(1800); await loadAll(p);
    ps = await pics(p);
    ok('dict.' + w, ps.some(x => x.word === w && x.loaded), ps.map(x => x.word + ':' + x.w + 'x' + x.h));
    if (w === 'apple') await p.screenshot({ path: path.join(OUT, 'dict_apple.png'), fullPage: true });
  }
  for (const w of ['coat']) {
    await p.fill('#dictionaryQuery', w); await p.evaluate(() => document.getElementById('dictionaryForm').requestSubmit()); await sleep(1800); await loadAll(p);
    ps = await pics(p); ok('dict.' + w, ps.some(x => x.word === w && x.loaded), ps.map(x => x.word + ':' + x.w + 'x' + x.h));
    await p.screenshot({ path: path.join(OUT, 'dict_coat.png'), fullPage: true });
  }
  await p.fill('#dictionaryQuery', 'sunny'); await p.evaluate(() => document.getElementById('dictionaryForm').requestSubmit()); await sleep(1800);
  ps = await pics(p);
  ok('dict.sunny.noPicture', ps.length === 0 && await p.evaluate(() => !document.querySelector('#app .pic-wait')), ps.map(x => x.word));
  await p.screenshot({ path: path.join(OUT, 'dict_sunny_no_picture.png'), fullPage: true });

  // flashcards (Review, picture stage 1) and the word bank grid use the same picture
  await p.evaluate(() => { ensureVisual(); S.srs = [{ en: 'apple', so: 'tufaax', box: 0, due: Date.now() - 1000 }]; S.visual.stages.apple = 1; setNav('review'); renderReview(); }); await sleep(700); await loadAll(p);
  ps = await pics(p);
  ok('review.flashcardApple', ps.some(x => x.word === 'apple' && x.loaded), ps.map(x => x.word));
  await p.screenshot({ path: path.join(OUT, 'review_flashcard_apple.png') });
  await p.evaluate(() => { wbQuery = 'chicken'; renderWordBank(); }); await sleep(700); await loadAll(p);
  ps = await pics(p);
  ok('wordbank.chicken', ps.some(x => x.word === 'chicken' && x.loaded), ps);
  await p.evaluate(() => { wbQuery = 'sunny'; renderWordBank(); }); await sleep(500);
  ok('wordbank.sunnyNoPicture', (await pics(p)).length === 0);
  await p.evaluate(() => { wbQuery = ''; });

  // a picture that fails to load removes itself and the page keeps working
  await p.route(/\/images\/b001\/apple\.webp/, r => r.fulfill({ status: 404, body: '' }));
  await p.evaluate(() => { openLesson(1); step = 2; renderLesson(); }); await sleep(400);
  await p.evaluate(() => { const i = document.querySelector('#app img.vocab-pic[src$="apple.webp"]'); if (i) { i.src = 'images/b001/apple.webp?fail=' + Date.now(); } }); await sleep(1200);
  ok('fail.imageRemovesItself', await p.evaluate(() => !document.querySelector('#app img.vocab-pic[src*="apple.webp"]') && !!document.querySelector('#app .vitem')));
  await p.unroute(/\/images\/b001\/apple\.webp/);

  // credits: the About page lists every attribution
  await p.goto(ORIGIN + '/about.html'); await sleep(800);
  const cr = await p.evaluate(() => ({ n: document.querySelectorAll('#pictureCredits .about-credits li').length, links: document.querySelectorAll('#pictureCredits .about-credits a[href^="https://"]').length, heading: (document.querySelector('#pictureCredits h2') || {}).textContent }));
  ok('credits.about100', cr.n === 100 && cr.links === 100 && cr.heading === 'Picture credits', cr);
  await p.click('#pictureCredits summary'); await sleep(300);
  await p.locator('#pictureCredits').screenshot({ path: path.join(OUT, 'about_picture_credits.png') });
  ok('credits.noSideScroll', await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  // the in-app About view (Profile/More -> About) loads about.html's content, credits included
  await p.goto(BASE); await sleep(1500);
  await p.evaluate(() => { setNav('about'); renderAbout(); });
  await p.waitForFunction(() => document.querySelectorAll('#app #pictureCredits .about-credits li').length > 0, null, { timeout: 8000 }).catch(() => {});
  ok('credits.inAppAbout100', await p.evaluate(() => document.querySelectorAll('#app #pictureCredits .about-credits li').length === 100), await p.evaluate(() => document.querySelectorAll('#app #pictureCredits li').length));
  ok('noPageErrors', errs.length === 0, errs);

  // service worker: images are not precached; a viewed picture lands in sea-images and is served offline
  const c2 = await b.newContext({ viewport: { width: 390, height: 844 } });
  await c2.route(/cloudflareinsights|ytimg|youtube/, r => r.abort());
  const q = await c2.newPage();
  await q.goto(BASE); await q.evaluate(() => navigator.serviceWorker.ready); await sleep(1500);
  const sw = await q.evaluate(async () => { const keys = await caches.keys(); const main = keys.find(k => k.startsWith('sea-f')); const mc = main ? (await (await caches.open(main)).keys()).map(r => new URL(r.url).pathname) : []; return { keys, main, coreImages: mc.filter(u => /\/images\//.test(u)) }; });
  ok('sw.cacheBumped', sw.main === 'sea-f60-bugfix-merge', sw.keys);
  ok('sw.noImagesInCore', sw.coreImages.length === 0, sw.coreImages);
  await q.reload(); await sleep(1500);
  await q.evaluate(async () => { const r = await fetch('images/b001/banana.webp'); return r.status; });
  const imgc = await q.evaluate(async () => (await (await caches.open('sea-images')).keys()).map(r => new URL(r.url).pathname));
  ok('sw.viewedPictureCached', imgc.includes('/images/b001/banana.webp'), imgc);
  await c2.setOffline(true);
  const off = await q.evaluate(async () => { try { const r = await fetch('images/b001/banana.webp'); return r.ok && (await r.blob()).size > 1000; } catch (e) { return false; } });
  ok('sw.pictureOffline', off);
  await c2.setOffline(false);

  await b.close();
  fs.writeFileSync(path.join(OUT, 'manual_check.json'), JSON.stringify(R, null, 1));
  console.log(fails.length ? 'FAIL: ' + fails.join(', ') : 'PASS: ' + Object.keys(R).length + '/' + Object.keys(R).length);
  process.exit(fails.length ? 1 : 0);
})();
