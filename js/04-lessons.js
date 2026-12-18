/* Hàm dùng chung (âm hiệu, trộn đáp án), lộ trình chặng/ải và trình chạy bài học.
   Các tệp trong js/ dùng chung tên biến với nhau và phải nạp đúng thứ tự số trong index.html. */

/* ================= shared ================= */
const HEART =
  '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
const STAR = (on) =>
  `<svg viewBox="0 0 24 24" class="st ${on ? "on" : ""}" aria-hidden="true"><path class="ps" d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/><path class="ph" d="M12 20.6C6.4 16.5 2.8 13.3 2.8 9.1 2.8 6.4 4.9 4.4 7.5 4.4c1.8 0 3.5 1 4.5 2.6 1-1.6 2.7-2.6 4.5-2.6 2.6 0 4.7 2 4.7 4.7 0 4.2-3.6 7.4-9.2 11.5z"/></svg>`;
const BIGSTAR =
  '<svg class="bst" viewBox="0 0 24 24" aria-hidden="true"><path class="ps" d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/><path class="ph" d="M12 20.6C6.4 16.5 2.8 13.3 2.8 9.1 2.8 6.4 4.9 4.4 7.5 4.4c1.8 0 3.5 1 4.5 2.6 1-1.6 2.7-2.6 4.5-2.6 2.6 0 4.7 2 4.7 4.7 0 4.2-3.6 7.4-9.2 11.5z"/></svg>';
const LOCK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
let AC = null;
function beep(k) {
  if (k === "ok") heartPop();
  if (S.mute) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const now = AC.currentTime,
      seq =
        k === "ok"
          ? [
              [660, 0],
              [990, 0.09],
            ]
          : k === "no"
            ? [
                [220, 0],
                [165, 0.13],
              ]
            : [
                [523, 0],
                [659, 0.1],
                [784, 0.2],
                [1046, 0.32],
              ];
    seq.forEach(([f, t]) => {
      const o = AC.createOscillator(),
        g = AC.createGain();
      o.type = k === "no" ? "sawtooth" : "triangle";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + t);
      g.gain.exponentialRampToValueAtTime(k === "no" ? 0.06 : 0.2, now + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + t + 0.2);
      o.connect(g);
      g.connect(AC.destination);
      o.start(now + t);
      o.stop(now + t + 0.22);
    });
  } catch (e) {}
}
function muteUI() {
  $("mute").setAttribute("aria-pressed", String(!S.mute));
  $("muteT").textContent = S.mute ? "Tắt tiếng" : "Âm hiệu";
}
$("mute").onclick = () => {
  S.mute = !S.mute;
  save();
  muteUI();
  if (!S.mute) beep("ok");
};
const TV = { a: "āáǎà", e: "ēéěè", i: "īíǐì", o: "ōóǒò", u: "ūúǔù", ü: "ǖǘǚǜ" },
  T2 = {};
for (const b in TV)
  [...TV[b]].forEach((c, k) => {
    T2[c] = [b, k];
  });
function retone(p) {
  const ch = [...p],
    out = new Set();
  ch.forEach((c, i) => {
    if (T2[c]) {
      const [b, k] = T2[c];
      for (let t = 0; t < 4; t++)
        if (t !== k) {
          const n = ch.slice();
          n[i] = TV[b][t];
          out.add(n.join(""));
        }
    }
  });
  return shuf([...out]);
}
function pyOpts(w, pool) {
  const v = retone(w.p)
    .concat(shuf(pool.filter((x) => x !== w)).map((x) => x.p))
    .filter((x, i, a) => x !== w.p && a.indexOf(x) === i)
    .slice(0, 3);
  return shuf([w.p, ...v]);
}
function mc(w, pool, key) {
  return shuf([
    w,
    ...shuf(
      pool.filter((x) => x !== w && x[key] !== w[key] && x.p.toLowerCase() !== w.p.toLowerCase()),
    ).slice(0, 3),
  ]);
}
const stages = (lv) => {
  const out = [];
  (TOP[lv] || []).forEach((tp, ti) => {
    const n = Math.ceil(tp.ws.length / 8),
      sz = Math.ceil(tp.ws.length / n);
    for (let i = 0; i < n; i++)
      out.push({ k: lv + "-" + ti + "-" + i, type: "les", ti, i, ws: tp.ws.slice(i * sz, i * sz + sz) });
    out.push({ k: lv + "-" + ti + "-b", type: "boss", ti, ws: tp.ws });
  });
  return out;
};
/* bài nhỏ cũng tính là xong nếu đã vượt ải của cả chặng: khi một chặng được bổ sung từ và
   sinh thêm bài mới, người đã vượt chặng đó không bị bắt quay lại học. */
const nodeDone = (n) =>
  (S.les[n.k] || 0) > 0 || (n.type === "les" && (S.les[n.k.replace(/-\d+$/, "-b")] || 0) > 0);
const CUPN = { g: "Cúp vàng", s: "Cúp bạc", b: "Cúp đồng" };
const cupOf = (lv, ti) => {
  const ns = stages(lv).filter((n) => n.ti === ti),
    b = ns.find((n) => n.type === "boss");
  if (!b || !nodeDone(b)) return null;
  const s = ns.reduce((a, n) => a + (S.les[n.k] || 0), 0),
    m = ns.length * 3,
    r = s / m;
  return { t: r >= 0.9 ? "g" : r >= 0.67 ? "s" : "b", s, m };
};
const cupSvg = (c) => `<img class="cupi" src="cup.webp" alt="" draggable="false" loading="lazy">`;
const cupNode = (lv, ti) => {
  const c = cupOf(lv, ti);
  return `<div class="cupn t-${c ? c.t : "l"} ${c ? "got" : ""}">${cupSvg()}<b>${c ? CUPN[c.t] + " · chặng " + (ti + 1) : "Cúp chặng " + (ti + 1)}</b><small>${c ? c.s + " / " + c.m + " sao" + (c.t !== "g" ? " · làm lại để nâng cúp" : "") : "Vượt ải chặng để nhận cúp"}</small></div>`;
};
/* ngữ pháp đi kèm từng chặng: chia đều các điểm ngữ pháp của cấp cho các chặng (không khóa bài) */
const gramOf = (lv, ti) => {
  const g = (GR[lv] || []).length,
    t = (TOP[lv] || []).length || 1;
  const a = Math.floor((ti * g) / t),
    b = Math.floor(((ti + 1) * g) / t);
  const out = [];
  for (let k = a; k < b; k++) out.push(k);
  return out;
};
/* ngữ pháp lồng vào từng bài: các điểm của chặng được chia đều cho các bài nhỏ trong chặng */
const lessonGram = (lv, node) => {
  if (node.type !== "les") return [];
  const ks = gramOf(lv, node.ti),
    nL = stages(lv).filter((n) => n.ti === node.ti && n.type === "les").length;
  return ks.slice(Math.floor((node.i * ks.length) / nL), Math.floor(((node.i + 1) * ks.length) / nL));
};
const gramNode = (lv, ti) => {
  const ks = gramOf(lv, ti);
  if (!ks.length) return "";
  const gk = S.gok || {},
    dn = ks.filter((k) => gk[lv + "-" + k]).length;
  return `<div class="gramn"><b>Ngữ pháp đi kèm chặng ${ti + 1}</b><small>${dn}/${ks.length} điểm đã nắm · nên học trước khi sang chặng sau</small><div>${ks
    .map((k) => `<button data-gogr="${k}" class="${gk[lv + "-" + k] ? "ok" : ""}">${gk[lv + "-" + k] ? "✓ " : ""}${esc(GR[lv][k].t)}</button>`)
    .join("")}</div></div>`;
};
const lvOpen = (lv) => lv === 1 || (S.test[lv - 1] || 0) >= 60 || !!(S.open && S.open[lv]);
const unlocked = (lv, i) => lvOpen(lv) && (i === 0 || nodeDone(stages(lv)[i - 1]));
const lvPassed = (lv) => (S.test[lv] || 0) >= 60;
document.addEventListener("click", (e) => {
  const s = e.target.closest("[data-say]");
  if (s) say(s.dataset.say, +s.dataset.r || 0.85);
});

/* ================= lesson path ================= */
function pathRender() {
  const lv = S.lv,
    st = stages(lv);
  $("phT").textContent = "Lộ trình HSK " + lv;
  const map = `<div class="panel"><h3>Bản đồ 6 cấp</h3><div class="lvmap">${LVS.map((l) => `<button data-golv="${l}" class="${l === lv ? "on" : ""} ${lvPassed(l) ? "pass" : lvOpen(l) ? "" : "lk"}"><span class="hz">${["", "一", "二", "三", "四", "五", "六"][l]}</span><b>HSK ${l}</b><small>${lvPassed(l) ? "Đã vượt" : lvOpen(l) ? "Đang mở" : "Đang khóa"}</small></button>`).join("")}</div></div>`;
  if (!lvOpen(lv)) {
    $("path").innerHTML =
      `<div class="lockbox"><div class="lk hz">锁</div><h2>HSK ${lv} đang khóa</h2><p>Vượt ải cuối của HSK ${lv - 1}, tức bài thi thử đạt từ 60%, để mở lộ trình này. Các phần luyện tập, trò chơi và thi thử vẫn dùng tự do.</p><div class="cta2"><button class="btn p big" data-gotest="${lv - 1}">Thi ải cuối HSK ${lv - 1}</button><button class="btn big" data-golv="${lv - 1}">Quay lại HSK ${lv - 1}</button></div></div>`;
    $("pside").innerHTML = map;
    return;
  }
  const cur = st.findIndex((n) => !nodeDone(n));
  let h = "";
  TOP[lv].forEach((tp, ti) => {
    const ns = st.map((n, i) => ({ n, i })).filter((o) => o.n.ti === ti),
      dn = ns.filter((o) => nodeDone(o.n)).length;
    const ok = dn === ns.length,
      pct = Math.round((dn / ns.length) * 100),
      gl = ((tp.ws[0] && tp.ws[0].h) || "学")[0];
    h += `<div class="chap ${ok ? "ok" : ""}"><span class="chring" style="--p:${pct}"><i class="hz">${esc(gl)}</i>${ok ? "<em>✓</em>" : ""}</span><div class="chtx"><small class="chno">Chặng ${ti + 1} · ${tp.ws.length} từ</small><b>${esc(tp.t)}</b><span class="chdots" aria-label="${dn}/${ns.length} ải">${ns.map((o) => `<i class="${nodeDone(o.n) ? "on" : ""} ${o.n.type === "boss" ? "bs" : ""}"></i>`).join("")}<small>${dn}/${ns.length} ải</small></span></div></div>`;
    ns.forEach(({ n, i }) => {
      const sv = S.les[n.k] || 0,
        lock = !unlocked(lv, i),
        xo = Math.round(Math.sin(i * 1.2) * 110),
        stars = `<div class="stars">${[1, 2, 3].map((k) => STAR(sv >= k)).join("")}</div>`;
      if (n.type === "les")
        h += `<div class="node ${sv ? "done" : ""} ${lock ? "lock" : ""} ${i === cur ? "cur" : ""}" style="--x:${xo}">${i === cur ? '<div class="bub">Bắt đầu!</div>' : ""}<button class="n hz" data-i="${i}" aria-label="Bài ${n.i + 1}${lock ? " (đang khóa)" : ""}">${lock ? LOCK : BIGSTAR}</button>${stars}<b>Bài ${n.i + 1}</b><small class="hz">${n.ws
          .slice(0, 4)
          .map((w) => esc(w.h))
          .join(" · ")}</small>${(() => {
          const g = lessonGram(lv, n);
          return g.length ? `<small class="gchip">Ngữ pháp: ${esc(GR[lv][g[0]].t)}${g.length > 1 ? " +" + (g.length - 1) : ""}</small>` : "";
        })()}</div>`;
      else
        h +=
          `<div class="node boss ${sv ? "done" : ""} ${lock ? "lock" : ""} ${i === cur ? "cur" : ""}" style="--x:0">${i === cur ? '<div class="bub">Vượt ải!</div>' : ""}<button class="n hz" data-i="${i}" aria-label="Ải chặng ${ti + 1}${lock ? " (đang khóa)" : ""}">${lock ? LOCK : "关"}</button>${stars}<b>Ải chặng ${ti + 1}</b><small>12 câu · sai tối đa 2</small></div>` +
          cupNode(lv, ti);
    });
  });
  h += `<div class="node final ${cur < 0 ? "cur" : ""}" style="--x:0">${cur < 0 ? '<div class="bub">Ải cuối!</div>' : ""}<button class="n hz" data-gotest="${lv}">考</button><b>Ải cuối: Thi thử HSK ${lv}</b><small>${S.test[lv] != null ? "Điểm cao nhất " + S.test[lv] + "%" + (lvPassed(lv) ? " · Đã vượt" : "") : lv < 6 ? "Đạt 60% để mở HSK " + (lv + 1) : "Đạt 60% để hoàn thành lộ trình"}</small></div>`;
  $("path").innerHTML = h;
  const doneN = st.filter(nodeDone).length,
    starN = st.reduce((a, n) => a + (S.les[n.k] || 0), 0),
    nx = cur < 0 ? null : st[cur];
  const lines = [
    "Chào bạn! Mỗi chặng là một chủ đề, vượt hết ải nhỏ rồi đánh boss cuối chặng nhé.",
    "Mẹo: bấm vào thẻ từ để nghe trước khi làm bài.",
    "Sai cũng không sao, câu sai sẽ quay lại cuối bài để bạn sửa.",
  ];
  $("pside").innerHTML =
    `<div class="mascot"><svg><use href="#mascot"/></svg><div class="say">${cur < 0 ? "Bạn đã vượt hết các ải HSK " + lv + "! Còn ải cuối: bài thi thử." : lines[cur % 3]}</div></div>
 <div class="panel"><h3>Tiến độ HSK ${lv}</h3><div class="pbar"><i style="width:${(doneN / st.length) * 100}%"></i></div><p class="muted" style="margin:8px 0 0;font-size:14px">${doneN} / ${st.length} ải · ${starN} / ${st.length * 3} sao · ${W[lv].length} từ</p></div>
 ${nx ? `<div class="panel"><h3>${nx.type === "boss" ? "Ải chặng " + (nx.ti + 1) + ": " + esc(TOP[lv][nx.ti].t) : "Tiếp theo: chặng " + (nx.ti + 1) + ", bài " + (nx.i + 1)}</h3>${nx.type === "boss" ? `<p class="muted" style="margin:0">12 câu hỏi trộn từ cả ${nx.ws.length} từ của chặng. Sai quá 2 câu là phải làm lại.</p>` : `<div class="wlist">${nx.ws.map((w) => `<button data-say="${esc(w.h)}"><span class="hz">${esc(w.h)}</span><small>${esc(w.m)}</small></button>`).join("")}</div>`}<button class="btn p big" style="width:100%;justify-content:center;margin-top:12px" data-start="${cur}">${nx.type === "boss" ? "Vượt ải" : "Vào học"}</button></div>` : ""}${map}`;
}
function pathClick(e) {
  const gr = e.target.closest("[data-gogr]");
  if (gr) {
    location.hash = "ngu-phap";
    gRender(+gr.dataset.gogr);
    setTimeout(() => {
      const d = $("gdet");
      if (d && matchMedia("(max-width: 820px)").matches) d.scrollIntoView({ block: "start" });
    }, 60);
    return;
  }
  const g = e.target.closest("[data-gotest]");
  if (g) {
    const l = +g.dataset.gotest;
    if (l !== S.lv) setLv(l);
    location.hash = "kiem-tra";
    return;
  }
  const v = e.target.closest("[data-golv]");
  if (v) {
    setLv(+v.dataset.golv);
    return;
  }
  const s2 = e.target.closest("[data-start]");
  if (s2) {
    startLesson(S.lv, +s2.dataset.start);
    return;
  }
  const nd = e.target.closest(".node:not(.final)"),
    b = e.target.closest("button.n[data-i]") || (nd && nd.querySelector("button.n[data-i]"));
  if (!b) return;
  const i = +b.dataset.i;
  if (!unlocked(S.lv, i)) {
    toast("Hãy vượt ải trước đó để mở khóa");
    beep("no");
    return;
  }
  startLesson(S.lv, i);
}
$("path").onclick = pathClick;
$("pside").onclick = pathClick;

/* ================= lesson player ================= */
let L = null;
const toneK = (w) => {
  if ([...w.h].length !== 1) return -1;
  const m = [...w.p].filter((c) => T2[c]);
  return m.length === 1 ? T2[m[0]][1] : -1;
};
const plainPy = (p) =>
  p
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/v/g, "u")
    .replace(/[^a-z]/g, "");
const senOf = (w, lv) => {
  const c = (SEN[lv] || []).filter((s) => s[0].split(" ").includes(w.h));
  return c.length ? pick(c) : null;
};
/* mỗi bài một "phong cách" khác nhau để lộ trình không lặp */
const uniqPy = (ws) => {
  const seen = new Set();
  return shuf(ws)
    .filter((w) => {
      const k = plainPy(w.p);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, 4);
};
const PLAN = [
  { see: 3, mean: 3, tf: 2, listen: 1, py: 1, lmean: 1, tone: 1, fill: 1, type: 1 },
  { listen: 3, lmean: 3, tone: 2, py: 2, tf: 1, see: 1, mean: 1, fill: 1, type: 1 },
  { type: 3, fill: 3, mean: 2, py: 1, see: 1, listen: 1, tf: 1, lmean: 1, tone: 1 },
  { tf: 2, tone: 2, fill: 2, lmean: 2, type: 2, see: 1, mean: 1, listen: 1, py: 1 },
];
function planQs(ws, lv, pat) {
  const used = {},
    out = [];
  let prev = "";
  ws.forEach((w) => {
    let best = null,
      bs = 1e9;
    for (const t in pat) {
      if (!pat[t] || t === prev) continue;
      if (t === "tone" && toneK(w) < 0) continue;
      if (t === "fill" && !senOf(w, lv)) continue;
      const sc = (used[t] || 0) / pat[t] + Math.random() * 0.35;
      if (sc < bs) {
        bs = sc;
        best = t;
      }
    }
    best = best || "see";
    used[best] = (used[best] || 0) + 1;
    prev = best;
    out.push({ t: best, w });
  });
  return out;
}
const gramPh = (x) => /minh họa điểm ngữ pháp/.test(x.q[0]);
/* kiểu câu hỏi cho một điểm ngữ pháp: gq = chọn câu đúng, gm = nghe/đọc câu rồi chọn nghĩa */
const gramQ = (lv, k, imm) => {
  const x = GR[lv][k];
  if (imm) return gramPh(x) ? { t: "gm", k, e: 0 } : { t: "gq", k };
  return x.ex.length > 1 ? { t: "gm", k, e: 1 + Math.floor(Math.random() * (x.ex.length - 1)) } : { t: "gq", k };
};
function startLesson(lv, idx) {
  const node = stages(lv)[idx];
  let ws, qs;
  const sens = SEN[lv] || [];
  if (node.type === "boss") {
    ws = node.ws;
    qs = planQs(shuf(ws).slice(0, 10), lv, PLAN[3]);
    qs.splice(3, 0, { t: "match", ws: shuf(ws).slice(0, 4) });
    qs.splice(7, 0, { t: "lmatch", ws: uniqPy(ws) });
    qs.push({ t: "trans", s: pick(sens) }, { t: "order", s: pick(sens) });
  } else {
    ws = node.ws;
    const pat = PLAN[(node.i + node.ti) % 4];
    qs = planQs(shuf(ws), lv, pat);
    const mk = (node.i + node.ti) % 2 ? ["lmatch", "match"] : ["match", "lmatch"];
    const mw = (t) => (t === "lmatch" ? uniqPy(ws) : shuf(ws).slice(0, 4));
    qs.splice(3, 0, { t: mk[0], ws: mw(mk[0]) });
    if (ws.length > 6) qs.splice(8, 0, { t: mk[1], ws: mw(mk[1]) });
    const rel = sens.filter((s) => ws.some((w) => s[0].replace(/ /g, "").includes(w.h))),
      s1 = pick(rel.length ? rel : sens),
      s2 = pick(rel.length > 1 ? rel.filter((x) => x !== s1) : sens);
    qs.splice(Math.min(6, qs.length), 0, { t: "trans", s: s2 });
    qs.push({ t: "order", s: s1 });
    /* ngữ pháp: học từng điểm một, kiểm tra ngay; sau đó nhắc lại bằng một kiểu câu khác */
    const gks = lessonGram(lv, node);
    gks.forEach((k, j) => qs.splice(Math.min(qs.length, 6 + j * 3), 0, gramQ(lv, k, false)));
    const pre = [];
    gks.forEach((k) => pre.push({ t: "gx", k }, gramQ(lv, k, true)));
    qs = pre.concat(qs);
  }
  if (node.type === "boss")
    shuf(gramOf(lv, node.ti).filter((k) => !/minh họa điểm ngữ pháp/.test(GR[lv][k].q[0]))).slice(0, 2).forEach((k, j) => qs.splice(Math.min(qs.length, 4 + j * 5), 0, { t: "gq", k }));
  L = {
    lv,
    idx,
    node,
    boss: node.type === "boss",
    ws,
    qs,
    hearts: 3,
    mist: 0,
    combo: 0,
    best: 0,
    i: 0,
    okN: 0,
    total: qs.filter((q) => q.t !== "gx").length,
    mw: new Set(),
    mg: new Set(),
    quit: 0,
  };
  $("les").classList.remove("hide");
  document.body.style.overflow = "hidden";
  lesIntro();
}
function lesTop() {
  $("lesBar").style.width = (L.okN / L.total) * 100 + "%";
  $("lesHearts").innerHTML =
    HEART.repeat(Math.max(0, L.hearts)) +
    `<span class="lost">${HEART.repeat(3 - Math.max(0, L.hearts))}</span>`;
  $("lesCombo").textContent = "Liên tiếp ×" + L.combo;
  $("lesCombo").classList.toggle("hide", L.combo < 3);
}
function foot(st, html, btn) {
  $("lesFoot").className = "lesFoot " + (st || "");
  $("lesFb").innerHTML = html || "";
  $("lesGo").textContent = btn || "";
  $("lesGo").classList.toggle("hide", !btn);
}
function lesIntro() {
  lesTop();
  if (L.boss) {
    $("lesIn").innerHTML =
      `<div class="res"><svg class="pd"><use href="#mascot"/></svg><div class="seal2 hz">关</div><h2>Ải chặng ${L.node.ti + 1}</h2><p class="muted" style="max-width:46ch;margin:0">${esc(TOP[L.lv][L.node.ti].t)} · ${L.qs.length} câu hỏi trộn từ cả chặng. Bạn có 3 tim: sai quá 2 câu là phải đánh lại ải.</p></div>`;
    foot("", '<span class="muted" style="font-weight:600">Sẵn sàng chưa?</span>', "Vào ải");
    L.go = () => {
      L.i = 0;
      lesQ();
    };
    return;
  }
  $("lesIn").innerHTML =
    `<div class="lq">Chặng ${L.node.ti + 1}, bài ${L.node.i + 1}: làm quen ${L.ws.length} từ mới</div><p class="muted" style="margin:-6px 0 0">Bấm từng thẻ để nghe phát âm. Nhìn kỹ mặt chữ, rồi bắt đầu thử thách.</p><div class="intro">${L.ws.map((w) => `<button class="ic" data-say="${esc(w.h)}"><span class="hz">${esc(w.h)}</span><b>${esc(w.p)}</b><small>${esc(w.m)}</small>${hvOf(w.h) ? `<small class="hvt">${esc(hvOf(w.h))}</small>` : ""}</button>`).join("")}</div>`;
  foot(
    "",
    '<span class="muted" style="font-weight:600">Bạn có 3 trái tim. Sai 3 lần sẽ phải làm lại.</span>',
    lessonGram(L.lv, L.node).length ? "Tiếp: ngữ pháp bài này" : "Bắt đầu thử thách",
  );
  L.go = () => {
    L.i = 0;
    lesQ();
  };
}
function lesQ() {
  lesTop();
  if (L.i >= L.qs.length) return lesEnd(true);
  const q = L.qs[L.i];
  L.lock = false;
  foot("", "", "");
  const box = $("lesIn");
  const opt = (arr, lab, hz) =>
    `<div class="lopts">${arr.map((o, k) => `<button class="lo" data-k="${k}"><kbd>${k + 1}</kbd><span class="${hz ? "hz big" : ""}">${lab(o)}</span></button>`).join("")}</div>`;
  const TN = ["Thanh 1 · ngang", "Thanh 2 · lên", "Thanh 3 · xuống rồi lên", "Thanh 4 · xuống"],
    TS = ["ā", "á", "ǎ", "à"];
  if (q.t === "gx") {
    const x = GR[L.lv][q.k],
      ks = L.qs.filter((z) => z.t === "gx").map((z) => z.k),
      j = ks.indexOf(q.k);
    box.innerHTML =
      `<div class="lq">Ngữ pháp mới${ks.length > 1 ? " · " + (j + 1) + "/" + ks.length : ""}</div><div class="lgram"><b>${esc(x.t)}</b><div class="gf">${x.f.map((p) => `<span>${esc(p)}</span>`).join("")}</div><p>${esc(x.d)}</p></div>` +
      `<div class="gexs">${x.ex.map((e) => `<button class="gex" data-say="${esc(e[0])}"><span class="hz">${esc(e[0])}</span><i>${esc(e[1])}</i><em>${esc(e[2])}</em></button>`).join("")}</div>`;
    foot("", '<span class="muted" style="font-weight:600">Bấm từng câu để nghe. Có câu hỏi kiểm tra ngay sau đây.</span>', "Thử ngay");
    L.go = () => {
      L.i++;
      lesQ();
    };
    return;
  }
  if (q.t === "gm") {
    const x = GR[L.lv][q.k],
      e = x.ex[q.e || 0];
    if (!q.o) {
      const pool = [];
      GR[L.lv].forEach((y, i) => {
        if (i !== q.k) y.ex.forEach((z) => z[2] !== e[2] && pool.push(z[2]));
      });
      const ds = shuf(pool)
        .slice(0, 40)
        .sort((a, b) => Math.abs(a.length - e[2].length) - Math.abs(b.length - e[2].length))
        .slice(0, 2);
      q.o = shuf([{ t: e[2], c: true }, ...ds.map((t) => ({ t, c: false }))]);
      q.a = q.o.findIndex((z) => z.c);
    }
    box.innerHTML =
      `<div class="lq">Ngữ pháp: ${esc(x.t)}</div><div class="fillc"><button class="gex" data-say="${esc(e[0])}"><span class="hz">${esc(e[0])}</span><i>bấm để nghe</i></button><div style="font-weight:600;margin-top:6px">Câu này nghĩa là gì?</div></div>` +
      opt(q.o, (z) => esc(z.t), false);
    box.querySelectorAll(".lo").forEach((b) => (b.onclick = () => answer(+b.dataset.k === q.a, b, q)));
    return;
  }
  if (q.t === "gq") {
    const x = GR[L.lv][q.k];
    if (!q.o) {
      q.o = shuf(x.q[1].map((t, i) => ({ t, c: i === 0 })));
      q.a = q.o.findIndex((z) => z.c);
    }
    box.innerHTML = `<div class="lq">Ngữ pháp: ${esc(x.t)}</div><div class="fillc"><div style="font-size:18px;font-weight:600;line-height:1.5">${esc(x.q[0])}</div></div>` + opt(q.o, (z) => esc(z.t), q.o.some((z) => /[一-鿿]/.test(z.t)) && !q.o.some((z) => /[a-zà-ỹ]{3}/i.test(z.t)));
    box.querySelectorAll(".lo").forEach((b) => (b.onclick = () => answer(+b.dataset.k === q.a, b, q)));
    return;
  }
  if (q.w && ["tf", "lmean", "tone", "fill", "type"].includes(q.t)) {
    const w = q.w,
      pool = W[L.lv];
    if (q.t === "tf") {
      if (q.v == null) {
        q.v = Math.random() < 0.5;
        q.shown = q.v ? w.m : pick(pool.filter((x) => x.m !== w.m)).m;
      }
      q.o = ["Đúng", "Sai"];
      q.a = q.v ? 0 : 1;
      box.innerHTML = `<div class="lq">Đúng hay sai?</div><div class="tfcard"><button class="spk" data-say="${esc(w.h)}" aria-label="Nghe">${IC.spk}</button><span class="hz">${esc(w.h)}</span><span class="eq">=</span><b>${esc(q.shown)}</b></div><div class="lopts tf">${q.o.map((o, k) => `<button class="lo ${k ? "no2" : "ok2"}" data-k="${k}"><kbd>${k + 1}</kbd><span>${k ? "✗" : "✓"} ${o}</span></button>`).join("")}</div>`;
    }
    if (q.t === "lmean") {
      q.o = mc(w, pool, "m");
      q.a = q.o.indexOf(w);
      box.innerHTML =
        `<div class="lq">Nghe và chọn nghĩa đúng</div><div class="lbig"><button class="spk xl" data-say="${esc(w.h)}" aria-label="Nghe">${IC.spk}</button><button class="spk" data-say="${esc(w.h)}" data-r=".55" aria-label="Nghe chậm">${IC.slow}</button><span class="muted">Không nhìn chữ, chỉ nghe thôi!</span></div>` +
        opt(q.o, (x) => esc(x.m));
      setTimeout(() => say(w.h), 300);
    }
    if (q.t === "tone") {
      q.o = [0, 1, 2, 3];
      q.a = toneK(w);
      box.innerHTML =
        `<div class="lq">Chữ này đọc thanh mấy?</div><div class="lbig"><button class="spk xl" data-say="${esc(w.h)}" aria-label="Nghe">${IC.spk}</button><span class="hz">${esc(w.h)}</span><span class="pyplain">${esc(plainPy(w.p))}</span></div>` +
        opt(q.o, (k) => `<span class="tmk">${TS[k]}</span> ${TN[k]}`);
      setTimeout(() => say(w.h), 300);
    }
    if (q.t === "fill") {
      if (!q.s) q.s = senOf(w, L.lv);
      const src = L.ws.length >= 4 ? L.ws : pool;
      let o = mc(w, src, "h");
      if (o.length < 4) o = mc(w, pool, "h");
      q.o = o;
      q.a = o.indexOf(w);
      const toks = q.s[0]
        .split(" ")
        .map((t) => (t === w.h ? '<span class="blank">？</span>' : esc(t)))
        .join("");
      box.innerHTML =
        `<div class="lq">Điền từ còn thiếu</div><div class="fillc"><div class="hz">${toks}</div><small>${esc(q.s[2])}</small></div>` +
        opt(q.o, (x) => esc(x.h), 1);
    }
    if (q.t === "type") {
      box.innerHTML = `<div class="lq">Gõ pinyin của từ này</div><div class="lbig"><button class="spk" data-say="${esc(w.h)}" aria-label="Nghe">${IC.spk}</button><span class="hz">${esc(w.h)}</span><span class="muted" style="font-size:18px">${esc(w.m)}</span></div><input id="tin" class="tin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ không dấu, ví dụ: nihao"><p class="muted" style="margin:0;font-size:14px">Không cần gõ dấu thanh. Bấm Enter để kiểm tra.</p>`;
      const inp = $("tin");
      setTimeout(() => inp.focus(), 50);
      foot("", "", "Kiểm tra");
      L.go = () => {
        if (!inp.value.trim()) {
          inp.focus();
          return;
        }
        const ok = plainPy(inp.value) === plainPy(w.p);
        inp.classList.add(ok ? "ok" : "no");
        inp.disabled = true;
        answer(ok, null, q);
      };
      return;
    }
    box.querySelectorAll(".lo").forEach((b) => (b.onclick = () => answer(+b.dataset.k === q.a, b, q)));
    return;
  }
  if (q.t === "trans") {
    if (!q.o) {
      const others = shuf((SEN[L.lv] || []).filter((x) => x !== q.s))
        .slice(0, 3)
        .map((x) => x[2]);
      q.o = shuf([q.s[2], ...others]);
    }
    q.a = q.o.indexOf(q.s[2]);
    box.innerHTML =
      `<div class="lq">Câu này nghĩa là gì?</div><div class="fillc"><div class="lbig" style="gap:12px"><button class="spk" data-say="${esc(q.s[0].replace(/ /g, ""))}" aria-label="Nghe">${IC.spk}</button><span class="hz" style="font-size:clamp(26px,4vw,34px)">${esc(q.s[0].replace(/ /g, ""))}</span></div><small>${esc(q.s[1])}</small></div>` +
      opt(q.o, (x) => esc(x));
    box.querySelectorAll(".lo").forEach((b) => (b.onclick = () => answer(+b.dataset.k === q.a, b, q)));
    setTimeout(() => say(q.s[0].replace(/ /g, "")), 300);
    return;
  }
  if (q.w) {
    const w = q.w,
      pool = W[L.lv];
    if (q.t === "py") {
      q.o = pyOpts(w, pool);
      q.a = q.o.indexOf(w.p);
    } else {
      q.o = mc(w, pool, q.t === "see" ? "m" : "h");
      q.a = q.o.indexOf(w);
    }
    if (q.t === "see")
      box.innerHTML =
        `<div class="lq">Chữ này nghĩa là gì?</div><div class="lbig"><button class="spk" data-say="${esc(w.h)}" aria-label="Nghe">${IC.spk}</button><span class="hz">${esc(w.h)}</span></div>` +
        opt(q.o, (x) => esc(x.m));
    if (q.t === "mean")
      box.innerHTML =
        `<div class="lq">Chọn chữ Hán có nghĩa «${esc(w.m)}»</div>` + opt(q.o, (x) => esc(x.h), 1);
    if (q.t === "listen") {
      box.innerHTML =
        `<div class="lq">Nghe và chọn chữ đúng</div><div class="lbig"><button class="spk xl" data-say="${esc(w.h)}" aria-label="Nghe">${IC.spk}</button><button class="spk" data-say="${esc(w.h)}" data-r=".55" aria-label="Nghe chậm">${IC.slow}</button></div>` +
        opt(q.o, (x) => esc(x.h), 1);
      setTimeout(() => say(w.h), 300);
    }
    if (q.t === "py")
      box.innerHTML =
        `<div class="lq">Pinyin nào đúng? Chú ý dấu thanh!</div><div class="lbig"><span class="hz">${esc(w.h)}</span><span class="muted" style="font-size:18px">${esc(w.m)}</span></div>` +
        opt(q.o, (x) => esc(x));
    box.querySelectorAll(".lo").forEach((b) => (b.onclick = () => answer(+b.dataset.k === q.a, b, q)));
    return;
  }
  if (q.t === "match" || q.t === "lmatch") {
    const A = shuf(q.ws),
      B = shuf(q.ws),
      lm = q.t === "lmatch";
    box.innerHTML = `<div class="lq">${lm ? "Nghe rồi ghép với chữ Hán" : "Ghép chữ với nghĩa đúng"}</div><div class="mgrid"><div>${A.map((w, k) => (lm ? `<button class="mt snd" data-h="${esc(w.h)}" data-s="l" aria-label="Âm thanh ${k + 1}">${IC.spk}<b>${k + 1}</b></button>` : `<button class="mt hz" data-h="${esc(w.h)}" data-s="l">${esc(w.h)}</button>`)).join("")}</div><div>${B.map((w) => (lm ? `<button class="mt hz" data-h="${esc(w.h)}" data-s="r" style="font-size:24px">${esc(w.h)}</button>` : `<button class="mt" data-h="${esc(w.h)}" data-s="r">${esc(w.m)}</button>`)).join("")}</div></div>`;
    let sel = null,
      left = q.ws.length,
      err = 0;
    box.querySelectorAll(".mt").forEach(
      (b) =>
        (b.onclick = () => {
          if (L.lock) return;
          /* bài nghe-ghép: các ô phải cùng một giọng, nên dùng giọng máy cho tất cả (nếu máy có giọng tiếng Trung) */
          if (b.dataset.s === "l") say(b.dataset.h, 0, lm ? "tts" : undefined);
          if (!sel || sel.dataset.s === b.dataset.s) {
            if (sel) sel.classList.remove("sel");
            sel = b;
            b.classList.add("sel");
            return;
          }
          if (sel.dataset.h === b.dataset.h) {
            [sel, b].forEach((x) => {
              x.classList.remove("sel");
              x.classList.add("done");
            });
            sel = null;
            if (--left === 0) answer(err < 2, null, q, err);
            else beep("ok");
          } else {
            err++;
            const s = sel;
            sel = null;
            [s, b].forEach((x) => x.classList.add("bad"));
            beep("no");
            setTimeout(() => [s, b].forEach((x) => x.classList.remove("bad", "sel")), 420);
          }
        }),
    );
    return;
  }
  if (q.t === "order") {
    const toks = q.s[0].split(" ").map((x, i) => ({ x, i }));
    let A = [],
      B = shuf(toks);
    if (B.length > 1 && B.every((v, i) => v.i === i)) B.reverse();
    const r = () => {
      box.innerHTML = `<div class="lq">Sắp xếp thành câu: «${esc(q.s[2])}»</div><div class="line hz">${A.map((t, k) => `<button class="tok" data-a="${k}">${esc(t.x)}</button>`).join("")}</div><div class="pick hz">${B.map((t, k) => `<button class="tok" data-b="${k}">${esc(t.x)}</button>`).join("")}</div>`;
      box.querySelectorAll("[data-b]").forEach(
        (b) =>
          (b.onclick = () => {
            if (L.lock) return;
            const t = B.splice(+b.dataset.b, 1)[0];
            A.push(t);
            say(t.x);
            r();
          }),
      );
      box.querySelectorAll("[data-a]").forEach(
        (b) =>
          (b.onclick = () => {
            if (L.lock) return;
            B.push(A.splice(+b.dataset.a, 1)[0]);
            r();
          }),
      );
      if (!L.lock) {
        foot("", "", B.length ? "" : "Kiểm tra");
        L.go = () => answer(A.map((t) => t.x).join("") === q.s[0].replace(/ /g, ""), null, q);
      }
    };
    r();
  }
}
function answer(ok, b, q, err) {
  if (L.lock) return;
  L.lock = true;
  const bs = $("lesIn").querySelectorAll(".lo");
  if (b) b.classList.add(ok ? "ok" : "no");
  if (!ok && q.a != null && bs[q.a]) bs[q.a].classList.add("ok");
  if ((q.t === "gq" || q.t === "gm") && ok) {
    S.gok[L.lv + "-" + q.k] = 1;
    save();
  }
  const w = q.w,
    info = q.t === "gm"
      ? `<span class="hz">${esc(GR[L.lv][q.k].ex[q.e || 0][0])}</span> · ${esc(GR[L.lv][q.k].ex[q.e || 0][2])}`
      : q.t === "gq"
      ? `<span class="${/[一-鿿]/.test(q.o[q.a].t) ? "hz" : ""}">${esc(q.o[q.a].t)}</span>`
      : w
      ? `<span class="hz">${esc(w.h)}</span> ${esc(w.p)} · ${esc(w.m)}`
      : q.s
        ? `<span class="hz">${esc(q.s[0].replace(/ /g, ""))}</span> · ${esc(q.s[1])}`
        : "";
  if (ok) {
    L.okN++;
    L.combo++;
    L.best = Math.max(L.best, L.combo);
    beep("ok");
    foot(
      "ok",
      `<b>${pick(["Tuyệt vời!", "Chính xác!", "Giỏi quá!", "太棒了! Quá đỉnh!", "Đúng rồi!"])}</b><div>${info}</div>`,
      "Tiếp tục",
    );
    if (w) say(w.h);
  } else {
    L.combo = 0;
    L.mist++;
    L.hearts--;
    beep("no");
    if (q.w) {
      miss(q.w);
      L.mw.add(q.w);
    } else if (q.k != null) L.mg.add(q.k);
    L.qs.push(q);
    foot(
      "no",
      `<b>${q.t.endsWith("match") ? "Ghép sai " + err + " lần" : "Chưa đúng"}</b><div>${info ? "Đáp án: " + info : "Câu này sẽ quay lại cuối bài."}</div>${q.k != null ? `<div class="gwhy">${esc(GR[L.lv][q.k].d)}</div>` : ""}`,
      L.hearts > 0 ? "Đã hiểu" : "Xem kết quả",
    );
  }
  lesTop();
  L.go = () => {
    clearTimeout(AT);
    if (L.hearts <= 0) return lesEnd(false);
    L.i++;
    lesQ();
  };
  const myL = L,
    myI = L.i;
  autoNext(() => {
    if (L === myL && L.i === myI && L.lock && L.hearts > 0) L.go();
  }, ok);
}
function lesEnd(win) {
  const key = L.node.k;
  if (win) {
    const st = L.mist === 0 ? 3 : L.mist <= 2 ? 2 : 1;
    S.les[key] = Math.max(S.les[key] || 0, st);
    L.ws.forEach((w) => {
      S.box[w.h] = Math.max(S.box[w.h] || 0, st === 3 ? 2 : 1);
      if (!S.due[w.h]) S.due[w.h] = today0() + 864e5;
    });
    const xp = (L.boss ? 30 : 10) + st * 5;
    gain(xp);
    beep("win");
    const cp = L.boss ? cupOf(L.lv, L.node.ti) : null;
    $("lesIn").innerHTML =
      `<div class="res">${cp ? `<div class="cupwin t-${cp.t}"><div class="rays"></div>${cupSvg()}<i class="sp" style="--l:8%;--t:22%">★</i><i class="sp" style="--l:86%;--t:16%;--d:.5s">★</i><i class="sp" style="--l:14%;--t:72%;--d:1s">✦</i><i class="sp" style="--l:82%;--t:68%;--d:1.4s">✦</i></div><span class="tier t-${cp.t}">${CUPN[cp.t]}</span><h2>Bạn nhận cúp chặng ${L.node.ti + 1}!</h2><p class="muted" style="margin:0">${esc(TOP[L.lv][L.node.ti].t)} · ${cp.s} / ${cp.m} sao cả chặng${cp.t !== "g" ? " · làm lại các bài để nâng lên " + (cp.t === "b" ? "cúp bạc" : "cúp vàng") : ""}</p>` : `<svg class="pd"><use href="#mascot"/></svg><div class="seal2 hz">${st === 3 ? "优" : st === 2 ? "良" : "过"}</div><h2>${st === 3 ? "Hoàn hảo!" : st === 2 ? "Làm tốt lắm!" : "Hoàn thành bài!"}</h2>`}<div class="bigstars">${[1, 2, 3].map((k) => STAR(st >= k)).join("")}</div><div class="rstats"><div><b>+${xp}</b><span>XP</span></div><div><b>${Math.round((L.total / (L.total + L.mist)) * 100)}%</b><span>chính xác</span></div><div><b>${L.best}</b><span>đúng liên tiếp</span></div></div>${st < 3 ? '<p class="muted">Làm lại không sai câu nào để đạt 3 sao.</p>' : ""}</div>`;
    {const g=stkGive();$('lesIn').querySelector('.res').insertAdjacentHTML('beforeend',`<div class="stkwin"><span class="stki">${stkSvg(g.t)}</span><div><small>${g.nw?'Sticker mới!':'Thêm một sticker'}</small><b>${g.t.n}</b></div></div>`)}
    {
      const gks = L.boss ? [] : lessonGram(L.lv, L.node),
        mw = [...L.mw],
        mg = [...L.mg];
      let h = "";
      if (mw.length)
        h += `<div class="rvb"><b>Từ cần ôn thêm</b><div>${mw.map((w) => `<button class="rvw" data-say="${esc(w.h)}"><span class="hz">${esc(w.h)}</span> ${esc(w.p)} · ${esc(w.m)}</button>`).join("")}</div><small>Các từ này đã được ghi vào danh sách từ hay sai để ôn lại.</small></div>`;
      if (gks.length)
        h += `<div class="rvb"><b>Ngữ pháp đã học</b><div>${gks.map((k) => `<span class="rvg${mg.includes(k) ? " bad" : ""}">${mg.includes(k) ? "! " : "✓ "}${esc(GR[L.lv][k].t)}</span>`).join("")}</div>${mg.length ? "<small>Điểm có dấu ! bạn làm sai: xem lại ở mục Ngữ pháp.</small>" : ""}</div>`;
      if (h) $("lesIn").querySelector(".res").insertAdjacentHTML("beforeend", h);
    }
    $("lesBar").style.width = "100%";
    foot("ok", "", "Tiếp tục");
    L.go = closeLes;
  } else {
    beep("no");
    $("lesIn").innerHTML =
      `<div class="res"><svg class="pd"><use href="#mascot"/></svg><h2>${L.boss ? "Chưa qua ải!" : "Hết tim rồi!"}</h2><p class="muted" style="max-width:44ch">Đừng nản: mỗi lần sai là một lần nhớ lâu hơn. Xem lại thẻ từ mới rồi thử lại nhé.</p><div class="intro" style="width:100%">${L.ws.map((w) => `<button class="ic" data-say="${esc(w.h)}"><span class="hz">${esc(w.h)}</span><b>${esc(w.p)}</b><small>${esc(w.m)}</small></button>`).join("")}</div></div>`;
    foot("no", "", "Thử lại");
    L.go = () => startLesson(L.lv, L.idx);
  }
}
function closeLes() {
  $("les").classList.add("hide");
  document.body.style.overflow = "";
  L = null;
  pathRender();
  home();
}
$("lesGo").onclick = () => {
  if (L && L.go) L.go();
};
$("lesX").onclick = () => {
  if (!L) return;
  if (L.i === 0 || L.quit || ($("lesGo").textContent === "Tiếp tục" && L.i >= L.qs.length)) {
    closeLes();
    return;
  }
  L.quit = 1;
  toast("Bấm ✕ lần nữa để thoát (tiến độ bài sẽ mất)");
  setTimeout(() => {
    if (L) L.quit = 0;
  }, 3000);
};
addEventListener("keydown", (e) => {
  if (!L || $("les").classList.contains("hide")) return;
  if (e.key === "Enter" && !$("lesGo").classList.contains("hide")) {
    e.preventDefault();
    $("lesGo").click();
    return;
  }
  if (/^[1-4]$/.test(e.key)) {
    const b = $("lesIn").querySelectorAll(".lo")[+e.key - 1];
    if (b) b.click();
  }
  if (e.key === "Escape") $("lesX").click();
});
