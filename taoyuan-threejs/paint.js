// Colored pencil and mineral pigments. Geometry is batched per moving part.
// Colors in the offscreen buffer are paint swatches (sRGB), not light intensities.
'use strict';
const T = THREE,
  V = T.Vector3,
  pi = Math.PI,
  tau = pi * 2,
  { sin, cos, abs, pow, sqrt, min, max, hypot, atan2, floor } = Math;
const $ = (sel) => document.querySelector(sel);
let seed = 23871;
function rnd(a = 0, b = 1) {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return a + (b - a) * (seed / 4294967296);
}
const pick = (a) => a[floor(rnd(0, a.length))],
  clamp = (v, l = 0, h = 1) => min(max(v, l), h),
  lerp = (a, b, t) => a + (b - a) * t;
const rgb = (c) => (Array.isArray(c) ? c : [(c >> 16) & 255, (c >> 8) & 255, c & 255]);
function mix(c, d, t) {
  c = rgb(c);
  d = rgb(d);
  return [lerp(c[0], d[0], t), lerp(c[1], d[1], t), lerp(c[2], d[2], t)];
}
function shade(c, t) {
  c = rgb(c);
  return [c[0] + t, c[1] + t * 0.95, c[2] + t * 0.76];
}
const css = (c, a = 1) => 'rgba(' + rgb(c).map(Math.round).join(',') + ',' + a + ')';
function canvas(w, h = w) {
  let c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c.getContext('2d');
}
function tex(ctx) {
  let t = new T.CanvasTexture(ctx.canvas);
  t.anisotropy = 4;
  return t;
}
const renderer = new T.WebGLRenderer({
  canvas: $('#view'),
  alpha: false,
  antialias: false,
  powerPreference: 'high-performance',
});
renderer.outputColorSpace = T.LinearSRGBColorSpace;
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-20, 20, 11, -11, 1, 180);
const paints = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
let vertices = [],
  colors = [],
  triangles = [];
function group(x = 0, y = 0, z = 0, angle = 0, s = 1, parent = scene) {
  let g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = angle;
  g.scale.setScalar(s);
  parent.add(g);
  return g;
}
function flush(parent = scene) {
  if (!vertices.length) return;
  let geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new T.Uint8BufferAttribute(new Uint8ClampedArray(colors), 3, true));
  geo.setIndex(triangles);
  let m = new T.Mesh(geo, paints);
  parent.add(m);
  vertices = [];
  colors = [];
  triangles = [];
  return m;
}
function pt(x, y, z, c) {
  vertices.push(x, y, z);
  colors.push(...rgb(c));
  return vertices.length / 3 - 1;
}
function quad(a, b, c, d) {
  triangles.push(a, b, d, b, c, d);
}
function sheet(n, m, fn) {
  let base = vertices.length / 3;
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      fn(i / n, j / m, i, j);
      let k = base + i + j * (n + 1);
      if (i && j) quad(k - n - 2, k - n - 1, k, k - 1);
    }
}
// Stroke with optional taper. Used for ink, branches, rafters and strings.
function rod(a, b, r, col, rt = r, n = 6) {
  let axis = new V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
  let i = new V().crossVectors(axis, abs(axis.z) > 0.91 ? new V(1, 0, 0) : new V(0, 0, 1)).normalize(),
    j = new V().crossVectors(axis, i);
  let start = vertices.length / 3;
  for (let k = 0; k < n; k++) {
    const u = (tau * k) / n,
      x = cos(u) * i.x + sin(u) * j.x,
      y = cos(u) * i.y + sin(u) * j.y,
      z = cos(u) * i.z + sin(u) * j.z;
    const c = shade(col, (-x * 0.45 + y * 0.77 + z * 0.24) * 17);
    pt(a[0] + x * r, a[1] + y * r, a[2] + z * r, c);
    pt(b[0] + x * rt, b[1] + y * rt, b[2] + z * rt, c);
    let q = start + k * 2,
      h = start + ((k + 1) % n) * 2;
    quad(q, h, h + 1, q + 1);
    if (k > 0 && k < n - 1) triangles.push(start, q, h, start + 1, q + 1, h + 1);
  }
}
function line(points, r, c, end = r, n = 5) {
  for (let i = 1; i < points.length; i++)
    rod(
      points[i - 1],
      points[i],
      lerp(r, end, (i - 1) / (points.length - 1)),
      c,
      lerp(r, end, i / (points.length - 1)),
      n,
    );
}
function pole(x, y, z, r, h, c, r2 = r, n = 9) {
  rod([x, y, z], [x, y + h, z], r, c, r2, n);
}
function box(x, y, z, w, h, d, c, rot = 0, tilt = 0) {
  let base = vertices.length / 3;
  for (let i = 0; i < 8; i++) {
    let u = (i & 1 ? 0.5 : -0.5) * w,
      v = (i & 2 ? 0.5 : -0.5) * h,
      f = (i & 4 ? 0.5 : -0.5) * d;
    let l = f * cos(tilt) - v * sin(tilt);
    pt(
      x + u * cos(rot) + l * sin(rot),
      y + v * cos(tilt) + f * sin(tilt),
      z + l * cos(rot) - u * sin(rot),
      shade(c, (i & 2 ? 7 : -10) - (i & 1 ? 5 : 0)),
    );
  }
  for (let [a, b, e, f] of [
    [0, 1, 3, 2],
    [4, 5, 7, 6],
    [0, 4, 6, 2],
    [1, 5, 7, 3],
    [2, 3, 7, 6],
    [0, 1, 5, 4],
  ])
    quad(base + a, base + b, base + e, base + f);
}
function oval(x, y, z, a, b, d, c, n = 8, rot = 0, m = 5) {
  sheet(n, m, (s, t) => {
    let u = cos(tau * s) * sin(pi * t),
      w = sin(tau * s) * sin(pi * t),
      v = -cos(pi * t);
    pt(
      x + a * u * cos(rot) + d * w * sin(rot),
      y + b * v,
      z + d * w * cos(rot) - a * u * sin(rot),
      shade(c, 16 * v - 7 * u + 3 * w),
    );
  });
}
function ring(x, y, z, r, c, weight = 0.022, n = 14, ratio = 1, axis = 'y') {
  let points = [];
  for (let i = 0; i <= n; i++)
    points.push(
      axis === 'x'
        ? [x, y + r * sin((tau * i) / n), z + r * cos((tau * i) / n)]
        : axis === 'z'
          ? [x + r * cos((tau * i) / n), y + r * sin((tau * i) / n), z]
          : [x + r * cos((tau * i) / n), y, z + r * sin((tau * i) / n) * ratio],
    );
  line(points, weight, c, weight, 4);
}
function leaf(x, y, z, len, w, a, up, col) {
  let s = sin(a),
    k = cos(a),
    ix = x + len * 0.44 * k,
    iz = z + len * 0.44 * s,
    iy = y + up * 0.6 + w * 0.27;
  let i = pt(x, y, z, shade(col, -24)),
    j = pt(ix + w * s, iy, iz - w * k, col),
    h = pt(x + k * len, y + up, z + s * len, shade(col, 11)),
    l = pt(ix - w * s, iy, iz + w * k, shade(col, -7)),
    m = pt(ix, iy + w * 0.38, iz, shade(col, 20));
  triangles.push(i, j, m, j, h, m, h, l, m, l, i, m);
}
const ink = 0x482f31,
  wood = 0x915434,
  dark = 0x69392c,
  honey = 0xc68149,
  straw = 0xe5ac59,
  cream = 0xffedbc,
  vermilion = 0xcf4928,
  teal = 0x386962;
const animated = [];
function motion(fn) {
  animated.push(fn);
}
const soft = canvas(128);
let dot = soft.createRadialGradient(64, 64, 0, 64, 64, 64);
dot.addColorStop(0, '#fff');
dot.addColorStop(0.48, '#fff9');
dot.addColorStop(0.99, '#fff0');
soft.fillStyle = dot;
soft.fillRect(0, 0, 128, 128);
const softMap = tex(soft);
function puff(x, y, z, w, h, c, alpha, parent = scene) {
  let sprite = new T.Sprite(
    new T.SpriteMaterial({
      color: new T.Color().setRGB(...rgb(c).map((a) => a / 255)),
      map: softMap,
      depthWrite: false,
      opacity: alpha,
    }),
  );
  sprite.scale.set(w, h, 1);
  sprite.position.set(x, y, z);
  parent.add(sprite);
  return sprite;
}
// A distant landscape in pale ink. Paint a single background for each aspect ratio.
// The three stacks have different silhouettes to suggest receding layers of mist.
function panorama(ratio) {
  const bg = canvas(2304, Math.ceil(2304 / ratio)),
    { width: w, height: h } = bg.canvas;
  let sky = bg.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#fff3ba');
  sky.addColorStop(0.55, '#fbefd3');
  sky.addColorStop(1, '#f2e3bf');
  bg.fillStyle = sky;
  bg.fillRect(0, 0, w, h);
  let save = seed;
  seed = 321;
  for (let k = 0; k < 3; k++) {
    for (let i = -1; i < 12; i++) {
      let x = ((i + rnd(-0.26, 0.32)) * w) / 10,
        y = h * rnd(-0.082, 0.24) + k * h * 0.24,
        b = rnd(0.069, 0.221) * max(w, h * 1.44);
      let col = [0xb2a98a, 0x839383, 0x68847a][k];
      let g = bg.createLinearGradient(x, y, x, y + h * 0.62);
      g.addColorStop(0, css(col, 0.4));
      g.addColorStop(0.72, css(col, 0.15));
      g.addColorStop(1, css(col, 0));
      bg.fillStyle = g;
      bg.beginPath();
      for (let j = -1; j <= 1; j += 0.004) {
        let v = pow(abs(j), 1.71),
          yy = y + h * (0.78 * v + 0.016 * sin(j * 9) + 0.012 * sin(j * 18) + 0.003 * cos(j * 55)) + rnd(-2, 2);
        bg.lineTo(x + b * j + 0.1 * b * sin(v * 6 + i), yy);
      }
      bg.lineTo(x + b, y + h);
      bg.lineTo(x - b, y + h);
      bg.fill();
    }
    for (let j = 0; j < 18; j++)
      wash(
        rnd(0, w),
        h * (rnd(0.16, 0.54) + 0.28 * k),
        rnd(0.07, 0.41) * w,
        rnd(0.014, 0.12) * h,
        0xfff4dc,
        0.62,
        0,
        bg,
      );
  }
  // Long rifts of mist pass in front of the foothills.
  for (let j = 0; j < 10; j++) {
    const x = rnd(0, w),
      y = h * (0.28 + j * 0.083),
      width = rnd(0.1, 0.26) * w;
    for (let i = 0; i < 6; i++) {
      let u = i / 6;
      wash(
        x + width * (u - 0.5) * 1.88,
        y + sin(6 * u + j) * 0.013 * h,
        width * rnd(0.51, 1.4),
        rnd(0.012, 0.027) * h,
        0xfff9db,
        0.21,
        -0.049,
        bg,
      );
    }
  }
  seed = save;
  return tex(bg);
}
let terrainNoise = canvas(512),
  data = terrainNoise.createImageData(512, 512);
for (let i = 0; i < data.data.length; i++) data.data[i] = rnd(0, 256);
terrainNoise.putImageData(data, 0, 0);
const grain = tex(terrainNoise);
grain.wrapS = grain.wrapT = T.RepeatWrapping;
grain.magFilter = T.LinearFilter;
grain.minFilter = T.LinearFilter;
const target = new T.WebGLRenderTarget(2, 2, {
  depthTexture: new T.DepthTexture(2, 2),
  samples: renderer.capabilities.isWebGL2 ? 4 : 0,
});
const uniforms = {
  cameraHeight: { value: new T.Vector3() },
  photo: { value: target.texture },
  depth: { value: target.depthTexture },
  paper: { value: grain },
  texel: { value: new T.Vector2() },
  dusk: { value: 0 },
  zoom: { value: 1 },
};
const post = new T.Scene(),
  eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
post.add(
  new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `
 varying vec2 v; uniform sampler2D photo,depth,paper; uniform vec2 texel; uniform float dusk,zoom; uniform vec3 cameraHeight;
 float dep(vec2 uv){return texture2D(depth,uv).r*179.;}
 void main(){
  vec2 p=v/texel;
  vec3 g=texture2D(paper,p/512.).rgb-.5;
  vec3 n=texture2D(paper,p/2048.).rgb-.5;
  vec3 n2=texture2D(paper,p/6318.).rgb-.5;
  vec3 n3=texture2D(paper,p/19618.).rgb-.5;
  vec2 uv=v+texel*(.48*g.rg+.54*n.rg+.73*n2.rg+.66*n3.rg);
  vec3 c=texture2D(photo,uv).rgb;
  float center=dep(uv);
  vec2 d=texel*zoom*(.92+.3*n.b);
  float dx=dep(uv+vec2(d.x,0.))-center,dy=dep(uv+vec2(0.,d.y))-center;
  float dx2=dep(uv-vec2(d.x,0.))-center,dy2=dep(uv-vec2(0.,d.y))-center;
  float edge=max(max(dx,dx2),max(dy,dy2));
  float crease=abs(dx+dx2)+abs(dy+dy2);
  float brush=smoothstep(.075,.32,edge)*smoothstep(.065,.22,crease);
  float distant=step(170.,center);
  
  vec3 ink=mix(vec3(.17,.105,.10),c*.46,.31);
  float cliff=smoothstep(.16,.39,c.b-c.r);
  vec3 dc=abs(dFdx(c))+abs(dFdy(c));
  float mark=smoothstep(.14,.64,max(dc.r,max(dc.g,dc.b)));
  float outline=brush*(.6+.18*n.g+.11*n2.b-.165*cliff);
  c=mix(c,ink,max(outline,mark*.48));
  c+=.036*g.r+.021*g.b+.04*n.r+(.043*n2.g+.044*n3.b)*(1.-.64*distant);
  c+=.012*n.gbr+.022*n3.grb;
  // Fade the deep valley into warm mist using the orthographic camera's
  // world-space height, view direction and half-height in world coordinates.
  float altitude=cameraHeight.x+(2.*v.y-1.)*cameraHeight.y-center*cameraHeight.z;
  float mist=smoothstep(3.4,16.,-altitude+n3.r*.86)*(1.-distant);
  c=mix(c,vec3(.988,.934,.817),mist);
  c=mix(c,vec3(.98,.86,.62),.044);
  c+=.018*vec3(1.,.75,.43);
  vec3 night=c*vec3(.55,.60,.76)+vec3(.044,.054,.107);
  night+=vec3(.32,.13,.008)*smoothstep(.61,.97,c.r);
  night+=vec3(.14,.069,.00)*(1.-v.y)*distant;
  night+=vec3(.042,.012,.001)*smoothstep(.12,.52,c.r-c.b);
  c=mix(c,night,dusk);
  gl_FragColor=vec4(c,1.);
 }`,
    }),
  ),
);
