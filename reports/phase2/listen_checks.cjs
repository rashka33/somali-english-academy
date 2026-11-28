// Listen-only mode acceptance checks -> reports/phase2/listen_checks.json
// CHROMIUM_PATH=... node reports/phase2/listen_checks.cjs [port]   (Range-capable static server on 127.0.0.1)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const BASE = 'http://127.0.0.1:' + (process.argv[2] || '8780') + '/academy.html';
const R = {}, fails = [];
const ok = (id, cond, detail) => { R[id] = { pass: !!cond, detail }; if (!cond) fails.push(id); };
const bank = ed => JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'civics-' + ed + '.json'), 'utf8')).questions;
// what the mode must say for one question, given the two toggles
const expected = (q, explain, twice) => [q.q, ...(twice ? [q.q] : []), ...q.answers, ...(explain && q.explain_so ? [q.explain_so] : [])];

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await c.route(/cloudflareinsights|ytimg|youtube/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__ttsCalls = 0; const s = window.speechSynthesis; if (s) { const o = s.speak.bind(s); s.speak = u => { window.__ttsCalls++; return o(u); }; } });
  await p.goto(BASE); await sleep(1500); await p.click('#welcomeStart'); await sleep(900);
  await p.evaluate(() => { S.citizenship = { v: 1, edition: '2025', civ: { '2025': { known: {}, seen: {}, mocks: [] } } }; return save(); });
  await p.reload(); await sleep(1500);
  const openListen = async () => { await p.evaluate(() => { window.__czRoute = 'hub'; window.__seaGo('cit'); }); await sleep(1200); await p.click('.p1-parts [data-go="audio"]'); await sleep(500); };
  const count = () => p.locator('#lisCount').innerText();

  // entry point on the Jinsiyadda home; the old mode is gone
  await p.evaluate(() => { window.__czRoute = 'hub'; window.__seaGo('cit'); }); await sleep(1200);
  ok('hub.listenEntry', await p.locator('.p1-parts [data-go="audio"]').count() === 1 && /Dhegeyso/.test(await p.locator('.p1-parts [data-go="audio"]').innerText()));
  ok('hub.oldModeGone', !(await p.evaluate(() => document.body.innerText.includes('Dhegeyso adigoo mashquul ah'))));
  await p.click('.p1-parts [data-go="audio"]'); await sleep(500);
  ok('counter.2025', (await count()) === 'Su’aasha 1 / 128', await count());

  // real audio: record every clip the strict player starts, for the first question and into the second
  const b25 = bank('2025');
  await p.evaluate(() => { window.__lisLog = []; const orig = window.playRecorded; window.playRecorded = function (t, clip, slow, btn, strict, opts) { window.__lisLog.push({ t, strict: !!strict, keep: !!(opts && opts.keepPlaying) }); return orig.apply(this, arguments); }; });
  await p.click('#lisPlay');
  const want1 = expected(b25[0], true, true);
  await p.waitForFunction(n => window.__lisLog.length > n, want1.length, { timeout: 120000 }).catch(() => {});
  const log = await p.evaluate(() => window.__lisLog);
  const routes = await p.evaluate(() => window.__audioRegistry.lastRoute);
  ok('real.order.q1', JSON.stringify(log.slice(0, want1.length).map(x => x.t)) === JSON.stringify(want1), { got: log.slice(0, want1.length + 1).map(x => x.t.slice(0, 40)), want: want1.map(x => x.slice(0, 40)) });
  ok('real.strictOnly', log.length > 0 && log.every(x => x.strict && x.keep), log.length);
  ok('real.handsFree.advancesToQ2', log[want1.length] && log[want1.length].t === b25[1].q && (await count()) === 'Su’aasha 2 / 128', await count());
  ok('real.route.media', ['media', 'webaudio'].includes(routes), routes);
  ok('real.noDeviceVoice', (await p.evaluate(() => window.__ttsCalls)) === 0);
  ok('mediaSession.metadata', await p.evaluate(() => !navigator.mediaSession || !window.MediaMetadata || (navigator.mediaSession.metadata && /Su’aasha 2 \/ 128/.test(navigator.mediaSession.metadata.title))), await p.evaluate(() => navigator.mediaSession && navigator.mediaSession.metadata && navigator.mediaSession.metadata.title));
  // pause really stops the element
  await p.click('#lisPlay'); await sleep(400);
  ok('pause.stops', await p.evaluate(() => { const el = document.getElementById('seaAudioEl'); return !el || el.paused; }) && (await p.getAttribute('#lisPlay', 'aria-pressed')) === 'false');
  // next / previous move the counter; the position is remembered
  await p.click('#lisNext'); await sleep(200); await p.click('#lisNext'); await sleep(200);
  ok('next.counter', (await count()) === 'Su’aasha 4 / 128', await count());
  await p.click('#lisPrev'); await sleep(200);
  ok('prev.counter', (await count()) === 'Su’aasha 3 / 128', await count());
  ok('position.saved', await p.evaluate(() => S.citizenship.listen.pos['2025'] === 2));
  await p.reload(); await sleep(1500); await openListen();
  ok('position.afterReload', (await count()) === 'Su’aasha 3 / 128', await count());

  // whole bank, hands-free, in order — the player stubbed to finish each clip at once (logic, not audio)
  async function fullRun(ed, senior, explain, twice) {
    await p.evaluate(([ed, senior, explain, twice]) => { S.citizenship.edition = ed; S.citizenship.senior = senior; S.citizenship.civ[ed] = S.citizenship.civ[ed] || { known: {}, seen: {}, mocks: [] };
      S.citizenship.listen = { explain, twice, pos: {} }; return save(); }, [ed, senior, explain, twice]);
    await p.reload(); await sleep(1500); await openListen();  // fresh session: start from the saved (empty) position
    const label = await count();
    const got = await p.evaluate(() => new Promise(res => {
      const seen = [], orig = window.playRecorded;
      window.playRecorded = function (t, clip, slow, btn, strict, opts) { seen.push(t); if (!strict || !opts || !opts.keepPlaying) seen.push('!!not-strict'); setTimeout(() => opts.onDone(true), 0); };
      const iv = setInterval(() => { if (document.querySelector('#lisPlay[aria-pressed="false"]') && seen.length) { clearInterval(iv); window.playRecorded = orig; res(seen); } }, 50);
      document.getElementById('lisPlay').click();
    }));
    const qs = bank(ed).filter(q => !senior || q.star65), want = qs.flatMap(q => expected(q, explain, twice));
    return { label, got, want, n: qs.length, doneMsg: await p.locator('.p1-lis-msg').count() };
  }
  for (const [ed, senior, explain, twice, tot] of [['2025', false, true, true, 128], ['2008', false, true, true, 100], ['2025', true, true, true, 20], ['2025', false, false, false, 128]]) {
    const r = await fullRun(ed, senior, explain, twice), id = 'full.' + ed + (senior ? '.65-20' : '') + (explain ? '' : '.noExplain') + (twice ? '' : '.once');
    ok(id + '.counter', r.label === 'Su’aasha 1 / ' + tot, r.label);
    ok(id + '.order', JSON.stringify(r.got) === JSON.stringify(r.want), { clips: r.got.length, want: r.want.length, firstDiff: r.got.findIndex((x, i) => x !== r.want[i]) });
    ok(id + '.finishes', r.doneMsg === 1);
  }
  // every line the mode can play has a registered clip
  const missing = await p.evaluate(lines => lines.filter(t => !lookupAudioClip(t)), [...bank('2025'), ...bank('2008')].flatMap(q => expected(q, true, false)));
  ok('clips.allRegistered', !missing.length, missing.slice(0, 3));
  // leaving the Jinsiyadda view stops playback
  await p.evaluate(() => { S.citizenship.edition = '2025'; S.citizenship.senior = false; return save(); }); await openListen();
  await p.click('#lisPlay'); await sleep(2500);
  await p.evaluate(() => window.__seaGo('home')); await sleep(600);
  ok('leave.stops', await p.evaluate(() => { const el = document.getElementById('seaAudioEl'); return !el || el.paused; }));
  ok('noDeviceVoice.total', (await p.evaluate(() => window.__ttsCalls)) === 0);
  ok('no.pageErrors', !errs.length, errs.slice(0, 3));
  fs.writeFileSync(path.join(__dirname, 'listen_checks.json'), JSON.stringify(R, null, 1));
  console.log(JSON.stringify({ checks: Object.keys(R).length, passed: Object.keys(R).length - fails.length, fails: fails.map(f => [f, R[f].detail]) }, null, 1));
  await b.close();
})();
