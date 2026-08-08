import * as THREE from 'three';

/** Extensions tried, in order, when resolving a photo. */
const EXTENSIONS = [
  'jpg',
  'jpeg',
  'png',
  'webp',
  'avif',
  'JPG',
  'JPEG',
  'PNG',
] as const;
const KNOWN_EXT = /\.(jpe?g|png|webp|avif)$/i;

/** Long edge the textures are downscaled to before hitting the GPU. */
const MAX_EDGE = 1280;

/** Shared cache: entering a star twice never reloads anything. */
const cache = new Map<string, Promise<THREE.Texture>>();

export function photoCandidates(src: string): string[] {
  if (KNOWN_EXT.test(src)) {
    const base = src.replace(KNOWN_EXT, '');
    return [
      src,
      ...EXTENSIONS.map((ext) => `${base}.${ext}`).filter((url) => url !== src),
    ];
  }
  return EXTENSIONS.map((ext) => `${src}.${ext}`);
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed: ${url}`));
    img.src = url;
  });
}

/**
 * Shrinks oversized photos before they become textures. The originals can be
 * several megapixels, which is what made entering a star feel slow.
 */
function toTexture(img: HTMLImageElement): THREE.Texture {
  const longest = Math.max(img.naturalWidth, img.naturalHeight);

  if (longest <= MAX_EDGE || typeof document === 'undefined') {
    const texture = new THREE.Texture(img);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return texture;
  }

  const scale = MAX_EDGE / longest;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);

  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  // Keep the source dimensions so callers can work out the aspect ratio
  texture.userData.width = img.naturalWidth;
  texture.userData.height = img.naturalHeight;
  return texture;
}

function createPlaceholderTexture(base: string): THREE.Texture {
  const canvas = document.createElement('canvas');

  canvas.width = 1200;
  canvas.height = 800;

  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('Could not create placeholder image context.');
  }

  const gradient = context.createLinearGradient(
    0,
    0,
    canvas.width,
    canvas.height,
  );

  gradient.addColorStop(0, '#17152e');
  gradient.addColorStop(0.5, '#292151');
  gradient.addColorStop(1, '#131d3b');

  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  // Decorative stars.
  context.fillStyle = 'rgba(255, 255, 255, 0.35)';

  const stars = [
    [120, 120, 4],
    [1030, 140, 3],
    [940, 630, 5],
    [180, 650, 3],
    [330, 180, 2],
    [820, 260, 2],
  ] as const;

  for (const [x, y, radius] of stars) {
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  context.textAlign = 'center';
  context.textBaseline = 'middle';

  context.fillStyle = '#f1d17c';
  context.font = '700 34px Arial, sans-serif';
  context.fillText('MEMORY PLACEHOLDER', canvas.width / 2, 300);

  context.fillStyle = '#ffffff';
  context.font = '700 66px Arial, sans-serif';
  context.fillText('ADD YOUR PHOTO', canvas.width / 2, 390);

  const fileName = base.split('/').pop() ?? base;

  context.fillStyle = 'rgba(255, 255, 255, 0.62)';
  context.font = '28px Arial, sans-serif';
  context.fillText(fileName, canvas.width / 2, 475);

  context.fillStyle = 'rgba(255, 255, 255, 0.45)';
  context.font = '24px Arial, sans-serif';
  context.fillText(
    'Replace this image in public/photos/',
    canvas.width / 2,
    540,
  );

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  texture.userData.width = canvas.width;
  texture.userData.height = canvas.height;

  return texture;
}

async function resolve(base: string): Promise<THREE.Texture> {
  const candidates = photoCandidates(base);

  for (const url of candidates) {
    try {
      const img = await loadImage(url);

      const texture = toTexture(img);

      texture.userData.width ??= img.naturalWidth;
      texture.userData.height ??= img.naturalHeight;

      return texture;
    } catch {
      // Try the next supported extension.
    }
  }

  return createPlaceholderTexture(base);
}

/**
 * Returns the texture for a photo, loading it at most once per session.
 * Callers must not dispose it — the cache owns it.
 */
export function getPhotoTexture(base: string): Promise<THREE.Texture> {
  const hit = cache.get(base);
  if (hit) return hit;

  const promise = resolve(base).catch((error) => {
    // Allow a later retry rather than caching the failure forever
    cache.delete(base);
    throw error;
  });

  cache.set(base, promise);
  return promise;
}

/** Aspect ratio of an already loaded texture. */
export function textureAspect(texture: THREE.Texture): number {
  const w = (texture.userData.width as number | undefined) ?? 1;
  const h = (texture.userData.height as number | undefined) ?? 1;
  return h > 0 ? w / h : 1;
}

/**
 * Warms the cache in the background, a couple of images at a time so the main
 * thread stays responsive.
 */
export async function preloadPhotos(
  bases: string[],
  onProgress?: (done: number, total: number) => void,
): Promise<void> {
  const total = bases.length;
  let done = 0;
  const CONCURRENCY = 3;
  const queue = [...bases];

  const worker = async () => {
    for (;;) {
      const next = queue.shift();
      if (!next) return;

      await getPhotoTexture(next);

      done += 1;
      onProgress?.(done, total);
    }
  };

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
}
