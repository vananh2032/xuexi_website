/* Tài khoản, đồng bộ tiến độ và bảng xếp hạng (Claude hoặc Firebase).
   Các tệp trong js/ dùng chung tên biến với nhau và phải nạp đúng thứ tự số trong index.html. */

/* ================= accounts, sync, leaderboard =================
 Thứ tự ưu tiên: (1) chạy trong Claude → tài khoản Claude; (2) có cấu hình Firebase trong config.js → đăng nhập Google;
 (3) không có gì → chế độ khách, lưu trên trình duyệt, có Sao lưu / Khôi phục bằng tệp. */
const CFG = window.XUEXI_CONFIG || {};
let BK = null,
  UID = null,
  lastPush = "",
  lastBoard = "",
  syncAt = 0,
  boardRows = [],
  myName = "",
  accMsg = "",
  accMode = "guest",
  authKnown = false /* đã biết người dùng có đăng nhập hay chưa (dùng cho phần học thử) */,
  FB = null;
const dnum = (d) => {
  if (!d) return 0;
  const [a, b, c] = String(d).split("-").map(Number);
  return a * 1e4 + b * 100 + c;
};
function merge(a, b) {
  b = b || {};
  /* hai máy có thể đang học hai chuẩn khác nhau: đưa b về cùng chuẩn với a trước khi gộp */
  if ((b.std || "2") !== (a.std || "2")) b = stdView(b, a.std || "2");
  const o = Object.assign(fresh(a.lv), a);
  const mx = (x, y) => {
    const r = Object.assign({}, x || {});
    for (const k in y || {}) {
      const v = y[k];
      if (typeof v !== "number") continue;
      r[k] = r[k] == null ? v : Math.max(r[k], v);
    }
    return r;
  };
  ["box", "due", "les", "test", "gok", "open", "wrong", "hist", "testF", "stk", "hwOk", "tn"].forEach((k) => {
    o[k] = mx(a[k], b[k]);
  });
  o.best = {};
  new Set([...Object.keys(a.best || {}), ...Object.keys(b.best || {})]).forEach((k) => {
    const x = (a.best || {})[k],
      y = (b.best || {})[k];
    o.best[k] = x == null ? y : y == null ? x : k.startsWith("mg") ? Math.min(x, y) : Math.max(x, y);
  });
  o.xp = Math.max(a.xp || 0, b.xp || 0);
  o.frz = Math.max(a.frz || 0, b.frz || 0);
  const da = dnum(a.day),
    db = dnum(b.day);
  if (db > da) {
    o.day = b.day;
    o.streak = b.streak || 0;
    o.today = b.today || 0;
  } else if (db === da) {
    o.streak = Math.max(a.streak || 0, b.streak || 0);
    o.today = Math.max(a.today || 0, b.today || 0);
  }
  if (typeof b.hideBoard === "boolean") o.hideBoard = b.hideBoard;
  /* tiến độ của chuẩn đang không học: gộp từng phần như trên */
  const aa = a.alt || {},
    ba = b.alt || {};
  o.alt = {};
  new Set([...Object.keys(aa), ...Object.keys(ba)]).forEach((sd) => {
    const x = aa[sd] || {},
      y = ba[sd] || {},
      r = {};
    ["les", "test", "testF", "open", "gok"].forEach((k) => (r[k] = mx(x[k], y[k])));
    r.lv = Math.max(x.lv || 1, y.lv || 1);
    o.alt[sd] = r;
  });
  o.std = a.std || "2";
  return o;
}
const topLv = () => {
  let m = 1;
  for (const l of [1, 2, 3]) if (lvPassed(l)) m = l + 1;
  return m;
};
const gatesN = () => Object.keys(S.les).filter((k) => k.endsWith("-b") && S.les[k] > 0).length;
const wordsN = () => Object.values(S.box).filter((v) => v >= 2).length;
function pushNow() {
  if (!READY || !BK) return;
  const js = JSON.stringify(S);
  if (js !== lastPush) {
    lastPush = js;
    BK.save(JSON.parse(js))
      .then(() => {
        syncAt = Date.now();
        accUI();
      })
      .catch(() => {
        lastPush = "";
        accMsg = "Chưa lưu được lên máy chủ, sẽ thử lại khi bạn học tiếp.";
        accUI();
      });
  }
  const row = {
      u: UID,
      name: myName || "Học viên",
      xp: S.xp,
      words: wordsN(),
      gates: gatesN(),
      lv: topLv(),
      at: Date.now(),
    },
    rk = JSON.stringify([row.xp, row.words, row.gates, row.lv, S.hideBoard, row.name]);
  if (rk !== lastBoard) {
    lastBoard = rk;
    BK.board(S.hideBoard ? null : row, row).catch(() => {
      lastBoard = "";
    });
  }
}
/* backend 1: Claude */
async function claudeBK() {
  const u = await window.claude.use("user"),
    db = await window.claude.use("db");
  if (!u || !db) return null;
  const id = await u.id();
  if (!id) return null;
  let name = "";
  try {
    const ps = await u.profiles([id]);
    name = (ps[id] && ps[id].name) || "";
  } catch (e) {}
  return {
    kind: "claude",
    id,
    name,
    async load() {
      const snap = await db
        .collection("data/users/" + id)
        .doc("progress")
        .get();
      if (snap.exists) {
        const r = snap.data();
        return (r && r.s) || null;
      }
      if (snap.metadata && snap.metadata.fromCache) throw new Error("offline");
      return null;
    },
    save(s) {
      return db
        .collection("data/users/" + id)
        .doc("progress")
        .set({ s, at: Date.now() });
    },
    board(row) {
      const d = db.doc("board/" + id);
      return row ? d.set(row) : d.delete();
    },
    watch(cb) {
      const on = (s2) => cb(s2.docs.map((d) => Object.assign({ u: d.id }, d.data())));
      try {
        db.collection("board")
          .orderBy("xp", "desc")
          .limit(30)
          .onSnapshot(on, () => {
            try {
              db.collection("board").onSnapshot(on, () => {});
            } catch (e) {}
          });
      } catch (e) {
        try {
          db.collection("board").onSnapshot(on, () => {});
        } catch (e2) {}
      }
    },
    async names(ids) {
      try {
        return await u.profiles(ids);
      } catch (e) {
        return {};
      }
    },
  };
}
/* backend 2: Firebase (Google sign-in + Firestore) */
async function fbLoad() {
  if (FB) return FB;
  const b = "https://www.gstatic.com/firebasejs/10.12.2/";
  const [app, auth, fs] = await Promise.all([
    import(b + "firebase-app.js"),
    import(b + "firebase-auth.js"),
    import(b + "firebase-firestore.js"),
  ]);
  const a = app.initializeApp(CFG.firebase);
  FB = { auth, fs, A: auth.getAuth(a), D: fs.getFirestore(a) };
  return FB;
}
/* giới hạn XP trên bảng xếp hạng: lần đầu tối đa BOARD_NEW, mỗi lần ghi tăng tối đa BOARD_STEP */
const BOARD_NEW = 30000,
  BOARD_STEP = 3000;
function fbBK(user) {
  const { fs, D } = FB,
    id = user.uid;
  return {
    kind: "firebase",
    id,
    name: user.displayName || (user.email || "").split("@")[0] || "",
    async load() {
      const s = await fs.getDoc(fs.doc(D, "progress", id));
      if (!s.exists()) return null;
      const r = s.data().s;
      return typeof r === "string" ? JSON.parse(r) : r || null;
    },
    save(s) {
      return fs.setDoc(fs.doc(D, "progress", id), { s: JSON.stringify(s), at: Date.now() });
    },
    /* Rules trên Firestore chặn tăng XP quá nhanh (xem README); ở đây cũng tự giới hạn
       để bản ghi hợp lệ luôn được chấp nhận, rồi bắt kịp dần qua các lần lưu sau. */
    async board(row, full) {
      const d = fs.doc(D, "board", id);
      const r = Object.assign({}, row || full, { h: !row, name: String((row || full).name || "").slice(0, 40) });
      let cap = BOARD_NEW;
      try {
        const cur = await fs.getDoc(d);
        if (cur.exists()) {
          const c = cur.data(),
            at = c.at && c.at.toMillis ? c.at.toMillis() : 0,
            gain = at ? Math.min(BOARD_STEP, 300 + Math.floor((Date.now() - at) / 500)) : BOARD_STEP;
          cap = (+c.xp || 0) + gain;
        }
      } catch (e) {}
      r.xp = Math.min(r.xp, cap);
      r.at = fs.serverTimestamp();
      return fs.setDoc(d, r);
    },
    watch(cb) {
      fs.onSnapshot(
        fs.query(fs.collection(D, "board"), fs.orderBy("xp", "desc"), fs.limit(60)),
        (s2) =>
          cb(
            s2.docs
              .map((d) => Object.assign({ u: d.id }, d.data()))
              .filter((r) => !r.h)
              .slice(0, 30),
          ),
        () => {},
      );
    },
    async names() {
      return {};
    },
    signOut() {
      return FB.auth.signOut(FB.A);
    },
  };
}
/* Google chặn đăng nhập trong trình duyệt gắn sẵn của Zalo, Facebook, Messenger, Instagram, TikTok…
   (lỗi 403 disallowed_useragent), nên ở đó hướng dẫn mở trang bằng Chrome/Safari thay vì thử đăng nhập. */
function inAppName() {
  const u = navigator.userAgent || "";
  if (/Zalo/i.test(u)) return "Zalo";
  if (/FBAN|FBAV|FB_IAB|FBIOS|FB4A/i.test(u)) return /Messenger/i.test(u) ? "Messenger" : "Facebook";
  if (/Instagram/i.test(u)) return "Instagram";
  if (/musical_ly|BytedanceWebview|TikTok/i.test(u)) return "TikTok";
  if (/\bLine\//.test(u)) return "LINE";
  if (/Android.*;\s?wv\)/.test(u)) return "ứng dụng này";
  return "";
}
function inAppShow(name) {
  const old = $("iab");
  if (old) old.remove();
  const android = /Android/i.test(navigator.userAgent),
    url = location.href,
    d = document.createElement("div");
  d.className = "regwall";
  d.id = "iab";
  d.setAttribute("role", "dialog");
  d.setAttribute("aria-modal", "true");
  d.innerHTML = `<div class="regIn"><h2>Mở bằng ${android ? "Chrome" : "Safari"} để đăng nhập</h2><p class="regWhy">Bạn đang mở trang trong ${esc(name)}. Google không cho đăng nhập ở đây, nên hãy mở trang bằng trình duyệt của máy.</p><ul>${
    android
      ? "<li>Bấm nút <b>Mở bằng Chrome</b> bên dưới, hoặc</li><li>bấm <b>⋮</b> ở góc trên rồi chọn <b>Mở bằng trình duyệt</b>.</li>"
      : "<li>Bấm <b>⋯</b> hoặc biểu tượng chia sẻ ở góc màn hình,</li><li>rồi chọn <b>Mở bằng Safari</b> (hoặc <b>Mở trong trình duyệt</b>).</li>"
  }<li>Hoặc sao chép đường dẫn rồi dán vào ${android ? "Chrome" : "Safari"}.</li></ul>${
    android
      ? `<a class="btn p big" href="intent://${esc(location.host + location.pathname + location.search + location.hash)}#Intent;scheme=https;package=com.android.chrome;end">Mở bằng Chrome</a>`
      : ""
  }<button class="btn${android ? "" : " p big"}" data-iab="copy">Sao chép đường dẫn</button><button class="btn" data-iab="x">Để sau</button><small>Tiến độ học thử ở đây không tự chuyển sang trình duyệt kia; bạn có thể học lại nhanh chặng 1.</small></div>`;
  d.onclick = (e) => {
    const b = e.target.closest("[data-iab]");
    if (!b) return;
    if (b.dataset.iab === "x") return d.remove();
    const ok = () => toast("Đã sao chép đường dẫn. Mở trình duyệt và dán vào ô địa chỉ.");
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(url).then(ok, () => prompt("Sao chép đường dẫn này:", url));
    else prompt("Sao chép đường dẫn này:", url);
  };
  document.body.append(d);
}
function fbFail(e) {
  const c = (e && e.code) || "";
  if (/popup-closed|cancelled-popup/.test(c)) return;
  if (c === "auth/popup-blocked")
    toast("Trình duyệt đã chặn cửa sổ đăng nhập. Hãy cho phép cửa sổ bật lên (pop-up) cho trang này rồi bấm lại.");
  else if (c === "auth/network-request-failed") toast("Chưa đăng nhập được, hãy kiểm tra mạng rồi thử lại.");
  else if (c === "auth/unauthorized-domain") toast("Tên miền này chưa được cho phép đăng nhập (Firebase → Authentication → Authorized domains).");
  else toast("Chưa đăng nhập được" + (c ? " (" + c + ")" : ", kiểm tra mạng"));
}
/* Dùng cửa sổ bật lên (popup), không dùng chuyển trang (redirect): trang chạy trên GitHub Pages khác tên miền
   với Firebase, mà nhiều trình duyệt chặn bộ nhớ chéo tên miền nên redirect không đăng nhập được.
   Khi Firebase đã tải xong thì mở popup ngay trong cú bấm, để trình duyệt (nhất là Safari) không chặn. */
function fbSignIn() {
  const app = inAppName();
  if (app) return inAppShow(app);
  const go = () => FB.auth.signInWithPopup(FB.A, new FB.auth.GoogleAuthProvider()).catch(fbFail);
  if (FB) return go();
  fbLoad().then(go, () => toast("Không tải được dịch vụ đăng nhập, hãy kiểm tra mạng."));
}
async function connect(bk) {
  BK = bk;
  UID = bk.id;
  myName = bk.name || "";
  accMode = bk.kind;
  let done = false;
  const tm = setTimeout(() => {
    if (!done) {
      accMsg = "Đang chờ kết nối máy chủ, tiến độ tạm lưu trên máy này.";
      accUI();
    }
  }, 10000);
  let r = null;
  try {
    r = await bk.load();
  } catch (e) {
    done = true;
    clearTimeout(tm);
    accMsg = "Chưa kết nối được máy chủ, tiến độ tạm lưu trên máy này.";
    accUI();
    return;
  }
  done = true;
  clearTimeout(tm);
  /* máy mới chưa học gì mà tài khoản đang học chuẩn khác: theo chuẩn của tài khoản rồi tải lại trang */
  if (r && (r.std || "2") !== (S.std || "2") && !Object.keys(S.les || {}).length && (S.xp || 0) < 30) {
    S.std = r.std || "2";
    S = merge(S, r);
    save();
    location.reload();
    return;
  }
  if (r) S = merge(S, r);
  READY = true;
  if (typeof wallHide === "function") wallHide();
  accMsg = "";
  lastPush = "";
  lastBoard = "";
  save();
  pushNow();
  setLv(S.lv);
  hdr();
  muteUI();
  accUI();
  bk.watch((rows) => {
    boardRows = rows
      .map((x) => ({
        id: x.u,
        name: x.name || "",
        xp: +x.xp || 0,
        words: +x.words || 0,
        gates: +x.gates || 0,
        lv: +x.lv || 1,
      }))
      .sort((a, b) => b.xp - a.xp)
      .slice(0, 30);
    boardRender();
    miniBoard();
  });
  if (!$("v-ho-so").classList.contains("hide")) profRender();
}
async function accInit() {
  if (window.claude && window.claude.use) {
    try {
      const bk = await claudeBK();
      if (bk) {
        await connect(bk);
        return;
      }
    } catch (e) {}
  }
  if (CFG.firebase && CFG.firebase.apiKey) {
    accMode = "guest-fb";
    accUI();
    try {
      await fbLoad();
      FB.auth.getRedirectResult(FB.A).catch(() => {});
      FB.auth.onAuthStateChanged(FB.A, (u) => {
        authKnown = true;
        if (!u && typeof gateView === "function") {
          gateView();
          if (!$("v-bai-hoc").classList.contains("hide")) pathRender();
        }
        if (u) {
          if (!READY || UID !== u.uid) connect(fbBK(u));
        } else if (BK && BK.kind === "firebase") {
          READY = false;
          BK = null;
          UID = null;
          myName = "";
          boardRows = [];
          accMode = "guest-fb";
          accUI();
          profRender();
          if (typeof gateView === "function") gateView();
        }
      });
    } catch (e) {
      accMsg = "Không tải được dịch vụ đăng nhập, hãy kiểm tra mạng.";
      accUI();
    }
    return;
  }
  accMode = "guest";
  accUI();
}
function accUI() {
  const a = $("accAv"),
    n = $("accNm");
  if (READY) {
    a.textContent = (myName || "H")[0].toUpperCase();
    n.textContent = myName ? myName.split(" ").slice(-1)[0] : "Tôi";
  } else {
    a.textContent = "?";
    n.textContent = "Khách";
  }
  if (!$("acc")) return;
  const t = syncAt
      ? new Date(syncAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
      : "",
    msg = accMsg ? `<p style="color:var(--red)">${esc(accMsg)}</p>` : "";
  if (READY)
    $("acc").innerHTML =
      `<div class="accrow"><span class="avbig">${esc((myName || "H")[0].toUpperCase())}</span><div><b>${esc(myName || "Học viên")}</b><small class="ok">Đã đăng nhập · tiến độ tự đồng bộ</small></div></div><p>${BK.kind === "claude" ? "Tài khoản này gắn với đăng nhập Claude của bạn." : "Tài khoản này gắn với tài khoản Google của bạn."} Mở trang trên điện thoại hay máy tính khác, đăng nhập cùng tài khoản là học tiếp đúng chỗ.${t ? " Đồng bộ lần cuối lúc " + t + "." : ""}</p>${msg}${BK.kind === "firebase" ? '<div class="setrow"><button class="btn" data-acc="out">Đăng xuất</button></div>' : ""}`;
  else if (accMode === "guest-fb")
    $("acc").innerHTML =
      `<div class="accrow"><span class="avbig">?</span><div><b>Đang học thử</b><small>Tiến độ đang lưu trên trình duyệt này</small></div></div><p>Khi chưa có tài khoản, bạn được học thử chặng 1 của HSK 1 và mục Phát âm. Đăng ký bằng Google (miễn phí) để mở toàn bộ lộ trình, đồng bộ tiến độ giữa điện thoại và máy tính, và có tên trên bảng xếp hạng. Tiến độ học thử sẽ được gộp vào tài khoản.</p>${msg}<div class="setrow"><button class="btn p" data-acc="in">${IC.google}Đăng ký / Đăng nhập bằng Google</button></div>`;
  else
    $("acc").innerHTML =
      `<div class="accrow"><span class="avbig">?</span><div><b>Chế độ khách</b><small>Tiến độ lưu trên trình duyệt này</small></div></div><p>Trang chưa bật tài khoản trực tuyến. Muốn học tiếp trên máy khác, hãy bấm <b>Sao lưu tiến độ</b> trong phần Cài đặt bên dưới, rồi mở trang trên máy kia và bấm <b>Khôi phục từ tệp</b>.</p>${msg}`;
  const bn = $("boardNote");
  if (bn)
    bn.textContent = READY
      ? BK.kind === "claude"
        ? "Bảng hiển thị tên tài khoản Claude, cấp độ, số từ và XP của bạn cho những người học khác trên trang này."
        : "Bảng hiển thị tên tài khoản Google, cấp độ, số từ và XP của bạn cho những người học khác trên trang này."
      : "";
  /* trang chưa bật tài khoản trực tuyến thì không có bảng xếp hạng: ẩn hẳn khung này */
  const bp = $("boardPanel");
  if (bp) bp.classList.toggle("hide", !READY && accMode === "guest");
  const hm = $("hideMe");
  if (hm) hm.classList.toggle("hide", !READY);
}
$("acc").onclick = (e) => {
  const b = e.target.closest("[data-acc]");
  if (!b) return;
  if (b.dataset.acc === "in") fbSignIn();
  else if (BK && BK.signOut)
    BK.signOut().then(() => toast("Đã đăng xuất. Tiến độ vẫn được giữ trên máy này."));
};
async function boardRender() {
  const el = $("board");
  if (!READY) {
    el.innerHTML = `<p class="muted">${accMode === "guest" ? "Bảng xếp hạng chưa được bật trên trang này." : "Đăng nhập để xem bảng xếp hạng của những người cùng học."}</p>`;
    return;
  }
  if (!boardRows.length) {
    el.innerHTML = '<p class="muted">Chưa có ai trên bảng. Học một bài để ghi tên đầu tiên!</p>';
    return;
  }
  const need = boardRows.filter((r) => !r.name).map((r) => r.id);
  let ps = {};
  if (need.length && BK) ps = await BK.names(need);
  el.innerHTML = boardRows
    .map((r, i) => {
      const nm = r.name || (ps[r.id] && ps[r.id].name) || "Học viên";
      return `<div class="brow ${r.id === UID ? "me" : ""}"><b class="rk">${i + 1}</b><span class="av">${esc(nm[0].toUpperCase())}</span><span class="nm">${esc(nm)}${r.id === UID ? " (bạn)" : ""}<small>HSK ${r.lv} · ${r.words} từ · ${r.gates} ải</small></span><b class="xp">${r.xp} XP</b></div>`;
    })
    .join("");
}
