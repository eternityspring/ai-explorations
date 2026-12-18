// Paint the signs once the same local brush font used in the title has loaded.
const brushReady = document.fonts.load('96px Brush');
function inscription(parent, words, x, y, z, w, h, color, vertical = false) {
  const label = canvas(vertical ? 128 : 128 * words.length, vertical ? 128 * words.length : 128);
  brushReady.then(() => {
    label.textBaseline = 'middle';
    label.textAlign = 'center';
    label.font = '113px Brush,serif';
    label.fillStyle = css(color);
    for (let i = 0; i < words.length; i++)
      label.fillText(words[i], 64 + (vertical ? 0 : 128 * i), 66 + (vertical ? 128 * i : 0));
    let plate = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: tex(label), transparent: true, depthWrite: false }),
    );
    plate.position.set(x, y, z);
    parent.add(plate);
  });
}
// Vernacular buildings and small courtyard props. Local +Z is the door side.
const upright = (x, z, h, r = 0.07, y = 0, c = dark) => pole(x, y, z, r, h, c, r * 0.91, 8);
function jar(x, y, z, s, c = 0x925136) {
  let profile = [0.31, 0.33, 0.45, 0.46, 0.38, 0.23, 0.23, 0.28, 0.29, 0.188, 0.18, 0.02],
    heights = [0, 0.09, 0.38, 0.62, 0.76, 0.85, 0.91, 0.93, 1, 1, 0.85, 0.72];
  sheet(14, profile.length - 1, (u, v, i, j) => {
    let a = u * tau;
    let col = j > 8 ? 0x3c2522 : j === 8 ? shade(c, 42) : j === 3 ? shade(c, 13) : c;
    pt(
      x + s * profile[j] * cos(a),
      y + s * heights[j],
      z + s * profile[j] * sin(a),
      shade(col, 14 * sin(a) - 23 * cos(a) - 15 * (1 - v)),
    );
  });
}
function bucket(x, y, z, s) {
  pole(x, y, z, 0.31 * s, 0.71 * s, 0xbf844a, 0.4 * s, 11);
  pole(x, y + 0.705 * s, z, 0.34 * s, 0.01 * s, 0x4a3426, 0.34 * s, 12);
  for (let i = 0; i < 10; i++) {
    let a = (i * tau) / 10;
    rod(
      [x + cos(a) * s * 0.32, y, z + sin(a) * s * 0.32],
      [x + cos(a) * s * 0.402, y + 0.71 * s, z + sin(a) * s * 0.402],
      0.015 * s,
      dark,
    );
  }
  for (let j of [0.14, 0.52]) ring(x, y + j * s, z, (0.32 + j * 0.127) * s, ink, 0.027 * s);
  const pts = [];
  for (let i = 0; i < 12; i++)
    pts.push([
      x + cos((pi * i) / 11) * 0.391 * s,
      y + (0.65 + 0.43 * sin((pi * i) / 11)) * s,
      z + 0.12 * s * sin((pi * i) / 11),
    ]);
  line(pts, 0.027 * s, dark);
}
function basket(x, y, z, s, c = 0xf4932e) {
  pole(x, y, z, 0.31 * s, 0.31 * s, 0xae6936, 0.47 * s, 13);
  for (let i = 0; i < 4; i++)
    ring(x, y + (0.06 + i * 0.085) * s, z, (0.34 + i * 0.045) * s, 0xe4ab55, 0.029 * s);
  for (let i = 0; i < 20; i++) {
    let a = (i * tau) / 20;
    rod(
      [x + cos(a) * 0.31 * s, y + 0.031 * s, z + sin(a) * 0.31 * s],
      [x + cos(a) * 0.473 * s, y + 0.309 * s, z + sin(a) * 0.473 * s],
      0.009 * s,
      wood,
      0.012 * s,
      3,
    );
  }
  for (let i = 0; i < 17; i++) {
    let a = i * 2.4,
      r = sqrt(i / 17) * s * 0.397;
    oval(
      x + cos(a) * r,
      y + s * (0.48 - i * 0.009),
      z + sin(a) * r,
      0.107 * s,
      0.112 * s,
      0.103 * s,
      shade(c, rnd(-23, 22)),
      7,
    );
  }
}
function fence(x1, z1, x2, z2, n, y = 0, h = 0.72) {
  for (let i = 0; i <= n; i++) {
    let x = lerp(x1, x2, i / n),
      z = lerp(z1, z2, i / n);
    upright(x, z, h * rnd(1.04, 1.26), 0.052, y, wood);
    pole(x, y + h * 0.85, z, 0.059, 0.065, ink);
  }
  for (let a of [0.34, 0.83]) rod([x1, y + a * h, z1], [x2, y + a * h, z2], 0.048, honey);
}
function lantern(x, y, z, s, parent) {
  let g = group(x, y, z, 0, s, parent);
  flush(parent);
  pole(0, -0.18, 0, 0.019, 0.18, ink);
  oval(0, -0.42, 0, 0.206, 0.276, 0.206, 0xfa532a, 12, 0, 8);
  for (let i = 0; i < 6; i++)
    ring(0, -0.61 + i * 0.078, 0, sqrt(1 - ((i - 2.5) / 3.62) ** 2) * 0.205, 0xce391f, 0.012);
  for (let a of [-0.705, -0.2]) pole(0, a, 0, 0.103, 0.086, ink);
  pole(0, -0.91, 0, 0.039, 0.22, vermilion, 0.011);
  pole(0, -0.757, 0, 0.042, 0.056, 0xffbf4e);
  flush(g);
  let glow = puff(0, -0.43, 0.18, 1.88, 1.8, 0xffac39, 0, g),
    hot = puff(0, -0.42, 0.19, 0.66, 0.76, 0xffeb8c, 0, g);
  glow.material.blending = T.AdditiveBlending;
  hot.material.blending = T.AdditiveBlending;
  let phase = rnd(0, 6);
  motion((t, m) => {
    g.rotation.z = 0.051 * sin(t * 1.64 + phase) + 0.02 * sin(t * 0.83);
    glow.material.opacity = m * (0.73 + 0.05 * sin(t * 5 + phase));
    hot.material.opacity = m * 0.98;
  });
}
function steps(w, x, z, h, n) {
  for (let j = 0; j < n; j++) {
    let y = (h * (n - j - 0.5)) / n;
    box(x, y, z + j * 0.31, w, h / n, 0.345, wood);
    box(x, y + (h / n) * 0.47, z + 0.015 + j * 0.31, w + 0.09, 0.061, 0.365, 0xe4ab64);
  }
}
function reedRoof(w, d, y, h, edge, top) {
  for (let side of [-1, 1]) {
    function pos(s, t, off = 0) {
      let v = abs(s);
      return [
        (w + 0.105 * t) * s,
        y + h * (1 - t) - sin(t * pi) * 0.147 + 0.145 * v ** 4 + off,
        side * (d * t + 0.032 * sin(s * 21) * t),
      ];
    }
    let col = (s, t) => shade(mix(top, edge, t), 9 * sin(19 * s) + 6 * cos(42 * s + t * 2) + rnd(-5, 5));
    sheet(72, 10, (u, t) => pt(...pos(u * 2 - 1, t), col(u * 2 - 1, t)));
    sheet(72, 2, (u, v) => pt(...pos(u * 2 - 1, 1, -0.146 * v), shade(edge, -v * 52)));
    for (let u of [-1, 1]) {
      sheet(18, 1, (t, v) => pt(...pos(u, t, -v * 0.143), shade(edge, -v * 38 - 6)));
      line(
        Array.from({ length: 17 }, (_, j) => pos(u, j / 16, -0.14)),
        0.043,
        dark,
      );
      line(
        Array.from({ length: 17 }, (_, j) => pos(u, j / 16)),
        0.022,
        wood,
      );
    }
    for (let i = 0; i < 760; i++) {
      let s = rnd(-1, 1),
        t = rnd(0.03, 0.99),
        b = min(1, t + rnd(0.038, 0.28));
      let a = pos(s, t, 0.009),
        q = pos(s + rnd(-0.009, 0.009), b, 0.012);
      rod(a, q, rnd(0.005, 0.014), shade(col(s, t), rnd(-46, 38)), 0.004, 3);
    }
    for (let j = 0; j < 154; j++) {
      let s = j / 77 - 1,
        a = pos(s, 0.96, 0.011),
        q = pos(s + rnd(-0.005, 0.005), 1, -rnd(0.083, 0.213));
      q[2] += rnd(0.008, 0.081) * side;
      rod(a, q, 0.023, shade(edge, rnd(-56, 19)), 0.014, 4);
    }
  }
  let ridge = [];
  for (let j = -15; j <= 15; j++) ridge.push([(j * (w + 0.19)) / 15, y + h + 0.054 + 0.234 * (j / 15) ** 4, 0]);
  line(ridge, 0.115, dark, 0.115, 9);
  line(
    ridge.map((p) => [p[0], p[1] + 0.074, 0.015]),
    0.05,
    wood,
  );
  for (let side of [-1, 1]) {
    const p = ridge[side === 1 ? 30 : 0];
    rod(p, [p[0] + 0.14 * side, p[1] + 0.175, 0], 0.119, dark, 0.071);
  }
  for (let x of [-w * 0.84, -w * 0.75, 0, w * 0.75, w * 0.84])
    rod(
      [x, y + h - 0.02 + 0.147 * (x / w) ** 4, -0.13],
      [x, y + h + 0.156 + 0.147 * (x / w) ** 4, 0.08],
      0.026,
      0xd79950,
    );
}
function lattice(x, y, z, w, h, home) {
  box(x, y, z, w, h, 0.074, 0xffdfa0);
  let light = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({
      map: softMap,
      transparent: true,
      color: new T.Color().setRGB(1, 0.59, 0.067),
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  light.position.set(x, y, z + 0.039);
  home.add(light);
  const halo = puff(x, y, z + 0.127, 2.45, 2.24, 0xff9924, 0, home);
  halo.material.blending = T.AdditiveBlending;
  motion((t, m) => {
    light.material.opacity = m * 0.57;
    halo.material.opacity = m * (0.425 + 0.021 * sin(t * 3));
  });
  for (let s of [-1, 1]) {
    box(x + (s * w) / 2, y, z + 0.04, 0.067, h + 0.047, 0.093, dark);
    box(x, y + (s * h) / 2, z + 0.04, w, 0.074, 0.109, dark);
    for (let a = -h / 2 - w / 2 + 0.18; a < h / 2 + w / 2; a += 0.31) {
      let l = max(-w / 2, -h / 2 - a),
        r = min(w / 2, h / 2 - a);
      rod([x + l * s, y + l + a, z + 0.051], [x + r * s, y + r + a, z + 0.051], 0.0145, wood, 0.0145, 4);
    }
  }
  box(x, y, z + 0.061, 0.046, h, 0.062, dark);
}
function cottage() {
  const home = group(-7.1, 0, -6.56, 0.72, 0.86);
  shadeGround(-6.62, -5.88, 5.13, 3.68, 0.85, -0.592);
  shadeGround(-6.81, -5.73, 4.38, 2.81, 0.87, -0.592);
  for (let x of [-3.03, -1.7, -0.8, 0.8, 1.7, 3.03])
    for (let z of [-1.85, 1.33, 2.72]) {
      pole(x, 0, z, 0.174, 0.17, 0x877e69);
      upright(x, z, 0.55, 0.097);
    }
  for (let z of [2.68, -1.99]) box(0, 0.43, z, 6.53, 0.17, 0.16, dark);
  for (let i = 0; i < 18; i++) {
    let z = -2 + i * 0.28;
    box(0, 0.566, z, 6.57, 0.119, 0.271, shade(0xe0a863, rnd(-17, 14)));
    if (i > 12)
      for (let j = 0; j < 9; j++) {
        let x = rnd(-2.93, 2.89),
          k = z + rnd(-0.11, 0.11);
        rod([x, 0.63, k], [x + rnd(0.08, 0.38), 0.63, k + 0.006], 0.007, 0xb87d42, 0.004, 3);
      }
  }
  steps(1.28, 0, 3.02, 0.61, 3);
  box(0, 1.782, 0, 5.08, 2.298, 3.125, 0xffdd94);
  for (let s of [-1, 1]) {
    let x = s * 2.56,
      z = s * 1.59;
    for (let j = 0; j < 24; j++) {
      const a = j / 12 - 1;
      box(x * 0.988, 2.92 + (1 - abs(a)) * 0.67, a * 1.56, 0.071, 1.39 * (1 - abs(a)) + 0.034, 0.142, 0xf0c17a);
    }
    box(x, 1.89, 0, 0.14, 0.16, 3.19, dark);
    box(x, 2.89, 0, 0.18, 0.16, 3.8, dark);
    box(x, 2.56, 0, 0.134, 3.72, 0.145, dark);
    for (let j of [-1, 1]) {
      box(x, 1.78, 1.55 * j, 0.18, 2.34, 0.18, dark);
      rod([x, 4.33, 0], [x, 2.49, 2.11 * j], 0.072, dark);
      rod([x, 2.12, 1.53 * j], [x, 2.9, 0.94 * j], 0.052, wood);
      for (let k = 0; k < 4; k++)
        box(x, 1.135, j * (0.19 + k * 0.39), 0.156, 0.98, 0.38, shade(0xa66840, rnd(-12, 10)));
    }
    for (let off of [-0.68, 0.68]) box(off, 1.78, z, 0.145, 2.38, 0.177, dark);
    for (let h of [0.74, 1.46, 2.78, 2.96]) box(0, h, z, 5.34, 0.12, 0.134, dark);
    for (let j of [-1, 1]) {
      for (let k = 0; k < 8; k++)
        box(j * (0.81 + k * 0.215), 1.11, z, 0.205, 0.633, 0.192, shade(wood, rnd(-8, 21)));
      if (s === 1) lattice(j * 1.61, 2.068, 1.646, 1.66, 1.067, home);
      else for (let k = 0; k < 6; k++) box(j * (0.81 + k * 0.29), 2.07, z, 0.031, 1.15, 0.16, wood);
    }
  }
  box(0, 1.75, 1.67, 1.29, 2.2, 0.11, 0x5a3329);
  for (let i = 0; i < 8; i++)
    box((i - 3.5) * 0.148, 1.582, 1.74, 0.139, 1.866, 0.13, shade(wood, rnd(-19, 14)));
  for (let y of [0.8, 1.52, 2.3, 2.54]) box(0, y, 1.806, 1.21, 0.065, 0.051, dark);
  for (let s of [-1, 1]) {
    for (let j = 0; j < 5; j++) box(s * (0.09 + j * 0.108), 2.64, 1.763, 0.046, 0.228, 0.055, honey);
    oval(s * 0.123, 1.447, 1.87, 0.046, 0.052, 0.046, 0xf4b64b);
    box(s * 0.681, 1.793, 1.74, 0.137, 1.879, 0.033, vermilion);
    inscription(home, s === 1 ? '日出而作' : '日入而息', s * 0.681, 1.69, 1.761, 0.149, 1.144, 0xffd579, true);
    upright(2.64 * s, 2.14, 2.07, 0.081, 0.627);
    fence(2.98 * s, -1.74, 2.98 * s, 2.66, 6, 0.62, 0.54);
    fence(3.01 * s, 2.66, 1.83 * s, 2.66, 2, 0.62, 0.51);
  }
  box(0, 2.596, 1.876, 1.02, 0.34, 0.114, dark);
  inscription(home, '云岫山居', 0, 2.596, 1.942, 0.962, 0.307, 0xffdf89);
  box(0, 2.65, 2.13, 5.95, 0.145, 0.13, dark);
  reedRoof(3.05, 2.29, 2.685, 1.981, 0xd48a43, 0xf1ba64);
  for (let x of [-2.42, 2.42]) lantern(x, 2.65, 2.25, 0.995, home);
  for (let k = 0; k < 3; k++) {
    let z = -1.03 + k * 0.276;
    upright(-2.74, z, 0.94, 0.012, 1.84);
    for (let j = 0; j < 5; j++)
      oval(-2.76, 2.52 - j * 0.14, z, 0.096, 0.068, 0.085, pick([0xf18223, 0xd74b1a, 0xee781b]));
  }
  jar(-2.58, 0.64, 1.84, 0.66);
  bucket(2.31, 0.63, 2.29, 0.66);
  basket(-1.54, 0.638, 2.22, 0.69);
  for (let x of [1, 1.62]) for (let z of [2.15, 2.5]) upright(x, z, 0.34, 0.045, 0.62);
  box(1.3, 0.97, 2.32, 0.92, 0.083, 0.48, wood);
  jar(1.46, 1.01, 2.32, 0.216, 0x496767);
  for (let i = 0; i < 2; i++) pole(1.08, 1.022, 2.23 + i * 0.204, 0.062, 0.085, cream);
  flush(home);
}

function roundBarn() {
  shadeGround(1.08, -5.62, 2.8, 2.12, 0.84);
  let barn = group(1.08, 0, -5.62, -0.41);
  let r = 1.49;
  pole(0, 0.01, 0, r, 0.29, 0x875237, r + 0.04, 27);
  pole(0, 0.26, 0, r, 1.58, 0xf3ba6b, r - 0.065, 32);
  for (let j = 0; j < 28; j++) {
    let a = (tau * j) / 28;
    if (cos(a) > 0.74) continue;
    rod([sin(a) * r, 0.18, cos(a) * r], [sin(a) * (r - 0.059), 1.83, cos(a) * (r - 0.059)], 0.024, 0xc18148);
  }
  for (let y of [0.38, 1.63]) ring(0, y, 0, 1.49 - y * 0.036, wood, 0.044, 35);
  for (let s of [-1, 1]) {
    box(0.46 * s, 1.064, 1.27, 0.24, 1.79, 0.42, wood);
    for (let i = 0; i < 3; i++)
      box((i + 0.5) * 0.135 * s, 0.85, 1.5, 0.132, 1.25, 0.11, shade(dark, rnd(-17, 23)));
    for (let j = 0; j < 4; j++) {
      let p = [s * 0.41, 0.43 + j * 0.34, 1.49];
      oval(...p, 0.037, 0.037, 0.034, 0xffcd6c);
    }
  }
  for (let y of [0.26, 0.91, 1.45]) box(0, y, 1.547, 1.03, 0.071, 0.068, wood);
  const sign = group(0, 1.055, 1.601, 0, 1, barn);
  sign.rotation.z = pi / 4;
  flush(barn);
  box(0, 0, 0, 0.573, 0.573, 0.04, vermilion);
  flush(sign);
  inscription(barn, '福', 0, 1.055, 1.63, 0.518, 0.518, ink);
  for (let i = 0; i < 8; i++) {
    const x = -0.865 + i * 0.065;
    rod([-0.637, 1.636, 1.449], [x, 1.083 + 0.067 * cos(i * 4), 1.54], 0.014, 0xd88c37, 0.026);
    for (let j = 0; j < 3; j++)
      oval(x, 0.982 + j * 0.078 + 0.06 * cos(i * 4), 1.552, 0.033, 0.062, 0.028, 0xf3ad37);
  }
  rod([-0.894, 1.278, 1.55], [-0.499, 1.278, 1.538], 0.023, dark);
  function cap(a, v, off = 0) {
    let r = 0.047 + 1.76 * sin(v * 1.492) + 0.093 * pow(v, 5) + off;
    return [r * cos(a), 1.64 + 1.53 * cos(v * 1.54) + 0.037 * sin(19 * a) * v, r * sin(a)];
  }
  sheet(102, 16, (t, v) =>
    pt(...cap(t * tau, v), shade(mix(0xdf8a42, 0x9f4528, v), rnd(-5, 5) + 7 * sin(t * 61))),
  );
  for (let i = 0; i < 330; i++) {
    let a = rnd(0, tau),
      v = rnd(0.14, 0.88),
      f = [];
    for (let j = 0; j <= 5; j++) f.push(cap(a, v + ((1.04 - v) * j) / 5, 0.006));
    line(f, 0.009, shade(0xb96132, rnd(-39, 29)), rnd(0.006, 0.023), 3);
  }
  ring(0, 2.82, 0, 1.218, 0x834831, 0.035, 32);
  for (let i = 0; i < 19; i++)
    rod([0, 3.06, 0], [rnd(-0.266, 0.266), rnd(3.28, 3.55), rnd(-0.21, 0.21)], 0.039, honey, 0.019);
  ring(0, 3.24, 0, 0.122, 0x783f27, 0.037);
  jar(-1.11, 0.01, 1.19, 0.86);
  jar(-0.64, 0.01, 1.71, 0.53, 0x794539);
  jar(-1.38, 0, 1.81, 0.59, teal);
  for (let x of [0.95, 1.69]) rod([x, 0.02, 1.81], [x, 1.65, 1.11], 0.052, wood);
  for (let i = 0; i < 6; i++)
    rod(
      [0.898, 0.13 + i * 0.264, 1.763 - i * 0.114],
      [1.735, 0.13 + i * 0.264, 1.763 - i * 0.114],
      0.046,
      honey,
    );
  flush(barn);
}
function awning(w, d, y, col, rows = 18) {
  for (let j = 0; j < rows; j++) {
    let x = (j / rows - 0.5) * w,
      l = w / rows;
    let c = shade(col, rnd(-14, 18));
    sheet(7, 9, (u, v) => {
      let h = 0.11 * sin(u * pi) + 0.178 * pow(abs((x + l * u) / (w / 2)), 4);
      pt(
        x + l * u,
        y + 0.33 * (1 - v) - 0.136 * sin(pi * v) + h,
        v * d - d * 0.47 + 0.066 * sin(pi * u) * v,
        shade(c, 10 * sin(u * pi) - 18 * v),
      );
    });
    // Tiles have separate eave caps and a raised central rib.
    let arch = 0.178 * pow(abs((x + l * 0.5) / (w / 2)), 4);
    let ridge = [];
    for (let i = 0; i <= 9; i++) {
      let f = i / 9;
      ridge.push([
        x + l * 0.5,
        y + 0.33 * (1 - f) - 0.136 * sin(pi * f) + arch + 0.11,
        f * d - d * 0.47 + 0.066 * f,
      ]);
    }
    line(ridge, 0.016, shade(c, 32));
    rod(
      [x + l * 0.5, y + 0.018 + arch, d * 0.53],
      [x + l * 0.5, y + 0.018 + arch, d * 0.53 + 0.075],
      l * 0.37,
      shade(c, -21),
      l * 0.37,
      10,
    );
    oval(x + l * 0.5, y + 0.02 + arch, d * 0.53 + 0.081, l * 0.192, l * 0.19, 0.009, shade(c, 12));
    sheet(7, 1, (u, v) => {
      let h = 0.11 * sin(u * pi) + 0.178 * pow(abs((x + l * u) / (w / 2)), 4);
      pt(x + l * u, y + h - 0.114 * v, d * 0.53 + 0.066 * sin(pi * u), shade(c, -18 - 19 * v));
    });
  }
  box(0, y + 0.375, -d * 0.47, w + 0.124, 0.148, 0.114, dark);
  box(0, y - 0.058, d * 0.45, w + 0.083, 0.122, 0.14, wood);
}
function table(x, z, w, d, h = 0.63, c = honey) {
  for (let p of [-1, 1])
    for (let q of [-1, 1])
      upright(x + p * (w * 0.5 - 0.1), z + q * (d * 0.5 - 0.087), h - 0.07, 0.048, 0, dark);
  box(x, h - 0.086, z, w - 0.05, 0.105, d - 0.043, dark);
  for (let j = -1; j <= 1; j++)
    box(x, h - 0.028, z + (j * d) / 3, w, 0.057, d / 3 - 0.014, shade(c, rnd(-14, 9)));
}
function teaHouse() {
  shadeGround(6.16, 2.17, 3.74, 2.29, 0.83, 0.56);
  shadeGround(5.6, 3.48, 3.15, 2.12, 0.52);
  const shop = group(6.62, 0, 1.57, -0.55, 1.025);
  for (let x of [-1.71, 1.71])
    for (let z of [-0.785, 0.84]) {
      upright(x, z, 2.35 - z * 0.18, 0.072, 0, wood);
      pole(x, 0.02, z, 0.131, 0.24, dark);
      rod([x, 1.62, z], [x * 0.709, 2.114 - z * 0.19, z], 0.047, dark);
    }
  for (let j = 0; j < 13; j++) box((j - 6) * 0.269, 1, -0.81, 0.255, 1.96, 0.09, shade(wood, rnd(-15, 16)));
  for (let y of [0.45, 1.18, 1.92]) box(0, y, -0.664, 3.25, 0.09, 0.39, honey);
  for (let j = 0; j < 6; j++)
    jar(-1.3 + 0.5 * j, 1.228, -0.59, rnd(0.317, 0.462), pick([teal, 0x9c4835, cream]));
  awning(4.37, 2.46, 2.19, 0x417d91);
  for (let k = -2; k <= 2; k++) {
    box(k * 0.562, 1.82, 1.093, 0.53, 0.49, 0.048, k % 2 ? 0xf4d594 : 0xf8e6b7);
    if (abs(k) === 2) {
      for (let i = 0; i < 5; i++)
        oval(
          k * 0.562 + 0.076 * sin((i * tau) / 5),
          1.8 + 0.076 * cos((i * tau) / 5),
          1.121,
          0.056,
          0.059,
          0.012,
          vermilion,
        );
      oval(k * 0.562, 1.8, 1.138, 0.044, 0.045, 0.009, 0xf2be62);
    } else inscription(shop, '桃溪茶'[k + 1], k * 0.562, 1.8, 1.126, 0.418, 0.42, 0x662e28);
    for (let z of [1.613, 2.021]) box(k * 0.562, z, 1.12, 0.499, 0.019, 0.012, 0xd3824b);
  }
  for (let x of [-1.79, 1.79]) lantern(x, 2.174, 1.124, 0.896, shop);
  table(0, 0.62, 3.33, 0.73, 0.83);
  for (let i = 0; i < 3; i++) basket(i * 0.732 - 0.872, 0.832, 0.66, 0.669, [0xf2c35e, 0xffe9c1, 0x9ca743][i]);
  jar(1.227, 0.835, 0.58, 0.39, teal);
  jar(2.041, 0, 0.638, 0.636);
  bucket(1.76, 0, 1.68, 0.68);
  table(-1, 2.62, 1.37, 0.87);
  for (let x of [-2.05, 0.051]) table(x, 2.646, 0.52, 0.55, 0.36, wood);
  jar(-0.78, 0.633, 2.58, 0.305, 0x99512c);
  for (let z of [2.47, 2.83]) pole(-1.26, 0.634, z, 0.054, 0.114, cream, 0.095);
  table(1.18, 3.01, 0.96, 0.664, 0.55);
  basket(1.18, 0.55, 3, 0.52, 0xffeee3);
  for (let i = 0; i < 2; i++) table(1.18, 2.36 + 1.38 * i, 0.415, 0.44, 0.35, wood);
  for (let x of [-2.39, 2.38]) upright(x, 1.03, 2.01, 0.044);
  box(2.37, 1.295, 1.027, 0.448, 1.14, 0.061, vermilion);
  box(2.37, 1.305, 1.06, 0.366, 1.04, 0.028, 0xffdc90);
  inscription(shop, '新茶', 2.37, 1.305, 1.081, 0.343, 0.835, 0x602922, true);
  for (let j = 0; j < 4; j++) pole(2.252 + j * 0.079, 0.558, 1.032, 0.031, 0.164, vermilion, 0.023);
  for (let j = 0; j < 3; j++) {
    const x = -1.23 + j * 0.235;
    pole(x, 1.946, -0.498, 0.1, 0.18, teal);
    pole(x, 2.13, -0.498, 0.117, 0.035, 0xe7b16a);
  }
  // A porcelain teapot, lid, loop handle, and spout on the front table.
  ring(-0.586, 0.784, 2.59, 0.093, 0xab5e3a, 0.025, 12, 1, 'z');
  pole(-0.78, 0.896, 2.58, 0.105, 0.043, 0xb97047, 0.079);
  pole(-0.78, 0.932, 2.58, 0.034, 0.039, dark);
  line(
    [
      [-0.89, 0.746, 2.58],
      [-1.003, 0.769, 2.58],
      [-1.081, 0.88, 2.58],
    ],
    0.051,
    0xb37247,
    0.029,
  );
  for (let z of [2.47, 2.83]) pole(-1.26, 0.746, z, 0.077, 0.008, 0xbc6c2f);
  fence(-2.4, -0.92, -2.4, 1.71, 4, 0, 0.48);
  flush(shop);
}
function smoke(x, y, z) {
  for (let i = 0; i < 10; i++) {
    let steam = puff(x, y, z, 1, 1, 0xfffbe7, 0);
    motion((t) => {
      let k = (t * 0.36 + i * 0.1) % 1,
        r = 0.39 + k * 0.95;
      steam.position.set(x + 0.62 * k + 0.107 * sin(3 * t + k * 7), y + 2.16 * k, z + 0.09 * sin(5 * k + t));
      steam.scale.set(r * 0.85, r, 1);
      steam.material.opacity = 0.34 * (1 - k) * sin(k * pi);
    });
  }
}
function kitchen() {
  const g = group(-8.29, 0, 3.66, 0.63, 0.94);
  shadeGround(-8.29, 3.66, 2.53, 2.13, 0.83);
  for (let i = -5; i <= 5; i++) {
    let x = i * 0.344,
      h = rnd(1.67, 2.12);
    box(x, h / 2, -0.89, 0.29, h, 0.136, shade(wood, rnd(-15, 26)));
    rod([x, h - 0.01, -0.89], [x, h + 0.13, -0.89], 0.16, honey, 0.026);
  }
  for (let y of [0.567, 1.431]) box(0, y, -0.766, 3.91, 0.108, 0.145, dark);
  for (let j = 0; j < 5; j++) {
    let x = -1.45 + j * 0.295;
    upright(x, -0.56, 0.344, 0.012, 1.24);
    oval(x, 1.19, -0.55, 0.122, 0.169, 0.12, pick([0xe65325, 0xef9922]));
  }
  pole(-0.84, 0.015, 0.29, 0.859, 0.806, 0xe2b481, 0.77, 12);
  for (let i = 0; i < 3; i++) ring(-0.84, 0.149 + i * 0.261, 0.29, 0.841 - 0.028 * i, 0xba8355, 0.02);
  box(-0.84, 0.279, 1.079, 0.594, 0.394, 0.091, ink);
  for (let j = 0; j < 6; j++)
    oval(-1.05 + j * 0.078, 0.182, 1.138, 0.066, rnd(0.08, 0.176), 0.066, pick([vermilion, 0xf9a337]));
  ring(-0.84, 0.827, 0.29, 0.739, dark, 0.063);
  pole(-0.84, 0.81, 0.29, 0.401, 0.281, ink, 0.71, 17);
  pole(-0.84, 1.1, 0.29, 0.671, 0.016, 0xf5ce63, 0.671, 20);
  for (let i = 0; i < 22; i++) {
    let a = rnd(0, tau),
      r = rnd(0.1, 0.56);
    oval(
      -0.84 + cos(a) * r,
      1.105,
      0.29 + sin(a) * r,
      0.103,
      0.06,
      0.067,
      pick([0x83aa3b, cream, 0xe47d32]),
      7,
      a,
    );
  }
  rod([-0.84, 1.13, 0.29], [-0.06, 1.59, 0.63], 0.04, dark);
  table(-0.025, -0.532, 0.5, 0.378, 0.569, wood);
  table(0.977, 0.21, 1.561, 1, 0.706);
  for (let i = 0; i < 3; i++) {
    pole(0.78, 0.71 + i * 0.213, 0.16, 0.408, 0.206, honey, 0.408, 20);
    ring(0.78, 0.898 + i * 0.213, 0.16, 0.411, 0x824824, 0.026, 20);
  }
  oval(0.78, 1.363, 0.16, 0.407, 0.112, 0.415, straw, 16);
  ring(0.78, 1.467, 0.16, 0.071, wood);
  jar(1.513, 0.71, 0.4, 0.35, teal);
  basket(1.03, 0, 1.13, 0.893);
  for (let i = 0; i < 8; i++)
    rod([-1.68 + i * 0.116, 0.06, 1.28], [-1.565 + i * 0.15, 0.06, 1.89], 0.061, shade(wood, rnd(-8, 20)));
  jar(2.049, 0.014, 0.378, 0.74);
  bucket(1.91, 0, 1.29, 0.74);
  flush(g);
  smoke(-8.772, 1.1, 4.33);
  smoke(-7.6, 1.22, 3.34);
}
function waterWheel() {
  let g = group(5.34, 1.05, -6.67, 0.22);
  for (let s of [-1, 1]) {
    let z = 0.257 * s;
    for (let r of [0.916, 1.128]) ring(0, 0, z, r, r > 1 ? honey : wood, 0.063, 24, 1, 'z');
    for (let i = 0; i < 12; i++) {
      let a = (i * tau) / 12;
      rod([0, 0, z], [cos(a) * 1.13, sin(a) * 1.13, z], 0.043, dark);
      rod([0.92 * cos(a), 0.92 * sin(a), z], [1.16 * cos(a), 1.16 * sin(a), z], 0.084, wood);
      if (s === 1) {
        for (let r of [0.97, 1.098, 1.177])
          rod([r * cos(a), r * sin(a), -0.367], [r * cos(a), r * sin(a), 0.367], 0.06, honey);
        oval(1.01 * cos(a), 1.01 * sin(a), 0.336, 0.038, 0.038, 0.021, cream, 5);
      }
    }
  }
  rod([0, 0, -0.8], [0, 0, 0.85], 0.14, dark);
  rod([0, 0, 0.85], [0, 0, 0.916], 0.08, honey);
  flush(g);
  motion((t) => (g.rotation.z = t * 0.28));
  for (let z of [-7.31, -6.08])
    for (let s of [-1, 1]) rod([5.35 + s * 0.68, 0, z], [5.36, 1.26, z], 0.074, wood);
  for (let j = 0; j < 7; j++) box(3.99, 1.076, -6.71 + 0.181 * j, 0.711, 0.069, 0.172, honey);
  for (let z of [-7.12, -6.12]) upright(4.07, z, 1.36, 0.058);
  flush();
}
function bridge() {
  const g = group(11.28, 0.041, -3.68, -0.08);
  for (let i = -8; i <= 8; i++) {
    let z = i * 0.226;
    box(0, 0.443 - 0.111 * z * z, z, 1.368, 0.126, 0.218, shade(honey, rnd(-10, 16)), 0, -0.22 * z);
  }
  for (let x of [-0.607, 0.607]) {
    for (let i = -2; i <= 2; i++) {
      let z = i * 0.86,
        y = 0.27 - 0.101 * z * z;
      upright(x, z, 0.804, 0.056, y);
      oval(x, y + 0.826, z, 0.078, 0.078, 0.079, 0xe2b361);
    }
    for (let y of [0.304, 0.839, 0.99]) {
      let q = [];
      for (let i = -10; i <= 10; i++) q.push([x, y - 0.1 * (i * 0.174) ** 2, i * 0.174]);
      line(q, 0.052, 0xa2462a);
    }
  }
  flush(g);
  // The high footbridge continues to an outcrop beyond the farm.
  let side = group(12.82, 0, 4.53, -0.48);
  let path = (u) => [9 * u, 0.11 - 0.54 * sin(pi * u) + 0.29 * u, 0];
  for (let j = 0; j <= 34; j++) {
    let [x, y] = path(j / 34);
    box(x, y, 0, 0.25, 0.092, rnd(1.33, 1.48), shade(0xcf9e53, rnd(-20, 11)));
  }
  for (let z of [-0.605, 0.605]) {
    for (let j = 0; j <= 8; j++) {
      let [x, y] = path(j / 8);
      upright(x, z, 0.9, 0.042, y);
      if (j % 3 === 0) {
        upright(x, z, 23, 0.069, y - 23);
        if (j > 0) rod([x - 0.93, y - 0.049, z], [x, y - 1.271, z], 0.051, honey);
        if (j < 8) rod([x + 0.93, y - 0.095, z], [x, y - 1.271, z], 0.051, honey);
      }
    }
    for (let a of [-0.068, 0.77])
      line(
        Array.from({ length: 41 }, (_, i) => {
          let [x, y] = path(i / 40);
          return [x, y + a - 0.052 * sin((i * pi) / 5) ** 2, z];
        }),
        0.028,
        dark,
      );
  }
  for (let z of [-0.936, 0.936]) {
    upright(0.14, z, 2.18, 0.068);
    pole(0.14, 0.034, z, 0.13, 0.24, 0x777352);
  }
  flush(side);
  let arch = group(0.14, 0, 0, pi * 0.5, 1, side);
  awning(2.35, 0.95, 2.056, 0x64834b, 13);
  lantern(-0.85, 2.046, 0.25, 0.745, arch);
  lantern(0.85, 2.046, 0.25, 0.745, arch);
  flush(side);
  mount(20.73, -28.78, 8.88, 2.78, 29.16, 2.89, loess, 0);
  flushStone();
}
function village() {
  // Ground-level washes mark the contact points of small props.
  for (const [x, z, w, d] of [
    [-4.92, -4.21, 1.39, 0.73],
    [-3.64, -5.31, 1.17, 0.77],
    [-9.44, 0.065, 0.62, 0.54],
    [-8.029, -0.76, 0.83, 0.6],
    [-6.84, 4.02, 0.74, 0.61],
    [-7.374, 4.27, 0.64, 0.58],
    [-8.4, 4.59, 1.05, 1.311],
    [-1.21, 6.814, 1.06, 1.34],
    [-0.531, 6.43, 0.92, 0.73],
    [-2.68, 7.831, 1.5, 1.2],
    [4.43, 3.325, 1.319, 0.928],
    [5.99, 4.876, 1.139, 1.043],
    [7.582, 4.063, 0.426, 0.395],
    [-0.51, -4.97, 0.912, 0.658],
    [-0.93, -4.34, 0.731, 0.428],
    [0.416, -3.917, 0.567, 0.403],
    [1.52, 7.41, 0.939, 0.721],
    [1.031, 7.553, 0.616, 0.596],
    [0.07, 3.985, 0.48, 0.39],
    [2.354, -4.206, 0.844, 0.683],
    [4.013, -6.612, 0.854, 1.592],
    [8.28, 3.563, 0.604, 0.873],
  ])
    shadeGround(x, z, w, d, 0.6);
  cottage();
  roundBarn();
  teaHouse();
  kitchen();
  waterWheel();
  bridge();
  riceShelter();
  cart();
  extras();
  residents();
}
function riceShelter() {
  shadeGround(-2.46, 7.74, 2.65, 1.86, 0.64, 0.29);
  let g = group(-2.66, 0, 7.79, 0.61);
  for (let a = 0; a < tau - 0.1; a += pi * 0.25) {
    let x = cos(a),
      z = sin(a);
    if (z < 0.59) upright(x * 0.93, z * 0.93, 1.56, 0.064, 0, wood);
    if (z < 0.4)
      for (let j = 0; j < 5; j++)
        rod(
          [x * 0.93, 0.18 + j * 0.235, z * 0.93],
          [cos(a + 0.785) * 0.93, 0.18 + j * 0.235, sin(a + 0.785) * 0.93],
          0.112,
          shade(honey, rnd(-8, 12)),
        );
  }
  for (let y of [0.137, 1.42]) ring(0, y, 0, 0.94, dark, 0.09, 8);
  for (let j = 0; j < 29; j++) {
    let a = (tau * j) / 29;
    sheet(8, 7, (u, v) => {
      let r = lerp(0.07, 1.331, v),
        b = a + 0.32 * u,
        y =
          2.629 -
          1.155 * v -
          0.206 * sin(pi * v) +
          0.047 * sin(u * pi) -
          0.09 * v * sin(u * pi) +
          0.043 * cos(j * 4) * v;
      pt(r * cos(b), y, r * sin(b), shade(0xe9ac54, 10 * sin(pi * u) + 14 * sin(j * 21) - 16 * v + rnd(-4, 4)));
    });
  }
  for (let j = 0; j < 156; j++) {
    let a = (tau * j) / 156,
      r = rnd(1.25, 1.417);
    rod(
      [1.17 * cos(a), 1.489, 1.17 * sin(a)],
      [r * cos(a), rnd(1.311, 1.455), r * sin(a)],
      0.026,
      shade(honey, rnd(-19, 36)),
      0.01,
    );
  }
  for (let i = 0; i < 12; i++)
    rod([0, 2.56, 0], [rnd(-0.23, 0.23), rnd(2.72, 2.95), rnd(-0.21, 0.21)], 0.026, wood);
  ring(0, 2.655, 0, 0.093, dark, 0.05);
  for (let j = 0; j < 3; j++) {
    let x = -0.476 + j * 0.46;
    rod([x, 1.41, 0.8], [x, 0.96, 0.8], 0.021, wood);
    for (let i = 0; i < 5; i++)
      oval(x + rnd(-0.08, 0.08), 1.26 - i * 0.092, 0.81, 0.077, 0.087, 0.075, pick([vermilion, 0xfba338]));
  }
  bucket(0.53, 0.021, 0.98, 0.772);
  jar(-0.81, 0.02, 0.94, 0.772, 0x624338);
  for (let j = 0; j < 3; j++) {
    let x = 1.68 + (j === 2 ? 0.89 : 0),
      z = j === 1 ? 1.191 : 0.09;
    let s = j === 1 ? 0.82 : 1.16;
    pole(x, 0.045, z, 0.438 * s, 0.123, wood, 0.52 * s, 22);
    ring(x, 0.178, z, 0.536 * s, 0xd78d40, 0.039, 21);
    for (let k = 0; k < 68; k++) {
      let a = k * 2.38,
        r = 0.425 * sqrt(k / 68);
      oval(
        x + cos(a) * r * s,
        0.231 - 0.16 * r,
        z + sin(a) * r * s,
        0.079 * s,
        0.044,
        0.054 * s,
        shade([0xf7bf49, 0xe85626, 0xa2ae3e][j], rnd(-20, 20)),
        5,
        a,
        3,
      );
    }
  }
  fence(-1.4, -1.19, 2.86, -1.19, 7, 0, 0.526);
  flush(g);
}
function cart() {
  shadeGround(2.63, 7.19, 1.86, 1.33, 0.65, 0.47);
  let g = group(2.69, 0, 7.18, -0.52);
  for (let s of [-1, 1]) {
    let x = s * 0.776;
    for (let r of [0.473, 0.561]) ring(x, 0.579, 0, r, dark, 0.045, 17, 1, 'x');
    for (let j = 0; j < 10; j++) {
      let a = (j * tau) / 10;
      rod([x, 0.579, 0], [x, 0.579 + sin(a) * 0.504, 0.504 * cos(a)], 0.027, wood);
    }
    rod([0, 0.579, 0], [x * 1.16, 0.579, 0], 0.088, honey);
    rod([x * 0.789, 0.581, -0.811], [x * 0.766, 0.378, 2.09], 0.055, dark);
    for (let i = 0; i < 2; i++) {
      box(x * 0.848, 0.747 + i * 0.203, 0, 0.093, 0.193, 1.555, shade(honey, -8 * i));
      box(0, 0.747 + i * 0.203, s * 0.752, 1.298, 0.193, 0.077, honey);
      upright(x * 0.865, s * 0.731, 1.027, 0.047);
    }
  }
  box(0, 0.599, 0, 1.33, 0.129, 1.52, wood);
  for (let i = 0; i < 15; i++) {
    let x = ((i % 3) - 1) * 0.391,
      y = floor(i / 9) * 0.363 + 0.875,
      z = ((floor(i / 3) % 3) - 1) * 0.446;
    oval(x, y, z, 0.232, 0.249, 0.212, pick([0xd3cf58, 0xffae22, 0xf89830]), 9);
    for (let k = 0; k < 5; k++) leaf(x, y + 0.218, z, 0.163, 0.058, k * 1.26, 0.076, 0x59803d);
  }
  basket(-1.511, 0, 0.271, 1.1, 0xe77b24);
  basket(-1.358, 0, 1.143, 0.845, 0xc4d151);
  flush(g);
}
function extras() {
  shadeGround(0.65, 2.95, 1.72, 1.07, 0.58);
  let g = group(0.65, 0, 3.06, 0.52);
  for (let x of [-0.74, 0.74]) {
    upright(x, 0, 1.938, 0.057, 0, wood);
    pole(x, 0.014, 0, 0.122, 0.185, dark);
  }
  box(0, 1.251, 0, 1.59, 1.009, 0.095, dark);
  box(0, 1.251, 0.055, 1.39, 0.864, 0.049, cream);
  for (let j = 0; j < 3; j++) {
    let x = -0.51 + 0.496 * j;
    box(x, 1.201, 0.087, 0.386, 0.594, 0.026, shade(0xf6d499, rnd(-9, 10)), rnd(-0.15, 0.15));
    for (let i = 0; i < 3; i++) box(x, 1.151 - 0.068 * i, 0.14, rnd(0.124, 0.32), 0.018, 0.013, wood);
    oval(x, 1.307, 0.13, 0.063, 0.066, 0.014, vermilion);
  }
  awning(2.064, 0.694, 1.798, 0x497c86, 12);
  for (let i = 0; i < 18; i++)
    leaf(0.875, 0, 0.18, rnd(0.25, 0.41), 0.088, rnd(0, tau), rnd(0.12, 0.51), pick(leaves[4]));
  bucket(-0.82, 0, 0.48, 0.55);
  lantern(-0.924, 1.789, 0.271, 0.68, g);
  flush(g);
  // A narrow drying rack stands next to the kitchen.
  g = group(-8.85, 0, -0.96, 0.5);
  shadeGround(-8.85, -0.96, 1.596, 0.723);
  for (let x of [-1.15, 1.15])
    for (let s of [-1, 1]) rod([x, 0, s * 0.39], [x, 1.629, -s * 0.054], 0.047, wood);
  rod([-1.372, 1.43, 0], [1.372, 1.43, 0], 0.051, dark);
  for (let i = 0; i < 9; i++) {
    let x = 0.227 * (i - 4);
    rod([x, 1.43, 0], [x, 0.662, 0], 0.015, wood);
    if (i < 4) {
      for (let j = 0; j < 5; j++)
        oval(
          x + rnd(-0.058, 0.058),
          1.334 - 0.121 * j,
          0.03,
          0.076,
          0.091,
          0.059,
          shade(0xd24722, rnd(-22, 22)),
        );
    } else {
      for (let j = 0; j < 8; j++)
        rod(
          [x, 1.334, 0],
          [x + rnd(-0.11, 0.11), rnd(0.6, 0.8), rnd(-0.108, 0.14)],
          0.012,
          shade(0xf9c958, rnd(-17, 19)),
          0.021,
        );
    }
  }
  bucket(-0.93, 0, 0.58, 0.727);
  basket(0.52, 0.041, 0.5, 1.027);
  flush(g);
  // A low corral follows the slope and keeps the front garden readable.
  shadeGround(-5.42, 5.21, 1.53, 1.06, 0.58);
  g = group(-5.61, 0.04, 5.38, 0.67, 0.94);
  fence(-1.383, -0.84, 1.36, -0.84, 5);
  fence(-1.39, -0.84, -1.39, 1.48, 4);
  for (let i = 0; i < 4; i++) {
    let x = -1.043 + 0.631 * i;
    upright(x, -0.583, 0.31, 0.072);
    upright(x, 0.39, 0.31, 0.072);
  }
  table(0, 0.09, 2.34, 0.94, 0.326, wood);
  jar(-0.31, 0.328, 0.06, 0.684, 0x957353);
  for (let i = 0; i < 3; i++) pole(0.432, 0.336 + i * 0.071, 0.26, 0.151, 0.065, 0xf4ce8b, 0.207);
  basket(0.953, 0.041, 1.096, 0.792, 0xf39338);
  flush(g);
  // Stacks of firewood and tools by the doorstep.
  g = group(-3.67, 0.04, -5.339, 0.711);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 5 - i; j++) {
      let x = j * 0.226 + i * 0.108 - 0.53,
        h = 0.128 + i * 0.188;
      let a = [x, h, 0.47 + rnd(-0.06, 0.076)];
      rod([x, h, -0.37], a, 0.113, wood);
      rod(a, [x, h, a[2] + 0.012], 0.084, 0xf1b065);
    }
  rod([0.72, 0, 0.73], [0.05, 1.28, 0.06], 0.035, wood);
  box(0.061, 1.211, 0.11, 0.44, 0.12, 0.19, teal);
  flush(g);
}
function rabbit(x, z, s, a, outfit, task = 'idle', y = 0, destination = null) {
  const body = group(x, y, z, a, s),
    head = group(0, 0.629, 0.03, 0, 1, body),
    ears = [];
  const white = 0xfffae6;
  // Walkers carry their contact wash with them.
  let contact;
  if (destination) {
    contact = new T.Mesh(
      new T.PlaneGeometry(1.1 * s, 0.71 * s),
      new T.MeshBasicMaterial({
        map: softMap,
        transparent: true,
        opacity: 0.69,
        color: new T.Color().setRGB(0.06, 0.15, 0.13),
        depthWrite: false,
      }),
    );
    contact.rotation.x = -pi / 2;
    scene.add(contact);
  } else if (!y) shadeGround(x, z, 0.62 * s, 0.47 * s, 0.9);
  oval(0, 0.323, 0, 0.291, 0.307, 0.228, white, 12);
  oval(0, 0.253, -0.206, 0.116, 0.127, 0.122, white);
  for (let i of [-1, 1]) {
    oval(0.145 * i, 0.072, 0.088, 0.115, 0.088, 0.141, white);
    oval(0.257 * i, 0.351, 0.137, 0.071, 0.135, 0.084, white);
  }
  oval(0, 0.458, 0.02, 0.302, 0.094, 0.246, outfit, 12);
  oval(-0.175, 0.387, 0.21, 0.097, 0.094, 0.097, outfit);
  leaf(-0.17, 0.398, 0.215, 0.22, 0.066, 2.539, -0.157, outfit);
  flush(body);
  oval(0, 0.049, 0.029, 0.329, 0.268, 0.27, white, 16, 0, 12);
  oval(0, -0.005, 0.164, 0.298, 0.172, 0.168, white, 16, 0, 9);
  for (let i of [-1, 1]) {
    oval(0.189 * i, -0.004, 0.289, 0.048, 0.028, 0.014, 0xf79c87, 9, i * 0.35);
    line(
      [
        [0, 0.014, 0.342],
        [0.019 * i, -0.009, 0.342],
        [0.052 * i, 0.001, 0.339],
      ],
      0.008,
      ink,
    );
  }
  oval(0, 0.025, 0.337, 0.028, 0.018, 0.015, 0x7f433a);
  flush(head);
  const eyes = group(0, 0.068, 0, 0, 1, head);
  for (let i of [-1, 1]) {
    oval(0.126 * i, 0, 0.313, 0.029, 0.043, 0.024, 0x352525, 9);
    oval(0.129 * i - 0.007, 0.016, 0.331, 0.008, 0.009, 0.006, white, 6);
  }
  flush(eyes);
  for (let i of [-1, 1]) {
    let e = group(i * 0.124, 0.222, 0.004, 0, 1, head);
    oval(0, 0.176, 0, 0.074, 0.229, 0.069, white, 10, 0, 8);
    oval(0, 0.201, 0.048, 0.042, 0.156, 0.028, 0xffb399, 9);
    flush(e);
    ears.push(e);
  }
  if (task === 'basket') {
    basket(0, 0.222, 0.286, 0.53, 0xef9f38);
    flush(body);
  }
  if (task === 'hat') {
    pole(0, 0.231, 0.02, 0.461, 0.204, straw, 0.079, 18);
    ring(0, 0.244, 0.02, 0.454, wood, 0.018);
    flush(head);
  }
  const phase = rnd(0, tau);
  motion((t) => {
    const blink = (t + phase) % (3.41 + 0.315 * phase);
    eyes.scale.y = blink < 0.193 ? 1 - 0.914 * sin((pi * blink) / 0.193) : 1;
    const step = sin(t * 1.57 + phase),
      k = task === 'hop' ? clamp((step - 0.38) * 1.62) : 0;
    body.position.y = y + s * (k * 0.18 + 0.004 + 0.004 * step);
    body.rotation.y = a + 0.113 * sin(t * 0.93 + phase);
    if (destination) {
      const [tx, tz] = destination,
        dx = tx - x,
        dz = tz - z;
      const cycle = (t * 0.23 + phase * 0.12) % 2,
        reverse = cycle >= 1,
        leg = cycle % 1;
      // Short, parabolic hops then a pause to look around and turn.
      const hops = Math.round(hypot(dx, dz) / 0.54);
      let f = clamp(leg / 0.64),
        n = f * hops,
        b = n % 1;
      const d = (floor(n) + b * b * (3 - 2 * b)) / hops;
      const r = reverse ? 1 - d : d,
        arc = 4 * b * (1 - b);
      const turn = clamp((leg - 0.68) / 0.27),
        heading = atan2(dx, dz);
      body.position.set(x + r * dx, y + 0.01 + 0.174 * arc, z + r * dz);
      body.rotation.y =
        heading +
        (reverse ? pi : 0) +
        (heading < 0 ? 1 : -1) * pi * turn * turn * (3 - 2 * turn) +
        0.057 * step;
      contact.position.set(body.position.x + 0.04, 0.012, body.position.z + 0.04);
      contact.material.opacity = 0.69 - 0.26 * arc;
      body.scale.y = s * (0.989 + 0.067 * arc);
    }
    body.rotation.z = 0.046 * step;
    head.rotation.x = -0.223 + 0.092 * step + (task === 'nibble' ? 0.32 * max(0, sin(t * 3)) : 0.027 * cos(t));
    head.rotation.y = 0.207 * sin(t * 1.37 + phase);
    ears[0].rotation.z = 0.245 + 0.104 * sin(t * 3.2 + phase);
    ears[1].rotation.z = -0.217 + 0.055 * sin(t * 2.45 + phase);
  });
}
function tabby(x, z, s, angle) {
  let g = group(x, 0.04, z, angle, s),
    face = group(0, 0.74, 0, 0, 1, g);
  let ginger = 0xe78d3b,
    brown = 0x9a4823,
    milk = 0xffe8b6;
  shadeGround(x, z, 0.671 * s, 0.468 * s, 0.87);
  oval(0, 0.366, 0, 0.34, 0.417, 0.294, ginger, 13);
  oval(0, 0.346, 0.183, 0.272, 0.329, 0.173, milk, 11);
  for (let i of [-1, 1]) {
    oval(0.181 * i, 0.094, 0.202, 0.122, 0.081, 0.161, milk);
    oval(0.196 * i, 0.236, 0.199, 0.111, 0.178, 0.108, ginger);
  }
  oval(0, 0.578, 0.026, 0.366, 0.09, 0.323, 0xc94624);
  oval(0, 0.526, 0.371, 0.083, 0.09, 0.078, 0xffbb26);
  flush(g);
  oval(0, 0.157, 0.028, 0.467, 0.38, 0.388, ginger, 16, 0, 11);
  oval(0, 0.074, 0.221, 0.424, 0.231, 0.236, milk, 16, 0, 9);
  for (let i of [-1, 1]) {
    rod([0.259 * i, 0.327, 0.039], [0.399 * i, 0.626, 0.061], 0.183, ginger, 0.026, 8);
    rod([0.306 * i, 0.363, 0.184], [0.386 * i, 0.55, 0.124], 0.083, 0xf29975, 0.016);
    line(
      [
        [i * 0.106, 0.175, 0.421],
        [i * 0.171, 0.149, 0.425],
        [i * 0.247, 0.183, 0.389],
      ],
      0.017,
      ink,
    );
    line(
      [
        [0, 0.09, 0.461],
        [i * 0.04, 0.045, 0.46],
        [i * 0.091, 0.071, 0.456],
      ],
      0.011,
      ink,
    );
    for (let j = 0; j < 2; j++) {
      rod([i * 0.227, 0.098 - 0.046 * j, 0.421], [i * 0.49, 0.116 - 0.096 * j, 0.369], 0.009, dark, 0.003);
      rod([i * 0.413, 0.207 + 0.114 * j, 0.241], [i * 0.309, 0.192 + 0.085 * j, 0.333], 0.034, brown, 0.008);
    }
  }
  for (let i of [-1, 0, 1]) rod([i * 0.14, 0.49, 0.167], [i * 0.107, 0.318, 0.392], 0.04, brown, 0.013);
  oval(0, 0.105, 0.451, 0.042, 0.028, 0.017, brown);
  flush(face);
  const tail = group(0.217, 0.109, -0.14, 0, 0.937, g);
  let a = [0, 0, 0];
  for (let i = 1; i < 11; i++) {
    let b = [0.69 * sin(i * 0.21), 0.52 * (1 - cos(i * 0.18)), 0.04 * sin(i * 0.12)];
    rod(a, b, 0.079, i % 4 > 1 ? brown : ginger, 0.077, 8);
    a = b;
  }
  oval(...a, 0.081, 0.078, 0.081, ginger);
  flush(tail);
  motion((t) => {
    tail.rotation.y = 0.27 + 0.52 * sin(2 * t);
    face.rotation.x = -0.27 + 0.039 * cos(2 * t);
    face.rotation.z = 0.099 * sin(1.43 * t);
  });
}
function duck(x, z, s, angle) {
  let g = group(x, 0.104, z, angle, s);
  oval(0, 0.13, 0, 0.157, 0.151, 0.285, 0xfff3cd, 11);
  oval(0, 0.315, 0.169, 0.137, 0.132, 0.135, cream, 12);
  for (let i of [-1, 1]) {
    oval(0.083 * i, 0.342, 0.262, 0.017, 0.021, 0.015, ink);
    oval(0.128 * i, 0.168, -0.057, 0.057, 0.084, 0.162, 0xfdd699);
  }
  oval(0, 0.294, 0.316, 0.068, 0.031, 0.099, 0xfa9725);
  ring(0, -0.044, 0, 0.31, 0xe0f1d1, 0.013, 19, 1.49);
  flush(g);
  motion((t) => {
    g.position.x = x + 0.43 * cos(t * 0.56);
    g.position.z = z + 0.34 * sin(t * 0.56);
    g.rotation.y = angle - t * 0.56;
    g.rotation.z = 0.065 * sin(t * 3);
  });
}
function residents() {
  rabbit(-4.49, -3.495, 1.047, 0.1, 0x60899b, 'basket');
  rabbit(-0.116, -2.111, 1.039, -0.55, 0xe76629, 'hat');
  rabbit(-6.95, 0.59, 1, 0.766, 0x799440, 'nibble');
  rabbit(2.35, -3.29, 1.055, -0.76, 0xdc4533, 'walk', 0, [1.01, -0.939]);
  rabbit(7.098, -6.486, 0.928, 0.2, 0xf58342, 'idle');
  rabbit(11.25, -3.89, 0.929, -0.58, 0x668c54, 'basket', 0.548);
  rabbit(-6.113, 3.157, 0.987, -0.18, 0xfca635, 'hop');
  rabbit(-8.473, 3.222, 1.019, -0.144, 0x497d74, 'idle', 0.545);
  rabbit(-0.144, 5.409, 1.045, 0.374, 0xb95234, 'nibble');
  rabbit(1.358, 9.277, 1.029, -0.12, 0x6c9776, 'hat');
  rabbit(4.017, 1.591, 0.967, -0.478, 0xbc4031, 'idle');
  rabbit(5.286, 4.35, 1, -1.09, 0xf28441, 'basket');
  rabbit(8.779, 4.168, 1.057, 0.62, 0x478595, 'walk', 0, [10.24, 4.114]);
  rabbit(4.532, 6.592, 0.923, -0.449, 0xf79330, 'idle');
  tabby(-1.47, 1.684, 1.25, -0.266);
  duck(6.02, -5.03, 1.24, 0);
  duck(6.84, -4.61, 1.049, 0);
  for (let k = 0; k < 55; k++) {
    const x = rnd(7.4, 10.43),
      z = rnd(-7.56, -5.43),
      f = rnd(),
      v = rnd(0.109, 0.26);
    oval(0, 0, 0, 0.073, 0.022, 0.039, pick([0xffd1ae, 0xffb19d, 0xffd0b9]), 5, 0, 3);
    const petal = flush();
    motion((t) => {
      let q = (t * v + f) % 1;
      petal.position.set(
        x - 1.8 * q + 0.42 * sin(q * 9 + f * 42),
        4.61 * (1 - q),
        z + 1.78 * q + 0.233 * sin(t * 1.9 + f),
      );
      petal.rotation.set(t * 1.3, q * 9, f * tau + t * 1.611);
      petal.scale.setScalar(clamp(sin(q * pi) * 3));
    });
  }
  for (let i = 0; i < 75; i++) {
    const x = rnd(-11.9, 11.7),
      z = rnd(-6, 10),
      a = rnd(0, 7);
    let s = puff(x, 1, z, 0.246, 0.246, 0xffde63, 0);
    s.material.blending = T.AdditiveBlending;
    motion((t, k) => {
      s.position.set(
        x + 0.44 * sin(t * 0.61 + a),
        0.736 + 0.37 * cos(t * 0.823 + a * 2),
        z + 0.424 * cos(t * 0.742 + a),
      );
      s.material.opacity = k * (0.493 + 0.48 * sin(t * 2 + a * 5));
      s.visible = k > 0;
    });
  }
}
