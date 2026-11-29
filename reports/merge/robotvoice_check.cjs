// Robot-voice scenarios on the merged main (bug-fix audio system + robot-voice rule) -> reports/merge/robotvoice_check.json + shots
// NODE_PATH=... CHROMIUM_PATH=... node reports/merge/robotvoice_check.cjs [port]   (static server on 127.0.0.1)
// Counts every device-voice attempt: new SpeechSynthesisUtterance(...) and speechSynthesis.speak(...).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const BASE = 'http://127.0.0.1:' + (process.argv[2] || '8780') + '/academy.html';
const OUT = __dirname;
const R = {}, fails = [];
const ok = (id, cond, detail) => { R[id] = { pass: !!cond, detail }; if (!cond) fails.push(id); console.log((cond ? 'PASS ' : 'FAIL ') + id, detail === undefined ? '' : JSON.stringify(detail)); };
const SPY = () => {
  window.__ttsCalls = 0; window.__utterances = 0;
  const s = window.speechSynthesis;
  if (s) { const o = s.speak.bind(s); s.speak = u => { window.__ttsCalls++; return o(u); }; }
  if (window.SpeechSynthesisUtterance) { const U = window.SpeechSynthesisUtterance; window.SpeechSynthesisUtterance = function (t) { window.__utterances++; return new U(t); }; }
};
const voice = p => p.evaluate(() => ({ speak: window.__ttsCalls, utterances: window.__utterances }));
const toast = p => p.evaluate(() => { const t = document.getElementById('spkToast'); if (!t) return null; const cs = getComputedStyle(t); return { text: t.textContent, shown: cs.display !== 'none' && cs.visibility !== 'hidden' && t.classList.contains('show') !== false }; });

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await c.route(/cloudflareinsights|ytimg|youtube/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(SPY);
  await p.goto(BASE); await sleep(1500); await p.click('#welcomeStart'); await sleep(900);
  await p.waitForFunction(() => window.__audioRegistry && window.__audioRegistry.loaded, null, { timeout: 15000 });
  ok('setup.registryLoaded', await p.evaluate(() => window.__audioRegistry.clips > 0), await p.evaluate(() => window.__audioRegistry.clips));
  // the app's own first-lesson sound note (placement.js) would cover the toast in the screenshot: dismiss it
  // (it wraps speak() and shows once per learner on the first tap in a lesson, clip or not; unchanged by this fix)
  await p.evaluate(() => { S.profile.sndNote = true; save(); const b = document.getElementById('sndNoteBar'); if (b) b.remove(); });
  ok('code.speakDeviceGone', await p.evaluate(() => typeof window.speakDevice === 'undefined'));

  // A. a sentence with no recorded clip -> silence + the existing toast, the gap recorded, no device voice
  const MISSING = 'Zebras quietly juggle seventeen purple umbrellas.';
  ok('A.noClipForText', await p.evaluate(t => !lookupAudioClip(t), MISSING));
  const btn = await p.evaluate(() => { const b = document.createElement('button'); b.id = 'rvTestBtn'; document.body.appendChild(b); return true; });
  await p.evaluate(t => speak(t, false, document.getElementById('rvTestBtn')), MISSING); await sleep(2500);
  const ta = await toast(p);
  ok('A.messageShown', !!ta && /Codka su’aashan weli lama diyaarin/.test(ta.text), ta && ta.text.slice(0, 60));
  ok('A.lastMissing', await p.evaluate(t => window.__audioRegistry.lastMissing === t, MISSING), await p.evaluate(() => window.__audioRegistry.lastMissing));
  ok('A.routeNone', await p.evaluate(() => window.__audioRegistry.lastRoute === 'none'));
  ok('A.buttonCleared', await p.evaluate(() => !document.getElementById('rvTestBtn').classList.contains('speaking')));
  ok('A.nothingPlaying', await p.evaluate(() => (!_mediaEl || _mediaEl.paused) && !_audioCurrent));
  ok('A.noDeviceVoice', (await voice(p)).speak === 0 && (await voice(p)).utterances === 0, await voice(p));
  await p.screenshot({ path: path.join(OUT, 'A_missing_clip_toast.png') });
  // a second miss straight after: still silence + the same message, still no device voice
  await p.evaluate(() => speak('Another sentence that has no clip at all.', false, null)); await sleep(300);
  ok('A.secondMissMessage', /Codka su’aashan weli lama diyaarin/.test((await toast(p)).text) && (await voice(p)).speak === 0, await p.evaluate(() => window.__audioRegistry.lastMissing));

  // B. a normal lesson sentence -> its recorded clip plays as before
  await p.evaluate(() => { window.__audioRegistry.lastPlayed = null; window.__audioRegistry.lastRoute = null; });
  await p.evaluate(() => { window.__seaGo ? window.__seaGo('learn') : null; }); await sleep(800);
  // open lesson 1 and press its first listen button
  const opened = await p.evaluate(() => { try { if (typeof openLesson === 'function') { openLesson(1); return 'openLesson'; } } catch (e) {} return null; });
  await sleep(1200);
  let used = 'lesson button';
  const lb = p.locator('.audio-btn[data-slow="0"][data-speak*=" "]:visible, .voice-btn[data-slow="0"][data-speak*=" "]:visible').first();
  if (await lb.count()) { used = 'lesson 1 listen button: ' + await lb.getAttribute('data-speak'); await lb.click(); } else {
    // first recorded sentence (has a space) that appears in lesson 1's own data
    const t = await p.evaluate(() => { const j = JSON.stringify(LESSONS[0]).toLowerCase(); return Object.keys(_audioReg.map).find(k => k.indexOf(' ') > 0 && /[.?!]$/.test(k) && j.indexOf(k.toLowerCase()) >= 0) || null; });
    used = 'speak() on lesson 1 sentence: ' + t;
    await p.evaluate(x => speak(x), t);
  }
  await p.waitForFunction(() => !!window.__audioRegistry.lastPlayed, null, { timeout: 9000 }).catch(() => {});
  const lp = await p.evaluate(() => ({ route: window.__audioRegistry.lastRoute, played: window.__audioRegistry.lastPlayed }));
  ok('B.recordedClipPlays', ['media', 'webaudio'].includes(lp.route) && !!lp.played, { how: used, opened, ...lp });
  await sleep(600);
  ok('B.noDeviceVoice', (await voice(p)).speak === 0 && (await voice(p)).utterances === 0, await voice(p));
  await p.screenshot({ path: path.join(OUT, 'B_lesson_clip_plays.png') });

  // C. a clip that exists but cannot play (every bundle 404s) -> media fails, Web Audio fallback() -> silence + toast, no device voice
  const p2 = await c.newPage(); p2.on('pageerror', e => errs.push(e.message));
  await p2.addInitScript(SPY);
  await p2.goto(BASE); await sleep(1500);
  await p2.waitForFunction(() => window.__audioRegistry && window.__audioRegistry.loaded, null, { timeout: 15000 });
  await p2.route(/\.(mp3|m4a|ogg|opus|aac|webm)(\?|$)/, r => r.fulfill({ status: 404, body: '' }));
  const key = await p2.evaluate(() => Object.keys(_audioReg.map)[0]);
  await p2.evaluate(k => { _spkToastAt = 0; speak(k); }, key);
  await p2.waitForFunction(() => window.__audioRegistry.lastRoute === 'none', null, { timeout: 15000 }).catch(() => {});
  const tc = await toast(p2);
  ok('C.fallbackSilentWithMessage', await p2.evaluate(() => window.__audioRegistry.lastRoute === 'none') && !!tc && /Codku ma bilaaban/.test(tc.text), { key, err: await p2.evaluate(() => window.__audioRegistry.lastError) });
  ok('C.lastMissing', await p2.evaluate(k => window.__audioRegistry.lastMissing === k, key));
  ok('C.noDeviceVoice', (await voice(p2)).speak === 0 && (await voice(p2)).utterances === 0, await voice(p2));
  await p2.screenshot({ path: path.join(OUT, 'C_clip_fails_toast.png') });

  ok('noPageErrors', errs.length === 0, errs);
  await b.close();
  fs.writeFileSync(path.join(OUT, 'manual_check.json'), JSON.stringify(R, null, 1));
  console.log(fails.length ? 'FAIL: ' + fails.join(', ') : 'PASS: ' + Object.keys(R).length + '/' + Object.keys(R).length);
  process.exit(fails.length ? 1 : 0);
})();
