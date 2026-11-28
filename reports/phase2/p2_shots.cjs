// Phase 2 gate: node reports/phase2/p2_shots.cjs <outdir> [port] [section|all]
// Opens every screen of a section as a returning learner at 390 px and 1280 px with the DEVICE IN DARK MODE,
// screenshots it, and checks the light look holds: <html data-theme="light">, paper body, no large dark surface, no horizontal scroll.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const [out, port = '8780', only = 'all'] = process.argv.slice(2);
const cit = r => `window.__czRoute = ${JSON.stringify(r)}; window.__seaGo("cit")`;
// three due flashcards (same {en, so, box, due} shape the lessons write)
const SRS = "S.srs = [['water','biyo'],['thank you','mahadsanid'],['house','guri']].map(w => ({ en: w[0], so: w[1], box: 0, due: 0 })); ";
const GED = "acadTab='ged'; gedView='home'; gedSubj=null; window.__seaGo('acad')";
const gedSubj = async p => { await p.locator('#app .u-stack .card .btn').nth(1).click(); await sleep(700); };  // Mathematical Reasoning
const SECTIONS = {
  '1-lessons': [['lessons', "window.__seaGo('simpleLessons')"], ['lesson', 'openLesson(4)'], ['lesson_mid', 'openLesson(4)', '#lesNav .btn:not(.secondary), .lesnav .btn:not(.secondary)']],
  '2-review': [['review_empty', "S.srs = []; window.__seaGo('review')"],
    ['review_card', SRS + "window.__seaGo('review')"], ['review_answer', SRS + "window.__seaGo('review')", '#showAns', null, '#ansBox']],
  '3-dictionary': [['dictionary', "window.__seaGo('dict')"], ['dictionary_search', "window.__seaGo('dict')", null, async p => { await p.fill('#dictionaryQuery', 'water'); await sleep(600); }],
    ['dictionary_entry', "window.__seaGo('dict')", null, async p => { await p.fill('#dictionaryQuery', 'water'); await sleep(500); await p.locator('.dictionary-course-word').first().click(); await sleep(2500); }]],
  '4-more-profile-about': [['more', "window.__seaGo('more')", null, null, null, { absent: '#morePlay', absentText: 'Ku celceli & ciyaar' }], ['profile', "window.__seaGo('profile')"],
    ['about', "window.__seaGo('about')", null, async p => { await p.waitForSelector('#app .about-page .about-block h2', { timeout: 8000 }).catch(() => {}); }, null, { present: '#app .about-page .about-block h2', text: 'Waa maxay Somali English Academy?' }]],
  '5-forms': [['forms', "acadTab='forms'; window.__seaGo('acad')", null, async p => { if (await p.locator('#formBack').count()) { await p.click('#formBack'); await sleep(500); } }], ['form_open', "acadTab='forms'; window.__seaGo('acad')", null, async p => { if (await p.locator('#formBack').count()) { await p.click('#formBack'); await sleep(500); } await p.locator('#app .lessonrow').first().click(); await sleep(700); }],
    ['form_fields', "acadTab='forms'; window.__seaGo('acad')", null, async p => { if (await p.locator('#formBack').count()) { await p.click('#formBack'); await sleep(500); } await p.locator('#app .lessonrow').first().click(); await sleep(700); }, '#ff_name']],
  '6-ged': [['ged', GED], ['ged_subject', GED, null, gedSubj],
    ['ged_lesson', GED, null, async p => { await gedSubj(p); await p.locator('#app .lessonrow .btn').first().click(); await sleep(800); }],
    ['ged_check', GED, null, async p => { await gedSubj(p); await p.click('#gedDiag'); await sleep(800); }]],
  '7-watch-speaking-cit': [['watch', "window.__seaGo('watch')"], ['speaking', "window.__seaGo('practice')"],
    ...['cards', 'topics', 'mock', 'read', 'write', 'n400', 'interview', 'report', 'mine', 'ear', 'audio', 'wall', 'family'].map(r => ['cit_' + r, cit(r)]),
    ['cit_listen_playing', cit('audio'), null, async p => { await p.click('#lisPlay'); await sleep(6000); }]],
  'phase1': [['home', "window.__seaGo('home')"], ['cit_hub', cit('hub')], ['cit_session', cit('session')]]
};
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const R = {}, fails = [];
  const ok = (id, cond, detail) => { R[id] = { pass: !!cond, detail }; if (!cond) fails.push(id); };
  for (const [w, h] of [[390, 844], [1280, 800]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, colorScheme: 'dark', reducedMotion: 'reduce', serviceWorkers: 'block' });
    await c.route(/cloudflareinsights|ytimg|youtube|googlevideo/, r => r.abort());
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://127.0.0.1:' + port + '/academy.html'); await sleep(1500); await p.click('#welcomeStart'); await sleep(900);
    await p.evaluate(() => { S.profile.name = 'Abdirashid Abi'; S.profile.theme = 'dark'; for (let i = 1; i <= 3; i++) S.completed['L' + i] = { score: 90, date: todayStr() };
      S.citizenship = { v: 1, edition: '2025', civ: { '2025': { known: Object.fromEntries(Array.from({ length: 24 }, (_, i) => [i + 1, 1])), seen: {}, mocks: [] } } }; return save(); });
    await p.reload(); await sleep(1500);
    for (const [sec, screens] of Object.entries(SECTIONS)) {
      if (only !== 'all' && only !== sec) continue;
      for (const [name, nav, click, after, focus, must] of screens) {
        const id = sec + ' ' + name + ' ' + w;
        try {
          await p.evaluate(() => { window.__seaGo('home'); }); await sleep(250);
          await p.evaluate(nav); await sleep(1300);
          if (click) { for (let i = 0; i < 3; i++) { const btn = p.locator(click).first(); if (await btn.count() && await btn.isVisible()) { await btn.click().catch(() => {}); await sleep(450); } } }
          if (after) await after(p);
          await p.evaluate(f => { const e = f && document.querySelector(f); if (e) e.scrollIntoView({ block: 'center', behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' }); }, focus || null); await sleep(300);
          const look = await p.evaluate(() => {
            const lum = c => { const m = c.match(/[\d.]+/g); if (!m || (m[3] !== undefined && +m[3] < .5)) return null; const [r, g, b] = m.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
            const big = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * 0.25 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== 'hidden'; })
              .map(e => ({ tag: e.tagName + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : ''), bg: getComputedStyle(e).backgroundColor, l: lum(getComputedStyle(e).backgroundColor) }))
              // brand teal #0E7C66 / deep teal #0A5C4C cards are the design, not a dark-mode leak
              .filter(x => x.l !== null && x.l < 0.5 && !/^(VIDEO|IFRAME|IMG|CANVAS)/.test(x.tag) && !/^rgb\((14, 124, 102|10, 92, 76)\)$/.test(x.bg));
            return { theme: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor, darkSurfaces: big.slice(0, 4), hscroll: document.documentElement.scrollWidth > innerWidth + 1, view: window.view };
          });
          ok(id, look.theme === 'light' && look.bg === 'rgb(250, 245, 236)' && !look.darkSurfaces.length && !look.hscroll, look);
          if (must) {  // content checks for a screen: an element that must render, or a link that must be gone
            const m = await p.evaluate(m => ({ present: !m.present || !!document.querySelector(m.present), text: !m.text || document.getElementById('app').innerText.includes(m.text),
              absent: !m.absent || !document.querySelector(m.absent), absentText: !m.absentText || !document.getElementById('app').innerText.includes(m.absentText) }), must);
            ok(id + ' content', m.present && m.text && m.absent && m.absentText, m);
          }
          await p.screenshot({ path: path.join(out, `${name}_${w === 390 ? 'phone' : 'wide'}_dark.png`) });
        } catch (e) { ok(id, false, String(e.message).slice(0, 200)); }
      }
    }
    ok('pageErrors ' + w, !errs.length, errs.slice(0, 5));
    await c.close();
  }
  fs.writeFileSync(path.join(out, 'p2_shots.json'), JSON.stringify(R, null, 1));
  console.log(JSON.stringify({ checks: Object.keys(R).length, passed: Object.keys(R).length - fails.length, fails: fails.map(f => [f, R[f].detail]) }, null, 1));
  await b.close();
})();
