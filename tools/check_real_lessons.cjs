// Validate the FINAL Dec 11 batch, including the real app's generators.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const {createHash} = require('node:crypto');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const photos = JSON.parse(read('images/index.json'));
const ctx = vm.createContext({window: {}, console, visualFor: word => photos[word]});
const run = code => vm.runInContext(code, ctx);
run(read('app/core.js').split('\n').filter(line => /^function (norm|shuffle)\(/.test(line)).join('\n'));
run(read('app/lessons.js'));
const before = JSON.parse(run('JSON.stringify(LESSONS)'));
const source = read('app/lessons-real.js');
run(source);
run(read('app/real-lessons-apply.js'));
const review = read('reports/item2/zamzam-101-110.md');
const errors = [];
function check(ok, message) {
  if (!ok) errors.push(message);
}
function present(...values) {
  return values.every(s => typeof s === 'string' && s.trim());
}
const seen = new Set();
const batch = [];
for (const [index, old] of before.entries()) {
  const n = index + 1;
  const l = run('LESSONS[' + index + ']');
  if (n < 101 || n > 110) {
    check(JSON.stringify(old) === JSON.stringify(l), 'Changed unrelated lesson ' + n);
    continue;
  }
  const test = (ok, message) => check(ok, 'L' + n + ' ' + message);
  const data = ctx.REAL_LESSONS[n];
  const {soStatus, soCheckedDate, ...content} = data;
  batch.push({soStatus: 'draft', ...content});
  // Zamzam checked the batch and approved it with no changes, Dec 11, 2026.
  test(data && l.real && l.soStatus === 'zamzam-checked' && data.soCheckedDate === '2026-12-11', 'missing zamzam-checked entry');
  for (const key of ['n','id','unit','unitTitle','titleEn','titleSo'])
    test(l[key] === old[key], 'changed ' + key);
  test(!/This is lesson \d|Reading about .*?:|In this lesson I learned:|\bwudu\b/i.test(JSON.stringify(data)), 'template or superseded term');
  // Lesson 104 has a ninth word (kitchen) by ruling, Dec 11: its first dialogue line uses it.
  const size = n === 104 ? 9 : 8;
  test(l.vocab.length === size && l.dialogue.length === 6, 'expected ' + size + ' words and 6 dialogue lines');
  const words = new Set(l.vocab.map(v => v.en.toLowerCase()));
  test(words.size === size, 'duplicate vocabulary');
  const blank = l.dialogue[0][1].split(/\s+/)[3];
  test(words.has(blank.toLowerCase()), 'fourth dialogue token outside vocabulary: ' + blank);
  const pairs = [l.unitTitle.split(' — '), [l.titleEn,l.titleSo], [l.objEn,l.objSo]];
  for (const [i,v] of l.vocab.entries()) {
    const word = v.en.toLowerCase();
    test(n === 110 ? seen.has(word) : !seen.has(word), 'unexpected repetition or new review word: ' + word);
    if (n < 110) seen.add(word);
    const tokens = v.exEn.toLowerCase().split(/\s+/);
    test(tokens.length >= 3 && tokens.length <= 8 && !v.exEn.includes(','), 'length or comma: ' + v.exEn);
    test((' ' + tokens.join(' ').replace(/[.!?,]/g,' ') + ' ').includes(' ' + word + ' '), 'missing whole word: ' + word);
    test(present(v.ph,...v.so.split(' / ')) && v.so.split(' / ').every(s => !s.includes('/')), 'pronunciation or alternatives: ' + word);
    if (i === 0 || i === 4)
      test(photos[word] || (n === 102 && word === 'towel') || (n === 105 && word === 'laundry'), 'unexpected photo gap: ' + word);
    pairs.push([v.en,v.so],[v.exEn,v.exSo]);
    const ex = ctx.exercisesFor(l,false,i);
    test(ex.length === 8 && ex.every(q => q.ans && (!q.opts || q.opts.includes(q.ans))), 'exercise rotation ' + i);
    test(ex[5].accept.includes(ctx.norm(l.vocab[(i+5)%size].so.split(/[/(]/)[0])), 'first Somali form rejected');
  }
  for (const [speaker,en,so] of l.dialogue) {
    if (speaker.includes(' / ')) pairs.push(speaker.split(' / ').reverse());
    pairs.push([en,so]);
  }
  const g = l.grammar;
  pairs.push([g.point,g.pointSo],[g.point,g.explainSo],[g.example,g.exampleSo],[g.example2,g.example2So],
    [l.reading.en,l.reading.so],[l.writingPrompt.en,l.writingPrompt.so]);
  pairs.forEach(([en,so],i) => {
    const id = 'L' + n + '-' + String(i+1).padStart(2,'0');
    test(present(en,so) && review.includes('| ' + id + ' | ' + en + ' | ' + so + ' |') &&
      source.split('\n').some(line => line.includes(id) && line.includes(so)), 'missing or mismatched review line ' + id);
  });
  const quiz = ctx.quizList(l);
  test(quiz.length === 5 && new Set(quiz.map(q => ctx.norm(q.ans))).size === 5, 'quiz answers');
}
// Pin section 5 verbatim, including word order and hand-written examples. The status is pinned as it
// stood in the copy Zamzam checked, so this hash proves the content is that copy.
const digest = createHash('sha256').update(JSON.stringify(batch)).digest('hex');
check(digest === '43b6cdc2059f2cd0b5a7f205ca0926a52a27dbf26ebfc20d4b1585219f67ebaa', 'Section 5 content changed: ' + digest);
console.log(batch.length + ' lessons, ' + seen.size + ' distinct words, ' + errors.length + ' errors');
errors.forEach(message => console.error(message));
if (errors.length) process.exitCode = 1;
