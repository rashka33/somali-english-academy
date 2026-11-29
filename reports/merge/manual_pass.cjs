// Merge manual pass (bug fixes + pictures + item 7) -> reports/merge/manual_pass.json + screenshots
// NODE_PATH=... CHROMIUM_PATH=... node reports/merge/manual_pass.cjs [port]   (static server on 127.0.0.1)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ORIGIN = 'http://127.0.0.1:' + (process.argv[2] || '8780'), BASE = ORIGIN + '/academy.html', OUT = __dirname;
const R = {}, fails = [];
const ok = (id, cond, detail) => { R[id] = { pass: !!cond, detail }; if (!cond) fails.push(id); console.log((cond ? 'PASS ' : 'FAIL ') + id, detail === undefined ? '' : JSON.stringify(detail)); };
const pics = p => p.evaluate(async () => { const out = []; for (const i of document.querySelectorAll('#app img.vocab-pic')) { i.scrollIntoView({ block: 'center' }); for (let t = 0; t < 40 && !i.complete; t++) await new Promise(r => setTimeout(r, 100)); out.push({ word: i.getAttribute('src').split('/').pop().replace('.webp', ''), loaded: i.naturalWidth > 0 }); } window.scrollTo(0, 0); return out; });

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await c.route(/cloudflareinsights|ytimg|youtube/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const gameReqs = []; p.on('request', r => { if (/\/(games|world)\.js(\?|$)/.test(r.url())) gameReqs.push(r.url()); });
  await p.goto(BASE); await sleep(1200); await p.click('#welcomeStart'); await sleep(1200);
  await p.evaluate(() => { S.profile.sndNote = true; save(); });

  // Lesson 1: picture cards still render (bug-fix lesson code + pictures)
  let ps = await pics(p);
  ok('L1.first.applePicture', ps.some(x => x.word === 'apple' && x.loaded), ps);
  await p.evaluate(() => { step = 2; renderLesson(); }); await sleep(600); ps = await pics(p);
  ok('L1.words.pictureCards', ['apple', 'book', 'cat', 'dog', 'egg', 'fish'].every(w => ps.some(x => x.word === w && x.loaded)), ps.map(x => x.word));
  await p.screenshot({ path: path.join(OUT, 'L1_picture_cards.png'), fullPage: true });

  // Home: the bug-fix next-lesson button
  await p.evaluate(() => { setNav('home'); render(); }); await sleep(800);
  const nx = await p.evaluate(() => { const b = document.getElementById('p1Next'); return b ? b.innerText.replace(/\s+/g, ' ').trim() : null; });
  ok('home.nextLessonButton', !!nx && /Casharka 1|Lesson 1/i.test(nx), nx);
  await p.screenshot({ path: path.join(OUT, 'home_next_lesson.png') });

  // Coat: its photo in Lesson 92 and in the dictionary
  await p.evaluate(() => { cur = LESSONS[91]; step = 2; setNav('lesson'); renderLesson(); }); await sleep(700); ps = await pics(p);
  ok('L92.coatPhoto', ps.some(x => x.word === 'coat' && x.loaded), ps.map(x => x.word));
  await p.evaluate(() => { const row = Array.from(document.querySelectorAll('#app .vitem')).find(el => /^coat$/i.test(el.querySelector('b').textContent.trim())); if (row) row.scrollIntoView({ block: 'center' }); }); await sleep(300);
  await p.screenshot({ path: path.join(OUT, 'L92_coat_photo.png') });
  await p.evaluate(() => { window.__seaGo('dict'); }); await sleep(700);
  await p.fill('#dictionaryQuery', 'coat'); await p.evaluate(() => document.getElementById('dictionaryForm').requestSubmit()); await sleep(1500); ps = await pics(p);
  ok('dict.coatPhoto', ps.some(x => x.word === 'coat' && x.loaded), ps.map(x => x.word));
  await p.screenshot({ path: path.join(OUT, 'dict_coat_photo.png') });

  // 7c: "Macallinka AI" on Home opens the tutor itself
  await p.evaluate(() => { setNav('home'); render(); }); await sleep(600);
  await p.click('#p1Tutor'); await sleep(600);
  const tu = await p.evaluate(() => ({ view, lesson: view === 'lesson', textarea: !!document.querySelector('#academyTutor textarea'), lessonHelp: !!document.getElementById('lesTutor'), h1: (document.querySelector('#app h1') || {}).textContent }));
  ok('7c.tutorOpensItself', tu.view === 'tutor' && tu.textarea && !tu.lessonHelp && tu.h1 === 'Macallinka AI', tu);
  await p.route('https://somali-academy-tutor.rashkaa33.workers.dev', r => r.fulfill({ json: { answer: 'Tutor answer from its own page.' } }));
  await p.fill('#academyTutor textarea', 'Explain hello'); await p.click('#academyTutor button[type="submit"]');
  await p.getByText('Tutor answer from its own page.', { exact: true }).waitFor({ timeout: 5000 }).catch(() => {});
  ok('7c.tutorAnswers', await p.getByText('Tutor answer from its own page.', { exact: true }).count() === 1);
  await p.screenshot({ path: path.join(OUT, 'tutor_page.png') });
  await p.click('#tutorBack'); await sleep(400);
  ok('7c.backToHome', await p.evaluate(() => view === 'home'));

  // 7a: About headings: Somali heading, English on its own line under it
  await p.evaluate(() => { setNav('about'); renderAbout(); });
  await p.waitForFunction(() => document.querySelectorAll('#app .about-page h2').length > 3, null, { timeout: 8000 }).catch(() => {});
  const ab = await p.evaluate(() => Array.from(document.querySelectorAll('#app .about-page h2')).filter(h => h.querySelector('span[lang="so"]') && h.querySelector('span[lang="en"]')).map(h => { const so = h.querySelector('span[lang="so"]').getBoundingClientRect(), en = h.querySelector('span[lang="en"]').getBoundingClientRect(); return { text: h.innerText.replace(/\n/g, ' | '), enBelow: en.top >= so.bottom - 1 }; }));
  ok('7a.aboutHeadingsSeparated', ab.length >= 5 && ab.every(x => x.enBelow), ab);
  await p.screenshot({ path: path.join(OUT, 'about_headings.png') });

  // 7d: the old play route fetches no games code
  await p.evaluate(() => window.__seaGo('play')); await sleep(700);
  ok('7d.noGamesFetched', gameReqs.length === 0 && await p.evaluate(() => typeof window.renderPlay === 'undefined'), gameReqs);

  // 7b: the GED Math lesson 1 sentence (the fixed English is in the shipped file; the old phrase is gone)
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'app', 'academies.js'), 'utf8');
  ok('7b.gedSentenceFixed', !/three clothes/i.test(src) && src.includes('1/2, 0.5 and 50% are the same amount written in three different ways.'));
  ok('noPageErrors', errs.length === 0, errs);
  await b.close();
  fs.writeFileSync(path.join(OUT, 'manual_pass.json'), JSON.stringify(R, null, 1));
  console.log(fails.length ? 'FAIL: ' + fails.join(', ') : 'PASS: ' + Object.keys(R).length + '/' + Object.keys(R).length);
  process.exit(fails.length ? 1 : 0);
})();
