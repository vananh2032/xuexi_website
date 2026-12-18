/* Tra từ, sổ từ sai, hộp thoại, Hanzi Writer, trang chi tiết từ, hướng dẫn giọng đọc, sao lưu, nhắc học, hồ sơ.
   Các tệp trong js/ dùng chung tên biến với nhau và phải nạp đúng thứ tự số trong index.html. */

/* ================= từ điển tra nhanh: mọi từ của 6 cấp ================= */
const WALL = {};
for (const l of LVS)
  W[l].forEach((w) => {
    if (!WALL[w.h]) WALL[w.h] = w;
  });
const SALL = LVS.flatMap((l) => (SEN[l] || []).map((s) => ({ s, l })));

/* ================= sổ từ sai ================= */
function miss(w) {
  if (!w || !w.h || !WALL[w.h]) return;
  S.wrong = S.wrong || {};
  S.wrong[w.h] = (S.wrong[w.h] || 0) + 1;
}
const wrongList = () =>
  Object.keys(S.wrong || {})
    .filter((h) => S.wrong[h] > 0 && WALL[h])
    .sort((a, b) => S.wrong[b] - S.wrong[a])
    .map((h) => WALL[h]);

/* ================= hộp thoại dùng chung ================= */
function mdOpen(html, cls) {
  $("mdBody").innerHTML = html;
  $("md").className = "md " + (cls || "");
  document.body.style.overflow = "hidden";
  $("mdX").focus();
}
function mdClose() {
  $("md").classList.add("hide");
  if ($("les").classList.contains("hide")) document.body.style.overflow = "";
  $("mdBody").innerHTML = "";
}
$("mdX").onclick = mdClose;
$("md").onclick = (e) => {
  if (e.target === $("md")) mdClose();
};
addEventListener(
  "keydown",
  (e) => {
    if (e.key === "Escape" && !$("md").classList.contains("hide")) {
      e.stopImmediatePropagation();
      mdClose();
    }
  },
  true,
);

/* ================= Hanzi Writer: thứ tự nét ================= */
let HWP = null;
function hwLoad() {
  if (window.HanziWriter) return Promise.resolve(window.HanziWriter);
  if (HWP) return HWP;
  HWP = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/hanzi-writer@3.7.2/dist/hanzi-writer.min.js";
    s.onload = () => res(window.HanziWriter);
    s.onerror = () => {
      HWP = null;
      rej(new Error("hw"));
    };
    document.head.appendChild(s);
  });
  return HWP;
}
/* đổi biến màu (có light-dark) thành rgb thật để thư viện vẽ nét hiểu được */
const css = (v) => {
  const e = document.createElement("i");
  e.style.color = `var(${v})`;
  document.body.appendChild(e);
  const c = getComputedStyle(e).color;
  e.remove();
  return c || "#c8281f";
};
function hwOpts(size, extra) {
  return Object.assign(
    {
      width: size,
      height: size,
      padding: Math.round(size * 0.06),
      strokeColor: inkCol(),
      radicalColor: css("--red"),
      outlineColor: css("--line"),
      drawingColor: inkCol(),
      highlightColor: css("--jade"),
      drawingWidth: Math.max(14, size * 0.05),
      strokeAnimationSpeed: 1.1,
      delayBetweenStrokes: 220,
      showHintAfterMisses: 2,
      highlightOnComplete: true,
    },
    extra || {},
  );
}

/* ================= trang chi tiết từ ================= */
function radOf(c) {
  const r = RAD.find((x) => x[3].includes(c) || x[0] === c);
  return r;
}
function wordDetail(h) {
  const w = WALL[h];
  if (!w) return;
  const lvOf = LVS.find((l) => W[l].includes(w)) || w.l,
    tp = (TOP[w.l] && TOP[w.l][w.tp]) || null;
  const chars = [...new Set([...w.h].filter((c) => /[一-鿿]/.test(c)))];
  const rel = Object.values(WALL)
    .filter((x) => x !== w && chars.some((c) => x.h.includes(c)))
    .slice(0, 12);
  const vd = (window.HSK_VD || {})[w.h],
    vds = !vd ? [] : Array.isArray(vd[0]) ? vd : [vd];
  const sens = vds
    .map((s) => ({ s }))
    .concat(SALL.filter((o) => o.s[0].split(" ").includes(w.h) || o.s[0].replace(/ /g, "").includes(w.h)))
    .slice(0, 3);
  const hv = hvRaw(w.h),
    wc = (S.wrong || {})[w.h] || 0,
    box = S.box[w.h] || 0;
  mdOpen(
    `<div class="wdh"><div><div class="hz wdbig">${esc(w.h)}</div><div class="wdpy">${esc(w.p)}</div><div class="wdmn">${esc(w.m)}</div>
  <div class="wdtags"><span>HSK ${lvOf}</span>${tp ? `<span>${esc(tp.t)}</span>` : ""}${hv ? `<span class="hvtag">Hán Việt: ${esc(hv)}</span>` : ""}<span>${box >= 2 ? "Đã nhớ" : box ? "Đang học" : "Chưa học"}</span>${wc ? `<span class="bad">Sai ${wc} lần</span>` : ""}</div>
  <div class="setrow"><button class="btn p" data-say="${esc(w.h)}">${IC.spk}Nghe</button><button class="btn" data-say="${esc(w.h)}" data-r=".55">${IC.slow}Nghe chậm</button></div></div></div>
 <h3 class="wdsec">Thứ tự nét</h3><div class="wdchars">${chars
   .map((c, i) => {
     const r = radOf(c);
     return `<div class="wdc"><div class="wdhw" id="wdhw${i}" data-c="${esc(c)}"></div>${hvRaw(c) ? `<b class="hvt">${esc(hvRaw(c))}</b>` : ""}<button class="btn" data-anim="${i}">Xem viết nét</button>${r ? `<small>Bộ <span class="hz">${esc(r[0])}</span> ${esc(r[1])} · ${esc(r[2])}</small>` : ""}</div>`;
   })
   .join("")}</div>
 ${sens.length ? `<h3 class="wdsec">Câu ví dụ</h3><div class="exs">${sens.map((o) => `<div class="ex"><button class="spk" data-say="${esc(o.s[0].replace(/ /g, ""))}" aria-label="Nghe">${IC.spk}</button><div><div class="hz">${esc(o.s[0].replace(/ /g, ""))}</div><div class="p">${esc(o.s[1])}</div><div class="v">${esc(o.s[2])}</div></div></div>`).join("")}</div>` : ""}
 ${rel.length ? `<h3 class="wdsec">Từ có chung chữ</h3><div class="wlist">${rel.map((x) => `<button data-wd="${esc(x.h)}"><span class="hz">${esc(x.h)}</span><small>${esc(x.p)} · ${esc(x.m)}</small></button>`).join("")}</div>` : ""}`,
    "wd",
  );
  const ws = [];
  hwLoad()
    .then((HW) => {
      chars.forEach((c, i) => {
        const el = $("wdhw" + i);
        if (!el) return;
        try {
          ws[i] = HW.create(el, c, hwOpts(132, { showOutline: true, showCharacter: true }));
        } catch (e) {}
      });
    })
    .catch(() => {
      document.querySelectorAll(".wdhw").forEach((el) => {
        el.innerHTML = `<span class="hz">${esc(el.dataset.c)}</span>`;
        el.classList.add("off");
      });
    });
  $("mdBody").onclick = (e) => {
    const a = e.target.closest("[data-anim]");
    if (a) {
      const wr = ws[+a.dataset.anim];
      if (wr) wr.animateCharacter();
      else toast("Chưa tải được dữ liệu nét chữ, kiểm tra mạng");
      return;
    }
    const r = e.target.closest("[data-wd]");
    if (r) wordDetail(r.dataset.wd);
  };
  say(w.h);
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-wd]");
  if (b && !b.closest("#mdBody")) wordDetail(b.dataset.wd);
});

/* ================= hướng dẫn giọng đọc ================= */
function voiceHelp(auto) {
  if (auto) {
    toast("Máy chưa có giọng đọc tiếng Trung, âm thanh có thể sai. Xem cách cài trong Hồ sơ › Cài đặt.");
    return;
  }
  mdOpen(`<h2 style="font-size:26px;font-weight:800">Cài giọng đọc tiếng Trung</h2><p class="muted">Trang dùng giọng đọc có sẵn trong máy của bạn. Nếu không nghe được hoặc nghe như giọng Việt đọc chữ Hán, hãy cài giọng tiếng Trung (Quan Thoại) rồi mở lại trình duyệt.</p>
 <div class="vhelp"><div><b>iPhone / iPad</b><p>Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Trung (Trung Quốc đại lục) → tải một giọng, ví dụ Tingting.</p></div>
 <div><b>Android</b><p>Cài đặt → Hệ thống → Ngôn ngữ → Đầu ra chuyển văn bản thành lời nói → Công cụ của Google → Cài đặt → Cài đặt dữ liệu giọng nói → Tiếng Trung (Quan Thoại).</p></div>
 <div><b>Windows 10 / 11</b><p>Cài đặt → Thời gian và ngôn ngữ → Ngôn ngữ và khu vực → Thêm ngôn ngữ → 中文(中华人民共和国) → đánh dấu "Chuyển văn bản thành giọng nói" → cài xong khởi động lại trình duyệt.</p></div>
 <div><b>Mac</b><p>Cài đặt hệ thống → Trợ năng → Nội dung được đọc → Giọng hệ thống → Quản lý giọng → Tiếng Trung (Trung Quốc đại lục).</p></div></div>
 <p class="note">Mẹo: Chrome trên máy tính thường có sẵn giọng "Google 普通话" khi có mạng. Sau khi cài, chọn giọng ở Hồ sơ › Cài đặt › Giọng đọc.</p>`);
}
function voiceUI() {
  const sel = $("voiceSel");
  if (!sel) return;
  if (!zhList.length) {
    sel.innerHTML = "<option>Chưa có giọng tiếng Trung</option>";
    sel.disabled = true;
    $("voiceSt").textContent = tts
      ? "Đang dùng giọng đọc của Claude."
      : 'Máy chưa có giọng tiếng Trung: bấm "Cách cài giọng".';
    $("voiceSt").className = "note " + (tts ? "" : "warn");
    return;
  }
  sel.disabled = false;
  sel.innerHTML = zhList
    .map(
      (v) =>
        `<option value="${esc(v.name)}" ${zh && zh.name === v.name ? "selected" : ""}>${esc(v.name)} (${esc(v.lang)})</option>`,
    )
    .join("");
  $("voiceSt").textContent = `Có ${zhList.length} giọng tiếng Trung trên máy.`;
  $("voiceSt").className = "note";
}
$("voiceSel").onchange = () => {
  S.voice = $("voiceSel").value;
  save();
  lv();
  say("你好，我们一起学习汉语吧");
};
$("voiceTest").onclick = () => say("你好，我们一起学习汉语吧");
$("voiceHelpB").onclick = () => voiceHelp(false);
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-vhelp]")) voiceHelp(false);
});

/* ================= sao lưu / khôi phục ================= */
function dl(name, text, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 500);
}
$("bkOut").onclick = () => {
  const d = new Date(),
    n = `tien-do-tieng-trung-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}.json`;
  dl(
    n,
    JSON.stringify({ app: "chinh-phuc-tieng-trung", v: 1, at: d.toISOString(), s: S }),
    "application/json",
  );
  toast("Đã tải tệp sao lưu. Mở trang trên máy khác và bấm Khôi phục từ tệp.");
};
$("bkIn").onclick = () => $("bkFile").click();
$("bkFile").onchange = async () => {
  const f = $("bkFile").files[0];
  $("bkFile").value = "";
  if (!f) return;
  try {
    const j = JSON.parse(await f.text()),
      s = j && j.s ? j.s : j;
    if (!s || typeof s !== "object" || !("box" in s) || !("xp" in s)) throw 0;
    S = merge(S, s);
    save();
    pushNow();
    setLv(S.lv);
    hdr();
    profRender();
    toast("Đã khôi phục và gộp tiến độ từ tệp");
  } catch (e) {
    toast("Tệp không đúng định dạng sao lưu của trang");
  }
};

/* ================= nhắc học mỗi ngày (.ics) ================= */
$("remT").value = S.remT || "20:00";
$("remT").onchange = () => {
  S.remT = $("remT").value;
  save();
  notifMeta();
};
$("remIcs").onclick = () => {
  const [t1, t2] = ($("remT").value || "20:00").split(":"),
    d = new Date(),
    p = (n) => String(n).padStart(2, "0"),
    url = location.href.split("#")[0];
  const st = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(t1)}${p(t2)}00`,
    now = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Chinh phuc tieng Trung//VI",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:xuexi-" + Date.now() + "@chinh-phuc-tieng-trung",
    "DTSTAMP:" + now,
    "DTSTART:" + st,
    "DURATION:PT15M",
    "RRULE:FREQ=DAILY",
    "SUMMARY:Học tiếng Trung 15 phút",
    "DESCRIPTION:Giữ chuỗi ngày học! Mở trang: " + url,
    "URL:" + url,
    "BEGIN:VALARM",
    "TRIGGER:PT0M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Đến giờ học tiếng Trung rồi!",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  S.remT = $("remT").value;
  save();
  dl("nhac-hoc-tieng-trung.ics", ics, "text/calendar");
  toast("Mở tệp vừa tải để thêm lời nhắc hằng ngày vào lịch");
};
/* ---- thông báo nhắc học (không cần máy chủ) ----
   Trang ghi "hôm nay đã học chưa" vào bộ nhớ đệm để service worker đọc được.
   Chrome/Edge trên Android (đã cài trang như ứng dụng) cho chạy nền định kỳ: sw.js tự hiện thông báo
   sau giờ nhắc nếu hôm nay chưa học. Các trình duyệt khác chỉ nhắc khi người học mở trang. */
const notifOk = () => "Notification" in window && "serviceWorker" in navigator;
async function notifMeta() {
  if (!S.notif || !("caches" in window)) return;
  try {
    const c = await caches.open("xuexi-meta"),
      old = await c.match("meta.json").then((r) => (r ? r.json() : {})).catch(() => ({}));
    await c.put(
      "meta.json",
      new Response(JSON.stringify({ on: true, t: S.remT || "20:00", day: S.day === dstr(new Date()) && S.today > 0 ? S.day : "", streak: streakNow(), sent: old.sent || "" }), {
        headers: { "content-type": "application/json" },
      }),
    );
  } catch (e) {}
}
async function notifSync() {
  try {
    const reg = await navigator.serviceWorker.ready;
    if (!reg.periodicSync) return false;
    const st = await navigator.permissions.query({ name: "periodic-background-sync" }).catch(() => null);
    if (st && st.state !== "granted") return false;
    if (S.notif) await reg.periodicSync.register("nhac-hoc", { minInterval: 3 * 3600 * 1000 });
    else await reg.periodicSync.unregister("nhac-hoc");
    return true;
  } catch (e) {
    return false;
  }
}
async function notifUI() {
  const b = $("remNotif"),
    st = $("remNotifSt");
  if (!b) return;
  if (!notifOk()) {
    b.classList.add("hide");
    st.textContent = "Trình duyệt này chưa hỗ trợ thông báo. Hãy dùng lời nhắc trong lịch ở trên.";
    return;
  }
  const on = S.notif && Notification.permission === "granted";
  b.textContent = on ? "Tắt thông báo nhắc học" : "Bật thông báo nhắc học";
  if (!on) {
    st.textContent =
      Notification.permission === "denied"
        ? "Bạn đã chặn thông báo của trang. Mở cài đặt trang web của trình duyệt để cho phép lại."
        : "Trang sẽ gửi thông báo sau giờ học đã chọn nếu hôm nay bạn chưa học.";
    return;
  }
  const bg = await notifSync();
  st.textContent = bg
    ? "Đã bật. Điện thoại sẽ tự nhắc sau giờ học nếu hôm nay bạn chưa học (thời điểm có thể lệch vài giờ tùy máy)."
    : "Đã bật, nhưng trình duyệt này chỉ nhắc khi bạn mở trang. Muốn được nhắc cả khi không mở trang: dùng Chrome trên Android và cài trang như ứng dụng, hoặc thêm lời nhắc vào lịch ở trên (cách chắc chắn nhất, kể cả iPhone).";
}
$("remNotif").onclick = async () => {
  if (S.notif && Notification.permission === "granted") {
    S.notif = false;
    save();
    await notifSync();
    try {
      await caches.delete("xuexi-meta");
    } catch (e) {}
    toast("Đã tắt thông báo nhắc học");
    return notifUI();
  }
  const p = await Notification.requestPermission();
  if (p !== "granted") {
    toast("Chưa được phép gửi thông báo");
    return notifUI();
  }
  S.notif = true;
  S.remT = $("remT").value || "20:00";
  save();
  await notifMeta();
  toast("Đã bật thông báo nhắc học lúc " + S.remT);
  notifUI();
};
function remindCheck() {
  notifMeta();
  notifUI();
  if (!S.remT) return;
  const [h, m] = S.remT.split(":").map(Number),
    n = new Date(),
    t = dstr(n);
  if (n.getHours() * 60 + n.getMinutes() >= h * 60 + m && !(S.day === t && S.today > 0))
    setTimeout(
      () =>
        toast(
          streakNow()
            ? `Đã đến giờ học! Học một bài để giữ chuỗi ${streakNow()} ngày nhé.`
            : "Đã đến giờ học! Làm một bài 5 phút nhé.",
        ),
      1500,
    );
}

/* ================= hồ sơ: thành tích, thống kê, sổ từ sai ================= */
function statsRender() {
  const t = dayN(dstr(new Date())),
    days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5);
    days.push({
      k: dstr(d),
      lab: d.getDate() + "/" + (d.getMonth() + 1),
      v: (S.hist || {})[dstr(d)] || 0,
      today: i === 0,
    });
  }
  const max = Math.max(50, ...days.map((d) => d.v)),
    W0 = 300,
    H0 = 130,
    top = 14,
    bot = 22,
    bw = W0 / 14,
    ih = H0 - top - bot,
    sum = days.reduce((a, d) => a + d.v, 0),
    act = days.filter((d) => d.v > 0).length;
  const bars = days
    .map((d, i) => {
      const h = d.v ? Math.max(3, (d.v / max) * ih) : 0,
        x = i * bw + 3,
        w = bw - 6,
        y = top + ih - h,
        r = Math.min(4, h, w / 2);
      const path = h
        ? `M${x} ${top + ih}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${top + ih}Z`
        : "";
      return `<g class="bar${d.today ? " td" : ""}"><rect x="${i * bw}" y="${top}" width="${bw}" height="${ih}" fill="transparent"/>${path ? `<path d="${path}"/>` : ""}<title>${d.lab}: ${d.v} XP</title>${i % 2 === 1 || d.today ? `<text x="${x + w / 2}" y="${H0 - 6}" text-anchor="middle">${d.today ? "Nay" : d.lab}</text>` : ""}</g>`;
    })
    .join("");
  const goal = top + ih - (50 / max) * ih;
  const all = Object.values(WALL),
    bx = (h) => S.box[h] || 0,
    c = [
      all.filter((w) => !bx(w.h)).length,
      all.filter((w) => bx(w.h) >= 1 && bx(w.h) <= 2).length,
      all.filter((w) => bx(w.h) >= 3 && bx(w.h) <= 4).length,
      all.filter((w) => bx(w.h) >= 5).length,
    ];
  const due = all.filter((w) => bx(w.h) && S.due[w.h] && S.due[w.h] <= Date.now()).length;
  $("stats").innerHTML =
    `<p class="muted" style="margin:0 0 6px;font-size:14px">XP 14 ngày qua: <b style="color:var(--ink)">${sum} XP</b> · học ${act}/14 ngày</p>
 <svg class="xpc" viewBox="0 0 ${W0} ${H0}" role="img" aria-label="Biểu đồ XP 14 ngày qua: ${days.map((d) => d.lab + " " + d.v).join(", ")}"><line x1="0" x2="${W0}" y1="${top + ih}" y2="${top + ih}" class="base"/><line x1="0" x2="${W0}" y1="${goal}" y2="${goal}" class="goal"/><text x="${W0}" y="${goal - 4}" text-anchor="end" class="gl">mục tiêu 50</text>${bars}</svg>
 <div class="achv" style="margin-top:12px"><div><b>${due}</b><span>thẻ cần ôn hôm nay</span></div><div><b>${c[1]}</b><span>từ đang học</span></div><div><b>${c[2] + c[3]}</b><span>từ đã vững (${c[3]} thuộc lòng)</span></div></div>
 <div class="setrow"><button class="btn p" data-go="due">Ôn thẻ đến hạn</button></div>`;
}
/* ================= xuất sang Anki =================
   Tệp văn bản cách nhau bằng tab, có dòng tiêu đề cho Anki 2.1.55 trở lên:
   mặt trước là chữ Hán, mặt sau là pinyin, nghĩa và âm Hán Việt; cột 3 là nhãn (tag). */
function ankiExport(list, name, tag) {
  if (!list.length) return toast("Chưa có từ nào để tải");
  const clean = (s) => String(s).replace(/[\t\r\n]+/g, " ");
  const rows = list.map((w) => {
    const hv = hvRaw(w.h);
    const back = `<div style="font-size:1.3em;color:#c8281f">${esc(w.p)}</div><div>${esc(w.m)}</div>${hv ? `<div style="color:#0b7a6e">Hán Việt: ${esc(hv)}</div>` : ""}`;
    return [`<span style="font-size:2em">${esc(w.h)}</span>`, back, `HSK${w.l} ${tag}`].map(clean).join("\t");
  });
  dl(name, ["#separator:tab", "#html:true", "#tags column:3", ...rows].join("\n") + "\n", "text/tab-separated-values");
  toast(`Đã tải ${list.length} thẻ. Mở Anki → Tệp → Nhập để thêm vào bộ thẻ.`);
}
$("ankiLv").onclick = () => ankiExport(words(), `anki-hsk${S.lv}.txt`, "chinh-phuc-tieng-trung");
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-anki]");
  if (b) ankiExport(wrongList(), "anki-so-tu-sai.txt", "so-tu-sai");
});
function wrongRender() {
  const l = wrongList();
  $("wrongBox").innerHTML = l.length
    ? `<p class="muted" style="margin:0 0 10px;font-size:14px">${l.length} từ bạn hay làm sai. Bấm một từ để xem chi tiết; ôn đúng sẽ tự gạch khỏi sổ.</p><div class="wlist">${l
        .slice(0, 16)
        .map(
          (w) =>
            `<button data-wd="${esc(w.h)}"><span class="hz">${esc(w.h)}</span><small>${esc(w.m)} · sai ${S.wrong[w.h]}</small></button>`,
        )
        .join(
          "",
        )}</div><div class="setrow"><button class="btn p" data-go="wrong">Ôn sổ từ sai</button><button class="btn" data-anki="wrong">Tải về Anki</button></div>`
    : '<p class="muted" style="margin:0">Sổ đang trống. Những từ bạn làm sai trong bài học, luyện tập, trò chơi và thi thử sẽ được ghi vào đây.</p>';
}
document.addEventListener("click", (e) => {
  const g = e.target.closest("[data-go]");
  if (!g) return;
  fcMode = g.dataset.go;
  document
    .querySelectorAll("#fcMode button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === fcMode));
  fcInit();
  location.hash = "tu-vung";
});
function profRender() {
  accUI();
  const stN = Object.values(S.les).reduce((a, b) => a + (b || 0), 0);
  $("achv").innerHTML = [
    [S.xp, "tổng XP"],
    [wordsN(), "từ đã nhớ"],
    [gatesN(), "cúp chặng"],
    [stN, "sao"],
    [streakNow(), "ngày liên tiếp"],
    ["HSK " + topLv(), "cấp hiện tại"],
  ]
    .map((x) => `<div><b>${esc(x[0])}</b><span>${x[1]}</span></div>`)
    .join("");
  $("tbest").innerHTML = LVS
    .map(
      (l) =>
        `<div class="${lvPassed(l) ? "ok" : ""}"><small>Thi HSK ${l}</small><b>${S.test[l] != null ? S.test[l] + "%" : "–"}</b>${(S.testF || {})[l] != null ? `<small>đề chuẩn ${S.testF[l]}/${FULL[l].max}</small>` : ""}</div>`,
    )
    .join("");
  {S.stk=S.stk||{};const n=STK.filter(t=>S.stk[t.id]).length;$('stkT').textContent='Sổ tay sticker · '+n+' / '+STK.length;$('stkG').innerHTML=STK.map(t=>{const c=S.stk[t.id]||0;return `<div class="stkc ${c?'':'no'}" title="${c?t.n+' ×'+c:'Chưa có'}"><span class="stki">${stkSvg(t)}</span><small>${c?t.n:'?'}</small>${c>1?`<em>×${c}</em>`:''}</div>`}).join('')}
  {
    let got = 0,
      all = 0;
    $("cups").innerHTML = LVS
      .map(
        (l) =>
          `<div class="cabrow"><b>HSK ${l}</b><div class="cabcups">${(TOP[l] || [])
            .map((tp, ti) => {
              const c = cupOf(l, ti);
              all++;
              if (c) got++;
              return `<div class="cupc t-${c ? c.t : "l"}" title="${esc("Chặng " + (ti + 1) + ": " + tp.t + (c ? " · " + CUPN[c.t] : " · chưa nhận"))}">${cupSvg()}<small>${ti + 1}</small></div>`;
            })
            .join("")}</div></div>`,
      )
      .join("");
    $("cupsT").textContent = "Tủ cúp · " + got + " / " + all;
  }
  $("frz").innerHTML =
    `<span class="ice" aria-hidden="true">冰</span><span><b>${S.frz || 0}/2 băng giữ chuỗi</b><small>Học đủ mỗi 7 ngày liên tiếp được tặng 1 băng. Lỡ nghỉ một ngày, băng tự dùng để giữ chuỗi.</small></span>`;
  
  $("hvB").textContent = "Âm Hán Việt: " + (S.hvOff ? "Tắt" : "Bật");
  $("recB").textContent = "Giọng đọc từ vựng: " + (S.recOff ? "Chỉ giọng máy" : "Giọng người thật");
  $("recVol").value = Math.round(recVol() * 100);
  $("hideMe").textContent = S.hideBoard ? "Hiện tôi trên bảng xếp hạng" : "Ẩn tôi khỏi bảng xếp hạng";
  statsRender();
  wrongRender();
  voiceUI();
  boardRender();
  $("installB").classList.toggle("hide", !instEv);
}
$("hvB").onclick = () => {
  S.hvOff = !S.hvOff;
  save();
  profRender();
  fcShow();
  toast(S.hvOff ? "Đã ẩn âm Hán Việt" : "Đã hiện âm Hán Việt dưới mỗi từ");
};
$("recB").onclick = () => {
  S.recOff = !S.recOff;
  save();
  profRender();
  toast(
    S.recOff
      ? hasVoice()
        ? "Mọi thứ sẽ đọc bằng giọng máy"
        : "Máy chưa có giọng tiếng Trung nên vẫn dùng bản ghi người thật"
      : "Từ vựng và bài phát âm dùng bản ghi người thật",
  );
  say("你好");
};
$("recVol").oninput = () => {
  S.recVol = +$("recVol").value / 100;
  if (audEl) audEl.volume = recVol();
};
$("recVol").onchange = () => {
  save();
  say("学习");
};
/* phát một từ (bản ghi giọng người) rồi một câu (giọng máy) để so độ to */
$("recVolTest").onclick = () => {
  say("学习");
  setTimeout(() => say("我们一起学习汉语吧。"), 1400);
};
$("hideMe").onclick = () => {
  S.hideBoard = !S.hideBoard;
  save();
  pushNow();
  profRender();
  toast(S.hideBoard ? "Đã ẩn bạn khỏi bảng xếp hạng" : "Bạn đã có mặt trên bảng xếp hạng");
};

/* ---------- thẻ tra nhanh khi bấm một từ trong bài đọc / hội thoại ---------- */
let VSORT = null;
const vocabSorted = () =>
  VSORT || (VSORT = Object.values(WALL).sort((a, b) => b.h.length - a.h.length || a.l - b.l));
/* bọc các từ HSK trong câu thành <span class="w"> (khớp từ dài nhất trước) */
function wordize(str) {
  const vs = vocabSorted();
  let out = "",
    s = String(str);
  while (s) {
    const w = vs.find((v) => s.startsWith(v.h));
    if (w) {
      out += `<span class="w" data-h="${esc(w.h)}">${esc(w.h)}</span>`;
      s = s.slice(w.h.length);
    } else {
      out += esc(s[0]);
      s = s.slice(1);
    }
  }
  return out;
}
function wpClose() {
  const el = $("wpop");
  if (el) el.remove();
  document.querySelectorAll(".w.on").forEach((x) => x.classList.remove("on"));
}
function wordPop(span) {
  const h = span.dataset.h,
    w = WALL[h];
  if (!w) return;
  const was = $("wpop") && $("wpop").dataset.h === h;
  wpClose();
  if (was) return;
  span.classList.add("on");
  const hv = hvOf(h),
    inBox = S.box[h] > 0,
    queued = S.qd && S.qd[h];
  const el = document.createElement("div");
  el.id = "wpop";
  el.dataset.h = h;
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", "Nghĩa của " + h);
  el.innerHTML = `<div class="wph"><span class="hz">${esc(h)}</span><div><b>${esc(w.p)}</b><small>HSK ${w.l}${hv ? " · Hán Việt: " + esc(hv) : ""}</small></div><button class="wpx" aria-label="Đóng">✕</button></div><div class="wpm">${esc(w.m)}</div><div class="wpb"><button class="btn" data-wps>${IC.spk}Nghe</button><button class="btn" data-wpa ${inBox || queued ? "disabled" : ""}>${inBox ? "Trong thẻ ôn ✓" : queued ? "Đã thêm ✓" : "+ Thẻ ôn"}</button><button class="btn" data-wpd>Chi tiết</button></div>`;
  document.body.appendChild(el);
  const r = span.getBoundingClientRect(),
    pw = el.offsetWidth,
    ph = el.offsetHeight;
  let x = Math.min(Math.max(8, r.left + r.width / 2 - pw / 2), innerWidth - pw - 8);
  const below = r.bottom + 10 + ph < innerHeight - 70;
  el.style.left = x + "px";
  el.style.top = (below ? r.bottom + 10 : Math.max(8, r.top - 10 - ph)) + "px";
  el.classList.add(below ? "dn" : "up");
  say(h);
  el.onclick = (e) => {
    if (e.target.closest(".wpx")) wpClose();
    else if (e.target.closest("[data-wps]")) say(h);
    else if (e.target.closest("[data-wpd]")) {
      wpClose();
      wordDetail(h);
    } else if (e.target.closest("[data-wpa]")) {
      S.qd = S.qd || {};
      S.qd[h] = 1;
      save();
      const b = e.target.closest("[data-wpa]");
      b.disabled = true;
      b.textContent = "Đã thêm ✓";
    }
  };
}
document.addEventListener("click", (e) => {
  if ($("wpop") && !e.target.closest("#wpop") && !e.target.closest(".w")) wpClose();
});
addEventListener("keydown", (e) => e.key === "Escape" && wpClose());
addEventListener("hashchange", wpClose);
