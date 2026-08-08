import * as THREE from 'three';

import { createRng } from './rng';

const cache = new Map<string, THREE.Texture>();

function buildTexture(
  key: string,
  size: number,
  paint: (ctx: CanvasRenderingContext2D, size: number) => void,
  repeat = 1,
): THREE.Texture | null {
  if (typeof document === 'undefined') return null;

  const cached = cache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  paint(ctx, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  // Extruded shapes have UVs in world units, so a repeat below 1 keeps the
  // pattern from visibly tiling across the surface.
  texture.repeat.set(repeat, repeat);
  texture.anisotropy = 4;
  cache.set(key, texture);
  return texture;
}

/**
 * Clean, bright envelope stock: even tone with only a whisper of grain.
 */
export function getKraftTexture(): THREE.Texture | null {
  return buildTexture(
    'card',
    512,
    (ctx, size) => {
      const rng = createRng(4711);

      ctx.fillStyle = '#f0dcc0';
      ctx.fillRect(0, 0, size, size);

      // Very fine, low-contrast grain only — no blotches
      for (let i = 0; i < 5200; i++) {
        const x = rng() * size;
        const y = rng() * size;
        ctx.fillStyle =
          rng() > 0.5 ? 'rgba(214,188,152,0.14)' : 'rgba(255,250,240,0.2)';
        ctx.fillRect(x, y, 1, 1);
      }
    },
    0.2,
  );
}

/**
 * Writing paper: near-white cream, clean and slightly luminous.
 */
export function getPaperTexture(): THREE.Texture | null {
  return buildTexture(
    'paper',
    512,
    (ctx, size) => {
      const rng = createRng(90210);

      ctx.fillStyle = '#fbf6ea';
      ctx.fillRect(0, 0, size, size);

      for (let i = 0; i < 4200; i++) {
        const x = rng() * size;
        const y = rng() * size;
        ctx.fillStyle =
          rng() > 0.5 ? 'rgba(226,216,196,0.1)' : 'rgba(255,255,255,0.24)';
        ctx.fillRect(x, y, 1, 1);
      }
    },
    0.22,
  );
}

/**
 * Slightly deeper tone for the envelope interior.
 */
export function getLiningTexture(): THREE.Texture | null {
  return buildTexture(
    'lining',
    256,
    (ctx, size) => {
      const rng = createRng(1337);

      ctx.fillStyle = '#c9a87e';
      ctx.fillRect(0, 0, size, size);

      for (let i = 0; i < 1600; i++) {
        const x = rng() * size;
        const y = rng() * size;
        ctx.fillStyle =
          rng() > 0.5 ? 'rgba(150,118,84,0.16)' : 'rgba(235,214,184,0.18)';
        ctx.fillRect(x, y, 1, 1);
      }
    },
    0.3,
  );
}

/**
 * Surface detail for the stars: soft cellular mottling plus sparkle specks, so
 * the facets no longer read as flat plastic.
 */
export function getStarSurfaceTexture(): THREE.Texture | null {
  return buildTexture(
    'star-surface',
    512,
    (ctx, size) => {
      const rng = createRng(24680);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, size, size);

      // Soft darker cells give the surface some structure
      for (let i = 0; i < 90; i++) {
        const x = rng() * size;
        const y = rng() * size;
        const r = 18 + rng() * 70;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(150,120,60,0.22)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }

      // Bright specks that catch the light like mineral flecks
      for (let i = 0; i < 1500; i++) {
        const x = rng() * size;
        const y = rng() * size;
        const bright = rng() > 0.6;
        ctx.fillStyle = bright
          ? 'rgba(255,255,255,0.85)'
          : 'rgba(120,96,48,0.25)';
        const s = bright && rng() > 0.85 ? 2 : 1;
        ctx.fillRect(x, y, s, s);
      }
    },
    0.5,
  );
}
