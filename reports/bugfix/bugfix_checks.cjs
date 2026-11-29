// Bug-fix (Nov 28) acceptance checks -> reports/bugfix/bugfix_checks.json
// CHROMIUM_PATH=... node reports/bugfix/bugfix_checks.cjs [port]   (Range-capable static server on 127.0.0.1)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ROOT = path.join(__dirname, '..', '..');
const BASE = 'http://127.0.0.1:' + (process.argv[2] || '8780') + '/academy.html';
const R = {}, fails = [];
const ok = (id, cond, detail) => { R[id] = { pass: !!cond, detail }; if (!cond) fails.push(id); };

(async () => {
  // 1. no device voice anywhere in the shipped code
  const js = ['app/core.js', 'app/learn.js', 'app/lessons.js', 'app/speaking.js', 'app/academies.js', 'app/extras.js', 'app/init.js', 'app/home-legacy.js', 'app/placement.js', 'app/design.js', 'app/daily-life.js', 'app/icons.js', 'app/watch.js', 'app/tap-word.js', 'academy-ui.js', 'citizenship.js', 'games.js', 'world.js', 'dictionary-client.js'];
  const utter = js.filter(f => fs.existsSync(path.join(ROOT, f)) && /SpeechSynthesisUtterance|speechSynthesis\.speak\(|speakDevice/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
  ok('audio.noDeviceVoiceInCode', !utter.length, utter);

  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  async function learner(opts = {}) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
    await c.route(/cloudflareinsights|ytimg|youtube/, r => r.abort());
    if (opts.route) await opts.route(c);
    const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.addInitScript(() => { window.__ttsCalls = 0; const s = window.speechSynthesis; if (s) { const o = s.speak.bind(s); s.speak = u => { window.__ttsCalls++; return o(u); }; } });
    await p.goto(BASE); await sleep(1500); await p.click('#welcomeStart'); await sleep(900);
    await p.evaluate(() => { for (let i = 1; i <= 3; i++) S.completed['L' + i] = { score: 90, date: todayStr() }; return save(); });
    await p.reload(); await sleep(1500); await p.evaluate(() => { setNav('home'); render(); }); await sleep(300);
    return [c, p];
  }
  const toast = p => p.evaluate(() => { const t = document.getElementById('spkToast'); return { show: !!(t && t.classList.contains('show')), text: t ? t.textContent : '' }; });

  // 1. audio: no clip -> nothing plays + the existing message; failure -> stop + message; one sound at a time
  {
    let [c, p] = await learner();
    await p.evaluate(() => speak('zzq this sentence has no recorded clip'));
    await sleep(400);
    let tt = await toast(p);
    ok('audio.noClip.message', tt.show && tt.text === 'Codka su’aashan weli lama diyaarin.', tt);
    ok('audio.noClip.nothingPlays', await p.evaluate(() => window.__ttsCalls === 0 && window.__audioRegistry.lastRoute === 'none' && (!document.getElementById('seaAudioEl') || document.getElementById('seaAudioEl').paused)));
    await sleep(4300);
    ok('audio.toast.autoDismiss', !(await toast(p)).show);
    // toast never outlives its screen, and never takes taps
    await p.evaluate(() => speak('zzq another missing clip')); await sleep(200);
    await p.evaluate(() => window.__seaGo('dict')); await sleep(400);
    ok('audio.toast.clearedOnNavigation', !(await toast(p)).show);
    ok('audio.toast.noTaps', await p.evaluate(() => getComputedStyle(document.getElementById('spkToast')).pointerEvents === 'none'));
    // one sound at a time: a second start replaces the first
    const [a, bb] = await p.evaluate(() => { const ks = Object.keys(_audioReg.map); return [ks[10], ks[200]]; });
    await p.evaluate(([a, bb]) => { speak(a); speak(bb); }, [a, bb]); await sleep(2500);
    ok('audio.oneAtATime', await p.evaluate(bb => window.__audioRegistry.lastPlayed && window.__audioRegistry.lastPlayed.text === bb && window.__ttsCalls === 0, bb), await p.evaluate(() => window.__audioRegistry.lastPlayed && window.__audioRegistry.lastPlayed.text));
    ok('no.pageErrors.audio', !p.errs.length, p.errs);
    await c.close();
  }
  {
    // navigation cancels audio that has not started yet: the bundle answers slowly, the learner leaves first
    let [c, p] = await learner({ route: c => c.route(/bundle-0[1-9]\.mp3|bundle-1\d\.mp3/, async r => { await sleep(2500); r.continue().catch(() => {}); }) });
    const k = await p.evaluate(() => Object.keys(_audioReg.map)[5]);
    await p.evaluate(k => { window.__audioRegistry.lastPlayed = null; speak(k); }, k); await sleep(300);
    await p.evaluate(() => window.__seaGo('dict')); await sleep(4500);
    ok('audio.navigationCancelsPending', await p.evaluate(() => { const el = document.getElementById('seaAudioEl'); return (!el || el.paused) && !window.__audioRegistry.lastPlayed && window.__ttsCalls === 0; }), await p.evaluate(() => ({ lp: window.__audioRegistry.lastPlayed, paused: document.getElementById('seaAudioEl') && document.getElementById('seaAudioEl').paused })));
    await c.close();
  }
  {
    // a recorded clip that fails: stop + message, never the device voice (non-strict callers too)
    let [c, p] = await learner({ route: c => c.route(/bundle-\d+\.mp3/, r => r.fulfill({ status: 404, body: '' })) });
    const k = await p.evaluate(() => Object.keys(_audioReg.map)[7]);
    await p.evaluate(k => speak(k), k); await sleep(4000);
    const tt = await toast(p);
    ok('audio.clipFails.stopAndMessage', /Codku ma bilaaban/.test(tt.text) && await p.evaluate(() => window.__ttsCalls === 0 && window.__audioRegistry.lastRoute === 'none'), { toast: tt.text.slice(0, 40), route: await p.evaluate(() => window.__audioRegistry.lastRoute) });
    await c.close();
  }

  // 3. lesson checks: every check asks each thing once; listen-and-type wording only on typing-by-ear items
  {
    let [c, p] = await learner();
    const q = await p.evaluate(() => {
      const bad = [], sizes = {}, instr = [];
      LESSONS.forEach(l => { cur = l; const list = quizList(l), k = list.map(quizKey); sizes[list.length] = (sizes[list.length] || 0) + 1;
        if (new Set(k).size !== k.length || quizTotal(l) !== list.length) bad.push(l.n);
        list.forEach((x, i) => { const d = document.createElement('div'); d.innerHTML = exerciseHTML(x, i, list.length, 'quiz'); const tx = d.innerText;
          const typeByEar = /type what you hear|kadib qor|qor waxaad maqasho/i.test(tx);
          if (typeByEar !== (x.type === 'dictation')) instr.push([l.n, x.type]); }); });
      return { bad, sizes, instr: instr.slice(0, 5), instrCount: instr.length };
    });
    ok('check.noRepeats.all1000', !q.bad.length, q.bad.slice(0, 10));
    ok('check.sizes', q.sizes['5'] === 995 && q.sizes['20'] === 5, q.sizes);
    ok('check.instructionMatchesType', !q.instrCount, q.instr);
    // a hint-assisted answer is not asked again in the same check
    await p.evaluate(() => { openLesson(4); step = 9; qIdx = 0; qCorrect = 0; renderLesson(); }); await sleep(300);
    const asked = [];
    for (let i = 0; i < 12; i++) {
      const st = await p.evaluate(() => ({ step, q: currentEx() && quizKey(currentEx()), rep: repeatMode }));
      if (st.step !== 9 || !st.q) break; asked.push(st.q + (st.rep ? '(repeat)' : ''));
      await p.evaluate(() => { const h = document.getElementById('exHintBtn'); if (h) h.click();
        const ex = currentEx(); const o = [...document.querySelectorAll('#app [data-opt]')].find(b => b.dataset.opt === ex.ans);
        if (o) o.click(); else if (ex.type === 'order') { ex.ans.split(' ').forEach(w => { const ch = [...document.querySelectorAll('#app [data-chip]')].find(b => !b.disabled && b.dataset.chip === w); if (ch) ch.click(); }); document.getElementById('checkEx').click(); }
        else { const inp = document.getElementById('exInput'); if (inp) inp.value = ex.type === 'dictation' ? ex.speak : ex.ans; const ce = document.getElementById('checkEx'); if (ce) ce.click(); } });
      await sleep(700);
      await p.evaluate(() => { const n = document.getElementById('exNext') || document.getElementById('lesNext'); if (n && !n.disabled) n.click(); }); await sleep(400);
    }
    ok('check.hintedNotReasked', asked.length === 5 && new Set(asked).size === 5 && !asked.some(a => /repeat/.test(a)), asked);
    // writing: "Sii wad" waits for text; "Ka bood" is visible and moves on
    await p.evaluate(() => { openLesson(4); step = 6; renderLesson(); }); await sleep(300);
    let w = await p.evaluate(() => ({ next: document.getElementById('lesNext') && document.getElementById('lesNext').disabled, skip: !!document.getElementById('lesSkip') && !!document.getElementById('lesSkip').offsetParent }));
    await p.fill('#lessonWrite', 'I learn the letters.'); await sleep(100);
    const wEnabled = await p.evaluate(() => !document.getElementById('lesNext').disabled);
    await p.fill('#lessonWrite', '   '); await sleep(100);
    const wBack = await p.evaluate(() => document.getElementById('lesNext').disabled);
    ok('writing.continueNeedsInput', w.next === true && wEnabled && wBack, { start: w.next, afterText: wEnabled, blankAgain: wBack });
    ok('writing.skipVisible', w.skip);
    await p.click('#lesSkip'); await sleep(300);
    ok('writing.skipMovesOn', await p.evaluate(() => step === 7));
    // speaking: waits for the mic check or "Waan ku dhawaaqay"
    await p.evaluate(() => { openLesson(4); step = 4; renderLesson(); }); await sleep(300);
    const s0 = await p.evaluate(() => document.getElementById('lesNext').disabled && !!document.getElementById('lesSkip'));
    await p.click('#selfMark'); await sleep(200);
    ok('speaking.continueNeedsInput', s0 && await p.evaluate(() => !document.getElementById('lesNext').disabled), s0);
    ok('no.pageErrors.lesson', !p.errs.length, p.errs);
    await c.close();
  }

  // 4. N-400: 33 unique questions, the torture question once
  {
    let [c, p] = await learner();
    await p.evaluate(() => { window.__czRoute = 'n400'; window.__seaGo('cit'); }); await sleep(1800);
    const n = await p.evaluate(() => { const s = [...document.querySelectorAll('#app .cz-n4 summary')].map(x => x.innerText.trim()); return { n: s.length, unique: new Set(s).size, torture: s.filter(x => /Torture\?/.test(x)).length }; });
    ok('n400.33unique', n.n === 33 && n.unique === 33 && n.torture === 1, n);
    await c.close();
  }

  // 5. review: nothing due -> "review anyway" opens the existing cards; only "Again" changes a schedule
  {
    let [c, p] = await learner();
    await p.evaluate(() => { const later = Date.now() + 5 * 86400000; S.srs = [['water', 'biyo'], ['house', 'guri'], ['thank you', 'mahadsanid']].map((w, i) => ({ en: w[0], so: w[1], box: 2, due: later + i })); return save(); });
    await p.evaluate(() => window.__seaGo('review')); await sleep(600);
    ok('review.anywayOffered', await p.locator('#rvAnyway').count() === 1);
    await p.click('#rvAnyway'); await sleep(400);
    ok('review.anywayOpensCards', await p.locator('#srsBox h2').count() === 1 && /water|house|thank you/.test(await p.locator('#srsBox h2').innerText()));
    const d0 = await p.evaluate(() => S.srs.map(x => [x.box, x.due]));
    await p.click('#showAns'); await sleep(200); await p.click('[data-grade="2"]'); await sleep(300);
    const d1 = await p.evaluate(() => S.srs.map(x => [x.box, x.due]));
    ok('review.anyway.knowKeepsSchedule', JSON.stringify(d0) === JSON.stringify(d1), { before: d0, after: d1 });
    await p.click('#showAns'); await sleep(200); await p.click('[data-grade="0"]'); await sleep(300);
    ok('review.anyway.againReschedules', await p.evaluate(() => S.srs.some(x => x.box === 0)));
    await c.close();
  }

  // 6. dictionary: local first and immediate; the external dictionary only with no local hit, 6 s timeout
  {
    let ext = 0;
    let [c, p] = await learner({ route: c => c.route(/dictionaryapi\.dev|wiktionary\.org/, async r => { ext++; await sleep(12000); r.abort().catch(() => {}); }) });
    await p.evaluate(() => window.__seaGo('dict')); await sleep(400);
    await p.fill('#dictionaryQuery', 'water'); const t0 = Date.now(); await p.click('#dictionaryForm button[type="submit"]');
    await p.waitForSelector('#dictionaryResults .local-entry', { timeout: 3000 }).catch(() => {});
    const localMs = Date.now() - t0;
    ok('dict.localFirst.immediate', await p.locator('#dictionaryResults .local-entry h2').count() === 1 && localMs < 1500, { ms: localMs });
    ok('dict.localEntry.layout', /water/.test(await p.locator('.local-entry h2').innerText()) && /biyo/.test(await p.locator('.local-entry .dictionary-translation').innerText()) && await p.locator('.local-entry .dictionary-actions button').count() === 2);
    await sleep(500); ok('dict.local.noExternalCall', ext === 0, ext);
    await p.fill('#dictionaryQuery', 'qwxzv'); const t1 = Date.now(); await p.click('#dictionaryForm button[type="submit"]');
    await p.waitForFunction(() => !/Raadin|Looking up/.test(document.getElementById('dictionaryResults').innerText), null, { timeout: 15000 }).catch(() => {});
    const extMs = Date.now() - t1;
    ok('dict.external.onlyWithoutLocalHit', ext >= 1, ext);
    ok('dict.external.timeout6s', extMs >= 5500 && extMs <= 7500, { ms: extMs, text: (await p.locator('#dictionaryResults').innerText()).slice(0, 80) });
    ok('no.pageErrors.dict', !p.errs.length, p.errs);
    await c.close();
  }
  fs.writeFileSync(path.join(__dirname, 'bugfix_checks.json'), JSON.stringify(R, null, 1));
  console.log(JSON.stringify({ checks: Object.keys(R).length, passed: Object.keys(R).length - fails.length, fails: fails.map(f => [f, R[f].detail]) }, null, 1));
  await b.close();
})();
