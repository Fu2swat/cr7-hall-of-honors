import * as THREE from "three";
import { mergeVertices } from "./vendor/BufferGeometryUtils.js";

/**
 * Procedural 3D CR7 Hall of Honors (荣誉殿堂) — Museum-Grade PBR Edition
 * Zero external CDN dependencies — inspired by Museu CR7 & Bernabéu Trophy Rotunda.
 *
 * Full PBR material triplets (offline Canvas2D + tangent-space normal maps):
 *  - Nero Marquina polished marble floor (albedo + roughness + normal, clearcoat 0.92)
 *  - Honed dark stone monolith plinths & curved colonnade wall
 *  - 18-flute concave obsidian marble columns with stepped brushed-brass capitals
 *  - Directional brushed-brass & lathe-spun sterling silver micro-grain PBR
 *  - Authentic cubic pyrite parallel growth striations (42 interlocking crystals)
 *  - Welded smooth 32-panel sculpted 18K gold Ballon d'Or spheres + year plaques
 *  - Ribbon-handle 64-segment UCL Big Ears, Delaunay Amphora, Spiral Nations League,
 *    laced Golden Shoes & 6-pillar Classic FIFA Club World Cups
 */

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTex(canvas, isColor = false, aniso = 4, repeat = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = aniso;
  return tex;
}

function heightToNormalCanvas(height, size, strength = 2.0) {
  const c = makeCanvas(size, size);
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (height[y * size + xp] - height[y * size + xm]) * strength;
      const dy = (height[yp * size + x] - height[ym * size + x]) * strength;
      const nz = 1.0;
      const inv = 1.0 / Math.sqrt(dx * dx + dy * dy + nz * nz);
      const i = (y * size + x) * 4;
      d[i + 0] = Math.round(((-dx * inv) * 0.5 + 0.5) * 255);
      d[i + 1] = Math.round(((dy * inv) * 0.5 + 0.5) * 255);
      d[i + 2] = Math.round(((nz * inv) * 0.5 + 0.5) * 255);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/** 1. Polished Nero Marquina Marble Floor PBR Triplet (1024px) */
function makeNeroMarquinaFloorPBR(aniso) {
  const s = 1024;
  const cc = makeCanvas(s, s);
  const cctx = cc.getContext("2d");
  const rc = makeCanvas(s, s);
  const rctx = rc.getContext("2d");

  // Glossy obsidian marble base
  const g = cctx.createRadialGradient(s / 2, s / 2, 20, s / 2, s / 2, s * 0.54);
  g.addColorStop(0, "#1c181d");
  g.addColorStop(0.5, "#100e13");
  g.addColorStop(1, "#060508");
  cctx.fillStyle = g;
  cctx.fillRect(0, 0, s, s);

  rctx.fillStyle = "rgb(28,28,28)"; // ~0.11 mirror-polished dark stone
  rctx.fillRect(0, 0, s, s);

  const height = new Float32Array(s * s);
  height.fill(0.55);

  // Calcite & gold veins (slightly rougher satin sheen than surrounding polished marble)
  for (let i = 0; i < 42; i++) {
    const isGold = i % 3 === 0;
    const lw = isGold ? 1.8 : 1.0 + (i % 3) * 0.7;
    cctx.strokeStyle = isGold ? "rgba(222, 182, 78, 0.24)" : "rgba(220, 224, 232, 0.14)";
    cctx.lineWidth = lw;
    rctx.strokeStyle = isGold ? "rgb(95,95,95)" : "rgb(78,78,78)";
    rctx.lineWidth = lw + 1.2;

    cctx.beginPath();
    rctx.beginPath();
    let x = (i * 197) % s;
    let y = (i * 131) % s;
    cctx.moveTo(x, y);
    rctx.moveTo(x, y);
    for (let st = 0; st < 16; st++) {
      x += Math.cos(i * 0.7 + st * 0.58) * 56 + (st % 2 === 0 ? 18 : -12);
      y += Math.sin(i * 1.1 + st * 0.48) * 44;
      cctx.lineTo(x, y);
      rctx.lineTo(x, y);
    }
    cctx.stroke();
    rctx.stroke();
  }

  // Subtle recessed radial architectural stone seams
  cctx.strokeStyle = "rgba(0,0,0,0.65)";
  cctx.lineWidth = 3;
  rctx.strokeStyle = "rgb(190,190,190)";
  rctx.lineWidth = 4;
  for (const rad of [140, 260, 385, 480]) {
    cctx.beginPath();
    cctx.arc(s / 2, s / 2, rad, 0, Math.PI * 2);
    cctx.stroke();
    rctx.beginPath();
    rctx.arc(s / 2, s / 2, rad, 0, Math.PI * 2);
    rctx.stroke();
  }

  // Engrave radial grooves into height buffer for normal map
  for (let y = 0; y < s; y++) {
    const dy = y - s / 2;
    for (let x = 0; x < s; x++) {
      const dx = x - s / 2;
      const dist = Math.sqrt(dx * dx + dy * dy);
      let h = 0.55 + Math.sin(x * 0.03) * Math.cos(y * 0.03) * 0.03;
      for (const rad of [140, 260, 385, 480]) {
        if (Math.abs(dist - rad) < 2.2) h -= 0.25;
      }
      height[y * s + x] = h;
    }
  }
  const nc = heightToNormalCanvas(height, s, 1.8);

  return {
    map: finalizeTex(cc, true, aniso, 1),
    roughnessMap: finalizeTex(rc, false, aniso, 1),
    normalMap: finalizeTex(nc, false, aniso, 1),
  };
}

/** 2. Directional Brushed Metal PBR (512px) */
function makeBrushedMetalPBR(aniso, baseRough = 0.26, spread = 0.14) {
  const s = 512;
  const rc = makeCanvas(s, s);
  const rctx = rc.getContext("2d");
  const height = new Float32Array(s * s);
  for (let y = 0; y < s; y++) {
    const row = Math.sin(y * 12.9898) * 43758.5453;
    const rn = (row - Math.floor(row)) - 0.5;
    for (let x = 0; x < s; x++) {
      const micro = Math.sin(x * 0.07 + y * 0.3) * 0.25;
      const v = rn * 0.75 + micro * 0.25;
      height[y * s + x] = 0.5 + v * 0.22;
      const rVal = Math.round(Math.min(1, Math.max(0.08, baseRough + v * spread)) * 255);
      rctx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rctx.fillRect(x, y, 1, 1);
    }
  }
  const nc = heightToNormalCanvas(height, s, 1.4);
  return {
    roughnessMap: finalizeTex(rc, false, aniso, 2),
    normalMap: finalizeTex(nc, false, aniso, 2),
  };
}

/** 3. Cubic Pyrite Parallel Growth Striations PBR (512px) */
function makePyriteStriationPBR(aniso) {
  const s = 512;
  const rc = makeCanvas(s, s);
  const rctx = rc.getContext("2d");
  const height = new Float32Array(s * s);
  for (let y = 0; y < s; y++) {
    // Signature parallel stepped striations of natural iron pyrite crystals
    const ridge = Math.sin(y * 0.55) * 0.5 + Math.sin(y * 1.42) * 0.3 + Math.sin(y * 3.1) * 0.2;
    const rVal = Math.round(Math.min(1, Math.max(0.14, 0.26 + ridge * 0.14)) * 255);
    rctx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
    rctx.fillRect(0, y, s, 1);
    for (let x = 0; x < s; x++) {
      height[y * s + x] = 0.5 + ridge * 0.35 + Math.sin(x * 0.08 + y * 0.1) * 0.04;
    }
  }
  const nc = heightToNormalCanvas(height, s, 3.2);
  return {
    roughnessMap: finalizeTex(rc, false, aniso, 1),
    normalMap: finalizeTex(nc, false, aniso, 1),
  };
}

/** 4. Honed Dark Stone Monolith PBR (512px organic micro-grain, zero diagonal grid tiling) */
function makeDarkStoneMonolithPBR(aniso) {
  const s = 512;
  const cc = makeCanvas(s, s);
  const cctx = cc.getContext("2d");
  const rc = makeCanvas(s, s);
  const rctx = rc.getContext("2d");
  const height = new Float32Array(s * s);

  const img = cctx.createImageData(s, s);
  const rimg = rctx.createImageData(s, s);
  const hash = (a, b) => {
    const t = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
    return t - Math.floor(t);
  };
  const smoothNoise = (x, y, freq) => {
    const fx = x * freq;
    const fy = y * freq;
    const ix = Math.floor(fx);
    const iy = Math.floor(fy);
    const tx = fx - ix;
    const ty = fy - iy;
    const sx = tx * tx * (3 - 2 * tx);
    const sy = ty * ty * (3 - 2 * ty);
    const n00 = hash(ix, iy);
    const n10 = hash(ix + 1, iy);
    const n01 = hash(ix, iy + 1);
    const n11 = hash(ix + 1, iy + 1);
    return (n00 * (1 - sx) + n10 * sx) * (1 - sy) + (n01 * (1 - sx) + n11 * sx) * sy;
  };
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const fbm =
        smoothNoise(x, y, 0.015) * 0.50 +
        smoothNoise(x, y, 0.045) * 0.30 +
        smoothNoise(x, y, 0.140) * 0.20;
      const g = Math.max(12, Math.min(34, 15 + fbm * 16));
      const i = (y * s + x) * 4;
      img.data[i + 0] = g + 1;
      img.data[i + 1] = g;
      img.data[i + 2] = g + 2;
      img.data[i + 3] = 255;

      const rv = Math.round(Math.min(235, Math.max(135, 165 + (fbm - 0.5) * 58)));
      rimg.data[i + 0] = rv;
      rimg.data[i + 1] = rv;
      rimg.data[i + 2] = rv;
      rimg.data[i + 3] = 255;

      height[y * s + x] = 0.5 + (fbm - 0.5) * 0.12;
    }
  }
  cctx.putImageData(img, 0, 0);
  rctx.putImageData(rimg, 0, 0);
  const nc = heightToNormalCanvas(height, s, 0.65);
  return {
    map: finalizeTex(cc, true, aniso, 1),
    roughnessMap: finalizeTex(rc, false, aniso, 1),
    normalMap: finalizeTex(nc, false, aniso, 1),
  };
}

function makePlaqueTexture(title, subtitle, detail = "", accent = "#f0c040", w = 1024, h = 256) {
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#19070a");
  bg.addColorStop(0.5, "#11090c");
  bg.addColorStop(1, "#180a0b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.strokeStyle = "rgba(240,192,64,0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, w - 44, h - 44);

  ctx.fillStyle = accent;
  for (const [cx, cy] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7);
    ctx.lineTo(cx + 7, cy);
    ctx.lineTo(cx, cy + 7);
    ctx.lineTo(cx - 7, cy);
    ctx.closePath();
    ctx.fill();
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffe594";
  ctx.font = `800 ${Math.round(h * 0.28)}px Georgia, "Times New Roman", serif`;
  ctx.fillText(title, w / 2, detail ? h * 0.34 : h * 0.41);
  ctx.fillStyle = accent;
  ctx.font = `700 ${Math.round(h * 0.145)}px "Segoe UI", "Microsoft YaHei UI", sans-serif`;
  ctx.fillText(subtitle, w / 2, detail ? h * 0.63 : h * 0.72);
  if (detail) {
    ctx.fillStyle = "rgba(235, 228, 212, 0.80)";
    ctx.font = `600 ${Math.round(h * 0.105)}px "Segoe UI", sans-serif`;
    ctx.fillText(detail, w / 2, h * 0.82);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeMottoBannerTexture() {
  const w = 1536;
  const h = 192;
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(18, 6, 9, 0.96)";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#f0c040";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(20, 14);
  ctx.lineTo(w - 20, 14);
  ctx.moveTo(20, h - 14);
  ctx.lineTo(w - 20, h - 14);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffe596";
  ctx.font = `italic 700 44px Georgia, "Times New Roman", serif`;
  ctx.fillText('"TALENT WITHOUT WORKING HARD IS NOTHING."', w / 2, 78);
  ctx.fillStyle = "rgba(240, 192, 64, 0.85)";
  ctx.font = `700 26px "Segoe UI", "Microsoft YaHei UI", sans-serif`;
  ctx.fillText("CRISTIANO RONALDO · HALL OF HONORS · 2002–2026", w / 2, 134);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeYearPlaqueTexture(year) {
  const w = 512;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, "#1c1208");
  grad.addColorStop(0.5, "#110a04");
  grad.addColorStop(1, "#1e1509");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#f0c040";
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, w - 24, h - 24);
  ctx.strokeStyle = "#b38422";
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, w - 52, h - 52);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f0c040";
  ctx.font = `700 42px Georgia, "Times New Roman", serif`;
  ctx.fillText("BALLON D'OR", w / 2, 86);
  ctx.fillStyle = "#ffe99a";
  ctx.font = `900 96px Georgia, "Times New Roman", serif`;
  ctx.fillText(String(year), w / 2, 174);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function getTruncatedIcosahedronPanels() {
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1,  phi, 0], [ 1,  phi, 0], [-1, -phi, 0], [ 1, -phi, 0],
    [ 0, -1,  phi], [ 0,  1,  phi], [ 0, -1, -phi], [ 0,  1, -phi],
    [ phi, 0, -1], [ phi, 0,  1], [-phi, 0, -1], [-phi, 0,  1],
  ].map((v) => new THREE.Vector3(v[0], v[1], v[2]).normalize());
  const faces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];
  const panels = [];
  for (const v of rawVerts) panels.push({ dir: v, weight: 1.012 });
  for (const [a, b, c] of faces) {
    panels.push({
      dir: new THREE.Vector3().add(rawVerts[a]).add(rawVerts[b]).add(rawVerts[c]).normalize(),
      weight: 1.0,
    });
  }
  return panels;
}

const BALLON_PANELS = getTruncatedIcosahedronPanels();

function createMaterials(aniso) {
  const brushedGoldPBR = makeBrushedMetalPBR(aniso, 0.24, 0.16);
  const sterlingPBR = makeBrushedMetalPBR(aniso, 0.14, 0.12);
  const pyritePBR = makePyriteStriationPBR(aniso);
  const stonePBR = makeDarkStoneMonolithPBR(aniso);

  return {
    silver: new THREE.MeshPhysicalMaterial({
      color: 0xeef3f8,
      metalness: 0.98,
      roughness: 0.14,
      roughnessMap: sterlingPBR.roughnessMap,
      normalMap: sterlingPBR.normalMap,
      normalScale: new THREE.Vector2(0.18, 0.18),
      clearcoat: 0.35,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.9,
    }),
    silverBright: new THREE.MeshPhysicalMaterial({
      color: 0xf7f9fc,
      metalness: 0.99,
      roughness: 0.08,
      clearcoat: 0.5,
      clearcoatRoughness: 0.08,
      envMapIntensity: 2.1,
    }),
    ballonGold: new THREE.MeshPhysicalMaterial({
      color: 0xffd562,
      vertexColors: true,
      metalness: 0.99,
      roughness: 0.12,
      clearcoat: 0.72,
      clearcoatRoughness: 0.07,
      envMapIntensity: 2.25,
    }),
    goldSmooth: new THREE.MeshPhysicalMaterial({
      color: 0xf4c447,
      metalness: 0.97,
      roughness: 0.14,
      roughnessMap: brushedGoldPBR.roughnessMap,
      normalMap: brushedGoldPBR.normalMap,
      normalScale: new THREE.Vector2(0.14, 0.14),
      clearcoat: 0.45,
      clearcoatRoughness: 0.10,
      envMapIntensity: 1.9,
    }),
    brushedGold: new THREE.MeshPhysicalMaterial({
      color: 0xdcb03c,
      metalness: 0.93,
      roughness: 0.28,
      roughnessMap: brushedGoldPBR.roughnessMap,
      normalMap: brushedGoldPBR.normalMap,
      normalScale: new THREE.Vector2(0.24, 0.24),
      envMapIntensity: 1.55,
    }),
    pyriteVariants: [
      new THREE.MeshPhysicalMaterial({
        color: 0xb99848,
        metalness: 0.96,
        roughness: 0.24,
        roughnessMap: pyritePBR.roughnessMap,
        normalMap: pyritePBR.normalMap,
        normalScale: new THREE.Vector2(0.42, 0.42),
        clearcoat: 0.45,
        clearcoatRoughness: 0.16,
        flatShading: true,
        envMapIntensity: 2.0,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0x8a6d30,
        metalness: 0.94,
        roughness: 0.32,
        roughnessMap: pyritePBR.roughnessMap,
        normalMap: pyritePBR.normalMap,
        normalScale: new THREE.Vector2(0.48, 0.48),
        clearcoat: 0.32,
        clearcoatRoughness: 0.22,
        flatShading: true,
        envMapIntensity: 1.7,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xd8b660,
        metalness: 0.97,
        roughness: 0.20,
        roughnessMap: pyritePBR.roughnessMap,
        normalMap: pyritePBR.normalMap,
        normalScale: new THREE.Vector2(0.36, 0.36),
        clearcoat: 0.55,
        clearcoatRoughness: 0.14,
        flatShading: true,
        envMapIntensity: 2.15,
      }),
    ],
    darkMarble: new THREE.MeshPhysicalMaterial({
      map: stonePBR.map,
      roughnessMap: stonePBR.roughnessMap,
      normalMap: stonePBR.normalMap,
      normalScale: new THREE.Vector2(0.28, 0.28),
      metalness: 0.14,
      roughness: 0.42,
      clearcoat: 0.35,
      clearcoatRoughness: 0.24,
      envMapIntensity: 1.0,
    }),
    obsidian: new THREE.MeshPhysicalMaterial({
      map: stonePBR.map,
      roughnessMap: stonePBR.roughnessMap,
      normalMap: stonePBR.normalMap,
      normalScale: new THREE.Vector2(0.32, 0.32),
      metalness: 0.16,
      roughness: 0.34,
      clearcoat: 0.45,
      clearcoatRoughness: 0.20,
      envMapIntensity: 1.1,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xf6fbff,
      metalness: 0.0,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.52,
      reflectivity: 0.9,
      transparent: true,
      opacity: 0.09,
      depthWrite: false,
      side: THREE.DoubleSide,
      envMapIntensity: 1.3,
    }),
    emeraldGlow: new THREE.MeshBasicMaterial({ color: 0x0b9952, transparent: true, opacity: 0.62 }),
    warmLed: new THREE.MeshBasicMaterial({ color: 0xffe09c }),
    coolLed: new THREE.MeshBasicMaterial({ color: 0xdfefff }),
  };
}

/** 1. UEFA Champions League "Big Ears" Trophy — 64-seg Lathe + Flat Swept Ribbon Handles */
function createRibbonHandle(curve, halfWidth, thickness, segments, mat) {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions = [];
  const indices = [];
  const rect = [
    [-halfWidth, -thickness],
    [ halfWidth, -thickness],
    [ halfWidth,  thickness],
    [-halfWidth,  thickness],
  ];
  for (let i = 0; i <= segments; i++) {
    const p = curve.getPointAt(i / segments);
    const n = frames.normals[i];
    const b = frames.binormals[i];
    for (const [rw, rt] of rect) {
      positions.push(
        p.x + n.x * rt + b.x * rw,
        p.y + n.y * rt + b.y * rw,
        p.z + n.z * rt + b.z * rw
      );
    }
    if (i < segments) {
      const a = i * 4;
      const c = (i + 1) * 4;
      for (let k = 0; k < 4; k++) {
        const kn = (k + 1) % 4;
        indices.push(a + k, a + kn, c + kn, a + k, c + kn, c + k);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function createUCLTrophy(mats) {
  const g = new THREE.Group();
  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.010, 48), mats.darkMarble);
  baseRing.position.y = 0.005;
  g.add(baseRing);

  const pts = [
    new THREE.Vector2(0.000, 0.010),
    new THREE.Vector2(0.036, 0.010),
    new THREE.Vector2(0.036, 0.020),
    new THREE.Vector2(0.028, 0.026),
    new THREE.Vector2(0.018, 0.036),
    new THREE.Vector2(0.022, 0.052),
    new THREE.Vector2(0.032, 0.080),
    new THREE.Vector2(0.034, 0.114),
    new THREE.Vector2(0.024, 0.140),
    new THREE.Vector2(0.026, 0.172),
    new THREE.Vector2(0.034, 0.214),
    new THREE.Vector2(0.038, 0.230),
    new THREE.Vector2(0.033, 0.230),
    new THREE.Vector2(0.022, 0.176),
    new THREE.Vector2(0.000, 0.174),
  ];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 64), mats.silver));

  // Decorative belly band
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.0335, 0.0018, 12, 48), mats.silverBright);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.104;
  g.add(band);

  for (const dir of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.029, 0.082, 0),
      new THREE.Vector3(dir * 0.064, 0.116, 0),
      new THREE.Vector3(dir * 0.075, 0.184, 0),
      new THREE.Vector3(dir * 0.057, 0.218, 0),
      new THREE.Vector3(dir * 0.033, 0.202, 0),
    ]);
    g.add(createRibbonHandle(curve, 0.0072, 0.0024, 28, mats.silverBright));
  }
  return g;
}

/** 2. High-Precision Ballon d'Or (Welded smooth 32-panel 18K gold + 42 striated pyrite crystals + year plaque) */
function createHighResBallonBall(mats) {
  let geo = new THREE.IcosahedronGeometry(0.0395, 5);
  geo.deleteAttribute("uv");
  geo = mergeVertices(geo, 1e-4);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const dir = new THREE.Vector3();
  const cSeam = new THREE.Color(0x6e4a0e);
  const cFace = new THREE.Color(0xfff4cc);
  const cTmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    dir.set(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize();
    let d1 = -2;
    let d2 = -2;
    for (let p = 0; p < BALLON_PANELS.length; p++) {
      const score = dir.dot(BALLON_PANELS[p].dir) * BALLON_PANELS[p].weight;
      if (score > d1) { d2 = d1; d1 = score; }
      else if (score > d2) { d2 = score; }
    }
    const edge = d1 - d2;
    const seamWidth = 0.020;
    let disp = 0;
    let shade = 1.0;
    if (edge < seamWidth) {
      const t = edge / seamWidth;
      disp = -0.00175 * (1.0 - t * t);
      shade = 0.18 + 0.82 * (t * t);
    } else {
      const dome = Math.min(1.0, (edge - seamWidth) / 0.09);
      disp = 0.00095 * Math.sin(dome * Math.PI * 0.5);
      shade = 0.94 + 0.06 * dome;
    }
    const r = 0.0395 + disp;
    pos.setXYZ(i, dir.x * r, dir.y * r, dir.z * r);
    cTmp.copy(cSeam).lerp(cFace, shade);
    colors[i * 3 + 0] = cTmp.r;
    colors[i * 3 + 1] = cTmp.g;
    colors[i * 3 + 2] = cTmp.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mats.ballonGold);
}

function createBallonDOr(mats, year = 2017, seed = 1) {
  const g = new THREE.Group();
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.009, 40), mats.darkMarble);
  lower.position.y = 0.0045;
  g.add(lower);
  const goldCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.044, 0.003, 40), mats.brushedGold);
  goldCollar.position.y = 0.010;
  g.add(goldCollar);

  const cluster = new THREE.Group();
  const sRand = (n) => {
    const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  for (let i = 0; i < 42; i++) {
    const isOct = i % 3 === 0;
    const w = 0.009 + sRand(i * 3 + 1) * 0.016;
    const h = 0.010 + sRand(i * 3 + 2) * 0.017;
    const d = 0.009 + sRand(i * 3 + 3) * 0.016;
    const cGeo = isOct ? new THREE.OctahedronGeometry(w * 0.72, 0) : new THREE.BoxGeometry(w, h, d);
    const crystal = new THREE.Mesh(cGeo, mats.pyriteVariants[i % mats.pyriteVariants.length]);
    const ring = i < 18 ? 0.022 + sRand(i + 50) * 0.014 : 0.007 + sRand(i + 90) * 0.018;
    const ang = (i / 21) * Math.PI * 2 + sRand(i + 120) * 0.55;
    const y = i < 18 ? 0.016 + sRand(i + 150) * 0.016 : 0.026 + sRand(i + 180) * 0.022;
    crystal.position.set(Math.cos(ang) * ring, y, Math.sin(ang) * ring);
    crystal.rotation.set(sRand(i + 200) * 2.4, sRand(i + 210) * 3.1, sRand(i + 220) * 2.1);
    cluster.add(crystal);
  }
  g.add(cluster);

  const ball = createHighResBallonBall(mats);
  ball.position.y = 0.074;
  ball.rotation.set(0.28 + seed * 0.14, seed * 0.62, 0.12);
  g.add(ball);

  const plaqueMat = new THREE.MeshStandardMaterial({
    map: makeYearPlaqueTexture(year),
    metalness: 0.14,
    roughness: 0.84,
    envMapIntensity: 0.30,
  });
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.050, 0.023, 0.003), plaqueMat);
  plaque.position.set(0, 0.021, 0.052);
  plaque.rotation.x = -0.22;
  g.add(plaque);
  return g;
}

/** 3. Euro 2016 Henri Delaunay Cup */
function createDelaunayCup(mats) {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.000, 0.000),
    new THREE.Vector2(0.039, 0.000),
    new THREE.Vector2(0.039, 0.014),
    new THREE.Vector2(0.026, 0.024),
    new THREE.Vector2(0.014, 0.042),
    new THREE.Vector2(0.037, 0.078),
    new THREE.Vector2(0.040, 0.118),
    new THREE.Vector2(0.024, 0.156),
    new THREE.Vector2(0.020, 0.180),
    new THREE.Vector2(0.029, 0.198),
    new THREE.Vector2(0.024, 0.198),
    new THREE.Vector2(0.014, 0.165),
    new THREE.Vector2(0.000, 0.162),
  ];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 48), mats.silverBright));
  for (const dir of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.036, 0.114, 0),
      new THREE.Vector3(dir * 0.052, 0.128, 0),
      new THREE.Vector3(dir * 0.050, 0.168, 0),
      new THREE.Vector3(dir * 0.024, 0.182, 0),
    ]);
    g.add(createRibbonHandle(curve, 0.0038, 0.0020, 22, mats.silver));
  }
  return g;
}

/** 4. UEFA Nations League Trophy (hollow spiral ribbons) */
function createNationsLeagueTrophy(mats) {
  const g = new THREE.Group();
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.034, 0.016, 40), mats.silver);
  foot.position.y = 0.008;
  g.add(foot);
  for (let k = 0; k < 3; k++) {
    const phase = (k * Math.PI * 2) / 3;
    const pts = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const r = 0.014 + t * 0.028 + Math.sin(t * Math.PI) * 0.007;
      const ang = phase + t * Math.PI * 2.1;
      const y = 0.016 + t * (0.195 - k * 0.012);
      pts.push(new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 44, 0.0052, 10, false), k % 2 === 0 ? mats.silverBright : mats.silver));
  }
  return g;
}

/** 5. Classic 2005-2023 FIFA Club World Cup (6 curved pillars cradling globe) */
function createClubWorldCup(mats) {
  const g = new THREE.Group();
  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.012, 32), mats.darkMarble);
  b1.position.y = 0.006;
  g.add(b1);
  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.034, 0.010, 32), mats.brushedGold);
  b2.position.y = 0.017;
  g.add(b2);
  for (let k = 0; k < 6; k++) {
    const a0 = (k * Math.PI * 2) / 6;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a0) * 0.026, 0.020, Math.sin(a0) * 0.026),
      new THREE.Vector3(Math.cos(a0 + 0.42) * 0.018, 0.078, Math.sin(a0 + 0.42) * 0.018),
      new THREE.Vector3(Math.cos(a0 + 0.78) * 0.020, 0.130, Math.sin(a0 + 0.78) * 0.020),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.0032, 8, false), k % 2 === 0 ? mats.silverBright : mats.goldSmooth));
  }
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.024, 32, 24), mats.goldSmooth);
  globe.position.y = 0.140;
  g.add(globe);
  return g;
}

/** 6. European Golden Shoe (tilted sculpted vintage golden boot with laces & studs) */
function createGoldenShoe(mats) {
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.020, 0.056), mats.darkMarble);
  plinth.position.y = 0.010;
  g.add(plinth);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.003, 0.059), mats.brushedGold);
  trim.position.y = 0.020;
  g.add(trim);

  const boot = new THREE.Group();
  boot.position.set(0.0, 0.044, 0.0);
  boot.rotation.z = 0.28;

  const sole = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.008, 0.032), mats.brushedGold);
  sole.position.set(0.002, -0.012, 0);
  boot.add(sole);

  const toe = new THREE.Mesh(new THREE.SphereGeometry(0.020, 20, 14), mats.goldSmooth);
  toe.scale.set(1.35, 0.72, 0.85);
  toe.position.set(0.028, -0.001, 0);
  boot.add(toe);

  const vamp = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 0.052, 20), mats.goldSmooth);
  vamp.rotation.z = Math.PI * 0.5;
  vamp.position.set(0.0, 0.003, 0);
  boot.add(vamp);

  const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.036, 20), mats.goldSmooth);
  heel.position.set(-0.026, 0.012, 0);
  boot.add(heel);

  // Subtle sculpted lace crossbars
  for (let i = 0; i < 4; i++) {
    const lace = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.003, 0.024), mats.brushedGold);
    lace.position.set(0.004 + i * 0.006, 0.019 - i * 0.002, 0);
    boot.add(lace);
  }
  for (const sx of [-0.034, -0.022, 0.018, 0.036]) {
    for (const sz of [-0.009, 0.009]) {
      const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.0026, 0.0022, 0.006, 10), mats.brushedGold);
      stud.position.set(sx, -0.018, sz);
      boot.add(stud);
    }
  }
  g.add(boot);
  return g;
}

/** True 18-flute concave marble column */
function createFlutedColumnGeometry(rTop, rBot, height, flutes = 18) {
  const radSegs = flutes * 4;
  const geo = new THREE.CylinderGeometry(rTop, rBot, height, radSegs, 1, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.005) continue;
    const ang = Math.atan2(z, x);
    const flute = Math.cos(ang * flutes);
    const nr = r * (1.0 - (flute > 0 ? flute * 0.09 : 0));
    pos.setX(i, (x / r) * nr);
    pos.setZ(i, (z / r) * nr);
  }
  geo.computeVertexNormals();
  return geo;
}

function addVitrine(parent, mats, x, z, rotY, width, depth, plinthH, glassH, accentMat) {
  const vg = new THREE.Group();
  vg.position.set(x, 0, z);
  vg.rotation.y = rotY;

  // Recessed warm bottom shadow-gap trim
  const foot = new THREE.Mesh(new THREE.BoxGeometry(width - 0.016, 0.008, depth - 0.016), mats.warmLed);
  foot.position.y = 0.004;
  vg.add(foot);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width, plinthH - 0.008, depth), mats.darkMarble);
  plinth.position.y = 0.008 + (plinthH - 0.008) * 0.5;
  plinth.receiveShadow = true;
  vg.add(plinth);

  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.014, 0.008, depth + 0.014), mats.brushedGold);
  topTrim.position.y = plinthH;
  vg.add(topTrim);

  const innerTrim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.004, 0.004, depth + 0.004), mats.darkMarble);
  innerTrim.position.y = plinthH + 0.005;
  vg.add(innerTrim);

  const lightPad = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.86, depth * 0.80), accentMat);
  lightPad.rotation.x = -Math.PI / 2;
  lightPad.position.y = plinthH + 0.0075;
  vg.add(lightPad);

  const glass = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, glassH, depth * 0.90), mats.glass);
  glass.position.y = plinthH + glassH * 0.5 + 0.007;
  vg.add(glass);

  const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(width * 0.94, glassH, depth * 0.90));
  const edges = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: 0xf0c040, transparent: true, opacity: 0.28 }));
  edges.position.copy(glass.position);
  vg.add(edges);

  parent.add(vg);
  return { group: vg, topY: plinthH + 0.008 };
}

function addWallPlaque(parent, title, subtitle, detail, w, h, x, y, z, rotY, accent = "#f0c040") {
  const mat = new THREE.MeshStandardMaterial({
    map: makePlaqueTexture(title, subtitle, detail, accent),
    roughness: 0.42,
    metalness: 0.22,
    emissive: new THREE.Color(0x3a2408),
    emissiveIntensity: 0.30,
  });
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.012), mat);
  plaque.position.set(x, y, z);
  plaque.rotation.y = rotY;
  parent.add(plaque);
  return plaque;
}

export function buildHallOfHonors(scene, maxAniso = 4) {
  const group = new THREE.Group();
  group.name = "CR7_Hall_Of_Honors";
  const mats = createMaterials(maxAniso);

  // 1. Polished Nero Marquina Marble Floor PBR
  const floorPBR = makeNeroMarquinaFloorPBR(maxAniso);
  const floorMat = new THREE.MeshPhysicalMaterial({
    map: floorPBR.map,
    roughnessMap: floorPBR.roughnessMap,
    normalMap: floorPBR.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    metalness: 0.28,
    roughness: 0.20,
    clearcoat: 0.92,
    clearcoatRoughness: 0.06,
    ior: 1.52,
    envMapIntensity: 1.35,
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(2.2, 80), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.001;
  floor.receiveShadow = true;
  group.add(floor);

  for (const r of [0.22, 0.42, 0.78, 1.08]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.004, r + 0.004, 96), mats.brushedGold);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.0002;
    group.add(ring);
  }

  const glowRing = new THREE.Mesh(
    new THREE.RingGeometry(0.20, 0.215, 72),
    new THREE.MeshBasicMaterial({ color: 0xf0c040, transparent: true, opacity: 0.38, side: THREE.DoubleSide })
  );
  glowRing.rotation.x = -Math.PI / 2;
  glowRing.position.y = 0.0005;
  group.add(glowRing);

  // 2. Semi-open 220° Curved Colonnade Wall + 18-Flute Obsidian Marble Columns
  const wallRadius = 1.24;
  const wallHeight = 0.96;
  const arcStart = Math.PI * 0.90;
  const arcLen = Math.PI * 1.20;

  const backWall = new THREE.Mesh(
    new THREE.CylinderGeometry(wallRadius, wallRadius, wallHeight, 64, 1, true, arcStart, arcLen),
    new THREE.MeshStandardMaterial({
      color: 0x16090c,
      roughness: 0.62,
      metalness: 0.18,
      side: THREE.BackSide,
    })
  );
  backWall.position.y = wallHeight * 0.5;
  group.add(backWall);

  const cornice = new THREE.Mesh(
    new THREE.TorusGeometry(wallRadius - 0.02, 0.016, 12, 80, arcLen),
    mats.brushedGold
  );
  cornice.rotation.x = Math.PI / 2;
  cornice.rotation.z = -arcStart + Math.PI / 2;
  cornice.position.y = wallHeight - 0.02;
  group.add(cornice);

  const colGeo = createFlutedColumnGeometry(0.036, 0.042, wallHeight, 18);
  const colAngles = [-1.62, -1.12, -0.58, 0.0, 0.58, 1.12, 1.62];
  for (const ang of colAngles) {
    const cx = Math.sin(ang) * (wallRadius - 0.04);
    const cz = -Math.cos(ang) * (wallRadius - 0.04);
    const col = new THREE.Mesh(colGeo, mats.obsidian);
    col.position.set(cx, wallHeight * 0.5, cz);
    group.add(col);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.040, 0.028, 24), mats.brushedGold);
    cap.position.set(cx, wallHeight - 0.016, cz);
    group.add(cap);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.032, 24), mats.brushedGold);
    base.position.set(cx, 0.016, cz);
    group.add(base);
  }

  // 3. Overhead concentric golden LED halo rings & subtle volumetric cone
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.010, 14, 96),
    new THREE.MeshBasicMaterial({ color: 0xffe096, transparent: true, opacity: 0.78 })
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.88;
  group.add(halo);

  const outerHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.96, 0.008, 12, 96),
    new THREE.MeshBasicMaterial({ color: 0xf0c040, transparent: true, opacity: 0.44 })
  );
  outerHalo.rotation.x = Math.PI / 2;
  outerHalo.position.y = 0.92;
  group.add(outerHalo);

  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xffe6a6,
    transparent: true,
    opacity: 0.045,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const heroCone = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.90, 40, 1, true), coneMat);
  heroCone.position.y = 0.45;
  group.add(heroCone);

  // 4. Engraved Marble Wall Plaques (verified Dec 2026)
  const mottoMat = new THREE.MeshStandardMaterial({
    map: makeMottoBannerTexture(),
    roughness: 0.42,
    metalness: 0.18,
    emissive: new THREE.Color(0x3a2408),
    emissiveIntensity: 0.34,
  });
  const motto = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.115, 0.016), mottoMat);
  motto.position.set(0, 0.66, -1.16);
  group.add(motto);

  addWallPlaque(group, "5× BALLON D'OR", "2008 · 2013 · 2014 · 2016 · 2017", "EUROPEAN ALL-TIME RECORD", 0.40, 0.105, 0, 0.50, -1.19, 0);
  addWallPlaque(group, "5× CHAMPIONS LEAGUE", "140 GOALS · 183 CAPS · 7× TOP SCORER", "2008 · 2014 · 2016 · 2017 · 2018", 0.42, 0.105, -0.50, 0.50, -1.07, 0.44);
  addWallPlaque(group, "36 MAJOR TROPHIES", "992 CAREER OFFICIAL GOALS", "AS OF DEC 2026 · 33 CLUB · 3 PORTUGAL", 0.42, 0.105, 0.50, 0.50, -1.07, -0.44);
  addWallPlaque(group, "EURO 2016 · 2× UNL", "PORTUGAL · 234 CAPS · 146 GOALS", "6× WORLD CUPS SCORED (2006–2026)", 0.38, 0.100, -0.88, 0.50, -0.78, 0.88, "#34d399");
  addWallPlaque(group, "4× GOLDEN SHOE", "4× FIFA CLUB WORLD CUP", "2008 · 2011 · 2014 · 2015", 0.38, 0.100, 0.88, 0.50, -0.78, -0.88);

  // 5. Trophy Vitrines
  const uclAngles = [-0.46, -0.23, 0.0, 0.23, 0.46];
  const uclArcR = 0.94;
  for (let i = 0; i < uclAngles.length; i++) {
    const a = uclAngles[i];
    const v = addVitrine(group, mats, Math.sin(a) * uclArcR, -Math.cos(a) * uclArcR, -a, 0.16, 0.15, i === 2 ? 0.24 : 0.21, 0.27, mats.coolLed);
    const cup = createUCLTrophy(mats);
    cup.position.y = v.topY;
    v.group.add(cup);
  }

  const boAngles = [-0.66, -0.34, 0.0, 0.34, 0.66];
  const boYears = [2008, 2013, 2014, 2016, 2017];
  const boArcR = 0.68;
  for (let i = 0; i < boAngles.length; i++) {
    const a = boAngles[i];
    const v = addVitrine(group, mats, Math.sin(a) * boArcR, -Math.cos(a) * boArcR, -a, 0.125, 0.125, 0.16 + (i === 2 ? 0.02 : 0), 0.175, mats.warmLed);
    const bo = createBallonDOr(mats, boYears[i], i + 1);
    bo.position.y = v.topY;
    v.group.add(bo);
  }

  for (const hx of [-0.38, 0.0, 0.38]) {
    const boSpot = new THREE.PointLight(0xffe192, 0.58, 1.1, 1.7);
    boSpot.position.set(hx, 0.38, -0.46);
    group.add(boSpot);
  }

  const vPt = addVitrine(group, mats, -0.84, -0.44, 0.96, 0.44, 0.18, 0.20, 0.26, mats.emeraldGlow);
  const euroCup = createDelaunayCup(mats);
  euroCup.position.set(0, vPt.topY, 0);
  vPt.group.add(euroCup);
  const unl1 = createNationsLeagueTrophy(mats);
  unl1.position.set(-0.135, vPt.topY, 0);
  vPt.group.add(unl1);
  const unl2 = createNationsLeagueTrophy(mats);
  unl2.position.set(0.135, vPt.topY, 0);
  vPt.group.add(unl2);

  const vRw = addVitrine(group, mats, 0.84, -0.44, -0.96, 0.50, 0.20, 0.20, 0.24, mats.warmLed);
  for (let i = 0; i < 4; i++) {
    const ox = -0.175 + i * 0.116;
    const cwc = createClubWorldCup(mats);
    cwc.position.set(ox, vRw.topY + 0.04, -0.048);
    cwc.scale.setScalar(0.88);
    vRw.group.add(cwc);
    const shoe = createGoldenShoe(mats);
    shoe.position.set(ox, vRw.topY, 0.048);
    shoe.scale.setScalar(0.76);
    vRw.group.add(shoe);
  }
  const riser = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.08), mats.darkMarble);
  riser.position.set(0, vRw.topY + 0.02, -0.048);
  vRw.group.add(riser);

  // 6. Soft circular golden bokeh dust motes
  const moteCount = 90;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    const r = 0.18 + Math.random() * 0.95;
    const ang = (Math.random() - 0.5) * Math.PI * 1.45;
    motePos[i * 3 + 0] = Math.sin(ang) * r;
    motePos[i * 3 + 1] = 0.08 + Math.random() * 0.78;
    motePos[i * 3 + 2] = -Math.cos(ang) * r * 0.85 + 0.15;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
  const moteCanvas = makeCanvas(64, 64);
  const mctx = moteCanvas.getContext("2d");
  const mgrad = mctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  mgrad.addColorStop(0, "rgba(255, 240, 180, 1)");
  mgrad.addColorStop(0.35, "rgba(240, 192, 64, 0.7)");
  mgrad.addColorStop(1, "rgba(240, 192, 64, 0)");
  mctx.fillStyle = mgrad;
  mctx.fillRect(0, 0, 64, 64);
  const moteMat = new THREE.PointsMaterial({
    color: 0xffdc7a,
    map: new THREE.CanvasTexture(moteCanvas),
    size: 0.022,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dust = new THREE.Points(moteGeo, moteMat);
  group.add(dust);

  const hallBackLight = new THREE.PointLight(0xffd27a, 1.45, 3.2, 1.5);
  hallBackLight.position.set(0, 0.74, -0.82);
  group.add(hallBackLight);
  const ptLeftLight = new THREE.PointLight(0x16a34a, 0.95, 2.2, 1.6);
  ptLeftLight.position.set(-0.84, 0.48, -0.32);
  group.add(ptLeftLight);
  const ptRightLight = new THREE.PointLight(0xffc94f, 0.95, 2.2, 1.6);
  ptRightLight.position.set(0.84, 0.48, -0.32);
  group.add(ptRightLight);

  scene.add(group);

  function setVisible(v) {
    group.visible = Boolean(v);
  }
  function setPreset(name) {
    if (name === "hall") {
      hallBackLight.intensity = 1.45;
      hallBackLight.color.setHex(0xffd480);
      ptLeftLight.intensity = 1.0;
      ptRightLight.intensity = 1.0;
      coneMat.opacity = 0.05;
      moteMat.opacity = 0.62;
      floorMat.color.setHex(0xffffff);
    } else if (name === "fisht") {
      hallBackLight.intensity = 0.52;
      hallBackLight.color.setHex(0xd43840);
      ptLeftLight.intensity = 0.55;
      ptRightLight.intensity = 0.42;
      coneMat.opacity = 0.075;
      moteMat.opacity = 0.45;
      floorMat.color.setHex(0xc8c0c4);
    } else {
      hallBackLight.intensity = 0.45;
      hallBackLight.color.setHex(0xf4f7fb);
      ptLeftLight.intensity = 0.25;
      ptRightLight.intensity = 0.25;
      coneMat.opacity = 0.015;
      moteMat.opacity = 0.14;
      floorMat.color.setHex(0xdddddd);
    }
  }
  function update(elapsedSec) {
    if (!group.visible) return;
    dust.rotation.y = elapsedSec * 0.025;
    dust.position.y = Math.sin(elapsedSec * 0.45) * 0.018;
  }

  return { group, setVisible, setPreset, update };
}
