import * as THREE from "three";
import { OrbitControls } from "./vendor/OrbitControls.js";
import { buildHallOfHonors } from "./hallOfHonors.js";
import { buildPosterStage } from "./posterStage.js";

const POSTER_META = {
  siuuu: {
    title: "SIUUU! · 绝杀庆祝",
    src: "./posters/poster_siuuu.png",
    downloadName: "CR7_2018_SIUUU_1440x1920.png",
    story:
      "2018 年 6 月 15 日，俄罗斯索契菲什特体育场，葡萄牙 3–3 西班牙。C罗上演世界杯历史级帽子戏法，招牌 187 cm 宽距落地、双臂甩展怒吼 SIUUU! 成为足球史上最具张力的定格画面。",
  },
  freekick: {
    title: "88' 任意球 · 冰冷绝平",
    src: "./posters/poster_freekick.png",
    downloadName: "CR7_2018_FREEKICK_1440x1920.png",
    story:
      "第 88 分钟，距门约 25 码绝境之下。C罗挽起右腿短裤、下巴微收、目光穿透眉骨死死锁定球门右上角，轻轻呼气降心率，随后踢出载入史册的圆月弯刀绝平西班牙。",
  },
};

const canvas = document.getElementById("scene-canvas");
const loadingOverlay = document.getElementById("loading-overlay");
const progressBar = document.getElementById("progress-bar");
const loadingStatus = document.getElementById("loading-status");
const toastEl = document.getElementById("toast");

const statRes = document.getElementById("stat-res");
const statMode = document.getElementById("stat-mode");

const toggleHall = document.getElementById("toggle-hall");
const toggleRotate = document.getElementById("toggle-rotate");
const rotateSpeedInput = document.getElementById("rotate-speed");
const speedValue = document.getElementById("speed-value");
const toggleWireframe = document.getElementById("toggle-wireframe");
const btnScreenshot = document.getElementById("btn-screenshot");

const honorsModal = document.getElementById("honors-modal");
const btnHonors = document.getElementById("btn-honors");
const btnHonorsClose = document.getElementById("honors-close");

const posterLightbox = document.getElementById("poster-lightbox");
const btnLightbox = document.getElementById("btn-lightbox");
const btnLightboxClose = document.getElementById("lightbox-close");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxTitle = document.getElementById("lightbox-title");
const lightboxStory = document.getElementById("lightbox-story");
const lightboxDownload = document.getElementById("lightbox-download");
const tiltFrame = document.getElementById("tilt-frame");
const tiltSheen = document.getElementById("tilt-sheen");

const controlsPanel = document.getElementById("controls-panel");
const mobileToggleBtn = document.getElementById("mobile-controls-toggle");
const mobileCloseBtn = document.getElementById("mobile-controls-close");

let shotBgMode = "current";
let activePreset = "hall";
let activeMode = "siuuu";
let wireframeOn = false;

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();

// High-contrast dark luxury museum HDR-style PMREM reflection dome
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
envScene.background = new THREE.Color(0x040305);

const envFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(24, 24),
  new THREE.MeshBasicMaterial({ color: 0x050304 })
);
envFloor.rotation.x = -Math.PI / 2;
envFloor.position.y = -1.2;
envScene.add(envFloor);

function addEnvCard(w, h, colorHex, intensity, pos, lookAt) {
  const col = new THREE.Color(colorHex).multiplyScalar(intensity);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ color: col, toneMapped: false, side: THREE.DoubleSide })
  );
  m.position.set(...pos);
  m.lookAt(...lookAt);
  envScene.add(m);
}

addEnvCard(12, 0.7, 0xffdfa0, 5.0, [0, 6.2, 2.2], [0, 0, 0]);
addEnvCard(12, 0.65, 0xdbeeff, 4.2, [0, 5.8, -4.4], [0, 0, 0]);
addEnvCard(1.6, 5.8, 0xfff0cc, 5.4, [6.2, 2.4, 4.8], [0, 0.5, 0]);
addEnvCard(1.4, 5.2, 0xcbe0ff, 3.4, [-6.5, 2.2, 3.8], [0, 0.5, 0]);
addEnvCard(2.4, 4.2, 0xffc858, 4.6, [-3.0, 2.8, -6.5], [0, 0.5, 0]);
addEnvCard(2.4, 4.2, 0xffe4a8, 4.0, [3.2, 2.8, -6.5], [0, 0.5, 0]);
addEnvCard(9.0, 1.4, 0x8a1020, 1.5, [0, 0.6, -7.2], [0, 0.5, 0]);

const envRing = new THREE.Mesh(
  new THREE.RingGeometry(2.6, 3.2, 64),
  new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd67a).multiplyScalar(2.6), toneMapped: false, side: THREE.DoubleSide })
);
envRing.rotation.x = Math.PI / 2;
envRing.position.y = 4.6;
envScene.add(envRing);

const envTex = pmrem.fromScene(envScene, 0.018).texture;
scene.environment = envTex;
pmrem.dispose();
const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

// Build PBR 3D Hall of Honors + Centerpiece Crystal-Gold Poster Display Monument
const hall = buildHallOfHonors(scene, maxAniso);
const posterStage = buildPosterStage(scene, maxAniso);

// Camera & OrbitControls
const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.01, 20);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.autoRotate = false;
controls.autoRotateSpeed = 0.4;
controls.minDistance = 0.36;
controls.maxDistance = 1.95;
controls.maxPolarAngle = Math.PI * 0.495;
controls.target.set(0, 0.30, 0);

// Soft shadow-receiving plane
const shadowPlane = new THREE.Mesh(
  new THREE.CircleGeometry(0.62, 64),
  new THREE.ShadowMaterial({ opacity: 0.32 })
);
shadowPlane.rotation.x = -Math.PI / 2;
shadowPlane.position.y = 0.0006;
shadowPlane.receiveShadow = true;
scene.add(shadowPlane);

// Three-point museum lighting rig
const hemiLight = new THREE.HemisphereLight(0xfff6e8, 0x2a1418, 0.78);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.0);
keyLight.position.set(0.55, 0.98, 1.05);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 0.1;
keyLight.shadow.camera.far = 3.2;
const sc = 0.56;
keyLight.shadow.camera.left = -sc;
keyLight.shadow.camera.right = sc;
keyLight.shadow.camera.top = sc;
keyLight.shadow.camera.bottom = -sc;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xdce8ff, 0.85);
fillLight.position.set(-0.72, 0.55, 0.78);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xffd272, 1.5);
rimLight.position.set(-0.18, 0.72, -0.82);
scene.add(rimLight);

const spotAccent = new THREE.SpotLight(0xffdf8e, 1.4, 3.2, Math.PI / 4.4, 0.55, 1.2);
spotAccent.position.set(0, 1.18, 0.36);
scene.add(spotAccent);

const LIGHTING_PRESETS = {
  hall: {
    exposure: 1.05,
    envIntensity: 0.72,
    hemi: { sky: 0xfff5e4, ground: 0x2a1418, intensity: 0.78 },
    key: { color: 0xfff5e4, intensity: 2.0, pos: [0.55, 0.98, 1.05] },
    fill: { color: 0xdfe8ff, intensity: 0.85, pos: [-0.72, 0.55, 0.78] },
    rim: { color: 0xffd272, intensity: 1.55, pos: [-0.18, 0.72, -0.82] },
    spot: 1.4,
    shadowOpacity: 0.32,
  },
  fisht: {
    exposure: 1.10,
    envIntensity: 0.45,
    hemi: { sky: 0x8bb6ff, ground: 0x160508, intensity: 0.48 },
    key: { color: 0xfff3d8, intensity: 2.6, pos: [0.42, 1.14, 0.86] },
    fill: { color: 0xc83a46, intensity: 0.95, pos: [-0.75, 0.44, 0.58] },
    rim: { color: 0xffcf54, intensity: 2.3, pos: [-0.24, 0.58, -0.82] },
    spot: 3.4,
    shadowOpacity: 0.48,
  },
  studio: {
    exposure: 1.04,
    envIntensity: 0.86,
    hemi: { sky: 0xffffff, ground: 0x5c6472, intensity: 1.08 },
    key: { color: 0xfffaf2, intensity: 1.9, pos: [0.62, 1.0, 0.95] },
    fill: { color: 0xdce8ff, intensity: 1.05, pos: [-0.75, 0.5, 0.75] },
    rim: { color: 0xfff2dc, intensity: 1.05, pos: [0.1, 0.68, -0.78] },
    spot: 0.0,
    shadowOpacity: 0.22,
  },
};

function applyLightingPreset(name) {
  const p = LIGHTING_PRESETS[name];
  if (!p) return;
  activePreset = name;
  document.body.dataset.preset = name;

  renderer.toneMappingExposure = p.exposure;
  scene.environmentIntensity = p.envIntensity;

  hemiLight.color.setHex(p.hemi.sky);
  hemiLight.groundColor.setHex(p.hemi.ground);
  hemiLight.intensity = p.hemi.intensity;

  keyLight.color.setHex(p.key.color);
  keyLight.intensity = p.key.intensity;
  keyLight.position.set(...p.key.pos);

  fillLight.color.setHex(p.fill.color);
  fillLight.intensity = p.fill.intensity;
  fillLight.position.set(...p.fill.pos);

  rimLight.color.setHex(p.rim.color);
  rimLight.intensity = p.rim.intensity;
  rimLight.position.set(...p.rim.pos);

  spotAccent.intensity = p.spot;
  shadowPlane.material.opacity = p.shadowOpacity;

  hall.setPreset(name);
  document.querySelectorAll("[data-light]").forEach((btn) => btn.classList.toggle("active", btn.dataset.light === name));
}

applyLightingPreset("hall");

let animState = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toastEl.classList.remove("show"), 2400);
}

function getCameraPresets() {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const isDual = activeMode === "dual";
  const baseD = isDual ? (aspect < 0.85 ? 1.55 : 1.18) : (aspect < 0.85 ? 1.18 : 0.96);
  const cy = 0.295;
  const t = new THREE.Vector3(0, cy, 0);
  return {
    front: { pos: new THREE.Vector3(0, cy + 0.06, baseD * 1.04), target: t },
    back: { pos: new THREE.Vector3(0, cy + 0.06, -baseD * 0.92), target: t },
    left: { pos: new THREE.Vector3(-baseD * 0.96, cy + 0.06, 0.14), target: t },
    right: { pos: new THREE.Vector3(baseD * 0.96, cy + 0.06, 0.14), target: t },
    top: { pos: new THREE.Vector3(0, cy + baseD * 0.94, baseD * 0.36), target: t },
    closeup: { pos: new THREE.Vector3(0, cy + 0.02, isDual ? 0.82 : 0.62), target: new THREE.Vector3(0, cy + 0.015, 0) },
    reset: { pos: new THREE.Vector3(isDual ? 0.18 : 0.24, cy + 0.16, baseD * 1.10), target: new THREE.Vector3(0, cy + 0.02, -0.04) },
  };
}

function goToCameraPreset(key, instant = false) {
  const preset = getCameraPresets()[key];
  if (!preset) return;
  if (instant) {
    camera.position.copy(preset.pos);
    controls.target.copy(preset.target);
    controls.update();
  } else {
    animState = {
      startPos: camera.position.clone(),
      endPos: preset.pos.clone(),
      startTarget: controls.target.clone(),
      endTarget: preset.target.clone(),
      startTime: performance.now(),
      duration: 550,
    };
  }
  document.querySelectorAll("[data-cam]").forEach((btn) => btn.classList.toggle("active", btn.dataset.cam === key));
}

function setDisplayMode(mode, initial = false) {
  activeMode = mode;
  posterStage.setMode(mode);
  const meta = posterStage.getModeMeta(mode);
  statRes.textContent = meta.res;
  statMode.textContent = meta.label;
  document.querySelectorAll("[data-mode]").forEach((btn) => btn.classList.toggle("active", btn.dataset.mode === mode));
  goToCameraPreset(mode === "dual" ? "front" : "reset", initial);
  if (!initial) {
    showToast(`已切换陈列：「${meta.label}」`);
  }
}

// Wireframe toggle across monument meshes
function setWireframe(enabled) {
  wireframeOn = enabled;
  posterStage.group.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    obj.material.wireframe = enabled;
    obj.material.needsUpdate = true;
  });
}

// Fullscreen HD Poster Lightbox
function openLightbox(posterKey) {
  const key = POSTER_META[posterKey] ? posterKey : (activeMode === "freekick" ? "freekick" : "siuuu");
  const info = POSTER_META[key];
  lightboxImg.src = info.src;
  lightboxTitle.textContent = info.title;
  lightboxStory.textContent = info.story;
  lightboxDownload.href = info.src;
  lightboxDownload.download = info.downloadName;
  document.querySelectorAll("[data-lb-poster]").forEach((b) => b.classList.toggle("active", b.dataset.lbPoster === key));
  posterLightbox.classList.add("open");
  posterLightbox.setAttribute("aria-hidden", "false");
}

function closeLightbox() {
  posterLightbox.classList.remove("open");
  posterLightbox.setAttribute("aria-hidden", "true");
  tiltFrame.style.transform = "";
}

// Interactive 3D tilt & sheen inside lightbox
tiltFrame.addEventListener("pointermove", (e) => {
  const rect = tiltFrame.getBoundingClientRect();
  const px = (e.clientX - rect.left) / rect.width - 0.5;
  const py = (e.clientY - rect.top) / rect.height - 0.5;
  tiltFrame.style.transform = `perspective(1200px) rotateY(${(px * 12).toFixed(2)}deg) rotateX(${(-py * 10).toFixed(2)}deg) scale(1.015)`;
  tiltSheen.style.background = `radial-gradient(circle at ${(px + 0.5) * 100}% ${(py + 0.5) * 100}%, rgba(255,236,180,0.22) 0%, rgba(255,255,255,0) 58%)`;
});
tiltFrame.addEventListener("pointerleave", () => {
  tiltFrame.style.transform = "";
  tiltSheen.style.background = "none";
});

// Click 3D poster frame via Raycaster to open fullscreen lightbox
const raycaster = new THREE.Raycaster();
const pointerDown = new THREE.Vector2();
canvas.addEventListener("pointerdown", (e) => {
  pointerDown.set(e.clientX, e.clientY);
});
canvas.addEventListener("pointerup", (e) => {
  if (Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y) > 6) return;
  const rect = canvas.getBoundingClientRect();
  const ndc = new THREE.Vector2(
    ((e.clientX - rect.left) / rect.width) * 2 - 1,
    -((e.clientY - rect.top) / rect.height) * 2 + 1
  );
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(posterStage.getInteractiveMeshes(), false);
  if (hits.length > 0) {
    const key = hits[0].object.userData?.posterKey;
    if (key) openLightbox(key);
  }
});

// UI controls
document.querySelectorAll("[data-mode]").forEach((btn) => btn.addEventListener("click", () => setDisplayMode(btn.dataset.mode)));
document.querySelectorAll("[data-light]").forEach((btn) => btn.addEventListener("click", () => applyLightingPreset(btn.dataset.light)));
document.querySelectorAll("[data-cam]").forEach((btn) => btn.addEventListener("click", () => goToCameraPreset(btn.dataset.cam)));
document.querySelectorAll("[data-lb-poster]").forEach((btn) => btn.addEventListener("click", () => openLightbox(btn.dataset.lbPoster)));

toggleHall.addEventListener("change", () => hall.setVisible(toggleHall.checked));
toggleRotate.addEventListener("change", () => (controls.autoRotate = toggleRotate.checked));
rotateSpeedInput.addEventListener("input", () => {
  const v = Number(rotateSpeedInput.value);
  controls.autoRotateSpeed = v;
  speedValue.textContent = `${v.toFixed(1)}x`;
});
toggleWireframe.addEventListener("change", () => setWireframe(toggleWireframe.checked));

btnLightbox.addEventListener("click", () => openLightbox(activeMode === "freekick" ? "freekick" : "siuuu"));
btnLightboxClose.addEventListener("click", closeLightbox);
posterLightbox.addEventListener("click", (e) => {
  if (e.target === posterLightbox) closeLightbox();
});

btnHonors.addEventListener("click", () => honorsModal.classList.add("open"));
btnHonorsClose.addEventListener("click", () => honorsModal.classList.remove("open"));
honorsModal.addEventListener("click", (e) => {
  if (e.target === honorsModal) honorsModal.classList.remove("open");
});

document.querySelectorAll("[data-shot-bg]").forEach((btn) => {
  btn.addEventListener("click", () => {
    shotBgMode = btn.dataset.shotBg;
    document.querySelectorAll("[data-shot-bg]").forEach((b) => b.classList.toggle("active", b === btn));
  });
});

function captureScreenshot() {
  const w = renderer.domElement.width;
  const h = renderer.domElement.height;
  const prevShadow = shadowPlane.visible;
  const prevHall = hall.group.visible;

  if (shotBgMode === "transparent") {
    shadowPlane.visible = false;
    hall.setVisible(false);
    renderer.setClearColor(0x000000, 0);
    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL("image/png");
    shadowPlane.visible = prevShadow;
    hall.setVisible(prevHall);
    downloadDataUrl(dataUrl, `cr7_poster_${activeMode}_${activePreset}_transparent.png`);
    showToast("已导出透明背景展框高清 PNG");
    return;
  }

  renderer.render(scene, camera);
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const ctx = off.getContext("2d");
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.25, w * 0.05, w * 0.5, h * 0.45, Math.max(w, h) * 0.78);
  if (activePreset === "hall") {
    grad.addColorStop(0, "#4a2e16");
    grad.addColorStop(0.5, "#1a070b");
    grad.addColorStop(1, "#050204");
  } else if (activePreset === "fisht") {
    grad.addColorStop(0, "#4a121b");
    grad.addColorStop(0.5, "#121622");
    grad.addColorStop(1, "#030408");
  } else {
    grad.addColorStop(0, "#d6dbe2");
    grad.addColorStop(0.55, "#7d8694");
    grad.addColorStop(1, "#242934");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(renderer.domElement, 0, 0, w, h);
  downloadDataUrl(off.toDataURL("image/png"), `cr7_poster_${activeMode}_${activePreset}.png`);
  showToast("已导出当前背景展厅高清 PNG");
}

function downloadDataUrl(url, filename) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

btnScreenshot.addEventListener("click", captureScreenshot);

// Mobile drawer
function setMobileDrawerOpen(open) {
  controlsPanel.classList.toggle("open", open);
  mobileToggleBtn.classList.toggle("is-hidden", open);
  mobileToggleBtn.setAttribute("aria-expanded", String(open));
}
mobileToggleBtn.addEventListener("click", () => setMobileDrawerOpen(true));
mobileCloseBtn.addEventListener("click", () => setMobileDrawerOpen(false));

window.addEventListener("keydown", (e) => {
  if (e.key === "r" || e.key === "R") goToCameraPreset("reset");
  else if (e.key === "1") setDisplayMode("siuuu");
  else if (e.key === "2") setDisplayMode("freekick");
  else if (e.key === "3") setDisplayMode("dual");
  else if (e.key === "Escape") {
    closeLightbox();
    honorsModal.classList.remove("open");
    setMobileDrawerOpen(false);
  }
});

window.addEventListener("resize", () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// Boot cleanly once both posters load
progressBar.style.width = "55%";
setDisplayMode("siuuu", true);
posterStage.readyPromise.then(() => {
  progressBar.style.width = "100%";
  loadingStatus.textContent = "展厅就绪！";
  setTimeout(() => loadingOverlay.classList.add("hidden"), 200);
});

const clock = new THREE.Clock();
function animate(now) {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();
  hall.update(elapsed);
  posterStage.update(elapsed);

  if (animState) {
    const t = Math.min(1, (now - animState.startTime) / animState.duration);
    const ease = 1 - Math.pow(1 - t, 3);
    camera.position.lerpVectors(animState.startPos, animState.endPos, ease);
    controls.target.lerpVectors(animState.startTarget, animState.endTarget, ease);
    if (t >= 1) animState = null;
  }

  controls.update();
  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
