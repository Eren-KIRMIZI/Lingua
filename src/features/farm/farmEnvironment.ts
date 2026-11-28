import * as THREE from 'three';
import type { FarmAmbience } from './farmCatalog';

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
 * A full atmosphere recipe, not just a background colour. Every field is used by
 * `farmEnvironment.ts` to retint the sky, fog, celestial bodies, particles,
 * water and foliage together.
 */
export const FARM_AMBIENCE_PRESETS: Record<FarmAmbience, FarmAmbiencePreset> = {
  morning: {
    skyTop: 0x6fa8dc,
    skyHorizon: 0xffe2b8,
    skyBottom: 0xbfd8a6,
    fog: 0xdce8cc,
    fogDensity: 0.0055,
    sunColor: 0xffd2a1,
    sunIntensity: 2.25,
    sunPos: [24, 14, 12],
    hemiSky: 0xffe8cc,
    hemiGround: 0x5a8050,
    hemiIntensity: 1.15,
    exposure: 1.08,
    sunDisc: 0.95,
    moonDisc: 0,
    starOpacity: 0,
    cloudOpacity: 0.78,
    motesColor: 0xfff3b0,
    motesOpacity: 0.5,
    wind: 0.055,
    water: 0x2b8fb5,
  },
  noon: {
    skyTop: 0x4a9fe8,
    skyHorizon: 0xbfe9ff,
    skyBottom: 0x9dd08a,
    fog: 0xbfe0ea,
    fogDensity: 0.0035,
    sunColor: 0xfffbe8,
    sunIntensity: 2.6,
    sunPos: [12, 32, 10],
    hemiSky: 0xc9f0ff,
    hemiGround: 0x558b2f,
    hemiIntensity: 1.25,
    exposure: 1.0,
    sunDisc: 1,
    moonDisc: 0,
    starOpacity: 0,
    cloudOpacity: 0.88,
    motesColor: 0xffffff,
    motesOpacity: 0.32,
    wind: 0.07,
    water: 0x1596c9,
  },
  sunset: {
    skyTop: 0x4c3d7a,
    skyHorizon: 0xff9b62,
    skyBottom: 0xb25f52,
    fog: 0xd98068,
    fogDensity: 0.0065,
    sunColor: 0xff9a52,
    sunIntensity: 2.05,
    sunPos: [-28, 8, 16],
    hemiSky: 0xffb38a,
    hemiGround: 0x5c4030,
    hemiIntensity: 0.95,
    exposure: 1.1,
    sunDisc: 1,
    moonDisc: 0.18,
    starOpacity: 0.22,
    cloudOpacity: 0.7,
    motesColor: 0xffc7a8,
    motesOpacity: 0.55,
    wind: 0.085,
    water: 0x9a5d91,
  },
  night: {
    skyTop: 0x050b1d,
    skyHorizon: 0x17284d,
    skyBottom: 0x0a1a24,
    fog: 0x0d1830,
    fogDensity: 0.0072,
    sunColor: 0x8aa8ff,
    sunIntensity: 0.5,
    sunPos: [-16, 24, -18],
    hemiSky: 0x2a3f6a,
    hemiGround: 0x0f1a12,
    hemiIntensity: 0.5,
    exposure: 1.24,
    sunDisc: 0,
    moonDisc: 1,
    starOpacity: 1,
    cloudOpacity: 0.32,
    motesColor: 0xd9f99d,
    motesOpacity: 0.95,
    wind: 0.045,
    water: 0x123f66,
  },
};

const WORLD_RADIUS = 24;
const LAKE_CENTER = new THREE.Vector2(-11.5, -11.5);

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
  grad.addColorStop(0.42, halo);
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
        uTop: { value: new THREE.Color(0x4a9fe8) },
        uHorizon: { value: new THREE.Color(0xbfe9ff) },
        uBottom: { value: new THREE.Color(0x9dd08a) },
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
          sky += uSunColor * pow(sun, 28.0) * 0.34 * uGlow;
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
  const glowTex = track(textures, buildGlowTexture('rgba(255,244,190,1)', 'rgba(255,206,120,0.5)'));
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
  sunDisc.scale.setScalar(9);
  sunGlow.scale.setScalar(30);
  moonDisc.scale.setScalar(7);
  moonGlow.scale.setScalar(22);

  // A tiny geometric crescent gives the moon a readable silhouette at night.
  const crescentGeo = track(geometries, new THREE.CircleGeometry(3.1, 32));
  const crescentMat = track(
    materials,
    new THREE.MeshBasicMaterial({ color: 0xf3f8ff, transparent: true, depthWrite: false, fog: false }),
  );
  const crescent = new THREE.Mesh(crescentGeo, crescentMat);
  crescent.renderOrder = -89;

  return { sunDisc, sunGlow, moonDisc, moonGlow, crescent };
}

function createStars(geometries: Set<THREE.BufferGeometry>, materials: Set<THREE.Material>) {
  const count = 230;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = hash(i + 1) * Math.PI * 2;
    const y = 0.12 + hash(i + 401) * 0.86;
    const r = Math.sqrt(1 - y * y) * 78;
    positions[i * 3] = Math.cos(a) * r;
    positions[i * 3 + 1] = y * 78;
    positions[i * 3 + 2] = Math.sin(a) * r;
  }
  const geometry = track(geometries, new THREE.BufferGeometry());
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = track(
    materials,
    new THREE.PointsMaterial({
      color: 0xdbe8ff,
      size: 0.62,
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
  const geometry = track(geometries, new THREE.IcosahedronGeometry(1, 0));
  const material = track(
    materials,
    new THREE.MeshLambertMaterial({
      color: 0xffffff,
      flatShading: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      fog: false,
    }),
  );
  const cloudCount = 7;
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
        baseX: -38 + c * 12 + hash(i + 7) * 6,
        y: 16 + hash(i + 31) * 7,
        z: -26 + hash(i + 67) * 52,
        speed: 0.16 + hash(i + 91) * 0.12,
        scale: new THREE.Vector3(
          2.0 + hash(i + 113) * 1.4,
          0.7 + hash(i + 151) * 0.45,
          1.2 + hash(i + 197) * 0.7,
        ),
      });
    }
  }
  return { mesh, material, instances, count, puffsPerCloud };
}

function createIsland(geometries: Set<THREE.BufferGeometry>, materials: Set<THREE.Material>) {
  const group = new THREE.Group();

  const soilMat = track(
    materials,
    new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 1, flatShading: true }),
  );
  const rockMat = track(
    materials,
    new THREE.MeshStandardMaterial({ color: 0x74675c, roughness: 1, flatShading: true }),
  );
  const mossMat = track(
    materials,
    new THREE.MeshStandardMaterial({ color: 0x39742f, roughness: 1, flatShading: true }),
  );

  const coneGeo = track(geometries, new THREE.ConeGeometry(WORLD_RADIUS + 0.5, 10, 12, 2));
  const island = new THREE.Mesh(coneGeo, soilMat);
  island.rotation.z = Math.PI;
  island.position.y = -5.1;
  island.receiveShadow = true;
  group.add(island);

  const rimGeo = track(geometries, new THREE.BoxGeometry(WORLD_RADIUS * 2 + 0.4, 1.0, WORLD_RADIUS * 2 + 0.4));
  const rim = new THREE.Mesh(rimGeo, soilMat);
  rim.position.y = -0.52;
  rim.receiveShadow = true;
  group.add(rim);

  const mossGeo = track(geometries, new THREE.BoxGeometry(WORLD_RADIUS * 2 + 0.1, 0.16, WORLD_RADIUS * 2 + 0.1));
  const moss = new THREE.Mesh(mossGeo, mossMat);
  moss.position.y = -0.08;
  group.add(moss);

  // Chunky rocks break up the straight island rim.
  const rockGeo = track(geometries, new THREE.DodecahedronGeometry(1, 0));
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, 26);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const r = WORLD_RADIUS * (0.94 + hash(i + 23) * 0.1);
    const s = 0.7 + hash(i + 59) * 0.85;
    dummy.position.set(Math.cos(a) * r, -1.4 - hash(i + 83) * 1.4, Math.sin(a) * r);
    dummy.rotation.set(hash(i + 101) * 2, a, hash(i + 127) * 2);
    dummy.scale.set(s, s * (0.7 + hash(i + 149) * 0.8), s);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  rocks.castShadow = true;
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
  const grassGeo = track(geometries, new THREE.ConeGeometry(0.055, 0.36, 3));
  grassGeo.translate(0, 0.18, 0);
  const grass = createWindMaterial(0xffffff, 0.055, geometries, materials);
  const grassCount = 900;
  const grassMesh = new THREE.InstancedMesh(grassGeo, grass.material, grassCount);
  const flowerGeo = track(geometries, new THREE.CylinderGeometry(0.014, 0.02, 0.28, 4));
  flowerGeo.translate(0, 0.14, 0);
  const stem = createWindMaterial(0x2e8b38, 0.055, geometries, materials);
  const flowerStemMesh = new THREE.InstancedMesh(flowerGeo, stem.material, 150);
  const headGeo = track(geometries, new THREE.DodecahedronGeometry(0.075, 0));
  headGeo.translate(0, 0.31, 0);
  const head = createWindMaterial(0xffffff, 0.095, geometries, materials);
  const flowerHeadMesh = new THREE.InstancedMesh(headGeo, head.material, 150);

  const dummy = new THREE.Object3D();
  const flowerColors = [0xfacc15, 0xf472b6, 0xffffff, 0xa78bfa, 0xfb7185];
  for (let i = 0; i < grassCount; i++) {
    const x = (hash(i + 3) - 0.5) * (WORLD_SPAN_SAFE);
    const z = (hash(i + 977) - 0.5) * (WORLD_SPAN_SAFE);
    if (Math.hypot(x - LAKE_CENTER.x, z - LAKE_CENTER.y) < 6.6) {
      dummy.position.set(x + 7, 0, z + 7);
    } else {
      dummy.position.set(x, 0, z);
    }
    const s = 0.7 + hash(i + 1301) * 0.9;
    dummy.scale.set(s, s, s);
    dummy.rotation.y = hash(i + 1601) * Math.PI;
    dummy.updateMatrix();
    grassMesh.setMatrixAt(i, dummy.matrix);
    grassMesh.setColorAt(i, new THREE.Color().setHSL(0.27 + hash(i + 1901) * 0.05, 0.55, 0.38 + hash(i + 2201) * 0.16));
  }
  for (let i = 0; i < 150; i++) {
    let x = (hash(i + 3001) - 0.5) * (WORLD_SPAN_SAFE - 2);
    let z = (hash(i + 3301) - 0.5) * (WORLD_SPAN_SAFE - 2);
    if (Math.hypot(x - LAKE_CENTER.x, z - LAKE_CENTER.y) < 6.8) {
      x += 8;
      z += 8;
    }
    const s = 0.8 + hash(i + 3601) * 0.7;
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
    fullCounts: [grassCount, 150, 150],
  };
}

const WORLD_SPAN_SAFE = 32;

function createLake(
  geometries: Set<THREE.BufferGeometry>,
  materials: Set<THREE.Material>,
  textures: Set<THREE.Texture>,
) {
  const group = new THREE.Group();
  group.position.set(LAKE_CENTER.x, 0, LAKE_CENTER.y);

  const shoreGeo = track(geometries, new THREE.CircleGeometry(6.85, 32));
  const shoreMat = track(materials, new THREE.MeshStandardMaterial({ color: 0xd4b483, roughness: 0.95 }));
  const shore = new THREE.Mesh(shoreGeo, shoreMat);
  shore.rotation.x = -Math.PI / 2;
  shore.position.y = -0.012;
  group.add(shore);

  const waterGeo = track(geometries, new THREE.CircleGeometry(6, 48));
  const uniforms = {
    uTime: { value: 0 },
    uShallow: { value: new THREE.Color(0x5bc8d8) },
    uDeep: { value: new THREE.Color(0x1596c9) },
    uOpacity: { value: 0.9 },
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
          p.z += sin(p.x * 1.35 + uTime * 1.25) * 0.035;
          p.z += cos(p.y * 1.65 - uTime * 0.95) * 0.03;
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
          float r = clamp(length(vPos) / 6.0, 0.0, 1.0);
          float ripple = sin(r * 38.0 - uTime * 2.6) * 0.5 + 0.5;
          vec3 col = mix(uDeep, uShallow, 0.25 + r * 0.45 + ripple * 0.12);
          float foam = smoothstep(0.82, 0.99, r) * (0.55 + 0.45 * sin(r * 44.0 - uTime * 2.2));
          col = mix(col, vec3(0.92, 0.99, 1.0), foam * 0.42);
          float glint = pow(max(sin(vPos.x * 2.1 + uTime) * sin(vPos.y * 1.7 - uTime * 0.7), 0.0), 12.0);
          col += vec3(1.0) * glint * 0.12;
          gl_FragColor = vec4(col, uOpacity);
        }
      `,
    }),
  );
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.012;
  group.add(water);

  const ringGeo = track(geometries, new THREE.RingGeometry(5.55, 6.02, 48));
  const ringMat = track(
    materials,
    new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.18, depthWrite: false }),
  );
  const foam = new THREE.Mesh(ringGeo, ringMat);
  foam.rotation.x = -Math.PI / 2;
  foam.position.y = 0.02;
  group.add(foam);

  void textures;
  return { group, uniforms, ringMat };
}

function createFish(geometries: Set<THREE.BufferGeometry>, materials: Set<THREE.Material>) {
  const bodyGeo = track(geometries, new THREE.SphereGeometry(0.16, 7, 5));
  const tailGeo = track(geometries, new THREE.ConeGeometry(0.11, 0.22, 4));
  const bodyMat = track(materials, new THREE.MeshStandardMaterial({ color: 0xffb347, roughness: 0.55, flatShading: true }));
  const group = new THREE.Group();
  group.position.set(LAKE_CENTER.x, 0, LAKE_CENTER.y);
  const fish: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const f = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.scale.set(1, 0.65, 1.6);
    f.add(body);
    const tail = new THREE.Mesh(tailGeo, bodyMat);
    tail.rotation.x = Math.PI / 2;
    tail.position.z = -0.3;
    f.add(tail);
    f.position.set((i - 1) * 2.3, 0.05, (hash(i + 91) - 0.5) * 4);
    group.add(f);
    fish.push(f);
  }
  return { group, fish };
}

function createMotes(geometries: Set<THREE.BufferGeometry>, materials: Set<THREE.Material>) {
  const count = 80;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (hash(i + 11) - 0.5) * 30;
    positions[i * 3 + 1] = 0.5 + hash(i + 71) * 4.5;
    positions[i * 3 + 2] = (hash(i + 131) - 0.5) * 30;
  }
  const geometry = track(geometries, new THREE.BufferGeometry());
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = track(
    materials,
    new THREE.PointsMaterial({
      color: 0xfff3b0,
      size: 0.16,
      transparent: true,
      opacity: 0.5,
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
  const island = createIsland(geometries, materials);
  const meadow = createMeadowDetails(geometries, materials);
  const lake = createLake(geometries, materials, textures);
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
    island,
    ...meadow.meshes,
    lake.group,
    fish.group,
    motes.points,
  );
  scene.add(root);

  scene.fog = new THREE.FogExp2(0xbfe0ea, 0.0035);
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
    lake.uniforms.uDeep.value.setHex(preset.water);
    lake.uniforms.uShallow.value.setHex(preset.water).lerp(new THREE.Color(0xffffff), 0.28);
  };

  const update = (timeSec: number) => {
    lake.uniforms.uTime.value = timeSec;
    for (const u of meadow.windUniforms) u.uTime.value = timeSec;
    celestial.crescent.lookAt(0, 12, 0);

    for (let i = 0; i < clouds.instances.length; i++) {
      const c = clouds.instances[i];
      const x = (((c.baseX + timeSec * c.speed + 45) % 90) + 90) % 90 - 45;
      dummy.position.set(x, c.y + Math.sin(timeSec * 0.35 + i) * 0.18, c.z);
      dummy.scale.copy(c.scale);
      dummy.rotation.set(0, 0, Math.sin(timeSec * 0.2 + i) * 0.03);
      dummy.updateMatrix();
      clouds.mesh.setMatrixAt(i, dummy.matrix);
    }
    clouds.mesh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < fish.fish.length; i++) {
      const f = fish.fish[i];
      const phase = (timeSec * 0.36 + i * 0.37) % 1;
      const jump = Math.sin(phase * Math.PI);
      f.position.y = 0.04 + Math.max(0, jump) * 0.95;
      f.rotation.x = -0.45 + jump * 0.9;
      f.rotation.y = (i / 3) * Math.PI * 2 + timeSec * 0.1;
      f.visible = jump > 0.02;
    }

    lake.ringMat.opacity = 0.14 + Math.sin(timeSec * 1.8) * 0.05;
    motes.points.position.y = Math.sin(timeSec * 0.9) * 0.3;
    if (stars.points.visible) {
      stars.material.opacity = currentPreset.starOpacity * (0.82 + Math.sin(timeSec * 2.1) * 0.18);
    }
    if (moonOpacity > 0) {
      (celestial.moonDisc.material as THREE.SpriteMaterial).opacity = moonOpacity * (0.92 + Math.sin(timeSec * 1.2) * 0.08);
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
  return { root, fireflies: motes.points, applyAmbience, update, setLowQuality, dispose };
}
