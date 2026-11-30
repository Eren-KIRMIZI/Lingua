import * as THREE from 'three';
import { CEFR_ORDER, type FarmAmbience } from './farmCatalog';
import type { CEFRLevel } from '../../core/types';

export interface FarmAmbiencePreset {
  skyTop: number;
  skyHorizon: number;
  skyBottom: number;
  fog: number;
  fogDensity: number;
  sunColor: number;
  sunIntensity: number;
  sunPos: [number, number, number];
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  exposure: number;
  sunDisc: number;
  moonDisc: number;
  starOpacity: number;
  cloudOpacity: number;
  motesColor: number;
  motesOpacity: number;
  wind: number;
  water: number;
}

/**
 * Balanced, warm storybook atmosphere recipes across Dawn, Day, Sunset and Night.
 */
export const FARM_AMBIENCE_PRESETS: Record<FarmAmbience, FarmAmbiencePreset> = {
  morning: {
    skyTop: 0x6fa8dc,
    skyHorizon: 0xffe4bd,
    skyBottom: 0xc2dba8,
    fog: 0xdfead0,
    fogDensity: 0.0042,
    sunColor: 0xffd5a6,
    sunIntensity: 2.25,
    sunPos: [20, 14, 14],
    hemiSky: 0xffeacc,
    hemiGround: 0x5c8248,
    hemiIntensity: 1.18,
    exposure: 1.04,
    sunDisc: 0.92,
    moonDisc: 0,
    starOpacity: 0,
    cloudOpacity: 0.82,
    motesColor: 0xfff3b0,
    motesOpacity: 0.45,
    wind: 0.05,
    water: 0x2b95bd,
  },
  noon: {
    skyTop: 0x52a6eb,
    skyHorizon: 0xc4ecff,
    skyBottom: 0xa2d48f,
    fog: 0xc4e5f0,
    fogDensity: 0.0028,
    sunColor: 0xfff8e2,
    sunIntensity: 2.45,
    sunPos: [14, 24, 12],
    hemiSky: 0xd0f2ff,
    hemiGround: 0x5d9435,
    hemiIntensity: 1.28,
    exposure: 1.0,
    sunDisc: 1,
    moonDisc: 0,
    starOpacity: 0,
    cloudOpacity: 0.88,
    motesColor: 0xffffff,
    motesOpacity: 0.26,
    wind: 0.065,
    water: 0x1b9fd1,
  },
  sunset: {
    skyTop: 0x514180,
    skyHorizon: 0xffa06b,
    skyBottom: 0xb56456,
    fog: 0xda846c,
    fogDensity: 0.0052,
    sunColor: 0xff9f5c,
    sunIntensity: 2.0,
    sunPos: [-22, 10, 16],
    hemiSky: 0xffb88f,
    hemiGround: 0x5c4230,
    hemiIntensity: 0.98,
    exposure: 1.06,
    sunDisc: 1,
    moonDisc: 0.16,
    starOpacity: 0.22,
    cloudOpacity: 0.72,
    motesColor: 0xffc7a8,
    motesOpacity: 0.5,
    wind: 0.075,
    water: 0x8f5b8f,
  },
  night: {
    skyTop: 0x071026,
    skyHorizon: 0x1b2f58,
    skyBottom: 0x0d212b,
    fog: 0x101d38,
    fogDensity: 0.0058,
    sunColor: 0x95b4ff,
    sunIntensity: 0.65,
    sunPos: [-16, 22, -16],
    hemiSky: 0x354d7c,
    hemiGround: 0x152418,
    hemiIntensity: 0.58,
    exposure: 1.22,
    sunDisc: 0,
    moonDisc: 1,
    starOpacity: 1,
    cloudOpacity: 0.34,
    motesColor: 0xd9f99d,
    motesOpacity: 0.92,
    wind: 0.04,
    water: 0x164a75,
  },
};

/** Pond placed cleanly in upper-left of the cozy yard — never clipped on mobile or desktop. */
export const FARM_POND_CENTER = new THREE.Vector2(-5.0, -3.2);
export const FARM_POND_WATER_RADIUS = 2.35;
export const FARM_POND_SHORE_RADIUS = 2.85;

const PLATEAU_RADIUS = 19.5;
const PLAYABLE_SPAN = 24;

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function track<
  S extends THREE.Object3D | THREE.BufferGeometry | THREE.Material | THREE.Texture,
  T extends S,
>(set: Set<S>, item: T): T {
  set.add(item);
  return item;
}

function buildGlowTexture(core: string, halo: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, core);
  grad.addColorStop(0.24, core);
  grad.addColorStop(0.45, halo);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSky(geometries: Set<THREE.BufferGeometry>, materials: Set<THREE.Material>) {
  const geometry = track(geometries, new THREE.SphereGeometry(92, 32, 18));
  const material = track(
    materials,
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTop: { value: new THREE.Color(0x52a6eb) },
        uHorizon: { value: new THREE.Color(0xc4ecff) },
        uBottom: { value: new THREE.Color(0xa2d48f) },
        uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.3) },
        uSunColor: { value: new THREE.Color(0xfff3c4) },
        uGlow: { value: 1 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vDir;
        uniform vec3 uTop;
        uniform vec3 uHorizon;
        uniform vec3 uBottom;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uGlow;
        void main() {
          float h = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 sky = mix(uHorizon, uTop, smoothstep(0.5, 0.98, h));
          sky = mix(uBottom, sky, smoothstep(0.08, 0.52, h));
          float sun = max(dot(normalize(vDir), normalize(uSunDir)), 0.0);
          sky += uSunColor * pow(sun, 28.0) * 0.32 * uGlow;
          sky += uSunColor * pow(sun, 6.0) * 0.08 * uGlow;
          gl_FragColor = vec4(sky, 1.0);
        }
      `,
    }),
  );
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -100;
  return { mesh, material };
}

function createCelestialBodies(
  geometries: Set<THREE.BufferGeometry>,
  materials: Set<THREE.Material>,
  textures: Set<THREE.Texture>,
) {
  const glowTex = track(textures, buildGlowTexture('rgba(255,244,190,1)', 'rgba(255,206,120,0.45)'));
  const moonTex = track(textures, buildGlowTexture('rgba(240,248,255,1)', 'rgba(160,200,255,0.42)'));

  const makeSprite = (tex: THREE.Texture, blending: THREE.Blending) => {
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending });
    track(materials, mat);
    const sprite = new THREE.Sprite(mat);
    sprite.renderOrder = -90;
    return sprite;
  };

  const sunDisc = makeSprite(glowTex, THREE.AdditiveBlending);
  const sunGlow = makeSprite(glowTex, THREE.AdditiveBlending);
  const moonDisc = makeSprite(moonTex, THREE.NormalBlending);
  const moonGlow = makeSprite(moonTex, THREE.AdditiveBlending);
  sunDisc.scale.setScalar(8);
  sunGlow.scale.setScalar(26);
  moonDisc.scale.setScalar(6.5);
  moonGlow.scale.setScalar(20);

  const crescentGeo = track(geometries, new THREE.CircleGeometry(2.8, 32));
  const crescentMat = track(
    materials,
    new THREE.MeshBasicMaterial({ color: 0xf3f8ff, transparent: true, depthWrite: false, fog: false }),
  );
  const crescent = new THREE.Mesh(crescentGeo, crescentMat);
  crescent.renderOrder = -89;

  return { sunDisc, sunGlow, moonDisc, moonGlow, crescent };
}

function createStars(geometries: Set<THREE.BufferGeometry>, materials: Set<THREE.Material>) {
  const count = 200;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = hash(i + 1) * Math.PI * 2;
    const y = 0.14 + hash(i + 401) * 0.84;
    const r = Math.sqrt(1 - y * y) * 76;
    positions[i * 3] = Math.cos(a) * r;
    positions[i * 3 + 1] = y * 76;
    positions[i * 3 + 2] = Math.sin(a) * r;
  }
  const geometry = track(geometries, new THREE.BufferGeometry());
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = track(
    materials,
    new THREE.PointsMaterial({
      color: 0xdbe8ff,
      size: 0.58,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
      sizeAttenuation: true,
    }),
  );
  const points = new THREE.Points(geometry, material);
  points.visible = false;
  points.frustumCulled = false;
  return { points, material };
}

interface CloudInstance {
  baseX: number;
  y: number;
  z: number;
  speed: number;
  scale: THREE.Vector3;
}

function createClouds(geometries: Set<THREE.BufferGeometry>, materials: Set<THREE.Material>) {
  const geometry = track(geometries, new THREE.IcosahedronGeometry(1, 2));
  const material = track(
    materials,
    new THREE.MeshLambertMaterial({
      color: 0xffffff,
      flatShading: false,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      fog: false,
    }),
  );
  const cloudCount = 6;
  const puffsPerCloud = 4;
  const count = cloudCount * puffsPerCloud;
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.frustumCulled = false;
  mesh.renderOrder = -80;

  const instances: CloudInstance[] = [];
  for (let c = 0; c < cloudCount; c++) {
    for (let p = 0; p < puffsPerCloud; p++) {
      const i = c * puffsPerCloud + p;
      instances.push({
        baseX: -36 + c * 13 + (p - 1.5) * 1.4,
        y: 16.5 + hash(i + 31) * 5.5,
        z: -24 + hash(i + 67) * 44,
        speed: 0.14 + hash(i + 91) * 0.10,
        scale: new THREE.Vector3(
          2.1 + hash(i + 113) * 1.3,
          0.75 + hash(i + 151) * 0.4,
          1.25 + hash(i + 197) * 0.65,
        ),
      });
    }
  }
  return { mesh, material, instances, count };
}

/**
 * Rounded countryside valley plateau + rolling distant hills.
 * Kept strictly BELOW y = -0.025 so the textured playable groundPlane at y = 0
 * renders cleanly with zero z-fighting!
 */
function createCountrysideBase(geometries: Set<THREE.BufferGeometry>, materials: Set<THREE.Material>) {
  const group = new THREE.Group();

  const soilMat = track(
    materials,
    new THREE.MeshStandardMaterial({ color: 0x7a5735, roughness: 0.96, flatShading: true }),
  );
  const meadowRimMat = track(
    materials,
    new THREE.MeshStandardMaterial({ color: 0x5ca138, roughness: 0.92 }),
  );
  const hillBackMat = track(
    materials,
    new THREE.MeshStandardMaterial({ color: 0x67ad42, roughness: 0.94 }),
  );
  const hillFarMat = track(
    materials,
    new THREE.MeshStandardMaterial({ color: 0x7bbd58, roughness: 0.96 }),
  );

  // Tapered organic earth underside
  const earthGeo = track(geometries, new THREE.CylinderGeometry(PLATEAU_RADIUS - 0.6, 12.5, 6.2, 24));
  const earth = new THREE.Mesh(earthGeo, soilMat);
  earth.position.y = -3.6;
  earth.receiveShadow = true;
  group.add(earth);

  // Rounded grassy plateau skirt (top sits at y = -0.04, strictly below groundPlane y = 0!)
  const skirtGeo = track(geometries, new THREE.CylinderGeometry(PLATEAU_RADIUS, PLATEAU_RADIUS - 0.3, 0.92, 48));
  const skirt = new THREE.Mesh(skirtGeo, meadowRimMat);
  skirt.position.y = -0.50;
  skirt.receiveShadow = true;
  group.add(skirt);

  // Soft rolling perimeter hills framing the back & sides of the valley (instanced = 2 draw calls)
  const hillGeo = track(geometries, new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55));
  const hillsNear = new THREE.InstancedMesh(hillGeo, hillBackMat, 14);
  const hillsFar = new THREE.InstancedMesh(hillGeo, hillFarMat, 10);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = 16.5 + hash(i + 17) * 2.5;
    const w = 4.2 + hash(i + 41) * 2.8;
    const h = 1.0 + hash(i + 73) * 1.1;
    dummy.position.set(Math.cos(a) * r, -0.32, Math.sin(a) * r);
    dummy.scale.set(w, h, w * 0.85);
    dummy.rotation.set(0, a, 0);
    dummy.updateMatrix();
    hillsNear.setMatrixAt(i, dummy.matrix);
  }
  hillsNear.receiveShadow = true;
  group.add(hillsNear);

  for (let i = 0; i < 10; i++) {
    // Soft distant hills behind & around the valley (skipping front camera wedge)
    const a = Math.PI * 0.65 + (i / 9) * Math.PI * 1.45;
    const r = 21.5 + hash(i + 211) * 3.5;
    const w = 6.2 + hash(i + 251) * 3.2;
    const h = 1.9 + hash(i + 293) * 1.6;
    dummy.position.set(Math.cos(a) * r, -0.65, Math.sin(a) * r);
    dummy.scale.set(w, h, w * 0.9);
    dummy.rotation.set(0, a, 0);
    dummy.updateMatrix();
    hillsFar.setMatrixAt(i, dummy.matrix);
  }
  hillsFar.receiveShadow = true;
  group.add(hillsFar);

  return group;
}

/**
 * Organized Homestead Layout + Progression Features:
 * - Split-rail wooden yard fence framing the central cottage courtyard with an open path gate
 * - 2 raised kitchen garden beds + growing sprout/wheat/harvest layers by CEFR level (A1..C2)
 * - Rustic firewood stack + garden storage bench/shed behind right side of yard
 * - Estate stone gate pillars & glowing lantern at higher tiers (B1..C2)
 */
function createHomesteadComposition(
  geometries: Set<THREE.BufferGeometry>,
  materials: Set<THREE.Material>,
) {
  const root = new THREE.Group();

  const postMat = track(materials, new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.88 }));
  const railMat = track(materials, new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.84 }));
  const soilMat = track(materials, new THREE.MeshStandardMaterial({ color: 0x5c3317, roughness: 0.98 }));
  const stoneMat = track(materials, new THREE.MeshStandardMaterial({ color: 0x8e96a0, roughness: 0.90 }));
  const leafDark = track(materials, new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78 }));
  const leafLight = track(materials, new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.76 }));
  const wheatMat = track(materials, new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.82 }));
  const carrotMat = track(materials, new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.65 }));
  const timberShedMat = track(materials, new THREE.MeshStandardMaterial({ color: 0x9c6234, roughness: 0.86 }));
  const roofShedMat = track(materials, new THREE.MeshStandardMaterial({ color: 0xa63a24, roughness: 0.74 }));

  // 1. Yard split-rail fence (instanced posts & rails -> 2 draw calls)
  const postGeo = track(geometries, new THREE.BoxGeometry(0.11, 0.56, 0.11));
  const railGeo = track(geometries, new THREE.BoxGeometry(1, 0.07, 0.055));

  const fenceSegments: [number, number, number, number][] = [
    // Front-left & front-right of cottage courtyard (open gate at x = -1.1..1.1, z = 3.2)
    [-3.6, 3.2, -1.15, 3.2],
    [1.15, 3.2, 3.6, 3.2],
    // Side courtyard return
    [-3.6, 0.6, -3.6, 3.2],
    [3.6, 0.4, 3.6, 3.2],
    // Crop zone corner accent fence
    [3.6, -1.8, 7.6, -1.8],
  ];

  const posts: [number, number][] = [];
  const rails: { x: number; z: number; len: number; rot: number; y: number }[] = [];
  for (const [x1, z1, x2, z2] of fenceSegments) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const steps = Math.max(2, Math.round(len / 1.2) + 1);
    const rot = -Math.atan2(z2 - z1, x2 - x1);
    for (let s = 0; s < steps; s++) {
      const t = s / (steps - 1);
      posts.push([x1 + (x2 - x1) * t, z1 + (z2 - z1) * t]);
    }
    for (const y of [0.22, 0.42]) {
      rails.push({ x: (x1 + x2) / 2, z: (z1 + z2) / 2, len, rot, y });
    }
  }

  const postInst = new THREE.InstancedMesh(postGeo, postMat, posts.length);
  const railInst = new THREE.InstancedMesh(railGeo, railMat, rails.length);
  const dummy = new THREE.Object3D();
  posts.forEach(([px, pz], i) => {
    dummy.position.set(px, 0.28, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    postInst.setMatrixAt(i, dummy.matrix);
  });
  rails.forEach((r, i) => {
    dummy.position.set(r.x, r.y, r.z);
    dummy.rotation.set(0, r.rot, 0);
    dummy.scale.set(r.len, 1, 1);
    dummy.updateMatrix();
    railInst.setMatrixAt(i, dummy.matrix);
  });
  postInst.castShadow = true;
  postInst.receiveShadow = true;
  railInst.castShadow = true;
  root.add(postInst, railInst);

  // 2. Organized Kitchen Garden & Crop Plots (right side of yard, x = 5.4, z = -0.3..1.9)
  const plotFrameGeo = track(geometries, new THREE.BoxGeometry(2.3, 0.18, 1.35));
  const plotSoilGeo = track(geometries, new THREE.BoxGeometry(2.12, 0.20, 1.18));
  for (const pz of [-0.45, 1.35]) {
    const frame = new THREE.Mesh(plotFrameGeo, postMat);
    frame.position.set(5.45, 0.09, pz);
    frame.castShadow = true;
    frame.receiveShadow = true;
    const soil = new THREE.Mesh(plotSoilGeo, soilMat);
    soil.position.set(5.45, 0.11, pz);
    soil.receiveShadow = true;
    root.add(frame, soil);
  }

  // Starter young sprouts on plot 1 (always visible at A1+)
  const sproutGeo = track(geometries, new THREE.IcosahedronGeometry(0.13, 1));
  const sprouts = new THREE.InstancedMesh(sproutGeo, leafLight, 12);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 6; col++) {
      const i = row * 6 + col;
      dummy.position.set(4.65 + col * 0.32, 0.27, -0.72 + row * 0.52);
      dummy.scale.set(1, 0.85, 1);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.updateMatrix();
      sprouts.setMatrixAt(i, dummy.matrix);
    }
  }
  sprouts.castShadow = true;
  root.add(sprouts);

  // Tier-unlocked visual upgrades (visible progression as user learns words A2 -> C2!)
  // A2+: Blooming yard border flowers + ripe garden carrots & cabbages
  const tierA2Group = new THREE.Group();
  const cabbages = new THREE.InstancedMesh(track(geometries, new THREE.IcosahedronGeometry(0.16, 1)), leafDark, 6);
  const carrots = new THREE.InstancedMesh(track(geometries, new THREE.ConeGeometry(0.07, 0.16, 6)), carrotMat, 6);
  for (let c = 0; c < 6; c++) {
    dummy.position.set(4.65 + c * 0.32, 0.30, 1.08);
    dummy.scale.set(1, 0.85, 1);
    dummy.rotation.set(0, c * 0.5, 0);
    dummy.updateMatrix();
    cabbages.setMatrixAt(c, dummy.matrix);

    dummy.position.set(4.65 + c * 0.32, 0.25, 1.60);
    dummy.rotation.set(Math.PI, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    carrots.setMatrixAt(c, dummy.matrix);
  }
  cabbages.castShadow = true;
  tierA2Group.add(cabbages, carrots);
  root.add(tierA2Group);

  // B1+: Golden wheat field strip beside crops + warm wooden garden arch over gate
  const tierB1Group = new THREE.Group();
  const wheatGeo = track(geometries, new THREE.CylinderGeometry(0.035, 0.055, 0.52, 5));
  const wheatMesh = new THREE.InstancedMesh(wheatGeo, wheatMat, 24);
  for (let i = 0; i < 24; i++) {
    const col = i % 6;
    const row = Math.floor(i / 6);
    dummy.position.set(4.55 + col * 0.35 + (row % 2) * 0.1, 0.34, 2.55 + row * 0.28);
    dummy.rotation.set((hash(i + 3) - 0.5) * 0.15, i, (hash(i + 7) - 0.5) * 0.15);
    dummy.scale.setScalar(0.9 + hash(i + 11) * 0.25);
    dummy.updateMatrix();
    wheatMesh.setMatrixAt(i, dummy.matrix);
  }
  wheatMesh.castShadow = true;
  tierB1Group.add(wheatMesh);

  // Cozy wooden garden arbor over the courtyard gate
  const archPostGeo = track(geometries, new THREE.BoxGeometry(0.14, 1.55, 0.14));
  const archBeamGeo = track(geometries, new THREE.BoxGeometry(2.6, 0.14, 0.34));
  const archL = new THREE.Mesh(archPostGeo, postMat);
  archL.position.set(-1.15, 0.77, 3.2);
  const archR = new THREE.Mesh(archPostGeo, postMat);
  archR.position.set(1.15, 0.77, 3.2);
  const archTop = new THREE.Mesh(archBeamGeo, railMat);
  archTop.position.set(0, 1.56, 3.2);
  archL.castShadow = true;
  archR.castShadow = true;
  archTop.castShadow = true;
  tierB1Group.add(archL, archR, archTop);
  root.add(tierB1Group);

  // B2+: Cozy homestead timber tool shed + hay bales behind right of cottage (x = 3.2, z = -3.1)
  const tierB2Group = new THREE.Group();
  const shedBody = new THREE.Mesh(track(geometries, new THREE.BoxGeometry(1.65, 1.05, 1.25)), timberShedMat);
  shedBody.position.set(3.2, 0.52, -3.2);
  shedBody.castShadow = true;
  shedBody.receiveShadow = true;
  const shedRoof = new THREE.Mesh(track(geometries, new THREE.ConeGeometry(1.35, 0.72, 4)), roofShedMat);
  shedRoof.position.set(3.2, 1.38, -3.2);
  shedRoof.rotation.y = Math.PI / 4;
  shedRoof.castShadow = true;
  const hayGeo = track(geometries, new THREE.CylinderGeometry(0.26, 0.26, 0.48, 8));
  const hay = new THREE.Mesh(hayGeo, wheatMat);
  hay.position.set(2.15, 0.26, -3.0);
  hay.rotation.set(Math.PI / 2, 0.4, 0);
  hay.castShadow = true;
  tierB2Group.add(shedBody, shedRoof, hay);
  root.add(tierB2Group);

  // C1–C2+: Estate stone gate pillars with golden orb finials
  const tierC1Group = new THREE.Group();
  const pillarGeo = track(geometries, new THREE.BoxGeometry(0.42, 0.92, 0.42));
  const capGeo = track(geometries, new THREE.SphereGeometry(0.14, 8, 6));
  const goldMat = track(materials, new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.6, roughness: 0.3 }));
  for (const px of [-1.25, 1.25]) {
    const pillar = new THREE.Mesh(pillarGeo, stoneMat);
    pillar.position.set(px, 0.46, 5.4);
    pillar.castShadow = true;
    const cap = new THREE.Mesh(capGeo, goldMat);
    cap.position.set(px, 1.04, 5.4);
    tierC1Group.add(pillar, cap);
  }
  root.add(tierC1Group);

  const setTier = (level: CEFRLevel) => {
    const rank = CEFR_ORDER[level];
    tierA2Group.visible = rank >= 2;
    tierB1Group.visible = rank >= 3;
    tierB2Group.visible = rank >= 4;
    tierC1Group.visible = rank >= 5;
  };

  return { root, setTier };
}

/**
 * Perimeter grove of varied lush pines, leafy oaks, bushes & mossy boulders
 * around the outer meadow — instanced so ~50 trees cost only 4 draw calls!
 */
function createPerimeterGrove(geometries: Set<THREE.BufferGeometry>, materials: Set<THREE.Material>) {
  const group = new THREE.Group();

  const trunkMat = track(materials, new THREE.MeshStandardMaterial({ color: 0x6b3e1b, roughness: 0.92 }));
  const pineMat = track(materials, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84 }));
  const oakMat = track(materials, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82 }));
  const rockMat = track(materials, new THREE.MeshStandardMaterial({ color: 0x858e98, roughness: 0.92, flatShading: true }));

  const treeSpots: { x: number; z: number; scale: number; isPine: boolean; tint: number }[] = [];
  const pinePalette = [0x236b38, 0x2c7d42, 0x1d5b30];
  const oakPalette = [0x47a03d, 0x62b644, 0x3a8c38, 0xd98a2b, 0xc95232];

  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2 + hash(i + 5) * 0.08;
    const r = 10.6 + hash(i + 19) * 5.2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;

    // Keep front-right camera line clear so cottage, gate & crops stay completely unobstructed!
    if (x > -2.5 && x < 10.5 && z > 5.8) continue;
    // Keep pond & pond bank clear
    if (Math.hypot(x - FARM_POND_CENTER.x, z - FARM_POND_CENTER.y) < FARM_POND_SHORE_RADIUS + 1.0) continue;
    // Keep kitchen garden right side clear
    if (x > 2.8 && x < 8.5 && z > -2.6 && z < 4.2) continue;

    const isPine = i % 3 !== 0;
    const palette = isPine ? pinePalette : oakPalette;
    treeSpots.push({
      x,
      z,
      scale: 0.72 + hash(i + 53) * 0.58,
      isPine,
      tint: palette[i % palette.length],
    });
  }

  const pines = treeSpots.filter((t) => t.isPine);
  const oaks = treeSpots.filter((t) => !t.isPine);

  const trunkGeo = track(geometries, new THREE.CylinderGeometry(0.11, 0.18, 1.0, 6));
  const pineGeo = track(geometries, new THREE.ConeGeometry(0.82, 1.9, 7));
  const oakGeo = track(geometries, new THREE.IcosahedronGeometry(0.86, 1));

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeSpots.length);
  const pineCrowns = new THREE.InstancedMesh(pineGeo, pineMat, Math.max(1, pines.length * 2));
  const oakCrowns = new THREE.InstancedMesh(oakGeo, oakMat, Math.max(1, oaks.length));
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  treeSpots.forEach((t, i) => {
    dummy.position.set(t.x, 0.48 * t.scale, t.z);
    dummy.scale.set(t.scale, t.scale, t.scale);
    dummy.rotation.set(0, hash(i) * Math.PI, 0);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
  });

  pines.forEach((t, idx) => {
    color.setHex(t.tint);
    for (let tier = 0; tier < 2; tier++) {
      const mIdx = idx * 2 + tier;
      const s = t.scale * (tier === 0 ? 1.0 : 0.76);
      dummy.position.set(t.x, (1.28 + tier * 0.85) * t.scale, t.z);
      dummy.scale.set(s, s, s);
      dummy.rotation.set(0, idx * 0.7 + tier * 0.4, 0);
      dummy.updateMatrix();
      pineCrowns.setMatrixAt(mIdx, dummy.matrix);
      pineCrowns.setColorAt(mIdx, color);
    }
  });

  oaks.forEach((t, idx) => {
    color.setHex(t.tint);
    dummy.position.set(t.x, 1.48 * t.scale, t.z);
    dummy.scale.set(t.scale * 1.05, t.scale * 0.88, t.scale * 1.05);
    dummy.rotation.set(0, idx * 1.1, 0);
    dummy.updateMatrix();
    oakCrowns.setMatrixAt(idx, dummy.matrix);
    oakCrowns.setColorAt(idx, color);
  });

  trunks.castShadow = true;
  pineCrowns.castShadow = true;
  oakCrowns.castShadow = true;
  pineCrowns.receiveShadow = true;
  oakCrowns.receiveShadow = true;
  group.add(trunks, pineCrowns, oakCrowns);

  // Decorative mossy perimeter + shoreline boulders (1 draw call)
  const rockGeo = track(geometries, new THREE.DodecahedronGeometry(0.42, 0));
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, 22);
  for (let i = 0; i < 22; i++) {
    if (i < 12) {
      // Cluster boulders around pond rim (skipping pier opening on cottage side)
      const a = 0.55 + (i / 12) * (Math.PI * 2 - 0.9);
      const r = FARM_POND_WATER_RADIUS + 0.35 + hash(i + 81) * 0.25;
      dummy.position.set(FARM_POND_CENTER.x + Math.cos(a) * r, 0.08, FARM_POND_CENTER.y + Math.sin(a) * r);
      const s = 0.55 + hash(i + 101) * 0.75;
      dummy.scale.set(s * 1.2, s * 0.65, s);
      dummy.rotation.set(hash(i) * 0.5, a, 0);
    } else {
      const a = ((i - 12) / 10) * Math.PI * 2 + 0.3;
      const r = 10.2 + hash(i + 151) * 3.8;
      dummy.position.set(Math.cos(a) * r, 0.12, Math.sin(a) * r);
      const s = 0.7 + hash(i + 171) * 0.8;
      dummy.scale.set(s * 1.25, s * 0.7, s);
      dummy.rotation.set(0.2, a, 0.1);
    }
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  rocks.castShadow = true;
  rocks.receiveShadow = true;
  group.add(rocks);

  return group;
}

function createWindMaterial(
  color: number,
  strength: number,
  geometries: Set<THREE.BufferGeometry>,
  materials: Set<THREE.Material>,
) {
  const material = track(
    materials,
    new THREE.MeshLambertMaterial({ color, flatShading: true, side: THREE.DoubleSide }),
  );
  const uniforms = { uTime: { value: 0 }, uWind: { value: strength } };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uWind = uniforms.uWind;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uWind;')
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
          #include <begin_vertex>
          #ifdef USE_INSTANCING
            float windPhase = uTime * 1.65 + instanceMatrix[3].x * 0.62 + instanceMatrix[3].z * 0.41;
            float bend = max(position.y, 0.0);
            transformed.x += sin(windPhase) * uWind * bend;
            transformed.z += cos(windPhase * 0.83) * uWind * bend * 0.7;
          #endif
        `,
      );
  };
  material.customProgramCacheKey = () => `lingua-farm-wind-${strength}`;
  void geometries;
  return { material, uniforms };
}

function createMeadowDetails(geometries: Set<THREE.BufferGeometry>, materials: Set<THREE.Material>) {
  const grassGeo = track(geometries, new THREE.ConeGeometry(0.05, 0.30, 3));
  grassGeo.translate(0, 0.15, 0);
  const grass = createWindMaterial(0xffffff, 0.05, geometries, materials);
  const grassCount = 640;
  const grassMesh = new THREE.InstancedMesh(grassGeo, grass.material, grassCount);

  const flowerGeo = track(geometries, new THREE.CylinderGeometry(0.014, 0.018, 0.24, 4));
  flowerGeo.translate(0, 0.12, 0);
  const stem = createWindMaterial(0x2e8b38, 0.05, geometries, materials);
  const flowerStemMesh = new THREE.InstancedMesh(flowerGeo, stem.material, 140);

  const headGeo = track(geometries, new THREE.DodecahedronGeometry(0.075, 0));
  headGeo.translate(0, 0.27, 0);
  const head = createWindMaterial(0xffffff, 0.085, geometries, materials);
  const flowerHeadMesh = new THREE.InstancedMesh(headGeo, head.material, 140);

  const dummy = new THREE.Object3D();
  const flowerColors = [0xfacc15, 0xf472b6, 0xffffff, 0xa78bfa, 0xfb7185];

  const isOccupied = (x: number, z: number) => {
    if (Math.hypot(x - FARM_POND_CENTER.x, z - FARM_POND_CENTER.y) < FARM_POND_SHORE_RADIUS + 0.35) return true;
    if (Math.abs(x) < 2.2 && Math.abs(z) < 2.2) return true; // cottage footprint
    if (Math.abs(x) < 0.9 && z > 1.2 && z < 7.5) return true; // entrance path
    if (x > 3.8 && x < 7.0 && z > -1.4 && z < 2.4) return true; // crop beds
    return false;
  };

  for (let i = 0; i < grassCount; i++) {
    let x = (hash(i + 3) - 0.5) * PLAYABLE_SPAN;
    let z = (hash(i + 977) - 0.5) * PLAYABLE_SPAN;
    if (isOccupied(x, z)) {
      x = ((i % 2 === 0 ? 1 : -1) * (5 + hash(i + 15) * 6));
      z = 4.5 + hash(i + 25) * 6;
    }
    const s = 0.68 + hash(i + 1301) * 0.78;
    dummy.position.set(x, 0, z);
    dummy.scale.set(s, s, s);
    dummy.rotation.y = hash(i + 1601) * Math.PI;
    dummy.updateMatrix();
    grassMesh.setMatrixAt(i, dummy.matrix);
    grassMesh.setColorAt(
      i,
      new THREE.Color().setHSL(0.26 + hash(i + 1901) * 0.05, 0.54, 0.38 + hash(i + 2201) * 0.15),
    );
  }

  for (let i = 0; i < 140; i++) {
    let x = (hash(i + 3001) - 0.5) * (PLAYABLE_SPAN - 2);
    let z = (hash(i + 3301) - 0.5) * (PLAYABLE_SPAN - 2);
    if (isOccupied(x, z)) {
      x = -3.0 + (i % 7) * 1.1;
      z = 3.5 + hash(i + 41) * 4.5;
    }
    const s = 0.75 + hash(i + 3601) * 0.65;
    dummy.position.set(x, 0, z);
    dummy.scale.setScalar(s);
    dummy.rotation.set(0, hash(i + 3901) * Math.PI, 0);
    dummy.updateMatrix();
    flowerStemMesh.setMatrixAt(i, dummy.matrix);
    flowerHeadMesh.setMatrixAt(i, dummy.matrix);
    flowerHeadMesh.setColorAt(i, new THREE.Color(flowerColors[i % flowerColors.length]));
  }

  grassMesh.instanceMatrix.needsUpdate = true;
  flowerStemMesh.instanceMatrix.needsUpdate = true;
  flowerHeadMesh.instanceMatrix.needsUpdate = true;
  grassMesh.frustumCulled = false;
  flowerStemMesh.frustumCulled = false;
  flowerHeadMesh.frustumCulled = false;

  return {
    meshes: [grassMesh, flowerStemMesh, flowerHeadMesh] as THREE.InstancedMesh[],
    windUniforms: [grass.uniforms, stem.uniforms, head.uniforms],
    fullCounts: [grassCount, 140, 140],
  };
}

/** Complete, rounded pond with sandy rim, reeds, wooden pier & bobbing wooden rowboat */
function createPond(
  geometries: Set<THREE.BufferGeometry>,
  materials: Set<THREE.Material>,
  textures: Set<THREE.Texture>,
) {
  const group = new THREE.Group();
  group.position.set(FARM_POND_CENTER.x, 0, FARM_POND_CENTER.y);

  const shoreGeo = track(geometries, new THREE.CircleGeometry(FARM_POND_SHORE_RADIUS, 36));
  const shoreMat = track(
    materials,
    new THREE.MeshStandardMaterial({ color: 0xd4b582, roughness: 0.94 }),
  );
  const shore = new THREE.Mesh(shoreGeo, shoreMat);
  shore.rotation.x = -Math.PI / 2;
  shore.position.y = 0.008;
  shore.receiveShadow = true;
  group.add(shore);

  const waterGeo = track(geometries, new THREE.CircleGeometry(FARM_POND_WATER_RADIUS, 44));
  const uniforms = {
    uTime: { value: 0 },
    uShallow: { value: new THREE.Color(0x5bc8d8) },
    uDeep: { value: new THREE.Color(0x1b9fd1) },
    uOpacity: { value: 0.92 },
  };
  const waterMat = track(
    materials,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vPos;
        void main() {
          vPos = position;
          vec3 p = position;
          p.z += sin(p.x * 1.7 + uTime * 1.3) * 0.025;
          p.z += cos(p.y * 1.9 - uTime * 1.0) * 0.02;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uShallow;
        uniform vec3 uDeep;
        uniform float uOpacity;
        varying vec3 vPos;
        void main() {
          float r = clamp(length(vPos) / 2.35, 0.0, 1.0);
          float ripple = sin(r * 26.0 - uTime * 2.4) * 0.5 + 0.5;
          vec3 col = mix(uDeep, uShallow, 0.24 + r * 0.48 + ripple * 0.10);
          float foam = smoothstep(0.82, 0.99, r) * (0.55 + 0.45 * sin(r * 32.0 - uTime * 2.1));
          col = mix(col, vec3(0.92, 0.99, 1.0), foam * 0.45);
          float glint = pow(max(sin(vPos.x * 2.5 + uTime) * sin(vPos.y * 2.1 - uTime * 0.8), 0.0), 10.0);
          col += vec3(1.0) * glint * 0.14;
          gl_FragColor = vec4(col, uOpacity);
        }
      `,
    }),
  );
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.026;
  group.add(water);

  const ringGeo = track(
    geometries,
    new THREE.RingGeometry(FARM_POND_WATER_RADIUS - 0.25, FARM_POND_WATER_RADIUS + 0.02, 40),
  );
  const ringMat = track(
    materials,
    new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.22, depthWrite: false }),
  );
  const foam = new THREE.Mesh(ringGeo, ringMat);
  foam.rotation.x = -Math.PI / 2;
  foam.position.y = 0.032;
  group.add(foam);

  // Wooden fishing pier on cottage-facing edge
  const pierWood = track(materials, new THREE.MeshStandardMaterial({ color: 0x8c5628, roughness: 0.88 }));
  const plankGeo = track(geometries, new THREE.BoxGeometry(0.96, 0.08, 1.55));
  const pier = new THREE.Mesh(plankGeo, pierWood);
  pier.position.set(1.72, 0.16, 1.15);
  pier.rotation.y = 0.62;
  pier.castShadow = true;
  pier.receiveShadow = true;
  group.add(pier);

  const postGeo = track(geometries, new THREE.CylinderGeometry(0.06, 0.06, 0.38, 6));
  for (const [px, pz] of [
    [1.35, 0.72],
    [2.05, 1.48],
  ]) {
    const p = new THREE.Mesh(postGeo, pierWood);
    p.position.set(px, 0.18, pz);
    p.castShadow = true;
    group.add(p);
  }

  // Cute moored wooden rowboat gently bobbing on the pond
  const boat = new THREE.Group();
  const hullMat = track(materials, new THREE.MeshStandardMaterial({ color: 0x9a4c24, roughness: 0.78 }));
  const trimMat = track(materials, new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 }));
  const hullGeo = track(geometries, new THREE.BoxGeometry(0.56, 0.18, 1.05));
  const hull = new THREE.Mesh(hullGeo, hullMat);
  hull.castShadow = true;
  const seatGeo = track(geometries, new THREE.BoxGeometry(0.48, 0.05, 0.18));
  const seat = new THREE.Mesh(seatGeo, trimMat);
  seat.position.y = 0.09;
  boat.add(hull, seat);
  boat.position.set(0.15, 0.06, 0.45);
  boat.rotation.y = -0.45;
  group.add(boat);

  // Lily pads + cattail reeds
  const lilyGeo = track(geometries, new THREE.CylinderGeometry(0.22, 0.22, 0.03, 10));
  const lilyMat = track(materials, new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8 }));
  for (const [lx, lz] of [
    [-0.95, -0.45],
    [-0.45, 1.05],
  ]) {
    const pad = new THREE.Mesh(lilyGeo, lilyMat);
    pad.position.set(lx, 0.04, lz);
    group.add(pad);
  }

  void textures;
  return { group, uniforms, ringMat, boat };
}

function createFish(geometries: Set<THREE.BufferGeometry>, materials: Set<THREE.Material>) {
  const bodyGeo = track(geometries, new THREE.SphereGeometry(0.12, 7, 5));
  const tailGeo = track(geometries, new THREE.ConeGeometry(0.08, 0.18, 4));
  const bodyMat = track(
    materials,
    new THREE.MeshStandardMaterial({ color: 0xffb347, roughness: 0.55, flatShading: true }),
  );
  const group = new THREE.Group();
  group.position.set(FARM_POND_CENTER.x, 0, FARM_POND_CENTER.y);
  const fish: THREE.Group[] = [];
  for (let i = 0; i < 2; i++) {
    const f = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.scale.set(1, 0.65, 1.5);
    f.add(body);
    const tail = new THREE.Mesh(tailGeo, bodyMat);
    tail.rotation.x = Math.PI / 2;
    tail.position.z = -0.22;
    f.add(tail);
    f.position.set((i === 0 ? -0.8 : 0.7), 0.05, (i === 0 ? 0.5 : -0.8));
    group.add(f);
    fish.push(f);
  }
  return { group, fish };
}

function createMotes(geometries: Set<THREE.BufferGeometry>, materials: Set<THREE.Material>) {
  const count = 65;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (hash(i + 11) - 0.5) * 20;
    positions[i * 3 + 1] = 0.5 + hash(i + 71) * 3.8;
    positions[i * 3 + 2] = (hash(i + 131) - 0.5) * 20;
  }
  const geometry = track(geometries, new THREE.BufferGeometry());
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = track(
    materials,
    new THREE.PointsMaterial({
      color: 0xfff3b0,
      size: 0.15,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
  return { points: new THREE.Points(geometry, material), material };
}

export interface FarmEnvironment {
  root: THREE.Group;
  fireflies: THREE.Points;
  applyAmbience(preset: FarmAmbiencePreset): void;
  setTier(level: CEFRLevel): void;
  update(timeSec: number): void;
  setLowQuality(low: boolean): void;
  dispose(): void;
}

export function createFarmEnvironment(
  scene: THREE.Scene,
  initialAmbience: FarmAmbience,
  lights: { sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight },
): FarmEnvironment {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const root = new THREE.Group();
  root.name = 'farm-environment';

  const sky = createSky(geometries, materials);
  const celestial = createCelestialBodies(geometries, materials, textures);
  const stars = createStars(geometries, materials);
  const clouds = createClouds(geometries, materials);
  const base = createCountrysideBase(geometries, materials);
  const homestead = createHomesteadComposition(geometries, materials);
  const grove = createPerimeterGrove(geometries, materials);
  const meadow = createMeadowDetails(geometries, materials);
  const pond = createPond(geometries, materials, textures);
  const fish = createFish(geometries, materials);
  const motes = createMotes(geometries, materials);

  root.add(
    sky.mesh,
    celestial.sunDisc,
    celestial.sunGlow,
    celestial.moonDisc,
    celestial.moonGlow,
    celestial.crescent,
    stars.points,
    clouds.mesh,
    base,
    homestead.root,
    grove,
    ...meadow.meshes,
    pond.group,
    fish.group,
    motes.points,
  );
  scene.add(root);

  scene.fog = new THREE.FogExp2(0xc4e5f0, 0.0028);
  const dummy = new THREE.Object3D();
  let lowQuality = false;
  let currentPreset = FARM_AMBIENCE_PRESETS[initialAmbience];
  let moonOpacity = 0;

  const applyAmbience = (preset: FarmAmbiencePreset) => {
    currentPreset = preset;
    const sunDir = new THREE.Vector3(...preset.sunPos).normalize();

    sky.material.uniforms.uTop.value.setHex(preset.skyTop);
    sky.material.uniforms.uHorizon.value.setHex(preset.skyHorizon);
    sky.material.uniforms.uBottom.value.setHex(preset.skyBottom);
    sky.material.uniforms.uSunDir.value.copy(sunDir);
    sky.material.uniforms.uSunColor.value.setHex(preset.sunColor);
    sky.material.uniforms.uGlow.value = preset.sunDisc > 0 ? 1 : 0.15;

    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.setHex(preset.fog);
      scene.fog.density = preset.fogDensity;
    }
    scene.background = new THREE.Color(preset.skyHorizon);

    lights.sun.color.setHex(preset.sunColor);
    lights.sun.intensity = preset.sunIntensity;
    lights.sun.position.set(...preset.sunPos);
    lights.hemi.color.setHex(preset.hemiSky);
    lights.hemi.groundColor.setHex(preset.hemiGround);
    lights.hemi.intensity = preset.hemiIntensity;

    const sunPos = sunDir.clone().multiplyScalar(74);
    const moonPos = new THREE.Vector3(-sunDir.x * 0.72, 0.62, -sunDir.z * 0.72)
      .normalize()
      .multiplyScalar(72);
    for (const sprite of [celestial.sunDisc, celestial.sunGlow]) sprite.position.copy(sunPos);
    for (const sprite of [celestial.moonDisc, celestial.moonGlow]) sprite.position.copy(moonPos);
    celestial.crescent.position.copy(moonPos);
    celestial.crescent.lookAt(0, 12, 0);

    (celestial.sunDisc.material as THREE.SpriteMaterial).opacity = preset.sunDisc;
    (celestial.sunGlow.material as THREE.SpriteMaterial).opacity = preset.sunDisc * 0.42;
    (celestial.sunDisc.material as THREE.SpriteMaterial).visible = preset.sunDisc > 0;
    (celestial.sunGlow.material as THREE.SpriteMaterial).visible = preset.sunDisc > 0;
    moonOpacity = preset.moonDisc;
    (celestial.moonDisc.material as THREE.SpriteMaterial).visible = preset.moonDisc > 0;
    (celestial.moonGlow.material as THREE.SpriteMaterial).visible = preset.moonDisc > 0;
    (celestial.crescent.material as THREE.MeshBasicMaterial).visible = preset.moonDisc > 0.5;

    stars.points.visible = preset.starOpacity > 0;
    stars.material.opacity = preset.starOpacity;
    clouds.material.opacity = preset.cloudOpacity;
    motes.material.color.setHex(preset.motesColor);
    motes.material.opacity = preset.motesOpacity;
    for (const u of meadow.windUniforms) u.uWind.value = preset.wind;
    pond.uniforms.uDeep.value.setHex(preset.water);
    pond.uniforms.uShallow.value.setHex(preset.water).lerp(new THREE.Color(0xffffff), 0.28);
  };

  const update = (timeSec: number) => {
    pond.uniforms.uTime.value = timeSec;
    for (const u of meadow.windUniforms) u.uTime.value = timeSec;
    celestial.crescent.lookAt(0, 12, 0);

    for (let i = 0; i < clouds.instances.length; i++) {
      const c = clouds.instances[i];
      const x = (((c.baseX + timeSec * c.speed + 45) % 90) + 90) % 90 - 45;
      dummy.position.set(x, c.y + Math.sin(timeSec * 0.35 + i) * 0.16, c.z);
      dummy.scale.copy(c.scale);
      dummy.rotation.set(0, 0, Math.sin(timeSec * 0.2 + i) * 0.03);
      dummy.updateMatrix();
      clouds.mesh.setMatrixAt(i, dummy.matrix);
    }
    clouds.mesh.instanceMatrix.needsUpdate = true;

    // Gentle boat bobbing
    pond.boat.position.y = 0.06 + Math.sin(timeSec * 1.5) * 0.018;
    pond.boat.rotation.z = Math.sin(timeSec * 1.2) * 0.045;
    pond.boat.rotation.x = Math.cos(timeSec * 0.9) * 0.03;

    for (let i = 0; i < fish.fish.length; i++) {
      const f = fish.fish[i];
      const phase = (timeSec * 0.34 + i * 0.43) % 1;
      const jump = Math.sin(phase * Math.PI);
      f.position.y = 0.04 + Math.max(0, jump) * 0.65;
      f.rotation.x = -0.45 + jump * 0.9;
      f.rotation.y = i * Math.PI + timeSec * 0.1;
      f.visible = jump > 0.04;
    }

    pond.ringMat.opacity = 0.16 + Math.sin(timeSec * 1.8) * 0.05;
    motes.points.position.y = Math.sin(timeSec * 0.9) * 0.28;
    if (stars.points.visible) {
      stars.material.opacity = currentPreset.starOpacity * (0.82 + Math.sin(timeSec * 2.1) * 0.18);
    }
    if (moonOpacity > 0) {
      (celestial.moonDisc.material as THREE.SpriteMaterial).opacity =
        moonOpacity * (0.92 + Math.sin(timeSec * 1.2) * 0.08);
    }
  };

  const setLowQuality = (low: boolean) => {
    if (lowQuality === low) return;
    lowQuality = low;
    const factor = low ? 0.45 : 1;
    meadow.meshes.forEach((mesh, i) => {
      mesh.count = Math.max(1, Math.floor(meadow.fullCounts[i] * factor));
    });
    clouds.mesh.count = low ? Math.ceil(clouds.instances.length / 2) : clouds.count;
    motes.points.visible = !low;
    stars.points.visible = currentPreset.starOpacity > 0;
  };

  const dispose = () => {
    scene.remove(root);
    root.clear();
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) material.dispose();
    for (const texture of textures) texture.dispose();
    geometries.clear();
    materials.clear();
    textures.clear();
    scene.fog = null;
  };

  applyAmbience(currentPreset);
  return {
    root,
    fireflies: motes.points,
    applyAmbience,
    setTier: homestead.setTier,
    update,
    setLowQuality,
    dispose,
  };
}
