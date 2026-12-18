$("sgPlay").innerHTML = IC.spk.replace("<svg", `<svg style="width:52px;height:52px"`);
/* Hai kỹ năng thêm: Số & giờ (nghe số, giờ, giá tiền, ngày tháng) và Lượng từ */
const ZP = {零:"líng",一:"yī",二:"èr",两:"liǎng",三:"sān",四:"sì",五:"wǔ",六:"liù",七:"qī",八:"bā",九:"jiǔ",十:"shí",百:"bǎi",千:"qiān",点:"diǎn",分:"fēn",半:"bàn",刻:"kè",块:"kuài",毛:"máo",月:"yuè",号:"hào",星:"xīng",期:"qī",日:"rì",天:"tiān"};
const ZD = "零一二三四五六七八九";
const zpy = (h) => [...h].map((c) => ZP[c] || c).join(" ");
/* số nguyên 0-9999 đọc bằng tiếng Trung */
function zhNum(n) {
  if (n < 10) return ZD[n];
  const q = (n / 1000) | 0, b = ((n / 100) | 0) % 10, t = ((n / 10) | 0) % 10, o = n % 10;
  let s = "", gap = false;
  const d = (x, u, two) => {
    if (x) {
      if (gap) s += "零";
      gap = false;
      s += (x === 2 && two ? "两" : ZD[x]) + u;
    } else if (s) gap = true;
  };
  d(q, "千", 1);
  d(b, "百", 1);
  if (!q && !b && t === 1) s += "十";
  else d(t, "十", 0);
  if (o) {
    if (gap) s += "零";
    s += ZD[o];
  }
  return s;
}
const hr = (h) => (h === 2 ? "两" : ZD[h]);
function mk(mode) {
  const lv = S.lv || 1, R = (a, b) => a + ((Math.random() * (b - a + 1)) | 0);
  if (mode === "n") {
    const mx = lv === 1 ? 99 : 9999, n = R(lv === 1 ? 11 : 100, mx);
    const alt = new Set([n]);
    while (alt.size < 4) {
      const c = [n + R(1, 9), n - R(1, 9), n + 10, n - 10, +String(n).split("").reverse().join(""), n + 100][R(0, 5)];
      if (c > 0 && c <= mx) alt.add(c);
    }
    const h = zhNum(n);
    return { h, ans: String(n), o: shuf([...alt].map(String)), q: "Bạn vừa nghe số nào?" };
  }
  if (mode === "t") {
    const H = R(1, 12), M = [0, 0, 5, 10, 15, 20, 30, 30, 45, 50][R(0, 9)];
    const f = (h, m) => h + ":" + String(m).padStart(2, "0");
    const hz = (h, m) => hr(h) + "点" + (m === 0 ? "" : m === 30 ? "半" : m === 15 ? "一刻" : m === 45 ? "三刻" : (m < 10 ? "零" : "") + zhNum(m) + "分");
    const alt = new Set([f(H, M)]);
    while (alt.size < 4) alt.add(f(R(1, 12), [0, 5, 10, 15, 20, 30, 45, 50][R(0, 7)]));
    return { h: hz(H, M), ans: f(H, M), o: shuf([...alt]), q: "Bây giờ là mấy giờ?" };
  }
  if (mode === "m") {
    const k = R(1, lv === 1 ? 99 : 500), j = R(0, 3) === 0 ? R(1, 9) : 0;
    const f = (a, b) => "¥" + a + (b ? "." + b : "");
    const alt = new Set([f(k, j)]);
    while (alt.size < 4) alt.add(f(Math.max(1, k + R(-9, 9) * (R(0, 1) ? 1 : 10)), R(0, 2) ? 0 : R(1, 9)));
    return { h: zhNum(k) + "块" + (j ? ZD[j] : ""), ans: f(k, j), o: shuf([...alt]), q: "Món đồ này giá bao nhiêu?", note: "块 = đồng (¥); 毛 là 1/10 đồng, nói tắt: 三块五 = 3,5 đồng." };
  }
  const WD = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  if (R(0, 2) === 0) {
    const w = R(0, 6), alt = new Set([WD[w]]);
    while (alt.size < 4) alt.add(WD[R(0, 6)]);
    return { h: "星期" + (w ? ZD[w] : "天"), ans: WD[w], o: shuf([...alt]), q: "Hôm đó là thứ mấy?", note: "星期一 = Thứ Hai … 星期六 = Thứ Bảy, 星期天/日 = Chủ nhật." };
  }
  const M = R(1, 12), D = R(1, 28), f = (m, d) => d + " tháng " + m, alt = new Set([f(M, D)]);
  while (alt.size < 4) alt.add(f(R(0, 1) ? M : R(1, 12), R(0, 1) ? D : R(1, 28)));
  return { h: zhNum(M) + "月" + zhNum(D) + "号", ans: f(M, D), o: shuf([...alt]), q: "Đó là ngày nào?" };
}
let sgM = "n", sg, sgOk = 0, sgN = 0, sgDone = false;
function sgNew() {
  clearTimeout(AT);
  sgDone = false;
  sg = mk(sgM);
  $("sgFb").textContent = "";
  $("sgReveal").textContent = "";
  $("sgQ").textContent = sg.q;
  $("sgOpts").innerHTML = sg.o.map((x, i) => `<button class="opt" data-i="${i}" style="font-size:22px;font-weight:800">${esc(x)}</button>`).join("");
}
$("sgPlay").onclick = () => say(sg.h, rate);
$("sgNext").onclick = () => { sgNew(); say(sg.h, rate); };
$("sgOpts").onclick = (e) => {
  const b = e.target.closest(".opt");
  if (!b || sgDone) return;
  sgDone = true;
  sgN++;
  const ok = sg.o[+b.dataset.i] === sg.ans;
  if (ok) { sgOk++; gain(5); }
  rnd("so-gio", ok);
  b.classList.add(ok ? "ok" : "no");
  [...$("sgOpts").children].find((x) => sg.o[+x.dataset.i] === sg.ans).classList.add("ok");
  $("sgFb").className = "fb " + (ok ? "ok" : "no");
  $("sgFb").textContent = ok ? "Chính xác!" : "Chưa đúng, nghe lại rồi so với đáp án nhé.";
  $("sgReveal").innerHTML = `<span class="hz" style="font-size:40px;color:var(--ink)">${esc(sg.h)}</span><br><b style="color:var(--red)">${esc(zpy(sg.h))}</b>${sg.note ? `<br><small>${esc(sg.note)}</small>` : ""}`;
  $("sgScore").textContent = `Đúng ${sgOk} / ${sgN}`;
  autoNext(() => $("sgNext").click(), ok);
};
segs("sgMode", (d) => { sgM = d.m; sgNew(); });
segs("sgRate", (d) => { rate = +d.r; });

/* ---------- Lượng từ ---------- */
const LT = {个:["ge","chung: người, đồ vật, quả"],本:["běn","quyển (sách, vở)"],杯:["bēi","cốc, ly"],只:["zhī","con (thú nhỏ), chiếc"],条:["tiáo","vật dài: cá, quần, sông"],张:["zhāng","tờ, vật phẳng: giấy, bàn, vé"],辆:["liàng","chiếc (xe)"],件:["jiàn","cái (áo, việc)"],瓶:["píng","chai"],家:["jiā","cửa hàng, công ty"],双:["shuāng","đôi (giày, đũa)"],把:["bǎ","vật có cán: ô, ghế, dao"],位:["wèi","vị (lịch sự: thầy cô, khách)"],碗:["wǎn","bát"],块:["kuài","miếng, cục"],口:["kǒu","người trong gia đình"],间:["jiān","gian (phòng)"],支:["zhī","cây (bút)"],台:["tái","máy (máy tính, TV)"]};
const LN = [["书","shū","sách","本"],["茶","chá","trà","杯"],["咖啡","kāfēi","cà phê","杯"],["人","rén","người","个"],["苹果","píngguǒ","táo","个"],["猫","māo","mèo","只"],["狗","gǒu","chó","只"],["鱼","yú","cá","条"],["裤子","kùzi","quần","条"],["河","hé","sông","条"],["纸","zhǐ","giấy","张"],["桌子","zhuōzi","bàn","张"],["电影票","diànyǐngpiào","vé xem phim","张"],["车","chē","xe","辆"],["衣服","yīfu","áo quần","件"],["水","shuǐ","nước","瓶"],["商店","shāngdiàn","cửa hàng","家"],["鞋","xié","giày","双"],["雨伞","yǔsǎn","ô","把"],["椅子","yǐzi","ghế","把"],["老师","lǎoshī","giáo viên","位"],["米饭","mǐfàn","cơm","碗"],["蛋糕","dàngāo","bánh ngọt","块"],["房间","fángjiān","phòng","间"],["笔","bǐ","bút","支"],["电脑","diànnǎo","máy tính","台"]];
let ltOk = 0, ltN = 0, lt, ltDone = false;
const ltNum = () => pick(["一", "两", "三", "四", "五"]);
function ltNew() {
  clearTimeout(AT);
  ltDone = false;
  const n = pick(LN), num = ltNum();
  const o = shuf([n[3], ...shuf(Object.keys(LT).filter((x) => x !== n[3])).slice(0, 3)]);
  lt = { n, num, o };
  $("ltFb").textContent = "";
  $("ltReveal").innerHTML = `<span class="hz" style="font-size:48px;color:var(--ink)">${num}<span style="border-bottom:3px dashed var(--red);display:inline-block;min-width:1.1em;text-align:center">&nbsp;</span>${esc(n[0])}</span><br><span class="muted">${esc(n[2])}</span>`;
  $("ltOpts").innerHTML = o.map((x, i) => `<button class="opt hz" data-i="${i}" style="font-size:28px">${x}</button>`).join("");
}
$("ltOpts").onclick = (e) => {
  const b = e.target.closest(".opt");
  if (!b || ltDone) return;
  ltDone = true;
  ltN++;
  const c = lt.o[+b.dataset.i], ok = c === lt.n[3];
  if (ok) { ltOk++; gain(5); }
  rnd("luong-tu", ok);
  b.classList.add(ok ? "ok" : "no");
  [...$("ltOpts").children].find((x) => lt.o[+x.dataset.i] === lt.n[3]).classList.add("ok");
  const m = lt.n[3], tone4 = /[àèìòùǜ]/.test(LT[m][0]);
  const np = lt.num === "一" ? (tone4 ? "yí" : "yì") : ZP[lt.num];
  const full = lt.num + m + lt.n[0];
  $("ltFb").className = "fb " + (ok ? "ok" : "no");
  $("ltFb").textContent = ok ? "Chính xác!" : `Chưa đúng. Với ${lt.n[2]} dùng ${m}.`;
  $("ltReveal").innerHTML = `<span class="hz" style="font-size:44px;color:var(--ink)">${esc(full)}</span><br><b style="color:var(--red)">${np} ${LT[m][0]} ${esc(lt.n[1])}</b><br><small>${m} (${LT[m][0]}): ${esc(LT[m][1])}</small>`;
  $("ltScore").textContent = `Đúng ${ltOk} / ${ltN}`;
  say(full, rate);
  autoNext(() => $("ltNext").click(), ok);
};
$("ltNext").onclick = ltNew;
function skillShow(v) {
  if (v === "so-gio" && !sg) sgNew();
  if (v === "luong-tu" && !lt) ltNew();
}
