/**
 * farm3dModels.ts — Lingua Farm 3D Model Factory
 *
 * Crafts warm, storybook PBR 3D assets (Hay Day / FarmVille 2 aesthetic):
 *  • Rich architectural details: shingled gable & gambrel roofs, half-timber framing,
 *    dormer windows, stone foundations, brick chimneys, flower boxes, porch railings.
 *  • Organic trees & plants: smooth layered foliage crowns, gnarled roots, ripe fruit,
 *    raised vegetable beds with carrots/cabbages/tomatoes, tiered blossoms.
 *  • Expressive animals: distinct silhouettes (cow bell & patches, fluffy sheep wool,
 *    horse arched neck & mane, wagging dog, sleek cat, emerald-headed duck, pecking hens).
 *  • Mobile-first draw-call merging: static sub-meshes inside each model/sub-group are
 *    merged by material via BufferGeometryUtils.mergeGeometries so high visual detail
 *    stays lightweight on mobile GPUs.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { FarmCatalogItem } from './farmCatalog';

// ─────────────────────────────────────────────────────────────
//  Shared geometry & material singletons
// ─────────────────────────────────────────────────────────────
const smokeGeo = new THREE.SphereGeometry(0.14, 7, 6);
smokeGeo.userData.shared = true;

const contactShadowGeo = new THREE.CircleGeometry(1, 24);
contactShadowGeo.userData.shared = true;

const contactShadowMat = new THREE.MeshBasicMaterial({
  color: 0x102810,
  transparent: true,
  opacity: 0.24,
  depthWrite: false,
});
contactShadowMat.userData.shared = true;

export const FARM_SHADOW_PROXY_LAYER = 1;

// ─────────────────────────────────────────────────────────────
//  Material cache (PBR, shared across all placed models)
// ─────────────────────────────────────────────────────────────
const matCache = new Map<string, THREE.MeshStandardMaterial>();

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
    side?: THREE.Side;
  } = {},
): THREE.MeshStandardMaterial {
  const r = opts.roughness ?? 0.78;
  const m = opts.metalness ?? 0.04;
  const fl = opts.flat ?? false;
  const tr = opts.transparent ?? false;
  const op = opts.opacity ?? 1;
  const em = opts.emissive ?? 0;
  const ei = opts.emissiveIntensity ?? 0;
  const sd = opts.side ?? THREE.FrontSide;
  const key = `${color}_${r}_${m}_${fl}_${tr}_${op}_${em}_${ei}_${sd}`;
  let mat = matCache.get(key);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({
      color,
      roughness: r,
      metalness: m,
      flatShading: fl,
      transparent: tr,
      opacity: op,
      depthWrite: !tr,
      emissive: em,
      emissiveIntensity: ei,
      side: sd,
    });
    mat.userData.shared = true;
    matCache.set(key, mat);
  }
  return mat;
}

export function disposeFarmModelMaterials() {
  for (const mat of matCache.values()) mat.dispose();
  matCache.clear();
}

// ─────────────────────────────────────────────────────────────
//  Mesh builders & static-mesh merger (low draw calls!)
// ─────────────────────────────────────────────────────────────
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
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  if (rx || ry || rz) mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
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
 * Merges static child meshes of `root` by (material + castShadow + nightWindow)
 * while leaving dynamic sub-groups (`userData.dynamicRoot`) and `userData.noMerge`
 * nodes intact. Disposes pre-merge temporary geometries cleanly.
 */
function mergeStaticChildren(root: THREE.Object3D) {
  root.updateMatrixWorld(true);
  const invRoot = root.matrixWorld.clone().invert();

  interface Bucket {
    mat: THREE.Material;
    cast: boolean;
    receive: boolean;
    nightWindow: boolean;
    geos: THREE.BufferGeometry[];
  }

  const buckets = new Map<string, Bucket>();
  const matIds = new Map<THREE.Material, number>();
  let nextMatId = 1;
  const toRemove: THREE.Mesh[] = [];

  const collect = (node: THREE.Object3D) => {
    for (const child of node.children) {
      if (child.userData.noMerge || child.userData.dynamicRoot) continue;
      if (child instanceof THREE.PointLight) continue;
      if (child instanceof THREE.Mesh) {
        const mat = child.material as THREE.Material;
        let mid = matIds.get(mat);
        if (!mid) {
          mid = nextMatId++;
          matIds.set(mat, mid);
        }
        const nw = Boolean(child.userData.nightWindow);
        const key = `${mid}_${child.castShadow ? 1 : 0}_${child.receiveShadow ? 1 : 0}_${nw ? 1 : 0}`;
        let bucket = buckets.get(key);
        if (!bucket) {
          bucket = {
            mat,
            cast: child.castShadow,
            receive: child.receiveShadow,
            nightWindow: nw,
            geos: [],
          };
          buckets.set(key, bucket);
        }
        const src = child.geometry;
        const g = src.index ? src.toNonIndexed() : src.clone();
        for (const attr of Object.keys(g.attributes)) {
          if (attr !== 'position' && attr !== 'normal') g.deleteAttribute(attr);
        }
        if (!g.getAttribute('normal')) g.computeVertexNormals();
        const relMat = new THREE.Matrix4().multiplyMatrices(invRoot, child.matrixWorld);
        g.applyMatrix4(relMat);
        bucket.geos.push(g);
        toRemove.push(child);
      } else {
        collect(child);
      }
    }
  };

  collect(root);

  for (const mesh of toRemove) {
    mesh.parent?.remove(mesh);
    if (!mesh.geometry.userData.shared) mesh.geometry.dispose();
  }

  // Remove empty static helper groups left behind after hoisting meshes
  const pruneEmpty = (node: THREE.Object3D) => {
    for (const child of [...node.children]) {
      if (child.userData.noMerge || child.userData.dynamicRoot) continue;
      if (child instanceof THREE.Group) {
        pruneEmpty(child);
        if (child.children.length === 0) node.remove(child);
      }
    }
  };
  pruneEmpty(root);

  for (const bucket of buckets.values()) {
    if (bucket.geos.length === 0) continue;
    const merged = bucket.geos.length === 1 ? bucket.geos[0] : mergeGeometries(bucket.geos, false);
    if (bucket.geos.length > 1) {
      for (const g of bucket.geos) g.dispose();
    }
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, bucket.mat);
    mesh.castShadow = bucket.cast;
    mesh.receiveShadow = bucket.receive;
    if (bucket.nightWindow) mesh.userData.nightWindow = true;
    root.add(mesh);
  }
}

/** Two-slope shingled gable roof with eaves, fascia trim & ridge cap */
function addGableRoof(
  parent: THREE.Object3D,
  width: number,
  depth: number,
  height: number,
  baseY: number,
  roofMat: THREE.Material,
  gableMat: THREE.Material,
  ridgeMat: THREE.Material,
  shingleAccentMat?: THREE.Material,
) {
  const overhang = 0.30;
  const halfW = width / 2 + overhang;
  const slopeLen = Math.hypot(halfW, height);
  const angle = Math.atan2(height, halfW);
  const roofDepth = depth + overhang * 2;

  // Main slopes
  addMesh(
    parent,
    new THREE.BoxGeometry(slopeLen, 0.14, roofDepth),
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
    new THREE.BoxGeometry(slopeLen, 0.14, roofDepth),
    roofMat,
    halfW / 2,
    baseY + height / 2,
    0,
    0,
    0,
    -angle,
  );

  // Overlapping shingle courses for warm sculpted texture
  if (shingleAccentMat) {
    for (const side of [-1, 1]) {
      for (let tier = 0; tier < 2; tier++) {
        const frac = 0.28 + tier * 0.38;
        const cx = side * halfW * frac;
        const cy = baseY + height * (1 - frac) + 0.06;
        addMesh(
          parent,
          new THREE.BoxGeometry(slopeLen * 0.34, 0.055, roofDepth + 0.02),
          shingleAccentMat,
          cx,
          cy,
          0,
          0,
          0,
          -side * angle,
          false,
        );
      }
    }
  }

  // White/timber eave fascia boards along front & back
  for (const sz of [-roofDepth / 2 + 0.04, roofDepth / 2 - 0.04]) {
    addMesh(
      parent,
      new THREE.BoxGeometry(slopeLen + 0.04, 0.16, 0.08),
      ridgeMat,
      -halfW / 2,
      baseY + height / 2 - 0.02,
      sz,
      0,
      0,
      angle,
      false,
    );
    addMesh(
      parent,
      new THREE.BoxGeometry(slopeLen + 0.04, 0.16, 0.08),
      ridgeMat,
      halfW / 2,
      baseY + height / 2 - 0.02,
      sz,
      0,
      0,
      -angle,
      false,
    );
  }

  // Ridge beam
  addBox(parent, 0.22, 0.20, roofDepth + 0.14, 0, baseY + height + 0.05, 0, ridgeMat);

  // Triangular gables (inset slightly inside wall planes so zero z-fighting)
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, height - 0.02);
  shape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(shape, { depth: depth - 0.04, bevelEnabled: false });
  addMesh(parent, gableGeo, gableMat, 0, baseY - 0.01, -(depth - 0.04) / 2);
}

/** Classic Hay Day two-pitch gambrel barn roof */
function addGambrelRoof(
  parent: THREE.Object3D,
  width: number,
  depth: number,
  baseY: number,
  roofMat: THREE.Material,
  gableMat: THREE.Material,
  trimMat: THREE.Material,
) {
  const overhang = 0.28;
  const roofD = depth + overhang * 2;
  const halfW = width / 2;
  const kneeX = halfW * 0.56;
  const kneeY = 0.78;
  const peakY = 1.32;

  // Lower steep slopes
  const lowerLen = Math.hypot(halfW + overhang - kneeX, kneeY);
  const lowerAng = Math.atan2(kneeY, halfW + overhang - kneeX);
  // Upper gentle slopes
  const upperLen = Math.hypot(kneeX + 0.06, peakY - kneeY);
  const upperAng = Math.atan2(peakY - kneeY, kneeX);

  for (const s of [-1, 1]) {
    addMesh(
      parent,
      new THREE.BoxGeometry(lowerLen, 0.13, roofD),
      roofMat,
      s * (kneeX + (halfW + overhang - kneeX) / 2),
      baseY + kneeY / 2,
      0,
      0,
      0,
      -s * lowerAng,
    );
    addMesh(
      parent,
      new THREE.BoxGeometry(upperLen, 0.13, roofD),
      roofMat,
      s * (kneeX / 2),
      baseY + kneeY + (peakY - kneeY) / 2,
      0,
      0,
      0,
      -s * upperAng,
    );
  }
  addBox(parent, 0.20, 0.18, roofD + 0.12, 0, baseY + peakY + 0.04, 0, trimMat);

  // Gambrel end walls
  const shape = new THREE.Shape();
  shape.moveTo(-halfW, 0);
  shape.lineTo(halfW, 0);
  shape.lineTo(kneeX, kneeY);
  shape.lineTo(0, peakY);
  shape.lineTo(-kneeX, kneeY);
  shape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(shape, { depth: depth - 0.04, bevelEnabled: false });
  addMesh(parent, gableGeo, gableMat, 0, baseY - 0.01, -(depth - 0.04) / 2);
}

/** Soft blobby contact shadow so models sit grounded on the meadow */
export function addContactShadow(group: THREE.Group, size: number) {
  const shadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.014;
  shadow.scale.set(size, size * 0.78, 1);
  shadow.renderOrder = 1;
  shadow.userData.sharedGeometry = true;
  shadow.userData.noOutline = true;
  shadow.userData.noMerge = true;
  group.add(shadow);
}

/** Night-sensitive emissive + PointLight toggle */
function setNightEmissive(group: THREE.Object3D, night: boolean) {
  group.traverse((obj) => {
    if (obj instanceof THREE.PointLight) obj.intensity = night ? 5.2 : 0;
    if (obj instanceof THREE.Mesh && obj.userData.nightWindow) {
      const mat = obj.material as THREE.MeshStandardMaterial;
      mat.color.setHex(night ? 0xfef08a : 0x8ec5fc);
      mat.emissive.setHex(0xfbbf24);
      mat.emissiveIntensity = night ? 1.55 : 0;
    }
  });
}

export function updateModelNightState(group: THREE.Object3D, night: boolean) {
  setNightEmissive(group, night);
}

// ─────────────────────────────────────────────────────────────
//  Dispose helpers (non-shared geometry only)
// ─────────────────────────────────────────────────────────────
export function disposeFarmModel(group: THREE.Group) {
  group.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    if (!obj.geometry.userData.shared) obj.geometry.dispose();
  });
  group.clear();
}

// ─────────────────────────────────────────────────────────────
//  Smoke puff system (chimneys)
// ─────────────────────────────────────────────────────────────
function addSmokePuffs(group: THREE.Group, x: number, y: number, z: number) {
  const puffs: THREE.Mesh[] = [];
  const mat = getMat(0xf1f5f9, { transparent: true, opacity: 0.48, flat: false, roughness: 1 });
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(smokeGeo, mat);
    puff.position.set(x, y + i * 0.28, z);
    puff.scale.setScalar(0.55 + i * 0.28);
    puff.userData.smokePhase = i / 4;
    puff.userData.smokeBaseX = x;
    puff.userData.smokeBaseY = y + i * 0.28;
    puff.userData.smokeBaseZ = z;
    puff.userData.noOutline = true;
    puff.userData.noMerge = true;
    puff.castShadow = false;
    group.add(puff);
    puffs.push(puff);
  }
  group.userData.smokePuffs = puffs;
}

// ─────────────────────────────────────────────────────────────
//  Reusable sub-builders
// ─────────────────────────────────────────────────────────────

/** Lush rounded tree with multi-layered smooth canopy clusters & gnarled roots */
function buildTree(
  darkCol: number,
  midCol: number,
  topCol: number,
  fruitCol: number | null,
  scale = 1,
): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = getMat(0x6b3e1b, { roughness: 0.92, flat: false });
  const barkDark = getMat(0x4d2c12, { roughness: 0.95 });

  // Gnarled trunk + root flares
  addMesh(g, new THREE.CylinderGeometry(0.18, 0.34, 1.72, 10), trunkMat, 0, 0.85, 0);
  for (let r = 0; r < 4; r++) {
    const a = (r * Math.PI) / 2 + 0.35;
    addMesh(
      g,
      new THREE.CylinderGeometry(0.08, 0.18, 0.62, 7),
      barkDark,
      Math.cos(a) * 0.28,
      0.16,
      Math.sin(a) * 0.28,
      Math.sin(a) * 0.72,
      0,
      -Math.cos(a) * 0.72,
    );
  }
  // Forked boughs
  addMesh(g, new THREE.CylinderGeometry(0.09, 0.15, 0.95, 7), trunkMat, -0.32, 1.44, 0.10, 0.14, 0, 0.58);
  addMesh(g, new THREE.CylinderGeometry(0.09, 0.14, 0.88, 7), trunkMat, 0.30, 1.48, -0.12, -0.16, 0, -0.54);

  mergeStaticChildren(g);

  // Swaying leafy canopy (merged internally by material!)
  const canopy = new THREE.Group();
  canopy.position.y = 1.72;
  canopy.userData.dynamicRoot = true;

  const blobs: [number, number, number, number, number][] = [
    [0, 0.56, 0, 1.06, midCol],
    [-0.70, 0.18, 0.38, 0.78, darkCol],
    [0.72, 0.22, -0.30, 0.76, darkCol],
    [0.24, 0.26, 0.68, 0.72, midCol],
    [-0.28, 0.28, -0.64, 0.72, darkCol],
    [-0.48, 0.74, 0.42, 0.68, midCol],
    [0.52, 0.76, 0.32, 0.66, midCol],
    [-0.26, 1.04, -0.20, 0.74, topCol],
    [0.34, 1.06, 0.18, 0.68, topCol],
    [0, 1.30, 0, 0.58, topCol],
  ];
  for (const [bx, by, bz, r, col] of blobs) {
    const blob = addMesh(
      canopy,
      new THREE.IcosahedronGeometry(r, 2),
      getMat(col, { roughness: 0.82, flat: false }),
      bx,
      by,
      bz,
    );
    blob.scale.set(1.04, 0.84, 1.04);
  }

  if (fruitCol !== null) {
    const fMat = getMat(fruitCol, { roughness: 0.36, metalness: 0.06, flat: false });
    const fGeo = new THREE.SphereGeometry(0.115, 8, 7);
    for (const [fx, fy, fz] of [
      [-0.84, 0.20, 0.56],
      [0.80, 0.36, 0.44],
      [0.10, 0.98, 0.76],
      [-0.46, 0.76, -0.74],
      [0.58, 0.74, -0.52],
      [0.38, 0.16, 0.82],
      [-0.64, 0.72, 0.54],
    ]) {
      addMesh(canopy, fGeo, fMat, fx, fy, fz, 0, 0, 0, false);
    }
  }

  mergeStaticChildren(canopy);
  g.add(canopy);
  g.userData.swayTarget = canopy;
  g.scale.setScalar(scale);
  addContactShadow(g, 1.45 * scale);
  return g;
}

/** Sculpted quadruped animal with distinct Hay Day silhouette */
function buildQuadruped(
  bodyCol: number,
  accentCol: number,
  scale: number,
  opts: {
    spots?: boolean;
    longNeck?: boolean;
    fluffy?: boolean;
    floppyEars?: boolean;
    collarCol?: number;
    bell?: boolean;
    muzzleCol?: number;
    horns?: boolean;
    blaze?: boolean;
    udder?: boolean;
    animBehavior?: string;
  } = {},
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = getMat(bodyCol, { roughness: 0.74, flat: false });
  const darkMat = getMat(accentCol, { roughness: 0.78, flat: false });
  const hoofMat = getMat(0x27272a, { roughness: 0.88 });

  // Torso
  if (opts.fluffy) {
    for (const [ox, oy, oz, r] of [
      [0, 0.58, 0, 0.46],
      [0, 0.56, 0.28, 0.39],
      [0, 0.56, -0.28, 0.39],
      [0.22, 0.56, 0, 0.36],
      [-0.22, 0.56, 0, 0.36],
      [0, 0.74, 0, 0.38],
    ] as [number, number, number, number][]) {
      addMesh(g, new THREE.IcosahedronGeometry(r, 2), bodyMat, ox, oy, oz);
    }
  } else {
    const barrel = addMesh(
      g,
      new THREE.CapsuleGeometry(0.34, 0.62, 8, 12),
      bodyMat,
      0,
      0.64,
      0,
      Math.PI / 2,
      0,
      0,
    );
    barrel.scale.set(1.06, 1, 0.94);
    if (opts.spots) {
      const p1 = addMesh(g, new THREE.SphereGeometry(0.24, 10, 8), darkMat, 0.16, 0.72, -0.10, 0, 0, 0, false);
      p1.scale.set(0.95, 0.85, 1.2);
      const p2 = addMesh(g, new THREE.SphereGeometry(0.20, 10, 8), darkMat, -0.18, 0.66, 0.24, 0, 0, 0, false);
      p2.scale.set(0.95, 0.9, 1.1);
      addMesh(g, new THREE.SphereGeometry(0.16, 8, 6), darkMat, -0.12, 0.78, -0.30, 0, 0, 0, false);
    }
    if (opts.udder) {
      addMesh(g, new THREE.SphereGeometry(0.14, 8, 6), getMat(0xf9a8d4, { roughness: 0.65 }), 0, 0.36, -0.18, 0, 0, 0, false);
    }
  }

  if (opts.collarCol) {
    addMesh(
      g,
      new THREE.TorusGeometry(0.23, 0.048, 8, 14),
      getMat(opts.collarCol),
      0,
      0.74,
      0.45,
      Math.PI / 2.5,
      0,
      0,
      false,
    );
    if (opts.bell) {
      addMesh(
        g,
        new THREE.CylinderGeometry(0.045, 0.068, 0.11, 8),
        getMat(0xfbbf24, { metalness: 0.68, roughness: 0.28 }),
        0,
        0.54,
        0.58,
        0,
        0,
        0,
        false,
      );
    }
  }

  // Merge static torso + spots + collar before adding animated legs/head/tail
  mergeStaticChildren(g);

  // 4 articulated legs + hooves
  const legs: THREE.Mesh[] = [];
  const legGeo = new THREE.CylinderGeometry(0.078, 0.056, 0.48, 8);
  for (const [lx, lz] of [
    [-0.20, 0.36],
    [0.20, 0.36],
    [-0.20, -0.36],
    [0.20, -0.36],
  ]) {
    const leg = addMesh(g, legGeo, opts.fluffy ? darkMat : bodyMat, lx, 0.24, lz);
    leg.userData.dynamicRoot = true;
    addMesh(leg, new THREE.CylinderGeometry(0.062, 0.068, 0.09, 8), hoofMat, 0, -0.22, 0, 0, 0, 0, false);
    legs.push(leg);
  }
  g.userData.legs = legs;

  // Head group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, opts.longNeck ? 0.90 : 0.76, 0.50);
  headGroup.userData.dynamicRoot = true;

  if (opts.longNeck) {
    addMesh(headGroup, new THREE.CylinderGeometry(0.14, 0.22, 0.58, 10), bodyMat, 0, 0.25, 0.12, 0.42, 0, 0);
    for (let m = 0; m < 5; m++) {
      addBox(headGroup, 0.065, 0.16, 0.12, 0, 0.10 + m * 0.13, -0.02 + m * 0.045, darkMat);
    }
  }

  const headY = opts.longNeck ? 0.50 : 0.10;
  const headZ = opts.longNeck ? 0.28 : 0.18;
  const skull = addMesh(
    headGroup,
    new THREE.SphereGeometry(0.25, 10, 8),
    opts.fluffy ? darkMat : bodyMat,
    0,
    headY,
    headZ,
  );
  skull.scale.set(0.92, 0.92, 1.15);

  if (opts.fluffy) {
    // Fluffy wool crown on sheep head
    addMesh(headGroup, new THREE.IcosahedronGeometry(0.18, 1), bodyMat, 0, headY + 0.16, headZ - 0.04);
  }

  const muzzMat = opts.muzzleCol ? getMat(opts.muzzleCol, { flat: false }) : opts.fluffy ? darkMat : bodyMat;
  const muzzle = addMesh(headGroup, new THREE.SphereGeometry(0.175, 9, 8), muzzMat, 0, headY - 0.05, headZ + 0.23);
  muzzle.scale.set(1.06, 0.78, 0.95);

  if (opts.blaze) {
    addBox(headGroup, 0.075, 0.22, 0.06, 0, headY + 0.02, headZ + 0.22, getMat(0xffffff), false);
  }

  const eyeMat = getMat(0x18181b, { roughness: 0.18, flat: false });
  addMesh(headGroup, new THREE.SphereGeometry(0.038, 6, 5), eyeMat, -0.11, headY + 0.07, headZ + 0.21, 0, 0, 0, false);
  addMesh(headGroup, new THREE.SphereGeometry(0.038, 6, 5), eyeMat, 0.11, headY + 0.07, headZ + 0.21, 0, 0, 0, false);
  addMesh(headGroup, new THREE.SphereGeometry(0.046, 6, 5), eyeMat, 0, headY - 0.01, headZ + 0.36, 0, 0, 0, false);

  for (const ex of [-0.20, 0.20]) {
    if (opts.floppyEars) {
      addMesh(
        headGroup,
        new THREE.CapsuleGeometry(0.055, 0.15, 4, 6),
        darkMat,
        ex,
        headY + 0.01,
        headZ - 0.02,
        0,
        0,
        ex < 0 ? 0.26 : -0.26,
      );
    } else {
      addMesh(
        headGroup,
        new THREE.ConeGeometry(0.076, 0.19, 6),
        darkMat,
        ex,
        headY + 0.24,
        headZ - 0.04,
        0,
        0,
        ex < 0 ? 0.32 : -0.32,
      );
    }
  }

  if (opts.horns) {
    const hornMat = getMat(0xf1e3c4, { roughness: 0.52 });
    addMesh(headGroup, new THREE.ConeGeometry(0.046, 0.20, 6), hornMat, -0.17, headY + 0.25, headZ, 0, 0, 0.58);
    addMesh(headGroup, new THREE.ConeGeometry(0.046, 0.20, 6), hornMat, 0.17, headY + 0.25, headZ, 0, 0, -0.58);
  }

  mergeStaticChildren(headGroup);
  g.add(headGroup);
  g.userData.head = headGroup;
  g.userData.heads = [headGroup];
  g.userData.animatedBehavior = opts.animBehavior ?? 'graze';

  // Tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.72, -0.54);
  tail.userData.dynamicRoot = true;
  addMesh(tail, new THREE.CylinderGeometry(0.032, 0.046, 0.40, 6), darkMat, 0, -0.15, -0.06, -0.45, 0, 0);
  g.add(tail);
  g.userData.tail = tail;

  g.scale.setScalar(scale);
  addContactShadow(g, 0.95 * scale);
  return g;
}

/** Cozy Hay Day Farmhouse / Grand Manor with half-timber framing, dormer & flower boxes */
function buildCottage(large: boolean, night: boolean): THREE.Group {
  const g = new THREE.Group();
  const s = large ? 1.32 : 1.04;

  const stoneMat = getMat(0x887f74, { roughness: 0.94, flat: true });
  const wallMat = getMat(large ? 0xfdf7e7 : 0xf9f0d8, { roughness: 0.82 });
  const timberMat = getMat(0x6e4423, { roughness: 0.86 });
  const trimMat = getMat(0xfefcf6, { roughness: 0.72 });
  const roofMat = getMat(large ? 0x1d543d : 0xc8432b, { roughness: 0.70 });
  const roofShadeMat = getMat(large ? 0x16412f : 0xa5331e, { roughness: 0.76 });
  const doorMat = getMat(0x5a3018, { roughness: 0.84 });
  const brickMat = getMat(0x9a4432, { roughness: 0.90 });

  const w = 2.75 * s;
  const d = 2.25 * s;
  const h = large ? 1.94 : 1.46;

  // Cobblestone foundation + corner quoins
  addBox(g, w + 0.24, 0.30, d + 0.24, 0, 0.15, 0, stoneMat);
  for (const qx of [-w / 2 - 0.02, w / 2 + 0.02]) {
    for (const qz of [-d / 2 - 0.02, d / 2 + 0.02]) {
      addBox(g, 0.22, 0.36, 0.22, qx, 0.18, qz, getMat(0x6d655b), false);
    }
  }

  // Main stucco walls
  addBox(g, w, h, d, 0, 0.30 + h / 2, 0, wallMat);

  // Half-timber framing (posts + middle crossbeams + gable diagonal braces)
  for (const px of [-w / 2, w / 2]) {
    for (const pz of [-d / 2, d / 2]) {
      addBox(g, 0.15, h + 0.06, 0.15, px, 0.30 + h / 2, pz, timberMat);
    }
  }
  // Horizontal timber tie beam under eaves
  addBox(g, w + 0.10, 0.11, d + 0.10, 0, 0.30 + h - 0.04, 0, timberMat, false);
  if (large) {
    addBox(g, w + 0.10, 0.13, d + 0.10, 0, 1.32, 0, timberMat, false);
  }

  // Gable roof with shingle courses
  const roofH = large ? 1.24 : 1.04;
  addGableRoof(g, w, d, roofH, 0.30 + h, roofMat, wallMat, trimMat, roofShadeMat);

  // Cozy roof dormer on the front-right slope
  const dormX = large ? 0.65 : 0.42;
  const dormY = 0.30 + h + 0.42;
  const dormZ = d / 2 - 0.36;
  addBox(g, 0.66, 0.56, 0.70, dormX, dormY, dormZ, wallMat);
  addGableRoof(g, 0.68, 0.72, 0.34, dormY + 0.26, roofMat, wallMat, trimMat);

  // Covered front veranda with timber deck, steps & posts
  const pz = d / 2 + 0.42;
  addBox(g, 1.56 * s, 0.16, 0.88, 0, 0.08, pz, getMat(0x8c5a32));
  // Porch steps
  addBox(g, 0.92 * s, 0.09, 0.28, 0, 0.045, pz + 0.54, stoneMat, false);
  // Veranda posts + railing
  addBox(g, 0.12, 1.20, 0.12, -0.68 * s, 0.74, pz + 0.34, timberMat);
  addBox(g, 0.12, 1.20, 0.12, 0.68 * s, 0.74, pz + 0.34, timberMat);
  addBox(g, 0.32 * s, 0.08, 0.08, -0.54 * s, 0.52, pz + 0.34, trimMat, false);
  addBox(g, 0.32 * s, 0.08, 0.08, 0.54 * s, 0.52, pz + 0.34, trimMat, false);
  // Veranda awning roof
  addMesh(g, new THREE.BoxGeometry(1.74 * s, 0.11, 0.96), roofMat, 0, 1.32, pz, 0.24, 0, 0);

  // Oak door + threshold + brass knob
  addBox(g, 0.56, 1.02, 0.10, 0, 0.80, d / 2 + 0.02, doorMat);
  addBox(g, 0.66, 0.10, 0.14, 0, 1.33, d / 2 + 0.02, timberMat, false);
  addMesh(
    g,
    new THREE.SphereGeometry(0.052, 8, 6),
    getMat(0xfbbf24, { metalness: 0.76, roughness: 0.24 }),
    0.18,
    0.76,
    d / 2 + 0.10,
    0,
    0,
    0,
    false,
  );

  // Brick/stone chimney + terracotta pot
  const chX = 0.84 * s;
  const chZ = -0.44 * s;
  addBox(g, 0.44, 1.54, 0.44, chX, 0.30 + h + 0.74, chZ, brickMat);
  addBox(g, 0.54, 0.13, 0.54, chX, 0.30 + h + 1.50, chZ, stoneMat);
  addMesh(g, new THREE.CylinderGeometry(0.11, 0.13, 0.20, 8), roofMat, chX, 0.30 + h + 1.64, chZ);

  // Windows with warm timber shutters & overflowing flower boxes
  const addWin = (wx: number, wy: number, wz: number, ry = 0, withBox = false, wScale = 1) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    wg.rotation.y = ry;
    wg.scale.setScalar(wScale);

    addBox(wg, 0.52, 0.52, 0.08, 0, 0, 0, timberMat);
    const glass = addBox(
      wg,
      0.38,
      0.38,
      0.10,
      0,
      0,
      0,
      getMat(0x8ec5fc, { roughness: 0.16, metalness: 0.24, emissive: 0xfbbf24, emissiveIntensity: 0 }),
    );
    glass.userData.nightWindow = true;
    addBox(wg, 0.045, 0.38, 0.11, 0, 0, 0, trimMat, false);
    addBox(wg, 0.38, 0.045, 0.11, 0, 0, 0, trimMat, false);

    // Painted shutters on sides
    const shutterMat = getMat(large ? 0x16412f : 0x2e6f40);
    addBox(wg, 0.14, 0.48, 0.06, -0.34, 0, 0.02, shutterMat, false);
    addBox(wg, 0.14, 0.48, 0.06, 0.34, 0, 0.02, shutterMat, false);

    if (withBox) {
      addBox(wg, 0.56, 0.15, 0.22, 0, -0.33, 0.11, doorMat);
      addBox(wg, 0.52, 0.10, 0.18, 0, -0.25, 0.11, getMat(0x22c55e), false);
      addMesh(wg, new THREE.SphereGeometry(0.075, 6, 5), getMat(0xf472b6), -0.15, -0.19, 0.13, 0, 0, 0, false);
      addMesh(wg, new THREE.SphereGeometry(0.075, 6, 5), getMat(0xfacc15), 0.02, -0.18, 0.14, 0, 0, 0, false);
      addMesh(wg, new THREE.SphereGeometry(0.070, 6, 5), getMat(0xfb7185), 0.16, -0.19, 0.12, 0, 0, 0, false);
    }
    g.add(wg);
  };

  addWin(-0.88 * s, 1.00, d / 2 + 0.02, 0, true);
  addWin(0.88 * s, 1.00, d / 2 + 0.02, 0, true);
  addWin(w / 2 + 0.02, 1.00, 0, Math.PI / 2, true);
  addWin(-w / 2 - 0.02, 1.00, 0, -Math.PI / 2, false);
  // Dormer window
  addWin(dormX, dormY, dormZ + 0.36, 0, false, 0.68);
  if (large) {
    addWin(-0.68 * s, 1.78, d / 2 + 0.02, 0, false);
    addWin(0.68 * s, 1.78, d / 2 + 0.02, 0, false);
  }

  // Merge all static architecture + windows (nightWindow bucket stays tagged!)
  mergeStaticChildren(g);

  // Dynamic chimney smoke + night porch lantern
  addSmokePuffs(g, chX, 0.30 + h + 1.72, chZ);

  const lamp = new THREE.PointLight(0xffb84d, night ? 5.2 : 0, 11, 1.5);
  lamp.position.set(0, 1.38, pz + 0.48);
  g.add(lamp);

  setNightEmissive(g, night);
  addContactShadow(g, 2.55 * s);
  return g;
}

// ─────────────────────────────────────────────────────────────
//  createFarmModel3D — public entry point
// ─────────────────────────────────────────────────────────────
export function createFarmModel3D(itemId: string, night: boolean): THREE.Group {
  const g = new THREE.Group();

  switch (itemId) {
    // ── Houses ──────────────────────────────────────────────
    case 'starter_cottage':
      return buildCottage(false, night);
    case 'manor':
      return buildCottage(true, night);

    // ── Barn & Red Granary (Hay Day Gambrel Barn + Silo) ────
    case 'barn':
    case 'granary': {
      const isGranary = itemId === 'granary';
      const wallCol = isGranary ? 0xc23326 : 0xb86f38;
      const roofCol = isGranary ? 0x3b495e : 0x475569;
      const trim = getMat(0xfaf8f2, { roughness: 0.72 });
      const wallMat = getMat(wallCol, { roughness: 0.80 });
      const darkWood = getMat(0x7c3415, { roughness: 0.86 });

      // Stone base + main hall
      addBox(g, 2.86, 0.28, 2.46, 0, 0.14, 0, getMat(0x7f766b));
      addBox(g, 2.68, 1.52, 2.28, 0, 1.02, 0, wallMat);
      addGambrelRoof(g, 2.68, 2.28, 1.78, getMat(roofCol), wallMat, trim);

      // White corner posts
      for (const cx of [-1.34, 1.34]) {
        for (const cz of [-1.14, 1.14]) {
          addBox(g, 0.13, 1.56, 0.13, cx, 1.02, cz, trim, false);
        }
      }

      // Double X-braced barn doors (front)
      addBox(g, 1.08, 1.22, 0.09, 0, 0.86, 1.16, darkWood);
      addBox(g, 1.18, 0.09, 0.11, 0, 1.48, 1.17, trim, false);
      addBox(g, 0.07, 1.22, 0.11, 0, 0.86, 1.17, trim, false);
      for (const sx of [-0.26, 0.26]) {
        addMesh(g, new THREE.BoxGeometry(0.06, 1.18, 0.11), trim, sx, 0.86, 1.18, 0, 0, 0.42, false);
        addMesh(g, new THREE.BoxGeometry(0.06, 1.18, 0.11), trim, sx, 0.86, 1.18, 0, 0, -0.42, false);
      }

      // Loft shutter window + projecting pulley beam
      addBox(g, 0.58, 0.56, 0.10, 0, 2.18, 1.15, trim);
      addBox(g, 0.46, 0.44, 0.12, 0, 2.18, 1.16, darkWood, false);
      addBox(g, 0.14, 0.14, 0.48, 0, 3.00, 1.24, getMat(0x5c341c));

      // Side stall windows
      for (const sz of [-0.52, 0.52]) {
        addBox(g, 0.10, 0.42, 0.42, -1.35, 1.12, sz, trim);
        addBox(g, 0.12, 0.30, 0.30, -1.36, 1.12, sz, getMat(0x93c5fd), false);
      }

      // Golden hay bales beside barn
      const hayMat = getMat(0xeab308, { roughness: 0.90 });
      addMesh(g, new THREE.CylinderGeometry(0.32, 0.32, 0.58, 10), hayMat, -1.74, 0.32, 0.56, Math.PI / 2, 0.3, 0);
      addMesh(g, new THREE.CylinderGeometry(0.28, 0.28, 0.52, 10), hayMat, -1.66, 0.28, -0.18, Math.PI / 2, -0.2, 0);

      if (isGranary) {
        // Classic Hay Day red & cream grain silo with steel bands & cupola dome
        addMesh(g, new THREE.CylinderGeometry(0.64, 0.68, 2.90, 14), getMat(0xc83a2c), 1.82, 1.45, -0.26);
        for (const by of [0.65, 1.45, 2.25, 2.82]) {
          addMesh(
            g,
            new THREE.TorusGeometry(0.66, 0.035, 6, 16),
            getMat(0xe2e8f0, { metalness: 0.38, roughness: 0.36 }),
            1.82,
            by,
            -0.26,
            Math.PI / 2,
            0,
            0,
            false,
          );
        }
        addMesh(
          g,
          new THREE.ConeGeometry(0.72, 0.72, 14),
          getMat(0xf1f5f9, { metalness: 0.24, roughness: 0.42 }),
          1.82,
          3.22,
          -0.26,
        );
      }

      mergeStaticChildren(g);
      addContactShadow(g, isGranary ? 2.6 : 2.3);
      return g;
    }

    // ── Windmill ─────────────────────────────────────────────
    case 'windmill': {
      const stoneMat = getMat(0x887f74, { roughness: 0.94 });
      const plasterMat = getMat(0xf4ede0, { roughness: 0.84 });
      const woodMat = getMat(0x6e4423, { roughness: 0.86 });
      const roofMat = getMat(0xb63a24, { roughness: 0.74 });

      addMesh(g, new THREE.CylinderGeometry(1.24, 1.36, 0.34, 12), stoneMat, 0, 0.17, 0);
      addMesh(g, new THREE.CylinderGeometry(0.72, 1.14, 3.28, 12), plasterMat, 0, 1.94, 0);
      // Timber observation balcony + posts
      addMesh(g, new THREE.CylinderGeometry(1.12, 1.12, 0.14, 12), woodMat, 0, 2.38, 0);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        addBox(g, 0.07, 0.32, 0.07, Math.cos(a) * 1.04, 2.58, Math.sin(a) * 1.04, woodMat, false);
      }
      addMesh(g, new THREE.TorusGeometry(1.04, 0.04, 6, 16), woodMat, 0, 2.74, 0, Math.PI / 2);
      // Conical shingled roof + finial
      addMesh(g, new THREE.ConeGeometry(0.92, 1.12, 12), roofMat, 0, 4.02, 0);
      addMesh(g, new THREE.SphereGeometry(0.10, 8, 6), getMat(0xfbbf24, { metalness: 0.65 }), 0, 4.62, 0);
      // Arched door & tower window
      addBox(g, 0.50, 0.94, 0.14, 0, 0.68, 1.02, woodMat);
      const win = addBox(g, 0.32, 0.40, 0.14, 0, 1.82, 0.86, getMat(0x8ec5fc, { emissive: 0xfbbf24, emissiveIntensity: 0 }));
      win.userData.nightWindow = true;

      mergeStaticChildren(g);

      // Rotating 4-sail lattice rotor
      const rotor = new THREE.Group();
      rotor.position.set(0, 3.22, 0.84);
      rotor.userData.dynamicRoot = true;
      const sailMat = getMat(0xfffbeb, { roughness: 0.68 });
      const sparMat = getMat(0x5c3a1e);
      addMesh(rotor, new THREE.CylinderGeometry(0.14, 0.14, 0.28, 8), sparMat, 0, 0, 0, Math.PI / 2);
      for (let i = 0; i < 4; i++) {
        const arm = new THREE.Group();
        arm.rotation.z = (i * Math.PI) / 2;
        addBox(arm, 0.10, 1.98, 0.08, 0, 0.98, 0, sparMat);
        addBox(arm, 0.48, 1.46, 0.035, 0.28, 1.12, 0.02, sailMat);
        // Cross battens
        for (const by of [0.55, 1.12, 1.68]) {
          addBox(arm, 0.50, 0.05, 0.055, 0.28, by, 0.03, sparMat, false);
        }
        rotor.add(arm);
      }
      mergeStaticChildren(rotor);
      g.add(rotor);
      g.userData.spinTarget = rotor;
      addContactShadow(g, 1.85);
      return g;
    }

    // ── Victorian Glass Greenhouse ─────────────────────────────
    case 'greenhouse': {
      addBox(g, 2.52, 0.40, 2.04, 0, 0.20, 0, getMat(0x8b5a46));
      const frame = getMat(0xf8fafc, { roughness: 0.45 });
      for (const fx of [-1.20, 0, 1.20]) {
        for (const fz of [-0.96, 0.96]) {
          addBox(g, 0.09, 1.30, 0.09, fx, 1.00, fz, frame);
        }
      }
      // Roof ridge cresting
      addBox(g, 2.48, 0.08, 0.12, 0, 2.40, 0, frame, false);

      // Interior terracotta pots & lush greens
      const potMat = getMat(0xc2410c);
      for (const [px, pz] of [
        [-0.58, -0.34],
        [0.58, -0.34],
        [-0.58, 0.34],
        [0.58, 0.34],
      ]) {
        addMesh(g, new THREE.CylinderGeometry(0.24, 0.18, 0.34, 8), potMat, px, 0.56, pz, 0, 0, 0, false);
        addMesh(g, new THREE.IcosahedronGeometry(0.26, 1), getMat(0x22c55e), px, 0.82, pz, 0, 0, 0, false);
        addMesh(g, new THREE.SphereGeometry(0.07, 6, 5), getMat(0xef4444), px + 0.1, 0.92, pz + 0.12, 0, 0, 0, false);
      }

      // Translucent glass shell
      const glassMat = getMat(0xbbe6fd, { transparent: true, opacity: 0.42, roughness: 0.12, metalness: 0.12 });
      addBox(g, 2.34, 1.22, 1.88, 0, 1.00, 0, glassMat, false);
      addGableRoof(g, 2.36, 1.90, 0.78, 1.58, glassMat, glassMat, frame);

      mergeStaticChildren(g);
      const lamp = new THREE.PointLight(0xfde68a, night ? 4.2 : 0, 8, 1.6);
      lamp.position.set(0, 1.4, 0);
      g.add(lamp);
      addContactShadow(g, 1.9);
      return g;
    }

    // ── Cobblestone Wishing Well ─────────────────────────────
    case 'well': {
      const stoneMat = getMat(0x94a3b8, { roughness: 0.92 });
      const woodMat = getMat(0x78350f, { roughness: 0.88 });
      addMesh(g, new THREE.CylinderGeometry(0.70, 0.78, 0.74, 14), stoneMat, 0, 0.37, 0);
      // Stone rim blocks
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5;
        addMesh(
          g,
          new THREE.BoxGeometry(0.32, 0.14, 0.24),
          getMat(i % 2 === 0 ? 0xa3b1c2 : 0x7c8a9b),
          Math.cos(a) * 0.66,
          0.76,
          Math.sin(a) * 0.66,
          0,
          -a,
          0,
          false,
        );
      }
      addMesh(g, new THREE.CircleGeometry(0.58, 14), getMat(0x0284c7, { roughness: 0.12 }), 0, 0.72, 0, -Math.PI / 2);
      addBox(g, 0.13, 1.34, 0.13, -0.56, 1.28, 0, woodMat);
      addBox(g, 0.13, 1.34, 0.13, 0.56, 1.28, 0, woodMat);
      // Crossbeam + hanging wooden bucket
      addMesh(g, new THREE.CylinderGeometry(0.06, 0.06, 1.12, 8), woodMat, 0, 1.62, 0, 0, 0, Math.PI / 2);
      addMesh(g, new THREE.CylinderGeometry(0.015, 0.015, 0.45, 5), getMat(0xd6c096), 0, 1.40, 0, 0, 0, 0, false);
      addMesh(g, new THREE.CylinderGeometry(0.16, 0.12, 0.24, 8), getMat(0x92400e), 0, 1.14, 0);
      addGableRoof(g, 1.26, 1.06, 0.58, 1.88, getMat(0xb63a24), woodMat, getMat(0x5c341c));

      mergeStaticChildren(g);
      addContactShadow(g, 1.25);
      return g;
    }

    // ── Gazebo / Mastery Pavilion ────────────────────────────
    case 'gazebo':
    case 'pavilion': {
      const pav = itemId === 'pavilion';
      const deckMat = getMat(pav ? 0xe2e8f0 : 0x9c6628);
      const colMat = getMat(pav ? 0xf8fafc : 0x78350f);
      const roofMat = getMat(pav ? 0x1e3a8a : 0x1f6e49, { roughness: 0.68 });

      addMesh(g, new THREE.CylinderGeometry(1.42, 1.54, 0.30, 8), deckMat, 0, 0.15, 0);
      addBox(g, 0.90, 0.14, 0.42, 0, 0.07, 1.48, deckMat, false);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        addBox(g, 0.13, 1.62, 0.13, Math.cos(a) * 1.14, 0.96, Math.sin(a) * 1.14, colMat);
      }
      // Small interior bench
      addBox(g, 0.96, 0.10, 0.36, 0, 0.50, -0.52, colMat, false);
      addMesh(g, new THREE.ConeGeometry(1.68, 1.04, 6), roofMat, 0, 2.24, 0);
      addMesh(
        g,
        new THREE.SphereGeometry(0.12, 8, 6),
        getMat(0xfbbf24, { metalness: 0.72, roughness: 0.25 }),
        0,
        2.80,
        0,
      );

      mergeStaticChildren(g);
      const lamp = new THREE.PointLight(0xfbbf24, night ? 4.4 : 0, 9.0, 1.6);
      lamp.position.y = 1.55;
      g.add(lamp);
      addContactShadow(g, 1.7);
      return g;
    }

    // ── Pond / Marble Fountain ───────────────────────────────
    case 'pond':
    case 'fountain': {
      const isF = itemId === 'fountain';
      if (isF) {
        const marble = getMat(0xe2e8f0, { roughness: 0.55 });
        const trim = getMat(0xcbd5e1, { roughness: 0.62 });
        addMesh(g, new THREE.TorusGeometry(1.42, 0.24, 8, 22), marble, 0, 0.16, 0, Math.PI / 2);
        addMesh(g, new THREE.CylinderGeometry(0.28, 0.38, 1.38, 12), trim, 0, 0.76, 0);
        addMesh(g, new THREE.CylinderGeometry(0.68, 0.24, 0.24, 14), marble, 0, 1.18, 0);
        mergeStaticChildren(g);

        const waterSurf = addMesh(
          g,
          new THREE.CylinderGeometry(1.36, 1.36, 0.13, 22),
          getMat(0x0ea5e9, { roughness: 0.10, metalness: 0.24, transparent: true, opacity: 0.88 }),
          0,
          0.11,
          0,
        );
        waterSurf.userData.dynamicRoot = true;
        g.userData.waterSurfaces = [waterSurf];

        const jet = addMesh(
          g,
          new THREE.CylinderGeometry(0.76, 0.20, 0.30, 14),
          getMat(0xe0f2fe, { transparent: true, opacity: 0.78 }),
          0,
          1.46,
          0,
        );
        jet.userData.dynamicRoot = true;
        g.userData.waterJet = jet;
      } else {
        // Natural mossy stone-rimmed lily pond
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2;
          const r = 1.36 + (i % 3) * 0.08;
          addMesh(
            g,
            new THREE.DodecahedronGeometry(0.26 + (i % 2) * 0.09, 1),
            getMat(i % 2 === 0 ? 0x8b95a5 : 0x6f7b8a, { roughness: 0.90 }),
            Math.cos(a) * r,
            0.14,
            Math.sin(a) * r,
            0.2 * i,
            a,
            0,
          );
        }
        // Lily pads + pink lotus flowers
        for (const [lx, lz, hasFlower] of [
          [-0.48, 0.26, true],
          [0.46, -0.34, true],
          [-0.12, -0.52, false],
        ] as [number, number, boolean][]) {
          addMesh(g, new THREE.CylinderGeometry(0.30, 0.30, 0.04, 10), getMat(0x22c55e), lx, 0.18, lz);
          if (hasFlower) {
            addMesh(g, new THREE.SphereGeometry(0.09, 7, 5), getMat(0xf472b6), lx, 0.24, lz, 0, 0, 0, false);
          }
        }
        mergeStaticChildren(g);

        const waterSurf = addMesh(
          g,
          new THREE.CylinderGeometry(1.32, 1.32, 0.12, 22),
          getMat(0x0ea5e9, { roughness: 0.10, metalness: 0.24, transparent: true, opacity: 0.88 }),
          0,
          0.10,
          0,
        );
        waterSurf.userData.dynamicRoot = true;
        g.userData.waterSurfaces = [waterSurf];
      }
      addContactShadow(g, 1.65);
      return g;
    }

    // ── Trees & Shrubs ───────────────────────────────────────
    case 'appletree':
      return buildTree(0x166534, 0x228b3c, 0x3eb858, 0xef4444, 1.16);
    case 'sakura':
      return buildTree(0xbe185d, 0xec4899, 0xfbcfe8, 0xfff1f2, 1.22);
    case 'golden_tree':
      return buildTree(0xb45309, 0xeab308, 0xfef08a, 0xfffbeb, 1.32);
    case 'bush':
      return buildTree(0x15803d, 0x22c55e, 0x4ade80, 0xf472b6, 0.56);

    // ── Raised Vegetable Garden ──────────────────────────────
    case 'veggies': {
      const woodMat = getMat(0x8c5527, { roughness: 0.90 });
      const soilMat = getMat(0x522a14, { roughness: 0.98 });
      // Raised timber frame + corner posts
      addBox(g, 2.18, 0.28, 1.50, 0, 0.14, 0, woodMat);
      for (const px of [-1.06, 1.06]) {
        for (const pz of [-0.72, 0.72]) {
          addBox(g, 0.12, 0.36, 0.12, px, 0.18, pz, getMat(0x6e401a));
        }
      }
      addBox(g, 1.98, 0.30, 1.30, 0, 0.16, 0, soilMat);
      // 3 soil ridges
      for (const rz of [-0.38, 0, 0.38]) {
        addBox(g, 1.84, 0.08, 0.22, 0, 0.32, rz, getMat(0x3f1e0d), false);
      }
      // Row 1: plump orange carrots + leafy greens
      for (const cx of [-0.68, -0.22, 0.24, 0.68]) {
        addMesh(g, new THREE.ConeGeometry(0.08, 0.16, 7), getMat(0xf97316), cx, 0.38, -0.38, Math.PI, 0, 0);
        addMesh(g, new THREE.IcosahedronGeometry(0.11, 1), getMat(0x16a34a), cx, 0.49, -0.38, 0, 0, 0, false);
      }
      // Row 2: lush cabbages
      for (const cx of [-0.56, 0, 0.56]) {
        addMesh(g, new THREE.IcosahedronGeometry(0.18, 1), getMat(0x4ade80), cx, 0.44, 0);
      }
      // Row 3: tomato stakes + red tomatoes
      for (const cx of [-0.58, 0, 0.58]) {
        addBox(g, 0.04, 0.56, 0.04, cx, 0.56, 0.38, getMat(0x92400e));
        addMesh(g, new THREE.IcosahedronGeometry(0.14, 1), getMat(0x15803d), cx, 0.56, 0.38);
        addMesh(g, new THREE.SphereGeometry(0.06, 6, 5), getMat(0xef4444), cx + 0.08, 0.58, 0.46, 0, 0, 0, false);
      }
      mergeStaticChildren(g);
      addContactShadow(g, 1.4);
      return g;
    }

    // ── Sunflowers & Tulips ──────────────────────────────────
    case 'sunflowers':
    case 'tulips': {
      const isSun = itemId === 'sunflowers';
      const stemMat = getMat(0x16a34a);
      const leafMat = getMat(0x22c55e);
      const colors = isSun ? [0xfacc15, 0xeab308] : [0xec4899, 0xf59e0b, 0xa855f7, 0xef4444];
      for (let i = 0; i < 5; i++) {
        const fx = (i - 2) * 0.32;
        const fz = (i % 2 === 0 ? 1 : -1) * 0.18;
        const h = isSun ? 0.68 + (i % 2) * 0.10 : 0.46 + (i % 2) * 0.06;
        addBox(g, 0.055, h, 0.055, fx, h / 2, fz, stemMat);
        addMesh(g, new THREE.SphereGeometry(0.10, 6, 4), leafMat, fx + 0.08, 0.18, fz, 0, 0, -0.5, false);
        if (isSun) {
          addMesh(g, new THREE.CylinderGeometry(0.18, 0.18, 0.06, 10), getMat(0xfacc15), fx, h + 0.04, fz, Math.PI / 2.6, 0, 0);
          addMesh(g, new THREE.SphereGeometry(0.11, 8, 6), getMat(0x78350f), fx, h + 0.05, fz + 0.04, 0, 0, 0, false);
        } else {
          addMesh(g, new THREE.CylinderGeometry(0.13, 0.07, 0.22, 8), getMat(colors[i % colors.length]), fx, h + 0.08, fz);
        }
      }
      mergeStaticChildren(g);
      addContactShadow(g, 0.95);
      return g;
    }

    // ── Farm Animals ─────────────────────────────────────────
    case 'dog':
      return buildQuadruped(0xf59e0b, 0x92400e, 0.86, {
        floppyEars: true,
        collarCol: 0xef4444,
        muzzleCol: 0xfde68a,
        animBehavior: 'walk',
      });
    case 'cat':
      return buildQuadruped(0xfb923c, 0xc2410c, 0.63, { muzzleCol: 0xfed7aa, animBehavior: 'walk' });
    case 'cow':
      return buildQuadruped(0xffffff, 0x1e293b, 1.40, {
        spots: true,
        muzzleCol: 0xfda4af,
        horns: true,
        collarCol: 0xb91c1c,
        bell: true,
        udder: true,
        animBehavior: 'graze',
      });
    case 'sheep':
      return buildQuadruped(0xfefcf6, 0x334155, 0.98, { fluffy: true, animBehavior: 'graze' });
    case 'horse':
      return buildQuadruped(0x9a3412, 0x451a03, 1.50, {
        longNeck: true,
        muzzleCol: 0x7c2d12,
        blaze: true,
        animBehavior: 'walk',
      });

    // ── Mallard / Farm Duck ──────────────────────────────────
    case 'duck': {
      const body = addMesh(g, new THREE.SphereGeometry(0.26, 10, 8), getMat(0xf8fafc), 0, 0.30, 0);
      body.scale.set(1, 0.82, 1.36);
      addMesh(g, new THREE.SphereGeometry(0.16, 10, 8), getMat(0x15803d), 0, 0.52, 0.24);
      addBox(g, 0.11, 0.055, 0.20, 0, 0.49, 0.38, getMat(0xf59e0b));
      // Webbed orange feet
      addBox(g, 0.10, 0.04, 0.16, -0.10, 0.03, 0.04, getMat(0xf97316), false);
      addBox(g, 0.10, 0.04, 0.16, 0.10, 0.03, 0.04, getMat(0xf97316), false);
      mergeStaticChildren(g);
      addContactShadow(g, 0.55);
      return g;
    }

    // ── Chicken Coop + Hens ──────────────────────────────────
    case 'coop': {
      const woodMat = getMat(0xd97706, { roughness: 0.86 });
      const trimMat = getMat(0xfefcf6);
      addBox(g, 1.54, 0.96, 1.22, 0, 0.48, 0, woodMat);
      addBox(g, 0.46, 0.52, 0.72, -0.94, 0.32, 0, getMat(0xb45309));
      addMesh(g, new THREE.BoxGeometry(0.36, 0.06, 0.62), trimMat, 0, 0.24, 0.82, 0.44, 0, 0);
      addGableRoof(g, 1.56, 1.24, 0.66, 0.95, getMat(0xb63a24), woodMat, trimMat);

      // 3 detailed pecking hens around coop
      const henMat = getMat(0xfffbeb);
      const combMat = getMat(0xef4444);
      const beakMat = getMat(0xf59e0b);
      for (const [hx, hz, rot] of [
        [1.04, 0.42, 0.4],
        [-0.96, 0.66, -0.5],
        [0.44, 1.06, 0.1],
      ] as [number, number, number][]) {
        const hen = new THREE.Group();
        hen.position.set(hx, 0.20, hz);
        hen.rotation.y = rot;
        const hBody = addMesh(hen, new THREE.SphereGeometry(0.19, 8, 6), henMat, 0, 0, 0);
        hBody.scale.set(0.95, 0.88, 1.28);
        addMesh(hen, new THREE.SphereGeometry(0.10, 7, 5), henMat, 0, 0.16, 0.14);
        addMesh(hen, new THREE.SphereGeometry(0.055, 6, 4), combMat, 0, 0.26, 0.15, 0, 0, 0, false);
        addMesh(hen, new THREE.ConeGeometry(0.035, 0.09, 5), beakMat, 0, 0.15, 0.25, Math.PI / 2, 0, 0, false);
        g.add(hen);
      }

      mergeStaticChildren(g);
      g.userData.animatedBehavior = 'peck';
      addContactShadow(g, 1.35);
      return g;
    }

    // ── Beehive ──────────────────────────────────────────────
    case 'beehive': {
      addBox(g, 0.62, 0.20, 0.62, 0, 0.10, 0, getMat(0x78350f));
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const r = Math.sin(t * Math.PI) * 0.45 + 0.06 * Math.sin(t * Math.PI * 5);
        pts.push(new THREE.Vector2(r, t * 0.84));
      }
      addMesh(g, new THREE.LatheGeometry(pts, 14), getMat(0xf59e0b, { roughness: 0.72 }), 0, 0.18, 0);
      addBox(g, 0.94, 0.14, 0.94, 0, 0.98, 0, getMat(0xb45309));
      addMesh(g, new THREE.ConeGeometry(0.62, 0.30, 4), getMat(0x92400e), 0, 1.18, 0, 0, Math.PI / 4, 0);
      mergeStaticChildren(g);
      addContactShadow(g, 0.85);
      return g;
    }

    // ── Split-Rail Wooden Fence ──────────────────────────────
    case 'fence': {
      const postMat = getMat(0x854d0e, { roughness: 0.88 });
      const railMat = getMat(0xb45309, { roughness: 0.84 });
      for (const fx of [-0.78, 0, 0.78]) {
        addBox(g, 0.14, 0.84, 0.14, fx, 0.42, 0, postMat);
        addMesh(g, new THREE.ConeGeometry(0.11, 0.12, 4), postMat, fx, 0.90, 0, 0, Math.PI / 4, 0);
      }
      addBox(g, 1.84, 0.11, 0.08, 0, 0.62, 0, railMat);
      addBox(g, 1.84, 0.11, 0.08, 0, 0.32, 0, railMat);
      mergeStaticChildren(g);
      return g;
    }

    // ── Natural Flagstone Path ───────────────────────────────
    case 'stone_path': {
      const s1 = getMat(0x94a3b8, { roughness: 0.92 });
      const s2 = getMat(0xa8a29e, { roughness: 0.94 });
      for (const [sx, sz, r, useWarm] of [
        [-0.44, 0.32, 0.28, false],
        [0.14, 0.24, 0.31, true],
        [-0.18, -0.14, 0.34, true],
        [0.42, -0.22, 0.25, false],
        [0.06, -0.54, 0.28, false],
        [-0.46, -0.46, 0.22, true],
      ] as [number, number, number, boolean][]) {
        addMesh(g, new THREE.CylinderGeometry(r, r * 1.12, 0.075, 7), useWarm ? s2 : s1, sx, 0.036, sz, 0, r * 3, 0, false);
      }
      mergeStaticChildren(g);
      return g;
    }

    // ── Cast-Iron Garden Lantern ─────────────────────────────
    case 'lantern': {
      const iron = getMat(0x1e293b, { metalness: 0.48, roughness: 0.45 });
      addMesh(g, new THREE.CylinderGeometry(0.16, 0.22, 0.24, 8), iron, 0, 0.12, 0);
      addBox(g, 0.12, 1.66, 0.12, 0, 0.92, 0, iron);
      addBox(g, 0.44, 0.12, 0.44, 0, 2.02, 0, iron);
      addMesh(g, new THREE.ConeGeometry(0.32, 0.22, 4), iron, 0, 2.18, 0, 0, Math.PI / 4, 0);
      const bulb = addBox(
        g,
        0.30,
        0.34,
        0.30,
        0,
        1.78,
        0,
        getMat(0xfde047, { emissive: 0xfde047, emissiveIntensity: night ? 1.6 : 0 }),
      );
      bulb.userData.nightWindow = true;
      mergeStaticChildren(g);
      const lamp = new THREE.PointLight(0xfde047, night ? 5.2 : 0, 11, 1.6);
      lamp.position.y = 1.78;
      g.add(lamp);
      return g;
    }

    // ── Slatted Garden Bench ─────────────────────────────────
    case 'bench': {
      const wood = getMat(0xb45309, { roughness: 0.84 });
      const iron = getMat(0x334155, { metalness: 0.42 });
      addBox(g, 1.44, 0.10, 0.52, 0, 0.37, 0, wood);
      addBox(g, 1.44, 0.18, 0.08, 0, 0.56, -0.22, wood);
      addBox(g, 1.44, 0.18, 0.08, 0, 0.78, -0.22, wood);
      for (const lx of [-0.56, 0.56]) {
        addBox(g, 0.10, 0.38, 0.48, lx, 0.19, 0, iron);
        addBox(g, 0.10, 0.52, 0.08, lx, 0.62, -0.22, iron);
      }
      mergeStaticChildren(g);
      addContactShadow(g, 0.9);
      return g;
    }

    // ── Rustic Wooden Signpost ───────────────────────────────
    case 'signpost': {
      addBox(g, 0.14, 1.32, 0.14, 0, 0.66, 0, getMat(0x78350f));
      addMesh(g, new THREE.BoxGeometry(0.98, 0.32, 0.09), getMat(0xd97706), 0.14, 1.12, 0, 0, 0.08, 0.04);
      addMesh(g, new THREE.BoxGeometry(0.84, 0.26, 0.09), getMat(0xf59e0b), -0.10, 0.76, 0, 0, -0.12, -0.04);
      mergeStaticChildren(g);
      addContactShadow(g, 0.55);
      return g;
    }

    // ── Terracotta Flower Pot ────────────────────────────────
    case 'flowerpot': {
      addMesh(g, new THREE.CylinderGeometry(0.38, 0.26, 0.44, 10), getMat(0xc2410c, { roughness: 0.82 }), 0, 0.22, 0);
      addMesh(g, new THREE.TorusGeometry(0.37, 0.045, 6, 14), getMat(0xb45309), 0, 0.42, 0, Math.PI / 2);
      addMesh(g, new THREE.IcosahedronGeometry(0.34, 1), getMat(0x22c55e), 0, 0.54, 0);
      addMesh(g, new THREE.SphereGeometry(0.11, 7, 5), getMat(0xf472b6), 0.14, 0.78, 0.09, 0, 0, 0, false);
      addMesh(g, new THREE.SphereGeometry(0.10, 7, 5), getMat(0xfacc15), -0.13, 0.76, 0.08, 0, 0, 0, false);
      addMesh(g, new THREE.SphereGeometry(0.09, 7, 5), getMat(0xa855f7), 0.02, 0.82, -0.12, 0, 0, 0, false);
      mergeStaticChildren(g);
      addContactShadow(g, 0.5);
      return g;
    }

    default:
      return g;
  }
}

/** Required by farmModelRegistry (GLB pipeline stub) */
export function disposeFarmGLBCache() {
  disposeFarmModelMaterials();
}

export type { FarmCatalogItem };
