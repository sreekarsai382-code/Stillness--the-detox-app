import { useCallback, useEffect, useMemo, useState } from 'react';
import { ASSETS } from '../data/screens';

export type SceneSurfaceId = 'home' | 'delay' | 'breathing' | 'urge' | 'intention' | 'grayscale';

export interface CalmScene {
  id: string;
  label: string;
  src: string;
  alt: string;
  custom?: boolean;
}

export const BUILT_IN_SCENES: CalmScene[] = [
  { id: 'calm-lake', label: 'Alpine Lake', src: ASSETS.calmLake, alt: 'Still misty alpine lake at dawn' },
  { id: 'bamboo-mist', label: 'Misty Bamboo', src: ASSETS.bambooMist, alt: 'Soft misty bamboo grove in morning light' },
  { id: 'rain-window', label: 'Rain Window', src: ASSETS.rainWindow, alt: 'Gentle rain droplets on frosted glass' },
  { id: 'stone-garden', label: 'Zen Garden', src: ASSETS.stoneGarden, alt: 'Quiet raked stone garden in soft sunlight' },
  { id: 'meadow-golden', label: 'Golden Meadow', src: ASSETS.meadowGolden, alt: 'Soft golden dawn meadow mist' },
  { id: 'evening-dusk', label: 'Evening Dusk', src: ASSETS.eveningDusk, alt: 'Still ocean water at dusk' },
  { id: 'dark-forest', label: 'Pine Canopy', src: ASSETS.darkForest, alt: 'Twilight misty pine canopy' },
  { id: 'splash-mist', label: 'Morning Linen', src: ASSETS.splashMist, alt: 'Calm morning room in soft daylight' },
  { id: 'botanical-desk', label: 'Botanical Desk', src: ASSETS.botanicalDesk, alt: 'Minimal desk with notebook and moss plant' },
];

export const DEFAULT_SURFACE_SCENES: Record<SceneSurfaceId, string> = {
  home: 'calm-lake',
  delay: 'calm-lake',
  breathing: 'bamboo-mist',
  urge: 'rain-window',
  intention: 'stone-garden',
  grayscale: 'botanical-desk',
};

const CUSTOM_KEY = 'stillness_custom_scenes_v1';
const OVERRIDES_KEY = 'stillness_scene_overrides_v1';
const SYNC_EVENT = 'stillness:scenes-updated';
const MAX_CUSTOM_SCENES = 8;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(SYNC_EVENT));
    return true;
  } catch {
    return false;
  }
}

function compressImageToDataUrl(file: File, maxDim = 1440, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('The selected file is not a valid image.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas is unavailable in this browser.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function useCalmBackgrounds() {
  const [customScenes, setCustomScenes] = useState<CalmScene[]>(() =>
    readJson<CalmScene[]>(CUSTOM_KEY, [])
  );
  const [overrides, setOverrides] = useState<Partial<Record<SceneSurfaceId, string>>>(() =>
    readJson<Partial<Record<SceneSurfaceId, string>>>(OVERRIDES_KEY, {})
  );

  // Sync across multiple mounted views (e.g. Home + Detox Toolkit)
  useEffect(() => {
    const sync = () => {
      setCustomScenes(readJson<CalmScene[]>(CUSTOM_KEY, []));
      setOverrides(readJson<Partial<Record<SceneSurfaceId, string>>>(OVERRIDES_KEY, {}));
    };
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const allScenes = useMemo(
    () => [...customScenes, ...BUILT_IN_SCENES],
    [customScenes]
  );

  const getSceneFor = useCallback(
    (surfaceId: SceneSurfaceId): CalmScene => {
      const assignedId = overrides[surfaceId] ?? DEFAULT_SURFACE_SCENES[surfaceId];
      return (
        allScenes.find((s) => s.id === assignedId) ??
        BUILT_IN_SCENES.find((s) => s.id === DEFAULT_SURFACE_SCENES[surfaceId]) ??
        BUILT_IN_SCENES[0]
      );
    },
    [allScenes, overrides]
  );

  const selectScene = useCallback((surfaceId: SceneSurfaceId, sceneId: string) => {
    const current = readJson<Partial<Record<SceneSurfaceId, string>>>(OVERRIDES_KEY, {});
    const next = { ...current, [surfaceId]: sceneId };
    setOverrides(next);
    writeJson(OVERRIDES_KEY, next);
  }, []);

  const applyToAll = useCallback((sceneId: string) => {
    const next: Record<SceneSurfaceId, string> = {
      home: sceneId,
      delay: sceneId,
      breathing: sceneId,
      urge: sceneId,
      intention: sceneId,
      grayscale: sceneId,
    };
    setOverrides(next);
    writeJson(OVERRIDES_KEY, next);
  }, []);

  const shuffleSurface = useCallback(
    (surfaceId: SceneSurfaceId): CalmScene => {
      const current = getSceneFor(surfaceId);
      const pool = allScenes.filter((s) => s.id !== current.id);
      const pick = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : current;
      selectScene(surfaceId, pick.id);
      return pick;
    },
    [allScenes, getSceneFor, selectScene]
  );

  const uploadCustomScene = useCallback(
    async (
      file: File,
      surfaceId?: SceneSurfaceId
    ): Promise<{ ok: true; scene: CalmScene } | { ok: false; error: string }> => {
      if (!file.type.startsWith('image/')) {
        return { ok: false, error: 'Please pick an image file (JPG, PNG, or WebP).' };
      }
      const existing = readJson<CalmScene[]>(CUSTOM_KEY, []);
      if (existing.length >= MAX_CUSTOM_SCENES) {
        return {
          ok: false,
          error: `You can keep up to ${MAX_CUSTOM_SCENES} custom photos locally. Remove one first to add another.`,
        };
      }
      try {
        const dataUrl = await compressImageToDataUrl(file);
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
        const scene: CalmScene = {
          id: `custom-${Date.now()}`,
          label: cleanName ? cleanName.slice(0, 22) : 'Custom photo',
          src: dataUrl,
          alt: cleanName ? `Custom calm background: ${cleanName}` : 'Custom calm background photo',
          custom: true,
        };
        const nextList = [scene, ...existing];
        const saved = writeJson(CUSTOM_KEY, nextList);
        if (!saved) {
          return {
            ok: false,
            error: 'Browser storage is full. Try a smaller photo or remove an older custom image.',
          };
        }
        setCustomScenes(nextList);
        if (surfaceId) {
          selectScene(surfaceId, scene.id);
        }
        return { ok: true, scene };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to process this image.',
        };
      }
    },
    [selectScene]
  );

  const removeCustomScene = useCallback((sceneId: string) => {
    const existing = readJson<CalmScene[]>(CUSTOM_KEY, []);
    const nextList = existing.filter((s) => s.id !== sceneId);
    setCustomScenes(nextList);
    writeJson(CUSTOM_KEY, nextList);

    const currentOverrides = readJson<Partial<Record<SceneSurfaceId, string>>>(OVERRIDES_KEY, {});
    let changed = false;
    const cleaned: Partial<Record<SceneSurfaceId, string>> = {};
    (Object.keys(currentOverrides) as SceneSurfaceId[]).forEach((k) => {
      if (currentOverrides[k] === sceneId) changed = true;
      else cleaned[k] = currentOverrides[k];
    });
    if (changed) {
      setOverrides(cleaned);
      writeJson(OVERRIDES_KEY, cleaned);
    }
  }, []);

  const resetSurface = useCallback((surfaceId?: SceneSurfaceId) => {
    if (!surfaceId) {
      setOverrides({});
      writeJson(OVERRIDES_KEY, {});
      return;
    }
    const current = readJson<Partial<Record<SceneSurfaceId, string>>>(OVERRIDES_KEY, {});
    const next = { ...current };
    delete next[surfaceId];
    setOverrides(next);
    writeJson(OVERRIDES_KEY, next);
  }, []);

  return {
    allScenes,
    customScenes,
    builtInScenes: BUILT_IN_SCENES,
    getSceneFor,
    selectScene,
    applyToAll,
    shuffleSurface,
    uploadCustomScene,
    removeCustomScene,
    resetSurface,
  };
}
