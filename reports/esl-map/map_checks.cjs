// ESL map acceptance checks -> reports/esl-map/map_checks.json + screenshots
// NODE_PATH=... CHROMIUM_PATH=... node reports/esl-map/map_checks.cjs [port]   (static server on 127.0.0.1)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const BASE = 'http://127.0.0.1:' + (process.argv[2] || '8780') + '/academy.html', OUT = __dirname;
const R = {}, fails = [];
const ok = (id, cond, detail) => { R[id] = { pass: !!cond, detail }; if (!cond) fails.push(id); console.log((cond ? 'PASS ' : 'FAIL ') + id, detail === undefined ? '' : JSON.stringify(detail).slice(0, 300)); };
const SPY = () => {
  window.__ttsCalls = 0; window.__utterances = 0;
  const s = window.speechSynthesis; if (s) { const o = s.speak.bind(s); s.speak = u => { window.__ttsCalls++; return o(u); }; }
  if (window.SpeechSynthesisUtterance) { const U = window.SpeechSynthesisUtterance; window.SpeechSynthesisUtterance = function (t) { window.__utterances++; return new U(t); }; }
};
// a learner placed at lesson p, the way placement leaves the store: earlier lessons marked placed, p unlocked
const place = (p, n) => p.evaluate(n => { S.completed = {}; for (let i = 1; i < n; i++) S.completed['L' + i] = { placed: true }; S.profile.unlock = n; S.profile.placedLesson = n > 1 ? n : 0; S.skillLog = []; return save(); }, n);
const openMap = async p => { await p.evaluate(() => { if (typeof hideAudioNotice === 'function') hideAudioNotice(); eslOpen = null; eslRun = null; setNav('map'); render(); }); await sleep(500); };

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await c.route(/cloudflareinsights|ytimg|youtube/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(SPY);
  await p.goto(BASE); await sleep(1500); await p.click('#welcomeStart'); await sleep(1200);
  await p.evaluate(() => { S.profile.sndNote = true; save(); });
  await p.waitForFunction(() => window.__audioRegistry && window.__audioRegistry.loaded, null, { timeout: 15000 });

  // 1. the map data: 5 levels x 12 units, every range from the rule, no gaps or overlaps
  const st = await p.evaluate(() => {
    const units = ESL_MAP.flatMap(L => L.units), cover = new Array(1001).fill(0);
    units.forEach(u => { for (let n = u.from; n <= u.to; n++) cover[n]++; });
    return { levels: ESL_MAP.length, units: units.length, perLevel: ESL_MAP.map(L => L.units.reduce((a, u) => a + (u.to - u.from + 1), 0)),
      levelRanges: ESL_MAP.map(L => [L.from, L.to]), gaps: cover.slice(1).filter(x => x === 0).length, overlaps: cover.slice(1).filter(x => x > 1).length,
      contiguous: units.every((u, i) => i === 0 || u.from === units[i - 1].to + 1), a1u9: ESL_MAP[0].units[8].from, a1u12: [ESL_MAP[0].units[11].from, ESL_MAP[0].units[11].to],
      sizes: ESL_MAP[0].units.map(u => u.to - u.from + 1), texts: units.every(u => u.title && u.canDo && /^(Listening|Speaking|Reading|Writing)$/.test(u.skill)), noSomali: units.every(u => u.titleSo === null && u.canDoSo === null) };
  });
  ok('data.5levels60units', st.levels === 5 && st.units === 60, [st.levels, st.units]);
  ok('data.200perLevel', st.perLevel.every(x => x === 200), st.perLevel);
  ok('data.levelRanges', JSON.stringify(st.levelRanges) === JSON.stringify([[1, 200], [201, 400], [401, 600], [601, 800], [801, 1000]]), st.levelRanges);
  ok('data.noGapsNoOverlaps', st.gaps === 0 && st.overlaps === 0 && st.contiguous, st);
  ok('data.unitSizes', JSON.stringify(st.sizes) === JSON.stringify([17, 17, 17, 17, 17, 17, 17, 17, 16, 16, 16, 16]), st.sizes);
  ok('data.A1U9starts137', st.a1u9 === 137, st.a1u9);
  ok('data.A1U12is185to200', st.a1u12[0] === 185 && st.a1u12[1] === 200, st.a1u12);
  ok('data.everyUnitHasTitleCanDoSkill', st.texts);
  ok('data.noUnverifiedSomali', st.noSomali);

  // 2. unit tests and stop-and-checks draw only from their own lessons' check items
  const dr = await p.evaluate(() => {
    const bad = [], sizes = [];
    ESL_MAP.forEach(L => L.units.forEach(u => {
      const t = eslUnitTest(u); sizes.push(t.length);
      t.forEach(q => { if (q._n < u.from || q._n > u.to) bad.push(u.id + ':' + q._n); const pool = quizList(LESSONS[q._n - 1]).map(x => quizKey(x)); if (pool.indexOf(quizKey(q)) < 0) bad.push(u.id + ':notInPool'); });
      if (new Set(t.map(q => quizKey(q))).size !== t.length) bad.push(u.id + ':dup');
      if (u.u % 4 === 0) { const ch = eslStopCheck(L, u.u), lo = L.units[u.u - 4].from; sizes.push(ch.length); ch.forEach(q => { if (q._n < lo || q._n > u.to) bad.push('check ' + u.id + ':' + q._n); }); }
    }));
    return { bad, sizes: [...new Set(sizes)], spread: new Set(eslUnitTest(ESL_MAP[0].units[0]).map(q => q._n)).size };
  });
  ok('tests.onlyOwnUnitLessons', dr.bad.length === 0, dr.bad.slice(0, 10));
  ok('tests.alwaysTenQuestions', dr.sizes.length === 1 && dr.sizes[0] === 10, dr.sizes);
  ok('tests.spreadAcrossUnit', dr.spread >= 8, dr.spread);

  // every gated level (A1-B2) can build its four tasks: 3 listening clips, 3 reading questions, a writing prompt, a speaking topic
  const gt = await p.evaluate(() => ESL_MAP.slice(0, 4).map(L => ({ code: L.code, listen: eslListenItems(L).length, listenClips: eslListenItems(L).every(x => !!lookupAudioClip(x.ans) && x.opts.length === 4 && x.opts.indexOf(x.ans) >= 0), read: quizList(eslGateLesson(L, 'reading')).slice(0, 3).length, readIn: eslGateLesson(L, 'reading').n >= L.from && eslGateLesson(L, 'reading').n <= L.to, write: !!eslGateLesson(L, 'writing').writingPrompt.en, writeIn: eslGateLesson(L, 'writing').n >= L.from && eslGateLesson(L, 'writing').n <= L.to })));
  ok('gate.tasksBuildForEveryLevel', gt.every(x => x.listen === 3 && x.listenClips && x.read === 3 && x.readIn && x.write && x.writeIn), gt);

  // 3. placement entry points on the map: 1, 201, 501, 801
  for (const [n, want] of [[1, 'A1-1'], [201, 'A2-1'], [501, 'B1-6'], [801, 'C1-1']]) {
    await place(p, n);
    const r = await p.evaluate(n => { const q = eslPosition(); return { id: q.unit.id, n: q.n, unlocked: isUnlocked(n), passedUnits: q.level.units.filter(eslUnitDone).length }; }, n);
    ok('placement.' + n, r.id === want && r.n === n && r.unlocked, r);
    await p.evaluate(() => { setNav('home'); render(); }); await sleep(400);
    const card = await p.evaluate(() => (document.getElementById('p1Map') || {}).innerText || '');
    ok('placement.' + n + '.homeCard', card.indexOf(want.replace('-', ' · Unit ')) >= 0, card.replace(/\n/g, ' | '));
  }

  // 4. level gate: finishing lesson 200 does not open 201 until all four skills pass; placed/past learners are never locked
  await p.evaluate(() => { S.completed = {}; for (let i = 1; i <= 200; i++) S.completed['L' + i] = true; S.profile.unlock = 1; S.profile.placedLesson = 0; S.skillLog = []; return save(); });
  ok('gate.201LockedUntilGate', await p.evaluate(() => !isUnlocked(201) && isUnlocked(200)));
  await p.evaluate(() => { setNav('home'); render(); }); await sleep(300); await p.click('#p1Next'); await sleep(600);
  ok('gate.homeNextOpensGate', await p.evaluate(() => view === 'map' && !!document.querySelector('[data-map-gate="A1:listening"]')));
  await p.screenshot({ path: path.join(OUT, 'gate_A1_ready.png') });
  // listening: play each clip (recorded), choose the sentence heard
  await p.click('[data-map-gate="A1:listening"]'); await sleep(400);
  for (let i = 0; i < 3; i++) {
    const a = await p.evaluate(() => eslRun.items[eslRun.step].ans);
    await p.evaluate(() => { window.__audioRegistry.lastPlayed = null; }); await p.locator('#app .audio-btn').first().click();
    await p.waitForFunction(() => !!window.__audioRegistry.lastPlayed || window.__audioRegistry.lastRoute === 'none', null, { timeout: 12000 }).catch(() => {});
    if (i === 0) ok('gate.listening.clipIsRecorded', await p.evaluate(a => ['media', 'webaudio'].includes(window.__audioRegistry.lastRoute) && window.__audioRegistry.lastPlayed && window.__audioRegistry.lastPlayed.text === a, a), await p.evaluate(() => window.__audioRegistry.lastPlayed));
    await p.locator('#app [data-opt]').filter({ hasText: a }).first().click(); await p.click('#mapNext'); await sleep(300);
  }
  ok('gate.listening.passed', await p.evaluate(() => eslGateSkillPassed('A1', 'listening')));
  await p.click('#mapDone'); await sleep(300);
  // reading: the level text + its own check items
  await p.click('[data-map-gate="A1:reading"]'); await sleep(400);
  ok('gate.reading.levelText', await p.evaluate(() => !!document.querySelector('.map-text') && eslRun.lesson.n >= 1 && eslRun.lesson.n <= 200), await p.evaluate(() => eslRun.lesson.n));
  for (let i = 0; i < 3; i++) {
    const it = await p.evaluate(() => { const x = eslRun.items[eslRun.step]; return { ans: x.ans, opts: !!document.querySelector('#app [data-opt]'), order: x.type === 'order' }; });
    if (it.opts) await p.evaluate(a => { const b = Array.from(document.querySelectorAll('#app [data-opt]')).find(x => norm(x.dataset.opt) === norm(a)); b.click(); }, it.ans);
    else { await p.fill('#exInput', it.ans); await p.click('#checkEx'); }
    await p.click('#mapNext'); await sleep(300);
  }
  ok('gate.reading.passed', await p.evaluate(() => eslGateSkillPassed('A1', 'reading')));
  await p.click('#mapDone'); await sleep(300);
  // writing: too short fails; enough words with a lesson word passes
  await p.click('[data-map-gate="A1:writing"]'); await sleep(400);
  await p.fill('#mapWrite', 'Hi.'); await p.click('#mapWriteCheck'); await sleep(300);
  ok('gate.writing.shortFails', await p.evaluate(() => eslRun.result === false && !eslGateSkillPassed('A1', 'writing')));
  await p.click('#mapRetry'); await sleep(300);
  const w = await p.evaluate(() => eslGateLesson(ESL_MAP[0], 'writing').vocab[0].en);
  await p.fill('#mapWrite', 'I like my ' + w + ' and my home very much today.'); await p.click('#mapWriteCheck'); await sleep(300);
  ok('gate.writing.passed', await p.evaluate(() => eslGateSkillPassed('A1', 'writing')), w);
  await p.click('#mapDone'); await sleep(300);
  ok('gate.stillLockedAt3of4', await p.evaluate(() => !isUnlocked(201)));
  // speaking: no microphone in this browser, so the say-it-aloud route (same as the lesson speaking step)
  await p.click('[data-map-gate="A1:speaking"]'); await sleep(400);
  ok('gate.speaking.topicFromLevel', await p.evaluate(() => /^I can /.test(document.querySelector('.map-gate-task .u-t-lg b').textContent)));
  await p.click('#mapSaid'); await sleep(300); await p.click('#mapDone'); await sleep(300);
  ok('gate.allFourOpens201', await p.evaluate(() => eslGatePassed(0) && isUnlocked(201)));
  ok('gate.grandfather.past201', await p.evaluate(() => { const keep = S.skillLog; S.skillLog = []; S.completed.L201 = true; const r = eslGatePassed(0); delete S.completed.L201; S.skillLog = keep; return r; }));

  // 5. a unit test, answered correctly: 10/10, recorded, shown on the map
  await place(p, 1); await p.evaluate(() => { for (let i = 1; i <= 17; i++) S.completed['L' + i] = true; return save(); });
  await openMap(p);
  await p.click('[data-map-test="A1-1"]'); await sleep(400);
  for (let i = 0; i < 10; i++) {
    const it = await p.evaluate(() => { const x = eslRun.items[eslRun.idx]; return { ans: x.ans, type: x.type, opts: !!document.querySelector('#app [data-opt]'), chips: x.type === 'order' }; });
    if (it.opts) await p.evaluate(a => Array.from(document.querySelectorAll('#app [data-opt]')).find(x => norm(x.dataset.opt) === norm(a)).click(), it.ans);
    else if (it.chips) { await p.evaluate(a => { const words = a.split(/\s+/); words.forEach(w => { const c = Array.from(document.querySelectorAll('#app [data-chip]')).find(x => !x.disabled && norm(x.dataset.chip) === norm(w)); if (c) c.click(); }); }, it.ans); await p.click('#checkEx'); }
    else { await p.fill('#exInput', it.ans); await p.click('#checkEx'); }
    await p.click('#mapNext'); await sleep(200);
  }
  const res = await p.evaluate(() => ({ text: document.querySelector('.map-result').innerText, log: S.skillLog.filter(e => e.skill === 'map-unit') }));
  ok('unitTest.passRecorded', /10 \/ 10/.test(res.text) && res.log.length === 1 && res.log[0].map === 'A1-1' && res.log[0].ok === 1, res.log);
  await p.click('#mapDone'); await sleep(300);
  ok('unitTest.shownPassedOnMap', await p.evaluate(() => /Passed/.test(document.querySelector('[data-map-test="A1-1"]').innerText)));
  ok('unitTest.noLessonStoreChange', await p.evaluate(() => Object.keys(S.completed).every(k => /^L\d+$/.test(k))));

  // 6. stop-and-check after unit 4: a fail routes to Review with the missed words, never a lock
  await p.evaluate(() => { for (let i = 1; i <= 68; i++) S.completed['L' + i] = true; S.srs = []; return save(); });
  await openMap(p);
  await p.click('[data-map-check="A1-4"]'); await sleep(400);
  ok('check.fromUnits1to4', await p.evaluate(() => eslRun.items.every(q => q._n >= 1 && q._n <= 68)));
  for (let i = 0; i < 10; i++) {
    if (await p.locator('#app [data-opt]').count()) await p.evaluate(a => Array.from(document.querySelectorAll('#app [data-opt]')).find(x => norm(x.dataset.opt) !== norm(a)).click(), await p.evaluate(() => eslRun.items[eslRun.idx].ans));
    else { if (await p.locator('#exInput').count()) await p.fill('#exInput', 'zzz'); await p.click('#checkEx'); }
    await p.click('#mapNext'); await sleep(150);
  }
  ok('check.failOffersReview', await p.locator('#mapToReview').count() === 1);
  await p.screenshot({ path: path.join(OUT, 'check_fail_review.png') });
  await p.click('#mapToReview'); await sleep(500);
  ok('check.failGoesToReview', await p.evaluate(() => view === 'review' && S.srs.length > 0), await p.evaluate(() => [view, S.srs.length]));
  ok('check.neverLocks', await p.evaluate(() => isUnlocked(69)));

  // 7. audio on the map: can-do clips are recorded; a missing line is silence + the note; zero device voice
  await place(p, 1); await openMap(p);
  await p.evaluate(() => { window.__audioRegistry.lastPlayed = null; });
  await p.locator('#mapU-A1-1 .map-say').click();
  await p.waitForFunction(() => !!window.__audioRegistry.lastPlayed || window.__audioRegistry.lastRoute === 'none', null, { timeout: 12000 }).catch(() => {});
  ok('audio.canDoClipPlays', await p.evaluate(() => ['media', 'webaudio'].includes(window.__audioRegistry.lastRoute) && window.__audioRegistry.lastPlayed && window.__audioRegistry.lastPlayed.text === ESL_MAP[0].units[0].canDo), await p.evaluate(() => window.__audioRegistry.lastPlayed));
  const missingClips = await p.evaluate(() => eslClipLines().filter(x => !lookupAudioClip(x.text)).map(x => x.text));
  ok('audio.everyMapLineHasClip', missingClips.length === 0, missingClips.slice(0, 8));
  await p.evaluate(() => speak('A map line that has no clip yet.', false, null)); await sleep(500);
  ok('audio.missingIsSilentWithNote', await p.evaluate(() => window.__audioRegistry.lastRoute === 'none' && window.__audioRegistry.lastMissing === 'A map line that has no clip yet.' && /Codka su’aashan weli lama diyaarin/.test((document.getElementById('spkToast') || {}).textContent || '')));
  ok('audio.zeroDeviceVoice', await p.evaluate(() => window.__ttsCalls === 0 && window.__utterances === 0), await p.evaluate(() => [window.__ttsCalls, window.__utterances]));

  // 8. manual pass through the map at A1, B1 and C1
  for (const [n, code, nowId, doneHere] of [[1, 'A1', 'A1-1', 0], [501, 'B1', 'B1-6', 5], [801, 'C1', 'C1-1', 0]]) {
    await place(p, n); await openMap(p);
    const m = await p.evaluate(code => { const sec = document.getElementById('mapL-' + code); return { open: sec.classList.contains('is-open'), here: sec.classList.contains('is-here'), units: sec.querySelectorAll('.map-unit').length, done: sec.querySelectorAll('.map-unit.is-done').length, now: Array.from(sec.querySelectorAll('.map-unit.is-now')).map(x => x.id), locked: sec.querySelectorAll('.map-unit.is-locked').length, cando: sec.querySelectorAll('.map-unit .map-say').length, otherOpen: document.querySelectorAll('.map-level.is-open').length, pos: document.querySelector('.map-pos').innerText }; }, code);
    ok('manual.' + code, m.open && m.here && m.units === 12 && m.done === doneHere && m.now.length === 1 && m.now[0] === 'mapU-' + nowId && m.locked === 11 - doneHere && m.cando === 12 && m.otherOpen === 1, m);
    await p.screenshot({ path: path.join(OUT, 'map_' + code + '.png') });
    await p.screenshot({ path: path.join(OUT, 'map_' + code + '_full.png'), fullPage: true });
  }
  // a level opens and closes; a lesson opens from its unit
  await place(p, 1); await openMap(p);
  await p.click('[data-map-level="1"]'); await sleep(300);
  ok('manual.otherLevelOpens', await p.evaluate(() => document.getElementById('mapL-A2').classList.contains('is-open') && document.querySelectorAll('#mapL-A2 .map-unit.is-locked').length === 12));
  await p.click('[data-map-level="0"]'); await sleep(300);
  await p.click('[data-map-lesson="1"]'); await sleep(500);
  ok('manual.unitOpensLesson', await p.evaluate(() => view === 'lesson' && cur.n === 1));
  await p.evaluate(() => { setNav('home'); render(); }); await sleep(400);
  await p.screenshot({ path: path.join(OUT, 'home_map_card.png') });
  await p.click('#p1Map'); await sleep(500);
  ok('home.cardOpensMapAtPosition', await p.evaluate(() => view === 'map' && document.getElementById('mapL-A1').classList.contains('is-open')));

  ok('noPageErrors', errs.length === 0, errs);
  await b.close();
  fs.writeFileSync(path.join(OUT, 'map_checks.json'), JSON.stringify(R, null, 1));
  console.log(fails.length ? 'FAIL: ' + fails.join(', ') : 'PASS: ' + Object.keys(R).length + '/' + Object.keys(R).length);
  process.exit(fails.length ? 1 : 0);
})();
