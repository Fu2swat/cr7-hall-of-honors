import * as THREE from "three";

/**
 * Luxury 3D Museum Crystal-Glass & 18K Brushed-Gold Poster Display Monument
 * Supports 3 smooth animated display modes inside the CR7 PBR Hall of Honors:
 *   - 'siuuu'    : Single hero frame center stage
 *   - 'freekick' : Single hero frame center stage
 *   - 'dual'     : Side-by-side V-gallery collector diptych on widened pedestal
 */

function makeRearPlateTexture(title, subtitle, edition) {
  const w = 768;
  const h = 1024;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#2a060b");
  bg.addColorStop(0.5, "#180408");
  bg.addColorStop(1, "#22050a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#f0c040";
  ctx.lineWidth = 6;
  ctx.strokeRect(32, 32, w - 64, h - 64);
  ctx.strokeStyle = "rgba(240,192,64,0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, w - 96, h - 96);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(240,192,64,0.10)";
  ctx.font = `900 420px Georgia, serif`;
  ctx.fillText("7", w / 2, h * 0.44);

  ctx.fillStyle = "#ffe594";
  ctx.font = `800 40px Georgia, serif`;
  ctx.fillText("CRISTIANO RONALDO", w / 2, h * 0.36);

  ctx.fillStyle = "#f0c040";
  ctx.font = `700 24px "Segoe UI", sans-serif`;
  ctx.fillText(title, w / 2, h * 0.44);

  ctx.fillStyle = "rgba(235, 224, 210, 0.78)";
  ctx.font = `600 20px "Segoe UI", sans-serif`;
  ctx.fillText(subtitle, w / 2, h * 0.50);

  ctx.strokeStyle = "#d9ad3c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 140, h * 0.57);
  ctx.lineTo(w / 2 + 140, h * 0.57);
  ctx.stroke();

  ctx.fillStyle = "#ffe594";
  ctx.font = `700 22px Georgia, serif`;
  ctx.fillText(edition, w / 2, h * 0.63);

  ctx.fillStyle = "rgba(240,192,64,0.7)";
  ctx.font = `600 18px "Segoe UI", sans-serif`;
  ctx.fillText("CR7 HALL OF HONORS · OFFICIAL ARCHIVE", w / 2, h * 0.69);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makePlinthPlaqueTexture(text) {
  const w = 1024;
  const h = 192;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#160609";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#f0c040";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffe594";
  ctx.font = `800 44px Georgia, serif`;
  ctx.fillText(text, w / 2, h / 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function buildPosterStage(scene, maxAniso = 4) {
  const group = new THREE.Group();
  group.name = "CR7_Poster_Monument";

  const texLoader = new THREE.TextureLoader();

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6bb46,
    metalness: 0.94,
    roughness: 0.24,
    clearcoat: 0.35,
    clearcoatRoughness: 0.16,
    envMapIntensity: 1.65,
  });

  const darkStoneMat = new THREE.MeshPhysicalMaterial({
    color: 0x161419,
    metalness: 0.16,
    roughness: 0.38,
    clearcoat: 0.4,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.1,
  });

  const crimsonVelvetMat = new THREE.MeshStandardMaterial({
    color: 0x420810,
    metalness: 0.12,
    roughness: 0.82,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fcff,
    metalness: 0.0,
    roughness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    ior: 1.52,
    reflectivity: 0.85,
    transparent: true,
    opacity: 0.065,
    depthWrite: false,
  });

  const warmStripMat = new THREE.MeshBasicMaterial({
    color: 0xffe096,
    transparent: true,
    opacity: 0.85,
  });

  // Shared museum base plinth (scales X cleanly between single & dual mode)
  const plinthGroup = new THREE.Group();
  const baseBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.046, 0.16), darkStoneMat);
  baseBody.position.y = 0.023;
  baseBody.castShadow = true;
  baseBody.receiveShadow = true;
  plinthGroup.add(baseBody);

  const botGlow = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.006, 0.145), warmStripMat);
  botGlow.position.y = 0.003;
  plinthGroup.add(botGlow);

  const topBrass = new THREE.Mesh(new THREE.BoxGeometry(0.478, 0.008, 0.174), goldMat);
  topBrass.position.y = 0.048;
  plinthGroup.add(topBrass);

  const upperStep = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.018, 0.12), darkStoneMat);
  upperStep.position.y = 0.061;
  upperStep.castShadow = true;
  plinthGroup.add(upperStep);

  // Subtle front LED uplight bar aimed at the poster bottom
  const uplightBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.004, 0.010), warmStripMat);
  uplightBar.position.set(0, 0.071, 0.046);
  plinthGroup.add(uplightBar);

  group.add(plinthGroup);

  // Front museum plinth nameplate
  const plaqueTextures = {
    siuuu: makePlinthPlaqueTexture("EDITION 01/02 · SIUUU! · RUSSIA 2018"),
    freekick: makePlinthPlaqueTexture("EDITION 02/02 · 88' FREE KICK · SOCHI 2018"),
    dual: makePlinthPlaqueTexture("CRISTIANO RONALDO #7 · RUSSIA 2018 DIPTYCH"),
  };
  const plinthPlaqueMat = new THREE.MeshStandardMaterial({
    map: plaqueTextures.siuuu,
    roughness: 0.56,
    metalness: 0.25,
    envMapIntensity: 0.45,
  });
  const plinthPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.030, 0.004), plinthPlaqueMat);
  plinthPlaque.position.set(0, 0.024, 0.082);
  group.add(plinthPlaque);

  // Poster frame builder (3:4 collector aspect ratio)
  const PW = 0.315;
  const PH = 0.420;
  const frameDepth = 0.024;
  const frameBorder = 0.016;
  const interactiveMeshes = [];

  let loadedCount = 0;
  let resolveReady;
  const readyPromise = new Promise((r) => {
    resolveReady = r;
  });

  function createPosterFrame(key, url, title, subtitle, edition) {
    const fg = new THREE.Group();
    fg.userData = { posterKey: key };

    // Two slim brushed-gold mounting stanchions connecting frame to pedestal
    for (const sx of [-0.095, 0.095]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.042, 16), goldMat);
      post.position.set(sx, 0.090, 0);
      post.castShadow = true;
      fg.add(post);
    }

    const frameCenterY = 0.070 + 0.032 + PH * 0.5;
    const body = new THREE.Group();
    body.position.y = frameCenterY;

    // Main outer 18K gold frame box (4 beveled rails around poster)
    const outerW = PW + frameBorder * 2;
    const outerH = PH + frameBorder * 2;

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(outerW, frameBorder, frameDepth), goldMat);
    topRail.position.y = PH * 0.5 + frameBorder * 0.5;
    topRail.castShadow = true;
    body.add(topRail);

    const botRail = new THREE.Mesh(new THREE.BoxGeometry(outerW, frameBorder, frameDepth), goldMat);
    botRail.position.y = -(PH * 0.5 + frameBorder * 0.5);
    botRail.castShadow = true;
    body.add(botRail);

    const leftRail = new THREE.Mesh(new THREE.BoxGeometry(frameBorder, PH, frameDepth), goldMat);
    leftRail.position.x = -(PW * 0.5 + frameBorder * 0.5);
    leftRail.castShadow = true;
    body.add(leftRail);

    const rightRail = new THREE.Mesh(new THREE.BoxGeometry(frameBorder, PH, frameDepth), goldMat);
    rightRail.position.x = PW * 0.5 + frameBorder * 0.5;
    rightRail.castShadow = true;
    body.add(rightRail);

    // Deep crimson inner mat backing core
    const backingCore = new THREE.Mesh(new THREE.BoxGeometry(PW + 0.006, PH + 0.006, frameDepth - 0.008), crimsonVelvetMat);
    body.add(backingCore);

    // Satin museum print poster face
    const tex = texLoader.load(
      url,
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        loadedCount += 1;
        if (loadedCount >= 2) resolveReady();
      },
      undefined,
      () => {
        loadedCount += 1;
        if (loadedCount >= 2) resolveReady();
      }
    );
    const posterMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.42,
      metalness: 0.04,
      envMapIntensity: 0.55,
    });
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), posterMat);
    artMesh.position.z = frameDepth * 0.5 - 0.0035;
    artMesh.userData = { posterKey: key };
    body.add(artMesh);
    interactiveMeshes.push(artMesh);

    // Ultra-clear low-iron museum crystal glass front pane
    const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(PW + 0.002, PH + 0.002), glassMat);
    glassPane.position.z = frameDepth * 0.5 + 0.001;
    body.add(glassPane);

    // Engraved dark-crimson & gold rear collector backing plate (for 360° orbit!)
    const rearMat = new THREE.MeshStandardMaterial({
      map: makeRearPlateTexture(title, subtitle, edition),
      roughness: 0.52,
      metalness: 0.25,
      envMapIntensity: 0.5,
    });
    const rearPlate = new THREE.Mesh(new THREE.PlaneGeometry(PW + 0.002, PH + 0.002), rearMat);
    rearPlate.rotation.y = Math.PI;
    rearPlate.position.z = -(frameDepth * 0.5 - 0.002);
    body.add(rearPlate);

    // Gentle upward easel tilt (4° back for natural museum viewing)
    body.rotation.x = -0.04;
    fg.add(body);
    return fg;
  }

  const frameSiuuu = createPosterFrame(
    "siuuu",
    "./posters/poster_siuuu.png",
    "SIUUU! · ICONIC CELEBRATION",
    "PORTUGAL 3–3 SPAIN · 15 JUNE 2018",
    "EDITION 01 / 02"
  );
  const frameFreekick = createPosterFrame(
    "freekick",
    "./posters/poster_freekick.png",
    "88' FREE KICK · ICE IN THE VEINS",
    "PORTUGAL 3–3 SPAIN · 15 JUNE 2018",
    "EDITION 02 / 02"
  );

  group.add(frameSiuuu);
  group.add(frameFreekick);
  scene.add(group);

  // Smooth animated targets
  let activeMode = "siuuu";
  const targets = {
    plinthScaleX: 1.0,
    s: { x: 0, z: 0, rotY: 0, scale: 1.0, visible: true },
    f: { x: 0, z: -0.08, rotY: Math.PI, scale: 0.01, visible: false },
  };

  function setMode(mode) {
    activeMode = mode;
    plinthPlaqueMat.map = plaqueTextures[mode] || plaqueTextures.siuuu;
    plinthPlaqueMat.needsUpdate = true;

    if (mode === "siuuu") {
      targets.plinthScaleX = 1.0;
      targets.s = { x: 0, z: 0, rotY: 0, scale: 1.0, visible: true };
      targets.f = { x: 0.08, z: -0.08, rotY: 0, scale: 0.01, visible: false };
    } else if (mode === "freekick") {
      targets.plinthScaleX = 1.0;
      targets.s = { x: -0.08, z: -0.08, rotY: 0, scale: 0.01, visible: false };
      targets.f = { x: 0, z: 0, rotY: 0, scale: 1.0, visible: true };
    } else {
      // Side-by-side V-gallery collector diptych
      targets.plinthScaleX = 1.72;
      targets.s = { x: -0.195, z: 0.01, rotY: 0.19, scale: 0.96, visible: true };
      targets.f = { x: 0.195, z: 0.01, rotY: -0.19, scale: 0.96, visible: true };
    }
  }

  function applyLerp(fg, tgt, alpha) {
    fg.position.x = THREE.MathUtils.lerp(fg.position.x, tgt.x, alpha);
    fg.position.z = THREE.MathUtils.lerp(fg.position.z, tgt.z, alpha);
    fg.rotation.y = THREE.MathUtils.lerp(fg.rotation.y, tgt.rotY, alpha);
    const ns = THREE.MathUtils.lerp(fg.scale.x, tgt.scale, alpha);
    fg.scale.setScalar(ns);
    fg.visible = ns > 0.05 || tgt.visible;
  }

  // Snap initial pose
  setMode("siuuu");
  frameFreekick.visible = false;
  frameFreekick.scale.setScalar(0.01);

  function update(elapsedSec) {
    const a = 0.12;
    plinthGroup.scale.x = THREE.MathUtils.lerp(plinthGroup.scale.x, targets.plinthScaleX, a);
    applyLerp(frameSiuuu, targets.s, a);
    applyLerp(frameFreekick, targets.f, a);
    // Subtle alive museum LED breathing pulse
    warmStripMat.opacity = 0.78 + Math.sin(elapsedSec * 1.4) * 0.08;
  }

  function getInteractiveMeshes() {
    return interactiveMeshes.filter((m) => m.parent?.parent?.visible);
  }

  function getModeMeta(mode) {
    if (mode === "siuuu") return { label: "SIUUU! 绝杀海报", res: "1440×1920", posterKey: "siuuu" };
    if (mode === "freekick") return { label: "88' 任意球海报", res: "1440×1920", posterKey: "freekick" };
    return { label: "双幅并列鉴赏", res: "2× 1440×1920", posterKey: "siuuu" };
  }

  return { group, setMode, update, getInteractiveMeshes, getModeMeta, readyPromise };
}
