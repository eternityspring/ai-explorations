// The tabletop and its cliff share the same rim. X goes right and Z towards the viewer.
const curve2 = (data) => new T.CatmullRomCurve3(data.map(([x, z]) => new V(x, 0, z)));
const rim = curve2([
  [-13, -6],
  [-11.5, -10],
  [-6.3, -12.4],
  [-2.7, -12],
  [1, -14],
  [8, -13.8],
  [13, -11],
  [15.6, -8.3],
  [14.7, -5.5],
  [15.15, -3],
  [14.95, 0.7],
  [13.3, 2.7],
  [13.85, 4.7],
  [12.4, 6.7],
  [9.6, 7.7],
  [9, 10.1],
  [6.8, 12.3],
  [3.1, 13.6],
  [-1.8, 13.25],
  [-6.4, 12],
  [-8.65, 10.3],
  [-10, 7.2],
  [-12.3, 6],
  [-13.9, 2.8],
  [-13.5, -0.35],
  [-14, -3],
]);
rim.closed = true;
function rimPoint(t) {
  let p = rim.getPoint((t + 1) % 1),
    q = 0.12 * sin(71 * tau * t) + 0.15 * sin(24 * tau * t) + 0.08 * sin(130 * tau * t);
  return [p.x + (q * p.x) / 14, p.z + (q * p.z) / 14];
}
// Mineral veins follow each surface in cylindrical coordinates. Drawing the
// contours in the fragment shader keeps them legible at both camera scales.
const minerals = new T.ShaderMaterial({
  side: T.DoubleSide,
  vertexColors: true,
  vertexShader: `
 attribute vec2 strata;
 varying vec2 layer;varying vec3 pigment;
 void main(){
  layer=strata; pigment=color;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
  fragmentShader: `
 varying vec2 layer;varying vec3 pigment;
 float stripe(float q, float width){
  float aa = clamp(fwidth(q)*.67,.001,.12);
  return 1.-smoothstep(width-aa*.45,width+aa,abs(fract(q+.5)-.5));
 }
 void main(){

  float a=layer.x,h=layer.y;
  float f=sin(a*4.+h*2.)+.55*sin(a*7.-h*3.5)+.13*sin(a*17.+h*5.);
  float ripple=.012*(sin(39.*a+h*8.)+sin(24.*a-h*14.)+.42*sin(85.*a+h*69.));
  float v=h+(.084*f+.046*sin(6.*a+h*3.)+ripple*.32)*sin(h*3.14);
  float q=v*6.8+sin(v*14.+a)*.31;
  float strength=.55+.35*sin(a*3.-h*9.)+.1*sin(a*14.+h*31.);
  float cut=stripe(q,.023)*strength;
  float rim=stripe(q-.079,.047)*strength;
  float fleck=smoothstep(.54,.88,sin(a*9.-h*11.+3.*sin(a*2.)));
  float marks=stripe(q*2.004-.096,.035)*fleck;
  float stroke=smoothstep(.14,.49,v)*(1.-smoothstep(.9,1.08,v));
  vec3 c=pigment+stroke*(.036*sin(6.28318*q-.94)+.069*rim-.17*cut-.059*marks);
  c+=.014*sin(6.28318*q*3.+a*2.)+.012*sin(38.*a+14.*v);
  gl_FragColor=vec4(c,1.);
 }`,
});
let bandsUV = [];
function flushStone() {
  const obj = flush();
  obj.material = minerals;
  obj.geometry.setAttribute('strata', new T.Float32BufferAttribute(bandsUV, 2));
  bandsUV = [];
}
const crags = [
  0x376d65, 0x488270, 0x68a27c, 0x719579, 0x50857b, 0x987e61, 0xc58a65, 0xd49471, 0xb76c59, 0xa8695c, 0xd7a581,
  0xcf9974, 0xb67560, 0xc18d73, 0x9f675a, 0x96675b, 0xbb8d78, 0xc9a78d, 0xbc9483,
];
function cliff() {
  const n = 880;
  sheet(n, 64, (t, h) => {
    const [x, z] = rimPoint(t),
      a = tau * t,
      fold = sin(a * 13 + sin(a * 19)) * 0.51 + sin(a * 41) * 0.32 + 0.18 * sin(a * 67) + 0.13 * sin(a * 108);
    const wave = sin(a * 17 + h * 4 + fold * 2) * 0.3 + sin(a * 28 + h * 7) * 0.23 + sin(a * 69) * 0.1;
    let y = -h * (17 + 11 * max(0, h - 0.54) * 2.174),
      weight = 1 - Math.exp(-h * 20),
      r = 1 + weight * (fold * 0.031 + 0.009 * sin(a * 108 + h * 6) - 0.034 * sin(h * 5) - h * 0.075);
    let band = clamp(
      (h * 1.26 - weight * (0.27 * fold + 0.28 * wave) + h * 0.05 * sin(a * 11)) * 17,
      0,
      17.999,
    );
    let paint = mix(crags[floor(band)], crags[floor(band) + 1], band % 1);
    let c = shade(
      paint,
      weight * (17 * sin(a * 33 + h * 2.3) + 14 * fold + 13 * wave + 6 * sin(a * 91)) + rnd(-4, 4),
    );
    let flap = sin(a * 36 + h * 5 + wave * 3) + 0.42 * sin(a * 49 + h * 13);
    const bend = 0.103 * flap * weight + 0.055 * sin(h * 23 + a * 18) * weight;
    bandsUV.push(a * 11, clamp(0.958 - h * 1.69 + 0.124 * fold + 0.071 * wave + 0.081 * flap));
    pt(x * r + bend, y, z * r + 0.783 * bend, mix(c, 0xf9ebcb, clamp((h - 0.34) * 1.83)));
  });
  flushStone();
}
function mount(x, y, z, w, h, d, cols, seed = 0) {
  // Curve the skirt into the cliff wherever rocks overhang the tabletop.
  if (h < 10) {
    let dist = hypot(x, z),
      drop = min(1, max(0, (dist - 8) * 0.38)) * clamp(0.24 + 0.18 * h + 0.11 * sin(x * 4 + z));
    if (drop > 0)
      sheet(44, 12, (t, u) => {
        const a = t * tau,
          f = 0.052 * sin(a * 3 + seed) + 0.065 * sin(a * 5) + 0.028 * cos(a * 9 + seed);
        const r =
          (1 + f + 0.074 * sin(seed) + 0.027 * cos(a * 11 + seed) + 0.02 * cos(13 * a)) * (1 - u * u * 0.32);
        const inset = 1 - 0.32 * u * u;
        bandsUV.push(a + seed, 0.92 - u * 0.863 + 0.091 * sin(4 * a + u * 3));
        pt(
          (x + w * r * cos(a)) * inset,
          y - u * 5.82 * drop,
          (z + d * r * sin(a)) * inset,
          shade(
            mix(cols[0], 0xce9366, clamp((u - 0.11 + sin(6 * a + u * 2) * 0.09) * 2.4)),
            f * 78 - 14 * cos(a) + 15 * sin(5 * a + u * 5),
          ),
        );
      });
  }
  let bands = cols.length - 1;
  sheet(44, 28, (t, u) => {
    const a = t * tau,
      f = 0.052 * sin(a * 3 + seed + u * 4) + 0.065 * sin(a * 5 + u * 1.4) + 0.028 * cos(a * 9 - u * 2 + seed);
    const v = sin(u * 1.58),
      r =
        pow(max(0.0001, cos(1.57079 * u)), 0.71) *
        (1 + f + 0.074 * sin(v * 8 + seed) + 0.027 * cos(a * 11 + seed + v * 9) + 0.02 * cos(13 * a + v * 4));
    let s = clamp(v + f * 1.3 * sin(u * pi) + 0.068 * sin(3 * a + u * 8) * sin(u * pi), 0, 0.9999) * bands;
    let k = mix(cols[floor(s)], cols[floor(s) + 1], s % 1);
    bandsUV.push(a + seed, v);
    pt(
      x + w * (r * cos(a) + 0.19 * v * sin(seed) + 0.043 * sin(u * 8)),
      y + h * (v + sin(u * pi) * (0.039 * sin(a * 5 + seed) + 0.034 * sin(a * 4 + u * 8))),
      z + d * (r * sin(a) + 0.12 * v * cos(seed)),
      shade(k, -13 * cos(a) + f * 96 + 4 * sin(a * 12 + u * 12) + rnd(-3, 3)),
    );
  });
}
const azurite = [0x355e5a, 0x618f7b, 0xb3996a, 0x678c76, 0x469a99, 0x36778a, 0x286493, 0x538ebc];
const jade = [0x496857, 0x437761, 0x7b9a74, 0x508277, 0x669d8b, 0x3f876f, 0x659f7d, 0x88b785];
const loess = [
  0x506f5e, 0xa56653, 0xd18961, 0xe4ac7c, 0xdb9268, 0xb96658, 0xd59a71, 0x509076, 0x408e7c, 0x72ae82,
];
function rock(x, z, w, h = w * 0.78, col = azurite, y = -0.13) {
  mount(x, y, z, w, h, w * rnd(0.6, 0.92), col, rnd(0, tau));
}
function mountains() {
  let mountainSeed = seed;
  // Source rocks and a pocket of reeds close off the head of the stream.
  rock(5.96, -13.39, 2.33, 3.44, jade, -0.39);
  rock(5.1, -12.67, 1.43, 1.97, azurite);
  rock(6.87, -12.73, 1.33, 1.58, jade);
  seed = mountainSeed;
  for (let [x, z, w, h] of [
    [-12, -7.6, 1.95, 3.4],
    [-9.3, -10, 2.3, 2.7],
    [-5, -10.6, 2.6, 2.5],
    [-1.8, -11, 2.1, 3],
    [1, -11.6, 1.7, 2.4],
    [4, -12, 1.75, 2.8],
    [11.8, -9.1, 1.9, 2.45],
    [13.7, -7.8, 2.1, 2.2],
    [12.55, 1.15, 1.4, 1.7],
    [11.3, 2, 1.4, 1.12],
    [-12.8, 0.5, 1.12, 1.55],
    [-9, 7.55, 0.85, 1.35],
    [0.1, 12.9, 0.98, 1.1],
    [8.6, 9.45, 0.94, 0.9],
  ]) {
    rock(x, z, w, h);
    rock(x - w * 0.78, z + 0.27, w * 0.66, h * 0.6, jade);
    rock(x + w * 0.74, z + 0.47, w * 0.53, h * 0.64);
  }
  for (let [x, z, w, h] of [
    [-0.3, -13.37, 3.2, 5.67],
    [2.4, -14, 2.35, 5],
    [8.8, -13.2, 2.4, 4.6],
    [12, -12.3, 2.72, 6.1],
    [14.1, -11.3, 1.9, 4.5],
  ])
    mount(x, -2, z, w, h + 2, w * 0.85, loess, rnd(0, 6));
  for (let i = 0; i < 120; i++) {
    let t = rnd(),
      [x, z] = rimPoint(t);
    if ((x > 10 && z < 0.3 && z > -6) || (x > 9 && z > 3 && z < 6.4)) continue;
    let r = rnd(0.25, 1.22);
    rock(x * 0.976, z * 0.976, r * 1.32, r * rnd(0.76, 1.15), pick([jade, jade, jade, azurite]), -0.53);
  }
  flushStone();
}
// Ground is painted in world units. Soft-edged paths, moss and ambient shading share one atlas.
const grd = canvas(2048),
  res = 2048 / 36;
grd.translate(1024, 1024);
grd.scale(res, res);
function wash(x, z, w, d, c, a = 0.65, angle = 0, ctx = grd) {
  ctx.save();
  ctx.translate(x, z);
  ctx.rotate(angle);
  ctx.scale(w, d);
  let g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, css(c, a));
  g.addColorStop(0.58, css(c, a * 0.63));
  g.addColorStop(1, css(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}
function shadeGround(x, z, w, d = w * 0.7, opacity = 0.73, angle = 0) {
  wash(x + 0.08, z + 0.08, w, d, 0x173e40, opacity, angle);
}
function brushPath(path, r, c, opacity, ctx = grd) {
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.strokeStyle = css(c, opacity);
  ctx.lineWidth = r;
  ctx.beginPath();
  path.getPoints(100).forEach(({ x, z }) => ctx.lineTo(x, z));
  ctx.stroke();
}
const river = curve2([
  [5.8, -13.35],
  [5.1, -11],
  [5.8, -8.4],
  [5.6, -6.42],
  [6.6, -4.6],
  [8.8, -3.7],
  [10.6, -4],
  [13.1, -3.45],
  [15.29, -2.56],
]);
function bank(u) {
  let p = river.getPoint(u),
    q = river.getTangent(u);
  let r = 0.81 + 1.09 * Math.exp(-pow((u - 0.64) * 5.7, 2)) + 0.09 * cos(u * 42) + 0.14 * sin(u * 15);
  if (u > 0.84) {
    q.x = lerp(q.x, 1, (u - 0.84) / 0.16);
    q.z *= 1 - (u - 0.84) / 0.16;
  }
  return (v) => [p.x + q.z * r * v, p.z - q.x * r * v];
}
const trails = [
  [
    [-6, -5],
    [-3.7, -4.6],
    [0.25, -2.2],
    [2.4, -0.3],
    [4.2, 1.5],
    [7.85, 4.5],
    [12.8, 4.9],
  ],
  [
    [-10, -1.6],
    [-6.25, 0.92],
    [-4.25, 2.45],
    [-1.4, 4.52],
    [1.82, 6.93],
    [5.88, 10.4],
  ],
  [
    [-7.5, 7],
    [-4.3, 4.9],
    [-0.6, 2.56],
    [3, 0.06],
    [5.75, -1.26],
    [8.5, -1.85],
  ],
  [
    [2.6, 7.3],
    [4.35, 5.8],
    [7.6, 4.32],
  ],
  [
    [1.1, -1.3],
    [0.1, -3.8],
    [2.75, -6.05],
  ],
  [
    [-8.9, -0.2],
    [-7, -2.4],
    [-6.3, -4.2],
  ],
].map(curve2);
function meadow() {
  grd.fillStyle = '#528464';
  grd.fillRect(-18, -18, 36, 36);
  wash(-1, 1, 15.7, 13.5, 0x91ae63, 1);
  for (let i = 0; i < 1900; i++) {
    let w = rnd(0.5, 2.5);
    wash(
      rnd(-16, 16),
      rnd(-15, 15),
      w,
      w * rnd(0.38, 1),
      pick([0x2f7768, 0xb6bb64, 0x3c8c77, 0x6eaa67, 0x2d725f]),
      rnd(0.07, 0.24),
      rnd(0, 3),
    );
  }
  for (let path of trails) {
    for (let r = 2.23; r > 0.53; r -= 0.22) brushPath(path, r, 0xf1bb76, 0.157);
    for (let i = 0; i < 320; i++) {
      let { x, z } = path.getPoint(rnd());
      wash(
        x + rnd(-0.64, 0.64),
        z + rnd(-0.56, 0.56),
        rnd(0.11, 0.56),
        rnd(0.08, 0.43),
        pick([0xf3da91, 0xac994d, 0xd99757, 0xf2cf86]),
        rnd(0.07, 0.23),
      );
    }
  }
  for (let [x, z, r, s] of [
    [-7, -6.5, 6, 4.7],
    [7, 2.3, 4.3, 3.8],
    [-8.4, 3.6, 3.8, 3],
    [1.05, -5.1, 3.7, 3.7],
    [-2.6, 7.6, 4.6, 3.6],
    [3.7, 8.9, 3.7, 2.66],
  ])
    wash(x, z, r, s, 0xc9a457, 0.66);
  for (let i = 0; i < 85000; i++) {
    let x = rnd(-16, 16),
      z = rnd(-14, 14);
    grd.fillStyle = pick(['#edcc6d20', '#ebd69921', '#21585725', '#376b571b']);
    grd.fillRect(x, z, rnd(0.018, 0.12), rnd(0.01, 0.053));
  }
  for (let i = 0; i < 220; i++)
    for (let v of [-1, 1]) {
      let [x, z] = bank(i / 220)(v);
      shadeGround(x, z, 0.52, 0.44, 0.17);
    }
}
function ground() {
  let map = tex(grd),
    p = [],
    uv = [],
    ids = [];
  for (let i = 0; i < 880; i++) {
    let [x, z] = rimPoint(i / 880);
    p.push(x, 0, z);
    uv.push(0.5 + x / 36, 0.5 - z / 36);
    ids.push(new T.Vector2(x, z));
  }
  let geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(T.ShapeUtils.triangulateShape(ids, []).flat());
  scene.add(new T.Mesh(geo, new T.MeshBasicMaterial({ map, side: T.DoubleSide })));
}
// Fall follows a ballistic arc away from the edge before entering the mist.
function water() {
  sheet(160, 26, (u, v) => {
    let t = v * 2 - 1,
      [x, z] = bank(u)(t);
    let color = mix(0x60a6ba, 0x9dcdc5, pow(abs(t), 2));
    if (abs(t) > 0.98) color = 0xe0e6ba;
    const ripple = sin(66 * u + 3 * v + 0.8 * sin(5 * v)) + sin(45 * v + u * 43 + 2 * sin(11 * u));
    color = shade(color, ripple * 3.4);
    const reflection = Math.exp(-((x - 8.58) ** 2 * 0.58 + (z + 5) ** 2 * 1.49));
    color = mix(color, 0x698d83, 0.39 * reflection);
    pt(x, 0.044 + sin(u * 55 + t) * 0.004, z, shade(color, 5 * sin(u * 32 + v * 9) + rnd(-3, 3)));
  });
  for (let i = 0; i < 105; i++) {
    let u = rnd(0.1, 0.977),
      v = rnd(-0.91, 0.91);
    let [x, z] = bank(u)(v);
    oval(
      x,
      0.052,
      z,
      rnd(0.035, 0.28),
      0.005,
      rnd(0.008, 0.036),
      pick([0xa3d7d0, 0x65b2b9, 0x80c5cb, 0xc3e6d6]),
      6,
      0,
      2,
    );
  }
  const lip = bank(1);
  const fall = (u, t) => {
    let [x, z] = lip(1 - 2 * u);
    const f = 1 - Math.exp(-t * 3.1);
    return [
      x + (0.5 - u) * f * 1.84 + 1.41 * f + 0.38 * t + 0.08 * f * sin(32 * u),
      0.044 + sin(55 + 1 - 2 * u) * 0.004 - 14 * t * t,
      z + (u * 2 - 1) * 0.36 * t + t * 0.14 * sin(9 * u),
    ];
  };
  sheet(68, 54, (u, v) => {
    const t = v * 1.48;
    let c = mix(0x7ebec9, 0xeaf5eb, clamp(t + 0.18 + 0.15 * sin(23 * u) + 0.1 * cos(75 * u)));
    let [fx, fy, fz] = fall(u, t);
    pt(fx, fy, fz, shade(c, 7 * sin(140 * u) + rnd(-2, 2)));
  });
  for (let i = 0; i < 19; i++) {
    let u = rnd(0.01, 0.99),
      a = [];
    for (let t = 0; t < 1.48; t += 0.034) {
      let p = fall(u, t);
      p[0] += 0.028;
      p[2] += 0.029;
      a.push(p);
    }
    line(a, rnd(0.009, 0.035), 0xcce8e3, 0.012);
  }
  flush();
  for (let i = 0; i < 26; i++) {
    let s = puff(0, 0, 0, 0.15, 0.5, 0xf3faf1, 0.82),
      f = rnd(0.15, 0.94),
      start = rnd();
    motion((t) => {
      let a = (start + t * 0.54) % 1;
      s.position.set(...fall(f, a));
      s.position.z += 0.081;
      s.scale.y = 0.38 + 2 * a;
      s.material.opacity = 0.84 * sin(pi * a);
    });
  }
  for (let i = 0; i < 18; i++) {
    let u = rnd(0.19, 0.9),
      [x, z] = bank(u)(rnd(-0.67, 0.67));
    flush();
    let g = group(x, 0.071, z);
    ring(0, 0, 0, rnd(0.1, 0.38), 0xe4f7d9, 0.011, 19, 0.56);
    flush(g);
    motion((t) => {
      let a = (t * 0.32 + i * 0.13) % 1;
      g.scale.set(a + 0.3, 0.94 - abs(0.5 - a) * 1.7, a + 0.28);
      g.position.x = x + a * 0.18;
    });
  }
  for (let i = 0; i < 16; i++) {
    let [x, z] = bank(rnd(0.46, 0.795))(pick([-1, 1]) * rnd(0.36, 0.86)),
      r = rnd(0.14, 0.32);
    oval(x, 0.085, z, r, 0.042, r * 0.83, pick([0x518977, 0x75ad78, 0x77a765]), 10);
    if (i % 3 === 0) {
      pole(x, 0.08, z, 0.017, 0.21, teal);
      for (let j = 0; j < 7; j++)
        leaf(x, 0.25, z, 0.16, 0.06, j * 0.9, 0.11, pick([0xffacc0, 0xffded8, 0xffe2c4]));
      oval(x, 0.33, z, 0.076, 0.067, 0.074, 0xffcf55);
    }
  }
  flush();
}
