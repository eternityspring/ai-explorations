'use strict';
cliff();
meadow();
mountains();
water();
stones();
// Keep the original landscape layout independent of the crop meshes.
seed = 1598090974;
trees();
borders();
village();
waterside();
flush();
herbGarden.create(-3.47, -0.64);
ground();
finishFoliage();
const controls = new T.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.11;
controls.rotateSpeed = 0.57;
controls.screenSpacePanning = false;
controls.minPolarAngle = 0.45;
controls.maxPolarAngle = 1.32;
controls.maxZoom = 4;
controls.minZoom = 0.676;
const homeAngle = 0.078,
  homePitch = 1.005;
const views = [
  ['山居全景', 0.943, 0.63, 0.038, 0.974, homeAngle, homePitch],
  ['山居小院', -6.45, 1.64, -5.44, 2.1, -0.21, 1.14],
  ['桃花溪', 7.57, 1.366, -5.48, 2.0, -0.105, 0.919],
  ['山间药圃', -3.47, -0.092, -0.64, 3.1, 0.424, 0.601],
  ['山间茶寮', 6.4, 1.1, 2.55, 2.29, -0.52, 1.1],
  ['溪桥水车', 10.27, -0.26, -2.96, 1.94, 0.32, 1.18],
];
let index = 0,
  flight,
  evening = false;
function fly(i, instant = false) {
  index = (i + views.length) % views.length;
  let [title, x, y, z, zoom, yaw, polar] = views[index];
  $('#spot').textContent = title;
  let portrait = clamp((1.12 - innerWidth / innerHeight) * 1.8);
  if (!index) {
    x -= portrait * 2.2;
    polar -= portrait * 0.193;
    zoom -= portrait * 0.222;
  } else if (index === 3) {
    // Fit all four columns on narrow screens and look straight down the rows.
    const aspect = innerWidth / innerHeight;
    const narrow = clamp((1.22 - aspect) * 1.73);
    yaw = lerp(yaw, 0.69, narrow);
    polar = lerp(polar, 0.54, narrow);
    const desktop = clamp((innerHeight - 430) / 250) * clamp((aspect - 1.2) * 4);
    y += 0.24 * desktop;
    zoom = min((camera.top * 2) / lerp(7.325, 6.54, desktop), (camera.right * 2) / 7.48, controls.maxZoom);
  } else {
    zoom *= 1 - portrait * 0.147;
    polar -= portrait * 0.104;
  }
  let from = controls.target.clone(),
    to = new V(x, y, z),
    az = controls.getAzimuthalAngle(),
    diff = yaw - az;
  let pitch = controls.getPolarAngle(),
    scale = camera.zoom;
  diff = atan2(sin(diff), cos(diff));
  let elapsed = 0;
  flight = (dt) => {
    elapsed += dt;
    let v = instant ? 1 : clamp(elapsed / 1.06),
      f = v * v * (3 - 2 * v);
    controls.target.lerpVectors(from, to, f);
    camera.position.setFromSphericalCoords(64, lerp(pitch, polar, f), az + diff * f).add(controls.target);
    camera.zoom = lerp(scale, zoom, f);
    camera.updateProjectionMatrix();
    if (v === 1) flight = null;
  };
  if (instant) {
    flight(0);
    controls.update();
  }
}
function resize() {
  let w = innerWidth,
    h = innerHeight,
    ratio = w / h;
  let height = min(31, max(20.14, 36.05 / ratio));
  camera.top = height / 2;
  camera.bottom = -height / 2;
  camera.right = (height * ratio) / 2;
  camera.left = -camera.right;
  camera.updateProjectionMatrix();
  let scale = min(2, max(1, devicePixelRatio), sqrt(4200000 / (w * h)));
  renderer.setPixelRatio(scale);
  renderer.setSize(w, h, false);
  target.setSize(floor(w * scale), floor(h * scale));
  uniforms.texel.value.set(1 / target.width, 1 / target.height);
  uniforms.zoom.value = clamp(target.width / 1500, 0.81, 1.53);
  scene.background?.dispose();
  scene.background = panorama(clamp(ratio, 0.86, 2.6));
}
controls.addEventListener('start', () => (flight = null));
// Hit-test projected landmarks instead of casting through the overlapping leaf clusters.
const landmarks = [
  [1, -7.1, 2.1, -6.56, 3.51],
  [2, 9, 2.54, -6.61, 2.35],
  [2, 7.92, 0, -4.21, 2.19],
  [3, -3.47, 0.45, -0.64, 3.41],
  [4, 6.62, 1.19, 1.57, 2.81],
  [4, 5.61, 0.51, 4.29, 1.51],
  [5, 5.34, 1.07, -6.67, 1.53],
  [5, 11.28, 0.51, -3.68, 1.63],
  [5, 15.88, -2.6, -2.56, 2.3],
];
renderer.domElement.addEventListener('dblclick', (e) => {
  const scale = (innerHeight * camera.zoom) / (camera.top * 2);
  let chosen = 0,
    score = 1;
  for (const [view, x, y, z, r] of landmarks) {
    const p = new V(x, y, z).project(camera);
    const distance =
      hypot(e.clientX - innerWidth * (0.5 + p.x * 0.5), e.clientY - innerHeight * (0.5 - p.y * 0.5)) /
      (r * scale);
    if (distance < score) {
      score = distance;
      chosen = view;
    }
  }
  fly(chosen === index ? 0 : chosen);
});
let previousRatio = innerWidth / innerHeight;
addEventListener('resize', () => {
  resize();
  let r = innerWidth / innerHeight;
  if (abs(r - previousRatio) > 0.25 || (index === 3 && r !== previousRatio)) fly(index, true);
  previousRatio = r;
});
resize();
fly(new URLSearchParams(location.search).get('view') === 'herbs' ? 3 : 0, true);
$('#next').onclick = () => fly(index + 1);
$('#prev').onclick = () => fly(index - 1);
$('#resetBtn').onclick = () => fly(0);
$('#hide').onclick = $('#reveal').onclick = () => document.body.classList.toggle('clean');
const sunIcon =
  '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="#ebb247"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>';
const moonIcon = $('#timeBtn').innerHTML;
$('#timeBtn').onclick = function () {
  evening = !evening;
  this.title = evening ? '切换清晨' : '切换黄昏';
  this.setAttribute('aria-label', this.title);
  this.innerHTML = evening ? sunIcon : moonIcon;
};
// Background music plays by default. Browsers block sound before the first gesture, so start on it.
const bgm = new Audio('归云.mp3'),
  musicBtn = $('#musicBtn'),
  gestures = ['pointerdown', 'pointerup', 'keydown'];
bgm.loop = true;
bgm.volume = 0.6;
let wantMusic = true;
function startMusic() {
  if (wantMusic) bgm.play().catch(() => {});
}
function toggleMusic() {
  wantMusic = bgm.paused;
  wantMusic ? startMusic() : bgm.pause();
}
bgm.onplay = bgm.onpause = () => {
  musicBtn.classList.toggle('off', bgm.paused);
  musicBtn.title = bgm.paused ? '播放音乐 (M)' : '关闭音乐 (M)';
  musicBtn.setAttribute('aria-label', bgm.paused ? '播放音乐' : '关闭音乐');
  musicBtn.setAttribute('aria-pressed', !bgm.paused);
  if (!bgm.paused) for (const type of gestures) removeEventListener(type, startMusic);
};
// The single-file copy may travel without the track.
bgm.onerror = () => (musicBtn.style.display = 'none');
for (const type of gestures) addEventListener(type, startMusic);
musicBtn.onpointerdown = musicBtn.onpointerup = (e) => e.stopPropagation();
musicBtn.onclick = toggleMusic;
startMusic();
addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') return toggleMusic();
  if (e.key === 'ArrowLeft') fly(index - 1);
  if (e.key === 'ArrowRight') fly(index + 1);
  if (e.key === 'Home' || e.key === 'Escape') {
    document.body.classList.remove('clean');
    fly(0);
  }
  if (e.key === 'h' || e.key === 'H') document.body.classList.toggle('clean');
});
let clock = new T.Clock(),
  time = 0;
const beforeClamp = new V(),
  minTarget = new V(-13, -2, -11),
  maxTarget = new V(14, 4, 12);
function render() {
  let dt = min(0.075, clock.getDelta());
  time += dt;
  if (flight) flight(dt);
  controls.update();
  const offset = beforeClamp.copy(controls.target);
  controls.target.clamp(minTarget, maxTarget);
  camera.position.add(controls.target).sub(offset);
  uniforms.dusk.value = clamp(uniforms.dusk.value + dt * (evening ? 1 : -1) * 1.16);
  for (let fn of animated) fn(time, uniforms.dusk.value);
  const pitch = controls.getPolarAngle();
  uniforms.cameraHeight.value.set(camera.position.y, (sin(pitch) * camera.top) / camera.zoom, cos(pitch));
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  herbGarden.updateLabels(index === 3 && !flight);
  renderer.setRenderTarget(null);
  renderer.render(post, eye);
  requestAnimationFrame(render);
}
render();
$('#loading').classList.add('done');
