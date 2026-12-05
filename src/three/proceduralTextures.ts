import * as THREE from 'three';

export interface BioTextureLibrary {
  membraneBump: THREE.CanvasTexture;
  membraneAlbedo: THREE.CanvasTexture;
  organelleOrganicBump: THREE.CanvasTexture;
  floorCytoplasmAlbedo: THREE.CanvasTexture;
  contactShadowTexture: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates 100% procedural organic cellular textures using HTML5 2D Canvas.
 * Color textures use SRGBColorSpace; data/bump textures remain linear.
 */
export function createBioTextureLibrary(maxAnisotropy: number): BioTextureLibrary {
  // 1. Phospholipid bilayer organic Voronoi-like cellular bump texture
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, 256, 256);

  // Deterministic pseudo-random organic lipid clusters
  let seed = 4217;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 140; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 8 + rand() * 20;
    for (const ox of [-256, 0, 256]) {
      for (const oy of [-256, 0, 256]) {
        const grad = bCtx.createRadialGradient(x + ox, y + oy, 1, x + ox, y + oy, r);
        grad.addColorStop(0, 'rgba(235,235,235,0.45)');
        grad.addColorStop(0.6, 'rgba(130,130,130,0.2)');
        grad.addColorStop(1, 'rgba(60,60,60,0)');
        bCtx.fillStyle = grad;
        bCtx.beginPath();
        bCtx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        bCtx.fill();
      }
    }
  }
  const membraneBump = new THREE.CanvasTexture(bumpCanvas);
  membraneBump.wrapS = THREE.RepeatWrapping;
  membraneBump.wrapT = THREE.RepeatWrapping;
  membraneBump.repeat.set(6, 4);
  membraneBump.anisotropy = Math.min(8, maxAnisotropy);

  // 2. Translucent membrane subtle phospholipid headgroup pattern (SRGB)
  const memAlbedoCanvas = document.createElement('canvas');
  memAlbedoCanvas.width = 256;
  memAlbedoCanvas.height = 256;
  const mCtx = memAlbedoCanvas.getContext('2d')!;
  mCtx.fillStyle = '#185472';
  mCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 95; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 10 + rand() * 18;
    const grad = mCtx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, 'rgba(110, 214, 238, 0.32)');
    grad.addColorStop(0.7, 'rgba(34, 118, 152, 0.14)');
    grad.addColorStop(1, 'rgba(16, 62, 86, 0)');
    mCtx.fillStyle = grad;
    mCtx.beginPath();
    mCtx.arc(x, y, r, 0, Math.PI * 2);
    mCtx.fill();
  }
  const membraneAlbedo = new THREE.CanvasTexture(memAlbedoCanvas);
  membraneAlbedo.colorSpace = THREE.SRGBColorSpace;
  membraneAlbedo.wrapS = THREE.RepeatWrapping;
  membraneAlbedo.wrapT = THREE.RepeatWrapping;
  membraneAlbedo.repeat.set(8, 5);
  membraneAlbedo.anisotropy = Math.min(8, maxAnisotropy);

  // 3. Organelle striated micro-relief bump map
  const orgCanvas = document.createElement('canvas');
  orgCanvas.width = 256;
  orgCanvas.height = 256;
  const oCtx = orgCanvas.getContext('2d')!;
  oCtx.fillStyle = '#808080';
  oCtx.fillRect(0, 0, 256, 256);
  oCtx.strokeStyle = 'rgba(210, 210, 210, 0.32)';
  oCtx.lineWidth = 3;
  for (let y = 0; y < 256; y += 14) {
    oCtx.beginPath();
    for (let x = 0; x <= 256; x += 16) {
      const wave = Math.sin((x / 256) * Math.PI * 4 + y * 0.12) * 5;
      if (x === 0) oCtx.moveTo(x, y + wave);
      else oCtx.lineTo(x, y + wave);
    }
    oCtx.stroke();
  }
  const organelleOrganicBump = new THREE.CanvasTexture(orgCanvas);
  organelleOrganicBump.wrapS = THREE.RepeatWrapping;
  organelleOrganicBump.wrapT = THREE.RepeatWrapping;
  organelleOrganicBump.repeat.set(3, 3);
  organelleOrganicBump.anisotropy = Math.min(8, maxAnisotropy);

  // 4. Cytoplasmic lower membrane floor albedo (organic actin mesh veins, SRGB)
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = 512;
  floorCanvas.height = 512;
  const fCtx = floorCanvas.getContext('2d')!;
  fCtx.fillStyle = '#0c2331';
  fCtx.fillRect(0, 0, 512, 512);

  // Organic actin fiber lattice
  fCtx.strokeStyle = 'rgba(72, 168, 188, 0.18)';
  fCtx.lineWidth = 2;
  for (let i = 0; i < 42; i++) {
    const x1 = rand() * 512;
    const y1 = rand() * 512;
    const angle = rand() * Math.PI * 2;
    const len = 80 + rand() * 140;
    fCtx.beginPath();
    fCtx.moveTo(x1, y1);
    fCtx.quadraticCurveTo(
      x1 + Math.cos(angle + 0.4) * len * 0.5,
      y1 + Math.sin(angle + 0.4) * len * 0.5,
      x1 + Math.cos(angle) * len,
      y1 + Math.sin(angle) * len
    );
    fCtx.stroke();
  }
  for (let i = 0; i < 120; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 3 + rand() * 10;
    fCtx.fillStyle = 'rgba(92, 214, 200, 0.08)';
    fCtx.beginPath();
    fCtx.arc(x, y, r, 0, Math.PI * 2);
    fCtx.fill();
  }
  const floorCytoplasmAlbedo = new THREE.CanvasTexture(floorCanvas);
  floorCytoplasmAlbedo.colorSpace = THREE.SRGBColorSpace;
  floorCytoplasmAlbedo.wrapS = THREE.RepeatWrapping;
  floorCytoplasmAlbedo.wrapT = THREE.RepeatWrapping;
  floorCytoplasmAlbedo.repeat.set(6, 6);
  floorCytoplasmAlbedo.anisotropy = Math.min(8, maxAnisotropy);

  // 5. Soft radial contact shadow texture
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  sGrad.addColorStop(0, 'rgba(2, 8, 14, 0.72)');
  sGrad.addColorStop(0.55, 'rgba(2, 8, 14, 0.34)');
  sGrad.addColorStop(1, 'rgba(2, 8, 14, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 128, 128);
  const contactShadowTexture = new THREE.CanvasTexture(shadowCanvas);

  return {
    membraneBump,
    membraneAlbedo,
    organelleOrganicBump,
    floorCytoplasmAlbedo,
    contactShadowTexture,
    dispose: () => {
      membraneBump.dispose();
      membraneAlbedo.dispose();
      organelleOrganicBump.dispose();
      floorCytoplasmAlbedo.dispose();
      contactShadowTexture.dispose();
    },
  };
}
