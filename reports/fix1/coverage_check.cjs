// Fix 1 coverage recount -> reports/fix1/coverage_check.json
// NODE_PATH=... CHROMIUM_PATH=... node reports/fix1/coverage_check.cjs [port]   (static server on 127.0.0.1)
// Every speakable line per section, looked up with the app's own lookupAudioClip() (English lines with lang "en").
// Fields outside the Fix 1 census (no speak button anywhere; never in the clip build) are counted apart, not in the totals.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const BASE = 'http://127.0.0.1:' + (process.argv[2] || '8780') + '/academy.html', OUT = __dirname, ROOT = path.join(__dirname, '..', '..');

// the Real-life English conversations live inside academy-ui.js's closure: read the two array literals from the source
function arrayLiteral(src, marker) {
  let i = src.indexOf(marker); if (i < 0) throw new Error('not found: ' + marker);
  i = src.indexOf('[', i); let d = 0, q = null;
  for (let j = i; j < src.length; j++) {
    const ch = src[j];
    if (q) { if (ch === '\\') j++; else if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'" || ch === '`') q = ch;
    else if (ch === '[') d++;
    else if (ch === ']' && --d === 0) return Function('return ' + src.slice(i, j + 1))();
  }
  throw new Error('unterminated: ' + marker);
}
const ui = fs.readFileSync(path.join(ROOT, 'academy-ui.js'), 'utf8');
const convEn = arrayLiteral(ui, 'var conversations = ['), convSo = arrayLiteral(ui, 'var conversationsSo = [');
const extraConv = ui.indexOf('var extraConversations') >= 0 ? arrayLiteral(ui, 'var extraConversations') : [];
const OUTSIDE = ['titleEn', 'titleSo', 'grammar.point', 'grammar.pointSo', 'grammar.explainSo', 'writingPrompt.en', 'writingPrompt.so', 'title'];
const civics = ['2025', '2008'].map(ed => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'civics-' + ed + '.json'), 'utf8')).questions);

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const c = await b.newContext({ serviceWorkers: 'block' });
  await c.route(/cloudflareinsights|ytimg|youtube/, r => r.abort());
  const p = await c.newPage();
  await p.goto(BASE);
  await p.waitForFunction(() => window.__audioRegistry && window.__audioRegistry.loaded, null, { timeout: 30000 });
  const res = await p.evaluate(({ convEn, convSo, extraConv, civics, OUTSIDE }) => {
    const S = {}, X = {};
    const add = (sec, lang, field, t) => {
      if (typeof t !== 'string' || !t.trim()) return;
      if (OUTSIDE.indexOf(field) >= 0) { const xk = sec + ' ' + lang + ' · ' + field; const x = X[xk] = X[xk] || [0, 0]; x[0]++; if (lookupAudioClip(t.trim(), lang === 'EN' ? 'en' : undefined)) x[1]++; return; }
      const k = sec + ' ' + lang; const s = S[k] = S[k] || { lines: 0, served: 0, fields: {}, missing: [] };
      const f = s.fields[field] = s.fields[field] || [0, 0];
      const hit = !!lookupAudioClip(t.trim(), lang === 'EN' ? 'en' : undefined);
      s.lines++; f[0]++; if (hit) { s.served++; f[1]++; } else s.missing.push(field + ': ' + t.slice(0, 120));
    };
    LESSONS.forEach(l => {
      add('Lessons', 'EN', 'titleEn', l.titleEn); add('Lessons', 'SO', 'titleSo', l.titleSo);
      add('Lessons', 'EN', 'objEn', l.objEn); add('Lessons', 'SO', 'objSo', l.objSo);
      (l.vocab || []).forEach(v => { add('Lessons', 'EN', 'vocab.en', v.en); add('Lessons', 'SO', 'vocab.so', v.so); add('Lessons', 'EN', 'vocab.exEn', v.exEn); add('Lessons', 'SO', 'vocab.exSo', v.exSo); });
      (l.dialogue || []).forEach(d => { add('Lessons', 'EN', 'dialogue.en', d[1]); add('Lessons', 'SO', 'dialogue.so', d[2]); });
      const g = l.grammar || {};
      add('Lessons', 'EN', 'grammar.point', g.point); add('Lessons', 'SO', 'grammar.pointSo', g.pointSo); add('Lessons', 'SO', 'grammar.explainSo', g.explainSo);
      add('Lessons', 'EN', 'grammar.example', g.example); add('Lessons', 'SO', 'grammar.exampleSo', g.exampleSo);
      add('Lessons', 'EN', 'grammar.example2', g.example2); add('Lessons', 'SO', 'grammar.example2So', g.example2So);
      if (l.reading) { add('Lessons', 'EN', 'reading.en', l.reading.en); add('Lessons', 'SO', 'reading.so', l.reading.so); }
      if (l.writingPrompt) { add('Lessons', 'EN', 'writingPrompt.en', l.writingPrompt.en); add('Lessons', 'SO', 'writingPrompt.so', l.writingPrompt.so); }
    });
    WORDBANK.forEach(w => { add('Word Bank', 'EN', 'word', w[0]); add('Word Bank', 'SO', 'gloss', w[1]); add('Word Bank', 'EN', 'example', w[2]); add('Word Bank', 'SO', 'exampleSo', w[3]); });
    const dlg = convEn.concat(extraConv.map(x => x.dialogue || []));
    // each line's Listen buttons speak the full line, speaker label included (the registry keys); also count it with the label dropped
    let noLabel = 0, lines = 0;
    dlg.forEach(c => c.forEach(line => { add('Conversations', 'EN', 'line', line); lines++; if (lookupAudioClip(line.slice(3), 'en')) noLabel++; }));
    convSo.forEach(c => c.forEach(line => add('Conversations', 'SO', 'line', line)));
    ROLEPLAYS.forEach(rp => {
      add('Roleplays', 'EN', 'title', rp.en); add('Roleplays', 'SO', 'title', rp.so);
      rp.turns.forEach(t => { add('Roleplays', 'EN', 'npc line', t.n); add('Roleplays', 'SO', 'npc line', t.ns); t.opts.forEach(o => { add('Roleplays', 'EN', 'reply', o.e); add('Roleplays', 'SO', 'reply', o.s); }); });
    });
    civics.forEach(qs => qs.forEach(q => { add('Citizenship', 'EN', 'question', q.q); q.answers.forEach(a => add('Citizenship', 'EN', 'answer', a)); add('Citizenship', 'SO', 'explain_so', q.explain_so); }));
    Object.keys(GED).forEach(s => {
      const d = GED[s];
      const qq = (k, q) => { add('GED', 'EN', k + '.q', q.q); add('GED', 'SO', k + '.qSo', q.qSo); (q.o || []).forEach(o => add('GED', 'EN', k + '.option', o)); add('GED', 'EN', k + '.wEn', q.wEn); add('GED', 'SO', k + '.wSo', q.wSo); };
      ['diag', 'exam', 'exam2', 'exam3'].forEach(k => (d[k] || []).forEach(q => qq(k, q)));
      ['diagPassage', 'examPassage'].forEach(k => { if (d[k]) { add('GED', 'EN', k + '.en', d[k].en); add('GED', 'SO', k + '.so', d[k].so); } });
      (d.lessons || []).forEach(l => {
        add('GED', 'EN', 'lesson.tEn', l.tEn); add('GED', 'SO', 'lesson.tSo', l.tSo); add('GED', 'EN', 'lesson.bEn', l.bEn); add('GED', 'SO', 'lesson.bSo', l.bSo);
        (l.ex || []).forEach(e => { add('GED', 'EN', 'lesson.ex.en', e.en); add('GED', 'SO', 'lesson.ex.so', e.so); });
        (l.qs || []).forEach(q => qq('practice', q));
      });
      (d.cards || []).forEach(c => { add('GED', 'EN', 'card.front', c.f); add('GED', 'EN', 'card.back', c.b); add('GED', 'SO', 'card.so', c.s); });
    });
    return { sections: S, outside: X, convLabel: { lines, noLabel }, registry: { clips: window.__audioRegistry.clips } };
  }, { convEn, convSo, extraConv, civics, OUTSIDE });
  const rows = Object.keys(res.sections).map(k => { const s = res.sections[k]; return { section: k, lines: s.lines, served: s.served, pct: +(s.served / s.lines * 100).toFixed(2), missing: s.missing.length, fields: s.fields, missingSample: s.missing.slice(0, 12) }; });
  console.log('registry clips loaded:', res.registry.clips);
  console.log('section'.padEnd(18) + 'lines'.padStart(8) + 'served'.padStart(8) + '   %'.padStart(9) + 'missing'.padStart(9));
  rows.forEach(r => console.log(r.section.padEnd(18) + String(r.lines).padStart(8) + String(r.served).padStart(8) + r.pct.toFixed(2).padStart(9) + String(r.missing).padStart(9)));
  let tE = [0, 0], tS = [0, 0]; rows.forEach(r => { const t = r.section.endsWith(' EN') ? tE : tS; t[0] += r.lines; t[1] += r.served; });
  console.log('ALL EN'.padEnd(18) + String(tE[0]).padStart(8) + String(tE[1]).padStart(8) + (tE[1] / tE[0] * 100).toFixed(2).padStart(9) + String(tE[0] - tE[1]).padStart(9));
  console.log('ALL SO'.padEnd(18) + String(tS[0]).padStart(8) + String(tS[1]).padStart(8) + (tS[1] / tS[0] * 100).toFixed(2).padStart(9) + String(tS[0] - tS[1]).padStart(9));
  rows.filter(r => r.missing).forEach(r => { console.log('\nmissing in ' + r.section + ' (' + r.missing + '):'); r.missingSample.forEach(m => console.log('  - ' + m)); if (r.missing > r.missingSample.length) console.log('  … ' + (r.missing - r.missingSample.length) + ' more in coverage_check.json'); });
  console.log('\nConversations EN as the app speaks them (label kept): ' + res.sections['Conversations EN'].served + ' / ' + res.convLabel.lines + ' · same lines with the "A: "/"B: " label dropped: ' + res.convLabel.noLabel + ' / ' + res.convLabel.lines);
  console.log('\noutside the Fix 1 census (no speak button; not counted above):');
  Object.keys(res.outside).forEach(k => console.log('  ' + k.padEnd(40) + res.outside[k][1] + ' / ' + res.outside[k][0]));
  fs.writeFileSync(path.join(OUT, 'coverage_check.json'), JSON.stringify({ registryClips: res.registry.clips, totals: { en: tE, so: tS }, sections: rows, conversationsLabel: res.convLabel, outsideCensus: res.outside }, null, 1));
  await b.close();
})();
