import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Coins, FlipHorizontal, Lock, Move, RotateCcw, ShoppingBag, Sparkles,
  Sun, Sunrise, Sunset, Moon, Trash2, ZoomIn, ZoomOut, X, ChevronUp, ChevronDown,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { useI18n } from '../../localization';
import { toast } from '../../shared/toastStore';
import {
  FARM_CATALOG,
  FARM_CATALOG_MAP,
  FARM_CATEGORIES,
  FarmAmbience,
  FarmCategory,
  getEstateRank,
  getUnlockedFarmTier,
  isItemUnlocked,
} from './farmCatalog';
import { FarmItemSvg } from './FarmArtwork';
import {
  createFarmEnvironment,
  FARM_AMBIENCE_PRESETS,
  FARM_POND_CENTER,
  FARM_POND_WATER_RADIUS,
  type FarmEnvironment,
} from './farmEnvironment';
import {
  createFarmModel3D,
  disposeFarmModel,
  disposeFarmModelMaterials,
  FARM_SHADOW_PROXY_LAYER,
  updateModelNightState,
} from './farm3dModels';
import { cloneFarmGLBModel, disposeFarmGLBCache, loadFarmGLBModels } from './farmModelRegistry';

const WORLD_SPAN = 26; // -13 .. +13 meters on X and Z

const AMBIENCE_OPTIONS: { id: FarmAmbience; icon: typeof Sun; labelTr: string; labelEn: string }[] = [
  { id: 'morning', icon: Sunrise, labelTr: 'Sabah', labelEn: 'Dawn' },
  { id: 'noon', icon: Sun, labelTr: 'Gündüz', labelEn: 'Day' },
  { id: 'sunset', icon: Sunset, labelTr: 'Akşam', labelEn: 'Sunset' },
  { id: 'night', icon: Moon, labelTr: 'Gece', labelEn: 'Night' },
];

const ROAMING_IDS = new Set(['dog', 'cat', 'cow', 'sheep', 'horse', 'duck']);

interface RoamBrain {
  dx: number;
  dz: number;
  tx: number;
  tz: number;
  pauseUntil: number;
}

function getDefaultCameraPose(aspect: number) {
  const isPortrait = aspect < 0.85;
  return {
    fov: isPortrait ? 44 : 38,
    pos: new THREE.Vector3(isPortrait ? 9.8 : 9.4, isPortrait ? 10.2 : 9.6, isPortrait ? 12.6 : 11.8),
    target: new THREE.Vector3(-0.4, 0.55, 0.0),
  };
}

function isBlockedForPlacement(wx: number, wz: number, itemId: string): 'pond' | 'cottage' | null {
  if (itemId !== 'duck' && Math.hypot(wx - FARM_POND_CENTER.x, wz - FARM_POND_CENTER.y) < FARM_POND_WATER_RADIUS + 0.35) {
    return 'pond';
  }
  if (itemId !== 'starter_cottage' && Math.abs(wx) < 1.65 && Math.abs(wz) < 1.55) {
    return 'cottage';
  }
  return null;
}

/** Every animated placement detail lives here so the render loop stays compact. */
function animatePlacedModel(
  group: THREE.Group,
  uid: string,
  now: number,
  dt: number,
  tSec: number,
  night: boolean,
  frozen: boolean,
  roamRef: React.MutableRefObject<Map<string, RoamBrain>>,
) {
  const itemId = group.userData.itemId as string;
  const baseX = group.userData.baseX as number;
  const baseZ = group.userData.baseZ as number;
  const baseRotY = group.userData.baseRotY as number;

  if (group.userData.spinTarget instanceof THREE.Object3D) {
    group.userData.spinTarget.rotation.z = tSec * 0.7;
  }
  if (group.userData.swayTarget instanceof THREE.Object3D) {
    group.userData.swayTarget.rotation.z = Math.sin(tSec * 1.4 + baseX) * 0.04;
  }

  const smoke = group.userData.smokePuffs as THREE.Mesh[] | undefined;
  if (smoke) {
    smoke.forEach((puff, i) => {
      const phase = ((tSec * 0.16 + (puff.userData.smokePhase as number)) % 1 + 1) % 1;
      puff.position.set(
        (puff.userData.smokeBaseX ??= puff.position.x) + Math.sin(tSec * 0.7 + i) * 0.11,
        (puff.userData.smokeBaseY as number) + phase * 1.1,
        puff.userData.smokeBaseZ ?? puff.position.z,
      );
      puff.scale.setScalar(0.55 + phase * 1.4);
      puff.visible = phase < 0.9;
    });
  }

  const waterSurfaces = group.userData.waterSurfaces as THREE.Mesh[] | undefined;
  if (waterSurfaces) {
    for (const surface of waterSurfaces) surface.scale.y = 1 + Math.sin(tSec * 1.9 + baseX) * 0.12;
  }
  if (group.userData.waterJet instanceof THREE.Object3D) {
    group.userData.waterJet.scale.y = 0.8 + Math.sin(tSec * 3.2) * 0.2;
  }

  let moving = false;
  if (ROAMING_IDS.has(itemId) && !frozen) {
    let brain = roamRef.current.get(uid);
    if (!brain) {
      brain = { dx: 0, dz: 0, tx: 0, tz: 0, pauseUntil: now + 900 };
      roamRef.current.set(uid, brain);
    }
    if (now >= brain.pauseUntil) {
      const distX = brain.tx - brain.dx;
      const distZ = brain.tz - brain.dz;
      const dist = Math.hypot(distX, distZ);
      if (dist < 0.08) {
        for (let tries = 0; tries < 5; tries++) {
          const a = Math.random() * Math.PI * 2;
          const r = 0.45 + Math.random() * 1.15;
          const nx = Math.cos(a) * r;
          const nz = Math.sin(a) * r;
          if (!isBlockedForPlacement(baseX + nx, baseZ + nz, itemId)) {
            brain.tx = nx;
            brain.tz = nz;
            break;
          }
        }
        brain.pauseUntil = now + (night ? 6000 : 1800) + Math.random() * (night ? 5000 : 3200);
      } else {
        const speed = night ? 0.25 : itemId === 'dog' ? 1.0 : itemId === 'horse' ? 0.78 : 0.58;
        const step = Math.min(dist, speed * dt);
        brain.dx += (distX / dist) * step;
        brain.dz += (distZ / dist) * step;
        group.rotation.y = Math.atan2(distX, distZ);
        moving = true;
      }
    } else {
      group.rotation.y = baseRotY;
    }
    group.position.set(baseX + brain.dx, night ? -0.02 : 0, baseZ + brain.dz);
  } else if (!ROAMING_IDS.has(itemId)) {
    group.position.set(baseX, 0, baseZ);
    group.rotation.y = baseRotY;
  }

  if (frozen && ROAMING_IDS.has(itemId)) {
    group.position.set(baseX, 0, baseZ);
    group.rotation.y = baseRotY;
  }

  const behavior = group.userData.animatedBehavior as string | undefined;
  const heads = (group.userData.heads as THREE.Object3D[] | undefined)
    ?? (group.userData.head ? [group.userData.head as THREE.Object3D] : []);
  for (const head of heads) {
    if (night && !moving) head.rotation.x = 0.7 + Math.sin(tSec * 1.3 + baseZ) * 0.04;
    else if (behavior === 'peck') head.rotation.x = Math.max(0, Math.sin(tSec * 3.4 + baseZ) * 0.65);
    else if (behavior === 'graze') head.rotation.x = Math.max(0, Math.sin(tSec * 1.1 + baseZ) * 0.42);
    else head.rotation.x = Math.max(0, Math.sin(tSec * 1.1 + baseZ) * 0.16);
  }

  const legs = group.userData.legs as THREE.Mesh[] | undefined;
  if (legs && !night) {
    legs.forEach((leg, i) => {
      leg.rotation.x = moving ? Math.sin(tSec * 10 + (i % 2 === 0 ? 0 : Math.PI)) * 0.35 : 0;
    });
  }
  if (group.userData.tail instanceof THREE.Object3D) {
    group.userData.tail.rotation.y = night ? 0 : Math.sin(tSec * 8) * 0.25;
  }
}

function pctToWorld(xPct: number, yPct: number): [number, number] {
  return [
    ((xPct - 50) / 100) * WORLD_SPAN,
    ((yPct - 50) / 100) * WORLD_SPAN,
  ];
}

function worldToPct(wx: number, wz: number): [number, number] {
  return [
    (wx / WORLD_SPAN) * 100 + 50,
    (wz / WORLD_SPAN) * 100 + 50,
  ];
}

/**
 * Generates a warm, sunlit countryside texture (meadow grass, clover patches,
 * cottage courtyard pavers, dirt paths, garden soil bed, and aligned pond bank).
 */
function buildGroundTexture(): THREE.CanvasTexture {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;

  const worldToPx = (wx: number, wz: number): [number, number] => [
    (0.5 + wx / WORLD_SPAN) * S,
    (0.5 + wz / WORLD_SPAN) * S,
  ];

  // 1. Sunlit spring meadow gradient
  const baseGrad = ctx.createRadialGradient(S * 0.5, S * 0.5, 24, S * 0.5, S * 0.5, S * 0.72);
  baseGrad.addColorStop(0, '#85d24d');
  baseGrad.addColorStop(0.52, '#69b83d');
  baseGrad.addColorStop(1, '#4f922e');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, S, S);

  // 2. Organic meadow variation patches
  for (let i = 0; i < 84; i++) {
    const x = (i * 193 + 47) % S;
    const y = (i * 257 + 91) % S;
    const r = 24 + (i % 7) * 20;
    const alpha = 0.1 + (i % 4) * 0.04;
    ctx.fillStyle = i % 3 === 0
      ? `rgba(162, 224, 96, ${alpha})`
      : i % 3 === 1
        ? `rgba(54, 108, 32, ${alpha})`
        : `rgba(116, 186, 66, ${alpha * 0.8})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Cozy cottage stone & warm earth yard pad around (0, 0)
  const [cx, cy] = worldToPx(0, 0.2);
  const yardGrad = ctx.createRadialGradient(cx, cy, 18, cx, cy, 145);
  yardGrad.addColorStop(0, 'rgba(206, 174, 120, 0.86)');
  yardGrad.addColorStop(0.55, 'rgba(182, 152, 98, 0.45)');
  yardGrad.addColorStop(1, 'rgba(130, 185, 76, 0)');
  ctx.fillStyle = yardGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 145, 0, Math.PI * 2);
  ctx.fill();

  // Subtle tilled soil patch under right-side kitchen garden (x = 5.45, z = 0.45)
  const [gx, gy] = worldToPx(5.45, 0.45);
  ctx.fillStyle = 'rgba(104, 68, 34, 0.45)';
  ctx.beginPath();
  ctx.roundRect(gx - 78, gy - 98, 156, 210, 18);
  ctx.fill();

  // 4. Winding warm sandy-dirt farm roads
  const trail = (pts: [number, number][], w: number, opacity = 0.88) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(128, 92, 46, ${opacity * 0.42})`;
    ctx.lineWidth = w + 14;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();

    ctx.strokeStyle = `rgba(214, 176, 114, ${opacity})`;
    ctx.lineWidth = w;
    ctx.stroke();

    ctx.strokeStyle = `rgba(235, 204, 148, ${opacity * 0.55})`;
    ctx.lineWidth = w * 0.42;
    ctx.stroke();
    ctx.restore();
  };

  // Main road: front farm entrance -> cottage gate -> cottage front yard
  trail([worldToPx(0, 11.5), worldToPx(0.2, 7.2), worldToPx(0, 3.4), worldToPx(0, 1.3)], 44);
  // Branch right toward crop beds & side pasture
  trail([worldToPx(0, 3.0), worldToPx(2.8, 3.2), worldToPx(4.8, 1.9), worldToPx(7.4, 2.2)], 28);
  // Branch left toward pond fishing pier
  trail([worldToPx(-0.4, 2.6), worldToPx(-2.6, 0.8), worldToPx(-3.4, -1.6)], 26);

  // 5. Pond sandy shoreline aligned 1:1 with FARM_POND_CENTER (-5.0, -3.2)
  const [lakeX, lakeY] = worldToPx(FARM_POND_CENTER.x, FARM_POND_CENTER.y);
  const shoreRadiusPx = (FARM_POND_WATER_RADIUS + 1.2) / WORLD_SPAN * S;
  const shoreGrad = ctx.createRadialGradient(lakeX, lakeY, shoreRadiusPx * 0.45, lakeX, lakeY, shoreRadiusPx);
  shoreGrad.addColorStop(0, 'rgba(32, 120, 160, 0.92)');
  shoreGrad.addColorStop(0.58, 'rgba(212, 181, 130, 0.95)');
  shoreGrad.addColorStop(0.84, 'rgba(182, 155, 102, 0.65)');
  shoreGrad.addColorStop(1, 'rgba(182, 155, 102, 0)');
  ctx.fillStyle = shoreGrad;
  ctx.beginPath();
  ctx.arc(lakeX, lakeY, shoreRadiusPx, 0, Math.PI * 2);
  ctx.fill();

  // 6. Scattered meadow daisies & clover tufts
  for (let i = 0; i < 820; i++) {
    const x = (i * 317 + 19) % S;
    const y = (i * 443 + 53) % S;
    if (Math.hypot(x - lakeX, y - lakeY) < shoreRadiusPx * 0.95) continue;
    if (i % 13 === 0) {
      ctx.fillStyle = 'rgba(255, 244, 110, 0.78)';
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (i % 19 === 0) {
      ctx.fillStyle = 'rgba(255, 180, 210, 0.72)';
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (i % 5 === 0) {
      ctx.fillStyle = 'rgba(40, 82, 24, 0.18)';
      ctx.fillRect(x, y, 2, i % 3 === 0 ? 5 : 3);
    }
  }

  // Soft edge vignette
  const vignette = ctx.createRadialGradient(S / 2, S / 2, S * 0.34, S / 2, S / 2, S * 0.72);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(22,48,18,0.22)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, S, S);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export default function LinguaFarm3D({ fullScreen = false }: { fullScreen?: boolean }) {
  const { lang } = useI18n();
  const isTr = lang === 'tr';

  const words = useStore((s) => s.words);
  const settings = useStore((s) => s.settings);
  const farm = useStore((s) => s.farm);
  const buyAndPlaceFarmItem = useStore((s) => s.buyAndPlaceFarmItem);
  const moveFarmItem = useStore((s) => s.moveFarmItem);
  const flipFarmItem = useStore((s) => s.flipFarmItem);
  const removeFarmItem = useStore((s) => s.removeFarmItem);
  const setFarmAmbience = useStore((s) => s.setFarmAmbience);

  const [shopOpen, setShopOpen] = useState(false);
  const [shopCat, setShopCat] = useState<FarmCategory>('animals');
  const [pendingBuyId, setPendingBuyId] = useState<string | null>(null);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [movingUid, setMovingUid] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const mountRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const groundRef = useRef<THREE.Mesh | null>(null);
  const envRef = useRef<FarmEnvironment | null>(null);
  const placedMapRef = useRef<Map<string, THREE.Group>>(new Map());
  const selectionRingRef = useRef<THREE.Mesh | null>(null);
  const lightsRef = useRef<{
    sun: THREE.DirectionalLight;
    hemi: THREE.HemisphereLight;
  } | null>(null);

  const roamRef = useRef<Map<string, RoamBrain>>(new Map());
  const farmItemsRef = useRef(farm.items);
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);
  const reduceMotionRef = useRef(settings.reduceMotion);
  const contextLostRef = useRef(false);
  const frameStatsRef = useRef({ fps: 0 });
  reduceMotionRef.current = settings.reduceMotion;

  const interactionRef = useRef({
    pendingBuyId,
    movingUid,
    selectedUid,
    ambience: farm.ambience,
  });
  interactionRef.current = { pendingBuyId, movingUid, selectedUid, ambience: farm.ambience };
  farmItemsRef.current = farm.items;

  const tier = useMemo(
    () => getUnlockedFarmTier(words, settings.currentLevel),
    [words, settings.currentLevel],
  );
  const tierLevelRef = useRef(tier.level);
  tierLevelRef.current = tier.level;

  const stats = useMemo(() => {
    let prosperity = 0;
    for (const placed of farm.items) {
      prosperity += FARM_CATALOG_MAP[placed.itemId]?.prosperity ?? 0;
    }
    return {
      count: farm.items.length,
      prosperity,
      rank: getEstateRank(prosperity, isTr),
    };
  }, [farm.items, isTr]);

  const selectedItem = useMemo(
    () => farm.items.find((it) => it.uid === selectedUid) ?? null,
    [farm.items, selectedUid],
  );
  const selectedDef = selectedItem ? FARM_CATALOG_MAP[selectedItem.itemId] : null;
  const pendingBuyDef = pendingBuyId ? FARM_CATALOG_MAP[pendingBuyId] : null;

  // 1. Setup Three.js 3D WebGL Scene (runs once)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const lowEnd = (navigator.hardwareConcurrency ?? 8) <= 4
      || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
    let pixelCap = lowEnd ? 1.25 : 1.75;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const w = Math.max(container.clientWidth, 300);
    const h = Math.max(container.clientHeight, 300);
    const pose = getDefaultCameraPose(w / h);

    const camera = new THREE.PerspectiveCamera(pose.fov, w / h, 0.5, 180);
    camera.position.copy(pose.pos);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !lowEnd,
      powerPreference: 'default',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelCap));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = !lowEnd;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    if ((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV) {
      Object.defineProperty(window, '__linguaFarmStats', {
        configurable: true,
        value: () => ({
          calls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
          geometries: renderer.info.memory.geometries,
          textures: renderer.info.memory.textures,
          fps: Math.round(frameStatsRef.current.fps),
          reduceMotion: reduceMotionRef.current,
          contextLost: contextLostRef.current,
        }),
      });
      Object.defineProperty(window, '__linguaFarmRenderOnce', {
        configurable: true,
        value: () => {
          controls.update();
          env.update(reduceMotionRef.current ? 0 : performance.now() / 1000);
          renderer.render(scene, camera);
          return {
            calls: renderer.info.render.calls,
            triangles: renderer.info.render.triangles,
            geometries: renderer.info.memory.geometries,
            textures: renderer.info.memory.textures,
          };
        },
      });
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLostRef.current = true;
      setContextLost(true);
    };
    const onContextRestored = () => {
      contextLostRef.current = false;
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2.55;
    controls.minPolarAngle = 0.36;
    controls.minDistance = 8.5;
    controls.maxDistance = 28;
    controls.target.copy(pose.target);
    controls.update();
    controlsRef.current = controls;

    // Lighting + full countryside environment
    const preset = FARM_AMBIENCE_PRESETS[interactionRef.current.ambience];
    renderer.toneMappingExposure = preset.exposure;

    const hemi = new THREE.HemisphereLight(preset.hemiSky, preset.hemiGround, preset.hemiIntensity);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(preset.sunColor, preset.sunIntensity);
    sun.position.set(...preset.sunPos);
    sun.castShadow = !lowEnd;
    sun.shadow.mapSize.set(lowEnd ? 1024 : 2048, lowEnd ? 1024 : 2048);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 75;
    const d = 17;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    sun.shadow.camera.layers.enable(FARM_SHADOW_PROXY_LAYER);
    scene.add(sun);

    const env = createFarmEnvironment(scene, interactionRef.current.ambience, { sun, hemi });
    env.setTier(tierLevelRef.current);
    envRef.current = env;
    lightsRef.current = { sun, hemi };

    // Ground plane at y = 0.00 (strictly above countryside skirt at -0.04 -> zero z-fighting!)
    const groundTex = buildGroundTexture();
    const groundPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(WORLD_SPAN, WORLD_SPAN, 1, 1),
      new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.94, metalness: 0.0 }),
    );
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.y = 0;
    groundPlane.receiveShadow = true;
    scene.add(groundPlane);
    groundRef.current = groundPlane;

    // Golden Selection Ring
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.02, 1.24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    ring.visible = false;
    scene.add(ring);
    selectionRingRef.current = ring;

    const resize = () => {
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (nw <= 0 || nh <= 0) return;
      const aspect = nw / nh;
      camera.aspect = aspect;
      camera.fov = aspect < 0.85 ? 44 : 38;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let raf = 0;
    let running = false;
    let inView = true;
    let lastTs = performance.now();
    let slowFrames = 0;
    env.setLowQuality(lowEnd);

    const tick = (now: number) => {
      if (!running) return;
      raf = requestAnimationFrame(tick);

      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      if (dt > 0) {
        const instant = 1 / dt;
        const prev = frameStatsRef.current.fps;
        frameStatsRef.current.fps = prev > 0 ? prev * 0.9 + instant * 0.1 : instant;
      }
      if (contextLostRef.current) return;

      const frozen = reduceMotionRef.current;
      controls.enableDamping = !frozen;
      const tSec = frozen ? 0 : now / 1000;
      const frameDt = frozen ? 0 : dt;

      // Keep pan bounded inside the cozy estate so the farmhouse never vanishes off-screen
      controls.target.x = Math.max(-6.5, Math.min(6.5, controls.target.x));
      controls.target.z = Math.max(-6.5, Math.min(6.5, controls.target.z));
      controls.target.y = Math.max(0.2, Math.min(1.4, controls.target.y));
      controls.update();
      env.update(tSec);

      if (frameDt > 0.024) slowFrames++;
      else slowFrames = Math.max(0, slowFrames - 1);
      if (slowFrames > 60 && pixelCap > 1) {
        pixelCap = 1;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1));
        renderer.shadowMap.enabled = false;
        sun.castShadow = false;
        env.setLowQuality(true);
        slowFrames = 0;
      }

      const night = interactionRef.current.ambience === 'night';
      placedMapRef.current.forEach((group, uid) => {
        animatePlacedModel(
          group,
          uid,
          now,
          frameDt,
          tSec,
          night,
          frozen || interactionRef.current.movingUid === uid || interactionRef.current.pendingBuyId !== null,
          roamRef,
        );
      });

      const sel = interactionRef.current.selectedUid;
      const selGroup = sel ? placedMapRef.current.get(sel) : null;
      if (selGroup) {
        ring.visible = true;
        ring.position.set(selGroup.position.x, 0.05, selGroup.position.z);
        ring.scale.setScalar(1 + Math.sin(tSec * 4) * 0.06);
      } else {
        ring.visible = false;
      }

      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (running || document.hidden || !inView) return;
      running = true;
      lastTs = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stopLoop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = () => (document.hidden ? stopLoop() : startLoop());

    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) startLoop();
        else stopLoop();
      }, { threshold: 0.01 })
      : null;
    io?.observe(container);
    document.addEventListener('visibilitychange', onVisibility);
    startLoop();

    return () => {
      stopLoop();
      if ((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV) {
        delete (window as unknown as Record<string, unknown>).__linguaFarmStats;
        delete (window as unknown as Record<string, unknown>).__linguaFarmRenderOnce;
      }
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      env.dispose();
      for (const group of placedMapRef.current.values()) disposeFarmModel(group);
      placedMapRef.current.clear();
      roamRef.current.clear();
      groundPlane.geometry.dispose();
      (groundPlane.material as THREE.Material).dispose();
      ring.geometry.dispose();
      (ring.material as THREE.Material).dispose();
      groundTex.dispose();
      disposeFarmModelMaterials();
      disposeFarmGLBCache();
      renderer.dispose();
      renderer.forceContextLoss();
      envRef.current = null;
      lightsRef.current = null;
      groundRef.current = null;
      selectionRingRef.current = null;
      rendererRef.current = null;
      sceneRef.current = null;
      contextLostRef.current = false;
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // 2. Sync Store Placed Items with 3D Scene Graph
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const currentIds = new Set(farm.items.map((it) => it.uid));
    placedMapRef.current.forEach((group, uid) => {
      if (!currentIds.has(uid)) {
        scene.remove(group);
        disposeFarmModel(group);
        placedMapRef.current.delete(uid);
        roamRef.current.delete(uid);
      }
    });

    const isNight = farm.ambience === 'night';
    for (const item of farm.items) {
      const [wx, wz] = pctToWorld(item.x, item.y);
      const rotY = item.flip ? Math.PI / 2 : 0;
      let group = placedMapRef.current.get(item.uid);

      if (!group || group.userData.itemId !== item.itemId) {
        if (group) {
          scene.remove(group);
          disposeFarmModel(group);
        }
        group = createFarmModel3D(item.itemId, isNight);
        group.userData.uid = item.uid;
        group.userData.itemId = item.itemId;
        group.userData.animatedBehavior ??= FARM_CATALOG_MAP[item.itemId]?.animatedBehavior ?? null;
        scene.add(group);
        placedMapRef.current.set(item.uid, group);
      }

      group.userData.baseX = wx;
      group.userData.baseZ = wz;
      group.userData.baseRotY = rotY;
      if (!ROAMING_IDS.has(item.itemId)) {
        group.position.set(wx, 0, wz);
        group.rotation.y = rotY;
      }
      updateModelNightState(group, isNight);
    }
  }, [farm.items, farm.ambience]);

  // 3. Update atmosphere & CEFR progression tier
  useEffect(() => {
    const env = envRef.current;
    const renderer = rendererRef.current;
    if (!env || !renderer) return;
    const preset = FARM_AMBIENCE_PRESETS[farm.ambience];
    env.applyAmbience(preset);
    renderer.toneMappingExposure = preset.exposure;
  }, [farm.ambience]);

  useEffect(() => {
    envRef.current?.setTier(tier.level);
  }, [tier.level]);

  // 4. Optional GLB replacements if manifest exists
  useEffect(() => {
    let cancelled = false;
    loadFarmGLBModels().then((models) => {
      if (cancelled || models.size === 0) return;
      const scene = sceneRef.current;
      if (!scene) return;
      for (const item of farmItemsRef.current) {
        const replacement = cloneFarmGLBModel(item.itemId);
        if (!replacement) continue;
        const current = placedMapRef.current.get(item.uid);
        if (!current) continue;
        replacement.userData = {
          uid: item.uid,
          itemId: item.itemId,
          baseX: current.userData.baseX,
          baseZ: current.userData.baseZ,
          baseRotY: current.userData.baseRotY,
          animatedBehavior: FARM_CATALOG_MAP[item.itemId]?.animatedBehavior ?? null,
        };
        scene.remove(current);
        disposeFarmModel(current);
        scene.add(replacement);
        placedMapRef.current.set(item.uid, replacement);
      }
    });
    return () => { cancelled = true; };
  }, []);

  const adjustCameraDistance = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const offset = cam.position.clone().sub(ctrl.target);
    const nextLen = Math.max(8.5, Math.min(28, offset.length() * factor));
    offset.setLength(nextLen);
    cam.position.copy(ctrl.target).add(offset);
    ctrl.update();
  };

  const resetCamera = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    const container = mountRef.current;
    if (!cam || !ctrl) return;
    const aspect = container && container.clientHeight > 0 ? container.clientWidth / container.clientHeight : 0.7;
    const pose = getDefaultCameraPose(aspect);
    cam.fov = pose.fov;
    cam.position.copy(pose.pos);
    cam.updateProjectionMatrix();
    ctrl.target.copy(pose.target);
    ctrl.update();
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerDownPos.current;
    pointerDownPos.current = null;
    if (!start || (e.target as HTMLElement).closest('button')) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 7) return;

    const container = mountRef.current;
    const cam = cameraRef.current;
    const ground = groundRef.current;
    if (!container || !cam || !ground) return;

    const rect = container.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ndc, cam);

    if (pendingBuyId || movingUid) {
      const hits = raycaster.intersectObject(ground);
      if (hits.length > 0) {
        const pt = hits[0].point;
        const activeItemId = pendingBuyId ?? (farm.items.find((i) => i.uid === movingUid)?.itemId ?? '');
        const blocked = isBlockedForPlacement(pt.x, pt.z, activeItemId);
        if (blocked === 'pond') {
          toast(isTr ? 'Göletin içine yerleştirilemez, kıyıya dokun.' : 'Tap on meadow grass, not inside the pond.', 'info');
          return;
        }
        if (blocked === 'cottage') {
          toast(isTr ? 'Evin üzerine değil, çevresindeki avluya dokun.' : 'Place around the cottage yard, not on top of it.', 'info');
          return;
        }

        const [xPct, yPct] = worldToPct(pt.x, pt.z);
        if (pendingBuyId) {
          const uidCreated = buyAndPlaceFarmItem(pendingBuyId, xPct, yPct);
          if (uidCreated) {
            const def = FARM_CATALOG_MAP[pendingBuyId];
            toast(isTr ? `${def?.nameTr} araziye yerleştirildi!` : `${def?.nameEn} placed!`, 'ok');
            setSelectedUid(uidCreated);
          } else {
            toast(isTr ? 'Yetersiz jeton veya kilitli seviye.' : 'Not enough coins or locked.', 'err');
          }
          setPendingBuyId(null);
        } else if (movingUid) {
          moveFarmItem(movingUid, xPct, yPct);
          roamRef.current.delete(movingUid);
          toast(isTr ? 'Yeni konuma taşındı.' : 'Moved!', 'ok');
          setMovingUid(null);
        }
      }
      return;
    }

    const groups = [...placedMapRef.current.values()];
    const objHits = raycaster.intersectObjects(groups, true);
    if (objHits.length > 0) {
      let cur: THREE.Object3D | null = objHits[0].object;
      while (cur && !cur.userData.uid) cur = cur.parent;
      if (cur?.userData.uid) {
        const uid = String(cur.userData.uid);
        setSelectedUid(uid === selectedUid ? null : uid);
        return;
      }
    }
    setSelectedUid(null);
  };

  const handlePickFromShop = (itemId: string) => {
    const def = FARM_CATALOG_MAP[itemId];
    if (!def) return;
    if (!isItemUnlocked(def, tier.level)) {
      toast(isTr ? `${def.unlockLevel} seviyesinde açılır.` : `Unlocks at ${def.unlockLevel}.`, 'info');
      return;
    }
    if (farm.coins < def.cost) {
      toast(isTr ? `${def.cost - farm.coins} jeton daha gerekiyor.` : `Need ${def.cost - farm.coins} more coins.`, 'err');
      return;
    }
    setPendingBuyId(itemId);
    setMovingUid(null);
    setSelectedUid(null);
    setShopOpen(false);
  };

  const filteredCatalog = FARM_CATALOG.filter((i) => !i.starter && i.category === shopCat);
  const isNight = farm.ambience === 'night';
  const progressPct = tier.nextRequirement > 0
    ? Math.min(100, Math.round((tier.learnedTotal / tier.nextRequirement) * 100))
    : 100;

  return (
    <div className={`farm-studio ambience-${farm.ambience} ${fullScreen ? 'fullscreen' : 'card'}`}>
      <div className="farm-stage-col">
        {/* Placement / Move Hint Bar */}
        {pendingBuyDef ? (
          <div className="farm-action-banner place">
            <span>
              {isTr
                ? `"${pendingBuyDef.nameTr}" için çiftlik arazisine dokun (${pendingBuyDef.cost} Jeton)`
                : `Tap the meadow to place "${pendingBuyDef.nameEn}"`}
            </span>
            <button type="button" onClick={() => setPendingBuyId(null)} aria-label="Cancel">
              <X size={13} />
            </button>
          </div>
        ) : movingUid ? (
          <div className="farm-action-banner move">
            <span>
              <Move size={13} /> {isTr ? 'Taşımak için arazide yeni noktaya dokun' : 'Tap new spot on meadow'}
            </span>
            <button type="button" onClick={() => setMovingUid(null)} aria-label="Cancel">
              <X size={13} />
            </button>
          </div>
        ) : null}

        {/* Real WebGL 3D Farm Stage */}
        <div
          ref={mountRef}
          className={`farm-viewport ${fullScreen ? 'full' : ''} ${pendingBuyId || movingUid ? 'placing' : ''}`}
          onPointerDown={handleStagePointerDown}
          onPointerUp={handleStagePointerUp}
        >
          {contextLost ? (
            <div style={{ display: 'grid', placeItems: 'center', height: '100%', padding: '1rem', textAlign: 'center', color: 'var(--text)' }}>
              {isTr ? '3D grafik bağlamı yenileniyor...' : 'Restoring 3D context...'}
            </div>
          ) : null}

          {/* Unified Compact Top Overlay (Rank + Progress + Coins) */}
          <div className="farm-hud-float">
            <div className="farm-rank-pill">
              <span className="farm-rank-title">
                <Sparkles size={12} /> {stats.rank}
              </span>
              <span className="farm-rank-sub">
                {tier.nextLevel
                  ? (isTr
                    ? `${tier.nextLevel} için ${tier.learnedTotal}/${tier.nextRequirement}`
                    : `${tier.nextLevel}: ${tier.learnedTotal}/${tier.nextRequirement}`)
                  : (isTr ? `C2 Ustalık · ${stats.count} öğe` : `C2 Open · ${stats.count}`)}
              </span>
            </div>
            <div className="farm-coin-pill">
              <Coins size={14} />
              <span>{farm.coins.toLocaleString('tr-TR')}</span>
              <small>{isTr ? 'Jeton' : 'Coins'}</small>
            </div>
          </div>

          {/* Ambience Selector */}
          <div className="farm-ambience-float">
            {AMBIENCE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={farm.ambience === opt.id ? 'active' : ''}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFarmAmbience(opt.id);
                  }}
                  title={isTr ? opt.labelTr : opt.labelEn}
                >
                  <Icon size={14} />
                </button>
              );
            })}
          </div>

          {/* Camera Zoom Controls */}
          <div className="farm-cam-controls">
            <button type="button" onClick={() => adjustCameraDistance(0.8)} aria-label="Zoom in"><ZoomIn size={15} /></button>
            <button type="button" onClick={() => adjustCameraDistance(1.25)} aria-label="Zoom out"><ZoomOut size={15} /></button>
            <button type="button" onClick={resetCamera} aria-label="Reset camera"><RotateCcw size={14} /></button>
          </div>

          {/* Selected Item Floating Toolbar */}
          {selectedItem && selectedDef ? (
            <div className="farm-selected-float" onClick={(e) => e.stopPropagation()}>
              <div className="farm-selected-meta">
                <b>{isTr ? selectedDef.nameTr : selectedDef.nameEn}</b>
                <span>{isTr ? selectedDef.descTr : selectedDef.descEn}</span>
              </div>
              <div className="farm-selected-btns">
                <button
                  type="button"
                  className="btn outline"
                  style={{ padding: '0.36rem 0.6rem', fontSize: '0.72rem' }}
                  onClick={() => {
                    setMovingUid(selectedItem.uid);
                    setSelectedUid(null);
                  }}
                >
                  <Move size={13} /> {isTr ? 'Taşı' : 'Move'}
                </button>
                <button
                  type="button"
                  className="btn outline"
                  style={{ padding: '0.36rem 0.5rem', fontSize: '0.72rem' }}
                  onClick={() => flipFarmItem(selectedItem.uid)}
                  title={isTr ? 'Döndür' : 'Rotate'}
                >
                  <FlipHorizontal size={13} />
                </button>
                {!selectedDef.starter ? (
                  <button
                    type="button"
                    className="btn danger-outline"
                    style={{ padding: '0.36rem 0.55rem', fontSize: '0.72rem' }}
                    onClick={() => {
                      const refund = removeFarmItem(selectedItem.uid);
                      toast(isTr ? `Kaldırıldı · +${refund} Jeton iade.` : `Removed · +${refund} coins.`, 'info');
                      setSelectedUid(null);
                    }}
                    title={isTr ? 'Kaldır (%70 İade)' : 'Remove (70% Refund)'}
                  >
                    <Trash2 size={13} />
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Responsive Shop Dock (bottom drawer on mobile, persistent side panel on desktop) */}
      <aside className={`farm-shop-dock ${shopOpen ? 'open' : ''}`}>
        <button
          type="button"
          className="farm-dock-toggle"
          onClick={() => setShopOpen((v) => !v)}
        >
          <span className="farm-dock-title">
            <ShoppingBag size={16} />
            {isTr ? 'Çiftlik Mağazası' : 'Farm Shop'}
            <small>{isTr ? `(${tier.level} Açık)` : `(${tier.level})`}</small>
          </span>
          <span className="farm-dock-chevron">
            {shopOpen ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </span>
        </button>

        <div className="farm-dock-desktop-head">
          <div className="farm-dock-title">
            <ShoppingBag size={16} />
            {isTr ? 'Çiftlik Mağazası' : 'Farm Shop'}
            <small>{tier.level}</small>
          </div>
          <div className="farm-progress-mini">
            <div className="farm-progress-row">
              <span>{stats.rank}</span>
              <b>{tier.nextLevel ? `${tier.learnedTotal}/${tier.nextRequirement} ${tier.nextLevel}` : 'C2'}</b>
            </div>
            <div className="farm-progress-track">
              <div className="farm-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        </div>

        <div className={`farm-dock-body ${shopOpen ? 'mobile-open' : ''}`}>
          <div className="type-scroll" style={{ marginBottom: '0.7rem' }}>
            {FARM_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`type-chip ${shopCat === cat.id ? 'on' : ''}`}
                onClick={() => setShopCat(cat.id)}
              >
                {isTr ? cat.labelTr : cat.labelEn}
              </button>
            ))}
          </div>

          <div className="farm-shop-grid">
            {filteredCatalog.map((item) => {
              const unlocked = isItemUnlocked(item, tier.level);
              const affordable = farm.coins >= item.cost;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`farm-shop-card ${!unlocked ? 'tier-locked' : !affordable ? 'locked' : ''}`}
                  onClick={() => handlePickFromShop(item.id)}
                >
                  <span className={`farm-shop-lvl ${unlocked ? 'open' : 'closed'}`}>
                    {!unlocked ? <Lock size={10} /> : null} {item.unlockLevel}
                  </span>
                  <div className="farm-shop-art">
                    <FarmItemSvg itemId={item.id} night={isNight} />
                  </div>
                  <div className="farm-shop-name">{isTr ? item.nameTr : item.nameEn}</div>
                  <div className="farm-shop-desc">{isTr ? item.descTr : item.descEn}</div>
                  <div className={`farm-shop-cost ${unlocked && affordable ? 'ok' : 'no'}`}>
                    <Coins size={12} /> {item.cost.toLocaleString('tr-TR')}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="farm-eco-notes">
            <span>✓ {isTr ? 'Doğru: +4 (4sa)' : 'Correct: +4 (4h)'}</span>
            <span>🎓 {isTr ? 'Öğrenildi: +15' : 'Mastered: +15'}</span>
            <span>🎯 {isTr ? 'Günlük: +30' : 'Daily: +30'}</span>
            <span>🔥 {isTr ? '7g Seri: +100' : '7d Streak: +100'}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
