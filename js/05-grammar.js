/* Ngữ pháp, bộ thủ và mẹo nhớ chữ.
   Các tệp trong js/ dùng chung tên biến với nhau và phải nạp đúng thứ tự số trong index.html. */

/* ================= grammar ================= */
let gI = 0;
function gRender(i) {
  gI = i;
  const g = GR[S.lv];
  const dn = g.filter((_, k) => S.gok[S.lv + "-" + k]).length;
  $("gT").textContent = "Ngữ pháp HSK " + S.lv + " · đã nắm " + dn + "/" + g.length;
  $("glist").innerHTML = g
    .map(
      (x, k) =>
        `<button data-k="${k}" aria-pressed="${k === i}" class="${S.gok[S.lv + "-" + k] ? "ok" : ""}"><span class="hz">${S.gok[S.lv + "-" + k] ? "✓" : k + 1}</span>${esc(x.t)}</button>`,
    )
    .join("");
  const x = g[i],
    opts = shuf(x.q[1].map((o, k) => ({ o, k })));
  $("gdet").innerHTML =
    `<h2 style="font-size:clamp(24px,3vw,32px);font-weight:800">${esc(x.t)}</h2><div class="formula">${x.f.map((p) => `<span class="${/[一-鿿]/.test(p) && !/[a-zà-ỹ]/i.test(p) ? "k" : ""}">${esc(p)}</span>`).join('<b class="muted">+</b>')}</div><p style="margin:0">${esc(x.d)}</p>
 <div class="exs">${x.ex.map((e) => `<div class="ex"><button class="spk" data-say="${esc(e[0])}" aria-label="Nghe">${IC.spk}</button><div><div class="hz">${esc(e[0])}</div><div class="p">${esc(e[1])}</div><div class="v">${esc(e[2])}</div></div></div>`).join("")}</div>
 <div class="gq"><h3>Đố nhanh</h3><p class="hz" style="font-size:20px;margin:0 0 10px">${esc(x.q[0])}</p><div class="lopts" style="grid-template-columns:minmax(0,1fr)">${opts.map((o, k) => `<button class="lo" data-c="${o.k === 0 ? 1 : 0}"><kbd>${k + 1}</kbd><span class="hz" style="font-size:20px">${esc(o.o)}</span></button>`).join("")}</div><div class="fb" id="gFb"></div>${gMean(x, i)}
 <div class="fcbar">${i > 0 ? '<button class="btn" data-g="-1">Điểm trước</button>' : ""}<span class="grow"></span>${i < g.length - 1 ? '<button class="btn p" data-g="1">Điểm tiếp theo</button>' : ""}</div></div>`;
}
/* câu thứ hai: hiểu nghĩa một ví dụ (khác câu đã học nếu có), nhiễu lấy từ các điểm khác */
function gMean(x, i) {
  if (!x.ex.length) return "";
  const e = x.ex[x.ex.length > 1 ? 1 + Math.floor(Math.random() * (x.ex.length - 1)) : 0],
    pool = [];
  GR[S.lv].forEach((y, k) => {
    if (k !== i) y.ex.forEach((z) => z[2] !== e[2] && pool.push(z[2]));
  });
  const ds = shuf(pool)
    .slice(0, 40)
    .sort((a, b) => Math.abs(a.length - e[2].length) - Math.abs(b.length - e[2].length))
    .slice(0, 2);
  const o = shuf([{ t: e[2], c: 1 }, ...ds.map((t) => ({ t, c: 0 }))]);
  return `<div class="gq gm"><h3>Hiểu nghĩa</h3><button class="gex" data-say="${esc(e[0])}"><span class="hz">${esc(e[0])}</span><i>${esc(e[1])} · bấm để nghe</i></button><div class="lopts" style="grid-template-columns:minmax(0,1fr)">${o.map((z, k) => `<button class="lo" data-c="${z.c}" data-m="1"><kbd>${k + 1}</kbd><span>${esc(z.t)}</span></button>`).join("")}</div><div class="fb"></div></div>`;
}
$("glist").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) {
    gRender(+b.dataset.k);
    if (innerWidth < 820) $("gdet").scrollIntoView({ behavior: "smooth" });
  }
};
$("gdet").onclick = (e) => {
  const n = e.target.closest("[data-g]");
  if (n) {
    gRender(gI + +n.dataset.g);
    return;
  }
  const b = e.target.closest(".lo");
  if (!b || b.parentNode.dataset.done) return;
  b.parentNode.dataset.done = 1;
  const ok = b.dataset.c === "1";
  b.classList.add(ok ? "ok" : "no");
  if (!ok) b.parentNode.querySelector('[data-c="1"]').classList.add("ok");
  beep(ok ? "ok" : "no");
  const fb = b.parentNode.nextElementSibling;
  fb.className = "fb " + (ok ? "ok" : "no");
  fb.textContent = b.dataset.m ? (ok ? "Chính xác!" : "Chưa đúng. Xem lại giải thích và ví dụ ở trên.") : (ok ? "Chính xác! " : "Chưa đúng. ") + GR[S.lv][gI].q[2];
  if (ok && !b.dataset.m) {
    gain(5);
    S.gok[S.lv + "-" + gI] = 1;
    save();
    const k = gI;
    $("glist").children[k].classList.add("ok");
    $("glist").children[k].querySelector(".hz").textContent = "✓";
  }
};

/* ================= radicals & tips ================= */
$("famg").innerHTML =
  `<button class="fc2 root" data-say="青"><span class="hz">青</span><b style="color:#ffb3ab">qīng</b><small>xanh · phần chỉ âm</small></button>` +
  FAM.map(
    (f) =>
      `<button class="fc2" data-say="${f[0]}"><span class="hz">${f[0].replace(f[1] === "讠" ? "请" : "", "")}${""}</span><b>${f[2]}</b><small>${f[3]}</small></button>`,
  ).join("");
document.querySelectorAll("#famg .fc2:not(.root) .hz").forEach((el, i) => {
  el.innerHTML = `<em>${FAM[i][1]}</em>青`;
  el.setAttribute("aria-label", FAM[i][0]);
});
$("tips").innerHTML = TIPS.map(
  (t) => `<div class="tip"><span class="hz">${t[0]}</span><div><b>${t[1]}</b><p>${t[2]}</p></div></div>`,
).join("");
$("hv").innerHTML = HV.map(
  (h) => `<button data-say="${h[0]}"><span class="hz">${h[0]}</span><b>${h[1]}</b></button>`,
).join("");
$("stories").innerHTML = STO.map(
  (s) =>
    `<div class="story"><div class="eq hz"><span>${s[0]}</span><i>+</i><span>${s[1]}</span><i>=</i><button class="res2 hz" data-say="${s[2]}" style="border:0;background:none;padding:0;font-size:40px;font-weight:700;color:var(--red)">${s[2]}</button></div><p>${s[3]}</p></div>`,
).join("");
function radRender() {
  const q = $("radQ").value.trim().toLowerCase();
  $("rads").innerHTML =
    RAD.filter((r) => !q || r.join(" ").toLowerCase().includes(q))
      .map(
        (r) =>
          `<div class="rad"><span class="r hz">${r[0]}</span><div><b>${r[1]}</b><small>${r[2]}</small><div class="ex2 hz">${[...r[3]].map((c) => `<button data-say="${c}" aria-label="Nghe ${c}">${c}</button>`).join("")}</div></div></div>`,
      )
      .join("") || '<p class="muted">Không tìm thấy bộ thủ nào.</p>';
}
$("radQ").oninput = radRender;
radRender();
$("radPlay").onclick = () => setTimeout(() => pickGame("cg"), 50);
