/* Service worker: cho phép mở trang khi mất mạng và cài như ứng dụng.
   Tệp của trang: lấy bản mới từ mạng trước, mất mạng thì dùng bản đã lưu.
   Font, Hanzi Writer, dữ liệu nét chữ: dùng bản đã lưu, cập nhật ngầm. */
const V = "xuexi-v5",
  RT = "xuexi-rt";
const SHELL = [
  "./",
  "index.html",
  "style.css",
  "data.js",
  "config.js",
  "manifest.webmanifest",
  "audio/list.js",
  "js/01-core.js",
  "js/02-skills.js",
  "js/03-extras.js",
  "js/03b-cute.js",
  "js/04-lessons.js",
  "js/05-grammar.js",
  "js/06-games.js",
  "js/07-tests.js",
  "js/08-dialogues.js",
  "js/09-account.js",
  "js/10-tools.js",
  "js/11-tonegame.js",
  "js/12-main.js",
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
      .then((ks) => Promise.all(ks.filter((k) => k !== V && k !== RT).map((k) => caches.delete(k))))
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
