/* Service worker: cho phép mở trang khi mất mạng và cài như ứng dụng.
   Tệp của trang: lấy bản mới từ mạng trước, mất mạng thì dùng bản đã lưu.
   Font, Hanzi Writer, dữ liệu nét chữ: dùng bản đã lưu, cập nhật ngầm. */
const V = "xuexi-v33",
  RT = "xuexi-rt";
const SHELL = [
  "./",
  "index.html",
  "style.css",
  "data.js",
  "vidu.js",
  "hsk3.js",
  "nguphap3.js",
  "viet3.js",
  "hanviet.js",
  "pinyin-zi.js",
  "config.js",
  "manifest.webmanifest",
  "audio/list.js",
  "js/01-core.js",
  "js/02-skills.js",
  "js/03-extras.js",
  "js/03b-cute.js",
  "js/03c-sandhi.js",
  "js/03d-pinyin.js",
  "js/04-lessons.js",
  "js/05-grammar.js",
  "js/06-games.js",
  "js/07-tests.js",
  "js/08-dialogues.js",
  "js/09-account.js",
  "js/10-tools.js",
  "js/11-tonegame.js",
  "js/12-main.js",
  "js/13-them.js",
  "js/14-dangky.js",
  "js/16-thi3.js",
  "js/16-ky-nang.js",
  "js/17-thanh-dieu.js",
  "js/18-cham-thanh-dieu.js",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
];
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(V)
      .then((c) => c.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== V && k !== RT && k !== "xuexi-meta").map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    e.respondWith(
      fetch(r)
        .then((res) => {
          if (res.ok) {
            const cp = res.clone();
            caches.open(V).then((c) => c.put(r, cp));
          }
          return res;
        })
        .catch(() =>
          caches
            .match(r, { ignoreSearch: true })
            .then((m) => m || (r.mode === "navigate" ? caches.match("index.html") : undefined)),
        ),
    );
    return;
  }
  const cdn =
    /^(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)$/.test(u.hostname) ||
    (u.hostname === "www.gstatic.com" && u.pathname.startsWith("/firebasejs/"));
  if (!cdn) return;
  e.respondWith(
    caches.open(RT).then(async (c) => {
      const m = await c.match(r);
      const net = fetch(r)
        .then((res) => {
          if (res.ok || res.type === "opaque") c.put(r, res.clone());
          return res;
        })
        .catch(() => m);
      return m || net;
    }),
  );
});

/* Nhắc học: Chrome trên Android (trang đã cài như ứng dụng) gọi sự kiện này định kỳ.
   Nếu đã qua giờ nhắc mà hôm nay chưa học thì hiện một thông báo (mỗi ngày tối đa một lần). */
const dstr = (d) => d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
self.addEventListener("periodicsync", (e) => {
  if (e.tag !== "nhac-hoc") return;
  e.waitUntil(
    (async () => {
      const c = await caches.open("xuexi-meta");
      const r = await c.match("meta.json");
      if (!r) return;
      const m = await r.json();
      const now = new Date(),
        today = dstr(now),
        [h, mi] = String(m.t || "20:00").split(":").map(Number);
      if (!m.on || m.day === today || m.sent === today) return;
      if (now.getHours() * 60 + now.getMinutes() < h * 60 + mi) return;
      const open = await self.clients.matchAll({ type: "window" });
      if (open.some((w) => w.visibilityState === "visible")) return;
      await self.registration.showNotification("Đến giờ học tiếng Trung rồi!", {
        body: m.streak ? `Học một bài 5 phút để giữ chuỗi ${m.streak} ngày nhé.` : "Một bài 5 phút thôi, bắt đầu nào!",
        icon: "icons/icon-192.png",
        badge: "icons/icon-192.png",
        tag: "nhac-hoc",
      });
      m.sent = today;
      await c.put("meta.json", new Response(JSON.stringify(m), { headers: { "content-type": "application/json" } }));
    })(),
  );
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    (async () => {
      const ws = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      if (ws.length) return ws[0].focus();
      return self.clients.openWindow("./#bai-hoc");
    })(),
  );
});
