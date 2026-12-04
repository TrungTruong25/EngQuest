/* Bộ tự chấm bài viết tiếng Anh (offline), tập trung vào lỗi thì/động từ mà người Việt hay mắc.
   checkEnglish(text, tenseId) → { issues: [{s, e, rep, msg, kind}], corrected, target: {ok, msg} } */
(() => {
"use strict";
const T = window.TENSES || { irregular: [] };
const IRR = {}, V2 = {}, V3 = {};
T.irregular.forEach(([a, b, c]) => { IRR[a] = { v2: b.split("/"), v3: c.split("/") }; b.split("/").forEach(x => V2[x] = a); c.split("/").forEach(x => V3[x] = a); });
// Động từ "rõ ràng" (ít khi là tính từ/danh từ sau be) dùng cho các luật be + V
const REG = ["work", "study", "play", "watch", "live", "want", "need", "visit", "cook", "finish", "start", "stop", "help", "call", "talk", "walk", "listen", "travel", "use", "wait", "learn", "hate", "try", "check", "fix", "install", "repair", "move", "arrive", "stay", "practise", "practice", "prefer", "enjoy", "smoke", "plan", "ask", "explain", "decide", "wash", "brush", "agree", "believe", "carry", "climb", "collect", "cry", "dance", "die", "drop", "enter", "fail", "fill", "follow", "hope", "hurry", "improve", "invite", "join", "jump", "kill", "laugh", "look", "love", "marry", "miss", "need", "offer", "order", "paint", "pass", "pick", "prepare", "pull", "push", "reach", "remember", "rent", "reply", "return", "save", "share", "shout", "smile", "solve", "stay", "study", "suggest", "turn", "type", "visit", "wish", "worry", "apply", "graduate", "chat", "text", "email", "exercise", "jog", "relax", "drink", "eat", "go", "come", "get", "make", "take", "see", "know", "think", "write", "speak", "buy", "sell", "sleep", "drive", "ride", "swim", "sing", "teach", "understand", "begin", "wake", "leave", "meet", "send", "spend", "find", "lose", "win", "bring", "build", "choose", "feel", "forget", "give", "grow", "hear", "keep", "lend", "pay", "sit", "stand", "tell", "wear", "fly", "draw", "break", "catch", "hold"];
const VERBS = new Set([...REG, ...Object.keys(IRR)].filter(v => !["be", "have", "do", "cut", "put", "set", "cost", "read", "run", "come", "become", "hit", "let", "like"].includes(v) || ["come", "run"].includes(v)));
// tập động từ đầy đủ (dùng để nhận dạng dạng chia); VERBS chỉ dùng cho luật "be + V" vì phải tránh tính từ/danh từ
const ALLV = new Set([...VERBS, "like", "cut", "put", "set", "cost", "read", "become", "hit", "let", "own", "belong", "mean", "seem"]);
const NOUN1 = new Set(["mother", "father", "brother", "sister", "friend", "boss", "teacher", "son", "daughter", "wife", "husband", "manager", "company", "machine", "engineer", "dog", "cat", "baby", "uncle", "aunt", "grandmother", "grandfather", "neighbor", "neighbour", "mom", "dad", "boyfriend", "girlfriend", "colleague", "student", "doctor", "shop", "train", "bus", "class", "team", "child"]);
const BE_BASE_OK = new Set(["like", "home", "free", "open", "close", "clean", "dry", "used", "able", "about", "back", "out", "off", "up", "in", "on", "at", "here", "there", "well", "fine", "late", "early", "sure", "not", "so", "very", "too", "really", "also", "still", "just", "always", "usually", "often", "never", "sometimes", "going", "being"]);
const FREQ = new Set(["usually", "always", "often", "never", "sometimes", "rarely", "seldom", "normally", "generally", "also", "really", "just", "still", "already", "ever"]);
const BE = { am: "I", is: "3", are: "pl", was: "past", were: "past" };
const MODAL = new Set(["will", "would", "can", "could", "should", "must", "may", "might", "shall", "won't", "can't", "couldn't", "shouldn't", "wouldn't", "mustn't"]);
const DOAUX = new Set(["do", "does", "did", "don't", "doesn't", "didn't"]);
const STATIVE = { knowing: "know", wanting: "want", liking: "like", needing: "need", believing: "believe", understanding: "understand", owning: "own", belonging: "belong", preferring: "prefer", remembering: "remember", meaning: "mean" };
const THIRD = new Set(["he", "she", "it"]);
const PAST_MARK = /\b(yesterday|ago|last (night|week|month|year|monday|tuesday|wednesday|thursday|friday|saturday|sunday|summer|weekend)|in (19|20)\d\d|when i was)\b/i;
const third = v => v === "have" ? "has" : v === "do" ? "does" : v === "go" ? "goes" : /(s|sh|ch|x|z|o)$/.test(v) ? v + "es" : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + "ies" : v + "s";
const DOUBLE = new Set(["stop", "plan", "drop", "shop", "chat", "jog", "run", "swim", "sit", "get", "begin", "prefer", "travel"]);
const ing = v => /ie$/.test(v) ? v.slice(0, -2) + "ying" : /[^e]e$/.test(v) && !/(ee|ye|oe)$/.test(v) ? v.slice(0, -1) + "ing" : DOUBLE.has(v) ? v + v.slice(-1) + "ing" : v + "ing";
const ed = v => IRR[v] ? IRR[v].v2[0] : /e$/.test(v) ? v + "d" : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + "ied" : DOUBLE.has(v) ? v + v.slice(-1) + "ed" : v + "ed";
const v3of = v => IRR[v] ? IRR[v].v3[0] : ed(v);
// đưa một dạng chia về nguyên mẫu (nếu nhận ra)
function baseOf(w) {
  if (ALLV.has(w)) return w;
  if (V2[w]) return V2[w];
  if (V3[w] && !VERBS.has(w)) return V3[w];
  if (w === "has") return "have"; if (w === "does") return "do";
  for (const v of ALLV) { if (third(v) === w || ed(v) === w || ing(v) === w) return v; }
  return null;
}
const isPastForm = w => !!V2[w] && !ALLV.has(w) || [...ALLV].some(v => ed(v) === w && ed(v) !== v);
const isThirdForm = w => [...ALLV].some(v => third(v) === w && v !== w);
const ING = new Set([...ALLV].map(ing));
const PROPER = new Set(["english", "vietnamese", "korean", "japanese", "chinese", "french", "german", "thai", "vietnam", "korea", "japan", "china", "france", "germany", "thailand", "america", "england", "hanoi", "saigon", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "january", "february", "march", "april", "june", "july", "august", "september", "october", "november", "december"]);
const PRON = { i: "I", you: "you", we: "we", they: "they", he: "he", she: "she", it: "it" };

function checkEnglish(text, tenseId) {
  const issues = [];
  const add = (s, e, rep, msg, kind = "grammar") => { if (!issues.some(x => s < x.e && e > x.s)) issues.push({ s, e, rep, msg, kind }); };
  // tách câu
  // che dấu chấm trong viết tắt (p.m., Mr., e.g.) để không tách câu sai — giữ nguyên độ dài chuỗi
  const masked = text.replace(/\b(a\.m|p\.m|e\.g|i\.e|mr|mrs|ms|dr|etc|vs)\./gi, x => x.replace(/\./g, "\u2024"));
  const sents = []; const re = /[^.!?]+[.!?]*/g; let m;
  while ((m = re.exec(masked))) { if (m[0].trim()) sents.push({ t: m[0], o: m.index }); }
  sents.forEach(({ t, o }) => {
    const toks = []; const wr = /[A-Za-z']+/g; let w;
    while ((w = wr.exec(t))) toks.push({ w: w[0], lw: w[0].toLowerCase().replace(/’/g, "'"), s: o + w.index, e: o + w.index + w[0].length });
    if (!toks.length) return;
    const L = i => toks[i] ? toks[i].lw : "";
    const sfEarly = /\b(since|for)\s+(\d{4}|\d+\s+(years?|months?|weeks?|days?)|(a|two|three|many|several|few)\s+(years?|months?|weeks?|days?)|(i|we|he|she|they) (was|were))/i.test(t);
    // tên riêng hay viết thường: ngôn ngữ, quốc gia, thứ, tháng
    toks.forEach(k => { if (PROPER.has(k.lw) && /^[a-z]/.test(k.w)) add(k.s, k.s + 1, k.w[0].toUpperCase(), `Tên ngôn ngữ/quốc gia/thứ/tháng luôn viết hoa: “${k.w[0].toUpperCase() + k.w.slice(1)}”.`, "style"); });
    // 1. viết hoa đầu câu, chữ "I"
    const first = toks[0];
    if (/^[a-z]/.test(first.w) && first.lw !== "i") add(first.s, first.s + 1, first.w[0].toUpperCase(), "Viết hoa chữ cái đầu câu.", "style");
    toks.forEach(k => { if (k.w === "i" || /^i'(m|ve|ll|d)$/.test(k.w)) add(k.s, k.s + 1, "I", "Đại từ “I” luôn viết hoa.", "style"); });
    for (let i = 0; i < toks.length; i++) {
      const a = L(i), b = L(i + 1), c = L(i + 2), subj = L(i - 1);
      // 2. be + (trạng từ) + động từ nguyên mẫu: "I am usually drink"
      if (BE[a] && !(L(i + 1) === "going" && L(i + 2) === "to")) {
        let j = i + 1; const advs = []; while (FREQ.has(L(j)) || L(j) === "not") { advs.push(L(j)); j++; }
        const v = L(j);
        if (v && VERBS.has(v) && !BE_BASE_OK.has(v) && !(L(j - 1) === "to")) {
          const habit = advs.some(x => FREQ.has(x) && x !== "just" && x !== "still");
          const neg = advs.includes("not");
          const s3 = THIRD.has(subj) || a === "is";
          let rep, why;
          if (habit && !neg && a !== "was" && a !== "were") {
            rep = advs.join(" ") + " " + (s3 ? third(v) : v); why = `Không dùng “${a}” trước động từ thường. Thói quen (${advs.join(", ")}) → hiện tại đơn: “${rep.trim()}”.`;
          } else if (sfEarly && ["am", "is", "are"].includes(a)) {
            const hv = THIRD.has(subj) || a === "is" ? "has" : "have";
            rep = `${hv} been ${ing(v)}`; why = `Việc kéo dài từ quá khứ tới nay (since/for) → hiện tại hoàn thành tiếp diễn: “${rep}”.`;
          } else if (a === "was" || a === "were") {
            rep = [a, ...advs, ing(v)].join(" "); why = `Sau “${a}” cần V-ing (quá khứ tiếp diễn) — hoặc bỏ “${a}” và dùng quá khứ đơn “${ed(v)}”.`;
          } else {
            rep = [a, ...advs, ing(v)].join(" "); why = `Sau “${a}” không dùng động từ nguyên mẫu. Nếu đang diễn ra → “${rep}”; nếu là thói quen → bỏ “${a}”: “${s3 ? third(v) : v}”.`;
          }
          add(toks[i].s, toks[j].e, rep.trim(), why); i = j; continue;
        }
        // 3. động từ trạng thái ở tiếp diễn
        if (STATIVE[v]) { const base = STATIVE[v]; const rep = (THIRD.has(subj) || a === "is") ? third(base) : a === "was" || a === "were" ? ed(base) : base;
          add(toks[i].s, toks[j].e, [...advs.filter(x => x !== "not"), rep].join(" ").trim(), `“${base}” là động từ chỉ trạng thái, thường không dùng ở dạng tiếp diễn → “${rep}”.`); i = j; continue; }
      }
      // 4. chủ ngữ + V-ing thiếu be: "I going", "She cooking"
      if (PRON[a] && ING.has(b) && !BE[subj] && !["like", "love", "enjoy", "hate", "keep", "finish", "stop", "start", "mind", "avoid"].includes(subj)) {
        const be = a === "i" ? "am" : THIRD.has(a) ? "is" : "are";
        add(toks[i].s, toks[i + 1].e, `${a === "i" ? "I" : toks[i].w} ${be} ${toks[i + 1].w}`, `Thiếu “${be}”: thì tiếp diễn / “going to” luôn cần am/is/are + V-ing.`); i++; continue;
      }
      // 5. he/she/it + động từ nguyên mẫu (thiếu -s)
      if ((THIRD.has(a) || (NOUN1.has(a) && /^(my|his|her|our|their|the|this|that|your)$/.test(subj))) && !DOAUX.has(subj) && !MODAL.has(subj) && !BE[subj]) {
        let j = i + 1; while (FREQ.has(L(j))) j++;
        const v = L(j);
        if (v && ALLV.has(v) && v !== third(v) && !MODAL.has(L(j - 1)) && !(BE[L(j)]) && !PAST_MARK.test(t) && !(NOUN1.has(a) && !/\b(every|usually|always|often|never|sometimes)\b/i.test(t) && VERBS.has(v) === false)) {
          add(toks[j].s, toks[j].e, third(v), `Chủ ngữ “${a}” (ngôi 3 số ít) ở hiện tại đơn → thêm -s/-es: “${third(v)}”.`); i = j; continue;
        }
        if (v === "don't" || (v === "do" && L(j + 1) === "not")) { const e = v === "do" ? toks[j + 1].e : toks[j].e; add(toks[j].s, e, v === "do" ? "does not" : "doesn't", `Với “${a}” dùng “doesn't/does not”.`); i = j; continue; }
        if (v === "have" && !MODAL.has(L(j - 1))) { add(toks[j].s, toks[j].e, "has", `Với “${a}” dùng “has”.`); i = j; continue; }
      }
      if (["i", "you", "we", "they"].includes(a)) {
        let j = i + 1; while (FREQ.has(L(j))) j++;
        if (L(j) === "doesn't" || L(j) === "does" && L(j + 1) === "not") { add(toks[j].s, L(j) === "does" ? toks[j + 1].e : toks[j].e, L(j) === "does" ? "do not" : "don't", `Với “${a}” dùng “don't/do not”.`); i = j; continue; }
        if (L(j) === "has" && !MODAL.has(L(j - 1))) { add(toks[j].s, toks[j].e, "have", `Với “${a}” dùng “have”.`); i = j; continue; }
        if (a === "i" && L(j) === "is") { add(toks[j].s, toks[j].e, "am", "Với “I” dùng “am”."); i = j; continue; }
        if (a !== "i" && L(j) === "is" && ["you", "we", "they"].includes(a)) { add(toks[j].s, toks[j].e, "are", `Với “${a}” dùng “are”.`); i = j; continue; }
        if (["you", "we", "they"].includes(a) && L(j) === "was") { add(toks[j].s, toks[j].e, "were", `Với “${a}” dùng “were”.`); i = j; continue; }
      }
      // 6. trợ động từ/modal + dạng chia (did went, will goes, can swims, doesn't likes)
      if ((MODAL.has(a) || DOAUX.has(a)) ) {
        let j = i + 1; if (L(j) === "not") j++; if (PRON[L(j)] && (DOAUX.has(a) || MODAL.has(a)) && /^(do|does|did|will|can|could|would|should)$/.test(a)) j++; // câu hỏi: Did you went?
        while (FREQ.has(L(j))) j++;
        const v = L(j);
        if (MODAL.has(a) && (v === "has" || v === "had")) { add(toks[j].s, toks[j].e, "have", `Sau “${a}” dùng “have” (không chia).`); i = j; continue; }
        if (MODAL.has(a) && ING.has(v)) { add(toks[j].s, toks[j].e, "be " + toks[j].w, `Sau “${a}” + V-ing cần “be”: “${a} be ${v}” (tương lai tiếp diễn).`); i = j; continue; }
        if (v === "to" && MODAL.has(a)) { add(toks[j].s, toks[j].e + 1, "", `Sau “${a}” không có “to”: ${a} + động từ nguyên mẫu.`); i = j; continue; }
        if (v && !ALLV.has(v) && v !== "be" && v !== "have" && v !== "been") {
          const b0 = baseOf(v);
          if (b0 && (isPastForm(v) || isThirdForm(v) || /ed$/.test(v) && v !== b0)) { add(toks[j].s, toks[j].e, b0, `Sau “${a}” dùng động từ nguyên mẫu: “${b0}”.`); i = j; continue; }
        }
      }
      // 6b. been/be + động từ nguyên mẫu → V-ing ; been + động từ trạng thái
      if ((a === "been" || (a === "be" && (MODAL.has(subj) || subj === "will"))) && ALLV.has(b) && !BE_BASE_OK.has(b)) {
        add(toks[i + 1].s, toks[i + 1].e, ing(b), `Sau “${a}” (thì tiếp diễn) cần V-ing: “${ing(b)}”.`); i++; continue;
      }
      if (a === "been" && STATIVE[b]) { add(toks[i - 1].s, toks[i + 1].e, `${subj} ${v3of(STATIVE[b])}`, `“${STATIVE[b]}” là động từ trạng thái → dùng hoàn thành đơn: “${subj} ${v3of(STATIVE[b])}”.`); i++; continue; }
      if (a === "going" && b === "to" && c && !ALLV.has(c)) { const b0 = baseOf(c); if (b0 && b0 !== c) { add(toks[i + 2].s, toks[i + 2].e, b0, `Sau “going to” dùng động từ nguyên mẫu: “${b0}”.`); i += 2; continue; } }
      // 7. have/has/had + dạng sai (have went, has go)
      if (["have", "has", "had", "haven't", "hasn't", "hadn't"].includes(a) && !(DOAUX.has(subj))) {
        let j = i + 1; while (FREQ.has(L(j)) || L(j) === "not") j++;
        const v = L(j);
        if (v && v !== "been" && v !== "to" && !["a", "an", "the", "some", "any", "no", "many", "much", "my", "your", "his", "her", "our", "their", "lunch", "dinner", "breakfast", "fun", "time", "two", "three"].includes(v)) {
          const b0 = baseOf(v);
          if (b0 && v !== v3of(b0) && !(IRR[b0] && IRR[b0].v3.includes(v)) && (VERBS.has(v) || isPastForm(v))) {
            add(toks[j].s, toks[j].e, v3of(b0), `Sau “${a}” (thì hoàn thành) dùng quá khứ phân từ V3: “${v3of(b0)}”.`); i = j; continue;
          }
        }
      }
      // 8. "will" + V-s / V-ed đã xử lý ở luật 6
    }
    // 9. dấu hiệu quá khứ nhưng động từ ở hiện tại
    if (PAST_MARK.test(t) && !toks.some(k => isPastForm(k.lw) || ["was", "were", "did", "didn't", "had"].includes(k.lw))) {
      for (let i = 0; i < toks.length; i++) {
        const v = toks[i].lw, prev = L(i - 1);
        if ((VERBS.has(v) || isThirdForm(v)) && (PRON[prev] || FREQ.has(prev)) && !MODAL.has(prev) && !DOAUX.has(prev) && prev !== "to") {
          const b0 = baseOf(v) || v; add(toks[i].s, toks[i].e, ed(b0), `Câu có mốc quá khứ (${(t.match(PAST_MARK) || [""])[0]}) → dùng quá khứ đơn: “${ed(b0)}”.`); break;
        }
        if (BE[v] && (v === "am" || v === "is" || v === "are") && PRON[prev]) { const r = v === "are" ? "were" : "was"; add(toks[i].s, toks[i].e, r, `Câu có mốc quá khứ → “${r}”.`); break; }
      }
    }
    // 10. since/for + hiện tại đơn → hiện tại hoàn thành
    const sf = t.match(/\b(since|for)\s+(\d{4}|\d+\s+(years?|months?|weeks?|days?|hours?|minutes?)|(a|two|three|four|five|ten|many|several|few)\s+(years?|months?|weeks?|days?|hours?|minutes?|while|long time)|(i|we|he|she|they|you) (was|were)|childhood|yesterday|last \w+)/i);
    const mainPart = sf ? t.slice(0, sf.index) : "";
    if (sf && !/\b(have|has|had|haven't|hasn't|'ve)\b|'ve\b/i.test(mainPart) && !/\b(will|going to|was|were|did|ago)\b/i.test(mainPart) && !toks.some(k => isPastForm(k.lw) && k.s - o < sf.index)) {
      for (let i = 0; i < toks.length; i++) {
        const v = toks[i].lw, prev = L(i - 1);
        if (toks[i].s - o >= t.toLowerCase().indexOf(sf[1].toLowerCase())) break;
        if ((VERBS.has(v) || isThirdForm(v)) && PRON[prev] && !MODAL.has(prev)) {
          const b0 = baseOf(v) || v, hv = THIRD.has(prev) ? "has" : "have";
  
          add(toks[i].s, toks[i].e, `${hv} ${v3of(b0)}`, `“${sf[1]} …” diễn tả việc kéo dài tới bây giờ → hiện tại hoàn thành: “${hv} ${v3of(b0)}” (hoặc “${hv} been ${ing(b0)}”).`); break;
        }
        if (BE[v] && ["am", "is", "are"].includes(v) && PRON[prev]) { const hv = THIRD.has(prev) ? "has" : "have"; add(toks[i].s, toks[i].e, `${hv} been`, `“${sf[1]} …” kéo dài tới nay → “${hv} been”.`); break; }
      }
    }
    // 10b. hiện tại hoàn thành + mốc quá khứ xác định → quá khứ đơn
    const pm = t.match(PAST_MARK);
    if (pm && !/\b(since|for)\b/i.test(t)) {
      for (let i = 0; i < toks.length - 1; i++) if (["have", "has"].includes(L(i)) && i > 0) {
        let j = i + 1; while (FREQ.has(L(j))) j++;
        const b0 = baseOf(L(j));
        if (b0 && L(j) !== b0 && (V3[L(j)] || /ed$/.test(L(j)))) { add(toks[i].s, toks[j].e, ed(b0), `Có mốc thời gian xác định (“${pm[0]}”) → dùng quá khứ đơn “${ed(b0)}”, không dùng hiện tại hoàn thành.`); break; }
      }
    }
    // 10c. mệnh đề thời gian/điều kiện không dùng will: by the time / when / if … will → hiện tại đơn
    const tc = t.match(/\b(by the time|when|before|after|until|as soon as|if)\s+(i|you|we|they|he|she|it|the \w+|my \w+)\s+will\s+([a-z]+)/i);
    if (tc) { const sub = tc[2].toLowerCase(), v = tc[3].toLowerCase(), s3 = THIRD.has(sub) || /^(the|my) /.test(sub) && !/s$/.test(sub), rep = s3 ? third(v) : v;
      const st = o + tc.index + tc[0].length - (tc[3].length + " will ".length) + 1; add(st, o + tc.index + tc[0].length, rep, `Sau “${tc[1]}” dùng hiện tại đơn để nói về tương lai, không dùng “will”: “${tc[2]} ${rep}”.`); }
    // 10d. When/By the time + quá khứ … has/have + V3 → had + V3
    const wp = t.match(/^\s*(when|by the time|after|before)\b[^,]*\b([a-z]+ed|went|got|came|arrived|saw|found|left|woke)\b[^,]*,\s*([^.]*?)\b(has|have)\s+(already\s+|just\s+)?([a-z]+)/i);
    if (wp) { const st = o + wp.index + wp[0].length - wp[6].length - (wp[5] || "").length - wp[4].length - 1; add(st, st + wp[4].length, "had", `Mốc trong câu là quá khứ (${wp[2]}) → việc xảy ra trước đó dùng quá khứ hoàn thành: “had ${wp[6]}”.`); }
    // 10e. was/were + V-ing … when + S + was/were + V-ing → việc chen vào dùng quá khứ đơn
    const wc = t.match(/\b(was|were)\s+[a-z]+ing\b.*\bwhen\s+(\w+)\s+(was|were)\s+([a-z]+ing)\b/i);
    if (wc) { const b0 = baseOf(wc[4].toLowerCase()); if (b0) { const st = o + wc.index + wc[0].length - wc[4].length - wc[3].length - 1; add(st, o + wc.index + wc[0].length, ed(b0), `Việc ngắn chen vào sau “when” → quá khứ đơn “${ed(b0)}”; việc nền dài mới dùng tiếp diễn.`); } }
    // 10f. by + mốc tương lai + will + V → gợi ý tương lai hoàn thành
    const bf = t.match(/\bby\s+(next|the end of|20\d\d|tomorrow|then|the time)\b[^.]*?\b(will)\s+(?!have\b|be\b)([a-z]+)/i);
    if (bf && !tc) { const v = bf[3].toLowerCase(), b0 = baseOf(v); if (b0) { const st = o + bf.index + bf[0].length - bf[3].length; add(st, st + bf[3].length, "have " + v3of(b0), `“by + mốc tương lai” → nhấn mạnh việc sẽ xong trước mốc: “will have ${v3of(b0)}”.`, "suggest"); } }
    // 11. thiếu dấu kết câu
    if (!/[.!?\u2024]\s*$/.test(t)) { const end = o + t.replace(/\s+$/, "").length; add(end, end, ".", "Thiếu dấu chấm (hoặc ? !) cuối câu.", "style"); }
  });
  issues.sort((a, b) => a.s - b.s);
  let corrected = text;
  [...issues].sort((a, b) => b.s - a.s).forEach(x => { corrected = corrected.slice(0, x.s) + x.rep + corrected.slice(x.e); });
  corrected = corrected.replace(/\s{2,}/g, " ").replace(/\s+([.,!?])/g, "$1");
  return { issues, corrected, target: tenseId ? detectTense(corrected, tenseId) : null };
}
// Có dùng thì mục tiêu không?
const TPAT = {
  ps: /\b(am|is|are|has|have|do|does|don't|doesn't)\b|\b(i|you|we|they)\s+(usually |always |often |never |sometimes )?(?!was\b|were\b|will\b|had\b|did\b)[a-z]+\b|\b(he|she|it)\s+(usually |always |often |never |sometimes )?[a-z]+s\b/i,
  pc: /\b(am|is|are|'m|'re|'s)\s+(not\s+)?[a-z]+ing\b/i,
  pas: /\b([a-z]+ed|did|was|were|went|saw|ate|bought|took|made|got|came|had|met|wrote|left|found|gave|told|thought|drank|drove|spoke|slept|ran)\b/i,
  pac: /\b(was|were)\s+(not\s+)?[a-z]+ing\b/i,
  pp: /\b(have|has|'ve|'s)\s+(not\s+|never\s+|just\s+|already\s+|ever\s+)?[a-z]+(ed|en|wn|ne|ght|t|d|un|ung|ank|ade|ard|old|eft|ost|et|ound|ept|ent|ot)\b/i,
  ppc: /\b(have|has|'ve)\s+(not\s+)?been\s+[a-z]+ing\b/i,
  pap: /\bhad\s+(not\s+|never\s+|already\s+|just\s+)?(?!been\b)[a-z]+(ed|en|wn|ne|ght|t|d|un|ung|ank|ade|ard|old|eft|ost|et|ound|ept|ent|ot)\b/i,
  papc: /\bhad\s+(not\s+)?been\s+[a-z]+ing\b/i,
  fs: /\b(will|'ll|won't)\s+(not\s+)?(?!be\s+\w+ing|have\s+\w+(ed|en))[a-z]+\b/i,
  gt: /\b(am|is|are|'m|'re|'s)\s+(not\s+)?going to\s+[a-z]+\b/i,
  fc: /\b(will|'ll)\s+(not\s+)?be\s+[a-z]+ing\b/i,
  fp: /\b(will|'ll)\s+(not\s+)?have\s+[a-z]+(ed|en|wn|ne|ght|t|d|un|ung|ank|ade|ard|old|eft|ost|et|ound|ept|ent|ot)\b/i
};
function detectTense(text, id) {
  const re = TPAT[id]; if (!re) return null;
  const ok = re.test(text);
  const name = ((window.TENSES || {}).lessons || []).find(l => l.id === id);
  return { ok, msg: ok ? `Bạn đã dùng ${name ? name.vi : "thì của bài"} ✓` : `Chưa thấy cấu trúc ${name ? `“${name.form[0][1]}” (${name.vi})` : "của thì vừa học"} — thử viết thêm một câu dùng thì này.` };
}
window.EQCheck = { checkEnglish, detectTense };
})();
