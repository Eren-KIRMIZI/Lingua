import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { FarmCatalogItem } from './farmCatalog';

const matCache = new Map<string, THREE.MeshToonMaterial>();

let toonGradient: THREE.DataTexture | null = null;

/** Four-band ramp shared by every toon material — cheap, crisp storybook shading. */
function getToonGradient(): THREE.DataTexture {
  if (toonGradient) return toonGradient;
  const data = new Uint8Array([70, 70, 70, 255, 140, 140, 140, 255, 205, 205, 205, 255, 255, 255, 255, 255]);
  toonGradient = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  toonGradient.minFilter = THREE.NearestFilter;
  toonGradient.magFilter = THREE.NearestFilter;
  toonGradient.generateMipmaps = false;
  toonGradient.needsUpdate = true;
  return toonGradient;
}

export function getMat(
  color: number,
  opts: {
    roughness?: number;
    metalness?: number;
    flat?: boolean;
    transparent?: boolean;
    opacity?: number;
    emissive?: number;
    emissiveIntensity?: number;
  } = {},
): THREE.MeshToonMaterial {
  const key = `${color}_${opts.flat ?? true}_${opts.transparent ?? false}_${opts.opacity ?? 1}_${opts.emissive ?? 0}_${opts.emissiveIntensity ?? 0}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshToonMaterial({
      color,
      gradientMap: getToonGradient(),
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1,
      depthWrite: !(opts.transparent ?? false),
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
    });
    m.userData.shared = true;
    matCache.set(key, m);
  }
  return m;
}

/** Shadow proxies live on layer 1 so the main camera skips them entirely. */
export const FARM_SHADOW_PROXY_LAYER = 1;

/** Shared inverted-hull material used for selective cel outlines. */
const outlineMat = new THREE.MeshBasicMaterial({
  color: 0x17301f,
  side: THREE.BackSide,
});
outlineMat.userData.shared = true;

/** Never drawn by the main camera; only the shadow camera sees proxy geometry. */
const shadowProxyMat = new THREE.MeshBasicMaterial({
  colorWrite: false,
  depthWrite: false,
});
shadowProxyMat.userData.shared = true;

const smokeGeo = new THREE.SphereGeometry(0.12, 6, 5);
smokeGeo.userData.shared = true;

const contactShadowGeo = new THREE.CircleGeometry(1, 20);
const contactShadowMat = new THREE.MeshBasicMaterial({
  color: 0x12240f,
  transparent: true,
  opacity: 0.18,
  depthWrite: false,
});
contactShadowMat.userData.shared = true;
contactShadowGeo.userData.shared = true;

/** Adds a cheap blobby contact shadow so placed models feel grounded. */
export function addContactShadow(group: THREE.Group, size: number) {
  const shadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.012;
  shadow.scale.set(size, size * 0.78, 1);
  shadow.renderOrder = 1;
  shadow.userData.sharedGeometry = true;
  shadow.userData.noOutline = true;
  group.add(shadow);
}

function addSmokePuffs(group: THREE.Group, x: number, y: number, z: number) {
  const puffs: THREE.Mesh[] = [];
  const mat = getMat(0xf1f5f9, { transparent: true, opacity: 0.55, flat: false });
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(smokeGeo, mat);
    puff.position.set(x, y + i * 0.22, z);
    puff.scale.setScalar(0.7 + i * 0.28);
    puff.userData.smokePhase = i / 4;
    puff.userData.smokeBaseX = x;
    puff.userData.smokeBaseY = y + i * 0.22;
    puff.userData.smokeBaseZ = z;
    puff.userData.noOutline = true;
    puff.castShadow = false;
    group.add(puff);
    puffs.push(puff);
  }
  group.userData.smokePuffs = puffs;
}

function addMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rx = 0,
  ry = 0,
  rz = 0,
  cast = true,
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (rx || ry || rz) m.rotation.set(rx, ry, rz);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  cast = true,
): THREE.Mesh {
  return addMesh(parent, new THREE.BoxGeometry(w, h, d), mat, x, y, z, 0, 0, 0, cast);
}

/**
 * Builds a realistic pitched gable roof (two overhanging sloped slabs + triangular gables)
 * instead of a basic pyramid cone.
 */
function addGableRoof(
  parent: THREE.Object3D,
  width: number,
  depth: number,
  height: number,
  baseY: number,
  roofMat: THREE.Material,
  gableMat: THREE.Material,
  trimMat: THREE.Material,
) {
  const overhang = 0.24;
  const halfW = width / 2 + overhang;
  const slopeLen = Math.hypot(halfW, height);
  const angle = Math.atan2(height, halfW);

  // Left & Right Roof Slopes
  addMesh(
    parent,
    new THREE.BoxGeometry(slopeLen, 0.14, depth + overhang * 2),
    roofMat,
    -halfW / 2,
    baseY + height / 2,
    0,
    0,
    0,
    angle,
  );
  addMesh(
    parent,
    new THREE.BoxGeometry(slopeLen, 0.14, depth + overhang * 2),
    roofMat,
    halfW / 2,
    baseY + height / 2,
    0,
    0,
    0,
    -angle,
  );

  // Ridge beam cap
  addBox(parent, 0.18, 0.16, depth + overhang * 2.1, 0, baseY + height + 0.04, 0, trimMat);

  // Front & Back Triangular Gables
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, height);
  shape.closePath();

  const gableGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false });
  addMesh(parent, gableGeo, gableMat, 0, baseY - 0.02, depth / 2 - 0.09);
  addMesh(parent, gableGeo, gableMat, 0, baseY - 0.02, -depth / 2 - 0.01);
}

function setNightEmissive(group: THREE.Object3D, night: boolean) {
  group.traverse((obj) => {
    if (obj instanceof THREE.PointLight) {
      obj.intensity = night ? 4.2 : 0;
    }
    if (obj instanceof THREE.Mesh && obj.userData.nightWindow) {
      obj.material = night
        ? getMat(0xfef08a, { roughness: 0.25, emissive: 0xf59e0b, emissiveIntensity: 1.65 })
        : getMat(0x93c5fd, { roughness: 0.18, metalness: 0.28 });
    }
  });
}

export function updateModelNightState(group: THREE.Object3D, night: boolean) {
  setNightEmissive(group, night);
}

function buildTree3D(
  cDark: number,
  cMid: number,
  cTop: number,
  fruitColor: number | null,
  scale = 1,
): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = getMat(0x6b4423, { roughness: 0.94 });

  // Main gnarled trunk + two angled side limbs
  addMesh(g, new THREE.CylinderGeometry(0.18, 0.34, 1.55, 8), trunkMat, 0, 0.78, 0);
  addMesh(g, new THREE.ConeGeometry(0.42, 0.42, 7), trunkMat, 0, 0.2, 0);
  addMesh(g, new THREE.CylinderGeometry(0.09, 0.14, 0.85, 6), trunkMat, -0.32, 1.38, 0.1, 0.15, 0, 0.55);
  addMesh(g, new THREE.CylinderGeometry(0.08, 0.13, 0.78, 6), trunkMat, 0.3, 1.42, -0.1, -0.15, 0, -0.5);

  const canopy = new THREE.Group();
  canopy.position.y = 1.65;
  const blobs: [number, number, number, number, number][] = [
    [0, 0.58, 0, 0.96, cMid],
    [-0.64, 0.22, 0.34, 0.72, cDark],
    [0.65, 0.24, -0.26, 0.7, cDark],
    [0.18, 0.28, 0.62, 0.68, cMid],
    [-0.25, 0.32, -0.58, 0.66, cDark],
    [-0.26, 0.94, -0.22, 0.68, cTop],
    [0.3, 0.98, 0.18, 0.6, cTop],
    [0.0, 1.18, 0.0, 0.52, cTop],
  ];
  for (const [bx, by, bz, r, col] of blobs) {
    const m = addMesh(canopy, new THREE.IcosahedronGeometry(r, 1), getMat(col, { roughness: 0.88 }), bx, by, bz);
    m.scale.y = 0.84;
  }

  if (fruitColor !== null) {
    const fMat = getMat(fruitColor, { roughness: 0.4 });
    const fGeo = new THREE.SphereGeometry(0.11, 7, 6);
    for (const [fx, fy, fz] of [
      [-0.78, 0.22, 0.52], [0.74, 0.38, 0.38], [0.06, 0.92, 0.68],
      [-0.4, 0.72, -0.68], [0.54, 0.74, -0.48], [0.35, 0.15, 0.75],
    ]) {
      addMesh(canopy, fGeo, fMat, fx, fy, fz, 0, 0, 0, false);
    }
  }

  g.add(canopy);
  g.userData.swayTarget = canopy;
  g.scale.setScalar(scale);
  return g;
}

function buildCottage3D(large: boolean, night: boolean): THREE.Group {
  const g = new THREE.Group();
  const s = large ? 1.32 : 1;

  const stoneMat = getMat(0x78716c, { roughness: 0.95 });
  const wallMat = getMat(large ? 0xfbf5e6 : 0xf6eed9, { roughness: 0.86 });
  const timberMat = getMat(0x6e472d, { roughness: 0.88 });
  const roofMat = getMat(large ? 0x1e4d3b : 0xb9412c, { roughness: 0.76 });
  const doorMat = getMat(0x5c341c, { roughness: 0.85 });

  // Stone foundation & main walls
  const w = 2.65 * s;
  const d = 2.15 * s;
  const h = large ? 1.85 : 1.38;
  addBox(g, w + 0.18, 0.28, d + 0.18, 0, 0.14, 0, stoneMat);
  addBox(g, w, h, d, 0, 0.28 + h / 2, 0, wallMat);

  // Corner & belt timber beams
  for (const px of [-w / 2, w / 2]) {
    for (const pz of [-d / 2, d / 2]) {
      addBox(g, 0.14, h + 0.04, 0.14, px, 0.28 + h / 2, pz, timberMat);
    }
  }
  if (large) {
    addBox(g, w + 0.08, 0.14, d + 0.08, 0, 1.24, 0, timberMat);
  }

  // Real Architectural Gable Roof
  addGableRoof(g, w, d, large ? 1.15 : 0.95, 0.28 + h, roofMat, wallMat, timberMat);

  // Front Covered Porch (Veranda overhang + timber posts + stone step)
  const porchZ = d / 2 + 0.36;
  addBox(g, 1.45 * s, 0.14, 0.78, 0, 0.07, porchZ, getMat(0x94a3b8));
  addBox(g, 0.11, 1.15, 0.11, -0.62 * s, 0.7, porchZ + 0.28, timberMat);
  addBox(g, 0.11, 1.15, 0.11, 0.62 * s, 0.7, porchZ + 0.28, timberMat);
  addMesh(g, new THREE.BoxGeometry(1.65 * s, 0.1, 0.85), roofMat, 0, 1.28, porchZ, 0.25, 0, 0);

  // Front Door + Brass Handle
  addBox(g, 0.52, 0.95, 0.1, 0, 0.74, d / 2 + 0.02, doorMat);
  addMesh(g, new THREE.SphereGeometry(0.05, 6, 5), getMat(0xfbbf24, { metalness: 0.7, roughness: 0.3 }), 0.16, 0.72, d / 2 + 0.09, 0, 0, 0, false);

  // Stone Chimney + Top Rim
  addBox(g, 0.4, 1.45, 0.4, 0.8 * s, 0.28 + h + 0.7, -0.45 * s, stoneMat);
  addBox(g, 0.48, 0.12, 0.48, 0.8 * s, 0.28 + h + 1.44, -0.45 * s, getMat(0x57534e));
  addSmokePuffs(g, 0.8 * s, 0.28 + h + 1.56, -0.45 * s);

  // Framed Windows + Flower Boxes
  const addWin = (x: number, y: number, z: number, ry = 0, withFlowerBox = false) => {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = ry;
    addBox(wg, 0.48, 0.48, 0.08, 0, 0, 0, timberMat);
    const glass = addBox(wg, 0.36, 0.36, 0.1, 0, 0, 0, getMat(0x93c5fd));
    glass.userData.nightWindow = true;
    // Cross mullions
    addBox(wg, 0.04, 0.36, 0.11, 0, 0, 0, timberMat, false);
    addBox(wg, 0.36, 0.04, 0.11, 0, 0, 0, timberMat, false);
    if (withFlowerBox) {
      addBox(wg, 0.5, 0.14, 0.18, 0, -0.3, 0.09, doorMat);
      addMesh(wg, new THREE.SphereGeometry(0.08, 5, 4), getMat(0xf472b6), -0.12, -0.2, 0.1, 0, 0, 0, false);
      addMesh(wg, new THREE.SphereGeometry(0.08, 5, 4), getMat(0xfacc15), 0.1, -0.2, 0.1, 0, 0, 0, false);
    }
    g.add(wg);
  };

  addWin(-0.85 * s, 0.96, d / 2 + 0.01, 0, true);
  addWin(0.85 * s, 0.96, d / 2 + 0.01, 0, true);
  addWin(w / 2 + 0.01, 0.96, 0, Math.PI / 2);
  addWin(-w / 2 - 0.01, 0.96, 0, Math.PI / 2);
  if (large) {
    addWin(-0.62 * s, 1.72, d / 2 + 0.01, 0);
    addWin(0.62 * s, 1.72, d / 2 + 0.01, 0);
  }

  // Porch Lantern + Warm Night PointLight
  const lamp = new THREE.PointLight(0xffb74d, night ? 4.2 : 0, 9.5, 1.7);
  lamp.position.set(0, 1.32, porchZ + 0.45);
  g.add(lamp);

  setNightEmissive(g, night);
  return g;
}

function buildQuadruped3D(
  bodyColor: number,
  accentColor: number,
  scale: number,
  opts: {
    spots?: boolean;
    longNeck?: boolean;
    fluffy?: boolean;
    floppyEars?: boolean;
    collarColor?: number;
    muzzleColor?: number;
    horns?: boolean;
  } = {},
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = getMat(bodyColor, { roughness: 0.78, flat: false });
  const darkMat = getMat(accentColor, { roughness: 0.82, flat: false });
  const hoofMat = getMat(0x27272a, { roughness: 0.9 });

  // Rounded Volumetric Torso (Capsule-style)
  if (opts.fluffy) {
    for (const [ox, oy, oz, r] of [
      [0, 0.56, 0, 0.42], [0, 0.54, 0.24, 0.35], [0, 0.54, -0.24, 0.35],
      [0.18, 0.54, 0, 0.32], [-0.18, 0.54, 0, 0.32], [0, 0.68, 0, 0.34],
    ]) {
      addMesh(g, new THREE.IcosahedronGeometry(r, 1), bodyMat, ox, oy, oz);
    }
  } else {
    const barrel = addMesh(g, new THREE.CapsuleGeometry(0.32, 0.56, 6, 10), bodyMat, 0, 0.62, 0, Math.PI / 2, 0, 0);
    barrel.scale.set(1.02, 1, 0.94);

    if (opts.spots) {
      addMesh(g, new THREE.SphereGeometry(0.24, 8, 6), darkMat, 0.16, 0.68, -0.1, 0, 0, 0, false);
      addMesh(g, new THREE.SphereGeometry(0.2, 8, 6), darkMat, -0.18, 0.62, 0.22, 0, 0, 0, false);
    }
  }

  // 4 Tapered Articulated Legs + Hooves/Paws
  const legs: THREE.Mesh[] = [];
  const legGeo = new THREE.CylinderGeometry(0.075, 0.055, 0.46, 7);
  for (const [lx, lz] of [[-0.19, 0.34], [0.19, 0.34], [-0.19, -0.34], [0.19, -0.34]]) {
    const leg = addMesh(g, legGeo, opts.fluffy ? darkMat : bodyMat, lx, 0.23, lz);
    addMesh(leg, new THREE.CylinderGeometry(0.06, 0.065, 0.08, 6), hoofMat, 0, -0.2, 0, 0, 0, 0, false);
    legs.push(leg);
  }
  g.userData.legs = legs;

  if (opts.collarColor) {
    addMesh(g, new THREE.TorusGeometry(0.21, 0.045, 6, 12), getMat(opts.collarColor), 0, 0.72, 0.42, Math.PI / 2.6, 0, 0, false);
  }

  // Articulated Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, opts.longNeck ? 0.88 : 0.74, 0.48);

  if (opts.longNeck) {
    addMesh(headGroup, new THREE.CylinderGeometry(0.14, 0.2, 0.55, 8), bodyMat, 0, 0.22, 0.1, 0.45, 0, 0);
    // Horse Mane
    for (let m = 0; m < 4; m++) {
      addBox(headGroup, 0.06, 0.16, 0.12, 0, 0.1 + m * 0.13, -0.02 + m * 0.04, darkMat);
    }
  }

  const headY = opts.longNeck ? 0.46 : 0.08;
  const headZ = opts.longNeck ? 0.26 : 0.16;
  const skull = addMesh(
    headGroup,
    new THREE.SphereGeometry(0.24, 8, 7),
    opts.fluffy ? darkMat : bodyMat,
    0,
    headY,
    headZ,
  );
  skull.scale.set(0.92, 0.92, 1.15);

  // Snout / Muzzle
  const muzzleMat = opts.muzzleColor ? getMat(opts.muzzleColor, { flat: false }) : (opts.fluffy ? darkMat : bodyMat);
  const muzzle = addMesh(headGroup, new THREE.SphereGeometry(0.16, 7, 6), muzzleMat, 0, headY - 0.05, headZ + 0.22);
  muzzle.scale.set(1.05, 0.78, 0.95);

  // Eyes + Nose
  const eyeMat = getMat(0x18181b, { roughness: 0.2 });
  addMesh(headGroup, new THREE.SphereGeometry(0.035, 5, 4), eyeMat, -0.11, headY + 0.06, headZ + 0.2, 0, 0, 0, false);
  addMesh(headGroup, new THREE.SphereGeometry(0.035, 5, 4), eyeMat, 0.11, headY + 0.06, headZ + 0.2, 0, 0, 0, false);
  addMesh(headGroup, new THREE.SphereGeometry(0.045, 5, 4), eyeMat, 0, headY - 0.02, headZ + 0.35, 0, 0, 0, false);

  // Ears
  for (const ex of [-0.19, 0.19]) {
    if (opts.floppyEars) {
      addMesh(headGroup, new THREE.BoxGeometry(0.08, 0.22, 0.12), darkMat, ex, headY + 0.02, headZ - 0.02, 0, 0, ex < 0 ? 0.2 : -0.2);
    } else {
      addMesh(headGroup, new THREE.ConeGeometry(0.075, 0.18, 5), darkMat, ex, headY + 0.22, headZ - 0.04, 0, 0, ex < 0 ? 0.3 : -0.3);
    }
  }

  // Horns (for cow)
  if (opts.horns) {
    const hornMat = getMat(0xe7d8b9, { roughness: 0.6 });
    addMesh(headGroup, new THREE.ConeGeometry(0.045, 0.18, 5), hornMat, -0.16, headY + 0.24, headZ, 0, 0, 0.55);
    addMesh(headGroup, new THREE.ConeGeometry(0.045, 0.18, 5), hornMat, 0.16, headY + 0.24, headZ, 0, 0, -0.55);
  }

  g.add(headGroup);
  g.userData.head = headGroup;

  // Tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.7, -0.52);
  addMesh(tail, new THREE.CylinderGeometry(0.03, 0.045, 0.36, 5), darkMat, 0, -0.14, -0.06, -0.4, 0, 0);
  g.add(tail);
  g.userData.tail = tail;

  g.scale.setScalar(scale);
  return g;
}

function buildFarmModel3D(itemId: string, night: boolean): THREE.Group {
  const g = new THREE.Group();

  switch (itemId) {
    case 'starter_cottage':
      return buildCottage3D(false, night);
    case 'manor':
      return buildCottage3D(true, night);

    case 'barn':
    case 'granary': {
      const isGranary = itemId === 'granary';
      const wallCol = isGranary ? 0xb93829 : 0xb4723c;
      const trimMat = getMat(0xf8fafc, { roughness: 0.75 });
      addBox(g, 2.7, 0.24, 2.3, 0, 0.12, 0, getMat(0x78716c));
      addBox(g, 2.55, 1.45, 2.15, 0, 0.96, 0, getMat(wallCol));
      addGableRoof(g, 2.55, 2.15, 1.1, 1.68, getMat(0x475569), getMat(wallCol), trimMat);
      // Crossed X barn doors
      addBox(g, 0.96, 1.15, 0.08, 0, 0.82, 1.09, getMat(0x7c3415));
      addMesh(g, new THREE.BoxGeometry(0.08, 1.25, 0.1), trimMat, 0, 0.82, 1.12, 0, 0, 0.65, false);
      addMesh(g, new THREE.BoxGeometry(0.08, 1.25, 0.1), trimMat, 0, 0.82, 1.12, 0, 0, -0.65, false);
      // Hay bale outside
      addMesh(g, new THREE.CylinderGeometry(0.28, 0.28, 0.55, 8), getMat(0xeab308), -1.65, 0.28, 0.55, Math.PI / 2, 0.3, 0);
      if (isGranary) {
        addMesh(g, new THREE.CylinderGeometry(0.58, 0.58, 2.7, 12), getMat(0xcbd5e1, { metalness: 0.28, roughness: 0.45 }), 1.75, 1.35, -0.3);
        addMesh(g, new THREE.SphereGeometry(0.58, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), getMat(0x64748b, { metalness: 0.35 }), 1.75, 2.7, -0.3);
      }
      return g;
    }

    case 'windmill': {
      addMesh(g, new THREE.CylinderGeometry(1.18, 1.28, 0.28, 10), getMat(0x78716c), 0, 0.14, 0);
      addMesh(g, new THREE.CylinderGeometry(0.68, 1.08, 3.1, 10), getMat(0xeae2d3), 0, 1.82, 0);
      // Balcony deck
      addMesh(g, new THREE.CylinderGeometry(1.06, 1.06, 0.12, 10), getMat(0x78350f), 0, 2.35, 0);
      addMesh(g, new THREE.ConeGeometry(0.86, 1.02, 10), getMat(0x9e3320), 0, 3.85, 0);
      addBox(g, 0.44, 0.85, 0.14, 0, 0.65, 0.96, getMat(0x5c341c));

      const rotor = new THREE.Group();
      rotor.position.set(0, 3.15, 0.8);
      const sailMat = getMat(0xfffbeb, { roughness: 0.72 });
      const sparMat = getMat(0x5c4033);
      for (let i = 0; i < 4; i++) {
        const arm = new THREE.Group();
        arm.rotation.z = (i * Math.PI) / 2;
        addBox(arm, 0.1, 1.85, 0.08, 0, 0.92, 0, sparMat);
        addBox(arm, 0.44, 1.4, 0.04, 0.26, 1.08, 0.02, sailMat);
        rotor.add(arm);
      }
      g.add(rotor);
      g.userData.spinTarget = rotor;
      return g;
    }

    case 'greenhouse': {
      addBox(g, 2.4, 0.36, 1.95, 0, 0.18, 0, getMat(0x64748b));
      const frameMat = getMat(0xf8fafc, { roughness: 0.5 });
      for (const fx of [-1.15, 0, 1.15]) {
        for (const fz of [-0.92, 0.92]) {
          addBox(g, 0.08, 1.25, 0.08, fx, 0.95, fz, frameMat);
        }
      }
      addBox(g, 2.26, 1.18, 1.82, 0, 0.95, 0, getMat(0xbae6fd, { transparent: true, opacity: 0.44, roughness: 0.12, metalness: 0.1 }));
      addGableRoof(
        g,
        2.3,
        1.86,
        0.75,
        1.54,
        getMat(0xe0f2fe, { transparent: true, opacity: 0.5, roughness: 0.12 }),
        getMat(0xe0f2fe, { transparent: true, opacity: 0.5 }),
        frameMat,
      );
      addBox(g, 0.72, 0.42, 0.52, -0.45, 0.54, 0, getMat(0x22c55e));
      addBox(g, 0.72, 0.42, 0.52, 0.45, 0.54, 0.1, getMat(0x16a34a));
      return g;
    }

    case 'well': {
      addMesh(g, new THREE.CylinderGeometry(0.68, 0.76, 0.74, 12), getMat(0x94a3b8), 0, 0.37, 0);
      addMesh(g, new THREE.CircleGeometry(0.56, 12), getMat(0x0284c7, { roughness: 0.15 }), 0, 0.75, 0, -Math.PI / 2);
      addBox(g, 0.12, 1.28, 0.12, -0.52, 1.25, 0, getMat(0x78350f));
      addBox(g, 0.12, 1.28, 0.12, 0.52, 1.25, 0, getMat(0x78350f));
      addGableRoof(g, 1.2, 1.0, 0.55, 1.85, getMat(0x9a3412), getMat(0x78350f), getMat(0x5c341c));
      return g;
    }

    case 'gazebo':
    case 'pavilion': {
      const pav = itemId === 'pavilion';
      addMesh(g, new THREE.CylinderGeometry(1.35, 1.46, 0.28, 8), getMat(pav ? 0xe2e8f0 : 0xa16207), 0, 0.14, 0);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        addBox(g, 0.12, 1.55, 0.12, Math.cos(a) * 1.1, 0.92, Math.sin(a) * 1.1, getMat(pav ? 0xf8fafc : 0x78350f));
      }
      addMesh(g, new THREE.ConeGeometry(1.62, 0.98, 6), getMat(pav ? 0x1e3a8a : 0x1e6b48), 0, 2.16, 0);
      const lamp = new THREE.PointLight(0xfbbf24, night ? 3.5 : 0, 7.5, 1.8);
      lamp.position.y = 1.5;
      g.add(lamp);
      return g;
    }

    case 'pond':
    case 'fountain': {
      const isF = itemId === 'fountain';
      addMesh(g, new THREE.TorusGeometry(1.35, 0.22, 7, 18), getMat(isF ? 0xcbd5e1 : 0x94a3b8), 0, 0.14, 0, Math.PI / 2);
      const surface = addMesh(
        g,
        new THREE.CylinderGeometry(1.3, 1.3, 0.12, 18),
        getMat(0x0ea5e9, { roughness: 0.12, metalness: 0.22, transparent: true, opacity: 0.88 }),
        0,
        0.08,
        0,
      );
      surface.userData.waterSurface = true;
      g.userData.waterSurfaces = [surface];
      if (isF) {
        addMesh(g, new THREE.CylinderGeometry(0.24, 0.32, 1.3, 10), getMat(0xe2e8f0), 0, 0.72, 0);
        addMesh(g, new THREE.CylinderGeometry(0.68, 0.22, 0.24, 12), getMat(0xf1f5f9), 0, 1.3, 0);
        const jet = addMesh(g, new THREE.ConeGeometry(0.08, 0.55, 6), getMat(0xbae6fd, { transparent: true, opacity: 0.7 }), 0, 1.62, 0, 0, 0, Math.PI, false);
        jet.userData.waterJet = true;
        g.userData.waterJet = jet;
      } else {
        for (const [lx, lz] of [[-0.48, 0.22], [0.42, -0.32]]) {
          addMesh(g, new THREE.CylinderGeometry(0.26, 0.26, 0.04, 8), getMat(0x22c55e), lx, 0.16, lz);
        }
      }
      return g;
    }

    case 'appletree':
      return buildTree3D(0x14532d, 0x1b6e3a, 0x2ea04e, 0xef4444, 1.12);
    case 'sakura':
      return buildTree3D(0xbe185d, 0xec4899, 0xfbcfe8, 0xfff1f2, 1.18);
    case 'golden_tree':
      return buildTree3D(0xb45309, 0xeab308, 0xfef08a, 0xfffbeb, 1.28);
    case 'bush':
      return buildTree3D(0x15803d, 0x22c55e, 0x4ade80, 0xf472b6, 0.56);

    case 'veggies': {
      addBox(g, 2.0, 0.26, 1.35, 0, 0.13, 0, getMat(0x78350f));
      addBox(g, 1.8, 0.28, 1.15, 0, 0.15, 0, getMat(0x5c2d12));
      for (const vx of [-0.58, 0, 0.58]) {
        for (const vz of [-0.28, 0.28]) {
          addMesh(g, new THREE.IcosahedronGeometry(0.19, 0), getMat(0x22c55e), vx, 0.36, vz);
        }
      }
      return g;
    }

    case 'sunflowers':
    case 'tulips': {
      const isSun = itemId === 'sunflowers';
      const stemMat = getMat(0x16a34a);
      const colors = isSun ? [0xfacc15, 0xeab308] : [0xec4899, 0xf59e0b, 0xa855f7, 0xef4444];
      for (let i = 0; i < 4; i++) {
        const fx = (i - 1.5) * 0.34;
        const fz = (i % 2 === 0 ? 1 : -1) * 0.18;
        addBox(g, 0.06, 0.55, 0.06, fx, 0.27, fz, stemMat);
        addMesh(g, new THREE.DodecahedronGeometry(isSun ? 0.19 : 0.14, 0), getMat(colors[i % colors.length]), fx, 0.58, fz);
      }
      return g;
    }

    case 'dog': {
      const dog = buildQuadruped3D(0xf59e0b, 0x92400e, 0.85, {
        floppyEars: true,
        collarColor: 0xef4444,
        muzzleColor: 0xfde68a,
      });
      return dog;
    }
    case 'cat':
      return buildQuadruped3D(0xfb923c, 0xc2410c, 0.62, { muzzleColor: 0xfed7aa });
    case 'cow':
      return buildQuadruped3D(0xffffff, 0x1e293b, 1.38, {
        spots: true,
        muzzleColor: 0xfda4af,
        horns: true,
        collarColor: 0x991b1b,
      });
    case 'sheep':
      return buildQuadruped3D(0xf8fafc, 0x334155, 0.94, { fluffy: true });
    case 'horse':
      return buildQuadruped3D(0x9a3412, 0x451a03, 1.48, { longNeck: true, muzzleColor: 0x7c2d12 });

    case 'duck': {
      const body = addMesh(g, new THREE.SphereGeometry(0.24, 8, 6), getMat(0xf8fafc, { flat: false }), 0, 0.26, 0);
      body.scale.set(1, 0.82, 1.32);
      const head = new THREE.Group();
      head.position.set(0, 0.46, 0.2);
      addMesh(head, new THREE.SphereGeometry(0.15, 8, 6), getMat(0x15803d, { flat: false }), 0, 0, 0);
      addBox(head, 0.1, 0.06, 0.18, 0, -0.02, 0.16, getMat(0xf59e0b));
      addMesh(head, new THREE.SphereGeometry(0.022, 5, 4), getMat(0x18181b), -0.07, 0.05, 0.1, 0, 0, 0, false);
      addMesh(head, new THREE.SphereGeometry(0.022, 5, 4), getMat(0x18181b), 0.07, 0.05, 0.1, 0, 0, 0, false);
      g.add(head);
      g.userData.head = head;
      return g;
    }

    case 'coop': {
      addBox(g, 1.45, 0.92, 1.15, 0, 0.46, 0, getMat(0xd97706));
      addGableRoof(g, 1.48, 1.18, 0.62, 0.92, getMat(0x9a3412), getMat(0xd97706), getMat(0x78350f));
      const heads: THREE.Group[] = [];
      for (const [hx, hz] of [[0.98, 0.38], [-0.94, 0.52]]) {
        const hen = addMesh(g, new THREE.SphereGeometry(0.18, 7, 5), getMat(0xfffbeb), hx, 0.18, hz);
        hen.scale.z = 1.25;
        const head = new THREE.Group();
        head.position.set(0, 0.18, 0.08);
        addMesh(head, new THREE.SphereGeometry(0.06, 5, 4), getMat(0xef4444), 0, 0, 0);
        addBox(head, 0.04, 0.03, 0.06, 0, -0.01, 0.06, getMat(0xf59e0b), false);
        hen.add(head);
        heads.push(head);
      }
      g.userData.heads = heads;
      g.userData.head = heads[0];
      return g;
    }

    case 'beehive': {
      addBox(g, 0.74, 0.78, 0.74, 0, 0.48, 0, getMat(0xf59e0b));
      addBox(g, 0.86, 0.16, 0.86, 0, 0.92, 0, getMat(0xb45309));
      addBox(g, 0.52, 0.14, 0.52, 0, 0.07, 0, getMat(0x78350f));
      return g;
    }

    case 'fence': {
      const m = getMat(0x92400e);
      for (const fx of [-0.75, 0, 0.75]) addBox(g, 0.14, 0.78, 0.14, fx, 0.39, 0, m);
      addBox(g, 1.78, 0.1, 0.08, 0, 0.56, 0, getMat(0xb45309));
      addBox(g, 1.78, 0.1, 0.08, 0, 0.28, 0, getMat(0xb45309));
      return g;
    }

    case 'stone_path': {
      const sm = getMat(0x94a3b8);
      for (const [sx, sz, r] of [[-0.35, 0.2, 0.28], [0.22, -0.1, 0.32], [-0.1, -0.44, 0.26]]) {
        addMesh(g, new THREE.CylinderGeometry(r, r * 1.08, 0.08, 7), sm, sx, 0.04, sz, 0, 0, 0, false);
      }
      return g;
    }

    case 'lantern': {
      addBox(g, 0.14, 1.65, 0.14, 0, 0.82, 0, getMat(0x1e293b, { metalness: 0.45 }));
      const bulb = addBox(g, 0.32, 0.34, 0.32, 0, 1.72, 0, getMat(0xfde047));
      bulb.userData.nightWindow = true;
      addBox(g, 0.44, 0.12, 0.44, 0, 1.94, 0, getMat(0x1e293b));
      const lamp = new THREE.PointLight(0xfde047, night ? 4.2 : 0, 10, 1.8);
      lamp.position.y = 1.72;
      g.add(lamp);
      return g;
    }

    case 'bench': {
      addBox(g, 1.38, 0.12, 0.52, 0, 0.36, 0, getMat(0xb45309));
      addBox(g, 1.38, 0.42, 0.1, 0, 0.62, -0.2, getMat(0x92400e));
      addBox(g, 0.12, 0.36, 0.44, -0.52, 0.18, 0, getMat(0x334155));
      addBox(g, 0.12, 0.36, 0.44, 0.52, 0.18, 0, getMat(0x334155));
      return g;
    }

    case 'signpost': {
      addBox(g, 0.14, 1.22, 0.14, 0, 0.61, 0, getMat(0x78350f));
      addBox(g, 0.96, 0.34, 0.1, 0.12, 1.06, 0, getMat(0xd97706));
      return g;
    }

    case 'flowerpot': {
      addMesh(g, new THREE.CylinderGeometry(0.34, 0.24, 0.42, 8), getMat(0xc2410c), 0, 0.21, 0);
      addMesh(g, new THREE.IcosahedronGeometry(0.32, 0), getMat(0x22c55e), 0, 0.52, 0);
      addMesh(g, new THREE.SphereGeometry(0.12, 5, 4), getMat(0xf472b6), 0.12, 0.72, 0.08, 0, 0, 0, false);
      return g;
    }

    default:
      return g;
  }
}

const MODEL_SHADOW_SIZES: Record<string, number> = {
  starter_cottage: 1.9,
  manor: 2.5,
  barn: 2.0,
  granary: 2.2,
  windmill: 1.7,
  greenhouse: 1.8,
  gazebo: 1.8,
  pavilion: 2.0,
  appletree: 1.5,
  sakura: 1.5,
  golden_tree: 1.7,
  bush: 0.7,
  cow: 1.5,
  horse: 1.6,
  sheep: 1.0,
  dog: 0.9,
  cat: 0.6,
  duck: 0.6,
  coop: 1.3,
  well: 1.0,
  pond: 1.5,
  fountain: 1.6,
  veggies: 1.3,
  beehive: 0.8,
};

/**
 * Sprint 3.4: collapse per-part costs into a handful of draw calls:
 *  - static inverted-hull outlines merge into one mesh per model
 *  - static shadow casters merge into one layer-1 proxy per model
 *  - animated outlines hug their own part; animated shadow casters merge
 *    into one layer-1 proxy per animated root, so they still follow motion
 * The visual result is unchanged; only the number of draw calls drops.
 */
function batchStaticModelDetails(group: THREE.Group) {
  const animatedRoots = new Set<THREE.Object3D>();
  const collectRoots = (value: unknown) => {
    if (value instanceof THREE.Object3D) animatedRoots.add(value);
    else if (Array.isArray(value)) {
      for (const item of value) if (item instanceof THREE.Object3D) animatedRoots.add(item);
    }
  };
  collectRoots(group.userData.spinTarget);
  collectRoots(group.userData.swayTarget);
  collectRoots(group.userData.head);
  collectRoots(group.userData.heads);
  collectRoots(group.userData.tail);
  collectRoots(group.userData.legs);
  collectRoots(group.userData.waterSurfaces);
  collectRoots(group.userData.waterJet);

  const findAnimatedRoot = (obj: THREE.Object3D): THREE.Object3D | null => {
    let current: THREE.Object3D | null = obj;
    while (current && current !== group) {
      if (animatedRoots.has(current)) return current;
      current = current.parent;
    }
    return null;
  };

  const outlineTargets: THREE.Mesh[] = [];
  const shadowTargets: THREE.Mesh[] = [];
  group.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || obj.userData.noOutline || obj.userData.isOutline) return;
    const material = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    if (!material) return;
    if (!material.transparent) {
      if (!obj.geometry.boundingSphere) obj.geometry.computeBoundingSphere();
      if ((obj.geometry.boundingSphere?.radius ?? 0) >= 0.3) outlineTargets.push(obj);
    }
    if (obj.castShadow) shadowTargets.push(obj);
  });

  group.updateWorldMatrix(true, false);
  const outlineScale = new THREE.Matrix4().makeScale(1.035, 1.035, 1.035);
  const outlineGeometries: THREE.BufferGeometry[] = [];
  const shadowGeometries: THREE.BufferGeometry[] = [];
  const animatedShadowGeometries = new Map<THREE.Object3D, THREE.BufferGeometry[]>();

  const relativeGeometry = (
    mesh: THREE.Mesh,
    target: THREE.Object3D,
    scaleOutline: boolean,
  ): THREE.BufferGeometry => {
    mesh.updateWorldMatrix(true, false);
    target.updateWorldMatrix(true, false);
    const targetInverse = new THREE.Matrix4().copy(target.matrixWorld).invert();
    const relative = new THREE.Matrix4().multiplyMatrices(targetInverse, mesh.matrixWorld);
    // Normalise to non-indexed so mixed primitive types merge without errors.
    const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    if (scaleOutline) geometry.applyMatrix4(outlineScale);
    geometry.applyMatrix4(relative);
    return geometry;
  };

  for (const mesh of outlineTargets) {
    if (findAnimatedRoot(mesh)) {
      const outline = new THREE.Mesh(mesh.geometry, outlineMat);
      outline.scale.setScalar(1.035);
      outline.userData.isOutline = true;
      outline.userData.sharedGeometry = true;
      outline.userData.noOutline = true;
      outline.castShadow = false;
      outline.receiveShadow = false;
      outline.renderOrder = -1;
      mesh.add(outline);
      continue;
    }
    outlineGeometries.push(relativeGeometry(mesh, group, true));
  }

  for (const mesh of shadowTargets) {
    const root = findAnimatedRoot(mesh);
    mesh.castShadow = false;
    if (root) {
      const geometries = animatedShadowGeometries.get(root) ?? [];
      geometries.push(relativeGeometry(mesh, root, false));
      animatedShadowGeometries.set(root, geometries);
    } else {
      shadowGeometries.push(relativeGeometry(mesh, group, false));
    }
  }

  const addMerged = (
    geometries: THREE.BufferGeometry[],
    material: THREE.Material,
    configure: (mesh: THREE.Mesh) => void,
    parent: THREE.Object3D = group,
  ) => {
    if (geometries.length === 0) return;
    const merged = mergeGeometries(geometries, false);
    if (merged) {
      for (const geometry of geometries) geometry.dispose();
      const mesh = new THREE.Mesh(merged, material);
      configure(mesh);
      parent.add(mesh);
      return;
    }
    // Fallback: keep the old per-mesh look if a future geometry cannot merge.
    for (const geometry of geometries) {
      const mesh = new THREE.Mesh(geometry, material);
      configure(mesh);
      parent.add(mesh);
    }
  };

  const configureShadowProxy = (mesh: THREE.Mesh) => {
    mesh.userData.noOutline = true;
    mesh.castShadow = true;
    mesh.receiveShadow = false;
    mesh.layers.set(FARM_SHADOW_PROXY_LAYER);
  };

  addMerged(outlineGeometries, outlineMat, (mesh) => {
    mesh.userData.isOutline = true;
    mesh.userData.noOutline = true;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.renderOrder = -1;
  });

  addMerged(shadowGeometries, shadowProxyMat, configureShadowProxy);
  for (const [root, geometries] of animatedShadowGeometries) {
    addMerged(geometries, shadowProxyMat, configureShadowProxy, root);
  }
}

export function createFarmModel3D(
  itemId: string,
  night: boolean,
  behavior?: FarmCatalogItem['animatedBehavior'],
): THREE.Group {
  const group = buildFarmModel3D(itemId, night);
  group.userData.animatedBehavior = behavior ?? null;
  batchStaticModelDetails(group);
  addContactShadow(group, MODEL_SHADOW_SIZES[itemId] ?? 1);
  return group;
}

/** Disposes geometry/materials owned by one placed model; shared cached assets stay alive. */
export function disposeFarmModel(group: THREE.Group) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  group.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) && !(obj instanceof THREE.Points) && !(obj instanceof THREE.Line)) return;
    const geometry = obj.geometry as THREE.BufferGeometry;
    if (!geometry.userData.shared && !obj.userData.sharedGeometry) geometries.add(geometry);
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of mats) {
      if (!mat || mat.userData.shared) continue;
      materials.add(mat);
      for (const value of Object.values(mat)) {
        if (value instanceof THREE.Texture && !value.userData.shared) textures.add(value);
      }
    }
  });

  for (const texture of textures) texture.dispose();
  for (const material of materials) material.dispose();
  for (const geometry of geometries) geometry.dispose();
  group.clear();
}

/** Called once when the farm unmounts; shared caches are rebuilt on next mount. */
export function disposeFarmModelMaterials() {
  for (const material of matCache.values()) material.dispose();
  matCache.clear();
  toonGradient?.dispose();
  toonGradient = null;
  outlineMat.dispose();
  contactShadowMat.dispose();
  contactShadowGeo.dispose();
  smokeGeo.dispose();
}
