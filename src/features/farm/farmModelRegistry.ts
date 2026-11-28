import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { addContactShadow } from './farm3dModels';

const MANIFEST_URL = '/datasets/models/manifest.json';

/** Optional explicit overrides for self-hosted GLB assets. */
const MODEL_PATHS: Record<string, string> = {};

type ManifestEntry = { file?: string; path?: string; url?: string };

let loading: Promise<Map<string, THREE.Group>> | null = null;
const cache = new Map<string, THREE.Group>();

function markShared(group: THREE.Object3D) {
  group.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    obj.userData.sharedGeometry = true;
    obj.geometry.userData.shared = true;
    const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const material of materials) {
      material.userData.shared = true;
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture) value.userData.shared = true;
      }
    }
  });
}

function readManifest(manifest: unknown): Map<string, string> {
  const paths = new Map<string, string>();
  if (Array.isArray(manifest)) {
    for (const entry of manifest as (ManifestEntry & { id?: string })[]) {
      const url = entry.file ?? entry.path ?? entry.url;
      if (entry.id && url) paths.set(entry.id, url);
    }
  } else if (manifest && typeof manifest === 'object') {
    const container = (manifest as { models?: Record<string, ManifestEntry | string> }).models ?? manifest;
    for (const [id, value] of Object.entries(container as Record<string, ManifestEntry | string>)) {
      const url = typeof value === 'string' ? value : value?.file ?? value?.path ?? value?.url;
      if (url) paths.set(id, url);
    }
  }
  return paths;
}

/**
 * Loads optional GLB replacements. No manifest means no requests: the procedural
 * models remain the zero-download fallback. A manifest can be added later without
 * touching the scene code.
 */
export function loadFarmGLBModels(): Promise<Map<string, THREE.Group>> {
  if (loading) return loading;
  loading = (async () => {
    const loader = new GLTFLoader();
    const paths = new Map(Object.entries(MODEL_PATHS));
    try {
      const response = await fetch(MANIFEST_URL);
      if (response.ok) {
        for (const [id, url] of readManifest(await response.json())) paths.set(id, url);
      }
    } catch {
      // Offline or no manifest — procedural fallback is already mounted.
    }
    if (paths.size === 0) return cache;

    await Promise.all(
      [...paths.entries()].map(async ([id, url]) => {
        try {
          const gltf = await loader.loadAsync(url);
          markShared(gltf.scene);
          cache.set(id, gltf.scene);
        } catch {
          // A broken GLB must never break the farm.
        }
      }),
    );
    return cache;
  })();
  return loading;
}

export function cloneFarmGLBModel(itemId: string): THREE.Group | null {
  const source = cache.get(itemId);
  if (!source) return null;
  const clone = source.clone(true) as THREE.Group;
  addContactShadow(clone, 1.2);
  return clone;
}

export function disposeFarmGLBCache() {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  for (const group of cache.values()) {
    group.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      geometries.add(obj.geometry);
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const material of mats) {
        materials.add(material);
        for (const value of Object.values(material)) {
          if (value instanceof THREE.Texture) textures.add(value);
        }
      }
    });
    group.clear();
  }
  for (const texture of textures) texture.dispose();
  for (const material of materials) material.dispose();
  for (const geometry of geometries) geometry.dispose();
  cache.clear();
  loading = null;
}
