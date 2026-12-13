/* Biến điệu (thay đổi thanh khi nói): thanh 3 + thanh 3, 不 và 一. Phần luyện nằm trong trang Phát âm.
   SD: [chữ, pinyin từ điển, pinyin khi nói, quy tắc]; quy tắc kết thúc bằng 0 là ví dụ KHÔNG đổi thanh. */
const SD = [["很好","hěn hǎo","hén hǎo","33"],["我也","wǒ yě","wó yě","33"],["不是","bù shì","bú shì","bu"],["不去","bù qù","bú qù","bu"],["不对","bù duì","bú duì","bu"],["不要","bù yào","bú yào","bu"],["不会","bù huì","bú huì","bu"],["一个","yī gè","yí gè","yi"],["一天","yī tiān","yì tiān","yi"],["一年","yī nián","yì nián","yi"],["一起","yī qǐ","yì qǐ","yi"],["一样","yī yàng","yí yàng","yi"],["一点","yī diǎn","yì diǎn","yi"],["一次","yī cì","yí cì","yi"],["一杯","yī bēi","yì bēi","yi"],["一本","yī běn","yì běn","yi"],["可以","kě yǐ","ké yǐ","33"],["你好","nǐ hǎo","ní hǎo","33"],["老板","lǎo bǎn","láo bǎn","33"],["水果","shuǐ guǒ","shuí guǒ","33"],["手表","shǒu biǎo","shóu biǎo","33"],["所以","suǒ yǐ","suó yǐ","33"],["也好","yě hǎo","yé hǎo","33"],["不客气","bù kè qi","bú kè qi","bu"],["小姐","xiǎo jiě","xiáo jiě","33"],["一下","yī xià","yí xià","yi"],["洗澡","xǐ zǎo","xí zǎo","33"],["打扫","dǎ sǎo","dá sǎo","33"],["一般","yī bān","yì bān","yi"],["一共","yī gòng","yí gòng","yi"],["了解","liǎo jiě","liáo jiě","33"],["一直","yī zhí","yì zhí","yi"],["一定","yī dìng","yí dìng","yi"],["影响","yǐng xiǎng","yíng xiǎng","33"],["表演","biǎo yǎn","biáo yǎn","33"],["洗手间","xǐ shǒu jiān","xí shǒu jiān","33"],["一边","yī biān","yì biān","yi"],["理想","lǐ xiǎng","lí xiǎng","33"],["管理","guǎn lǐ","guán lǐ","33"],["语法","yǔ fǎ","yú fǎ","33"],["理解","lǐ jiě","lí jiě","33"],["勇敢","yǒng gǎn","yóng gǎn","33"],["减少","jiǎn shǎo","jián shǎo","33"],["允许","yǔn xǔ","yún xǔ","33"],["整理","zhěng lǐ","zhéng lǐ","33"],["打扰","dǎ rǎo","dá rǎo","33"],["只有","zhǐ yǒu","zhí yǒu","33"],["不但","bù dàn","bú dàn","bu"],["尽管","jǐn guǎn","jín guǎn","33"],["友好","yǒu hǎo","yóu hǎo","33"],["鼓掌","gǔ zhǎng","gú zhǎng","33"],["大使馆","dà shǐ guǎn","dà shí guǎn","33"],["老虎","lǎo hǔ","láo hǔ","33"],["引起","yǐn qǐ","yín qǐ","33"],["不过","bù guò","bú guò","bu"],["偶尔","ǒu ěr","óu ěr","33"],["往往","wǎng wǎng","wáng wǎng","33"],["也许","yě xǔ","yé xǔ","33"],["永远","yǒng yuǎn","yóng yuǎn","33"],["只好","zhǐ hǎo","zhí hǎo","33"],["所有","suǒ yǒu","suó yǒu","33"],["一切","yī qiè","yí qiè","yi"],["不忙","bù máng","bù máng","bu0"],["不好","bù hǎo","bù hǎo","bu0"],["不来","bù lái","bù lái","bu0"],["第一","dì yī","dì yī","yi0"],["十一","shí yī","shí yī","yi0"],["很忙","hěn máng","hěn máng","330"]];
const SD_RULE = {
  33: "Hai thanh 3 đi liền nhau: thanh 3 đứng trước đọc thành thanh 2.",
  bu: "不 (bù) đứng trước thanh 4 thì đọc thành bú.",
  yi: "一 (yī) trước thanh 4 đọc yí; trước thanh 1, 2, 3 đọc yì.",
  bu0: "不 đứng trước thanh 1, 2, 3 thì giữ nguyên bù.",
  yi0: "一 đứng cuối từ, hoặc là số thứ tự / con số (第一, 十一) thì giữ nguyên yī.",
  330: "Chỉ đổi khi HAI thanh 3 đi liền nhau; ở đây sau thanh 3 là thanh 2 nên giữ nguyên.",
};
const SD_MARK = { a: "āáǎà", e: "ēéěè", i: "īíǐì", o: "ōóǒò", u: "ūúǔù", ü: "ǖǘǚǜ" };
/* đổi thanh của âm tiết thứ k thành t (1–4), dùng để tạo đáp án nhiễu */
function sdRetone(py, k, t) {
  const sy = py.split(" "),
    s = sy[k];
  let base = "",
    pos = -1;
  [...s].forEach((c, i) => {
    for (const v in SD_MARK)
      if (SD_MARK[v].includes(c)) {
        base += v;
        pos = i;
        return;
      }
    base += c;
  });
  if (pos < 0) return null;
  const b = [...base];
  b[pos] = SD_MARK[b[pos].toLowerCase()][t - 1];
  sy[k] = b.join("");
  return sy.join(" ");
}
let sd = null,
  sdOk = 0,
  sdN = 0,
  sdDone = false;
function sdNew() {
  clearTimeout(AT);
  const it = pick(SD),
    [h, cit, spo, r] = it;
  /* âm tiết bị đổi (hoặc âm tiết của 不/一/thanh 3 nếu không đổi) để tạo đáp án nhiễu */
  const cs = cit.split(" "),
    ss = spo.split(" ");
  let k = cs.findIndex((x, i) => x !== ss[i]);
  if (k < 0) k = [...h].findIndex((c) => c === "不" || c === "一");
  if (k < 0) k = 0;
  const opts = new Set([spo, cit]);
  for (const t of shuf([1, 2, 3, 4])) {
    if (opts.size >= 3) break;
    const v = sdRetone(spo, k, t);
    if (v) opts.add(v);
  }
  sd = { h, cit, spo, r, o: shuf([...opts]) };
  sdDone = false;
  $("sdH").textContent = h;
  $("sdCit").textContent = cit;
  $("sdHv").textContent = hvOf(h) ? "Hán Việt: " + hvOf(h) : "";
  $("sdFb").textContent = "";
  $("sdFb").className = "fb";
  $("sdOpts").innerHTML = sd.o.map((x, i) => `<button class="opt" data-i="${i}">${esc(x)}</button>`).join("");
}
$("sdOpts").onclick = (e) => {
  const b = e.target.closest(".opt");
  if (!b || sdDone) return;
  sdDone = true;
  sdN++;
  const ok = sd.o[+b.dataset.i] === sd.spo;
  if (ok) {
    sdOk++;
    gain(3);
  }
  rnd("phat-am", ok);
  b.classList.add(ok ? "ok" : "no");
  $("sdOpts").children[sd.o.indexOf(sd.spo)].classList.add("ok");
  $("sdFb").className = "fb " + (ok ? "ok" : "no");
  $("sdFb").innerHTML = `${ok ? "Chính xác! " : "Chưa đúng. "}Nói là <b>${esc(sd.spo)}</b>. ${esc(SD_RULE[sd.r])}`;
  $("sdScore").textContent = sdOk + " / " + sdN;
  say(sd.h, 0.75, "tts");
  autoNext(() => $("sdNext").click(), ok);
};
$("sdPlay").onclick = () => sd && say(sd.h, 0.75, "tts");
$("sdNext").onclick = () => sdNew();
sdNew();
