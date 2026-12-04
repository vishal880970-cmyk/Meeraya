import * as THREE from 'three';
import type { FabricFinish } from '../data/catalog';

const albedoCache = new Map<string, THREE.CanvasTexture>();
let weaveBumpCache: THREE.CanvasTexture | null = null;
let contactShadowCache: THREE.CanvasTexture | null = null;

function configureTexture(
  tex: THREE.CanvasTexture,
  isColor: boolean,
  maxAnisotropy: number,
  repeatX = 3,
  repeatY = 3,
): THREE.CanvasTexture {
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.needsUpdate = true;
  return tex;
}

export function getFabricAlbedoTexture(
  fabric: FabricFinish,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const key = `${fabric.id}:${fabric.primaryColor}:${fabric.zariColor}`;
  const existing = albedoCache.get(key);
  if (existing) return existing;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Base textile ground
  ctx.fillStyle = fabric.primaryColor;
  ctx.fillRect(0, 0, size, size);

  // Subtle handloom slub warp/weft grain
  ctx.globalAlpha = 0.09;
  for (let i = 0; i < size; i += 4) {
    ctx.fillStyle = i % 8 === 0 ? fabric.secondaryColor : fabric.sheenColor;
    ctx.fillRect(0, i, size, 1.5);
    ctx.fillRect(i, 0, 1.5, size);
  }

  ctx.globalAlpha = 1;
  ctx.strokeStyle = fabric.zariColor;
  ctx.fillStyle = fabric.zariColor;

  if (fabric.patternType === 'banarasi' || fabric.patternType === 'zardozi') {
    // Rich brocade lotus lattice
    const step = 64;
    for (let y = step / 2; y < size; y += step) {
      for (let x = step / 2; x < size; x += step) {
        const offsetX = (Math.floor(y / step) % 2) * (step / 2);
        const cx = (x + offsetX) % size;
        ctx.save();
        ctx.translate(cx, y);
        ctx.globalAlpha = 0.72;
        for (let p = 0; p < 6; p++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath();
          ctx.ellipse(0, 9, 3.2, 7.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    // Woven zari border band along lower edge
    ctx.globalAlpha = 0.85;
    ctx.fillRect(0, size - 68, size, 6);
    ctx.fillRect(0, size - 22, size, 6);
    for (let x = 16; x < size; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, size - 56);
      ctx.lineTo(x + 12, size - 42);
      ctx.lineTo(x, size - 28);
      ctx.lineTo(x - 12, size - 42);
      ctx.closePath();
      ctx.fill();
    }
  } else if (fabric.patternType === 'gota') {
    // Diagonal gota-patti diamond lattice + festive hem
    ctx.lineWidth = 2.5;
    ctx.globalAlpha = 0.65;
    const gap = 64;
    for (let i = -size; i < size * 2; i += gap) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(i, size);
      ctx.lineTo(i + size, 0);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.9;
    ctx.fillRect(0, size - 54, size, 10);
    ctx.fillRect(0, size - 34, size, 4);
  } else if (fabric.patternType === 'blockprint') {
    // Bagru Dabu diamond & floral block stamps
    const step = 48;
    for (let y = 24; y < size; y += step) {
      for (let x = 24; x < size; x += step) {
        ctx.save();
        ctx.translate(x, y);
        ctx.globalAlpha = 0.78;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.lineTo(11, 0);
        ctx.lineTo(0, 11);
        ctx.lineTo(-11, 0);
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  } else {
    // Chanderi ivory scattered zari butis + refined woven border
    const step = 80;
    for (let y = 40; y < size - 60; y += step) {
      for (let x = 40; x < size; x += step) {
        const shift = (Math.floor(y / step) % 2) * 40;
        ctx.save();
        ctx.translate((x + shift) % size, y);
        ctx.globalAlpha = 0.68;
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.quadraticCurveTo(7, 0, 0, 9);
        ctx.quadraticCurveTo(-7, 0, 0, -9);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 0.85;
    ctx.fillRect(0, size - 48, size, 7);
    ctx.fillRect(0, size - 32, size, 2.5);
  }

  const texture = configureTexture(
    new THREE.CanvasTexture(canvas),
    true,
    maxAnisotropy,
    2,
    2,
  );
  albedoCache.set(key, texture);
  return texture;
}

export function getWeaveBumpTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  if (weaveBumpCache) return weaveBumpCache;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const checker = ((x + y) / 4) % 2 === 0;
      ctx.fillStyle = checker ? '#a8a8a8' : '#5c5c5c';
      ctx.fillRect(x, y, 3, 3);
    }
  }

  weaveBumpCache = configureTexture(
    new THREE.CanvasTexture(canvas),
    false,
    maxAnisotropy,
    6,
    6,
  );
  return weaveBumpCache;
}

export function getContactShadowTexture(): THREE.CanvasTexture {
  if (contactShadowCache) return contactShadowCache;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    12,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, 'rgba(12, 10, 8, 0.58)');
  grad.addColorStop(0.55, 'rgba(12, 10, 8, 0.22)');
  grad.addColorStop(1, 'rgba(12, 10, 8, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  contactShadowCache = tex;
  return tex;
}
