/* Hội thoại tình huống.
   Các tệp trong js/ dùng chung tên biến với nhau và phải nạp đúng thứ tự số trong index.html. */

/* ================= dialogues ================= */
let D = null,
  dPy = false;
function dlgStart(k) {
  k = k || 0;
  const d = DLG[S.lv][k];
  D = { d, k, i: 0, log: [], tries: 0 };
  $("dPick").innerHTML = DLG[S.lv]
    .map((x, j) => `<button data-i="${j}" aria-pressed="${j === k}">${esc(x.t)}</button>`)
    .join("");
  dlgRender();
  if (!$("v-hoi-thoai").classList.contains("hide")) setTimeout(() => say(d.l[0][0][0]), 300);
}
function bubble(m, me) {
  return `<div class="msg ${me ? "me" : ""}"><span class="av hz">${me ? "我" : esc(D.d.n)}</span><div class="bb"><span class="hz">${wordize(m[0])}</span> <button class="mini" data-say="${esc(m[0])}" aria-label="Nghe">${IC.spk}</button>${dPy || me ? `<div class="p">${esc(m[1])}</div>` : ""}${me || dPy ? `<div class="v">${esc(m[2])}</div>` : ""}</div></div>`;
}
function dlgRender() {
  const d = D.d;
  let h = `<div class="scene"><span class="hz">${esc(d.n)}</span><div><b>${esc(d.t)} · HSK ${S.lv}</b><div class="muted" style="font-size:14px">${esc(d.sc)}</div></div></div>`;
  D.log.forEach((x) => (h += bubble(x.m, x.me)));
  if (D.i < d.l.length) {
    const line = d.l[D.i];
    h += bubble(line[0], false);
    const opts = D.opts || (D.opts = shuf(line[1].map((o, k) => ({ t: Array.isArray(o) ? o[0] : o, k }))));
    h += `<div class="reply">${opts.map((o, k) => `<button class="lo" data-k="${o.k}"><kbd>${k + 1}</kbd><span class="hz" style="font-size:20px">${esc(o.t)}</span></button>`).join("")}</div><div class="fb" id="dFb"></div>`;
  } else
    h += `<div class="res" style="padding:10px 0"><svg class="pd" style="width:120px;height:120px"><use href="#mascot"/></svg><h2 style="font-size:28px">Hoàn thành hội thoại!</h2><p class="muted" style="margin:0">Bạn đã chọn đúng ${D.d.l.length} câu${D.tries ? " (sai " + D.tries + " lần)" : ""}. Chọn tình huống khác ở phía trên.</p><button class="btn p big" id="dAgain">Luyện lại</button></div>`;
  $("chat").innerHTML = h;
}
$("chat").onclick = (e) => {
  const wd = e.target.closest(".w");
  if (wd) {
    wordPop(wd);
    return;
  }
  if (e.target.closest("#dAgain")) {
    dlgStart(D.k);
    return;
  }
  const b = e.target.closest(".lo");
  if (!b) return;
  const line = D.d.l[D.i];
  if (b.dataset.k === "0") {
    beep("ok");
    D.log.push({ m: line[0] }, { m: line[1][0], me: 1 });
    D.i++;
    D.opts = null;
    gain(3);
    dlgRender();
    say(line[1][0][0]);
    const nx = D.d.l[D.i];
    if (nx) setTimeout(() => say(nx[0][0]), 1800);
    $("chat").lastElementChild.scrollIntoView({ block: "nearest", behavior: "smooth" });
  } else {
    D.tries++;
    beep("no");
    b.classList.add("no");
    $("dFb").className = "fb no";
    $("dFb").textContent = "Câu này chưa hợp ngữ cảnh. Nghĩa câu hỏi: " + line[0][2];
  }
};
segs("dPy", (x) => {
  dPy = x.m === "1";
  dlgRender();
});
segs("dPick", (x) => dlgStart(+x.i));
