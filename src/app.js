/* EngQuest — app học tiếng Anh kiểu trò chơi. Vanilla JS, lưu tiến độ trong localStorage. */
(() => {
"use strict";
const C = window.COURSE;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const DAY = 86400000;
const MAX_HEARTS = 5, HEART_REGEN_MS = 30 * 60000;
const SRS_DAYS = [0, 1, 2, 4, 8, 16]; // box 1..5 → số ngày tới lần ôn tiếp theo
const LESSON_KINDS = [
  { key: "w1", name: "Từ vựng 1", icon: "⭐" },
  { key: "w2", name: "Từ vựng 2", icon: "📘" },
  { key: "s", name: "Mẫu câu", icon: "💬" },
  { key: "cp", name: "Kiểm tra", icon: "🏆" }
];

/* ---------- utils ---------- */
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const pick = a => a[Math.random() * a.length | 0];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const CONTRACTIONS = { "i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are", "he's": "he is", "she's": "she is", "it's": "it is", "that's": "that is", "what's": "what is", "don't": "do not", "doesn't": "does not", "didn't": "did not", "can't": "cannot", "won't": "will not", "isn't": "is not", "aren't": "are not", "i'd": "i would", "i'll": "i will", "let's": "let us", "there's": "there is" };
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[.,!?;:"“”()]/g, " ").replace(/\s+/g, " ").trim()
  .split(" ").map(w => CONTRACTIONS[w] || w).join(" ").replace(/\bcan not\b/g, "cannot");
const tokens = s => s.replace(/[.,!?;:]/g, "").split(/\s+/).filter(Boolean);
function lev(a, b) {
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
function toast(msg) { const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2700); }

/* ---------- state ---------- */
const DEFAULT = { xp: 0, xpByDay: {}, streak: 0, bestStreak: 0, lastDay: null, hearts: MAX_HEARTS, heartsAt: Date.now(), dailyGoal: 20, done: {}, skipStage: 0, srs: {}, daily: {}, games: {}, settings: { rate: 0.9, voice: "", sound: true } };
let S;
try { S = Object.assign(structuredClone(DEFAULT), JSON.parse(localStorage.getItem("engquest") || "{}")); } catch { S = structuredClone(DEFAULT); }
S.settings = Object.assign({}, DEFAULT.settings, S.settings);
const save = () => localStorage.setItem("engquest", JSON.stringify(S));

function regenHearts() {
  if (S.hearts >= MAX_HEARTS) { S.heartsAt = Date.now(); return; }
  const n = Math.floor((Date.now() - S.heartsAt) / HEART_REGEN_MS);
  if (n > 0) { S.hearts = Math.min(MAX_HEARTS, S.hearts + n); S.heartsAt += n * HEART_REGEN_MS; save(); }
}
function today() { const k = dayKey(); if (!S.daily[k]) S.daily[k] = { lessons: 0, games: 0, reviews: 0 }; return S.daily[k]; }
function checkStreakBroken() {
  if (!S.lastDay) return;
  const y = dayKey(Date.now() - DAY);
  if (S.lastDay !== dayKey() && S.lastDay !== y) { S.streak = 0; save(); }
}
function addXP(n) {
  const k = dayKey();
  if (S.lastDay !== k) { S.streak = S.lastDay === dayKey(Date.now() - DAY) ? S.streak + 1 : 1; S.lastDay = k; S.bestStreak = Math.max(S.bestStreak, S.streak); }
  S.xp += n; S.xpByDay[k] = (S.xpByDay[k] || 0) + n; save();
}

/* ---------- course model ---------- */
const UNIT_IDS = C.stages.flatMap(s => s.units);
const LESSONS = UNIT_IDS.flatMap(uid => LESSON_KINDS.map((k, i) => ({ key: `${uid}-${i}`, uid, i, kind: k })));
const stageOfUnit = uid => C.stages.findIndex(s => s.units.includes(uid));
const lessonIndex = key => LESSONS.findIndex(l => l.key === key);
function isUnlocked(idx) {
  if (idx === 0) return true;
  if (S.done[LESSONS[idx - 1].key]) return true;
  if (S.done[LESSONS[idx].key]) return true;
  // "nhảy cóc": mở bài đầu của các chặng đã vượt kiểm tra; bài sau vẫn đi tuần tự
  const st = stageOfUnit(LESSONS[idx].uid);
  return st <= S.skipStage && idx === LESSONS.findIndex(l => stageOfUnit(l.uid) === st);
}
const nextLesson = () => LESSONS.find((l, i) => !S.done[l.key] && isUnlocked(i)) || null;

const wordItem = (uid, i) => { const [en, vi, emoji] = C.units[uid].words[i]; return { id: `w:${uid}:${i}`, t: "w", uid, en, vi, emoji }; };
const sentItem = (uid, i) => { const [en, vi] = C.units[uid].sentences[i]; return { id: `s:${uid}:${i}`, t: "s", uid, en, vi }; };
const unitWords = uid => C.units[uid].words.map((_, i) => wordItem(uid, i));
const unitSents = uid => C.units[uid].sentences.map((_, i) => sentItem(uid, i));
const ALL_WORDS = UNIT_IDS.flatMap(unitWords);
const ALL_SENTS = UNIT_IDS.flatMap(unitSents);
const itemById = id => { const [t, uid, i] = id.split(":"); return t === "w" ? wordItem(uid, +i) : sentItem(uid, +i); };

/* ---------- SRS (Leitner) ---------- */
function srsUpdate(item, ok) {
  const r = S.srs[item.id] || { box: 0, due: 0, seen: 0, wrong: 0 };
  r.seen++;
  if (ok) r.box = Math.min(5, r.box + 1); else { r.box = 1; r.wrong++; }
  r.due = Date.now() + SRS_DAYS[r.box] * DAY - (ok ? 3600000 : 0);
  if (!ok) r.due = Date.now();
  S.srs[item.id] = r;
}
const learnedIds = () => Object.keys(S.srs);
const dueIds = () => Object.entries(S.srs).filter(([, r]) => r.due <= Date.now()).sort((a, b) => a[1].box - b[1].box).map(([id]) => id);
function learnedWords() { const w = learnedIds().filter(id => id.startsWith("w:")).map(itemById); return w.length >= 8 ? w : [...w, ...ALL_WORDS.slice(0, 20)].filter((x, i, a) => a.findIndex(y => y.id === x.id) === i); }

/* ---------- speech & sound ---------- */
let voices = [];
function loadVoices() { voices = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith("en")); }
if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function speak(text, slow = false) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US"; u.rate = slow ? 0.55 : S.settings.rate;
  const v = voices.find(v => v.name === S.settings.voice) || voices.find(v => v.lang === "en-US") || voices[0];
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}
let actx;
function beep(type) {
  if (!S.settings.sound) return;
  try {
    actx = actx || new AudioContext();
    const seq = { ok: [[660, 0], [880, .09]], bad: [[200, 0], [150, .12]], win: [[523, 0], [659, .12], [784, .24], [1047, .36]], tap: [[500, 0]] }[type];
    seq.forEach(([f, t]) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type === "bad" ? "sawtooth" : "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, actx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(type === "tap" ? .05 : .18, actx.currentTime + t + .02);
      g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + t + (type === "tap" ? .06 : .18));
      o.connect(g).connect(actx.destination); o.start(actx.currentTime + t); o.stop(actx.currentTime + t + .25);
    });
  } catch { }
}

/* ---------- exercise generators ---------- */
function distract(item, pool, n, field) {
  return sample(pool.filter(x => x.id !== item.id && x[field].toLowerCase() !== item[field].toLowerCase()), n);
}
function exPickMeaning(w, pool) { // en → vi, thẻ hình
  const opts = shuffle([w, ...distract(w, pool, 3, "vi")]);
  return { kind: "choice", item: w, free: true, tag: "Từ mới · không mất tim", title: "Chọn nghĩa đúng", word: w.en, speakText: w.en, cards: true,
    options: opts.map(o => ({ label: o.vi, em: o.emoji })), answer: opts.indexOf(w), correctText: `${w.en} = ${w.vi}` };
}
function exViToEn(w, pool) {
  const opts = shuffle([w, ...distract(w, pool, 3, "en")]);
  return { kind: "choice", item: w, title: `Từ nào nghĩa là “${w.vi}”?`, emojiHint: w.emoji,
    options: opts.map(o => ({ label: o.en, speak: o.en })), answer: opts.indexOf(w), correctText: w.en, sayAfter: w.en };
}
function exListenChoice(w, pool) {
  const opts = shuffle([w, ...distract(w, pool, 3, "en")]);
  return { kind: "choice", item: w, tag: "Nghe", title: "Bạn nghe thấy từ nào?", listen: w.en,
    options: opts.map(o => ({ label: o.en })), answer: opts.indexOf(w), correctText: `${w.en} — ${w.vi}` };
}
function exType(w) { return { kind: "type", item: w, title: `Viết bằng tiếng Anh: “${w.vi}”`, emojiHint: w.emoji, expected: [w.en], correctText: w.en, sayAfter: w.en, fuzzy: true }; }
function exMatch(words) { return { kind: "match", items: words, title: "Ghép các cặp từ" }; }
function exBuildEn(s, sentPool) { // vi → en
  const t = tokens(s.en);
  const extra = sample([...new Set(sentPool.filter(x => x.id !== s.id).flatMap(x => tokens(x.en)))].filter(x => !t.map(y => y.toLowerCase()).includes(x.toLowerCase())), Math.min(4, Math.max(2, 9 - t.length)));
  return { kind: "build", item: s, title: "Dịch câu này", source: s.vi, bank: shuffle([...t, ...extra]), expected: s.en, correctText: s.en, sayAfter: s.en };
}
function exBuildVi(s, sentPool) { // en → vi
  const t = tokens(s.vi);
  const extra = sample([...new Set(sentPool.filter(x => x.id !== s.id).flatMap(x => tokens(x.vi)))].filter(x => !t.map(y => y.toLowerCase()).includes(x.toLowerCase())), 3);
  return { kind: "build", item: s, title: "Dịch sang tiếng Việt", source: s.en, speakSource: true, bank: shuffle([...t, ...extra]), expected: s.vi, correctText: s.vi, lang: "vi" };
}
function exListenBuild(s, sentPool) {
  const e = exBuildEn(s, sentPool); e.title = "Nghe và sắp xếp câu"; e.tag = "Nghe"; e.listen = s.en; e.source = null; return e;
}
function exDictation(s) { return { kind: "type", item: s, tag: "Nghe", title: "Nghe và viết lại câu", listen: s.en, expected: [s.en], correctText: s.en, multiline: true, hintText: `Nghĩa: ${s.vi}` }; }
function exFill(s, wordPool) {
  const t = tokens(s.en);
  const cands = t.map((w, i) => [w, i]).filter(([w]) => /^[a-z']{2,}$/i.test(w) && !/^(a|an|the|i)$/i.test(w));
  if (!cands.length) return exBuildEn(s, ALL_SENTS);
  const [word, idx] = pick(cands);
  const pool = [...new Set(wordPool.map(w => w.en).filter(x => !x.includes(" ")).concat(ALL_SENTS.flatMap(x => tokens(x.en)).filter(x => /^[a-z]{3,}$/.test(x))))];
  const opts = shuffle([word, ...sample(pool.filter(x => x.toLowerCase() !== word.toLowerCase()), 3)]);
  const shown = t.map((w, i) => i === idx ? '<span class="blank" data-blank>____</span>' : esc(w)).join(" ") + (/[?]$/.test(s.en) ? "?" : ".");
  return { kind: "choice", item: s, tag: "Điền từ", title: "Chọn từ còn thiếu", sentenceHtml: shown, sub: s.vi,
    options: opts.map(o => ({ label: o })), answer: opts.indexOf(word), correctText: s.en, sayAfter: s.en };
}

function buildLesson(l) {
  const uid = l.uid, words = unitWords(uid), sents = unitSents(uid);
  const prevWords = ALL_WORDS.filter(w => S.srs[w.id] && w.uid !== uid);
  const pool = [...words, ...sample(ALL_WORDS.filter(w => w.uid !== uid), 12)];
  let ex = [];
  if (l.i === 0 || l.i === 1) {
    const set = l.i === 0 ? words.slice(0, 5) : words.slice(5);
    set.forEach(w => ex.push(exPickMeaning(w, pool)));
    ex.push(exMatch(set));
    shuffle(set).slice(0, 3).forEach(w => ex.push(exViToEn(w, pool)));
    shuffle(set).slice(0, 2).forEach(w => ex.push(exListenChoice(w, pool)));
    shuffle(set).slice(0, 2).forEach(w => ex.push(exType(w)));
    if (l.i === 1) { ex.push(exMatch(sample(words.slice(0, 5), 2).concat(sample(set, 3)))); if (prevWords.length >= 2) sample(prevWords, 2).forEach(w => ex.push(exViToEn(w, ALL_WORDS))); }
    ex = [...ex.slice(0, 5), ex[5], ...shuffle(ex.slice(6))];
  } else if (l.i === 2) {
    const sp = [...sents, ...sample(ALL_SENTS, 6)];
    shuffle(sents).forEach((s, k) => ex.push([exBuildEn, exFill, exBuildEn, exBuildVi, exListenBuild, exFill][k](s, k === 1 || k === 5 ? pool : sp)));
    sample(sents, 2).forEach(s => ex.push(exDictation(s)));
    ex.push(exMatch(sample(words, 5)));
    ex = shuffle(ex);
  } else {
    ex = mixedExercises([uid], 14);
  }
  return ex;
}
function mixedExercises(uids, n) {
  const words = uids.flatMap(unitWords), sents = uids.flatMap(unitSents), sp = [...sents, ...sample(ALL_SENTS, 6)];
  const pool = [...words, ...sample(ALL_WORDS, 10)];
  const gens = [w => exViToEn(w, pool), w => exListenChoice(w, pool), w => exType(w), s => exBuildEn(s, sp), s => exFill(s, pool), s => exBuildVi(s, sp), s => exListenBuild(s, sp), s => exDictation(s)];
  const ex = [exMatch(sample(words, 5))];
  for (let k = 0; ex.length < n; k++) { const g = k % gens.length; ex.push(gens[g](g < 3 ? pick(words) : pick(sents))); }
  return shuffle(ex);
}
function buildReview(ids) {
  return ids.map(id => {
    const it = itemById(id);
    if (it.t === "w") { const pool = ALL_WORDS; return pick([exViToEn, exListenChoice, exType, exPickMeaning])(it, pool); }
    const g = pick([exBuildEn, exFill, exListenBuild, exDictation, exBuildVi]);
    return g(it, g === exFill ? ALL_WORDS : ALL_SENTS);
  });
}

/* ---------- lesson player ---------- */
let P = null; // phiên học hiện tại
function startSession(opts) {
  regenHearts();
  if (opts.mode === "lesson" && S.hearts <= 0) return showNoHearts();
  P = { ...opts, queue: [...opts.exercises], total: opts.exercises.length, doneCount: 0, right: 0, answered: 0, combo: 0, maxCombo: 0, retried: new Set(), t0: Date.now(), state: "answer", check: null };
  $("#lesson").classList.remove("hidden");
  renderExercise();
}
function renderHeartsPill() {
  $("#lessonHearts").innerHTML = P.mode === "lesson" ? `❤️ ${S.hearts}` : P.mode === "test" ? "🎯" : "🔁";
}
function renderExercise() {
  const ex = P.queue[0];
  $("#lessonProgress").style.width = (P.doneCount / P.total * 100) + "%";
  renderHeartsPill();
  const foot = $("#lessonFoot"); foot.className = ""; $("#feedback").innerHTML = "";
  const cb = $("#checkBtn"); cb.textContent = "Kiểm tra"; cb.disabled = true;
  $("#skipBtn").style.visibility = ex.kind === "match" ? "hidden" : "visible";
  P.state = "answer";
  const body = $("#lessonBody"); body.innerHTML = ""; body.scrollTop = 0;
  const api = { setReady: b => { if (P.state === "answer") cb.disabled = !b; }, auto: () => doCheck() };
  P.check = RENDER[ex.kind](ex, body, api);
}
function doCheck(skipped = false) {
  if (P.state !== "answer") return;
  const ex = P.queue[0];
  const res = skipped ? { ok: false } : P.check();
  P.state = "feedback"; P.answered++;
  const foot = $("#lessonFoot"), fb = $("#feedback");
  if (ex.kind === "match") { res.ok = true; }
  else if (ex.item) srsUpdate(ex.item, res.ok);
  if (res.ok) {
    P.right++; P.combo++; P.maxCombo = Math.max(P.maxCombo, P.combo); beep("ok");
    const praise = P.combo >= 5 ? `🔥 Chuỗi ${P.combo} câu đúng!` : pick(["Tuyệt vời!", "Chính xác!", "Giỏi lắm!", "Xuất sắc!", "Đúng rồi!"]);
    foot.className = "good";
    fb.innerHTML = `<div class="fb-title">✔ ${praise}</div>${res.note ? `<div class="fb-text">${res.note}</div>` : ""}${ex.kind !== "match" && ex.kind !== "choice" || ex.tag === "Điền từ" ? `<div class="fb-text">${esc(ex.correctText || "")}</div>` : ""}`;
  } else {
    P.combo = 0; beep("bad");
    foot.className = "bad";
    fb.innerHTML = `<div class="fb-title">✘ ${skipped ? "Đã bỏ qua" : "Chưa đúng"}</div><div class="fb-text">Đáp án đúng: <b>${esc(ex.correctText)}</b></div>`;
    if (P.mode === "lesson" && !ex.free) { S.hearts = Math.max(0, S.hearts - 1); if (S.hearts < MAX_HEARTS && S.hearts === MAX_HEARTS - 1) S.heartsAt = Date.now(); renderHeartsPill(); }
    if (P.mode !== "test" && !P.retried.has(ex)) { P.retried.add(ex); P.queue.push(ex); P.total++; }
  }
  if (ex.sayAfter && res.ok) setTimeout(() => speak(ex.sayAfter), 150);
  save();
  const cb = $("#checkBtn"); cb.disabled = false; cb.textContent = "Tiếp tục"; cb.focus();
}
function nextExercise() {
  const ex = P.queue.shift(); P.doneCount++;
  if (P.mode === "lesson" && S.hearts <= 0) { P.queue.unshift(ex); return endSession(false, "Bạn đã hết tim! Hãy ôn tập để hồi tim, hoặc đợi 30 phút."); }
  if (!P.queue.length) return endSession(true);
  renderExercise();
}
function endSession(completed, msg) {
  const secs = Math.round((Date.now() - P.t0) / 1000);
  const acc = P.answered ? Math.round(P.right / P.answered * 100) : 0;
  const body = $("#lessonBody");
  $("#lessonProgress").style.width = completed ? "100%" : $("#lessonProgress").style.width;
  let xp = 0, title = "Hoàn thành bài học!", icon = "🏆", extra = "";
  if (!completed) { title = "Ôi không…"; icon = "💔"; extra = msg || ""; }
  else if (P.mode === "test") {
    const passed = P.right >= P.passNeeded;
    if (passed) { xp = 30; P.onPass && P.onPass(); title = "Bạn đã vượt qua bài kiểm tra!"; icon = "🚀"; extra = `Đúng ${P.right}/${P.answered} — chặng mới đã mở khóa.`; }
    else { title = "Chưa đạt rồi"; icon = "📚"; extra = `Đúng ${P.right}/${P.answered}, cần ${P.passNeeded}. Học tiếp theo lộ trình nhé!`; }
  } else {
    xp = P.mode === "review" ? 5 + Math.min(10, P.right) : 10 + (acc === 100 ? 5 : 0) + (P.maxCombo >= 8 ? 3 : 0);
    if (P.mode === "lesson") { S.done[P.lessonKey] = Math.max(S.done[P.lessonKey] || 0, acc); today().lessons++; }
    if (P.mode === "review") { today().reviews++; if (S.hearts < MAX_HEARTS) { S.hearts++; extra = "❤️ +1 tim nhờ ôn tập!"; } title = "Ôn tập xong!"; icon = "🧠"; }
  }
  const goalBefore = (S.xpByDay[dayKey()] || 0) >= S.dailyGoal;
  if (xp) addXP(xp);
  const goalNow = (S.xpByDay[dayKey()] || 0) >= S.dailyGoal;
  if (!goalBefore && goalNow) extra += `<br>🎯 Bạn đã đạt mục tiêu ngày hôm nay! Chuỗi 🔥 ${S.streak} ngày.`;
  save(); if (completed) beep("win");
  $("#lessonFoot").className = ""; $("#feedback").innerHTML = "";
  $("#skipBtn").style.visibility = "hidden";
  body.innerHTML = `<div class="result"><div class="trophy">${icon}</div><h1>${title}</h1>
    <div class="result-stats">
      <div class="rstat" style="border-color:var(--gold)"><div class="rt" style="background:var(--gold)">Tổng XP</div><div class="rv" style="color:var(--gold)">⚡ ${xp}</div></div>
      <div class="rstat" style="border-color:var(--green)"><div class="rt" style="background:var(--green)">Chính xác</div><div class="rv" style="color:var(--green)">🎯 ${acc}%</div></div>
      <div class="rstat" style="border-color:var(--blue)"><div class="rt" style="background:var(--blue)">Thời gian</div><div class="rv" style="color:var(--blue)">⏱ ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}</div></div>
    </div><p class="muted" style="font-size:17px">${extra}</p></div>`;
  P.state = "end";
  const cb = $("#checkBtn"); cb.disabled = false; cb.textContent = "Tiếp tục"; cb.focus();
}
function closeLesson() { $("#lesson").classList.add("hidden"); speechSynthesis.cancel(); P = null; renderAll(); }
$("#checkBtn").onclick = () => { if (!P) return; if (P.state === "answer") doCheck(); else if (P.state === "feedback") nextExercise(); else closeLesson(); };
$("#skipBtn").onclick = () => { if (P && P.state === "answer") doCheck(true); };
$("#lessonClose").onclick = () => { if (!P || P.state === "end" || confirm("Thoát bài học? Tiến độ bài này sẽ không được lưu.")) closeLesson(); };

/* ---------- renderers ---------- */
const listenRow = text => `<div class="listen-row"><button class="speak big" data-say="${esc(text)}">🔊</button><button class="speak slow" data-say-slow="${esc(text)}" title="Nghe chậm">🐢</button></div>`;
function wireSpeak(root) {
  $$("[data-say]", root).forEach(b => b.onclick = e => { e.stopPropagation(); speak(b.dataset.say); });
  $$("[data-say-slow]", root).forEach(b => b.onclick = e => { e.stopPropagation(); speak(b.dataset.saySlow, true); });
}
const RENDER = {
  choice(ex, body, api) {
    let sel = -1;
    body.innerHTML = `${ex.tag ? `<div class="ex-tag">${ex.tag}</div>` : ""}<div class="ex-title">${esc(ex.title)}</div>
      ${ex.word ? `<div class="big-word"><button class="speak" data-say="${esc(ex.speakText)}">🔊</button>${esc(ex.word)}</div>` : ""}
      ${ex.emojiHint ? `<div style="font-size:64px;margin:-6px 0 18px">${ex.emojiHint}</div>` : ""}
      ${ex.listen ? listenRow(ex.listen) : ""}
      ${ex.sentenceHtml ? `<div class="sentence-fill">${ex.sentenceHtml}</div><div class="muted" style="margin:-16px 0 22px">${esc(ex.sub)}</div>` : ""}
      <div class="options ${ex.cards ? "grid" : ""}">${ex.options.map((o, i) => `<button class="opt ${ex.cards ? "card-opt" : ""}" data-i="${i}">${ex.cards ? `<span class="em">${o.em}</span>` : `<span class="k">${i + 1}</span>`}<span>${esc(o.label)}</span></button>`).join("")}</div>`;
    wireSpeak(body);
    if (ex.listen) setTimeout(() => speak(ex.listen), 250); else if (ex.word) setTimeout(() => speak(ex.speakText), 250);
    const btns = $$(".opt", body);
    const choose = i => { sel = i; btns.forEach((b, k) => b.classList.toggle("sel", k === i)); beep("tap"); if (ex.options[i].speak) speak(ex.options[i].speak); const bl = $("[data-blank]", body); if (bl) bl.textContent = ex.options[i].label; api.setReady(true); };
    btns.forEach((b, i) => b.onclick = () => P.state === "answer" && choose(i));
    body._key = k => { const n = +k - 1; if (n >= 0 && n < btns.length && P.state === "answer") choose(n); };
    return () => { const ok = sel === ex.answer; btns[ex.answer].classList.add("right"); if (!ok && sel >= 0) btns[sel].classList.add("wrong"); return { ok }; };
  },
  type(ex, body, api) {
    body.innerHTML = `${ex.tag ? `<div class="ex-tag">${ex.tag}</div>` : ""}<div class="ex-title">${esc(ex.title)}</div>
      ${ex.emojiHint ? `<div style="font-size:64px;margin:-6px 0 18px">${ex.emojiHint}</div>` : ""}
      ${ex.listen ? listenRow(ex.listen) : ""}
      ${ex.multiline ? `<textarea class="type-input" placeholder="Gõ bằng tiếng Anh…" spellcheck="false"></textarea>` : `<input class="type-input" placeholder="Gõ bằng tiếng Anh…" spellcheck="false" autocomplete="off">`}
      ${ex.hintText ? `<div class="hint">💡 ${esc(ex.hintText)}</div>` : ""}`;
    wireSpeak(body);
    if (ex.listen) setTimeout(() => speak(ex.listen), 250);
    const inp = $(".type-input", body); setTimeout(() => inp.focus(), 50);
    inp.oninput = () => api.setReady(inp.value.trim().length > 0);
    inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); $("#checkBtn").click(); } };
    return () => {
      inp.disabled = true;
      const a = norm(inp.value);
      for (const e of ex.expected) {
        const b = norm(e);
        if (a === b) return { ok: true };
        const d = lev(a, b);
        if (ex.fuzzy ? (b.length >= 5 && d === 1) : (b.length > 12 && d <= 2)) return { ok: true, note: `Gần đúng! Chú ý chính tả: <b>${esc(e)}</b>` };
      }
      return { ok: false };
    };
  },
  build(ex, body, api) {
    const chosen = [];
    body.innerHTML = `${ex.tag ? `<div class="ex-tag">${ex.tag}</div>` : ""}<div class="ex-title">${esc(ex.title)}</div>
      ${ex.listen ? listenRow(ex.listen) : `<div class="prompt-row"><div class="mascot">🦊</div><div class="bubble">${ex.speakSource ? `<button class="mini-speak" data-say="${esc(ex.source)}">🔊</button>` : ""}${esc(ex.source)}</div></div>`}
      <div class="answer-zone"></div><div class="bank">${ex.bank.map((t, i) => `<button class="tok" data-i="${i}">${esc(t)}</button>`).join("")}</div>`;
    wireSpeak(body);
    if (ex.listen) setTimeout(() => speak(ex.listen), 250); else if (ex.speakSource) setTimeout(() => speak(ex.source), 250);
    const zone = $(".answer-zone", body), bankBtns = $$(".bank .tok", body);
    const redraw = () => {
      zone.innerHTML = chosen.map((i, k) => `<button class="tok" data-k="${k}">${esc(ex.bank[i])}</button>`).join("");
      bankBtns.forEach((b, i) => b.classList.toggle("used", chosen.includes(i)));
      $$(".tok", zone).forEach(b => b.onclick = () => { if (P.state !== "answer") return; chosen.splice(+b.dataset.k, 1); beep("tap"); redraw(); });
      api.setReady(chosen.length > 0);
    };
    bankBtns.forEach((b, i) => b.onclick = () => { if (P.state !== "answer" || chosen.includes(i)) return; chosen.push(i); beep("tap"); if (ex.lang !== "vi") speak(ex.bank[i]); redraw(); });
    return () => {
      const ans = chosen.map(i => ex.bank[i]).join(" ");
      const ok = ex.lang === "vi" ? ans.toLowerCase().replace(/\s+/g, " ") === tokens(ex.expected).join(" ").toLowerCase() : norm(ans) === norm(ex.expected);
      return { ok };
    };
  },
  match(ex, body, api) {
    const left = shuffle(ex.items), right = shuffle(ex.items);
    let selL = null, selR = null, matched = 0, mistakes = 0;
    body.innerHTML = `<div class="ex-title">${esc(ex.title)}</div><div class="match"><div class="col">${left.map(w => `<button class="mbtn" data-side="L" data-id="${w.id}">${esc(w.en)}</button>`).join("")}</div><div class="col">${right.map(w => `<button class="mbtn" data-side="R" data-id="${w.id}">${esc(w.vi)}</button>`).join("")}</div></div>`;
    const tryMatch = () => {
      if (!selL || !selR) return;
      const a = selL, b = selR; selL = selR = null;
      if (a.dataset.id === b.dataset.id) {
        [a, b].forEach(x => { x.classList.remove("sel"); x.classList.add("flash-ok"); }); beep("ok");
        const it = itemById(a.dataset.id); srsUpdate(it, true);
        setTimeout(() => [a, b].forEach(x => { x.classList.remove("flash-ok"); x.classList.add("ok"); }), 350);
        if (++matched === ex.items.length) setTimeout(() => api.auto(), 450);
      } else {
        mistakes++; beep("bad");
        [a, b].forEach(x => { x.classList.remove("sel"); x.classList.add("bad"); setTimeout(() => x.classList.remove("bad"), 400); });
      }
    };
    $$(".mbtn", body).forEach(btn => btn.onclick = () => {
      if (P.state !== "answer") return;
      if (btn.dataset.side === "L") { if (selL) selL.classList.remove("sel"); selL = btn; speak(btn.textContent); }
      else { if (selR) selR.classList.remove("sel"); selR = btn; }
      btn.classList.add("sel"); tryMatch();
    });
    body._key = k => { const n = +k - 1; const all = [...$$('[data-side="L"]', body), ...$$('[data-side="R"]', body)]; if (all[n]) all[n].click(); };
    return () => ({ ok: true, note: mistakes ? `Ghép xong với ${mistakes} lần nhầm.` : "Ghép hoàn hảo!" });
  }
};

/* keyboard */
document.addEventListener("keydown", e => {
  if (!$("#modal").classList.contains("hidden") && e.key === "Escape") return closeModal();
  if (P && !$("#lesson").classList.contains("hidden")) {
    if (e.key === "Escape") return $("#lessonClose").click();
    if (e.key === "Enter" && !$("#checkBtn").disabled && document.activeElement?.tagName !== "TEXTAREA") { e.preventDefault(); $("#checkBtn").click(); return; }
    if (/^[1-9]$/.test(e.key) && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") { const b = $("#lessonBody"); b._key && b._key(e.key); }
  }
  if (G && G.onKey) G.onKey(e);
});

/* ---------- modal ---------- */
function openModal(html) { $("#modalCard").innerHTML = html; $("#modal").classList.remove("hidden"); wireSpeak($("#modalCard")); }
function closeModal() { $("#modal").classList.add("hidden"); }
$("#modal").onclick = e => { if (e.target.id === "modal") closeModal(); };
function showTip(uid) {
  const u = C.units[uid];
  openModal(`<h2>${u.icon} ${esc(u.title)} — ${esc(u.vi)}</h2><div class="tip-box">${u.tip}</div>
    <h3>Mẫu câu</h3><ul class="ex-list">${u.sentences.map(([en, vi]) => `<li><button class="mini-speak" data-say="${esc(en)}">🔊</button><div><b>${esc(en)}</b><br><span class="muted">${esc(vi)}</span></div></li>`).join("")}</ul>
    <h3>Từ vựng</h3><ul class="ex-list">${u.words.map(([en, vi, em]) => `<li><button class="mini-speak" data-say="${esc(en)}">🔊</button>${em} <b>${esc(en)}</b> — ${esc(vi)}</li>`).join("")}</ul>
    <div style="margin-top:18px"><button class="btn primary wide" id="mClose">Đã hiểu</button></div>`);
  $("#mClose").onclick = closeModal;
}
function showNoHearts() {
  const mins = Math.ceil((HEART_REGEN_MS - (Date.now() - S.heartsAt)) / 60000);
  openModal(`<div style="text-align:center"><div style="font-size:80px">💔</div><h2>Bạn đã hết tim</h2><p class="muted">Tim hồi lại 1 mỗi 30 phút (tim tiếp theo sau ~${mins} phút).<br>Hoặc hoàn thành một phiên <b>Ôn tập</b> để nhận ngay +1 tim.</p>
    <button class="btn blue wide" id="mRev">Ôn tập để hồi tim</button><div style="height:10px"></div><button class="btn ghost wide" id="mClose">Để sau</button></div>`);
  $("#mClose").onclick = closeModal; $("#mRev").onclick = () => { closeModal(); startReview(); };
}

/* ---------- actions ---------- */
function startLesson(idx) {
  const l = LESSONS[idx];
  startSession({ mode: "lesson", lessonKey: l.key, exercises: buildLesson(l) });
}
function startReview() {
  let ids = dueIds().slice(0, 12);
  if (ids.length < 6) ids = [...new Set([...ids, ...Object.entries(S.srs).sort((a, b) => a[1].box - b[1].box || b[1].wrong - a[1].wrong).map(([id]) => id)])].slice(0, 10);
  if (!ids.length) return toast("Bạn chưa học từ nào. Hãy bắt đầu bài học đầu tiên!");
  startSession({ mode: "review", exercises: buildReview(shuffle(ids)) });
}
function startSkipTest(st) {
  const uids = C.stages.slice(0, st).flatMap(s => s.units);
  openModal(`<div style="text-align:center"><div style="font-size:70px">⏩</div><h2>Kiểm tra nhảy cóc</h2><p class="muted">15 câu từ ${uids.length} chủ đề trước. Đúng ít nhất 12 câu để mở <b>${esc(C.stages[st].title)}</b>. Không mất tim.</p>
    <button class="btn primary wide" id="mGo">Bắt đầu</button><div style="height:10px"></div><button class="btn ghost wide" id="mClose">Hủy</button></div>`);
  $("#mClose").onclick = closeModal;
  $("#mGo").onclick = () => { closeModal(); startSession({ mode: "test", passNeeded: 12, exercises: mixedExercises(uids, 15),
    onPass: () => { S.skipStage = Math.max(S.skipStage, st); uids.forEach(u => [...unitWords(u), ...unitSents(u)].forEach(it => { if (!S.srs[it.id]) S.srs[it.id] = { box: 2, due: Date.now() + 2 * DAY, seen: 1, wrong: 0 }; })); } }); };
}

/* ---------- views ---------- */
let VIEW = "learn";
$$(".nav-btn").forEach(b => b.onclick = () => { VIEW = b.dataset.view; $$(".nav-btn").forEach(x => x.classList.toggle("active", x === b)); renderAll(); });

function renderTop() {
  regenHearts();
  const tx = S.xpByDay[dayKey()] || 0;
  const mins = S.hearts < MAX_HEARTS ? Math.ceil((HEART_REGEN_MS - (Date.now() - S.heartsAt)) / 60000) : 0;
  $("#topbar").innerHTML = `<div class="stat goal" title="XP hôm nay / mục tiêu">🎯 ${tx}/${S.dailyGoal}</div><div class="stat fire" title="Chuỗi ngày học">🔥 ${S.streak}</div><div class="stat gem" title="Tổng XP">⚡ ${S.xp}</div><div class="stat heart" title="${mins ? `Tim tiếp theo sau ${mins} phút` : "Tim đầy"}">❤️ ${S.hearts}</div>`;
}
function renderRight() {
  const rb = $("#rightbar");
  if (!["learn", "review", "games"].includes(VIEW)) { rb.innerHTML = ""; return; }
  const tx = S.xpByDay[dayKey()] || 0, d = today(), due = dueIds().length, nl = nextLesson();
  const tasks = [
    [due === 0 || d.reviews > 0, `Ôn tập ${due ? due + " mục đến hạn" : "(không có mục đến hạn)"}`],
    [d.lessons >= 1, "Học ít nhất 1 bài mới"],
    [d.games >= 1, "Chơi 1 trò chơi từ vựng"],
    [tx >= S.dailyGoal, `Đạt ${S.dailyGoal} XP`]
  ];
  rb.innerHTML = `<div class="card"><h3>🎯 Mục tiêu hôm nay</h3><div class="goal-bar"><div style="width:${Math.min(100, tx / S.dailyGoal * 100)}%"></div></div><div class="muted">${tx} / ${S.dailyGoal} XP</div></div>
    <div class="card"><h3>📋 Kế hoạch hôm nay</h3>${tasks.map(([ok, t]) => `<div class="task ${ok ? "ok" : ""}"><span class="chk">${ok ? "✓" : ""}</span><span class="t">${t}</span></div>`).join("")}
    <p class="muted" style="font-size:13px;margin:10px 0 0">Thứ tự hiệu quả nhất: ôn trước → học mới → chơi để củng cố.</p></div>
    <div class="card"><h3>🔥 Chuỗi ${S.streak} ngày</h3><div class="muted">Kỷ lục: ${S.bestStreak} ngày. Học mỗi ngày dù chỉ 5 phút để giữ chuỗi!</div></div>
    ${nl ? `<button class="btn primary wide" id="rbGo">${due >= 8 ? "Ôn tập ngay" : "Học bài tiếp theo"}</button>` : ""}`;
  const g = $("#rbGo"); if (g) g.onclick = () => due >= 8 ? startReview() : startLesson(lessonIndex(nl.key));
}
function renderLearn(v) {
  const nl = nextLesson();
  let html = `<h1 class="page">Lộ trình tiếng Anh</h1><p class="sub">3 chặng · 12 chủ đề · 48 bài. Mỗi chủ đề ≈ 1 tuần.</p>`;
  C.stages.forEach((st, si) => {
    const firstIdx = LESSONS.findIndex(l => stageOfUnit(l.uid) === si);
    const locked = !isUnlocked(firstIdx);
    html += `<div class="stage"><div class="stage-head"><div><h2>${esc(st.title)}</h2><p>${esc(st.desc)}</p></div>${locked && si > 0 ? `<button class="btn blue" data-skip="${si}">⏩ Nhảy cóc</button>` : ""}</div>`;
    st.units.forEach(uid => {
      const u = C.units[uid], doneN = LESSON_KINDS.filter((_, i) => S.done[`${uid}-${i}`] !== undefined).length;
      html += `<div class="unit"><div class="unit-banner" style="background:${u.color}"><div><h3>${u.icon} ${esc(u.title)}</h3><div class="uvi">${esc(u.vi)} · ${doneN}/4 bài</div></div><button data-tip="${uid}">📘 Ngữ pháp</button></div><div class="nodes">`;
      LESSON_KINDS.forEach((k, i) => {
        const idx = lessonIndex(`${uid}-${i}`), done = S.done[`${uid}-${i}`] !== undefined, un = isUnlocked(idx), cur = nl && nl.key === `${uid}-${i}`;
        const off = [0, 50, -50, 0][i];
        html += `<div class="node-wrap" style="transform:translateX(${off}px)">${cur ? `<div class="start-tip">BẮT ĐẦU</div>` : ""}<button class="node ${done ? "done" : ""} ${cur ? "current" : ""}" style="background:${u.color}" data-lesson="${idx}" ${un ? "" : "disabled"} title="${k.name}">${un ? k.icon : "🔒"}</button><div class="node-label">${k.name}${done ? ` · ${S.done[`${uid}-${i}`]}%` : ""}</div></div>`;
      });
      html += `</div></div>`;
    });
    html += `</div>`;
  });
  v.innerHTML = html;
  $$("[data-lesson]", v).forEach(b => b.onclick = () => startLesson(+b.dataset.lesson));
  $$("[data-tip]", v).forEach(b => b.onclick = () => showTip(b.dataset.tip));
  $$("[data-skip]", v).forEach(b => b.onclick = () => startSkipTest(+b.dataset.skip));
  const cur = $(".node.current", v); if (cur) setTimeout(() => cur.scrollIntoView({ block: "center", behavior: "smooth" }), 50);
}
function renderReview(v) {
  const due = dueIds().length, total = learnedIds().length;
  const boxes = [1, 2, 3, 4, 5].map(b => Object.values(S.srs).filter(r => r.box === b).length);
  v.innerHTML = `<h1 class="page">Ôn tập thông minh</h1><p class="sub">Hệ thống lặp lại ngắt quãng (Leitner): từ bạn hay sai sẽ xuất hiện thường xuyên hơn, từ đã thuộc sẽ giãn dần 1 → 2 → 4 → 8 → 16 ngày.</p>
    <div class="stats-grid"><div class="stat-box"><span style="font-size:30px">⏰</span><div><div class="sv">${due}</div><div class="sl">Đến hạn ôn</div></div></div>
    <div class="stat-box"><span style="font-size:30px">📚</span><div><div class="sv">${total}</div><div class="sl">Đã học</div></div></div>
    <div class="stat-box"><span style="font-size:30px">💪</span><div><div class="sv">${boxes[3] + boxes[4]}</div><div class="sl">Đã nhớ chắc</div></div></div>
    <div class="stat-box"><span style="font-size:30px">❤️</span><div><div class="sv">+1</div><div class="sl">Tim mỗi phiên</div></div></div></div>
    <div class="card" style="margin-bottom:20px"><h3>Độ nhớ theo hộp</h3><div class="chart">${boxes.map((n, i) => `<div class="bar"><span>${n}</span><div style="height:${total ? n / total * 100 : 0}%;background:${["#ff4b4b", "#ff9600", "#ffc800", "#58cc02", "#1cb0f6"][i]}"></div>Hộp ${i + 1}</div>`).join("")}</div></div>
    <button class="btn primary" id="goRev" ${total ? "" : "disabled"}>${due ? `Ôn ${Math.min(12, due)} mục đến hạn` : "Luyện thêm các từ yếu"}</button>`;
  $("#goRev").onclick = startReview;
}
function renderWords(v) {
  let filter = v._f || "all";
  const ids = learnedIds().sort((a, b) => S.srs[a].box - S.srs[b].box);
  const list = ids.map(id => ({ it: itemById(id), r: S.srs[id] })).filter(({ it, r }) => filter === "all" || (filter === "w" && it.t === "w") || (filter === "s" && it.t === "s") || (filter === "weak" && r.box <= 2));
  v.innerHTML = `<h1 class="page">Sổ từ của tôi</h1><p class="sub">${ids.length} mục đã học. Bấm 🔊 để nghe, luyện nói to theo.</p>
    <div class="filters">${[["all", "Tất cả"], ["w", "Từ vựng"], ["s", "Câu"], ["weak", "Cần ôn"]].map(([k, n]) => `<button class="chip ${filter === k ? "on" : ""}" data-f="${k}">${n}</button>`).join("")}</div>
    ${list.length ? `<table class="wl"><tr><th></th><th>Tiếng Anh</th><th>Nghĩa</th><th>Độ nhớ</th><th>Ôn tiếp</th></tr>${list.map(({ it, r }) => `<tr><td><button class="mini-speak" data-say="${esc(it.en)}">🔊</button></td><td><b>${it.emoji || ""} ${esc(it.en)}</b></td><td>${esc(it.vi)}</td><td><div class="strength">${[1, 2, 3, 4, 5].map(b => `<i class="${r.box >= b ? "on" : ""}"></i>`).join("")}</div></td><td class="muted">${r.due <= Date.now() ? "Bây giờ" : Math.ceil((r.due - Date.now()) / DAY) + " ngày"}</td></tr>`).join("")}</table>` : `<p class="muted">Chưa có mục nào. Hãy học bài đầu tiên nhé!</p>`}`;
  wireSpeak(v);
  $$("[data-f]", v).forEach(b => b.onclick = () => { v._f = b.dataset.f; renderWords(v); });
}
function renderRoadmap(v) {
  let wk = 0;
  v.innerHTML = `<h1 class="page">Lộ trình 12 tuần · A1 → A2</h1><p class="sub">Thiết kế dựa trên khung CEFR, lặp lại ngắt quãng và luyện tập xen kẽ (đọc – nghe – viết – sắp câu).</p>
    <div class="card" style="margin-bottom:22px"><h3>🗓️ Một ngày học hiệu quả (15–20 phút)</h3><ol class="steps">
      <li><b>Ôn tập trước (5 phút)</b> — làm hết các mục đến hạn. Ôn đúng lúc sắp quên giúp nhớ lâu gấp nhiều lần học dồn.</li>
      <li><b>Học 1 bài mới (7–10 phút)</b> — đọc mẹo ngữ pháp 📘 trước khi vào bài "Mẫu câu".</li>
      <li><b>Chơi 1 trò chơi (3–5 phút)</b> — củng cố phản xạ: nghe – hiểu – gõ thật nhanh.</li>
      <li><b>Nói to theo máy</b> — mỗi khi nghe 🔊, lặp lại thành tiếng. Đây là bước luyện phát âm quan trọng nhất.</li></ol></div>
    <div class="card" style="margin-bottom:22px"><h3>📐 Cấu trúc mỗi chủ đề (≈ 1 tuần)</h3>
      <p>⭐ <b>Từ vựng 1</b> & 📘 <b>Từ vựng 2</b>: 10 từ, nhận diện → nghe → tự viết.<br>💬 <b>Mẫu câu</b>: sắp xếp câu, điền từ, nghe chép chính tả.<br>🏆 <b>Kiểm tra</b>: trộn toàn bộ kỹ năng của chủ đề.</p>
      <p class="muted">Gợi ý nhịp: Ngày 1–2 Từ vựng · Ngày 3–4 Mẫu câu · Ngày 5 Kiểm tra · Ngày 6–7 chỉ ôn tập + trò chơi. Đạt ≥ 80% bài Kiểm tra mới nên sang chủ đề tiếp.</p></div>
    ${C.stages.map((st, si) => `<h2 style="margin-top:26px">${esc(st.title)}</h2>${st.units.map(uid => { wk++; const u = C.units[uid]; const d = LESSON_KINDS.filter((_, i) => S.done[`${uid}-${i}`] !== undefined).length;
      return `<div class="roadmap-week"><div class="wk">Tuần ${wk}</div><div class="ic">${u.icon}</div><div style="flex:1"><b>${esc(u.title)} — ${esc(u.vi)}</b>${d === 4 ? '<span class="badge">✓ Hoàn thành</span>' : d ? `<span class="badge">${d}/4</span>` : ""}<div class="muted" style="margin-top:4px;line-height:1.6">${u.tip}</div></div></div>`; }).join("")}
      ${si < 2 ? `<div class="muted" style="padding:10px 0">🏁 Mốc chặng: hoàn thành cả 4 bài Kiểm tra với ≥ 80% trước khi sang chặng mới.</div>` : `<div class="muted" style="padding:10px 0">🎓 Hoàn thành chặng 3 ≈ trình độ A2: giao tiếp các tình huống quen thuộc, kể chuyện quá khứ và nói về kế hoạch.</div>`}`).join("")}`;
}
function renderProfile(v) {
  const days = [...Array(7)].map((_, i) => { const t = Date.now() - (6 - i) * DAY; return { k: dayKey(t), lbl: ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][new Date(t).getDay()] }; });
  const max = Math.max(S.dailyGoal, ...days.map(d => S.xpByDay[d.k] || 0));
  const done = Object.keys(S.done).length;
  v.innerHTML = `<h1 class="page">Hồ sơ</h1><p class="sub">Theo dõi tiến độ và tùy chỉnh việc học.</p>
    <div class="stats-grid"><div class="stat-box"><span style="font-size:30px">🔥</span><div><div class="sv">${S.streak}</div><div class="sl">Chuỗi ngày (kỷ lục ${S.bestStreak})</div></div></div>
    <div class="stat-box"><span style="font-size:30px">⚡</span><div><div class="sv">${S.xp}</div><div class="sl">Tổng XP</div></div></div>
    <div class="stat-box"><span style="font-size:30px">📗</span><div><div class="sv">${done}/${LESSONS.length}</div><div class="sl">Bài đã xong</div></div></div>
    <div class="stat-box"><span style="font-size:30px">📚</span><div><div class="sv">${learnedIds().length}</div><div class="sl">Từ & câu đã học</div></div></div></div>
    <div class="card" style="margin-bottom:20px"><h3>XP 7 ngày qua</h3><div class="chart">${days.map(d => { const x = S.xpByDay[d.k] || 0; return `<div class="bar"><span>${x}</span><div style="height:${x / max * 100}%;background:${x >= S.dailyGoal ? "var(--green)" : "var(--blue)"}"></div>${d.lbl}</div>`; }).join("")}</div></div>
    <div class="card"><h3>⚙️ Cài đặt</h3>
      <div class="setting"><span>Mục tiêu mỗi ngày</span><select id="sGoal">${[[10, "Nhẹ nhàng · 10 XP"], [20, "Vừa phải · 20 XP"], [30, "Nghiêm túc · 30 XP"], [50, "Cấp tốc · 50 XP"]].map(([n, l]) => `<option value="${n}" ${S.dailyGoal === n ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      <div class="setting"><span>Giọng đọc</span><select id="sVoice"><option value="">Mặc định (en-US)</option>${voices.map(x => `<option ${S.settings.voice === x.name ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select></div>
      <div class="setting"><span>Tốc độ đọc: <b id="rateV">${S.settings.rate}</b></span><input type="range" id="sRate" min="0.5" max="1.3" step="0.05" value="${S.settings.rate}"><button class="mini-speak" id="sTest">🔊 Thử</button></div>
      <div class="setting"><span>Âm thanh hiệu ứng</span><input type="checkbox" id="sSound" ${S.settings.sound ? "checked" : ""}></div>
      <div class="setting"><span>Xóa toàn bộ tiến độ</span><button class="btn red" id="sReset" style="padding:8px 14px;font-size:13px">Đặt lại</button></div>
      <p class="muted" style="font-size:13px">Mẹo: thêm giọng tiếng Anh trong Windows → Settings → Time & Language → Speech → Add voices.</p></div>
    ${D ? `<div class="card" style="margin-top:20px"><h3>🔄 Cập nhật · phiên bản ${esc(UPD.appVersion)}</h3><div id="updBox"></div></div>` : ""}`;
  $("#sGoal").onchange = e => { S.dailyGoal = +e.target.value; save(); renderTop(); };
  $("#sVoice").onchange = e => { S.settings.voice = e.target.value; save(); };
  $("#sRate").oninput = e => { S.settings.rate = +e.target.value; $("#rateV").textContent = S.settings.rate; save(); };
  $("#sTest").onclick = () => speak("Hello! Let's learn English together.");
  $("#sSound").onchange = e => { S.settings.sound = e.target.checked; save(); };
  refreshUpd();
  $("#sReset").onclick = () => { if (confirm("Xóa toàn bộ tiến độ học? Không thể hoàn tác.")) { localStorage.removeItem("engquest"); location.reload(); } };
}

/* ---------- games ---------- */
let G = null;
const GAMES = [
  { id: "match", icon: "⚡", name: "Ghép cặp tốc độ", desc: "60 giây ghép càng nhiều cặp Anh–Việt càng tốt. Ghép sai bị trừ 3 giây.", run: gameSpeedMatch },
  { id: "rain", icon: "🌧️", name: "Mưa từ vựng", desc: "Từ tiếng Việt rơi xuống — gõ từ tiếng Anh tương ứng để phá trước khi chạm đất.", run: gameRain },
  { id: "spell", icon: "🐝", name: "Ong đánh vần", desc: "Nghe từ và ghép các chữ cái cho đúng chính tả. 10 lượt, có gợi ý.", run: gameSpell },
  { id: "tf", icon: "✅", name: "Đúng hay Sai?", desc: "45 giây phản xạ: từ và nghĩa có khớp không? Phím ← Sai, → Đúng.", run: gameTF }
];
function renderGames(v) {
  v.innerHTML = `<h1 class="page">Trò chơi từ vựng</h1><p class="sub">Dùng các từ bạn đã học (${learnedWords().length} từ). Không tốn tim, nhận XP theo điểm.</p>
    <div class="games-grid">${GAMES.map(g => `<button class="game-card" data-g="${g.id}"><div class="gi">${g.icon}</div><h3>${g.name}</h3><p>${g.desc}</p><div class="best">${S.games[g.id] ? `🏅 Kỷ lục: ${S.games[g.id]}` : "Chưa chơi"}</div></button>`).join("")}</div>`;
  $$("[data-g]", v).forEach(b => b.onclick = () => GAMES.find(g => g.id === b.dataset.g).run());
}
function gameShell(name, inner) {
  const el = $("#game"); el.classList.remove("hidden");
  el.innerHTML = `<div class="game-top"><button class="icon-btn" id="gClose">✕</button><span>${name}</span><div class="grow"></div><span id="gInfo"></span><span>Điểm: <b id="gScore">0</b></span></div><div class="game-area" id="gArea">${inner}</div>`;
  $("#gClose").onclick = () => endGame(null, true);
  return $("#gArea");
}
function floatMsg(area, txt, color) { const d = document.createElement("div"); d.className = "float-msg"; d.style.color = color; d.textContent = txt; area.appendChild(d); setTimeout(() => d.remove(), 800); }
function endGame(score, quit) {
  if (!G) return;
  G.cleanup && G.cleanup(); const id = G.id; G = null;
  speechSynthesis.cancel();
  if (quit || score === null) { $("#game").classList.add("hidden"); renderAll(); return; }
  const best = S.games[id] || 0, rec = score > best;
  if (rec) S.games[id] = score;
  const xp = Math.min(15, 3 + Math.floor(score / 3));
  today().games++; addXP(xp); save(); beep("win");
  $("#gArea").innerHTML = `<div class="game-center result"><div class="trophy">${rec ? "🏅" : "🎮"}</div><h1>${rec ? "Kỷ lục mới!" : "Hết giờ!"}</h1>
    <div class="result-stats"><div class="rstat" style="border-color:var(--orange)"><div class="rt" style="background:var(--orange)">Điểm</div><div class="rv" style="color:var(--orange)">${score}</div></div>
    <div class="rstat" style="border-color:var(--gold)"><div class="rt" style="background:var(--gold)">XP</div><div class="rv" style="color:var(--gold)">⚡ ${xp}</div></div></div>
    <button class="btn primary" id="gAgain">Chơi lại</button> &nbsp; <button class="btn ghost" id="gExit">Thoát</button></div>`;
  $("#gAgain").onclick = () => GAMES.find(g => g.id === id).run();
  $("#gExit").onclick = () => { $("#game").classList.add("hidden"); renderAll(); };
}
function timer(seconds, onTick, onEnd) {
  let left = seconds * 10;
  const h = setInterval(() => { left--; onTick(left / 10); if (left <= 0) { clearInterval(h); onEnd(); } }, 100);
  return { add: s => { left = Math.max(1, left + s * 10); }, stop: () => clearInterval(h) };
}

function gameSpeedMatch() {
  const area = gameShell("⚡ Ghép cặp tốc độ", `<div class="game-center"><div class="timer-bar"><div id="tb" style="width:100%"></div></div><div id="board" style="margin-top:26px"></div></div>`);
  let score = 0, combo = 0;
  G = { id: "match" };
  const t = timer(60, s => { $("#tb").style.width = (s / 60 * 100) + "%"; $("#gInfo").textContent = `⏱ ${Math.ceil(s)}s`; }, () => endGame(score));
  G.cleanup = t.stop;
  const deal = () => {
    const words = sample(learnedWords(), 5), L = shuffle(words), R = shuffle(words);
    const board = $("#board");
    board.innerHTML = `<div class="match"><div class="col">${L.map(w => `<button class="mbtn" data-s="L" data-id="${w.id}">${esc(w.en)}</button>`).join("")}</div><div class="col">${R.map(w => `<button class="mbtn" data-s="R" data-id="${w.id}">${esc(w.vi)}</button>`).join("")}</div></div>`;
    let sl = null, sr = null, left = 5;
    $$(".mbtn", board).forEach(b => b.onclick = () => {
      if (b.dataset.s === "L") { sl && sl.classList.remove("sel"); sl = b; } else { sr && sr.classList.remove("sel"); sr = b; }
      b.classList.add("sel");
      if (sl && sr) {
        if (sl.dataset.id === sr.dataset.id) { combo++; score += 1 + (combo >= 5 ? 1 : 0); beep("ok"); [sl, sr].forEach(x => { x.classList.remove("sel"); x.classList.add("ok"); }); if (--left === 0) { t.add(3); floatMsg(area, "+3s", "var(--green)"); setTimeout(deal, 250); } }
        else { combo = 0; t.add(-3); beep("bad"); floatMsg(area, "-3s", "var(--red)"); [sl, sr].forEach(x => { x.classList.remove("sel"); x.classList.add("bad"); setTimeout(() => x.classList.remove("bad"), 400); }); }
        sl = sr = null; $("#gScore").textContent = score;
      }
    });
  };
  deal();
}
function gameRain() {
  const area = gameShell("🌧️ Mưa từ vựng", `<div class="rain-ground"></div><input class="type-input rain-input" id="rainIn" placeholder="Gõ từ tiếng Anh rồi Enter…" spellcheck="false" autocomplete="off">`);
  let score = 0, lives = 3, speed = 0.35, spawnEvery = 2600, last = 0, words = [], raf;
  const pool = learnedWords();
  G = { id: "rain" };
  const info = () => $("#gInfo").textContent = "❤️".repeat(lives);
  info();
  const inp = $("#rainIn"); inp.focus();
  const spawn = () => {
    const w = pick(pool), el = document.createElement("div");
    el.className = "rain-word"; el.textContent = `${w.emoji} ${w.vi}`;
    el.style.left = (5 + Math.random() * 75) + "%"; el.style.top = "-40px";
    area.appendChild(el); words.push({ w, el, y: -40 });
  };
  const loop = ts => {
    if (!G) return;
    if (ts - last > spawnEvery) { spawn(); last = ts; spawnEvery = Math.max(1100, spawnEvery - 40); speed = Math.min(1.3, speed + 0.008); }
    const h = area.clientHeight;
    words.forEach(o => { o.y += speed; o.el.style.top = o.y + "px"; });
    const fell = words.filter(o => o.y > h - 40);
    fell.forEach(o => { o.el.remove(); lives--; beep("bad"); floatMsg(area, o.w.en, "var(--red)"); });
    words = words.filter(o => o.y <= h - 40);
    info();
    if (lives <= 0) return endGame(score);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  inp.onkeydown = e => {
    if (e.key !== "Enter") return;
    const a = norm(inp.value); inp.value = "";
    const hit = words.find(o => norm(o.w.en) === a);
    if (hit) { score++; $("#gScore").textContent = score; beep("ok"); speak(hit.w.en); hit.el.classList.add("pop"); setTimeout(() => hit.el.remove(), 300); words = words.filter(o => o !== hit); }
    else if (a) { beep("bad"); inp.classList.add("bad"); setTimeout(() => inp.classList.remove("bad"), 300); }
  };
  G.cleanup = () => cancelAnimationFrame(raf);
}
function gameSpell() {
  const area = gameShell("🐝 Ong đánh vần", `<div class="game-center" id="sp"></div>`);
  const list = sample(learnedWords(), 10);
  let round = 0, score = 0;
  G = { id: "spell" };
  const next = () => {
    if (round >= list.length) return endGame(score);
    const w = list[round++], target = w.en.toLowerCase();
    const letters = target.replace(/ /g, "").split("");
    const extra = sample("abcdefghijklmnopqrstuvwxyz".split("").filter(c => !letters.includes(c)), 2);
    const tiles = shuffle([...letters, ...extra]);
    const typed = []; let hinted = 0, mistakes = 0;
    $("#gInfo").textContent = `Lượt ${round}/10`;
    const sp = $("#sp");
    sp.innerHTML = `<div style="font-size:70px">${w.emoji}</div><div class="muted" style="font-size:20px">${esc(w.vi)}</div>${listenRow(w.en)}
      <div class="spell-slots" id="slots"></div><div class="letters">${tiles.map((c, i) => `<button class="letter" data-i="${i}">${c}</button>`).join("")}</div>
      <div style="margin-top:24px"><button class="btn ghost" id="hintB">💡 Gợi ý (-1 điểm)</button> <button class="btn ghost" id="delB">⌫ Xóa</button></div>`;
    wireSpeak(sp); setTimeout(() => speak(w.en), 200);
    const slotsHtml = () => { let k = 0; $("#slots").innerHTML = target.split("").map(c => c === " " ? `<div class="slot space"></div>` : `<div class="slot">${typed[k] !== undefined ? tiles[typed[k++]] : (k++, "")}</div>`).join(""); };
    slotsHtml();
    const btns = $$(".letter", sp);
    const press = i => {
      if (typed.includes(i)) return;
      const need = letters[typed.length];
      if (tiles[i] !== need) { mistakes++; beep("bad"); btns[i].classList.add("bad"); btns[i].style.borderColor = "var(--red)"; setTimeout(() => btns[i].style.borderColor = "", 300); return; }
      typed.push(i); btns[i].classList.add("used"); beep("tap"); slotsHtml();
      if (typed.length === letters.length) {
        const pts = Math.max(0, 3 - mistakes - hinted); score += pts; $("#gScore").textContent = score;
        beep("ok"); floatMsg(area, pts ? `+${pts}` : "✓", "var(--green)"); speak(w.en); setTimeout(next, 900);
      }
    };
    btns.forEach((b, i) => b.onclick = () => press(i));
    $("#hintB").onclick = () => { const need = letters[typed.length]; const i = tiles.findIndex((c, k) => c === need && !typed.includes(k)); if (i >= 0) { hinted++; press(i); } };
    $("#delB").onclick = () => { const i = typed.pop(); if (i !== undefined) { btns[i].classList.remove("used"); slotsHtml(); } };
    G.onKey = e => { const c = e.key.toLowerCase(); if (/^[a-z]$/.test(c)) { const i = tiles.findIndex((t, k) => t === c && !typed.includes(k) && t === letters[typed.length]); if (i >= 0) press(i); else { mistakes++; beep("bad"); } } else if (e.key === "Backspace") $("#delB").click(); };
  };
  next();
}
function gameTF() {
  const area = gameShell("✅ Đúng hay Sai?", `<div class="game-center"><div class="timer-bar"><div id="tb" style="width:100%"></div></div><div class="tf-card" id="tfc"></div>
    <div class="tf-btns"><button class="btn red" id="tfN">← Sai</button><button class="btn primary" id="tfY">Đúng →</button></div><p class="muted" id="cmb"></p></div>`);
  const pool = learnedWords();
  let score = 0, combo = 0, cur;
  G = { id: "tf" };
  const t = timer(45, s => { $("#tb").style.width = (s / 45 * 100) + "%"; $("#gInfo").textContent = `⏱ ${Math.ceil(s)}s`; }, () => endGame(score));
  G.cleanup = t.stop;
  const deal = () => {
    const w = pick(pool), truth = Math.random() < .5, shown = truth ? w : pick(pool.filter(x => x.vi !== w.vi));
    cur = { truth };
    $("#tfc").innerHTML = `<div class="tf-en">${esc(w.en)}</div><div class="tf-eq">=</div><div class="tf-vi">${shown.emoji} ${esc(shown.vi)}</div>`;
  };
  const answer = yes => {
    if (!G) return;
    if (yes === cur.truth) { combo++; const mult = combo >= 10 ? 3 : combo >= 5 ? 2 : 1; score += mult; beep("ok"); }
    else { combo = 0; t.add(-2); beep("bad"); floatMsg(area, "-2s", "var(--red)"); }
    $("#gScore").textContent = score; $("#cmb").innerHTML = combo >= 5 ? `<span class="combo">🔥 Combo ${combo} · x${combo >= 10 ? 3 : 2} điểm</span>` : "";
    deal();
  };
  $("#tfY").onclick = () => answer(true); $("#tfN").onclick = () => answer(false);
  G.onKey = e => { if (e.key === "ArrowRight") answer(true); if (e.key === "ArrowLeft") answer(false); };
  deal();
}


/* ---------- cập nhật (chỉ có khi chạy bản cài trên Windows) ---------- */
const D = window.desktop || null;
const UPD = { state: "idle", appVersion: "", manual: false };
function updText() {
  return ({ idle: "Chưa kiểm tra lần nào trong phiên này.", checking: "⏳ Đang kiểm tra…", none: "✅ Bạn đang dùng phiên bản mới nhất.",
    available: `🎁 Có phiên bản mới <b>v${esc(UPD.version || "")}</b>.`, progress: `⬇️ Đang tải… ${UPD.percent || 0}% (${UPD.speed || 0} KB/s)`,
    downloaded: `✅ Đã tải xong v${esc(UPD.version || "")}. Bấm cài đặt để khởi động lại.`, error: `⚠️ Không kiểm tra được: ${esc(UPD.message || "")}` })[UPD.state];
}
function updButtons() {
  if (UPD.state === "available") return `<button class="btn primary" data-upd="download">Tải bản mới</button>`;
  if (UPD.state === "downloaded") return `<button class="btn primary" data-upd="install">Cài đặt & khởi động lại</button>`;
  if (UPD.state === "checking" || UPD.state === "progress") return `<button class="btn ghost" disabled>Đang xử lý…</button>`;
  return `<button class="btn blue" data-upd="check">Kiểm tra cập nhật</button>`;
}
function wireUpd(root) {
  $$("[data-upd]", root).forEach(b => b.onclick = () => {
    const a = b.dataset.upd;
    if (a === "check") { UPD.manual = true; D.checkUpdate(); }
    if (a === "download") { closeModal(); D.downloadUpdate(); UPD.state = "progress"; UPD.percent = 0; refreshUpd(); }
    if (a === "install") D.installUpdate();
    if (a === "later") closeModal();
    if (a === "releases") D.openReleases();
  });
}
function refreshUpd() {
  const box = $("#updBox"); if (box) { box.innerHTML = `<p>${updText()}</p>${updButtons()} <button class="btn ghost" data-upd="releases">Xem các phiên bản</button>`; wireUpd(box); }
  const f = $(".sidebar-foot"); if (f && UPD.appVersion) f.innerHTML = `Cáo Ken đồng hành cùng bạn 🦊<br>v${esc(UPD.appVersion)}${UPD.state === "available" || UPD.state === "downloaded" ? ' · <b style="color:var(--green)">có bản mới!</b>' : ""}`;
}
if (D) {
  D.version().then(v => { UPD.appVersion = v; refreshUpd(); });
  D.onUpdate(s => {
    Object.assign(UPD, s);
    refreshUpd();
    const busy = P || G;
    if (s.state === "available" && !busy) {
      openModal(`<div style="text-align:center"><div style="font-size:70px">🎁</div><h2>Có phiên bản mới v${esc(s.version)}</h2>${s.notes ? `<p class="muted" style="white-space:pre-line;text-align:left">${esc(s.notes)}</p>` : ""}
        <p class="muted">Tiến độ học của bạn được giữ nguyên khi cập nhật.</p><button class="btn primary wide" data-upd="download">Tải về ngay</button><div style="height:10px"></div><button class="btn ghost wide" data-upd="later">Để sau</button></div>`);
      wireUpd($("#modalCard"));
    } else if (s.state === "downloaded" && !busy) {
      openModal(`<div style="text-align:center"><div style="font-size:70px">✅</div><h2>Đã tải xong v${esc(s.version)}</h2><p class="muted">Cài ngay (app sẽ tự mở lại), hoặc để sau — bản mới sẽ tự cài khi bạn tắt app.</p>
        <button class="btn primary wide" data-upd="install">Cài đặt & khởi động lại</button><div style="height:10px"></div><button class="btn ghost wide" data-upd="later">Khi tắt app</button></div>`);
      wireUpd($("#modalCard"));
    } else if (UPD.manual && (s.state === "none" || s.state === "error")) { toast(s.state === "none" ? "Bạn đang dùng bản mới nhất 👍" : "Không kiểm tra được cập nhật"); UPD.manual = false; }
  });
}

/* ---------- boot ---------- */
function renderAll() {
  renderTop();
  const v = $("#view");
  ({ learn: renderLearn, review: renderReview, games: renderGames, words: renderWords, roadmap: renderRoadmap, profile: renderProfile })[VIEW](v);
  renderRight();
}
checkStreakBroken(); regenHearts(); renderAll();
setInterval(() => { if (!P && !G) { regenHearts(); renderTop(); } }, 60000);
window.__EQ = { S, LESSONS, startLesson, startReview, cur: () => P && P.queue[0] };
})();
