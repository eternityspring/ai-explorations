// Foliage clumps have transparent inked margins. Each sits on the tip of a 3D branch.
const leaves = [
  [0x204f45, 0x396644, 0x568337, 0x88a83b, 0xb7c74a, 0xf3dc64],
  [0x9a4030, 0xbf5e25, 0xe38928, 0xfbb334, 0xffcf4d, 0xffdf80],
  [0x854030, 0xb14421, 0xd85823, 0xed7435, 0xf48b38, 0xffb249],
  [0x963a41, 0xc56262, 0xeb8b82, 0xffaea0, 0xffc69c, 0xffe2bb],
  [0x184d46, 0x2e685b, 0x45855c, 0x679d5c, 0x98b757, 0xd5cc6d],
  [0x34634d, 0x539056, 0x7dac53, 0xadbf54, 0xe3bd40, 0xf8e86c],
];
function spray(kind) {
  let cx = canvas(256),
    pal = leaves[kind];
  function daub(x, y, r, a, cl, stroke) {
    cx.beginPath();
    cx.ellipse(x, y, r, r * rnd(0.43, 0.95), a, 0, tau);
    cx.fillStyle = css(cl, 0.95);
    cx.fill();
    if (stroke) {
      cx.strokeStyle = css(mix(pal[0], ink, 0.58), 0.83);
      cx.lineWidth = rnd(1.4, 2.35);
      cx.stroke();
    }
  }
  for (let layer = 0; layer < 3; layer++) {
    for (let j = 0; j < (layer === 0 ? 40 : layer === 1 ? 240 : 85); j++) {
      let a = rnd(0, tau),
        r = sqrt(rnd()) * (layer === 0 ? 0.78 : 1),
        x = cos(a) * r,
        y = sin(a) * r;
      let tone = clamp(0.53 - y * 0.25 - x * 0.1 + rnd(-0.22, 0.22) + 0.14 * (layer - 1), 0, 0.999);
      let k = tone * 5;
      let c = shade(mix(pal[floor(k)], pal[floor(k) + 1], k % 1), rnd(-9, 9));
      daub(
        128 + x * 103,
        129 + y * 94,
        layer === 0 ? rnd(21, 36) : layer === 1 ? rnd(7, 18) : rnd(3, 8),
        a + rnd(-0.8, 0.8),
        c,
        layer === 1 && (r > 0.85 || rnd() < 0.23),
      );
    }
  }
  return tex(cx);
}
const sprays = leaves.map((_, i) => Array.from({ length: 4 }, () => spray(i)));
// Batch billboards sharing the same leaf painting. World-space centers remain
// attached to their branch tips, with a small wind displacement at the edges.
const foliageBatches = new Map(),
  breeze = { value: 0 };
function tuft(x, y, z, r, k, h = 1) {
  const map = pick(sprays[k]);
  if (!foliageBatches.has(map)) foliageBatches.set(map, []);
  foliageBatches.get(map).push([x, y, z, r * 2.32, r * 1.52 * h]);
}
function finishFoliage() {
  for (const [map, parts] of foliageBatches) {
    let pos = [],
      offset = [],
      uv = [],
      idx = [];
    for (let [x, y, z, w, h] of parts) {
      let i = pos.length / 3;
      for (let [u, v] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        pos.push(x, y, z);
        offset.push((u - 0.5) * w, (v - 0.5) * h);
        uv.push(u, v);
      }
      idx.push(i, i + 1, i + 3, i + 1, i + 2, i + 3);
    }
    const shape = new T.BufferGeometry();
    shape.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    shape.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    shape.setAttribute('offset', new T.Float32BufferAttribute(offset, 2));
    shape.setIndex(idx);
    const foliage = new T.Mesh(
      shape,
      new T.ShaderMaterial({
        uniforms: { map: { value: map }, time: breeze },
        vertexShader: `
    attribute vec2 offset;
    varying vec2 vUv;
    uniform float time;
    void main(){
     vUv=uv;
     vec4 center=modelViewMatrix*vec4(position,1.);
     float t=time*1.94-position.x*.55+position.z*.42;
     float breeze=.58*sin(t)+.26*sin(t*1.74+position.y*1.6)+.16*sin(t*3.19);
     center.xy+=offset+vec2(.034,.011)*breeze*(.18*position.y+uv.y*.67);
     gl_Position=projectionMatrix*center;
    }`,
        fragmentShader: `
    uniform sampler2D map;
    varying vec2 vUv;
    void main(){
     vec4 c=texture2D(map,vUv);
     if(c.a<.38) discard;
     gl_FragColor=c;
    }`,
      }),
    );
    foliage.frustumCulled = false;
    scene.add(foliage);
  }
  foliageBatches.clear();
  motion((t) => (breeze.value = t));
}
function tree(x, z, size, kind = 0, angle = 0) {
  shadeGround(x, z, 1.84 * size, 1.37 * size, 0.64);
  shadeGround(x, z, 0.65 * size, 0.43 * size, 0.83);
  let coords = (u, v, w) => [
    x + size * (u * cos(angle) - w * sin(angle)),
    size * v,
    z + size * (u * sin(angle) + w * cos(angle)),
  ];
  let root = coords(0.08, 1.55, 0),
    base = coords(0, 0, 0);
  let bark = kind === 3 ? 0x693f3a : 0x6d412c;
  line([base, coords(0.18, 0.5, 0.05), coords(-0.07, 1.08, 0.04), root], 0.213 * size, bark, 0.129 * size, 9);
  for (let a = 0; a < tau; a += 1.05) {
    let r = rnd(0.39, 0.72);
    line(
      [coords(0.09, 0.4, 0), coords(0.22 * cos(a), 0.12, 0.22 * sin(a)), coords(r * cos(a), 0, r * sin(a))],
      0.11 * size,
      bark,
      0.018 * size,
    );
  }
  for (let [u, v, w, r] of [
    [-1.42, 2.1, 0.21, 0.8],
    [1.47, 2.27, 0.36, 0.76],
    [-0.19, 3.68, -0.23, 1],
    [0.86, 3.24, -0.3, 0.82],
    [-0.98, 3.01, -0.37, 0.9],
    [0.33, 2.75, 0.59, 0.67],
    [-0.71, 2.47, 0.33, 0.68],
  ]) {
    let joint = coords(u * 0.44, v * 0.58 + 0.35, w * 0.8),
      bend = coords(u * 0.72, v - 0.43, w),
      tip = coords(u, v, w);
    line([root, joint, bend, tip], size * 0.095, bark, size * 0.03, 7);
    for (let flip of [-1, 1]) {
      let end = coords(u + flip * r * 0.47, v + rnd(-0.18, 0.3), w + rnd(-0.33, 0.3));
      line(
        [bend, [(end[0] + bend[0]) * 0.5, end[1] - 0.21 * size, end[2]], end],
        0.043 * size,
        bark,
        0.011 * size,
      );
      tuft(...end, size * r * rnd(0.55, 0.87), kind);
    }
    tuft(...tip, size * r * 0.84, kind, 0.91);
  }
  for (let i = 0; i < 60; i++) {
    let a = rnd(0, tau),
      d = rnd(0.42, 1.82);
    wash(
      x + d * size * cos(a),
      z + d * size * sin(a),
      rnd(0.033, 0.112) * size,
      rnd(0.027, 0.084) * size,
      pick(leaves[kind].slice(3)),
      rnd(0.74, 1),
      a,
    );
  }
}
function trees() {
  for (const t of [
    [-10.42, -7.9, 1.191, 2],
    [-7.8, -9.1, 1.25, 1],
    [-3.54, -8.4, 1.18, 1],
    [-2.16, -9.6, 0.69, 2],
    [-11.7, -2.05, 0.83, 4],
    [-11.3, 3.4, 0.99, 5],
    [8.92, -6.65, 1.28, 3],
    [10.31, -7.37, 0.85, 3],
    [9.44, 1.12, 0.88, 1],
    [11.39, 6.663, 0.585, 0],
    [-6.3, 9.63, 0.7, 0],
    [6.83, 11.183, 0.805, 1],
    [-0.5, -8.6, 0.69, 4],
    [2.82, -10, 0.84, 0],
  ]) {
    tree(...t, rnd(-0.35, 0.35));
  }
  flush();
}
function bamboo(x, z, s) {
  shadeGround(x, z, 1.32 * s);
  for (let j = 0; j < 8; j++) {
    let a = x + rnd(-0.68, 0.68) * s,
      b = z + rnd(-0.7, 0.7) * s,
      h = rnd(2.1, 4.85) * s,
      dx = rnd(-0.18, 0.18);
    rod([a, 0, b], [a + dx * h, h, b], 0.065 * s, 0x537744, 0.029 * s);
    for (let y = 0.31 * s; y < h; y += 0.5 * s) {
      pole(a + dx * y, y, b, 0.068 * s, 0.053 * s, 0x335841);
      if (y < h * 0.42) continue;
      let side = pick([1, -1]) * s,
        p = [a + dx * y, y, b],
        q = [p[0] + side * 0.59, y + 0.32 * s, b + 0.26 * s];
      rod(p, q, 0.028 * s, 0x3d5c39, 0.01);
      for (let i = 0; i < 8; i++)
        leaf(
          q[0] + rnd(-0.19, 0.18),
          q[1] + rnd(-0.16, 0.09),
          q[2] + rnd(-0.19, 0.1),
          rnd(0.17, 0.59) * s,
          0.062 * s,
          rnd(0, tau),
          rnd(-0.43, 0.15) * s,
          pick(leaves[4].slice(1, 5)),
        );
    }
  }
}
function bushes(x, z, s, k = 4, flower = false) {
  shadeGround(x, z, s * 1.3, 0.71 * s, 0.56);
  for (let i = 0; i < 4; i++) {
    let a = rnd(0, tau),
      r = rnd(0.08, 0.59) * s;
    tuft(x + cos(a) * r, s * rnd(0.17, 0.43), z + sin(a) * r, s * rnd(0.36, 0.68), k, 1.16);
  }
  if (flower)
    for (let i = 0; i < 13; i++) {
      let a = rnd(0, tau),
        r = rnd(0.09, 0.74) * s;
      oval(
        x + cos(a) * r,
        rnd(0.43, 0.84) * s,
        z + sin(a) * r,
        0.067 * s,
        0.071 * s,
        0.068 * s,
        pick([0xffda5b, 0xffbb57, 0xffe092, 0xff9a5e]),
        5,
        0,
        3,
      );
    }
}
function floret(x, z, s, c) {
  const h = rnd(0.18, 0.49) * s;
  pole(x, 0, z, 0.015, h, 0x466835);
  for (let i = 0; i < 5; i++) leaf(x, h, z, 0.086 * s, 0.046 * s, (i * tau) / 5, 0.039 * s, c);
  oval(x, h + 0.046 * s, z, 0.036 * s, 0.03 * s, 0.034 * s, 0xf4a337, 5, 0, 3);
}
function borders() {
  for (let a of [
    [-11.35, -4.88, 1.1],
    [-2.35, -7.68, 0.72],
    [2.05, -9.27, 0.72],
    [12.38, 2.6, 0.79],
    [-7.9, 8.47, 0.69],
  ])
    bamboo(...a);
  for (let i = 0; i < 118; i++) {
    let [x, z] = rimPoint(rnd());
    if ((x > 12 && z < 0.7 && z > -5.3) || (x > 11 && z > 3 && z < 6) || (z < -8 && x > 3.8 && x < 7.3))
      continue;
    bushes(x * 0.943, z * 0.938, rnd(0.41, 1.07), pick([0, 4, 4, 4, 5]), rnd() < 0.4);
  }
  for (let [x, z, s] of [
    [-10, -2.7, 1],
    [-11, 0.9, 0.9],
    [-10.7, 5.7, 0.84],
    [-7.25, 6.1, 0.8],
    [-3.95, 8.6, 1],
    [4.87, 10.24, 1],
    [8.25, 7.8, 1.18],
    [9.3, 7.3, 0.8],
    [11.27, 2.8, 0.7],
    [9.36, -0.42, 1],
    [5.7, -2.63, 0.68],
    [3.65, -3.2, 0.71],
    [4.29, -7.8, 0.91],
    [-0.75, -7.11, 0.82],
    [-3.24, -5.58, 0.64],
    [-1.492, -4.005, 0.43],
    [-6.6, 1.6, 0.49],
    [0.72, 3.02, 0.55],
    [2.68, 3.42, 0.49],
    [0.7, 8.3, 0.68],
  ]) {
    bushes(x, z, s, 4, true);
    for (let i = 0; i < 26; i++)
      floret(
        x + rnd(-1, 1) * s,
        z + rnd(-0.44, 0.9) * s,
        rnd(0.63, 1.28),
        pick([0xffba3f, 0xffcb52, 0xffe29a, 0xff9975]),
      );
  }
  for (let i = 0; i < 510; i++) {
    let [x, z] = rimPoint(rnd()),
      k = rnd(0.76, 0.98);
    x *= k;
    z *= k;
    if ((x > 3.5 && z < -1.35) || (x > 11 && z < 5.6 && z > 3.3)) continue;
    let c = pick([0x43774b, 0x69914b, 0xabc457, 0x386a42]);
    for (let j = 0; j < 6; j++)
      leaf(x, 0, z, rnd(0.068, 0.34), 0.037, rnd(0, tau), rnd(0.107, 0.44), shade(c, rnd(-17, 17)));
  }
  flush();
}
function stones() {
  for (let i = 0; i < 30; i++) {
    const u = 0.15 + i * 0.024,
      { x, z } = trails[2].getPoint(u),
      dir = trails[2].getTangent(u);
    const angle = atan2(-dir.z, dir.x);
    for (let j of [-1, 1]) {
      let a = x + j * 0.28 * dir.z + rnd(-0.045, 0.045),
        b = z - j * 0.28 * dir.x + rnd(-0.045, 0.045);
      shadeGround(a, b, 0.58, 0.39, 0.54, -angle);
      oval(
        a,
        0.028,
        b,
        rnd(0.235, 0.372),
        0.086,
        rnd(0.164, 0.276),
        shade(0xb9ac85, rnd(-18, 31)),
        6,
        angle + rnd(-0.19, 0.13),
        3,
      );
    }
  }
  for (let i = 0; i < 41; i++) {
    let u = rnd(0.07, 0.83),
      [x, z] = bank(u)(pick([-1, 1]) * rnd(1, 1.37));
    let r = rnd(0.14, 0.57);
    if (hypot(x - 7.098, z + 6.486) < 0.88) r *= 0.36;
    shadeGround(x, z, r * 1.28);
    oval(x, 0.075, z, r, r * 0.54, r * 0.85, pick([0x798771, 0x638277, 0x97a681]), 7, rnd(0, 3));
    if (i % 2 === 0)
      for (let j = 0; j < 7; j++)
        leaf(x, 0.13, z, rnd(0.07, 0.33), 0.048, rnd(0, tau), rnd(0.26, 0.69), pick(leaves[4]));
  }
  flush();
}
function fields(x, z) {
  let a = 0.69,
    s = 1.59;
  let bed = group(x, 0.022, z, a, 0.935);
  function shadowAt(u, v, r, d) {
    shadeGround(x + 0.935 * (u * cos(a) + v * sin(a)), z + 0.935 * (v * cos(a) - u * sin(a)), r, d, 0.63, -a);
  }
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 4; col++) {
      let u = (col - 1.5) * s,
        v = (row - 1) * s;
      let type = [
        [1, 1, 3, 3],
        [1, 1, 2, 2],
        [3, 0, 0, 2],
      ][row][col];
      shadowAt(u, v, 1.49, 1.37);
      sheet(12, 12, (a, b, i, j) => {
        const l = i === 0 || i === 12 || j === 0 || j === 12;
        pt(
          u + (a - 0.5) * 1.52 + rnd(-0.036, 0.036),
          l ? 0.008 : rnd(0.052, 0.105),
          v + (b - 0.5) * 1.52 + rnd(-0.035, 0.035),
          shade(l ? 0x725036 : 0x976342, rnd(-15, 11)),
        );
      });
      for (let i = 0; i < 20; i++)
        oval(
          u + rnd(-0.68, 0.68),
          0.084,
          v + rnd(-0.68, 0.68),
          0.058,
          0.041,
          0.046,
          pick([0x754532, 0xb0824e]),
          4,
          0,
          2,
        );
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) {
          let xx = u + i * 0.43 + rnd(-0.038, 0.038),
            zz = v + j * 0.43 + rnd(-0.04, 0.04),
            l = rnd(0.78, 1.12);
          if (type === 1) {
            for (let q = 0; q < 5; q++) {
              let angle = q * 1.256,
                xt = xx + 0.106 * cos(angle),
                zt = zz + 0.12 * sin(angle),
                h = rnd(0.61, 1.02);
              rod([xx, 0.07, zz], [xt, h, zt], 0.017, 0xeab344, 0.012, 4);
              for (let f = 0; f < 2; f++)
                leaf(
                  xx,
                  0.13 + 0.11 * f,
                  zz,
                  0.24,
                  0.03,
                  angle + f,
                  0.43,
                  pick([0xada635, 0xefbb4e, 0xc9a333]),
                );
              rod(
                [xt, h - 0.09, zt],
                [xt + 0.093, h + 0.17, zt],
                0.039,
                pick([0xffce55, 0xffdd74, 0xe8a339]),
                0.009,
                6,
              );
              for (let f = 0; f < 6; f++) {
                let x0 = xt + f * 0.013,
                  y0 = h - 0.05 + f * 0.036,
                  d = f % 2 ? 1 : -1;
                rod(
                  [x0, y0, zt],
                  [x0 + 0.025 + 0.028 * d, y0 + 0.052, zt - 0.038 * d],
                  0.024,
                  0xffc045,
                  0.014,
                  4,
                );
              }
            }
          } else if (type === 2) {
            for (let q = 0; q < 7; q++)
              leaf(xx, 0.14, zz, 0.279 * l, 0.11, q * 0.899, 0.14, pick([0x648e36, 0x427645]));
            oval(xx, 0.26, zz, 0.194 * l, 0.21 * l, 0.181 * l, 0xe6872b, 10);
            for (let q = 0; q < 6; q++)
              oval(
                xx + 0.106 * l * cos(q * 1.05),
                0.257,
                zz + 0.109 * l * sin(q * 1.05),
                0.112 * l,
                0.176 * l,
                0.112 * l,
                q % 2 ? 0xffae32 : 0xf89821,
                6,
              );
            pole(xx, 0.43, zz, 0.027, 0.098, 0x655737);
          } else {
            for (let q = 0; q < 9; q++)
              leaf(
                xx,
                0.085,
                zz,
                (type ? 0.265 : 0.15) * l,
                0.078 * l,
                q * 0.71,
                0.14 * l + q * 0.019,
                pick(leaves[0].slice(1, 5)),
              );
            if (type === 3) oval(xx, 0.26, zz, 0.139, 0.16, 0.141, 0xb5cf65);
          }
        }
    }
  const crop = flush(bed);
  // Each shoot bends progressively from its base, in the same gusts as the trees.
  crop.material = paints.clone();
  crop.material.onBeforeCompile = (shader) => {
    shader.uniforms.time = breeze;
    shader.vertexShader =
      'uniform float time;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    vec3 world=(modelMatrix*vec4(position,1.)).xyz;
    float t=time*1.94-world.x*.55+world.z*.42;
    float weight=max(position.y-.15,0.);
    transformed.xz+=vec2(.053,.028)*weight*weight*(sin(t)+.31*sin(t*2.18));
  `,
      );
  };
}
// Shore planting: tapered reeds, rushes, and small clumps of irises.
function waterside() {
  const plot = (x, z, w) => {
    shadeGround(x, z, w * 0.92, w * 0.6, 0.57);
    for (let i = 0; i < 21; i++) {
      const a = i * 2.4,
        r = rnd(0.04, 0.37) * w;
      const px = x + r * cos(a),
        pz = z + r * sin(a);
      const h = rnd(0.36, 0.9) * w,
        dx = 0.114 * cos(a) * w,
        dz = 0.114 * sin(a) * w;
      leaf(px, 0.011, pz, 0.264 * w, 0.048 * w, a, h * 0.75, pick([0x608242, 0x416959, 0x7e9d58, 0x416c58]));
      if (i % 4) continue;
      rod([px, 0, pz], [px + dx, h, pz + dz], 0.016 * w, 0x41704f, 0.011 * w);
      if (i % 8) {
        rod(
          [px + dx, 0.91 * h, pz + dz],
          [px + dx * 1.26, h + 0.151 * w, pz + dz * 1.26],
          0.043 * w,
          0x974629,
          0.038 * w,
        );
        oval(px + dx * 1.26, h + 0.156 * w, pz + dz * 1.26, 0.036 * w, 0.027 * w, 0.036 * w, 0xd89c5f);
      } else {
        for (let j = 0; j < 5; j++)
          leaf(px + dx, h, pz + dz, 0.108 * w, 0.045 * w, j * 1.25, 0.093 * w, j % 2 ? 0xa686ba : 0xe0aed3);
        oval(px + dx, h + 0.049 * w, pz + dz, 0.04 * w, 0.036 * w, 0.038 * w, 0xe8b94c);
      }
    }
  };
  for (let args of [
    [7.79, -6.07, 0.84],
    [10.25, -5.52, 1.14],
    [4.88, -4.03, 0.65],
    [6.98, -9.87, 1.33],
    [4.21, -8.59, 0.87],
    [12.29, -4.99, 1.15],
    [12.83, -2.21, 0.947],
    [9.72, -2.21, 0.96],
    [5.84, -3, 0.78],
  ])
    plot(...args);
  for (let j = 0; j < 110; j++) {
    const t = rnd(0.156, 0.932);
    let [x, z] = bank(t)(pick([-1, 1]) * rnd(0.994, 1.068));
    if (x > 10.39 && x < 12.21) continue;
    let s = rnd(0.062, 0.212),
      c = pick([0x4f795f, 0x507b67, 0x557463, 0x818969, 0x9b9468]);
    oval(x, 0.03, z, s, rnd(0.22, 0.68) * s, 0.72 * s, c, 8, t * tau);
    shadeGround(x, z, s * 1.67, s * 1.52, 0.46);
  }
  // Loose pea-sized gravel on either side of the path.
  for (let j = 0; j < 1200; j++) {
    let path = pick(trails),
      a = rnd(),
      v = path.getPoint(a),
      d = path.getTangent(a);
    let r = pick([1, -1]) * rnd(0.44, 1.35),
      x = v.x + r * d.z,
      z = v.z - r * d.x,
      s = rnd(0.018, 0.083);
    let col = pick([0x817344, 0xf1dc9d, 0x756943, 0xf1ca88, 0x936f45]);
    wash(x, z, s * 1.26, s * 0.799, col, 0.65, rnd(-1, 1));
    if (j % 10 === 0) wash(x + 0.025, z - 0.023, s * 0.97, s * 0.47, 0xf8d59d, 0.9);
  }
  // Fan-shaped groups of blades along the quieter stretches of path.
  for (let [x, z] of [
    [-4.91, 3.27],
    [-2.67, 2.14],
    [-1.8, 7.81],
    [1.93, 4.74],
    [3.02, 4.03],
    [3.49, -1.97],
    [4.3, -4.57],
    [3.13, -5.73],
    [1.76, 10.79],
    [-2.27, 10.25],
    [3.24, 9.41],
    [-10.46, -2.58],
    [-5.18, -1.97],
    [-9.92, 0.29],
    [-5.7, 1.85],
    [-2.57, -5.44],
    [8.07, 5.29],
    [9.5, 5.42],
    [8.88, 3.06],
    [-0.27, -4.2],
    [1.28, 2.57],
    [-0.658, 3.58],
  ]) {
    for (let j = 0; j < 8; j++) {
      const px = x + rnd(-0.52, 0.52),
        pz = z + rnd(-0.38, 0.38);
      const s = rnd(0.32, 0.83);
      for (let f = 0; f < 5; f++)
        leaf(
          px,
          0.001,
          pz,
          rnd(0.062, 0.29) * s,
          s * 0.035,
          f * 1.26,
          rnd(0.18, 0.36) * s,
          pick([0x657d3f, 0x4f7958, 0x75964f, 0x537541]),
        );
      if (j === 1 || j === 6) floret(px, pz, s, pick([0xffcc67, 0xffe3bb, 0xffad6b]));
    }
  }
  flush();
}
