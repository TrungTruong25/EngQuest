/* EngQuest 2.0 — khóa Các thì, trang Hôm nay (4 mảng học), công cụ chia động từ, động từ bất quy tắc. */
(() => {
"use strict";
const E = window.EQ, T = window.TENSES, S = E.S;
const { $, $$, esc, shuffle, sample, pick, norm } = E;
S.tense = S.tense || { ls: {}, items: {} };
S.tense.ls = S.tense.ls || {}; S.tense.items = S.tense.items || {};
S.irr = S.irr || {}; S.journal = S.journal || [];
const DAY = E.DAY;
const L = Object.fromEntries(T.lessons.map(l => [l.id, l]));
const CX = Object.fromEntries(T.contrasts.map(c => [c.id, c]));
// Lộ trình gợi ý: học thì gần gũi trước, xen bài so sánh ngay khi đủ 2 thì liên quan
const ORDER = ["ps", "pc", "c1", "pas", "pac", "c3", "pp", "c2", "ppc", "fs", "gt", "c4", "fc", "pap", "c5", "papc", "fp"];
const unitOf = id => L[id] || CX[id];
const mastery = id => (S.tense.ls[id] || {}).best;
const isDone = id => S.tense.ls[id] !== undefined;
const nextTense = () => ORDER.find(id => !isDone(id)) || null;

/* ---------- dòng thời gian (sơ đồ khái niệm) ---------- */
function timeline(kind, color = "#4f46e5", w = 520) {
  const H = 110, y = 62, now = 260;
  const X = (x, lbl = "") => `<g><line x1="${x - 7}" y1="${y - 7}" x2="${x + 7}" y2="${y + 7}" stroke="${color}" stroke-width="3.5"/><line x1="${x + 7}" y1="${y - 7}" x2="${x - 7}" y2="${y + 7}" stroke="${color}" stroke-width="3.5"/>${lbl ? `<text x="${x}" y="${y - 16}" text-anchor="middle" font-size="12" fill="${color}" font-weight="700">${lbl}</text>` : ""}</g>`;
  const wave = (a, b, c = color) => { let d = `M${a},${y}`; for (let x = a; x < b; x += 12) d += ` q6,-9 12,0`; return `<path d="${d}" fill="none" stroke="${c}" stroke-width="3"/>`; };
  const arrow = (a, b, c = color) => `<line x1="${a}" y1="${y}" x2="${b - 6}" y2="${y}" stroke="${c}" stroke-width="3"/><path d="M${b - 8},${y - 6} L${b},${y} L${b - 8},${y + 6}" fill="${c}"/>`;
  const mark = (x, lbl) => `<line x1="${x}" y1="${y - 14}" x2="${x}" y2="${y + 14}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3 3"/><text x="${x}" y="${y + 32}" text-anchor="middle" font-size="12" fill="#64748b">${lbl}</text>`;
  const k = {
    habit: [90, 145, 200, 255, 310, 365, 420].map(x => X(x)).join("") + `<text x="${now}" y="${y - 22}" text-anchor="middle" font-size="12" fill="${color}" font-weight="700">lặp lại / luôn đúng</text>`,
    now: wave(205, 315) + `<text x="${now}" y="${y - 18}" text-anchor="middle" font-size="12" fill="${color}" font-weight="700">đang diễn ra</text>`,
    pastPoint: X(150, "đã xong"),
    pastRange: wave(100, 220) + X(170, "when…") + `<text x="160" y="${y + 30}" text-anchor="middle" font-size="12" fill="${color}">nền đang diễn ra</text>`,
    pastToNow: arrow(110, now) + X(150) + X(205) + `<text x="170" y="${y - 18}" text-anchor="middle" font-size="12" fill="${color}" font-weight="700">trước bây giờ, còn liên quan</text>`,
    pastToNowWave: wave(110, now) + `<text x="175" y="${y - 18}" text-anchor="middle" font-size="12" fill="${color}" font-weight="700">kéo dài tới bây giờ</text>`,
    beforePast: X(105, "① had done") + X(200, "② did") + mark(200, "mốc quá khứ"),
    beforePastWave: wave(80, 200) + X(200, "mốc") + `<text x="140" y="${y + 30}" text-anchor="middle" font-size="12" fill="${color}">kéo dài tới mốc quá khứ</text>`,
    futurePoint: X(400, "will do"),
    futurePlan: `<circle cx="${now}" cy="${y}" r="6" fill="${color}"/><text x="${now}" y="${y - 16}" text-anchor="middle" font-size="12" fill="${color}" font-weight="700">đã định</text>` + `<path d="M${now + 8},${y} C320,${y - 40} 380,${y - 40} 412,${y - 8}" fill="none" stroke="${color}" stroke-width="2.5" stroke-dasharray="5 4"/>` + X(420),
    futureRange: wave(350, 470) + mark(410, "mốc tương lai") + `<text x="410" y="${y - 18}" text-anchor="middle" font-size="12" fill="${color}" font-weight="700">sẽ đang diễn ra</text>`,
    beforeFuture: X(360, "xong") + mark(445, "by + mốc") + `<path d="M368,${y + 2} L437,${y + 2}" stroke="${color}" stroke-width="1.5" stroke-dasharray="2 3"/>`
  }[kind] || "";
  return `<svg class="tl" viewBox="0 0 520 ${H}" width="${w}" role="img" aria-label="Sơ đồ thời gian">
    <line x1="20" y1="${y}" x2="500" y2="${y}" stroke="#cbd5e1" stroke-width="2"/><path d="M492,${y - 6} L502,${y} L492,${y + 6}" fill="#cbd5e1"/>
    <text x="40" y="${H - 6}" font-size="12" fill="#94a3b8">QUÁ KHỨ</text><text x="470" y="${H - 6}" text-anchor="end" font-size="12" fill="#94a3b8">TƯƠNG LAI</text>
    <line x1="${now}" y1="${y - 26}" x2="${now}" y2="${y + 18}" stroke="#ef4444" stroke-width="2"/><text x="${now}" y="${H - 6}" text-anchor="middle" font-size="12" fill="#ef4444" font-weight="700">BÂY GIỜ</text>${k}</svg>`;
}
const gColor = l => (T.groups.find(g => g.id === l.group) || {}).color || "#4f46e5";

/* ---------- chấm điền / sửa câu ---------- */
const clean = a => norm(a.replace(/\.\.\.|…/g, " ").replace(/,/g, " "));
const blanks = s => (s.match(/___/g) || []).length;
function fillSentence(it) {
  const n = blanks(it.s);
  if (it.t === "f") return it.a[0];
  let parts = null;
  if (it.t === "g") {
    const withDots = it.a.find(a => /\.\.\.|…/.test(a));
    if (n === 1) parts = [it.a[0]];
    else if (withDots) parts = withDots.split(/\.\.\.|…/).map(x => x.trim());
  } else if (it.t === "m") parts = n === 1 ? [it.o[it.a]] : it.o[it.a].split("/").map(x => x.trim());
  if (!parts || parts.length !== n) return null;
  let i = 0; return it.s.replace(/___/g, () => parts[i++]).replace(/\s*\([^)]*\)/g, "").replace(/\s+/g, " ");
}

/* ---------- các dạng bài cho khóa Các thì ---------- */
Object.assign(E.RENDER, {
  concept(ex, body, api) {
    const l = ex.lesson, c = gColor(l), A = T.aspects.find(a => a.id === l.aspect);
    body.innerHTML = `<div class="ex-tag" style="color:${c}">Khái niệm · ${esc(l.vi)}</div>
      <h2 class="cx-title">${esc(l.name)} <span class="muted">— ${esc(l.vi)}</span></h2>
      <div class="cx-card"><div class="tl-wrap">${timeline(l.tl, c)}</div><p class="cx-idea">${l.idea}</p><p class="muted" style="font-size:14px;margin:0">Khía cạnh <b>${esc(A.name)}</b>: ${A.idea}</p></div>
      <h3 class="cx-h">Cấu trúc</h3><table class="form-tbl">${l.form.map(([k, f, e]) => `<tr><th>${k}</th><td class="f">${esc(f)}</td><td><button class="mini-speak" data-say="${esc(e)}">🔊</button>${esc(e)}</td></tr>`).join("")}</table>
      <h3 class="cx-h">Dùng khi nào?</h3><div class="uses">${l.uses.map(([u, en, vi]) => `<div class="use"><div class="use-k">${esc(u)}</div><div><button class="mini-speak" data-say="${esc(en)}">🔊</button><b>${esc(en)}</b><div class="muted">${esc(vi)}</div></div></div>`).join("")}</div>
      <h3 class="cx-h">Dấu hiệu thường gặp</h3><div class="chips">${l.signals.map(x => `<span class="sig">${esc(x)}</span>`).join("")}</div>
      <div class="vn-note"><b>🇻🇳 Lưu ý cho người Việt</b><p>${l.vn}</p>${l.mistakes.map(([w, r, why]) => `<div class="mist"><span class="wrong">✗ ${esc(w)}</span><span class="right">✓ ${esc(r)}</span><span class="muted">${esc(why)}</span></div>`).join("")}</div>
      <details class="verbal"><summary>✍️ Tự giải thích lại bằng lời của bạn (khuyến khích)</summary><p class="muted">Diễn đạt lại quy tắc bằng lời của chính mình giúp hiểu sâu hơn. Gợi ý: “Thì này dùng khi… Dấu hiệu là… Mình hay nhầm với…”</p><textarea class="type-input" id="verbal" placeholder="Viết bằng tiếng Việt cũng được…"></textarea></details>`;
    E.wireSpeak(body); api.setReady(true);
    return () => { const v = ($("#verbal", body) || {}).value; if (v && v.trim()) S.journal.unshift({ d: E.dayKey(), kind: "concept", tense: l.id, q: "Tự giải thích: " + l.vi, text: v.trim() }); E.save(); return { ok: true }; };
  },
  contrast(ex, body, api) {
    const c = ex.lesson, [a, b] = c.pair.map(id => L[id]);
    body.innerHTML = `<div class="ex-tag">So sánh hai thì</div><h2 class="cx-title">${esc(c.name)}</h2>
      <div class="cx-card"><p class="cx-idea">${c.rule}</p>
      <div class="pair">${[a, b].map(l => `<div><div class="pair-h" style="color:${gColor(l)}">${esc(l.vi)}</div>${timeline(l.tl, gColor(l), 300)}<div class="muted" style="font-size:14px">${esc(l.uses[0][1])}</div></div>`).join("")}</div></div>
      <p class="muted">Các câu sau trộn lẫn hai thì. Trước khi chọn, hãy tự hỏi câu hỏi phân biệt ở trên.</p>`;
    api.setReady(true); return () => ({ ok: true });
  },
  titem(ex, body, api) {
    const it = ex.it, tag = ex.pre ? "Thử trước khi học — cứ đoán, sai cũng không sao" : ex.mixTag || { i: "Hiểu nghĩa", m: "Chọn dạng đúng", g: "Điền động từ", f: "Tìm và sửa lỗi" }[it.t];
    const head = `<div class="ex-tag">${tag}</div>`;
    if (it.t === "i" || it.t === "m") {
      let sel = -1;
      const order = shuffle(it.o.map((_, i) => i)); ex._order = order;
      const sentence = it.t === "m" ? esc(it.s).replace(/___/g, '<span class="blank">____</span>') : esc(it.s);
      body.innerHTML = `${head}<div class="ex-title">${it.t === "i" ? "Câu này có nghĩa là gì?" : "Chọn đáp án đúng"}</div>
        <div class="t-sent">${it.t === "i" ? `<button class="mini-speak" data-say="${esc(it.s)}">🔊</button>` : ""}${sentence}</div>
        <div class="options">${order.map((oi, k) => `<button class="opt" data-k="${k}"><span class="k">${k + 1}</span><span>${esc(it.o[oi])}</span></button>`).join("")}</div>`;
      E.wireSpeak(body);
      const btns = $$(".opt", body);
      const choose = k => { sel = k; btns.forEach((b, j) => b.classList.toggle("sel", j === k)); api.setReady(true); };
      btns.forEach((b, k) => b.onclick = () => choose(k));
      body._key = k => { const n = +k - 1; if (btns[n]) choose(n); };
      return () => { const ok = order[sel] === it.a; btns[order.indexOf(it.a)].classList.add("right"); if (!ok && sel >= 0) btns[sel].classList.add("wrong"); return { ok, note: "💡 " + esc(it.w) }; };
    }
    if (it.t === "g") {
      let k = 0;
      const html = esc(it.s).replace(/___/g, () => `<input class="gap" data-i="${k++}" spellcheck="false" autocomplete="off">`);
      body.innerHTML = `${head}<div class="ex-title">Điền dạng đúng của động từ trong ngoặc</div><div class="t-sent gap-sent">${html}</div><div class="hint">Gõ đầy đủ, ví dụ: <i>has worked</i>, <i>don't eat</i>. Enter để kiểm tra.</div>`;
      const ins = $$(".gap", body); setTimeout(() => ins[0].focus(), 60);
      const upd = () => api.setReady(ins.every(x => x.value.trim()));
      ins.forEach((x, i) => { x.oninput = () => { x.style.width = Math.max(90, x.value.length * 11 + 24) + "px"; upd(); }; x.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); if (ins[i + 1] && !ins[i + 1].value) ins[i + 1].focus(); else $("#checkBtn").click(); } }; });
      return () => {
        ins.forEach(x => x.disabled = true);
        const ans = clean(ins.map(x => x.value).join(" "));
        const ok = it.a.some(a => clean(a) === ans);
        return { ok, note: "💡 " + esc(it.w) };
      };
    }
    // f: sửa lỗi
    body.innerHTML = `${head}<div class="ex-title">Câu sau có một lỗi. Hãy viết lại câu đúng.</div><div class="t-sent wrong-sent">${esc(it.s)}</div>
      <input class="type-input" id="fixIn" spellcheck="false" autocomplete="off"><div class="hint">Ô đã điền sẵn câu gốc — chỉ cần sửa chỗ sai.</div>`;
    const inp = $("#fixIn", body); inp.value = it.s; setTimeout(() => { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }, 60);
    inp.oninput = () => api.setReady(norm(inp.value) !== norm(it.s) && inp.value.trim().length > 0);
    inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); $("#checkBtn").click(); } };
    return () => { inp.disabled = true; const ok = it.a.some(a => norm(a) === norm(inp.value)); return { ok, note: "💡 " + esc(it.w) }; };
  },
  tcloze(ex, body, api) {
    const t = ex.text; const blanksArr = [];
    ex._ans = blanksArr;
    // tách thô rồi mới escape từng phần (tránh escape hai lần dấu nháy như doesn't)
    const html = t.body.split(/(\{\{[^}]+\}\})/).map(part => {
      const m = part.match(/^\{\{([^}]+)\}\}$/);
      if (!m) return esc(part);
      const opts = m[1].split("|"), i = blanksArr.length; blanksArr.push(opts[0]);
      return `<select class="cz" data-i="${i}"><option value="">…</option>${shuffle(opts).map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join("")}</select>`;
    }).join("");
    body.innerHTML = `<div class="ex-tag">Đọc hiểu trong ngữ cảnh</div><div class="ex-title">📄 ${esc(t.title)}</div><p class="muted">Đọc cả đoạn trước, rồi chọn dạng động từ phù hợp với ngữ cảnh.</p><div class="cloze">${html}</div>`;
    const sels = $$(".cz", body);
    sels.forEach(s => s.onchange = () => api.setReady(sels.every(x => x.value)));
    return () => {
      let right = 0;
      sels.forEach((s, i) => { const ok = s.value === blanksArr[i]; if (ok) right++; s.classList.add(ok ? "ok" : "bad"); s.disabled = true; if (!ok) s.insertAdjacentHTML("afterend", `<span class="cz-fix">→ ${esc(blanksArr[i])}</span>`); });
      E.markStrand("mfi");
      const full = t.body.replace(/\{\{([^|}]+)[^}]*\}\}/g, "$1"); setTimeout(() => E.speak(full), 200);
      return { ok: right === sels.length, partial: right < sels.length && right >= sels.length / 2, note: `Đúng ${right}/${sels.length} chỗ. Bấm nghe lại đoạn văn hoàn chỉnh để củng cố.` };
    };
  },
  twrite(ex, body, api) {
    const w = ex.w, l = ex.lesson;
    body.innerHTML = `<div class="ex-tag">Viết — dùng thì vừa học để nói về bạn</div><div class="ex-title">${esc(w.q)}</div>
      <textarea class="type-input" id="wIn" placeholder="Viết bằng tiếng Anh…" spellcheck="false"></textarea>
      <div style="display:flex;gap:10px;align-items:center;margin-top:10px"><button class="btn primary" id="wCheck" disabled>Kiểm tra bài viết</button><span class="muted" id="wHint" style="font-size:13px">Viết ít nhất 1 câu (từ 4 từ).</span></div>
      <div id="wFb"></div>`;
    const inp = $("#wIn", body), fbx = $("#wFb", body), btn = $("#wCheck", body); setTimeout(() => inp.focus(), 60);
    let last = null, checked = false;
    inp.oninput = () => { btn.disabled = inp.value.trim().split(/\s+/).length < 4; if (checked && inp.value !== last?.text) $("#wHint", body).textContent = "Bạn đã sửa — bấm Kiểm tra lại."; };
    const KIND = { grammar: ["Ngữ pháp", "g"], style: ["Viết hoa/dấu câu", "s"], spelling: ["Chính tả", "sp"], suggest: ["Gợi ý", "sg"], other: ["Khác", "o"] };
    const render = r => {
      const text = r.text, iss = r.issues;
      let html = "", pos = 0;
      iss.forEach((x, k) => { html += esc(text.slice(pos, x.s)); html += `<mark class="iss ${KIND[x.kind][1]}" data-k="${k}" title="${esc(x.msg)}">${esc(text.slice(x.s, x.e)) || "&nbsp;"}</mark>`; pos = Math.max(pos, x.e); });
      html += esc(text.slice(pos));
      const nG = iss.filter(x => x.kind === "grammar" || x.kind === "spelling").length;
      fbx.innerHTML = `<div class="wc-sum ${iss.length ? (nG ? "bad" : "warn") : "ok"}">${iss.length ? `Phát hiện <b>${iss.length}</b> chỗ cần sửa${nG ? ` (${nG} lỗi ngữ pháp/chính tả)` : ""}.` : "✓ Không phát hiện lỗi nào."} ${r.online === true ? `<span class="muted">· đã kiểm tra thêm bằng LanguageTool</span>` : r.online === false ? `<span class="muted">· chỉ kiểm tra ngoại tuyến (không kết nối được LanguageTool)</span>` : ""}</div>
        ${r.target ? `<div class="wc-target ${r.target.ok ? "ok" : "warn"}">${esc(r.target.msg)}</div>` : ""}
        ${iss.length ? `<div class="wc-text">${html}</div><ol class="wc-list">${iss.map((x, k) => `<li><span class="wc-k ${KIND[x.kind][1]}">${KIND[x.kind][0]}</span> <b>${esc(text.slice(x.s, x.e)) || "(thiếu)"}</b> → <b class="right">${esc(x.rep) || "(bỏ)"}</b><div class="muted">${esc(x.msg)}</div></li>`).join("")}</ol>
        <div class="wc-fixed"><b>Bản đã sửa:</b> ${esc(r.corrected)} <button class="mini-speak" data-say="${esc(r.corrected)}">🔊</button></div>
        <button class="btn ghost" id="wApply">Áp dụng bản đã sửa vào bài</button>` : ""}
        <div class="model"><b>Câu mẫu tham khảo</b><div><button class="mini-speak" data-say="${esc(w.model)}">🔊</button>${esc(w.model)}</div></div>
        <p class="muted" style="font-size:12.5px">Bộ chấm tự động bắt được các lỗi thường gặp nhưng không hoàn hảo — câu không bị đánh dấu chưa chắc đã tự nhiên 100%. Bài viết được lưu vào Sổ viết.</p>`;
      E.wireSpeak(fbx);
      const ap = $("#wApply", fbx); if (ap) ap.onclick = () => { inp.value = r.corrected; inp.oninput(); runCheck(); };
    };
    const runCheck = async () => {
      const text = inp.value.trim(); if (!text) return;
      btn.disabled = true; btn.textContent = "Đang kiểm tra…";
      const local = window.EQCheck.checkEnglish(text, l && l.id);
      let issues = local.issues.map(x => ({ ...x })), online = null;
      if (window.desktop && window.desktop.grammar && S.settings.onlineCheck !== false) {
        const lt = await window.desktop.grammar(text);
        online = !!lt;
        (lt || []).forEach(m => { const s0 = m.offset, e0 = m.offset + m.length;
          if (issues.some(x => s0 < Math.max(x.e, x.s + 1) && e0 > x.s)) return;
          const kind = m.type === "misspelling" ? "spelling" : m.cat === "TYPOGRAPHY" || m.cat === "CASING" || m.cat === "PUNCTUATION" ? "style" : m.cat === "GRAMMAR" ? "grammar" : "other";
          issues.push({ s: s0, e: e0, rep: m.rep || "", msg: m.msg, kind }); });
        issues.sort((a, b) => a.s - b.s);
      }
      let corrected = text; [...issues].sort((a, b) => b.s - a.s).forEach(x => { corrected = corrected.slice(0, x.s) + x.rep + corrected.slice(x.e); });
      corrected = corrected.replace(/\s{2,}/g, " ").replace(/\s+([.,!?])/g, "$1");
      last = { text, issues, corrected, target: l ? window.EQCheck.detectTense(corrected, l.id) : null, online };
      render(last); checked = true;
      btn.disabled = false; btn.textContent = "Kiểm tra lại"; $("#wHint", body).textContent = issues.length ? "Sửa trong ô rồi kiểm tra lại, hoặc bấm Tiếp tục." : "Tốt lắm! Bấm Tiếp tục.";
      api.setReady(true);
    };
    btn.onclick = runCheck;
    body._enter = () => false;
    return () => {
      const text = inp.value.trim();
      if (text) {
        const nErr = last && last.text === text ? last.issues.filter(x => x.kind === "grammar" || x.kind === "spelling").length : null;
        S.journal.unshift({ d: E.dayKey(), kind: "write", tense: l && l.id, q: w.q, text, errs: nErr });
        E.markStrand("mfo"); E.skillHit("write", nErr === 0); E.save();
      }
      return { ok: true };
    };
  },
  ttalk(ex, body, api) {
    // Biến thể tự học của hoạt động 4/3/2 (Nation): nói cùng nội dung 3 lần, thời gian giảm dần
    const rounds = [90, 60, 45]; let r = 0, h = null, rec = null, chunks = [];
    body.innerHTML = `<div class="ex-tag">Lưu loát — nói 3 lần, mỗi lần nhanh hơn</div><div class="ex-title">${esc(ex.topic)}</div>
      <p class="muted">Nói to cùng một nội dung 3 lần: <b>90 giây → 60 giây → 45 giây</b>. Lần sau nói ý cũ trôi chảy hơn, đừng thêm ý mới. Không cần hoàn hảo — mục tiêu là tốc độ và sự trôi chảy.</p>
      <div class="talk-box"><div class="talk-round" id="tkR">Vòng 1/3</div><div class="talk-time" id="tkT">1:30</div><div class="goal-bar"><div id="tkB" style="width:100%"></div></div>
      <button class="btn blue" id="tkGo">▶ Bắt đầu vòng 1</button> <label class="self-check" style="margin-left:8px"><input type="checkbox" id="tkRec"> Ghi âm để nghe lại</label><div id="tkAud"></div></div>`;
    const go = $("#tkGo", body);
    const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    const stopRec = () => { if (rec && rec.state === "recording") rec.stop(); };
    P_stop = () => { clearInterval(h); stopRec(); };
    go.onclick = async () => {
      if (h) return;
      const dur = rounds[r]; let left = dur; go.disabled = true;
      if ($("#tkRec", body).checked) { try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); rec = new MediaRecorder(st); chunks = []; rec.ondataavailable = e => chunks.push(e.data); const rn = r + 1; rec.onstop = () => { st.getTracks().forEach(t => t.stop()); const url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })); $("#tkAud", body).insertAdjacentHTML("beforeend", `<div class="muted" style="margin-top:6px">Vòng ${rn}: <audio controls src="${url}"></audio></div>`); }; rec.start(); } catch { } }
      h = setInterval(() => {
        left--; $("#tkT", body).textContent = fmt(left); $("#tkB", body).style.width = (left / dur * 100) + "%";
        if (left <= 0) {
          clearInterval(h); h = null; stopRec(); E.beep("ok"); r++;
          if (r < rounds.length) { $("#tkR", body).textContent = `Vòng ${r + 1}/3`; $("#tkT", body).textContent = fmt(rounds[r]); $("#tkB", body).style.width = "100%"; go.disabled = false; go.textContent = `▶ Bắt đầu vòng ${r + 1}`; }
          else { $("#tkR", body).textContent = "Xong 3 vòng! 🎉"; go.style.display = "none"; api.setReady(true); }
        }
      }, 1000);
    };
    return () => { P_stop(); E.markStrand("flu"); E.markStrand("mfo"); E.skillHit("speak", true); return { ok: true }; };
  }
});
let P_stop = () => { };

/* ---------- dựng bài học ---------- */
const tItem = (lid, i, it, extra = {}) => ({ kind: "titem", it, key: `${lid}:${i}`, skill: "grammar", correctText: it.t === "i" || it.t === "m" ? it.o[it.a] : it.a[0].replace(/\s*(\.\.\.|…)\s*/g, " … "), explain: esc(it.w), sayAfter: fillSentence(it),
  onResult: ok => srsT(`${lid}:${i}`, ok), ...extra });
function srsT(key, ok) {
  const r = S.tense.items[key] || { box: 0, due: 0, n: 0 };
  r.n++; r.box = ok ? Math.min(5, r.box + 1) : 1; r.due = Date.now() + (ok ? [0, 1, 2, 4, 8, 16][r.box] * DAY - 3600000 : 0); S.tense.items[key] = r;
}
const itemByKey = key => { const [lid, i] = key.split(":"); const u = unitOf(lid); return u ? u.items[+i] : null; };
const dueTense = () => Object.entries(S.tense.items).filter(([, r]) => r.due <= Date.now()).map(([k]) => k);
// Ôn xen kẽ: lấy câu từ các bài đã học khác (học theo khối rồi trộn — cách "hybrid")
function interleaveFrom(excludeId, n) {
  const pool = Object.keys(S.tense.ls).filter(id => id !== excludeId).flatMap(id => unitOf(id).items.map((it, i) => [id, i, it]));
  return sample(pool, n).map(([id, i, it]) => tItem(id, i, it, { mixTag: `Ôn xen kẽ · ${unitOf(id).vi || unitOf(id).name}` }));
}
function buildTenseLesson(id) {
  const u = unitOf(id), ex = [];
  if (L[id]) {
    (u.pre || []).forEach((it, i) => ex.push(tItem(id, "p" + i, it, { pre: true, key: `${id}:p${i}`, onResult: null })));
    ex.push({ kind: "concept", lesson: u, neutral: true, btn: "Đã hiểu — luyện tập" });
    const ord = { i: 0, m: 1, g: 2, f: 3 };
    u.items.map((it, i) => [it, i]).sort((a, b) => ord[a[0].t] - ord[b[0].t] || a[1] - b[1]).forEach(([it, i]) => ex.push(tItem(id, i, it)));
    ex.push(...interleaveFrom(id, 3));
    ex.push({ kind: "tcloze", text: u.text, skill: "read", correctText: u.text.body.replace(/\{\{([^|}]+)[^}]*\}\}/g, "$1") });
    ex.push({ kind: "twrite", w: u.write[0], lesson: u, neutral: true, skippable: true, btn: "Tiếp tục" });
  } else {
    ex.push({ kind: "contrast", lesson: u, neutral: true, btn: "Bắt đầu" });
    shuffle(u.items.map((it, i) => [it, i])).forEach(([it, i]) => ex.push(tItem(id, i, it)));
    ex.push(...interleaveFrom(id, 3));
  }
  return ex;
}
function startTense(id) {
  const u = unitOf(id);
  E.startSession({ mode: "tense", strand: "lfl", exercises: buildTenseLesson(id), onEnd: r => finishTense(id, r) });
}
function finishTense(id, r) {
  const keys = Object.keys(r.firstTry).filter(k => k.startsWith(id + ":") && !k.includes(":p"));
  const ok = keys.filter(k => r.firstTry[k]).length, acc = keys.length ? Math.round(ok / keys.length * 100) : 100;
  const prev = S.tense.ls[id] || { best: 0, n: 0 };
  S.tense.ls[id] = { best: Math.max(prev.best || 0, acc), last: acc, n: (prev.n || 0) + 1, date: E.dayKey() };
  E.save();
  const u = unitOf(id), nx = nextTense();
  const msg = acc >= 85 ? "Rất vững! Thì này sẽ được đưa vào ôn xen kẽ để giữ lâu." : acc >= 60 ? "Khá ổn. Hãy ôn lại sau 1–2 ngày — các câu sai sẽ được hỏi lại." : "Cần luyện thêm. Đọc lại phần khái niệm và làm lại bài vào ngày mai.";
  return { icon: acc >= 85 ? "🏅" : "📘", title: `${u.vi || u.name}: thành thạo ${acc}%`, html: `<p>${msg}</p>${nx ? `<p class="muted">Gợi ý tiếp theo: <b>${esc(unitOf(nx).vi || unitOf(nx).name)}</b></p>` : ""}` };
}
function startTenseReview() {
  let keys = dueTense();
  if (keys.length < 8) keys = [...new Set([...keys, ...Object.entries(S.tense.items).sort((a, b) => a[1].box - b[1].box).map(([k]) => k)])];
  keys = shuffle(keys.slice(0, 12));
  if (!keys.length) return E.toast("Hãy học ít nhất một thì trước khi ôn.");
  const ex = keys.map(k => { const [lid, i] = k.split(":"); return tItem(lid, +i, itemByKey(k), { mixTag: "Ôn trộn các thì" }); }).filter(e => e.it);
  E.startSession({ mode: "review", strand: "review", exercises: ex });
}
function startTenseDiag() {
  const ex = [];
  T.lessons.forEach(l => sample(l.items.map((it, i) => [it, i]).filter(([it]) => it.t !== "f"), 2).forEach(([it, i]) => ex.push(tItem(l.id, i, it, { mixTag: "Kiểm tra nhanh", diag: l.id, onResult: null }))));
  E.startSession({ mode: "tdiag", strand: "lfl", exercises: ex, onEnd: r => {
    const sc = {}; T.lessons.forEach(l => { const ks = Object.keys(r.firstTry).filter(k => k.startsWith(l.id + ":")); sc[l.id] = ks.length ? ks.filter(k => r.firstTry[k]).length / ks.length : 0; });
    S.tense.diag = { date: E.dayKey(), sc }; E.save();
    const weak = T.lessons.filter(l => sc[l.id] < 1).map(l => l.vi);
    return { icon: "🧭", title: "Kết quả kiểm tra các thì", html: `<div class="diag">${T.lessons.map(l => `<span class="dg ${sc[l.id] >= 1 ? "ok" : sc[l.id] > 0 ? "mid" : "bad"}">${esc(l.vi)}</span>`).join("")}</div><p>${weak.length ? `Nên ưu tiên: <b>${weak.slice(0, 4).map(esc).join(", ")}</b>${weak.length > 4 ? "…" : ""}` : "Bạn nắm khá chắc cả 12 thì! Hãy làm các bài so sánh để phân biệt tinh hơn."}</p>` };
  } });
}

/* ---------- máy chia động từ ---------- */
const IRR = Object.fromEntries(T.irregular.map(([a, b, c, m]) => [a, { v2: b.split("/")[0], v3: c.split("/")[0], m }]));
const DOUBLE = new Set(["stop", "plan", "drop", "shop", "chat", "jog", "run", "swim", "sit", "get", "begin", "prefer", "admit", "occur", "control", "refer", "travel", "permit", "commit", "rob", "rub", "hug", "nod", "beg", "fit", "hit", "cut", "put", "set", "let", "win", "dig", "skip", "slip", "trip", "grab", "ban", "fix"].filter(x => x !== "fix"));
function third(v) { if (v === "be") return "is"; if (v === "have") return "has"; if (/(s|sh|ch|x|z|o)$/.test(v)) return v + "es"; if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + "ies"; return v + "s"; }
function ing(v) { if (v === "be") return "being"; if (/ie$/.test(v)) return v.slice(0, -2) + "ying"; if (/[^e]e$/.test(v) && !/(ee|ye|oe)$/.test(v)) return v.slice(0, -1) + "ing"; if (DOUBLE.has(v)) return v + v.slice(-1) + "ing"; return v + "ing"; }
function ed(v) { if (IRR[v]) return IRR[v].v2; if (/e$/.test(v)) return v + "d"; if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + "ied"; if (DOUBLE.has(v)) return v + v.slice(-1) + "ed"; return v + "ed"; }
const v3 = v => IRR[v] ? IRR[v].v3 : ed(v);
const SUBJ = { I: { be: "am", have: "have", do: "do", was: "was" }, you: { be: "are", have: "have", do: "do", was: "were" }, he: { be: "is", have: "has", do: "does", was: "was" }, we: { be: "are", have: "have", do: "do", was: "were" }, they: { be: "are", have: "have", do: "do", was: "were" } };
function conjugate(v, sub) {
  const s = SUBJ[sub], S0 = sub === "he" ? "He" : sub === "I" ? "I" : sub[0].toUpperCase() + sub.slice(1), lo = S0 === "I" ? "I" : S0.toLowerCase();
  const isBe = v === "be";
  const psPos = isBe ? s.be : sub === "he" ? third(v) : v;
  const out = {
    ps: [`${S0} ${psPos}`, isBe ? `${S0} ${s.be} not` : `${S0} ${s.do} not ${v}`, isBe ? `${cap(s.be)} ${lo}?` : `${cap(s.do)} ${lo} ${v}?`],
    pc: [`${S0} ${s.be} ${ing(v)}`, `${S0} ${s.be} not ${ing(v)}`, `${cap(s.be)} ${lo} ${ing(v)}?`],
    pas: isBe ? [`${S0} ${s.was}`, `${S0} ${s.was} not`, `${cap(s.was)} ${lo}?`] : [`${S0} ${ed(v)}`, `${S0} did not ${v}`, `Did ${lo} ${v}?`],
    pac: [`${S0} ${s.was} ${ing(v)}`, `${S0} ${s.was} not ${ing(v)}`, `${cap(s.was)} ${lo} ${ing(v)}?`],
    pp: [`${S0} ${s.have} ${v3(v)}`, `${S0} ${s.have} not ${v3(v)}`, `${cap(s.have)} ${lo} ${v3(v)}?`],
    ppc: [`${S0} ${s.have} been ${ing(v)}`, `${S0} ${s.have} not been ${ing(v)}`, `${cap(s.have)} ${lo} been ${ing(v)}?`],
    pap: [`${S0} had ${v3(v)}`, `${S0} had not ${v3(v)}`, `Had ${lo} ${v3(v)}?`],
    papc: [`${S0} had been ${ing(v)}`, `${S0} had not been ${ing(v)}`, `Had ${lo} been ${ing(v)}?`],
    fs: [`${S0} will ${v}`, `${S0} will not ${v}`, `Will ${lo} ${v}?`],
    gt: [`${S0} ${s.be} going to ${v}`, `${S0} ${s.be} not going to ${v}`, `${cap(s.be)} ${lo} going to ${v}?`],
    fc: [`${S0} will be ${ing(v)}`, `${S0} will not be ${ing(v)}`, `Will ${lo} be ${ing(v)}?`],
    fp: [`${S0} will have ${v3(v)}`, `${S0} will not have ${v3(v)}`, `Will ${lo} have ${v3(v)}?`]
  };
  return out;
}
const cap = w => w[0].toUpperCase() + w.slice(1);
function openConjugator(v0 = "work") {
  E.openModal(`<h2>🔧 Máy chia động từ</h2><div class="conj-in"><input class="type-input" id="cjV" value="${esc(v0)}" placeholder="Nhập động từ nguyên mẫu (vd: go, study, fix)"><select id="cjS">${Object.keys(SUBJ).map(k => `<option value="${k}">${k === "he" ? "he / she / it" : k}</option>`).join("")}</select></div><div id="cjOut"></div><div style="margin-top:14px"><button class="btn ghost wide" id="mClose">Đóng</button></div>`);
  $("#modalCard").classList.add("wide");
  const draw = () => {
    const v = $("#cjV").value.trim().toLowerCase().replace(/^to\s+/, "");
    if (!/^[a-z]+$/.test(v)) { $("#cjOut").innerHTML = `<p class="muted">Nhập một động từ tiếng Anh.</p>`; return; }
    const c = conjugate(v, $("#cjS").value), irr = IRR[v];
    $("#cjOut").innerHTML = `<p class="muted">${irr ? `Bất quy tắc: <b>${v} – ${esc(irr.v2)} – ${esc(irr.v3)}</b> (${esc(irr.m)})` : `Có quy tắc: ${v} – ${ed(v)} – ${v3(v)}`} · V-ing: ${ing(v)}</p>
      <table class="conj">${T.lessons.map(l => `<tr><th style="color:${gColor(l)}">${esc(l.vi)}</th>${c[l.id].map((x, i) => `<td class="${["pos", "neg", "q"][i]}">${esc(x)}</td>`).join("")}</tr>`).join("")}</table>`;
  };
  $("#cjV").oninput = draw; $("#cjS").onchange = draw; $("#mClose").onclick = () => { $("#modalCard").classList.remove("wide"); E.closeModal(); };
  draw();
}

/* ---------- trò chơi: động từ bất quy tắc ---------- */
function gameIrregular() {
  const area = E.gameShell("📚 Động từ bất quy tắc", `<div class="game-center" id="ir"></div>`);
  // Ưu tiên động từ đến hạn ôn / chưa thuộc
  const now = Date.now(), list = T.irregular.map(r => [r, S.irr[r[0]] || { box: 0, due: 0 }]).sort((a, b) => (a[1].due > now) - (b[1].due > now) || a[1].box - b[1].box).slice(0, 25);
  const pickList = shuffle(list.slice(0, 18)).slice(0, 10).map(x => x[0]);
  let round = 0, score = 0;
  E.setG({ id: "irr" });
  const next = () => {
    if (round >= pickList.length) return E.endGame(score);
    const [a, b, c, m] = pickList[round++];
    $("#gInfo").textContent = `Lượt ${round}/${pickList.length}`;
    $("#ir").innerHTML = `<div class="irr-v">${esc(a)}</div><div class="muted" style="font-size:18px">${esc(m)}</div>
      <div class="irr-row"><label>Quá khứ (V2)<input class="type-input" id="i2" autocomplete="off" spellcheck="false"></label><label>Phân từ (V3)<input class="type-input" id="i3" autocomplete="off" spellcheck="false"></label></div>
      <button class="btn primary" id="iOk">Kiểm tra</button><div id="iFb" style="margin-top:16px;min-height:50px"></div>`;
    const i2 = $("#i2"), i3 = $("#i3"); i2.focus();
    let done = false;
    const check = () => {
      if (done) return next(); done = true;
      const ok2 = b.split("/").includes(i2.value.trim().toLowerCase()), ok3 = c.split("/").includes(i3.value.trim().toLowerCase()), ok = ok2 && ok3;
      const r = S.irr[a] || { box: 0, due: 0 }; r.box = ok ? Math.min(5, r.box + 1) : 1; r.due = Date.now() + [0, 1, 2, 4, 8, 16][r.box] * DAY * (ok ? 1 : 0); S.irr[a] = r; E.save();
      if (ok) { score++; $("#gScore").textContent = score; E.beep("ok"); } else E.beep("bad");
      i2.classList.add(ok2 ? "okc" : "badc"); i3.classList.add(ok3 ? "okc" : "badc");
      $("#iFb").innerHTML = `${ok ? "✓ Chính xác" : "✗ Đáp án"}: <b>${esc(a)} – ${esc(b)} – ${esc(c)}</b> <button class="mini-speak" id="iSay">🔊</button><div class="muted">Nhấn Enter để sang câu tiếp</div>`;
      $("#iSay").onclick = () => E.speak(`${a}, ${b.replace("/", ", ")}, ${c.replace("/", ", ")}`);
      E.speak(`${a}, ${b.replace("/", ", ")}, ${c.replace("/", ", ")}`);
      $("#iOk").textContent = "Tiếp";
    };
    $("#iOk").onclick = check;
    [i2, i3].forEach((x, k) => x.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); if (k === 0 && !done) i3.focus(); else check(); } });
  };
  next();
}
E.GAMES.push({ id: "irr", icon: "📚", name: "Động từ bất quy tắc", desc: "Gõ V2 và V3 của 62 động từ thông dụng. Động từ hay sai sẽ quay lại thường hơn.", run: gameIrregular });

/* ---------- trang: Các thì ---------- */
function renderTenses(v) {
  const done = T.lessons.filter(l => isDone(l.id)).length, nx = nextTense(), due = dueTense().length;
  const cell = l => { const m = mastery(l.id); const st = m === undefined ? "" : m >= 85 ? "m-hi" : m >= 60 ? "m-mid" : "m-lo";
    return `<button class="tcell ${st}" data-tense="${l.id}" style="--c:${gColor(l)}"><div class="tc-name">${esc(l.vi)}</div><div class="tc-en">${esc(l.name)}</div><div class="tc-f">${esc(l.form[0][1])}</div><div class="tc-m">${m === undefined ? "Chưa học" : `Thành thạo ${m}%`}</div></button>`; };
  const byGA = (g, a) => T.lessons.filter(l => l.group === g && l.aspect === a);
  v.innerHTML = `<h1 class="page">Các thì trong tiếng Anh</h1><p class="sub">${done}/${T.lessons.length} thì đã học · ${T.contrasts.length} bài so sánh · ${due} câu đến hạn ôn</p>
    <div class="card core"><h3>🧠 Hiểu bản chất trước khi học thuộc</h3><ul>${T.core.map(c => `<li>${c}</li>`).join("")}</ul></div>
    <div class="t-actions">
      ${nx ? `<button class="btn primary" id="tNext">▶ Học tiếp: ${esc(unitOf(nx).vi || unitOf(nx).name)}</button>` : `<span class="muted">Đã học hết lộ trình các thì 🎉</span>`}
      <button class="btn ghost" id="tRev" ${Object.keys(S.tense.items).length ? "" : "disabled"}>🔁 Ôn trộn các thì${due ? ` (${due})` : ""}</button>
      <button class="btn ghost" id="tDiag">🧭 Kiểm tra nhanh 12 thì</button>
      <button class="btn ghost" id="tConj">🔧 Máy chia động từ</button></div>
    <h2 class="sec">Bản đồ 12 thì</h2><p class="muted" style="margin-top:-6px">Hàng = thời gian, cột = khía cạnh. Thì "going to" nằm cùng ô tương lai đơn.</p>
    <div class="tmap"><div></div>${T.aspects.map(a => `<div class="tm-h" title="${esc(a.idea)}">${esc(a.name)}</div>`).join("")}
      ${T.groups.map(g => `<div class="tm-row" style="color:${g.color}">${esc(g.name)}</div>${T.aspects.map(a => `<div class="tm-cell">${byGA(g.id, a.id).map(cell).join("") || `<div class="tc-empty">—</div>`}</div>`).join("")}`).join("")}</div>
    <h2 class="sec">Lộ trình gợi ý</h2><p class="muted" style="margin-top:-6px">Học thì gần gũi trước; bài so sánh xuất hiện ngay khi bạn đã học đủ hai thì hay bị nhầm với nhau.</p>
    <ol class="t-path">${ORDER.map((id, i) => { const u = unitOf(id), m = mastery(id), isC = !!CX[id];
      return `<li class="${m !== undefined ? "done" : id === nx ? "cur" : ""}"><button data-start="${id}"><span class="tp-n">${m !== undefined ? "✓" : i + 1}</span><span class="tp-name">${isC ? "⚖️ " : ""}${esc(u.vi || u.name)}${isC ? "" : ` <span class="muted">· ${esc(u.name)}</span>`}</span><span class="tp-m">${m !== undefined ? m + "%" : id === nx ? "Tiếp theo →" : ""}</span></button></li>`; }).join("")}</ol>`;
  const nb = $("#tNext", v); if (nb) nb.onclick = () => startTense(nx);
  $("#tRev", v).onclick = startTenseReview; $("#tDiag", v).onclick = startTenseDiag; $("#tConj", v).onclick = () => openConjugator();
  $$("[data-tense]", v).forEach(b => b.onclick = () => previewTense(b.dataset.tense));
  $$("[data-start]", v).forEach(b => b.onclick = () => startTense(b.dataset.start));
}
function previewTense(id) {
  const l = L[id];
  E.openModal(`<h2>${esc(l.vi)} <span class="muted" style="font-size:16px">${esc(l.name)}</span></h2>${timeline(l.tl, gColor(l), 460)}<p>${l.idea}</p>
    <table class="form-tbl">${l.form.map(([k, f]) => `<tr><th>${k}</th><td class="f">${esc(f)}</td></tr>`).join("")}</table>
    <div style="display:flex;gap:10px;margin-top:16px"><button class="btn primary" id="pvGo" style="flex:1">${isDone(id) ? "Học lại" : "Bắt đầu học"}</button><button class="btn ghost" id="mClose">Đóng</button></div>`);
  $("#pvGo").onclick = () => { E.closeModal(); startTense(id); }; $("#mClose").onclick = E.closeModal;
}

/* ---------- trang: Hôm nay (4 mảng học của Nation + ôn ngắt quãng) ---------- */
function nextStoryLesson() {
  const idx = E.LESSONS.findIndex((l, i) => l.i === 3 && S.done[l.key] === undefined && (S.done[`${l.uid}-2`] !== undefined || i < 5));
  if (idx >= 0) return idx;
  const doneStories = E.LESSONS.map((l, i) => [l, i]).filter(([l]) => l.i === 3 && S.done[l.key] !== undefined);
  return doneStories.length ? pick(doneStories)[1] : 3;
}
function startWriting() {
  const lastId = Object.entries(S.tense.ls).filter(([id]) => L[id]).sort((a, b) => (b[1].date || "").localeCompare(a[1].date || ""))[0];
  const l = L[lastId ? lastId[0] : "ps"], w = pick(l.write);
  E.startSession({ mode: "free", strand: "mfo", exercises: [{ kind: "twrite", w, lesson: l, neutral: true, btn: "Xong" }, { kind: "ttalk", topic: l.talk, neutral: true, skippable: true, btn: "Xong" }],
    onEnd: () => ({ icon: "✍️", title: "Đã luyện viết & nói", html: "Bài viết đã được lưu vào Sổ viết. Đọc lại các bài cũ sau vài tuần để thấy mình tiến bộ." }) });
}
function startFluencyTalk() {
  const l = L[pick(Object.keys(S.tense.ls).filter(id => L[id])) || "ps"];
  E.startSession({ mode: "free", strand: "flu", exercises: [{ kind: "ttalk", topic: l.talk, neutral: true, btn: "Xong" }], onEnd: () => ({ icon: "🗣️", title: "Hoàn thành 3 vòng nói", html: "Lặp lại cùng một nội dung với áp lực thời gian là cách luyện độ trôi chảy đã được nghiên cứu nhiều." }) });
}
function renderToday(v) {
  const d = E.today(), st = d.strands || {}, m = E.minutesToday(), lv = E.levelInfo();
  const dueW = E.dueIds().length, dueT = dueTense().length, nx = nextTense(), nl = E.nextLesson();
  const date = new Date().toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "numeric" });
  const card = (k, ic, name, why, body, btns) => `<div class="strand ${st[k] ? "ok" : ""}"><div class="sd-ic">${st[k] ? "✓" : ic}</div><div class="sd-main"><div class="sd-h"><b>${name}</b><span class="sd-why">${why}</span></div><div class="sd-b">${body}</div><div class="sd-btns">${btns}</div></div></div>`;
  v.innerHTML = `<div class="today-head"><div><h1 class="page" style="text-transform:capitalize">${esc(date)}</h1><p class="sub" style="margin-bottom:0">Buổi học cân bằng ~${S.goalMin} phút: ôn lại, học có chủ đích, tiếp nhận (đọc/nghe), sản sinh (viết/nói) và luyện lưu loát.</p></div>
      <div class="ring" style="--p:${Math.min(100, m / S.goalMin * 100)}"><div><b>${m}</b><span>/${S.goalMin} phút</span></div></div></div>
    <div class="strands">
      ${card("review", "🔁", "Ôn tập ngắt quãng", "Nhớ lại đúng lúc sắp quên",
        dueW + dueT ? `${dueT} câu về thì và ${dueW} từ/câu chủ đề đến hạn ôn.` : "Không có mục nào đến hạn. Bạn có thể ôn thêm các mục yếu.",
        `<button class="btn primary" data-a="revT" ${Object.keys(S.tense.items).length ? "" : "disabled"}>Ôn các thì</button><button class="btn ghost" data-a="revW" ${Object.keys(S.srs).length ? "" : "disabled"}>Ôn từ vựng</button>`)}
      ${card("lfl", "🧩", "Học có chủ đích", "Ngữ pháp & từ vựng, hiểu tường minh",
        nx ? `Bài tiếp theo trong khóa Các thì: <b>${esc(unitOf(nx).vi || unitOf(nx).name)}</b>.` : "Bạn đã học hết khóa Các thì.",
        `${nx ? `<button class="btn primary" data-a="tense">Học ${esc(unitOf(nx).vi || unitOf(nx).name)}</button>` : ""}${nl ? `<button class="btn ghost" data-a="topic">Hoặc: bài chủ đề tiếp theo</button>` : ""}`)}
      ${card("mfi", "📖", "Đọc & nghe hiểu", "Tiếp xúc ngôn ngữ trong ngữ cảnh có nghĩa",
        "Một truyện hội thoại ngắn có giọng đọc và câu hỏi hiểu. Đọc để hiểu nội dung, chú ý cách các thì được dùng.",
        `<button class="btn primary" data-a="story">Đọc truyện</button>`)}
      ${card("mfo", "✍️", "Viết & nói về bản thân", "Tự diễn đạt bằng thì vừa học",
        `Viết vài câu thật về cuộc sống của bạn, so với câu mẫu, rồi nói to. Sổ viết: ${S.journal.filter(j => j.kind === "write").length} bài.`,
        `<button class="btn primary" data-a="write">Bắt đầu</button><button class="btn ghost" data-a="journal">Xem sổ viết</button>`)}
      ${card("flu", "⚡", "Luyện lưu loát", "Dùng thứ đã biết nhanh và tự nhiên hơn",
        "Chỉ dùng nội dung đã quen, tập trung vào tốc độ: nói 3 vòng 90→60→45 giây, hoặc trò chơi phản xạ.",
        `<button class="btn primary" data-a="talk">Nói 3 vòng</button><button class="btn ghost" data-a="games">Trò chơi phản xạ</button>`)}
    </div>
    <div class="card" style="margin-top:20px"><h3>📍 Bạn đang ở đâu</h3><p style="margin:0">Trình độ ước tính <b>${lv.code}</b> (${esc(lv.name)}) · Các thì: <b>${T.lessons.filter(l => isDone(l.id)).length}/12</b> đã học · ${Math.round((S.studySecs || 0) / 60)} phút tổng cộng. <button class="btn-link" data-a="level">Xem chi tiết →</button></p></div>`;
  const act = { revT: startTenseReview, revW: E.startReview, tense: () => startTense(nx), topic: () => E.startLesson(E.lessonIndex(nl.key)), story: () => E.startLesson(nextStoryLesson()), write: startWriting, journal: showJournal, talk: startFluencyTalk, games: () => E.go("games"), level: () => E.go("level") };
  $$("[data-a]", v).forEach(b => b.onclick = () => act[b.dataset.a]());
}
function showJournal() {
  const js = S.journal.slice(0, 60);
  E.openModal(`<h2>📓 Sổ viết</h2><p class="muted">Những gì bạn đã tự viết. Đọc lại bài cũ để thấy mình tiến bộ và tự sửa lỗi.</p>${js.length ? js.map(j => `<div class="jr"><div class="muted" style="font-size:12px">${esc(j.d)} · ${esc(j.q)}</div><div>${esc(j.text)}</div></div>`).join("") : `<p>Chưa có bài viết nào.</p>`}<div style="margin-top:14px"><button class="btn ghost wide" id="mClose">Đóng</button></div>`);
  $("#mClose").onclick = E.closeModal;
}

/* ---------- mở rộng trang Trình độ ---------- */
const baseLevel = E.VIEWS.level;
E.VIEWS.level = v => {
  baseLevel(v);
  const rows = T.lessons.map(l => { const m = mastery(l.id), dg = S.tense.diag && S.tense.diag.sc[l.id];
    return `<div class="lv-row"><span style="width:190px;font-weight:700;color:${gColor(l)}">${esc(l.vi)}</span><div class="goal-bar" style="flex:1"><div style="width:${m || 0}%;background:${(m || 0) >= 85 ? "var(--green)" : "var(--gold)"}"></div></div><b style="width:110px;text-align:right">${m === undefined ? (dg !== undefined ? `KT: ${Math.round(dg * 100)}%` : "—") : m + "%"}</b></div>`; }).join("");
  v.insertAdjacentHTML("beforeend", `<div class="card" style="margin-top:20px"><h3>⏳ Mức thành thạo các thì</h3>${rows}<p class="muted" style="font-size:13px;margin-bottom:0">Thành thạo = tỉ lệ đúng ngay lần đầu trong bài học. "KT" = kết quả bài kiểm tra nhanh.</p></div>`);
};
E.VIEWS.today = renderToday;
E.VIEWS.tenses = renderTenses;
window.EQT = { startTense, startTenseReview, startTenseDiag, conjugate, openConjugator, L, CX, ORDER };
})();
