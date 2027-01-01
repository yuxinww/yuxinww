// Paw Trail – one island per active day, chronological rather than evenly spaced dates.
function pawTrail(stage, art, days, make) {
  const c = stage.getContext("2d"),
    W = 2002,
    H = 786,
    pi = Math.PI,
    tau = 2 * pi,
    { sin, cos, floor, round, max, min, abs } = Math;
  const kitten = require("./kitten.js")(make);
  // If there is a tie, celebrate the most recent peak.
  const peakIndex = days.reduce((best, d, i) => (d.count >= days[best].count ? i : best), 0);
  const total = days.reduce((sum, d) => sum + d.count, 0);
  const firstYear = days[0].date.slice(0, 4),
    lastYear = days.at(-1).date.slice(0, 4);
  const yearLabel = firstYear === lastYear ? firstYear : firstYear + "-" + lastYear.slice(2);
  const X = [165, 339, 582, 784, 1001, 1225, 1424, 1660, 1840],
    Y = X.map((_, i) => (i % 2 ? 391 : 554));
  const times = X.map((_, i) => round((i * 1.4 + (i > peakIndex ? 0.35 : 0)) * 100) / 100),
    lengthSec = 16,
    fly = 0.74,
    homeAt = 14.15;
  const lo = (v) => max(0, min(1, v)),
    lerp = (a, b, v) => a + (b - a) * v,
    smooth = (v) => lo(v) ** 2 * (3 - 2 * lo(v)),
    rng = (n) => (((sin(n * 381.371 + 157.6) * 4781.97) % 1) + 1) % 1;
  const accent = "#57ffe1",
    milk = "#fff9df",
    gold = "#ffdf68",
    ink = "#110f32",
    rose = "#ff639d",
    lilac = "#aebeff";
  const pixels = {
    0: "0e11131519110e",
    1: "040c040404040e",
    2: "0e11010204081f",
    3: "1e01010e01011e",
    4: "02060a121f0202",
    5: "1f10101e01011e",
    6: "0e10101e11110e",
    7: "1f010204080808",
    8: "0e11110e11110e",
    9: "0e11110f01010e",
    A: "0e11111f111111",
    B: "1e11111e11111e",
    C: "0f10101010100f",
    D: "1e11111111111e",
    E: "1f10101e10101f",
    F: "1f10101e101010",
    G: "0f10101711110f",
    H: "1111111f111111",
    I: "0e04040404040e",
    J: "0702020212120c",
    K: "11121418141211",
    L: "1010101010101f",
    M: "111b1515111111",
    N: "11191513111111",
    O: "0e11111111110e",
    P: "1e11111e101010",
    Q: "0e11111115120d",
    R: "1e11111e141211",
    S: "0f10100e01011e",
    T: "1f040404040404",
    U: "1111111111110e",
    V: "11111111110a04",
    W: "1111111515150a",
    X: "11110a040a1111",
    Y: "11110a04040404",
    Z: "1f01020408101f",
    ".": "00000000000606",
    "/": "01010204081010",
    "+": "0004041f040400",
    " ": "00000000000000",
    "-": "0000001f000000",
  };
  for (const [k, v] of Object.entries(pixels)) pixels[k] = v.match(/../g).map((n) => parseInt(n, 16));
  function rect(x, y, w, h, col) {
    c.fillStyle = col;
    c.fillRect(round(x), round(y), round(w), round(h));
  }
  function type(str, x, y, size, col, align = 0, outline = 0, tilt = 0) {
    let len = (str.length * 6 - 1) * size;
    x -= len * align;
    const w = Math.ceil(size);
    const stamps = [];
    for (let n = 0; n < str.length; n++) {
      const chars = pixels[str[n]];
      for (let r = 0; r < 7; r++)
        for (let b = 0; b < 5; b++)
          if (chars[r] & (16 >> b)) {
            stamps.push([x + (6 * n + b) * size + tilt * floor((7 - r) / 2), y + r * size]);
          }
    }
    if (outline)
      for (const [u, v] of stamps)
        rect(u - outline, v - outline, w + 2 * outline, w + 2 * outline + floor(outline * 0.7), ink);
    for (const [u, v] of stamps)
      rect(u, v, w, w, typeof col === "function" ? col(round((v - y) / size)) : col);
  }
  function box(x, y, w, h, cut, f) {
    rect(x, y + cut, w, h - cut * 2, f);
    rect(x + cut, y, w - 2 * cut, h, f);
    if (cut >= 6) rect(x + cut / 2, y + cut / 2, w - cut, h - cut, f);
  }
  function opacity(v, fn) {
    if (v <= 0) return;
    c.save();
    c.globalAlpha *= lo(v);
    fn();
    c.restore();
  }
  function oval(x, y, w, h, f) {
    c.fillStyle = f;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, tau);
    c.fill();
  }
  const halos = {};
  function glow(x, y, r, col, intensity) {
    if (intensity <= 0) return;
    if (!halos[col]) {
      const h = make(160, 160),
        cc = h.getContext("2d"),
        g = cc.createRadialGradient(80, 80, 1, 80, 80, 80);
      g.addColorStop(0, col);
      g.addColorStop(0.35, col + "89");
      g.addColorStop(1, col + "00");
      cc.fillStyle = g;
      cc.fillRect(0, 0, 160, 160);
      halos[col] = h;
    }
    opacity(intensity, () => c.drawImage(halos[col], round(x - r), round(y - r), 2 * round(r), 2 * round(r)));
  }
  function star(x, y, size, col = milk) {
    if (size < 0.5) return;
    const p = Math.max(1, round(size / 3.5));
    rect(x - p, y - size * 1.4, p * 2, size * 2.8, col);
    rect(x - size, y - p, size * 2, p * 2, col);
    rect(x - 2 * p, y - 2 * p, p * 4, p * 4, col);
  }
  function pixel(rows, x, y, p, pal) {
    for (let j = 0; j < rows.length; j++)
      for (let i = 0; i < rows[j].length; i++) {
        let col = pal[rows[j][i]];
        if (col) rect(x + (i - rows[j].length / 2) * p, y + (j - rows.length / 2) * p, p, p, col);
      }
  }
  function paw(x, y, p, f) {
    pixel(
      [
        "...22..22...",
        "..222..222..",
        "..222..222..",
        "11.22..22.11",
        "11........11",
        "11..2222..11",
        "...222222...",
        "..22222222..",
        ".2222222222.",
        ".2222222222.",
        ".2222..2222.",
      ],
      x,
      y,
      p,
      { 1: f, 2: f },
    );
  }
  const jewels = [
    "....00000....",
    "...0111110...",
    "..012211230..",
    ".01222113330.",
    "0111111111110",
    "0332222333340",
    ".03322233340.",
    "..033223340..",
    "...0332340...",
    "....03340....",
    ".....040.....",
    "......0......",
  ];
  function gem(x, y, s, rare, shimmer) {
    const pal = rare
      ? [ink, "#fffabe", "#ffdf53", "#ff9e31", "#eb4f3a"]
      : [ink, "#dffffb", "#60ffdf", "#00ceb7", "#078599"];
    glow(x, y, s * 14, pal[2], 0.4);
    pixel(jewels, x, y, s, pal);
    if (shimmer) star(x - 3.5 * s, y - 3 * s, shimmer * s, milk);
  }
  function dateTag(i, lit, current) {
    const x = X[i],
      y = Y[i] + 58,
      accentColor = i === peakIndex ? gold : accent;
    box(x - 74, y - 25, 148, 54, 9, ink);
    box(x - 71, y - 22, 142, 45, 8, current ? milk : lit ? accentColor : "#6674be");
    box(x - 68, y - 19, 136, 39, 6, current ? accentColor : "#171844");
    type(
      days[i].date.slice(5).replace("-", "."),
      x,
      y - 14,
      4,
      current ? ink : lit ? accentColor : "#e2dfff",
      0.5,
    );
  }
  function top(t, num, pulse) {
    const p = 6;
    paw(81, 78, p, ink);
    paw(81, 71, p, "#d73583");
    paw(81, 65, p, rose);
    type("PAW TRAIL", 148, 32, 8, (r) => (r < 4 ? "#ff7aab" : "#c13992"), 0, 5, 4);
    type("PAW TRAIL", 148, 25, 8, (r) => (r < 4 ? milk : "#ffe3cd"), 0, 0, 4);
    type("YUXINWW / " + yearLabel, 155, 93, 3, "#94f8ff", 0, 3, 0);
    const digits = Math.max(2, String(total).length);
    const s = Math.min(7, 178 / (6 * digits - 1 + 0.68 * (6 * digits + 5) + 1));
    box(1695, 24, 278, 116, 15, "#100d34");
    box(1699, 28, 270, 108, 12, "#6461bd");
    box(1703, 32, 262, 100, 10, "#191842");
    gem(1743, 69, 4, false, 1.5 + 0.9 * sin(pi * 3 * t));
    type(String(num).padStart(2, "0"), 1785, 70 - s * 3.5 - pulse * 6, s, pulse > 0.08 ? gold : accent);
    type("/" + total, 1785 + 6 * digits * s, 70 - s * 1.3, s * 0.68, milk);
    type("CONTRIBUTIONS", 1834, 105, 2.6, "#c5caff", 0.5);
  }
  function sky(t) {
    for (let i = 0; i < 32; i++) {
      let x = rng(i) * 1980,
        y = rng(i + 53) * 147;
      let k = sin(tau * (rng(i + 43) + (t * ((i % 4) + 5)) / 16)) ** 14;
      if (k > 0.08) star(x, y, ((i % 4) + 4) * k, i % 3 ? milk : "#9dfffa");
    }
    for (let i = 0; i < 3; i++) {
      let u = (t - [1.23, 6.47, 12.24][i]) / 0.84;
      if (u > 0 && u < 1) {
        let x = [1040, 1370, 862][i] - u * 330,
          y = u * 142 - 10;
        for (let j = 0; j < 29; j++)
          opacity(0.83 * (1 - j / 29) * sin(pi * u), () =>
            rect(x + 6 * j, y - 2.6 * j, 9, 4, j < 5 ? milk : "#6fefff"),
          );
        star(x, y, 8 * sin(pi * u));
      }
    }
    glow(1331, 23, 24, "#ff4376", 0.42 + 0.35 * cos(tau * t));
    for (const [x, y] of [
      [866, 357],
      [1510, 514],
    ])
      glow(x, y, 39, "#ffb149", 0.39 + 0.15 * sin(tau * t * 1.5) + 0.06 * cos(3 * pi * t));
    for (let i = 0; i < 105; i++) {
      let x = rng(i + 151) * 1960 + 21,
        y = 237 + rng(i + 711) * 526;
      if (
        (y > 330 && y < 468 && X.some((v, j) => j % 2 && abs(x - v) < 142)) ||
        (y > 485 && y < 640 && X.some((v, j) => !(j % 2) && abs(x - v) < 155))
      )
        continue;
      let f = sin(tau * ((t * (3 + (i % 8))) / 16 + rng(i + 44)));
      if (f < 0.24) continue;
      let l = round((0.4 + f) * 12);
      opacity(f * 0.45, () => rect(x - l / 2 + f * 8, y, l, 2, i % 4 ? "#47e8ff" : "#ff99cf"));
      if (f > 0.93 && i % 5 === 0) star(x, y, (4 * (f - 0.93)) / 0.07, "#eaffff");
    }
  }
  function route(i, u) {
    const side = i % 2 ? 1 : -1;
    const dis = i % 2 ? u : 1 - u;
    const x = lerp(X[i], X[i + 1], u) + side * (i === 0 || i === 7 ? 31 : 27) * sin(pi * lo(dis / 0.66)),
      y = lerp(Y[i], Y[i + 1], smooth(u));
    return [x, y];
  }
  function trail(t, pos) {
    for (let i = 0; i < 8; i++) {
      for (let j = 2; j <= 11; j++) {
        const u = j / 13,
          [x, y] = route(i, u),
          lit = i + u < pos,
          f = lit ? 6.3 + 1.1 * sin(tau * (t * 1.75 - i - u)) : 5.3;
        box(x - f - 2.4, y - f - 2.4, f * 2 + 4.8, f * 2 + 4.8, 3, "#121240");
        box(x - f, y - f, f * 2, f * 2, 2, lit ? accent : "#c9bfff");
      }
    }
  }
  function flag(i, t, age) {
    const x = X[i],
      y = Y[i],
      h = 61 * smooth((age - 0.44) / 0.3),
      q = i === peakIndex ? gold : accent;
    if (h < 4) return;
    oval(x, y, 28, 6, "#1c345fa1");
    rect(x - 18, y - h, 9, h, ink);
    rect(x - 16, y - h, 4, h - 3, "#ffeec6");
    if (h < 32) return;
    box(x - 20, y - h - 7, 13, 13, 3, ink);
    rect(x - 17, y - h - 4, 7, 7, q);
    for (let j = 0; j < 12; j++) {
      let v = round(j * 0.35 * sin(tau * (t * 1.5 - j * 0.05)));
      rect(x - 12 + 4 * j, y - h + 4 + v, 4, 34, ink);
      if (j < 11) rect(x - 12 + 4 * j, y - h + 7 + v, 4, 28, q);
    }
    paw(x + 9, y - h + 21, 1.85, ink);
  }
  function burst(x, y, dt, duration, size, count, seed, colors, fire = false) {
    const u = dt / duration;
    if (u < 0 || u >= 1) return;
    const travel = (k) => 1 - (1 - k) ** (fire ? 3 : 1.65);
    for (let j = 0; j < count; j++) {
      let a = (tau * (j + 0.4 * rng(j + seed))) / count,
        r = (0.7 + 0.3 * rng(j + seed + 32)) * size;
      let color = colors[j % colors.length],
        w = (1 - u ** 2) * (fire ? 5 : 8);
      const n = fire ? 6 : 2;
      for (let k = 0; k < n; k++) {
        let q = u - 0.024 * k;
        if (q < 0) break;
        let px = x + cos(a) * r * travel(q),
          py = y + sin(a) * r * travel(q) * (fire ? 0.9 : 0.63) + q * q * size * 0.46;
        opacity((1 - k / n) * min(1, (1 - u) * 3), () => {
          if (k === 0 && j % 3 === 1) star(px, py, w * 1.65, color);
          else rect(px - w / 2, py - w / 2, w, w, color);
        });
      }
    }
  }
  function fireworks(t) {
    const cyan = [milk, accent, "#58d8ff"],
      red = ["#ff6ba3", "#ffcfec", milk],
      amber = [milk, "#ff9132", gold];
    for (const [x, y, start, r, colors] of [
      [peakIndex === 3 ? 570 : 864, 126, times[peakIndex] + 0.16, 100, amber],
      [peakIndex === 5 ? 1500 : 1138, 98, times[peakIndex] + 0.4, 83, red],
      [781, 110, 11.75, 96, cyan],
      [1471, 137, 12.05, 110, amber],
      [1044, 120, 12.46, 128, red],
      [622, 133, 12.91, 75, amber],
      [1241, 106, 13.19, 82, cyan],
    ]) {
      const d = t - start;
      if (d < -0.22 || d > 1.15) continue;
      if (d < 0) {
        let y0 = y - ((210 - y) * d) / 0.22;
        star(x, y0, 6, gold);
        for (let i = 1; i < 9; i++) opacity(1 - i / 9, () => rect(x - 1, y0 + i * 5, 3, 4, gold));
      } else {
        glow(x, y, r, colors[1], 0.45 * lo(1 - d * 3));
        burst(x, y, d, 1.1, r, 27, 30, colors, true);
        burst(x, y, d, 0.88, r * 0.62, 17, 42, [colors[0]], true);
      }
    }
  }
  function heart(x, y, p) {
    pixel(
      [
        ".000..000.",
        "0111001110",
        "0121111110",
        "0111111110",
        ".01111110.",
        "..011110..",
        "...0110...",
        "....00....",
      ],
      x,
      y,
      p,
      [ink, rose, milk],
    );
  }
  function actor(t) {
    let i = 0;
    while (i < 8 && t >= times[i + 1]) i++;
    const start = i === 8 ? homeAt : times[i + 1] - fly;
    const age = t - times[i],
      u = i === 8 ? 0 : lo((t - start) / fly),
      air = sin(pi * u);
    const x = i === 8 ? X[8] : lerp(X[i], X[i + 1], u),
      floorY = i === 8 ? Y[8] : lerp(Y[i], Y[i + 1], u);
    const y = floorY - 4 * 124 * u * (1 - u);
    const bend =
      sin(pi * lo((t - start + 0.24) / 0.24)) * 0.9 +
      sin(pi * lo(age / 0.2)) * 0.82 -
      0.35 * sin(pi * lo((age - 0.2) / 0.21));
    return { i, age, u, air, x, y, bend, floorY };
  }
  function score(i, age) {
    const peak = i === peakIndex;
    const v = lo(age / (peak ? 1.09 : 0.77)),
      x = X[i] - (i === 7 ? 80 : 0),
      y = Y[i] - (peak && i !== 1 ? 276 : 259) - (i === 1 ? 5 : 29) * (1 - (1 - v) ** 3);
    if (v >= 1) return;
    opacity((1 - v) * 5, () => {
      const s =
        Math.min(i === 1 ? 6 : peak ? 8.2 : 6.6, 145 / (6 * (1 + String(days[i].count).length))) *
        (1 + 0.18 * sin(pi * lo(age / 0.3)));
      type("+" + days[i].count, x, y, s, peak ? gold : milk, 0.5, 5);
      const offset = (5.6 + 3 * String(days[i].count).length) * s;
      star(x - offset, y + 3.5 * s, 7 + 4 * sin(v * tau), gold);
      star(x + offset, y + 3.5 * s, 8 - 4 * sin(v * tau), gold);
    });
  }
  function teleport(t) {
    const u = smooth((t - homeAt - 0.2) / (lengthSec - homeAt - 0.34));
    const p = (v) => [lerp(X[8], X[0], v), Y[8] + 144 * (1 - (2 * v - 1) ** 6) + 11 * sin(tau * v)];
    if (t >= homeAt + 0.1 && t <= lengthSec - 0.07) {
      const [x, y] = p(u);
      for (let k = 1; k <= 32; k++) {
        const q = smooth((t - homeAt - 0.2 - 0.006 * k) / (lengthSec - homeAt - 0.34));
        const [a, b] = p(q);
        const r = 1 - k / 34;
        opacity(r * lo((lengthSec - 0.08 - t) * 5), () => {
          rect(a - 4, b - 4, r * 16, r * 14, accent);
          if (k % 2 === 0) rect(a - (1 - r) * 2, b - 12 - (1 - r) * 30 * rng(k), r * 10, r * 10, gold);
          if (k % 3 === 0) rect(a, b + 12 + (1 - r) * 42 * rng(k + 12), r * 12, r * 12, rose);
        });
      }
      glow(x, y, 98, accent, 0.96);
      star(x, y, 35, milk);
      star(x, y, 18, "#fffddf");
    }
    for (const [x, y, dt] of [
      [X[8], Y[8], t - homeAt],
      [X[0], Y[0], t - 15.6],
    ]) {
      if (dt < 0 || dt > 0.42) continue;
      opacity(sin((pi * dt) / 0.42), () => {
        glow(x, y - 73, 191, "#70fff1", 0.8);
        for (let k = 0; k < 25; k++) {
          let a = tau * rng(120 + k) + dt * 9,
            r = 37 + 65 * rng(k);
          let z = dt / 0.42;
          const u = x + cos(a) * r,
            v = y - ((((k * 139) % 171) + z * 230) % 202);
          rect(u, v, 6 + rng(k) * 6, 15 + rng(k) * 17, k % 3 === 0 ? milk : accent);
        }
      });
    }
    return [p(u)[0], u];
  }
  function render(seconds) {
    const t = seconds >= 0 ? seconds % lengthSec : ((seconds % lengthSec) + lengthSec) % lengthSec,
      { i, age, u, air, x, y, bend, floorY } = actor(t);
    c.imageSmoothingEnabled = false;
    c.drawImage(art, 0, 0, W, H);
    sky(t);
    fireworks(t);
    const reverse = t > homeAt + 0.2,
      returnPos = 8 * (1 - smooth((t - homeAt - 0.2) / (lengthSec - homeAt - 0.34)));
    const pos = reverse ? returnPos : i + u;
    trail(t, pos);
    let num = 0;
    for (let j = 0; j < X.length; j++) {
      const got = j <= pos,
        now = !reverse && j === i,
        old = t - times[j],
        rare = j === peakIndex;
      const a = X[j],
        b = Y[j];
      if (got) num += days[j].count;
      if (!got) {
        const bob = sin(tau * (t * 1.25 - j * 0.24)),
          s = rare ? 5.6 : 4.3;
        oval(a, b, 22 + bob * 3, 6, "#21165680");
        const scale = reverse ? smooth((j - pos) * 2.1) : j === i + 1 ? 1 - smooth((u - 0.63) / 0.21) : 1;
        if (scale > 0.08)
          opacity(scale, () => {
            gem(a, b - 60 + bob * 7 + 7 * (1 - scale), s, rare, 0.8 + 2 * abs(bob) ** 5);
            if (rare) star(a + 42, b - 72 - 13 * bob, 8 - 5 * bob, gold);
          });
      } else {
        flag(j, t, now ? (j === 8 ? 0 : old - (j === peakIndex ? 0.48 : 0.13)) : old);
        if (!reverse && old < 0.5)
          opacity(1 - old * 2, () => {
            c.strokeStyle = rare ? gold : accent;
            c.lineWidth = 4;
            c.beginPath();
            c.ellipse(a, b, 43 + old * 148, 12 + old * 51, 0, 0, tau);
            c.stroke();
          });
      }
      dateTag(j, got, now);
    }
    if (!reverse) {
      if (age < 0.71)
        burst(X[i], Y[i] - 90, age, 0.71, 173, 22, 8, [i === peakIndex ? gold : accent, milk, gold]);
      const rad = 61 - 32 * air;
      oval(x, floorY, rad, rad * 0.22, "#11112d77");
      if (air > 0.02) {
        for (let k = 1; k < 8; k++) {
          let v = u - 0.04 * k;
          if (v <= 0) continue;
          const a = lerp(X[i], X[i + 1], v) - 42 + 8 * cos(k * 3),
            b = lerp(Y[i], Y[i + 1], v) - 4 * 124 * v * (1 - v) - 30 + 12 * sin(k * 7);
          opacity(0.97 - k * 0.11, () =>
            star(a, b, (12 - k) * sin(pi * u) ** 0.4, [milk, rose, gold][k % 3]),
          );
        }
      }
    }
    const home = smooth((t - 12.51) / 0.28) * (1 - smooth((t - 13.93) / 0.21));
    if (t < homeAt + 0.2)
      opacity(1 - smooth((t - homeAt) / 0.2), () =>
        kitten(
          c,
          x,
          y,
          t,
          u,
          bend,
          i === 8 ? 0 : smooth((age - 0.12) / 0.23),
          home,
          smooth((t - 11.84) / 0.16) * (1 - smooth((t - 12.36) / 0.13)),
        ),
      );
    if (t >= 15.79) opacity(smooth((t - 15.79) / 0.19), () => kitten(c, X[0], Y[0], t, 0, 0, 0, 0, 0));
    if (t >= homeAt) teleport(t);
    if (!reverse) {
      score(i, age);

      if (t > 12.36 && t < 14.1) {
        const s = smooth((t - 12.36) / 0.23) * (1 - smooth((t - 13.85) / 0.25));
        heart(X[8], Y[8] - 244 + 6 * sin(pi * 3 * t), 6 * s);
      }
    }
    top(t, num, reverse ? 0 : sin(pi * lo(age / 0.34)));
    return { active: reverse ? (t >= 15.79 ? 0 : -1) : i, total: num };
  }
  return { render, X, Y, times, lengthSec, peakIndex, total, yearLabel };
}
module.exports = pawTrail;
