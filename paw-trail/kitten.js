// Each joint is placed in sprite pixels, relative to the paws.
function makeKitten(make) {
  const S = 2,
    board = make(110 * S, 82 * S),
    c = board.getContext("2d");
  const ink = "#120f2e",
    white = "#fffef8",
    shade = "#c7c5fc",
    light = "#85eafc",
    pink = "#ff4267",
    yellow = "#ffde68";
  function trace(d, f = white, s = ink, w = 2.15) {
    const p = new Path2D(d);
    if (f) {
      c.fillStyle = f;
      c.fill(p);
    }
    if (s) {
      c.strokeStyle = s;
      c.lineWidth = w;
      c.stroke(p);
    }
  }
  function ellipse(x, y, rx, ry, f = white, s = ink, w = 2.15) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
    if (s) {
      c.lineWidth = w;
      c.strokeStyle = s;
      c.stroke();
    }
  }
  function dot(x, y, r, col) {
    ellipse(x, y, r, r, col, null);
  }
  function line(x, y, u, v, col = ink, w = 1.5) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
  }
  return function draw(ctx, x, y, t, flight, down, look, home, bye) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, board.width, board.height);
    c.setTransform(S, 0, 0, S, 66 * S, 70 * S);
    c.lineJoin = "round";
    c.lineCap = "round";
    const pi = Math.PI,
      s = Math.sin,
      air = s(pi * flight),
      gait = s(2 * pi * flight),
      bounce = 0.7 * s(2 * pi * t * 2);
    const faceY = down * 5 - 1.6 * gait + bounce * (1 - air),
      hip = down * 3 - air * 2,
      turn = look * (2 + air * 1.8);
    // Curled tail
    c.save();
    c.translate(-9, -8 + hip);
    c.rotate(0.25 * s(t * pi * 2) + 0.59 * air);
    const tail = "M0 2 Q-13 5 -13 -6 Q-13 -11 -17 -9";
    for (const [col, w] of [
      [ink, 7.2],
      [shade, 3.7],
      [white, 2.7],
    ])
      trace(tail, null, col, w);
    c.restore();
    // Hind paws
    for (const a of [-1, 1]) {
      c.save();
      c.translate(a * (9 + 5 * air), -4 + hip - air * (2 - a * 3 + gait));
      c.rotate(a * (-0.3 - 0.5 * air));
      ellipse(0, 0, 5.4, 3.8);
      trace("M-4 0 Q-2 3 4 0 Q3 3 0 3 Q-3 3 -4 0", shade, null);
      if (a > 0 && air > 0.38) {
        dot(1, 0, 1.5, "#ffb7bd");
        dot(-1, -1.3, 0.7, "#ff9bae");
      }
      c.restore();
    }
    c.save();
    c.translate(0, hip);
    trace("M-10 -23 Q-15 -17 -12 -9 Q-11 -3 0 -4 Q13 -3 12 -11 Q14 -21 8 -24Z");
    trace("M-11 -17 L-5 -15 Q-9 -7 4 -5 Q-13 -3 -11 -17", shade, null);
    c.restore();
    // Coral scarf with moving fork tips
    const ribbon = (u) =>
      -18 + 3 * down - 4 * air + u * (1.8 - 6 * air) + (1.3 + 1.2 * u) * s(4.32 * t - 8 * u);
    const span = 26 + 10 * air;
    let path = "M-8 " + ribbon(0);
    for (let n = 1; n <= 10; n++) path += " L" + (-8 - (n * span) / 10) + " " + ribbon(n / 10);
    path += " l4 2 l-3 4";
    for (let n = 9; n >= 0; n--) path += " L" + (-8 - (n * span) / 10) + " " + (ribbon(n / 10) + 5.4);
    trace(path + "Z", pink, ink, 1.7);
    line(-8 - 0.77 * span, ribbon(0.77) + 0.7, -7 - 0.77 * span, ribbon(0.77) + 4.6, yellow, 2);
    trace("M-13 -22 L12 -22 Q16 -15 8 -14 Q-2 -12 -14 -16 Q-17 -19 -13 -22Z", pink);
    c.save();
    c.translate(1.4 + turn * 0.7, -15 + hip);
    ellipse(0, 0, 2.9, 3, yellow, ink, 1.5);
    dot(-0.6, -1, 0.95, white);
    line(0, 0.7, 0, 2, ink, 0.95);
    c.restore();
    for (const side of [-1, 1]) {
      c.save();
      c.translate(11 * side, -15 + hip);
      c.scale(side, 1);
      const wave = side === 1 ? bye * (1.3 + 0.45 * s(t * 14)) : 0;
      c.scale(1, 1 + 0.31 * air);
      c.rotate(-0.3 - air * (side === 1 ? 1.21 : 0.67) - wave);
      trace("M-3 1 Q-3 10 2 10 Q8 10 5 3 L3 0", white, ink, 2);
      trace("M-1 5 Q1 9 5 6 Q4 10 1 9 Q-1 8 -1 5", shade, null);
      c.restore();
    }
    // Broad domed head and low rounded ears of the profile mascot
    c.save();
    c.translate(0.5 + air * 2.1, -35 + faceY);
    c.rotate(-0.085 * gait + 0.034 * s(2 * pi * t) - 0.1 * bye);
    const ear = 2 * gait - 1.8 * down - 0.7 * s(2 * pi * t);
    trace(
      "M-19 7 C-28 10 -31 4 -25 -3 C-19 -11 -9 -16 0 -16 Q13 -16 24 -4 C32 5 26 10 19 7 Q20 14 12 16 Q4 19 -11 17 Q-20 15 -19 7Z",
      white,
      ink,
      2.7,
    );
    trace(
      "M-26 0 Q-27 7 -20 5 L-20 7 Q-28 8 -26 0 M25 -1 Q28 5 20 5 L20 7 Q28 8 25 -1 M-18 8 Q-13 16 4 15 Q15 15 18 10 Q17 17 0 17 Q-17 17 -18 8",
      shade,
      null,
    );
    trace("M-24 -2 Q-17 -13 -2 -15 Q-13 -12 -24 -2", light, null);
    trace("M12 -12 Q22 -6 25 0 Q19 -7 12 -12", "#ffceed", null);
    for (let a of [-1, 1]) line(19 * a, 8, 18.3 * a, 4.9 + ear * 0.34, ink, 2.2);
    c.translate(-1.1 + turn, 1.2 + 1.3 * down - 1.6 * gait + 0.8 * home);
    const blink = [0.42, 1.71, 4.49, 6.58, 9.08, 11.87, 13.42, 15.86].some((k) => Math.abs(t - k) < 0.063);
    for (let a of [-1, 1]) {
      c.save();
      c.scale(a, 1);
      ellipse(9.1, 5.3, 2.65, 1.3, "#ffbac4", null);
      line(5.1, -1.3, 7.8, -3.1, ink, 1.36);
      if (blink || down > 0.91) line(5.1, 1.2, 7.6, 1.2, ink, 1.3);
      else if (bye > 0.5) trace("M5 2 Q6 0 8 1.6", null, ink, 1.3);
      else ellipse(6.6, 1.3, 1.46, 1.52, ink, null);
      line(11, 3, 14.3, 2.8, ink, 1.28);
      line(11.1, 5.3, 14.1, 6.2, ink, 1.25);
      c.restore();
    }
    ellipse(0, 2.2, 1.25, 0.83, ink, null);
    trace("M0 2 L0 4 Q-1 6 -4 5.4 M0 4 Q1 6 4 5.4", null, ink, 1.45);
    c.restore();
    // Final stop: paws and familiar cat sticker on a tiny laptop
    if (home > 0.01) {
      c.save();
      c.translate(0, 1);
      c.scale(home, home);
      const tap = Math.round(s(t * 22) * 1.1);
      ellipse(-9, -15 + tap, 5.5, 4.3);
      ellipse(8, -14 - tap, 5, 4.4);
      trace("M-7 -1 L13 -12 L19 -11 L11 -1Z", "#bdc6fd", ink, 1.85);
      trace("M-19 -16 L6 -15 Q9 -15 9 -13 L12 -1 L-13 -2 Q-15 -2 -15 -4Z", "#fdfdff", ink, 2);
      trace("M-6 -10 L-6.5 -12 L-4 -10 L-2 -10 L0 -11 L0 -9 Q2 -5 -3 -5 Q-8 -5 -6 -10", ink, null);
      c.restore();
    }
    const size = 3.75;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      board,
      Math.round(x - size * 66),
      Math.round(y - size * 70),
      Math.round(110 * size),
      Math.round(82 * size),
    );
  };
}
module.exports = makeKitten;
