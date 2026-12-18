/* Thi thử: đề nhanh và đề chuẩn HSK.
   Các tệp trong js/ dùng chung tên biến với nhau và phải nạp đúng thứ tự số trong index.html. */

/* ================= mock tests ================= */
let T = null,
  tIv = 0,
  tKind = "q";
/* đề nhanh cấp 1–2 có phần pinyin; đề chuẩn và mọi đề từ cấp 3 có phần Viết */
const SECN = (lv, kind) => ["Nghe", "Đọc hiểu", lv >= 3 || kind === "f" ? "Viết" : "Ngữ âm"];
/* cấu trúc đề chuẩn HSK 3.0 (từ 13/12/2026): số câu từng phần, thời gian (phút), thang điểm.
   Cấp 1 chỉ nghe + đọc; từ cấp 2 có phần viết; cấp 5–6 chỉ 2 bài viết dài (dạng bài viết ở cấp 5–6 trang mô phỏng) */
const FULL = {
  1: { n: [20, 20, 0], min: 35, max: 200 },
  2: { n: [25, 25, 10], min: 55, max: 300 },
  3: { n: [30, 30, 10], min: 78, max: 300 },
  4: { n: [32, 32, 6], min: 80, max: 300 },
  5: { n: [35, 35, 2], min: 100, max: 300 },
  6: { n: [40, 40, 2], min: 115, max: 300 },
};
function testHome() {
  if (T && !T.done && T.lv === S.lv) return;
  clearInterval(tIv);
  T = null;
  const lv = S.lv,
    F = FULL[lv],
    full = tKind === "f",
    min = full ? F.min : lv <= 2 ? 15 : 25;
  $("tBox").innerHTML =
    `<div class="vh"><div><h1>Thi thử HSK ${lv}</h1><p>Đề được tạo ngẫu nhiên từ từ vựng, mẫu câu và bài đọc của cấp này, mỗi lần làm là một đề mới. Không hiện đáp án cho đến khi nộp bài.</p></div></div><div class="hsknote" role="note"><b>Đề theo HSK 3.0</b> (đề cương 2025, kỳ thi HSK 1–6 từ 13/12/2026). Đề chuẩn mô phỏng số câu, thời gian và thang điểm của đề mới; điểm phần viết chỉ là ước tính. Thi nói luyện ở mục Luyện nói › Thi nói.</div>
<div class="tstart"><div class="tcover"><h2>Đề thi thử HSK ${lv}</h2><div class="seg tkind" id="tKind"><button data-k="q" aria-pressed="${!full}">Đề nhanh · 27 câu</button><button data-k="f" aria-pressed="${full}">Đề chuẩn HSK ${lv}</button></div>
<div class="tparts">${full ? `<div><span>Phần 1 · Nghe</span><b>${F.n[0]} câu</b></div><div><span>Phần 2 · Đọc hiểu</span><b>${F.n[1]} câu</b></div>${F.n[2] ? `<div><span>Phần 3 · Viết</span><b>${F.n[2]} câu</b></div>` : ""}<div><span>Thời gian</span><b>${min} phút</b></div><div><span>Thang điểm</span><b>${F.max} · đạt từ ${F.max * 0.6}</b></div>` : `<div><span>Phần 1 · Nghe</span><b>10 câu</b></div><div><span>Phần 2 · Đọc hiểu</span><b>12 câu</b></div><div><span>Phần 3 · ${lv >= 3 ? "Viết (sắp xếp câu)" : "Ngữ âm (pinyin)"}</span><b>5 câu</b></div><div><span>Thời gian</span><b>${min} phút</b></div>`}</div><p style="margin:0;opacity:.9">${full ? `Số câu, số phần và thời gian theo đề HSK ${lv} thật${STD === "3" ? " (chuẩn 3.0)" : ""}; mỗi phần tính 100 điểm.` : "Đạt từ 60% trở lên là qua."} Nên làm ở nơi yên tĩnh và bật loa.</p><button class="btn w big" id="tGo" style="justify-self:start">Bắt đầu làm bài</button></div>
<div><h3 style="font-size:19px;font-weight:800;margin-bottom:10px">Kết quả của bạn</h3><div class="tlvls">${LVS.map((l) => `<button class="tl" data-l="${l}" aria-pressed="${l === lv}"><b>HSK ${l}</b><small>${S.test[l] != null ? "Cao nhất: " + S.test[l] + "% " + (S.test[l] >= 60 ? "· Đạt" : "· Chưa đạt") : "Chưa thi"}${(S.testF || {})[l] != null ? "<br>Đề chuẩn: " + S.testF[l] + "/" + FULL[l].max : ""}</small></button>`).join("")}</div>
<div class="panel" style="margin-top:12px"><h3>Mẹo làm bài</h3><ul style="margin:0;padding-left:20px;display:grid;gap:6px;font-size:15px"><li>Phần nghe: đọc trước các lựa chọn, rồi mới bấm nghe.</li><li>Có thể nghe lại, nhưng thi thật chỉ nghe 2 lần, hãy tập nghe tối đa 2 lần.</li><li>Phần đọc: đọc câu hỏi trước, rồi tìm thông tin trong đoạn văn.</li><li>Dùng phím 1–4 để chọn nhanh, phím mũi tên để chuyển câu.</li></ul></div></div></div>`;
}
$("tBox").onclick = (e) => {
  const t = e.target;
  const tk = t.closest("#tKind button");
  if (tk) {
    tKind = tk.dataset.k;
    testHome();
    return;
  }
  if (t.closest("#tGo")) return testStart();
  const l = t.closest(".tl");
  if (l) {
    setLv(+l.dataset.l);
    return;
  }
  const n = t.closest("[data-j]");
  if (n) {
    T.i = +n.dataset.j;
    tRender();
    return;
  }
  if (t.closest("#tPrev")) {
    T.i--;
    tRender();
    return;
  }
  if (t.closest("#tNext")) {
    T.i++;
    tRender();
    return;
  }
  if (t.closest("#tSub")) {
    const un = T.qs.filter((q, i) => !tAnswered(i)).length;
    const b = t.closest("#tSub");
    if (un && !b.dataset.c) {
      b.dataset.c = 1;
      b.textContent = `Còn ${un} câu chưa làm, bấm lần nữa để nộp`;
      return;
    }
    return tSubmit();
  }
  if (t.closest("#tAgain")) return testStart();
  const gl = t.closest("[data-golv]");
  if (gl) {
    T = null;
    setLv(+gl.dataset.golv);
    location.hash = "bai-hoc";
    return;
  }
  if (t.closest("#tBack")) {
    T = null;
    testHome();
    return;
  }
  const o = t.closest(".lo[data-o]");
  if (o && T && !T.done) {
    T.ans[T.i] = +o.dataset.o;
    tRender();
    return;
  }
  const q = T && T.qs[T.i];
  if (q && q.ord) {
    const ob = T.ord[T.i];
    const bb = t.closest("[data-b]"),
      ba = t.closest("[data-a]");
    if (bb) {
      const x = ob.B.splice(+bb.dataset.b, 1)[0];
      ob.A.push(x);
      tRender();
    }
    if (ba) {
      ob.B.push(ob.A.splice(+ba.dataset.a, 1)[0]);
      tRender();
    }
  }
};
const tAnswered = (i) =>
  T.qs[i].ord ? T.ord[i].B.length === 0 : T.qs[i].inp ? !!String(T.ans[i] || "").trim() : T.ans[i] != null;
function testStart() {
  const lv = S.lv,
    ws = W[lv];
  if (tKind === "f") return testBegin(lv, fullQs(lv), FULL[lv].min, "f");
  const qs = [];
  shuf(ws)
    .slice(0, 5)
    .forEach((w) => {
      const o = mc(w, ws, "h");
      qs.push({
        sec: 0,
        say: w.h,
        p: "Nghe và chọn chữ Hán đúng",
        o: o.map((x) => x.h),
        hz: 1,
        a: o.indexOf(w),
        exp: `${w.h} ${w.p} · ${w.m}`,
        w,
      });
    });
  shuf(SEN[lv])
    .slice(0, 5)
    .forEach((s) => {
      const o = shuf([s, ...shuf(SEN[lv].filter((x) => x !== s)).slice(0, 3)]);
      qs.push({
        sec: 0,
        say: s[0],
        p: "Nghe câu và chọn nghĩa đúng",
        o: o.map((x) => x[2]),
        a: o.indexOf(s),
        exp: `${s[0].replace(/ /g, "")} · ${s[2]}`,
      });
    });
  shuf(ws)
    .slice(0, 5)
    .forEach((w) => {
      const o = mc(w, ws, "m");
      qs.push({
        sec: 1,
        big: w.h,
        p: "Chữ này có nghĩa là gì?",
        o: o.map((x) => x.m),
        a: o.indexOf(w),
        exp: `${w.h} ${w.p} · ${w.m}`,
        w,
      });
    });
  const allTok = [
    ...new Set([
      ...Object.values(SEN)
        .flat()
        .flatMap((x) => x[0].split(" ")),
      ...ws.map((w) => w.h),
    ]),
  ];
  shuf(SEN[lv].filter((s) => s[0].split(" ").length >= 4))
    .slice(0, 3)
    .forEach((s) => {
      const tk = s[0].split(" "),
        bi = 1 + Math.floor(Math.random() * (tk.length - 1)),
        cor = tk[bi],
        o = shuf([cor, ...shuf(allTok.filter((x) => x !== cor && !tk.includes(x))).slice(0, 3)]);
      qs.push({
        sec: 1,
        p: "Chọn từ thích hợp điền vào chỗ trống",
        big2: tk.map((x, i) => (i === bi ? "（　　）" : x)).join(""),
        o,
        hz: 1,
        a: o.indexOf(cor),
        exp: `${s[0].replace(/ /g, "")} · ${s[2]}`,
      });
    });
  shuf(RD[lv])
    .slice(0, 2)
    .forEach((r) =>
      r.q.forEach((q) => {
        const o = shuf(q[2]);
        qs.push({ sec: 1, pas: r.z, p: q[0], p2: q[1], o, hz: 1, a: o.indexOf(q[2][0]), exp: q[2][0] });
      }),
    );
  if (lv >= 3)
    shuf(SEN[lv])
      .slice(0, 5)
      .forEach((s) =>
        qs.push({
          sec: 2,
          ord: s,
          p: "Sắp xếp các từ thành câu hoàn chỉnh",
          exp: `${s[0].replace(/ /g, "")} · ${s[2]}`,
        }),
      );
  else
    shuf(ws)
      .slice(0, 5)
      .forEach((w) => {
        const o = pyOpts(w, ws);
        qs.push({
          sec: 2,
          big: w.h,
          p: "Chọn pinyin đúng (chú ý dấu thanh)",
          o,
          a: o.indexOf(w.p),
          exp: `${w.h} ${w.p} · ${w.m}`,
          w,
        });
      });
  testBegin(lv, qs, lv <= 2 ? 15 : 25, "q");
}
function testBegin(lv, qs, min, kind) {
  T = { lv, qs, kind, ans: {}, ord: {}, i: 0, done: false, end: Date.now() + min * 60000 };
  qs.forEach((q, i) => {
    if (q.ord) {
      let B = shuf(q.ord[0].split(" "));
      if (B.join("") === q.ord[0].replace(/ /g, "")) B.reverse();
      T.ord[i] = { A: [], B };
    }
  });
  clearInterval(tIv);
  tIv = setInterval(tTick, 1000);
  tRender();
  $("tBox").scrollIntoView();
}
function fullQs(lv) {
  const ws = W[lv],
    sens = SEN[lv],
    F = FULL[lv],
    qs = [];
  const cyc = (a) => {
    let i = 0,
      b = shuf(a);
    return () => {
      if (i >= b.length) {
        b = shuf(a);
        i = 0;
      }
      return b[i++];
    };
  };
  const nw = cyc(ws),
    ns = cyc(sens),
    ns4 = cyc(sens.filter((s) => s[0].split(" ").length >= 4)),
    ex = (w) => `${w.h} ${w.p} · ${w.m}`,
    exs = (s) => `${s[0].replace(/ /g, "")} · ${s[2]}`;
  const allTok = [
    ...new Set([
      ...Object.values(SEN)
        .flat()
        .flatMap((x) => x[0].split(" ")),
      ...ws.map((w) => w.h),
    ]),
  ];
  const senMean = (sec, listen) => {
    const s = ns(),
      o = shuf([s, ...shuf(sens.filter((x) => x !== s)).slice(0, 3)]);
    return Object.assign(
      {
        sec,
        p: listen ? "Nghe câu và chọn nghĩa đúng" : "Câu này nghĩa là gì?",
        o: o.map((x) => x[2]),
        a: o.indexOf(s),
        exp: exs(s),
      },
      listen ? { say: s[0] } : { big2: s[0].replace(/ /g, "") },
    );
  };
  const Lq = [
    () => {
      const w = nw(),
        o = mc(w, ws, "h");
      return {
        sec: 0,
        say: w.h,
        p: "Nghe và chọn chữ Hán đúng",
        o: o.map((x) => x.h),
        hz: 1,
        a: o.indexOf(w),
        exp: ex(w),
        w,
      };
    },
    () => {
      const w = nw(),
        o = mc(w, ws, "m");
      return {
        sec: 0,
        say: w.h,
        p: "Nghe và chọn nghĩa đúng",
        o: o.map((x) => x.m),
        a: o.indexOf(w),
        exp: ex(w),
        w,
      };
    },
    () => senMean(0, 1),
  ];
  for (let i = 0; i < F.n[0]; i++) qs.push(Lq[i % 3]());
  const rdq = shuf(RD[lv]).flatMap((r) =>
      r.q.map((q) => {
        const o = shuf(q[2]);
        return { sec: 1, pas: r.z, p: q[0], p2: q[1], o, hz: 1, a: o.indexOf(q[2][0]), exp: q[2][0] };
      }),
    ),
    nR = Math.min(rdq.length, Math.round(F.n[1] * 0.4));
  const Rq = [
    () => {
      const w = nw(),
        o = mc(w, ws, "m");
      return {
        sec: 1,
        big: w.h,
        p: "Chữ này có nghĩa là gì?",
        o: o.map((x) => x.m),
        a: o.indexOf(w),
        exp: ex(w),
        w,
      };
    },
    () => {
      const s = ns4(),
        tk = s[0].split(" "),
        bi = 1 + Math.floor(Math.random() * (tk.length - 1)),
        cor = tk[bi],
        o = shuf([cor, ...shuf(allTok.filter((x) => x !== cor && !tk.includes(x))).slice(0, 3)]);
      return {
        sec: 1,
        p: "Chọn từ thích hợp điền vào chỗ trống",
        big2: tk.map((x, i) => (i === bi ? "（　　）" : x)).join(""),
        o,
        hz: 1,
        a: o.indexOf(cor),
        exp: exs(s),
        w: WALL[cor],
      };
    },
    () => senMean(1, 0),
  ];
  for (let i = 0; i < F.n[1] - nR; i++) qs.push(Rq[i % 3]());
  qs.push(...rdq.slice(0, nR));
  qs.push(...wq3(lv, F.n[2], ns4, exs));
  return qs;
}
function tTick() {
  if (!T || T.done) return clearInterval(tIv);
  const s = Math.max(0, Math.round((T.end - Date.now()) / 1000));
  const c = document.getElementById("tClock");
  if (c) c.textContent = String((s / 60) | 0).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  if (s <= 0) {
    toast("Hết giờ! Bài đã được nộp tự động");
    tSubmit();
  }
}
function tRender() {
  const q = T.qs[T.i],
    secs = SECN(T.lv, T.kind);
  let nav = "",
    last = -1;
  T.qs.forEach((x, i) => {
    if (x.sec !== last) {
      nav += `<span class="sep">Phần ${x.sec + 1} · ${secs[x.sec]}</span>`;
      last = x.sec;
    }
    nav += `<button data-j="${i}" class="${tAnswered(i) ? "a" : ""} ${i === T.i ? "c" : ""}">${i + 1}</button>`;
  });
  let body = "";
  if (q.say)
    body += `<div class="lbig" style="margin-bottom:14px"><button class="spk xl" data-say="${esc(q.say)}" aria-label="Nghe">${IC.spk}</button><span class="muted">Bấm để nghe</span></div>`;
  if (q.pas) body += `<div class="tpass hz">${esc(q.pas)}</div>`;
  if (q.big) body += `<div class="tbig hz">${esc(q.big)}</div>`;
  if (q.big2) body += `<div class="tbig2 hz">${esc(q.big2)}</div>`;
  if (q.pic) body += `<div class="tpic" aria-hidden="true">${esc(q.pic)}</div>`;
  if (q.inp) {
    const v = esc(T.ans[T.i] || "");
    body += q.long
      ? `<textarea id="tInp" class="tinp hz" rows="6" lang="zh-CN" placeholder="Gõ chữ Hán vào đây">${v}</textarea><div class="muted" id="tCnt" style="font-size:14px;margin-top:6px">${hzN(T.ans[T.i] || "")} chữ Hán</div>`
      : `<input id="tInp" class="tinp hz" lang="zh-CN" autocomplete="off" placeholder="${q.one ? "Gõ 1 chữ Hán" : "Gõ câu tiếng Trung"}" value="${v}">`;
  } else if (q.ord) {
    const ob = T.ord[T.i];
    body += `<div class="line hz">${ob.A.map((x, k) => `<button class="tok" data-a="${k}">${esc(x)}</button>`).join("")}</div><div class="pick hz">${ob.B.map((x, k) => `<button class="tok" data-b="${k}">${esc(x)}</button>`).join("")}</div>`;
  } else if (!q.inp)
    body += `<div class="lopts" style="margin-top:12px">${q.o.map((x, k) => `<button class="lo ${T.ans[T.i] === k ? "sel2" : ""}" data-o="${k}" style="${T.ans[T.i] === k ? "border-color:var(--ink);background:var(--soft)" : ""}"><kbd>${"ABCD"[k]}</kbd><span class="${q.hz ? "hz" : ""}" style="${q.hz ? "font-size:22px" : ""}">${esc(x)}</span></button>`).join("")}</div>`;
  $("tBox").innerHTML =
    `<div class="ttop"><b>HSK ${T.lv} · Phần ${q.sec + 1}: ${secs[q.sec]}</b><span>Câu ${T.i + 1} / ${T.qs.length}</span><span class="clock" id="tClock">--:--</span></div><div class="tnav">${nav}</div>
 <div class="panel"><div class="lq" style="font-size:clamp(19px,2.4vw,23px);margin-bottom:12px"><span class="${/[一-鿿]/.test(q.p) ? "hz" : ""}">${esc(q.p)}</span>${q.p2 ? `<div class="muted" style="font-size:15px;font-weight:400">${esc(q.p2)}</div>` : ""}</div>${body}
 <div class="tfoot"><div style="display:flex;gap:10px">${T.i > 0 ? '<button class="btn" id="tPrev">Câu trước</button>' : ""}${T.i < T.qs.length - 1 ? '<button class="btn p" id="tNext">Câu tiếp</button>' : ""}</div><button class="btn j" id="tSub">Nộp bài</button></div></div>`;
  tTick();
}
addEventListener("keydown", (e) => {
  if (!T || T.done || $("v-kiem-tra").classList.contains("hide")) return;
  if (e.target.closest && e.target.closest("input,textarea")) return;
  if (e.key === "ArrowRight" && T.i < T.qs.length - 1) {
    T.i++;
    tRender();
  }
  if (e.key === "ArrowLeft" && T.i > 0) {
    T.i--;
    tRender();
  }
  if (/^[1-4]$/.test(e.key) && T.qs[T.i].o && T.qs[T.i].o[+e.key - 1] != null) {
    T.ans[T.i] = +e.key - 1;
    tRender();
  }
});
function tSubmit() {
  if (!T || T.done) return;
  T.done = true;
  clearInterval(tIv);
  const secs = SECN(T.lv, T.kind),
    sc = [0, 0, 0],
    tot = [0, 0, 0],
    wrong = [];
  T.qs.forEach((q, i) => {
    tot[q.sec]++;
    const val = q.inp
      ? q.grade(String(T.ans[i] || ""))
      : (q.ord ? T.ord[i].A.join("") === q.ord[0].replace(/ /g, "") : T.ans[i] === q.a)
        ? 1
        : 0;
    sc[q.sec] += val;
    if (val < 0.6)
      wrong.push({
        i,
        q,
        mine: q.inp
          ? String(T.ans[i] || "").trim() || "(chưa làm)"
          : q.ord
            ? T.ord[i].A.join("") || "(chưa làm)"
            : T.ans[i] != null
              ? q.o[T.ans[i]]
              : "(chưa làm)",
      });
  });
  wrong.forEach((x) => {
    if (x.q.w && x.mine !== "(chưa làm)") miss(x.q.w);
  });
  const full = T.kind === "f",
    F = FULL[T.lv],
    secPts = sc.map((v, k) => (tot[k] ? Math.round((v / tot[k]) * 100) : null)),
    pts = secPts.reduce((a, v) => a + (v || 0), 0);
  const pct = full
      ? Math.round((pts / F.max) * 100)
      : Math.round(((sc[0] + sc[1] + sc[2]) / T.qs.length) * 100),
    pass = pct >= 60,
    prev = S.test[T.lv];
  if (prev == null || pct > prev) S.test[T.lv] = pct;
  if (full) {
    S.testF = S.testF || {};
    S.testF[T.lv] = Math.max(S.testF[T.lv] || 0, pts);
  }
  save();
  gain(pass ? (full ? 40 : 20) : 10);
  beep(pass ? "win" : "no");
  $("tBox").innerHTML =
    `<div class="cert"><div><div class="seal3 hz ${pass ? "" : "f"}">${pass ? "合格" : "加油"}</div><p class="muted" style="margin:0">Kết quả thi thử</p><h2>HSK ${T.lv} · ${pass ? "Đạt, chúc mừng bạn!" : "Chưa đạt, cố lên nhé!"}</h2><div class="pct">${full ? `${pts}<small style="font-size:.35em;color:var(--mut)"> / ${F.max} điểm</small>` : pct + "%"}</div>${pass && T.lv < 6 ? `<p class="unlock">Đã vượt ải cuối · mở khóa lộ trình HSK ${T.lv + 1}!</p>` : ""}<p class="muted">${sc[0] + sc[1] + sc[2]} / ${T.qs.length} câu đúng · ${full ? "cần " + F.max * 0.6 + " điểm" : "cần 60%"} để qua${prev != null ? " · lần trước cao nhất " + prev + "%" : ""}</p>
 <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="btn p big" id="tAgain">Làm đề mới</button>${pass && T.lv < 6 ? `<button class="btn j big" data-golv="${T.lv + 1}">Học HSK ${T.lv + 1}</button>` : ""}<button class="btn big" id="tBack">Chọn cấp khác</button></div></div>
 <div style="padding-top:40px">${secs.map((n, k) => (!tot[k] ? "" : `<div class="secrow"><span>${n}</span><div class="pbar"><i style="width:${tot[k] ? (sc[k] / tot[k]) * 100 : 0}%;background:${tot[k] && sc[k] / tot[k] >= 0.6 ? "var(--jade)" : "#e07800"}"></i></div><b>${full ? secPts[k] + " đ" : Math.round(sc[k] * 10) / 10 + "/" + tot[k]}</b></div>`)).join("")}
 <p style="font-size:15px;margin-top:14px">${pass ? (T.lv < 6 ? `Bạn đã sẵn sàng chuyển sang HSK ${T.lv + 1}. Hãy giữ thói quen ôn thẻ từ mỗi ngày.` : "Bạn đã chinh phục HSK 6 của chuẩn 3.0. Tiếp tục đọc sách báo, nghe tin tức và viết nhiều để tiến tới HSK 7–9.") : `Hãy ôn lại phần ${secs[sc.map((v, k) => (tot[k] ? v / tot[k] : 1)).indexOf(Math.min(...sc.map((v, k) => (tot[k] ? v / tot[k] : 1))))]} trước, rồi làm lại đề mới.`}</p></div></div>
 ${wrong.length ? `<div class="panel" style="margin-top:16px"><h3>Xem lại ${wrong.length} câu sai</h3><div class="wrong">${wrong.map((w) => `<div><b>Câu ${w.i + 1}</b> · ${esc(w.q.p)}<br>Bạn chọn: <span class="hz" style="color:var(--red)">${esc(w.mine)}</span><br>Đáp án: <span class="hz" style="color:var(--jade)">${esc(w.q.exp)}</span></div>`).join("")}</div></div>` : ""}`;
  window.scrollTo(0, 0);
}

/* ===== phần Viết theo chuẩn HSK 3.0 ===== */
const hzN = (t) => (String(t).match(/[一-鿿]/g) || []).length;
/* chữ phải viết tay tính đến cấp lv (cấp 2: 100, cấp 3: 250, cấp 4: 400) */
const hwUpTo = (lv) => {
  const H = (window.HSK3 && window.HSK3.HW) || {};
  return [2, 3, 4, 5, 6].filter((l) => l <= lv).flatMap((l) => [...(H[l] || "")]);
};
const hasWord = (t, w) => t.replace(/\s/g, "").includes(w);
/* bài viết dài: chấm ước tính theo số chữ Hán (60%) và số từ cho sẵn đã dùng (40%) */
function longQ(min, wl, pic, p, ex, vi) {
  return {
    sec: 2,
    inp: 1,
    long: 1,
    pic,
    p,
    p2: `Chấm ước tính: đủ ${min} chữ Hán${wl.length ? " và có dùng đủ các từ cho sẵn" : ""}.`,
    grade: (t) => 0.6 * Math.min(1, hzN(t) / min) + (wl.length ? wl.filter((w) => hasWord(t, w)).length * (0.4 / wl.length) : 0.4 * Math.min(1, hzN(t) / min)),
    exp: `Bài mẫu: ${ex} · ${vi}`,
  };
}
function wq3(lv, n, ns4, exs) {
  if (!n) return [];
  const I = (window.HSK3 && window.HSK3.HWI) || {},
    own = [...((window.HSK3.HW || {})[lv] || "")],
    all = hwUpTo(lv),
    pool = shuf(own.length ? own : all).filter((c) => I[c]),
    qs = [];
  let pi = 0;
  const nextC = (f) => {
    for (let k = 0; k < pool.length; k++) {
      const c = pool[(pi + k) % pool.length];
      if (!f || f(c)) {
        pi += k + 1;
        return c;
      }
    }
    return null;
  };
  /* câu có chứa từ của chữ c: câu ví dụ của từ, rồi mẫu câu trong bài */
  const senOf = (c) => {
    const w = I[c][1],
      v = (window.HSK_VD || {})[w],
      vs = !v ? [] : Array.isArray(v[0]) ? v : [v];
    const c1 = vs.map((x) => [x[0], x[2]]).concat(SALL.map((o) => [o.s[0].replace(/ /g, ""), o.s[2]]));
    return shuf(c1.filter((x) => x[0] && x[0].includes(w)))[0] || null;
  };
  const oneOk = (c) => (t) => ([...t].filter((x) => /[一-鿿]/.test(x))[0] === c ? 1 : 0);
  const wordQ = () => {
    const c = nextC();
    if (!c) return null;
    const [cp, w, wp, m] = I[c];
    return {
      sec: 2, inp: 1, one: 1, grade: oneOk(c),
      p: w.length === 1 ? "Nhìn pinyin và nghĩa, viết chữ Hán" : "Viết chữ còn thiếu trong từ (gõ chữ Hán)",
      big2: [...w].map((x) => (x === c ? "（　）" : x)).join(""),
      p2: `${wp} · ${m}`,
      exp: `${c} (${cp}) trong ${w} ${wp} · ${m}`,
    };
  };
  const senQ = (withPy) => {
    const c = nextC((x) => senOf(x));
    if (!c) return wordQ();
    const [cp, w, wp, m] = I[c],
      s = senOf(c),
      at = s[0].indexOf(w) + w.indexOf(c);
    return {
      sec: 2, inp: 1, one: 1, grade: oneOk(c),
      p: withPy ? "Nhìn pinyin, viết chữ Hán vào chỗ trống" : "Viết chữ còn thiếu trong câu",
      big2: s[0].slice(0, at) + "（　）" + s[0].slice(at + 1),
      p2: withPy ? `${cp} · ${s[1]}` : `Gợi ý: chữ này nằm trong từ đọc là “${wp}” · ${s[1]}`,
      exp: `${c} (${cp}) · ${s[0]} · ${s[1]}`,
    };
  };
  const N = window.HSK3.NOI || {};
  if (lv === 2) {
    for (let i = 0; i < 5; i++) qs.push(wordQ());
    for (let i = 0; i < n - 5; i++) qs.push(senQ(0));
  } else if (lv === 3) {
    for (let i = 0; i < 5; i++) qs.push(senQ(1));
    shuf(N.p3 || [])
      .slice(0, n - 5)
      .forEach(([pic, w, ex, vi]) =>
        qs.push({
          sec: 2, inp: 1, pic,
          p: `Nhìn tranh, dùng từ「${w}」viết một câu`,
          p2: "Câu đúng phải có từ đã cho và dài ít nhất 7 chữ Hán.",
          grade: (t) => (hasWord(t, w) ? 0.5 : 0) + 0.5 * Math.min(1, hzN(t) / 7),
          exp: `Câu mẫu: ${ex} · ${vi}`,
        }),
      );
  } else if (lv === 4) {
    for (let i = 0; i < n - 1; i++) {
      const s = ns4();
      qs.push({ sec: 2, ord: s, p: "Sắp xếp các từ thành câu hoàn chỉnh", exp: exs(s) });
    }
    const [pic, ws, ex, vi] = shuf(N.p4 || [])[0] || ["", "", "", ""],
      wl = ws.split(" · ").filter(Boolean);
    qs.push(longQ(80, wl, pic, `Nhìn tranh, dùng các từ「${wl.join("」「")}」viết một đoạn văn ngắn khoảng 80 chữ`, ex, vi));
  } else {
    /* cấp 5–6: hai bài viết dài. Số chữ yêu cầu: cấp 5 là 100 và 150, cấp 6 là 150 và 250 */
    const need = lv === 5 ? [100, 150] : [150, 250],
      [a1, a2] = [shuf(N["w" + lv] || []), shuf(N["t" + lv] || [])];
    const w = a1[0] || ["", "", "", ""],
      wl = w[1].split(" · ").filter(Boolean);
    qs.push(longQ(need[0], wl, w[0], `Dùng các từ「${wl.join("」「")}」viết một đoạn văn khoảng ${need[0]} chữ`, w[2], w[3]));
    const t = a2[0] || ["", "", "", ""],
      tl = t[1] ? t[1].split(" · ") : [];
    qs.push(longQ(need[1], tl, t[0], `Viết một bài khoảng ${need[1]} chữ với đề: ${t[4] || ""}`, t[2], t[3]));
  }
  return qs.filter(Boolean);
}
$("tBox").addEventListener("input", (e) => {
  if (e.target.id !== "tInp" || !T || T.done) return;
  T.ans[T.i] = e.target.value;
  const b = document.querySelector(`#tBox [data-j="${T.i}"]`);
  if (b) b.classList.toggle("a", tAnswered(T.i));
  const c = $("tCnt");
  if (c) c.textContent = hzN(e.target.value) + " chữ Hán";
});
