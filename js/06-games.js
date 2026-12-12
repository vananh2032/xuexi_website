/* Trò chơi: Mưa chữ, Ghép cặp tốc độ, Lắp ghép bộ thủ.
   Các tệp trong js/ dùng chung tên biến với nhau và phải nạp đúng thứ tự số trong index.html. */

/* ================= games ================= */
let G = "rain",
  R = null,
  MG = null,
  CG = null,
  mgIv = 0,
  cgIv = 0;
function gameBest() {
  const b = S.best;
  $("bRain").textContent = b["rain" + S.lv] ? "Kỷ lục HSK " + S.lv + ": " + b["rain" + S.lv] + " điểm" : "";
  $("bMg").textContent = b["mg" + S.lv] ? "Kỷ lục HSK " + S.lv + ": " + b["mg" + S.lv] + " giây" : "";
  $("bCg").textContent = b.cg ? "Kỷ lục: " + b.cg + " chữ" : "";
  $("bTn").textContent = b.tn ? "Kỷ lục: " + b.tn + " chữ" : "";
}
function pickGame(g) {
  G = g;
  document.querySelectorAll(".gcard").forEach((c) => c.setAttribute("aria-pressed", c.dataset.g === g));
  $("gRain").classList.toggle("hide", g !== "rain");
  $("gMg").classList.toggle("hide", g !== "mg");
  $("gCg").classList.toggle("hide", g !== "cg");
  $("gTn").classList.toggle("hide", g !== "tn");
  gamesStop();
  if (g === "mg") mgStart();
}
$("games").onclick = (e) => {
  const c = e.target.closest(".gcard");
  if (c) pickGame(c.dataset.g);
};
function gamesStop() {
  if (R && R.run) {
    R.run = false;
    $("rainOver").classList.remove("hide");
    $("rainMsg").textContent = "Đã tạm dừng.";
  }
  clearInterval(mgIv);
  if (CG && CG.on) {
    CG.on = false;
    clearInterval(cgIv);
    $("cgGo").textContent = "Bắt đầu 60 giây";
  }
  if (typeof tnStop === "function") tnStop(false);
}
function rainHud() {
  $("rScore").textContent = R.score;
  $("rLives").innerHTML = HEART.repeat(R.lives) + `<span class="lost">${HEART.repeat(3 - R.lives)}</span>`;
  $("rCombo").textContent = R.combo >= 3 ? "Liên tiếp ×" + R.combo : "";
}
function rainStart() {
  document.querySelectorAll("#stage .drop").forEach((d) => d.remove());
  R = { score: 0, lives: 3, combo: 0, speed: 42, run: true, last: performance.now(), drop: null };
  $("rainOver").classList.add("hide");
  rainHud();
  rainNext();
  requestAnimationFrame(rainTick);
}
function rainNext() {
  const w = pick(W[S.lv]),
    o = mc(w, W[S.lv], "m"),
    el = document.createElement("div");
  el.className = "drop hz";
  el.textContent = w.h;
  el.style.left = 14 + Math.random() * 72 + "%";
  $("stage").appendChild(el);
  R.drop = { w, el, y: -90 };
  R.o = o;
  $("rainOpts").innerHTML = o
    .map((x, k) => `<button class="lo" data-k="${k}"><kbd>${k + 1}</kbd>${esc(x.m)}</button>`)
    .join("");
}
function rainTick(t) {
  if (!R || !R.run) return;
  const dt = Math.min(0.05, (t - R.last) / 1000);
  R.last = t;
  const d = R.drop;
  if (d) {
    d.y += R.speed * dt;
    d.el.style.transform = `translateY(${d.y}px)`;
    if (d.y > $("stage").clientHeight - 150) rainHit(false, null);
  }
  requestAnimationFrame(rainTick);
}
function rainHit(ok, btn) {
  const d = R.drop;
  if (!d) return;
  R.drop = null;
  const el = d.el;
  el.style.setProperty("--y", d.y + "px");
  if (ok) {
    R.combo++;
    R.score += 10 + R.combo * 2;
    R.speed = Math.min(220, R.speed * 1.07);
    beep("ok");
    say(d.w.h);
    el.classList.add("pop");
    gain(1);
  } else {
    R.combo = 0;
    R.lives--;
    beep("no");
    miss(d.w);
    el.classList.add("fall", "pop");
    toast(d.w.h + " · " + d.w.p + " = " + d.w.m);
  }
  if (btn) btn.classList.add(ok ? "ok" : "no");
  setTimeout(() => el.remove(), 400);
  rainHud();
  if (R.lives <= 0) {
    R.run = false;
    const k = "rain" + S.lv,
      best = S.best[k] || 0;
    if (R.score > best) {
      S.best[k] = R.score;
      save();
    }
    gameBest();
    $("rainOver").classList.remove("hide");
    $("rainOver").querySelector("h3").textContent = "Kết thúc: " + R.score + " điểm";
    $("rainMsg").textContent = R.score > best && R.score ? "Kỷ lục mới!" : "Kỷ lục: " + best + " điểm";
    $("rainGo").textContent = "Chơi lại";
    beep("win");
    return;
  }
  setTimeout(
    () => {
      if (R.run) rainNext();
    },
    ok ? 250 : 500,
  );
}
$("rainGo").onclick = rainStart;
$("rainOpts").onclick = (e) => {
  const b = e.target.closest(".lo");
  if (!b || !R || !R.run || !R.drop) return;
  rainHit(R.o[+b.dataset.k] === R.drop.w, b);
};
addEventListener("keydown", (e) => {
  if (G === "rain" && R && R.run && /^[1-4]$/.test(e.key) && !$("v-tro-choi").classList.contains("hide")) {
    const b = $("rainOpts").children[+e.key - 1];
    if (b) b.click();
  }
});
function mgStart() {
  clearInterval(mgIv);
  const ws = shuf(W[S.lv]).slice(0, 6),
    tiles = shuf([
      ...ws.map((w) => ({ k: w.h, t: w.h, z: 1 })),
      ...ws.map((w) => ({ k: w.h, t: w.m, z: 0 })),
    ]);
  MG = { left: 6, t0: performance.now(), sel: null, err: 0 };
  $("mgGrid").innerHTML = tiles
    .map(
      (x) =>
        `<button class="mt ${x.z ? "hz" : ""}" data-k="${esc(x.k)}" data-z="${x.z}">${esc(x.t)}</button>`,
    )
    .join("");
  $("mgMsg").textContent = "Chọn một chữ rồi chọn nghĩa của nó";
  mgIv = setInterval(() => {
    $("mgTime").textContent = ((performance.now() - MG.t0) / 1000).toFixed(1) + " giây";
  }, 100);
}
$("mgGo").onclick = mgStart;
$("mgGrid").onclick = (e) => {
  const b = e.target.closest(".mt");
  if (!b || !MG || b.classList.contains("done")) return;
  if (b.dataset.z === "1") say(b.dataset.k);
  const s = MG.sel;
  if (!s || s.dataset.z === b.dataset.z) {
    if (s) s.classList.remove("sel");
    MG.sel = b;
    b.classList.add("sel");
    return;
  }
  MG.sel = null;
  if (s.dataset.k === b.dataset.k) {
    [s, b].forEach((x) => {
      x.classList.remove("sel");
      x.classList.add("done");
    });
    beep("ok");
    if (--MG.left === 0) {
      clearInterval(mgIv);
      const t = +((performance.now() - MG.t0) / 1000 + MG.err * 2).toFixed(1),
        k = "mg" + S.lv,
        best = S.best[k];
      if (!best || t < best) {
        S.best[k] = t;
        save();
      }
      gameBest();
      $("mgTime").textContent = t + " giây";
      $("mgMsg").textContent =
        (MG.err ? `(đã cộng ${MG.err * 2} giây phạt) ` : "") +
        (!best || t < best ? "Kỷ lục mới!" : "Kỷ lục: " + best + " giây");
      gain(8);
      beep("win");
    }
  } else {
    MG.err++;
    [s, b].forEach((x) => x.classList.add("bad"));
    beep("no");
    setTimeout(() => [s, b].forEach((x) => x.classList.remove("bad", "sel")), 420);
  }
};
function cgStart() {
  clearInterval(cgIv);
  CG = { score: 0, end: performance.now() + 60000, on: true, lock: false };
  $("cgScore").textContent = 0;
  $("cgInfo").textContent = "";
  $("cgGo").textContent = "Đang chơi…";
  cgNext();
  cgIv = setInterval(cgTick, 200);
}
function cgTick() {
  const s = Math.max(0, Math.ceil((CG.end - performance.now()) / 1000));
  $("cgTime").textContent = s + " giây";
  if (s <= 0) {
    CG.on = false;
    clearInterval(cgIv);
    const best = S.best.cg || 0;
    if (CG.score > best) {
      S.best.cg = CG.score;
      save();
    }
    gameBest();
    $("cgInfo").className = "fb ok";
    $("cgInfo").textContent =
      `Hết giờ! Bạn ghép đúng ${CG.score} chữ. ` + (CG.score > best ? "Kỷ lục mới!" : "Kỷ lục: " + best);
    $("cgGo").textContent = "Chơi lại";
    $("cgOpts").innerHTML = "";
    beep("win");
  }
}
function cgNext() {
  const c = pick(COMP),
    o = shuf([c, ...shuf(COMP.filter((x) => x[0] !== c[0])).slice(0, 3)]);
  CG.c = c;
  CG.o = o;
  CG.lock = false;
  $("cgQ").innerHTML = `<span>${c[1]}</span><i>+</i><span>${c[2]}</span><i>=</i><span class="q">?</span>`;
  $("cgOpts").innerHTML = o
    .map(
      (x, k) =>
        `<button class="lo" data-k="${k}"><kbd>${k + 1}</kbd><span class="hz big">${x[0]}</span></button>`,
    )
    .join("");
}
$("cgGo").onclick = () => {
  if (!CG || !CG.on) cgStart();
};
$("cgOpts").onclick = (e) => {
  const b = e.target.closest(".lo");
  if (!b || !CG || !CG.on || CG.lock) return;
  CG.lock = true;
  const x = CG.o[+b.dataset.k],
    ok = x === CG.c,
    c = CG.c;
  b.classList.add(ok ? "ok" : "no");
  $("cgQ").querySelector(".q").textContent = c[0];
  if (ok) {
    CG.score++;
    $("cgScore").textContent = CG.score;
    beep("ok");
    gain(1);
  } else {
    beep("no");
    $("cgOpts").children[CG.o.indexOf(c)].classList.add("ok");
  }
  $("cgInfo").className = "fb " + (ok ? "ok" : "no");
  $("cgInfo").textContent = `${c[1]} + ${c[2]} = ${c[0]} (${c[3]}) · ${c[4]}`;
  setTimeout(
    () => {
      if (CG.on) cgNext();
    },
    ok ? 600 : 1200,
  );
};
$("cgOpts").innerHTML = COMP.slice(0, 4)
  .map(
    (x, k) => `<button class="lo" disabled><kbd>${k + 1}</kbd><span class="hz big">${x[0]}</span></button>`,
  )
  .join("");
