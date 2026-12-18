/* Chấm thanh điệu tiếng Trung ngay trong trình duyệt, không gửi âm thanh đi đâu.
   Các bước: đo cao độ F0 (thuật toán YIN) → làm sạch đường cao độ (sửa nhảy quãng tám, lọc trung vị) →
   chia thành từng âm tiết → so hình dạng đường cao độ (đơn vị nửa cung) với thanh mong đợi.
   Ý tưởng tham khảo: github.com/dima-xd/tonara (MIT, đường F0 → nửa cung → 20 điểm), github.com/ianprime0509/pitchy (McLeod, 0BSD),
   de Cheveigné & Kawahara 2002 (YIN). Mã viết lại từ đầu, không sao chép.
   Thư viện thuần tính toán, không dùng DOM, chạy được cả trong Node để kiểm thử. */
(function (root) {
  const TONE = {};
  const HOP = 0.01, /* giây */
    WIN = 0.032,
    FMIN = 70,
    FMAX = 450;

  /* ---------- 1. tiền xử lý ---------- */
  function prep(x, sr) {
    const f = Math.max(1, Math.round(sr / 16000)),
      n = Math.floor(x.length / f),
      y = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let j = 0; j < f; j++) s += x[i * f + j];
      y[i] = s / f;
    }
    /* lọc thông cao ~60 Hz để bỏ tiếng ù */
    let px = 0, py = 0;
    for (let i = 0; i < n; i++) {
      const v = y[i];
      py = v - px + 0.975 * py;
      px = v;
      y[i] = py;
    }
    return { y, sr: sr / f };
  }

  /* ---------- 2. YIN ---------- */
  function track(x, sr0) {
    const { y, sr } = prep(x, sr0),
      W = Math.round(WIN * sr),
      H = Math.round(HOP * sr),
      tmin = Math.floor(sr / FMAX),
      tmax = Math.ceil(sr / FMIN),
      nf = Math.max(0, Math.floor((y.length - W - tmax) / H)),
      f0 = new Float32Array(nf),
      conf = new Float32Array(nf),
      rms = new Float32Array(nf),
      d = new Float32Array(tmax + 2);
    for (let k = 0; k < nf; k++) {
      const o = k * H;
      let e = 0;
      for (let j = 0; j < W; j++) e += y[o + j] * y[o + j];
      rms[k] = Math.sqrt(e / W);
    }
    const sorted = Array.from(rms).sort((a, b) => a - b),
      peak = sorted[Math.floor(sorted.length * 0.95)] || 0,
      gate = Math.max(peak * 0.08, 1e-4);
    for (let k = 0; k < nf; k++) {
      if (rms[k] < gate) continue;
      const o = k * H;
      let run = 0;
      d[0] = 1;
      let best = -1, bv = 9;
      const cm = new Float32Array(tmax + 2);
      cm[0] = 1;
      for (let t = 1; t <= tmax; t++) {
        let s = 0;
        for (let j = 0; j < W; j++) {
          const df = y[o + j] - y[o + j + t];
          s += df * df;
        }
        run += s;
        cm[t] = run > 0 ? (s * t) / run : 1;
      }
      /* tìm đáy đầu tiên dưới ngưỡng, nếu không có thì lấy đáy thấp nhất */
      for (let t = tmin; t < tmax; t++) {
        if (cm[t] < 0.18) {
          while (t + 1 < tmax && cm[t + 1] < cm[t]) t++;
          best = t;
          break;
        }
        if (cm[t] < bv) {
          bv = cm[t];
          best = -2 - t;
        }
      }
      let t = best >= 0 ? best : best <= -2 ? -2 - best : -1;
      if (t < 0) continue;
      const c = cm[t];
      if (c > 0.35) continue;
      /* nội suy parabol */
      let tt = t;
      if (t > 1 && t < tmax) {
        const a = cm[t - 1], b = cm[t], g = cm[t + 1], dn = a - 2 * b + g;
        if (dn > 1e-9) tt = t + (a - g) / (2 * dn);
      }
      f0[k] = sr / tt;
      conf[k] = 1 - c;
    }
    return { f0, conf, rms, hop: H / sr, n: nf, gate };
  }

  /* ---------- 3. làm sạch đường cao độ (đơn vị nửa cung so với 100 Hz) ---------- */
  const st = (f) => 12 * Math.log2(f / 100);
  const med = (a) => {
    const b = a.slice().sort((p, q) => p - q);
    return b[b.length >> 1];
  };
  function clean(tr) {
    const n = tr.n, c = new Float32Array(n).fill(NaN);
    for (let i = 0; i < n; i++) if (tr.f0[i] > 0) c[i] = st(tr.f0[i]);
    /* sửa nhảy quãng tám theo trung vị các khung có tiếng trước đó */
    const hist = [];
    for (let i = 0; i < n; i++) {
      if (isNaN(c[i])) {
        if (i > 0 && isNaN(c[i - 1]) && i > 2 && isNaN(c[i - 2])) hist.length = 0;
        continue;
      }
      if (hist.length >= 3) {
        const m = med(hist.slice(-5));
        for (const sh of [12, -12, 24, -24]) if (Math.abs(c[i] - m) > 7 && Math.abs(c[i] + sh - m) < Math.abs(c[i] - m)) c[i] += sh;
        if (Math.abs(c[i] - m) > 9) {
          c[i] = NaN;
          continue;
        }
      }
      hist.push(c[i]);
    }
    /* bỏ khung lẻ (<3 khung liên tiếp), điền khe ≤ 3 khung */
    const runs = voicedRuns(c);
    for (const [a, b] of runs) if (b - a + 1 < 3) for (let i = a; i <= b; i++) c[i] = NaN;
    const r2 = voicedRuns(c);
    for (let k = 0; k + 1 < r2.length; k++) {
      const [, b] = r2[k], [a2] = r2[k + 1];
      if (a2 - b - 1 <= 3) {
        const v0 = c[b], v1 = c[a2];
        for (let i = b + 1; i < a2; i++) c[i] = v0 + ((v1 - v0) * (i - b)) / (a2 - b);
      }
    }
    /* lọc trung vị 5 khung */
    const o = c.slice();
    for (let i = 0; i < n; i++) {
      if (isNaN(c[i])) continue;
      const w = [];
      for (let j = i - 2; j <= i + 2; j++) if (j >= 0 && j < n && !isNaN(c[j])) w.push(c[j]);
      o[i] = med(w);
    }
    /* làm mượt trung bình 3 khung */
    const s = o.slice();
    for (let i = 1; i < n - 1; i++) if (!isNaN(o[i]) && !isNaN(o[i - 1]) && !isNaN(o[i + 1])) s[i] = (o[i - 1] + o[i] + o[i + 1]) / 3;
    return s;
  }
  function voicedRuns(c) {
    const r = [];
    let a = -1;
    for (let i = 0; i <= c.length; i++) {
      const v = i < c.length && !isNaN(c[i]);
      if (v && a < 0) a = i;
      if (!v && a >= 0) {
        r.push([a, i - 1]);
        a = -1;
      }
    }
    return r;
  }

  /* ---------- 4. chia âm tiết ---------- */
  function segment(c, rms, n) {
    let runs = voicedRuns(c).filter(([a, b]) => b - a + 1 >= 5);
    if (!runs.length) return [];
    /* nhiều đoạn hơn số âm tiết: gộp hai đoạn gần nhau nhất */
    while (runs.length > n) {
      let k = 0, g = 1e9;
      for (let i = 0; i + 1 < runs.length; i++) {
        const gap = runs[i + 1][0] - runs[i][1];
        if (gap < g) (g = gap), (k = i);
      }
      runs.splice(k, 2, [runs[k][0], runs[k + 1][1]]);
    }
    /* ít đoạn hơn số âm tiết: cắt đoạn dài nhất tại chỗ năng lượng thấp nhất */
    let guard = 0;
    while (runs.length < n && guard++ < 8) {
      let k = 0, L = 0;
      runs.forEach(([a, b], i) => {
        if (b - a > L) (L = b - a), (k = i);
      });
      const [a, b] = runs[k];
      if (b - a + 1 < 12) break;
      const lo = a + Math.floor((b - a) * 0.3), hi = a + Math.ceil((b - a) * 0.7);
      let m = lo, mv = 1e9;
      for (let i = lo; i <= hi; i++) {
        const e = (rms[i - 1] || rms[i]) + rms[i] + (rms[i + 1] || rms[i]);
        if (e < mv) (mv = e), (m = i);
      }
      runs.splice(k, 1, [a, m - 1], [m + 1, b]);
    }
    return runs;
  }

  /* ---------- 5. đặc trưng và phân loại một âm tiết ---------- */
  const N = 20;
  function resample(v) {
    const o = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const p = (i * (v.length - 1)) / (N - 1), a = Math.floor(p), b = Math.min(v.length - 1, a + 1);
      o[i] = v[a] + (v[b] - v[a]) * (p - a);
    }
    return o;
  }
  const cl = (v) => Math.max(0, Math.min(1, v));
  function feats(seg, ref, i, n) {
    /* bỏ 10% đầu và 6% cuối vì F0 ở đó bị phụ âm làm méo */
    const cut = Math.max(1, Math.round(seg.length * 0.1)),
      core = seg.slice(cut, seg.length - Math.max(1, Math.round(seg.length * 0.06)));
    const s = resample(core.length >= 4 ? core : seg);
    let drop = 0, rise = 0, mn = 1e9, mx = -1e9, imn = 0;
    for (let i = 0; i < N; i++) {
      if (s[i] < mn) (mn = s[i]), (imn = i);
      if (s[i] > mx) mx = s[i];
      for (let j = i + 1; j < N; j++) {
        drop = Math.max(drop, s[i] - s[j]);
        rise = Math.max(rise, s[j] - s[i]);
      }
    }
    /* pre: cao hơn đáy bao nhiêu trước đáy; post: cao hơn đáy bao nhiêu sau đáy */
    let pre = 0, post = 0;
    for (let i = 0; i < imn; i++) pre = Math.max(pre, s[i] - mn);
    for (let i = imn; i < N; i++) post = Math.max(post, s[i] - mn);
    const lv = (v) => cl((v - ref.lo) / (ref.hi - ref.lo + 3)),
      mean = (a, b) => {
        let t = 0;
        for (let i = a; i < b; i++) t += s[i];
        return t / (b - a);
      };
    const f = { s, drop, rise, pre, post, imn: imn / (N - 1), range: mx - mn, dur: seg.length, lvS: lv(mean(0, 5)), lvM: lv(mean(5, 15)), lvE: lv(mean(15, 20)) };
    f.x = [f.drop, f.rise, f.pre, f.post, f.imn, f.lvS, f.lvM, f.lvE, Math.min(f.range, 12) / 6, Math.min(seg.length, 60) / 30, i === n - 1 ? 1 : 0, i === 0 ? 1 : 0];
    return f;
  }
  /* Mô hình hồi quy logistic 4 lớp (thanh 1–4) trên 12 đặc trưng, huấn luyện bằng tools/huan-luyen-thanh-dieu.py
     từ 1.433 âm tiết trong các bản ghi người đọc thật của chính trang này (85 âm tiết đơn + 669 từ 2–3 âm tiết).
     Kiểm tra chéo theo từng từ: đúng ~87% (thanh 1: 95%, thanh 2: 93%, thanh 3: 64%, thanh 4: 89%). */
  const MODEL = { w: [[-0.3575, -1.6117, -0.1048, -0.1618, -1.7728, -10.9298, 18.2637, -4.5044, -1.7287, 8.0251, 0.3523, 0.5366], [-0.1789, 0.8732, 0.3402, -0.4761, 0.3137, -6.2473, -7.2766, 10.4681, 0.766, -0.8519, -2.9317, -1.0713], [0.1312, -0.1527, 0.1956, 0.8384, 0.8568, 3.2745, -4.3177, -1.7218, -1.0647, -1.8774, 0.5766, 0.7445], [0.4052, 0.8912, -0.431, -0.2005, 0.6023, 13.9027, -6.6695, -4.242, 2.0274, -5.2958, 2.0028, -0.2099]], b: [-2.2225, 1.8148, 1.0224, -0.6148] };
  function probs(f) {
    const z = [0, 1, 2, 3].map((k) => MODEL.b[k] + MODEL.w[k].reduce((s, w, i) => s + w * f.x[i], 0)),
      m = Math.max(...z),
      e = z.map((v) => Math.exp(v - m)),
      t = e.reduce((a, b) => a + b, 0);
    return e.map((v) => v / t);
  }
  function classify(f) {
    const p = probs(f);
    let k = 0;
    for (let i = 1; i < 4; i++) if (p[i] > p[k]) k = i;
    return { tone: k + 1, prob: p, conf: p[k] };
  }

  /* ---------- 6. thanh mong đợi (có biến điệu) từ pinyin có dấu ---------- */
  const MARK = { ā: 1, á: 2, ǎ: 3, à: 4, ē: 1, é: 2, ě: 3, è: 4, ī: 1, í: 2, ǐ: 3, ì: 4, ō: 1, ó: 2, ǒ: 3, ò: 4, ū: 1, ú: 2, ǔ: 3, ù: 4, ǖ: 1, ǘ: 2, ǚ: 3, ǜ: 4 };
  const V = "aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ";
  const SYL = new RegExp("(?:zh|ch|sh|[bpmfdtnlgkhjqxzcsrwy])?[" + V + "]+(?:ng(?![" + V + "])|n(?![" + V + "])|r(?![" + V + "]))?", "g");
  /* "wǒmen" / "wǒ men" → [["wǒ",3],["men",0]]; 0 = thanh nhẹ. Âm r hóa (diǎnr) không tính là âm tiết riêng. */
  function sylsOf(py) {
    const out = [];
    for (const piece of py.split(/[^A-Za-züÜāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙ]+/)) {
      for (const m of piece.toLowerCase().match(SYL) || []) {
        let t = 0;
        for (const c of m) if (MARK[c]) t = MARK[c];
        out.push([m, t]);
      }
    }
    return out;
  }
  const tonesOf = (py) => sylsOf(py).map((x) => x[1]);
  /* hz: chữ Hán (để nhận ra 不, 一); trả về thanh khi nói */
  function spoken(py, hz) {
    const t = tonesOf(py), z = hz ? [...hz.replace(/[^一-鿿]/g, "")] : [];
    const o = t.slice();
    for (let i = 0; i < o.length; i++) {
      const nx = o[i + 1];
      if (z.length === o.length && (z[i] === "不" || z[i] === "一") && nx) {
        if (z[i] === "不" && nx === 4) o[i] = 2;
        if (z[i] === "一") o[i] = nx === 4 ? 2 : 4;
      }
    }
    for (let i = o.length - 2; i >= 0; i--) if (o[i] === 3 && o[i + 1] === 3) o[i] = 2;
    return o;
  }

  /* ---------- 7. chấm cả lần ghi ---------- */
  function analyze(x, sr, expected) {
    const tr = track(x, sr), c = clean(tr), nSyl = expected.length || 1;
    const runs = segment(c, tr.rms, nSyl),
      out = { hop: tr.hop, n: nSyl, contour: c, runs, syl: [], ok: runs.length > 0, tooShort: false, voiced: voicedRuns(c).reduce((s, [a, b]) => s + b - a + 1, 0) };
    if (out.voiced < 8) {
      out.ok = false;
      out.tooShort = true;
      return out;
    }
    const all = Array.from(c).filter((v) => !isNaN(v)).sort((p, q) => p - q),
      ref = { lo: all[Math.floor(all.length * 0.08)], hi: all[Math.min(all.length - 1, Math.floor(all.length * 0.92))] };
    out.syl = runs.map(([a, b], i) => {
      const seg = Array.from(c.slice(a, b + 1)).filter((v) => !isNaN(v)),
        f = feats(seg, ref, i, runs.length);
      return { a, b, f, ...classify(f) };
    });
    return out;
  }
  Object.assign(TONE, { sylsOf, track, clean, segment, feats, classify, probs, tonesOf, spoken, analyze, voicedRuns, st });
  root.TONE = TONE;
  if (typeof module !== "undefined") module.exports = TONE;
})(typeof window !== "undefined" ? window : globalThis);
