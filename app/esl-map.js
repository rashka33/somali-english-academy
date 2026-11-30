// ESL map (owner, Nov 29): the 1,000 lessons organised as 5 CEFR levels x 12 units, with a unit test at each unit end,
// a stop-and-check after units 4, 8 and 12, and a four-skill gate between levels. Structure only: no lesson changes.
// Lesson ranges are computed from the rule, never listed: a level is 200 lessons; units 1-8 have 17, units 9-12 have 16.
// Progress (done / current / locked) comes from lesson completion (S.completed) only. Test and gate results are
// kept in the existing S.skillLog as {skill, map, score, of, ok, date}.
// Somali titles and can-do lines are not final (Zamzam check pending): titleSo / canDoSo stay null, and the listen
// buttons look them up in the clip registry exactly like the English, so verified text and clips drop in with no code change.
var ESL_LEVELS = [
 { code: "A1", name: "Beginner", nameSo: null, units: [
  ["First Words", "I can name everyday things around me.", "Listening"],
  ["Hello and Goodbye", "I can greet people and say sorry politely.", "Speaking"],
  ["Colours and Sizes", "I can describe things by colour and size.", "Speaking"],
  ["My Day, My Home", "I can talk about my day and my home.", "Reading"],
  ["Food and Drink", "I can name foods and ask for food and drink.", "Listening"],
  ["Places in Town", "I can name places in town and ask where they are.", "Speaking"],
  ["Jobs in the Home", "I can talk about my home and simple jobs in it.", "Writing"],
  ["My Week", "I can talk about my week: work, school and times.", "Reading"],
  ["My Family", "I can talk about my family.", "Speaking"],
  ["At Work", "I can talk about my job and my work day.", "Listening"],
  ["Doctor and Dentist", "I can talk about health and visit the doctor.", "Speaking"],
  ["Tickets and Travel", "I can buy a ticket and travel by bus or taxi.", "Listening"]] },
 { code: "A2", name: "Elementary", nameSo: null, units: [
  ["Weather and Seasons", "I can talk about the weather and the seasons.", "Listening"],
  ["Plans and Invitations", "I can invite someone and make plans.", "Speaking"],
  ["Parties and Guests", "I can talk about parties and family events.", "Reading"],
  ["Travel and Hotels", "I can book travel and a hotel room.", "Speaking"],
  ["Appointments", "I can make and change appointments.", "Listening"],
  ["Shopping and Prices", "I can shop and ask about prices.", "Speaking"],
  ["Health Problems", "I can explain a health problem and follow advice.", "Reading"],
  ["School and Forms", "I can fill in simple forms and talk to my child's school.", "Writing"],
  ["Renting a Home", "I can rent a home and talk about rent.", "Speaking"],
  ["Nature and Animals", "I can describe nature, animals and the outdoors.", "Reading"],
  ["Money and Payments", "I can pay bills and send money safely.", "Listening"],
  ["Phone, Email and Apps", "I can use my phone, email and apps safely.", "Writing"]] },
 { code: "B1", name: "Intermediate", nameSo: null, units: [
  ["Shifts and Training", "I can talk about shifts, training and safety at work.", "Listening"],
  ["Reporting Problems", "I can report a problem at work.", "Writing"],
  ["Messages and News", "I can understand messages and news updates.", "Reading"],
  ["Journeys and Places", "I can describe a journey and the places on it.", "Speaking"],
  ["Hopes and Ideal Jobs", "I can talk about my hopes and my ideal job.", "Speaking"],
  ["Health Services", "I can use health services and explain an emergency.", "Listening"],
  ["Bank and Savings", "I can manage my bank account and my savings.", "Reading"],
  ["Courses and Progress", "I can talk about courses and my progress.", "Writing"],
  ["My Community", "I can take part in community events.", "Speaking"],
  ["Job Interviews", "I can prepare for a job interview.", "Listening"],
  ["Short Talks", "I can give a short talk to a group.", "Speaking"],
  ["Complaints and Fixes", "I can complain politely and solve everyday problems.", "Writing"]] },
 { code: "B2", name: "Upper Intermediate", nameSo: null, units: [
  ["The Full Interview", "I can handle a full job interview, including salary.", "Speaking"],
  ["Arguments with Evidence", "I can present an argument with evidence.", "Speaking"],
  ["Debate", "I can debate an idea and defend my view.", "Listening"],
  ["Business and Contracts", "I can discuss contracts, budgets and proposals.", "Reading"],
  ["Essays with Sources", "I can write an essay using sources.", "Writing"],
  ["Negotiation", "I can negotiate and reach a compromise.", "Speaking"],
  ["Tech Problems and Scams", "I can deal with tech problems and spot scams.", "Reading"],
  ["Local Issues", "I can discuss local issues and campaigns.", "Listening"],
  ["Official Letters", "I can understand and answer official letters.", "Writing"],
  ["Real Conversation", "I can follow natural, fast conversation and idioms.", "Listening"],
  ["Running Meetings", "I can chair a meeting and record its decisions.", "Speaking"],
  ["Speaking in Public", "I can speak in public for my community.", "Speaking"]] },
 { code: "C1", name: "Advanced", nameSo: null, units: [
  ["Precise Expressions", "I can use idioms and phrasal verbs precisely.", "Reading"],
  ["Seminars and Articles", "I can take part in a seminar and summarise an article.", "Listening"],
  ["Fair Argument", "I can argue a difficult point fairly.", "Speaking"],
  ["Reading Literature", "I can read literature and explain what it means.", "Reading"],
  ["Notes and Summaries", "I can take notes and summarise a talk.", "Writing"],
  ["Senior Interviews", "I can answer senior-level interview questions.", "Speaking"],
  ["Helping People Understand", "I can help two people understand each other.", "Listening"],
  ["Humour", "I can understand and use gentle humour.", "Speaking"],
  ["Checking Claims", "I can check a claim and spot misleading numbers.", "Reading"],
  ["Speaking for a Cause", "I can speak formally for a public cause.", "Speaking"],
  ["Writing My Story", "I can write a short personal story.", "Writing"],
  ["Presenting My Work", "I can present my work and respond to feedback.", "Speaking"]] }
];
var ESL_LEVEL_SIZE = 200, ESL_UNIT_SIZES = [17, 17, 17, 17, 17, 17, 17, 17, 16, 16, 16, 16];
var ESL_UNIT_PASS = 7, ESL_TEST_ITEMS = 10;
// English UI text this build adds (each has a recorded clip). Somali for these is flagged for Zamzam, not invented.
var ESL_UI = {
 map: "Your learning map", level: "Level", unit: "Unit", lessons: "Lessons", done: "Done", now: "You are here", locked: "Locked",
 open: "Open lesson", unitTest: "Unit test", stopCheck: "Stop and check", gate: "Level gate", passed: "Passed",
 notPassed: "Not passed yet", start: "Start", back: "Back to the map", testNote: "10 questions from this unit's lessons. Pass with 7 or more.",
 checkNote: "Mixed review of the last four units. If you need more practice, you go to Review.",
 gateNote: "Four short tasks, one for each skill. Pass all four to open the next level.",
 gateLocked: "Finish the lessons of this level first.", unitLocked: "Finish the lessons of this unit first.",
 nextLevelLocked: "Pass the level gate to open the next level.", score: "Your score", tryAgain: "Try again",
 listening: "Listening", speaking: "Speaking", reading: "Reading", writing: "Writing",
 hear: "Listen, then choose the sentence you heard.", readText: "Read the text, then answer the questions.",
 sayAbout: "Record a short answer about this:", writeAbout: "Write a short text:", record: "Record", stopRec: "Stop",
 recorded: "Recorded. You can listen to yourself.", noMic: "No microphone? Say your answer out loud, then tap the button below.",
 saidIt: "I said it out loud", check: "Check", words: "words", wordsNeeded: "Use at least this many words:",
 useWord: "Use at least one word from the lesson:", taskPassed: "Task passed", taskNotPassed: "Not yet. Try again."
};
// The levels, with every unit's lesson range computed from the rule.
var ESL_MAP = (function () {
 var out = [], n = 1;
 ESL_LEVELS.forEach(function (lv, li) {
  var units = [], start = n;
  lv.units.forEach(function (u, ui) {
   var size = ESL_UNIT_SIZES[ui];
   units.push({ level: li, code: lv.code, u: ui + 1, id: lv.code + "-" + (ui + 1), from: n, to: n + size - 1, title: u[0], canDo: u[1], skill: u[2], titleSo: null, canDoSo: null });
   n += size;
  });
  out.push({ i: li, code: lv.code, name: lv.name, nameSo: lv.nameSo, from: start, to: n - 1, units: units });
 });
 return out;
})();
function eslUnitOf(n) { for (var i = 0; i < ESL_MAP.length; i++) { var L = ESL_MAP[i]; if (n >= L.from && n <= L.to) for (var j = 0; j < 12; j++) if (n <= L.units[j].to) return L.units[j]; } return null; }
function eslNextLesson() { var n = 1; while (n < LESSONS.length && S.completed["L" + n]) n++; return n; }
function eslDone(n) { return !!(S && S.completed && S.completed["L" + n]); }
function eslUnitDone(u) { for (var n = u.from; n <= u.to; n++) if (!eslDone(n)) return false; return true; }
function eslUnitLessonsDone(u) { var c = 0; for (var n = u.from; n <= u.to; n++) if (eslDone(n)) c++; return c; }
function eslLog() { return (S && Array.isArray(S.skillLog)) ? S.skillLog : []; }
function eslPassed(kind, id) { return eslLog().some(function (e) { return e && e.skill === kind && e.map === id && e.ok; }); }
// A level's gate is passed by passing all four skill tasks, or it is already behind the learner: placed past it,
// unlocked past it, or the next level's first lesson already done (so no current learner is ever locked out).
function eslGateSkillPassed(code, skill) { return eslLog().some(function (e) { return e && e.map === "gate:" + code && e.skill === skill && e.ok; }); }
function eslGatePassed(li) {
 var L = ESL_MAP[li], next = L.to + 1;
 if (eslDone(next) || (S && S.profile && S.profile.unlock >= next) || (S && S.profile && S.profile.placedLesson >= next)) return true;
 return ["listening", "speaking", "reading", "writing"].every(function (k) { return eslGateSkillPassed(L.code, k); });
}
// A level's first lesson (201, 401, 601, 801) opens only when the previous level's gate is passed.
(function () {
 var base = isUnlocked;
 isUnlocked = function (n) {
  if (n > 1 && (n - 1) % ESL_LEVEL_SIZE === 0 && n <= LESSONS.length) { var li = (n - 1) / ESL_LEVEL_SIZE - 1; if (!eslGatePassed(li)) return false; }
  return base(n);
 };
})();
// The learner's place on the map: the unit holding their next lesson, or the level gate that holds that lesson back.
function eslPosition() {
 var n = eslNextLesson(), u = eslUnitOf(n) || ESL_MAP[4].units[11];
 if (n > 1 && (n - 1) % ESL_LEVEL_SIZE === 0 && !eslGatePassed((n - 1) / ESL_LEVEL_SIZE - 1)) { var L = ESL_MAP[(n - 1) / ESL_LEVEL_SIZE - 1]; return { n: n, unit: L.units[11], level: L, gate: true }; }
 return { n: n, unit: u, level: ESL_MAP[u.level] };
}
function eslPosLabel(pos) { return pos.gate ? pos.level.code + ' · ' + eslT("gate") : pos.unit.code + ' · ' + eslT("unit") + ' ' + pos.unit.u; }
// --- Tests: drawn only from the given lessons' own check items (quizList: unique per lesson since Nov 28) ---
function eslDraw(ns, count, rot) {
 var out = [], seen = {};
 for (var k = 0; k < count; k++) {
  var n = ns[Math.floor(k * ns.length / count)], pool = quizList(LESSONS[n - 1]);
  for (var t = 0; t < pool.length; t++) {
   var q = pool[(k + rot + t) % pool.length], key = n + "|" + quizKey(q), ans = quizKey(q);
   if (seen[key] || seen["a|" + ans]) continue;
   seen[key] = 1; seen["a|" + ans] = 1; out.push(Object.assign({}, q, { _n: n })); break;
  }
 }
 // top up (still only these lessons) if a spread pick had nothing new
 for (var i = 0; out.length < count && i < ns.length; i++) quizList(LESSONS[ns[i] - 1]).forEach(function (q) { var a = quizKey(q); if (out.length < count && !seen["a|" + a]) { seen["a|" + a] = 1; out.push(Object.assign({}, q, { _n: ns[i] })); } });
 return out;
}
function eslRange(from, to) { var a = []; for (var n = from; n <= to; n++) a.push(n); return a; }
function eslUnitTest(u) { return eslDraw(eslRange(u.from, u.to), ESL_TEST_ITEMS, 0); }
function eslStopCheck(L, afterUnit) { var first = L.units[afterUnit - 4]; return eslDraw(eslRange(first.from, L.units[afterUnit - 1].to), ESL_TEST_ITEMS, 1); }
// --- The four gate tasks, each from the level's own content: the last unit with that skill focus supplies it ---
function eslGateLesson(L, skill) {
 var us = L.units.filter(function (u) { return u.skill.toLowerCase() === skill; }), u = us.length ? us[us.length - 1] : L.units[11];
 return LESSONS[Math.floor((u.from + u.to) / 2) - 1];
}
function eslGateMinWords(li) { return [5, 10, 20, 35, 50][li]; }
function eslListenItems(L) {
 // three of the level's own example sentences (each has a recorded clip: tools/esl_map_clips.py makes the missing ones);
 // the other options are sentences from the same level
 var sents = [];
 for (var n = L.from; n <= L.to && sents.length < 30; n += 7) { var v = LESSONS[n - 1].vocab; for (var i = 0; i < v.length; i++) { var s = v[i].exEn; if (s && sents.indexOf(s) < 0) { sents.push(s); break; } } }
 var items = [];
 for (var k = 0; k < 3 && sents.length >= 4; k++) {
  var ans = sents[(k * 7 + 3) % sents.length], opts = [ans];
  for (var j = 1; opts.length < 4 && j < sents.length; j++) { var o = sents[(k * 7 + 3 + j) % sents.length]; if (opts.indexOf(o) < 0) opts.push(o); }
  items.push({ ans: ans, opts: shuffle(opts, L.from + k) });
 }
 return items;
}
// --- Map screen ---
var eslOpen = null, eslRun = null, eslPrevCur = null;
function eslT(key) { return ESL_UI[key]; }  // English until Zamzam checks the Somali (see ESL-MAP-REPORT.md)
function eslSpeakBtn(text, so) { return text ? '<button type="button" class="iconbtn voice-btn map-say" data-speak="' + esc(text) + '" data-slow="0" aria-label="' + lng('Dhegeyso', 'Listen') + (so ? '' : ': ' + esc(text)) + '">' + waveHTML() + '</button>' : ''; }
function eslState(u) { var pos = eslPosition(); if (eslUnitDone(u)) return "done"; if (pos.unit.id === u.id) return "now"; return isUnlocked(u.from) ? "open" : "locked"; }
function eslUnitHTML(u) {
 var st = eslState(u), label = st === "done" ? eslT("done") : st === "now" ? eslT("now") : st === "locked" ? eslT("locked") : "", tested = eslPassed("map-unit", u.id);
 var h = '<li class="map-unit is-' + st + '" id="mapU-' + u.id + '"><div class="map-dot" aria-hidden="true">' + (st === "done" ? uiIcon("check") : u.u) + '</div><div class="map-body">'
  + '<p class="map-meta" lang="en">' + eslT("unit") + ' ' + u.u + ' · ' + eslT("lessons") + ' ' + u.from + '–' + u.to + ' · ' + u.skill + (label ? ' · <b>' + label + '</b>' : '') + '</p>'
  + '<h3 lang="en">' + esc(u.title) + '</h3>' + (u.titleSo ? '<p class="map-so" lang="so">' + esc(u.titleSo) + '</p>' : '')
  + '<p class="map-cando"><span lang="en">' + esc(u.canDo) + '</span>' + eslSpeakBtn(u.canDo) + '</p>'
  + (u.canDoSo ? '<p class="map-cando map-so"><span lang="so">' + esc(u.canDoSo) + '</span>' + eslSpeakBtn(u.canDoSo, true) + '</p>' : '')
  + '<div class="map-actions">';
 if (st === "now" || st === "open") { var nx = u.from; while (nx < u.to && eslDone(nx)) nx++; h += '<button type="button" class="btn" data-map-lesson="' + nx + '" lang="en">' + eslT("open") + ' ' + nx + '</button>'; }
 if (st === "done") h += '<button type="button" class="btn secondary" data-map-test="' + u.id + '" lang="en">' + eslT("unitTest") + (tested ? ' · ' + eslT("passed") + ' ✓' : '') + '</button>';
 h += '</div></div></li>';
 if (u.u % 4 === 0) {
  var L = ESL_MAP[u.level], ok = L.units.slice(u.u - 4, u.u).every(eslUnitDone), cid = u.code + "-" + u.u;
  h += '<li class="map-check' + (ok ? '' : ' is-locked') + '"><div class="map-dot" aria-hidden="true">' + uiIcon("pin") + '</div><div class="map-body"><h3 lang="en">' + eslT("stopCheck") + (eslPassed("map-check", cid) ? ' · ' + eslT("passed") + ' ✓' : '') + '</h3><p class="small muted" lang="en">' + eslT(ok ? "checkNote" : "unitLocked") + '</p>'
   + (ok ? '<div class="map-actions"><button type="button" class="btn secondary" data-map-check="' + cid + '" lang="en">' + eslT("start") + '</button></div>' : '') + '</div></li>';
 }
 return h;
}
function eslGateHTML(L) {
 if (L.i === 4) return "";
 var ready = L.units.every(eslUnitDone), passed = eslGatePassed(L.i);
 var h = '<li class="map-gate' + (ready || passed ? '' : ' is-locked') + '"><div class="map-dot" aria-hidden="true">' + uiIcon("trophy") + '</div><div class="map-body"><h3 lang="en">' + eslT("gate") + ' ' + L.code + (passed ? ' · ' + eslT("passed") + ' ✓' : '') + '</h3><p class="small muted" lang="en">' + eslT(ready || passed ? "gateNote" : "gateLocked") + '</p>';
 if (ready && !passed) h += '<div class="map-gate-tasks">' + ["listening", "speaking", "reading", "writing"].map(function (k) { return '<button type="button" class="btn ' + (eslGateSkillPassed(L.code, k) ? 'secondary' : '') + '" data-map-gate="' + L.code + ':' + k + '" lang="en">' + eslT(k) + (eslGateSkillPassed(L.code, k) ? ' ✓' : '') + '</button>'; }).join("") + '</div>';
 return h + '</div></li>';
}
function eslLevelHTML(L, pos) {
 var done = L.units.filter(eslUnitDone).length, here = pos.level.i === L.i, open = eslOpen === null ? here : eslOpen === L.i;
 var name = L.code + ' · ' + L.name;
 return '<section class="map-level' + (here ? ' is-here' : '') + (open ? ' is-open' : '') + '" id="mapL-' + L.code + '"><div class="map-level-head"><button type="button" class="map-level-btn" data-map-level="' + L.i + '" aria-expanded="' + open + '"><span class="map-code">' + L.code + '</span><span class="map-level-text"><b lang="en">' + esc(L.name) + '</b><small lang="en">' + eslT("lessons") + ' ' + L.from + '–' + L.to + ' · ' + eslT("done") + ' ' + done + ' / 12</small></span>' + uiIcon("chevron") + '</button>' + eslSpeakBtn(name) + '</div>'
  + (open ? '<ol class="map-units">' + L.units.map(eslUnitHTML).join("") + eslGateHTML(L) + '</ol>' : '') + '</section>';
}
window.renderMap = function () {
 if (eslRun) { eslRenderRun(); return; }
 var pos = eslPosition();
 app.innerHTML = '<div class="p1-map"><button type="button" class="simple-back" id="mapBack">' + uiIcon("back") + lng('Hoyga', 'Home') + '</button><h1 lang="en">' + eslT("map") + '</h1>'
  + '<p class="map-pos" lang="en"><b>' + eslPosLabel(pos) + '</b> · ' + esc(pos.gate ? eslT("nextLevelLocked") : pos.unit.title) + '</p>'
  + '<div class="map-path">' + ESL_MAP.map(function (L) { return eslLevelHTML(L, pos); }).join("") + '</div></div>';
 bindSpeak(app);
 document.getElementById("mapBack").onclick = function () { eslOpen = null; setNav("home"); render(); };
 app.querySelectorAll("[data-map-level]").forEach(function (b) { b.onclick = function () { var i = +b.dataset.mapLevel; eslOpen = (eslOpen === null ? pos.level.i : eslOpen) === i ? -1 : i; renderMap(); }; });
 app.querySelectorAll("[data-map-lesson]").forEach(function (b) { b.onclick = function () { openLesson(+b.dataset.mapLesson); }; });
 app.querySelectorAll("[data-map-test]").forEach(function (b) { b.onclick = function () { var u = eslFind(b.dataset.mapTest); eslStart({ kind: "map-unit", id: u.id, title: eslT("unitTest") + " · " + u.code + " " + eslT("unit") + " " + u.u, items: eslUnitTest(u) }); }; });
 app.querySelectorAll("[data-map-check]").forEach(function (b) { b.onclick = function () { var p = b.dataset.mapCheck.split("-"), L = ESL_MAP.filter(function (x) { return x.code === p[0]; })[0]; eslStart({ kind: "map-check", id: b.dataset.mapCheck, title: eslT("stopCheck") + " · " + p[0] + " " + eslT("unit") + " " + (p[1] - 3) + "–" + p[1], items: eslStopCheck(L, +p[1]) }); }; });
 app.querySelectorAll("[data-map-gate]").forEach(function (b) { b.onclick = function () { var p = b.dataset.mapGate.split(":"); eslStartGate(ESL_MAP.filter(function (x) { return x.code === p[0]; })[0], p[1]); }; });
 // to the learner's place, after the router's own scroll to the top has run
 if (eslOpen === null) setTimeout(function () { if (view !== "map" || eslRun) return; var here = pos.gate ? document.querySelector("#mapL-" + pos.level.code + " .map-gate") : document.getElementById("mapU-" + pos.unit.id); if (here && here.scrollIntoView) here.scrollIntoView({ block: "center" }); }, 0);
};
function eslFind(id) { var p = id.split("-"); return ESL_MAP.filter(function (L) { return L.code === p[0]; })[0].units[+p[1] - 1]; }
// --- The test runner: the lesson check's own question markup and answer rule (norm, accept list) ---
function eslStart(run) { if (eslPrevCur === null) eslPrevCur = typeof cur !== "undefined" ? cur : null; run.idx = 0; run.ok = 0; run.answered = false; run.missed = []; eslRun = run; renderMap(); }
function eslEnd() { eslRun = null; if (eslPrevCur !== null) { cur = eslPrevCur; eslPrevCur = null; } renderMap(); }
function eslRunHead(r) { return '<button type="button" class="simple-back" id="mapRunBack">' + uiIcon("back") + '<span lang="en">' + eslT("back") + '</span></button><h1 lang="en">' + esc(r.title) + '</h1>'; }
function eslRenderRun() {
 var r = eslRun; if (typeof stopAllAudio === "function") stopAllAudio();
 if (r.gate) { eslRenderGate(); return; }
 if (r.idx >= r.items.length) { eslRenderResult(); return; }
 var ex = r.items[r.idx]; cur = LESSONS[ex._n - 1]; r.answered = false; r.built = [];
 app.innerHTML = '<div class="p1-map map-run">' + eslRunHead(r) + '<div class="card">' + exerciseHTML(ex, r.idx, r.items.length, "quiz") + '</div></div>';
 var hb = document.getElementById("exHintBtn"); if (hb) hb.remove(); var hx = document.getElementById("exHint"); if (hx) hx.remove();
 bindSpeak(app); document.getElementById("mapRunBack").onclick = eslEnd;
 app.querySelectorAll("[data-opt]").forEach(function (b) { b.onclick = function () { eslAnswer(b.dataset.opt, b); }; });
 app.querySelectorAll("[data-chip]").forEach(function (b) { b.onclick = function () { r.built.push(b.dataset.chip); b.disabled = true; var t = document.getElementById("built"); if (t) t.textContent = r.built.join(" "); }; });
 var cl = document.getElementById("clearBuilt"); if (cl) cl.onclick = function () { r.built = []; var t = document.getElementById("built"); if (t) t.textContent = ""; app.querySelectorAll("[data-chip]").forEach(function (x) { x.disabled = false; }); };
 var ce = document.getElementById("checkEx"), inp = document.getElementById("exInput");
 if (ce) ce.onclick = function () { eslAnswer(ex.type === "order" ? r.built.join(" ") : (inp ? inp.value : ""), null); };
 if (inp) inp.onkeydown = function (e) { if (e.key === "Enter") eslAnswer(inp.value, null); };
}
function eslAnswer(val, btn) {
 var r = eslRun; if (!r || r.answered) return; r.answered = true;
 var ex = r.items[r.idx], ok = ex.accept ? (ex.accept.indexOf(norm(val)) >= 0 || norm(val) === norm(ex.ans)) : norm(val) === norm(ex.ans);
 if (ok) r.ok++; else r.missed.push(ex);
 app.querySelectorAll("[data-opt]").forEach(function (b) { b.disabled = true; if (norm(b.dataset.opt) === norm(ex.ans)) b.classList.add("correct"); });
 var fb = document.getElementById("exFb");
 fb.innerHTML = '<div class="feedback ' + (ok ? 'good' : 'bad') + '"><strong>' + (ok ? uiIcon("check") + ' Sax! Correct!' : uiIcon("close") + ' Ma saxna. Not quite.') + '</strong>' + (ok ? '' : '<br><strong>' + lng('Jawaabta saxda ah', 'Correct answer:') + '</strong> ' + esc(ex.ans)) + '<br><button type="button" class="u-mt-3 btn" id="mapNext">' + lng('Sii wad', 'Continue →') + '</button></div>';
 document.getElementById("mapNext").onclick = function () { r.idx++; eslRenderRun(); };
}
function eslRenderResult() {
 var r = eslRun, pass = r.ok >= ESL_UNIT_PASS;
 if (!guestMode && !r.logged) {
  r.logged = true; if (!Array.isArray(S.skillLog)) S.skillLog = [];
  S.skillLog.push({ skill: r.kind, map: r.id, score: r.ok, of: r.items.length, ok: pass ? 1 : 0, date: todayStr() });
  // what was missed goes to Review (Ku celceli), so a failed check routes there with something to practise
  r.missed.forEach(function (ex) { var L = LESSONS[ex._n - 1], w = L.vocab[0]; if (ex.wordEn) L.vocab.forEach(function (v) { if (v.en === ex.wordEn) w = v; }); addSRS(w.en, w.so); });
  save();
 }
 var toReview = !pass && r.kind === "map-check";
 app.innerHTML = '<div class="p1-map map-run">' + eslRunHead(r) + '<div class="card map-result"><h2>' + (pass ? lng('Waad gudubtay!', 'You passed!') : lng('Ku dhawaaday!', 'Almost there')) + '</h2>'
  + '<p class="u-t-lg"><span lang="en">' + eslT("score") + '</span>: <b>' + r.ok + ' / ' + r.items.length + '</b></p><p class="small muted" lang="en">' + eslT(r.kind === "map-unit" ? "testNote" : "checkNote") + '</p>'
  + '<div class="u-row u-wrap u-mt-3">' + (toReview ? '<button type="button" class="btn" id="mapToReview">' + lng('Ku celceli', 'Review') + '</button>' : '') + (!pass ? '<button type="button" class="btn secondary" id="mapRetry">' + lng('Mar kale isku day', 'Try again') + '</button>' : '') + '<button type="button" class="btn ' + (pass ? '' : 'secondary') + '" id="mapDone" lang="en">' + eslT("back") + '</button></div></div></div>';
 document.getElementById("mapRunBack").onclick = eslEnd; document.getElementById("mapDone").onclick = eslEnd;
 var rv = document.getElementById("mapToReview"); if (rv) rv.onclick = function () { eslRun = null; if (eslPrevCur !== null) { cur = eslPrevCur; eslPrevCur = null; } setNav("review"); render(); };
 var rt = document.getElementById("mapRetry"); if (rt) rt.onclick = function () { r.idx = 0; r.ok = 0; r.missed = []; r.logged = false; eslRenderRun(); };
}
// --- Level gate tasks ---
function eslStartGate(L, skill) { eslStart({ gate: true, L: L, skill: skill, title: eslT("gate") + " " + L.code + " · " + eslT(skill), step: 0, got: 0 }); }
function eslGateDone(ok) {
 var r = eslRun;
 if (!guestMode) { if (!Array.isArray(S.skillLog)) S.skillLog = []; S.skillLog.push({ skill: r.skill, map: "gate:" + r.L.code, ok: ok ? 1 : 0, date: todayStr() }); save(); }
 r.result = ok; eslRenderGate();
}
function eslRenderGate() {
 var r = eslRun, L = r.L, h = '<div class="p1-map map-run">' + eslRunHead(r) + '<div class="card map-gate-task">';
 if (r.result !== undefined) {
  h += '<h2 lang="en">' + eslT(r.result ? "taskPassed" : "taskNotPassed") + '</h2><div class="u-row u-wrap u-mt-3">' + (r.result ? '' : '<button type="button" class="btn secondary" id="mapRetry">' + lng('Mar kale isku day', 'Try again') + '</button>') + '<button type="button" class="btn" id="mapDone" lang="en">' + eslT("back") + '</button></div></div></div>';
  app.innerHTML = h; document.getElementById("mapRunBack").onclick = eslEnd; document.getElementById("mapDone").onclick = eslEnd;
  var rt = document.getElementById("mapRetry"); if (rt) rt.onclick = function () { eslStartGate(L, r.skill); };
  return;
 }
 if (r.skill === "listening" || r.skill === "reading") {
  if (!r.items) {
   if (r.skill === "listening") r.items = eslListenItems(L);
   else { r.lesson = eslGateLesson(L, "reading"); r.items = quizList(r.lesson).slice(0, 3).map(function (q) { return Object.assign({}, q, { _n: r.lesson.n }); }); }
  }
  var it = r.items[r.step];
  if (!it) { eslGateDone(r.got >= 2); return; }
  h += '<p class="small muted" lang="en">' + eslT(r.skill === "listening" ? "hear" : "readText") + ' (' + (r.step + 1) + ' / ' + r.items.length + ')</p>';
  if (r.skill === "listening") h += '<div class="audio-row u-mb-3">' + audioBtn(it.ans) + audioBtn(it.ans, true) + '</div><div class="opts">' + it.opts.map(function (o) { return '<button type="button" class="opt" data-opt="' + esc(o) + '">' + esc(o) + '</button>'; }).join("") + '</div>';
  else { cur = r.lesson; h += '<blockquote class="map-text" lang="en">' + esc(r.lesson.reading.en) + '</blockquote>' + exerciseHTML(it, r.step, r.items.length, "quiz").replace(/<div id="exFb"><\/div>$/, ""); }
  h += '<div id="exFb"></div></div></div>';
  app.innerHTML = h; bindSpeak(app); document.getElementById("mapRunBack").onclick = eslEnd;
  var hb = document.getElementById("exHintBtn"); if (hb) hb.remove();
  var answer = function (val) {
   if (r.answered) return; r.answered = true; var ok = it.accept ? (it.accept.indexOf(norm(val)) >= 0 || norm(val) === norm(it.ans)) : norm(val) === norm(it.ans); if (ok) r.got++;
   app.querySelectorAll("[data-opt]").forEach(function (b) { b.disabled = true; if (norm(b.dataset.opt) === norm(it.ans)) b.classList.add("correct"); });
   document.getElementById("exFb").innerHTML = '<div class="feedback ' + (ok ? 'good' : 'bad') + '"><strong>' + (ok ? 'Sax! Correct!' : 'Ma saxna. Not quite.') + '</strong>' + (ok ? '' : '<br>' + esc(it.ans)) + '<br><button type="button" class="u-mt-3 btn" id="mapNext">' + lng('Sii wad', 'Continue →') + '</button></div>';
   document.getElementById("mapNext").onclick = function () { r.step++; r.answered = false; eslRenderGate(); };
  };
  app.querySelectorAll("[data-opt]").forEach(function (b) { b.onclick = function () { answer(b.dataset.opt); }; });
  var ce = document.getElementById("checkEx"), inp = document.getElementById("exInput"); if (ce) ce.onclick = function () { answer(inp ? inp.value : ""); };
  return;
 }
 if (r.skill === "speaking") {
  var su = L.units.filter(function (u) { return u.skill === "Speaking"; }), topic = (su.length ? su[su.length - 1] : L.units[11]).canDo;
  h += '<p lang="en">' + eslT("sayAbout") + '</p><p class="u-t-lg"><b lang="en">' + esc(topic) + '</b> ' + eslSpeakBtn(topic) + '</p>'
   + '<div class="u-row u-wrap"><button type="button" class="btn" id="mapRec" lang="en">' + eslT("record") + '</button></div><p class="small muted" id="mapRecOut" role="status" aria-live="polite"></p>'
   + '<p class="small muted u-mt-3" lang="en">' + eslT("noMic") + '</p><button type="button" class="btn secondary" id="mapSaid" lang="en">' + eslT("saidIt") + '</button></div></div>';
  app.innerHTML = h; bindSpeak(app); document.getElementById("mapRunBack").onclick = eslEnd;
  document.getElementById("mapSaid").onclick = function () { eslGateDone(true); };
  var rec = null, chunks = [], t0 = 0, btn = document.getElementById("mapRec"), out = document.getElementById("mapRecOut");
  btn.onclick = async function () {
   if (rec && rec.state === "recording") { rec.stop(); return; }
   try {
    var stream = await navigator.mediaDevices.getUserMedia({ audio: true }); rec = new MediaRecorder(stream); chunks = [];
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function () { stream.getTracks().forEach(function (x) { x.stop(); }); var secs = (Date.now() - t0) / 1000; btn.textContent = eslT("record");
     if (secs >= 3 && chunks.length) { var a = document.createElement("audio"); a.controls = true; a.src = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || "audio/webm" })); out.textContent = eslT("recorded"); out.appendChild(a); eslRun.recOk = true; setTimeout(function () { if (eslRun && eslRun.recOk) eslGateDone(true); }, 1500); }
     else out.textContent = eslT("taskNotPassed"); };
    t0 = Date.now(); rec.start(); btn.textContent = eslT("stopRec");
   } catch (e) { out.textContent = eslT("noMic"); }
  };
  return;
 }
 // writing: the gate lesson's own writing prompt; enough words for the level and at least one of the lesson's words
 var wl = eslGateLesson(L, "writing"), min = eslGateMinWords(L.i), words = wl.vocab.map(function (v) { return v.en; });
 h += '<p lang="en">' + eslT("writeAbout") + '</p><p><b lang="en">' + esc(wl.writingPrompt.en) + '</b></p>' + (S.profile.immersion ? '' : '<p class="muted" lang="so">' + esc(wl.writingPrompt.so) + '</p>')
  + '<p class="small muted" lang="en">' + eslT("wordsNeeded") + ' ' + min + ' · ' + eslT("useWord") + ' ' + esc(words.slice(0, 6).join(", ")) + '</p>'
  + '<textarea id="mapWrite" rows="5" placeholder="I ..."></textarea><p class="small muted" id="mapWordCount" lang="en">0 ' + eslT("words") + '</p><button type="button" class="btn u-mt-2" id="mapWriteCheck" lang="en">' + eslT("check") + '</button></div></div>';
 app.innerHTML = h; document.getElementById("mapRunBack").onclick = eslEnd;
 var ta = document.getElementById("mapWrite"), wc = document.getElementById("mapWordCount");
 var count = function () { return String(ta.value || "").trim().split(/\s+/).filter(Boolean).length; };
 ta.oninput = function () { wc.textContent = count() + " " + eslT("words"); };
 document.getElementById("mapWriteCheck").onclick = function () {
  var low = " " + String(ta.value || "").toLowerCase().replace(/[^a-z' ]+/g, " ") + " ", uses = words.some(function (w) { return low.indexOf(" " + String(w).toLowerCase() + " ") >= 0; });
  if (!guestMode && ta.value.trim()) { S.writing.push({ date: todayStr(), text: ta.value, lesson: wl.n }); }
  eslGateDone(count() >= min && uses);
 };
}
// --- Home: one card under the next-lesson button ---
(function () {
 var home = renderHome;
 renderHome = function () {
  home.apply(this, arguments);
  var nx = document.getElementById("p1Next"); if (!nx) return;
  var pos = eslPosition();
  nx.insertAdjacentHTML("afterend", '<button type="button" class="p1-mapcard" id="p1Map"><span class="p1-eyebrow" lang="en">' + eslT("map") + '</span><b lang="en">' + eslPosLabel(pos) + '</b><span class="p1-mapcard-title" lang="en">' + esc(pos.gate ? eslT("nextLevelLocked") : pos.unit.title) + '</span>' + uiIcon("chevron") + '</button>');
  document.getElementById("p1Map").onclick = function () { eslOpen = null; eslRun = null; setNav("map"); render(); };
  // the next lesson is the first of a level whose gate is not passed yet: the button opens the gate on the map
  if (pos.gate) nx.onclick = function () { eslOpen = null; eslRun = null; setNav("map"); render(); };
 };
})();
// every English line the map can speak: the clip tool reads this list (tools/esl_map_clips.py)
function eslClipLines() {
 var out = [];
 ESL_MAP.forEach(function (L) { out.push({ text: L.code + " · " + L.name, kind: "level" }); L.units.forEach(function (u) { out.push({ text: u.title, kind: "title" }, { text: u.canDo, kind: "cando" }); });
  if (L.i < 4) eslListenItems(L).forEach(function (x) { out.push({ text: x.ans, kind: "listening" }); }); });
 Object.keys(ESL_UI).forEach(function (k) { out.push({ text: ESL_UI[k], kind: "ui" }); });
 for (var i = 1; i <= 12; i++) out.push({ text: "Unit " + i, kind: "ui" });
 return out;
}
