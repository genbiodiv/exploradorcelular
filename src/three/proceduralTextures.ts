import * as THREE from 'three';

export interface BioTextureLibrary {
  membraneBump: THREE.CanvasTexture;
  membraneAlbedo: THREE.CanvasTexture;
  membraneRoughness: THREE.CanvasTexture;
  organelleOrganicBump: THREE.CanvasTexture;
  floorCytoplasmAlbedo: THREE.CanvasTexture;
  contactShadowTexture: THREE.CanvasTexture;
  particleSprite: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates 100% procedural organic cellular textures using HTML5 2D Canvas.
 * Color textures use SRGBColorSpace; data/bump/roughness textures remain linear.
 * All membrane maps are seamlessly 3x3 tiled for artifact-free wrapping around the plasma dome.
 */
export function createBioTextureLibrary(maxAnisotropy: number): BioTextureLibrary {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  let seed = 4217;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Pre-generate seamless cellular Voronoi/spectrin nodes & lipid headgroups so
  // albedo, bump, and roughness maps align cleanly as a cohesive PBR bilayer surface.
  const MEM_SIZE = 512;

  const spectrinNodes: Array<{ x: number; y: number }> = [];
  const gridN = 6;
  const cellStep = MEM_SIZE / gridN;
  for (let gx = 0; gx < gridN; gx++) {
    for (let gy = 0; gy < gridN; gy++) {
      spectrinNodes.push({
        x: (gx + 0.18 + rand() * 0.64) * cellStep,
        y: (gy + 0.18 + rand() * 0.64) * cellStep,
      });
    }
  }

  const headgroups: Array<{ x: number; y: number; r: number; tone: number }> = [];
  for (let i = 0; i < 420; i++) {
    headgroups.push({
      x: rand() * MEM_SIZE,
      y: rand() * MEM_SIZE,
      r: 7 + rand() * 13,
      tone: rand(),
    });
  }

  const pores: Array<{ x: number; y: number; r: number }> = [];
  for (let i = 0; i < 26; i++) {
    pores.push({
      x: rand() * MEM_SIZE,
      y: rand() * MEM_SIZE,
      r: 13 + rand() * 14,
    });
  }

  const drawWrapped = (
    drawFn: (ox: number, oy: number) => void,
    x: number,
    y: number,
    margin: number
  ) => {
    const oxs = [0];
    const oys = [0];
    if (x < margin) oxs.push(MEM_SIZE);
    if (x > MEM_SIZE - margin) oxs.push(-MEM_SIZE);
    if (y < margin) oys.push(MEM_SIZE);
    if (y > MEM_SIZE - margin) oys.push(-MEM_SIZE);
    for (let i = 0; i < oxs.length; i++) {
      for (let j = 0; j < oys.length; j++) {
        drawFn(oxs[i], oys[j]);
      }
    }
  };

  // Helper to stroke the seamless cortical spectrin/actin polygonal sub-membrane web
  const drawSpectrinWeb = (
    ctx: CanvasRenderingContext2D,
    strokeStyle: string,
    lineWidth: number
  ) => {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    const maxEdgeDist = cellStep * 1.48;
    for (let i = 0; i < spectrinNodes.length; i++) {
      const a = spectrinNodes[i];
      for (let j = i + 1; j < spectrinNodes.length; j++) {
        const b = spectrinNodes[j];
        // Shortest toroidal delta across 512x512 tile
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        if (dx > MEM_SIZE * 0.5) dx -= MEM_SIZE;
        if (dx < -MEM_SIZE * 0.5) dx += MEM_SIZE;
        if (dy > MEM_SIZE * 0.5) dy -= MEM_SIZE;
        if (dy < -MEM_SIZE * 0.5) dy += MEM_SIZE;
        const dist = Math.hypot(dx, dy);
        if (dist < maxEdgeDist) {
          const x2 = a.x + dx;
          const y2 = a.y + dy;
          const mx = (a.x + x2) * 0.5 + (dy / Math.max(1, dist)) * 6;
          const my = (a.y + y2) * 0.5 - (dx / Math.max(1, dist)) * 6;
          for (const ox of [-MEM_SIZE, 0, MEM_SIZE]) {
            for (const oy of [-MEM_SIZE, 0, MEM_SIZE]) {
              if (
                a.x + ox < -80 ||
                a.x + ox > MEM_SIZE + 80 ||
                a.y + oy < -80 ||
                a.y + oy > MEM_SIZE + 80
              ) {
                continue;
              }
              ctx.beginPath();
              ctx.moveTo(a.x + ox, a.y + oy);
              ctx.quadraticCurveTo(mx + ox, my + oy, x2 + ox, y2 + oy);
              ctx.stroke();
            }
          }
        }
      }
    }
  };

  // 1. High-detail Phospholipid Bilayer Bump Map (512x512, linear)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = MEM_SIZE;
  bumpCanvas.height = MEM_SIZE;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#5c5c5c';
  bCtx.fillRect(0, 0, MEM_SIZE, MEM_SIZE);

  // Subtle lipid microdomain swells
  for (let i = 0; i < 36; i++) {
    const x = rand() * MEM_SIZE;
    const y = rand() * MEM_SIZE;
    const r = 34 + rand() * 52;
    drawWrapped(
      (ox, oy) => {
        const g = bCtx.createRadialGradient(x + ox, y + oy, 4, x + ox, y + oy, r);
        g.addColorStop(0, 'rgba(175,175,175,0.28)');
        g.addColorStop(1, 'rgba(92,92,92,0)');
        bCtx.fillStyle = g;
        bCtx.beginPath();
        bCtx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        bCtx.fill();
      },
      x,
      y,
      r
    );
  }

  // Packed phospholipid headgroup hemispheres with crisp crevice rings
  for (const h of headgroups) {
    drawWrapped(
      (ox, oy) => {
        const cx = h.x + ox;
        const cy = h.y + oy;
        const grad = bCtx.createRadialGradient(
          cx - h.r * 0.22,
          cy - h.r * 0.22,
          1,
          cx,
          cy,
          h.r
        );
        grad.addColorStop(0, 'rgba(250,250,250,0.82)');
        grad.addColorStop(0.58, 'rgba(182,182,182,0.52)');
        grad.addColorStop(0.86, 'rgba(54,54,54,0.68)');
        grad.addColorStop(1, 'rgba(54,54,54,0)');
        bCtx.fillStyle = grad;
        bCtx.beginPath();
        bCtx.arc(cx, cy, h.r, 0, Math.PI * 2);
        bCtx.fill();
      },
      h.x,
      h.y,
      h.r + 2
    );
  }

  // Raised cortical spectrin/actin ridge lattice
  drawSpectrinWeb(bCtx, 'rgba(242,242,242,0.52)', 4.5);
  drawSpectrinWeb(bCtx, 'rgba(38,38,38,0.42)', 1.5);

  // Transmembrane channel dimples (raised protein rim + recessed central pore)
  for (const p of pores) {
    drawWrapped(
      (ox, oy) => {
        const cx = p.x + ox;
        const cy = p.y + oy;
        const ring = bCtx.createRadialGradient(cx, cy, p.r * 0.22, cx, cy, p.r);
        ring.addColorStop(0, 'rgba(18,18,18,0.92)');
        ring.addColorStop(0.45, 'rgba(245,245,245,0.85)');
        ring.addColorStop(0.75, 'rgba(128,128,128,0.45)');
        ring.addColorStop(1, 'rgba(92,92,92,0)');
        bCtx.fillStyle = ring;
        bCtx.beginPath();
        bCtx.arc(cx, cy, p.r, 0, Math.PI * 2);
        bCtx.fill();
      },
      p.x,
      p.y,
      p.r + 2
    );
  }

  const membraneBump = new THREE.CanvasTexture(bumpCanvas);
  membraneBump.wrapS = THREE.RepeatWrapping;
  membraneBump.wrapT = THREE.RepeatWrapping;
  membraneBump.repeat.set(18, 10);
  membraneBump.anisotropy = aniso;

  // 2. High-detail Phospholipid Bilayer Albedo Map (512x512, SRGB)
  const memAlbedoCanvas = document.createElement('canvas');
  memAlbedoCanvas.width = MEM_SIZE;
  memAlbedoCanvas.height = MEM_SIZE;
  const mCtx = memAlbedoCanvas.getContext('2d')!;
  mCtx.fillStyle = '#0d3b54';
  mCtx.fillRect(0, 0, MEM_SIZE, MEM_SIZE);

  // Warm-amber & bioluminescent-teal cholesterol microdomains
  for (let i = 0; i < 28; i++) {
    const x = rand() * MEM_SIZE;
    const y = rand() * MEM_SIZE;
    const r = 36 + rand() * 58;
    const isRaftTint = i % 4 === 0;
    drawWrapped(
      (ox, oy) => {
        const g = mCtx.createRadialGradient(x + ox, y + oy, 3, x + ox, y + oy, r);
        if (isRaftTint) {
          g.addColorStop(0, 'rgba(232, 178, 72, 0.24)');
          g.addColorStop(0.6, 'rgba(92, 184, 176, 0.14)');
          g.addColorStop(1, 'rgba(13, 59, 84, 0)');
        } else {
          g.addColorStop(0, 'rgba(72, 206, 232, 0.26)');
          g.addColorStop(0.65, 'rgba(26, 118, 156, 0.14)');
          g.addColorStop(1, 'rgba(13, 59, 84, 0)');
        }
        mCtx.fillStyle = g;
        mCtx.beginPath();
        mCtx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        mCtx.fill();
      },
      x,
      y,
      r
    );
  }

  // Tightly packed phospholipid headgroup spheres
  for (const h of headgroups) {
    drawWrapped(
      (ox, oy) => {
        const cx = h.x + ox;
        const cy = h.y + oy;
        const grad = mCtx.createRadialGradient(
          cx - h.r * 0.25,
          cy - h.r * 0.25,
          1,
          cx,
          cy,
          h.r
        );
        if (h.tone > 0.82) {
          grad.addColorStop(0, 'rgba(186, 245, 255, 0.68)');
          grad.addColorStop(0.55, 'rgba(78, 198, 224, 0.44)');
          grad.addColorStop(0.88, 'rgba(10, 42, 64, 0.62)');
          grad.addColorStop(1, 'rgba(10, 42, 64, 0)');
        } else if (h.tone < 0.18) {
          grad.addColorStop(0, 'rgba(150, 238, 214, 0.56)');
          grad.addColorStop(0.58, 'rgba(42, 152, 168, 0.36)');
          grad.addColorStop(0.88, 'rgba(8, 36, 54, 0.58)');
          grad.addColorStop(1, 'rgba(8, 36, 54, 0)');
        } else {
          grad.addColorStop(0, 'rgba(128, 224, 246, 0.52)');
          grad.addColorStop(0.58, 'rgba(34, 134, 170, 0.36)');
          grad.addColorStop(0.88, 'rgba(9, 38, 58, 0.6)');
          grad.addColorStop(1, 'rgba(9, 38, 58, 0)');
        }
        mCtx.fillStyle = grad;
        mCtx.beginPath();
        mCtx.arc(cx, cy, h.r, 0, Math.PI * 2);
        mCtx.fill();
      },
      h.x,
      h.y,
      h.r + 2
    );
  }

  // Cortical spectrin/actin polygonal sub-membrane web veins
  drawSpectrinWeb(mCtx, 'rgba(148, 238, 248, 0.38)', 4.2);
  drawSpectrinWeb(mCtx, 'rgba(215, 252, 255, 0.52)', 1.5);

  // Subtle spectrin junction protein nodes
  for (const node of spectrinNodes) {
    drawWrapped(
      (ox, oy) => {
        const cx = node.x + ox;
        const cy = node.y + oy;
        const g = mCtx.createRadialGradient(cx, cy, 1, cx, cy, 8);
        g.addColorStop(0, 'rgba(232, 252, 255, 0.72)');
        g.addColorStop(0.55, 'rgba(92, 214, 200, 0.35)');
        g.addColorStop(1, 'rgba(13, 59, 84, 0)');
        mCtx.fillStyle = g;
        mCtx.beginPath();
        mCtx.arc(cx, cy, 8, 0, Math.PI * 2);
        mCtx.fill();
      },
      node.x,
      node.y,
      10
    );
  }

  // Transmembrane pore rings
  for (const p of pores) {
    drawWrapped(
      (ox, oy) => {
        const cx = p.x + ox;
        const cy = p.y + oy;
        const ring = mCtx.createRadialGradient(cx, cy, p.r * 0.18, cx, cy, p.r);
        ring.addColorStop(0, 'rgba(5, 20, 34, 0.85)');
        ring.addColorStop(0.46, 'rgba(125, 236, 224, 0.62)');
        ring.addColorStop(0.75, 'rgba(42, 146, 178, 0.32)');
        ring.addColorStop(1, 'rgba(13, 59, 84, 0)');
        mCtx.fillStyle = ring;
        mCtx.beginPath();
        mCtx.arc(cx, cy, p.r, 0, Math.PI * 2);
        mCtx.fill();
      },
      p.x,
      p.y,
      p.r + 2
    );
  }

  // Fine organic micro-grain so the bilayer reads tactile at close range
  for (let i = 0; i < 950; i++) {
    const gx = rand() * MEM_SIZE;
    const gy = rand() * MEM_SIZE;
    mCtx.fillStyle = rand() > 0.48 ? 'rgba(200, 248, 255, 0.14)' : 'rgba(6, 24, 38, 0.18)';
    mCtx.fillRect(gx, gy, 2, 2);
  }

  const membraneAlbedo = new THREE.CanvasTexture(memAlbedoCanvas);
  membraneAlbedo.colorSpace = THREE.SRGBColorSpace;
  membraneAlbedo.wrapS = THREE.RepeatWrapping;
  membraneAlbedo.wrapT = THREE.RepeatWrapping;
  membraneAlbedo.repeat.set(18, 10);
  membraneAlbedo.anisotropy = aniso;

  // 3. Phospholipid Bilayer Roughness Map (512x512, linear)
  // Glossy lipid domes (~0.32) vs matte crevices & spectrin fibers (~0.78)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = MEM_SIZE;
  roughCanvas.height = MEM_SIZE;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#c4c4c4';
  rCtx.fillRect(0, 0, MEM_SIZE, MEM_SIZE);

  for (const h of headgroups) {
    drawWrapped(
      (ox, oy) => {
        const cx = h.x + ox;
        const cy = h.y + oy;
        const grad = rCtx.createRadialGradient(cx, cy, 1, cx, cy, h.r);
        grad.addColorStop(0, 'rgba(64,64,64,0.85)');
        grad.addColorStop(0.7, 'rgba(128,128,128,0.45)');
        grad.addColorStop(1, 'rgba(210,210,210,0)');
        rCtx.fillStyle = grad;
        rCtx.beginPath();
        rCtx.arc(cx, cy, h.r, 0, Math.PI * 2);
        rCtx.fill();
      },
      h.x,
      h.y,
      h.r + 2
    );
  }
  drawSpectrinWeb(rCtx, 'rgba(230,230,230,0.65)', 3.6);

  const membraneRoughness = new THREE.CanvasTexture(roughCanvas);
  membraneRoughness.wrapS = THREE.RepeatWrapping;
  membraneRoughness.wrapT = THREE.RepeatWrapping;
  membraneRoughness.repeat.set(18, 10);
  membraneRoughness.anisotropy = aniso;

  // 4. Organelle striated micro-relief bump map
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
  organelleOrganicBump.anisotropy = aniso;

  // 5. Cytoplasmic lower membrane floor albedo (richer actin mesh veins + subtle lipid tiles, SRGB)
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = 512;
  floorCanvas.height = 512;
  const fCtx = floorCanvas.getContext('2d')!;
  fCtx.fillStyle = '#0c2331';
  fCtx.fillRect(0, 0, 512, 512);

  // Subtle lower-membrane phospholipid ripples
  for (let i = 0; i < 160; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 6 + rand() * 14;
    const g = fCtx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, 'rgba(92, 214, 200, 0.14)');
    g.addColorStop(0.7, 'rgba(32, 110, 140, 0.08)');
    g.addColorStop(1, 'rgba(12, 35, 49, 0)');
    fCtx.fillStyle = g;
    fCtx.beginPath();
    fCtx.arc(x, y, r, 0, Math.PI * 2);
    fCtx.fill();
  }

  // Organic actin fiber lattice
  fCtx.strokeStyle = 'rgba(84, 186, 206, 0.24)';
  fCtx.lineWidth = 2.2;
  for (let i = 0; i < 58; i++) {
    const x1 = rand() * 512;
    const y1 = rand() * 512;
    const angle = rand() * Math.PI * 2;
    const len = 85 + rand() * 155;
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
  const floorCytoplasmAlbedo = new THREE.CanvasTexture(floorCanvas);
  floorCytoplasmAlbedo.colorSpace = THREE.SRGBColorSpace;
  floorCytoplasmAlbedo.wrapS = THREE.RepeatWrapping;
  floorCytoplasmAlbedo.wrapT = THREE.RepeatWrapping;
  floorCytoplasmAlbedo.repeat.set(12, 12);
  floorCytoplasmAlbedo.anisotropy = aniso;

  // 6. Soft radial contact shadow texture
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

  // 7. Crisp circular soft-glow cytosolic mote sprite (64x64, SRGB)
  const spriteCanvas = document.createElement('canvas');
  spriteCanvas.width = 64;
  spriteCanvas.height = 64;
  const pCtx = spriteCanvas.getContext('2d')!;
  pCtx.clearRect(0, 0, 64, 64);
  const pGrad = pCtx.createRadialGradient(32, 32, 2, 32, 32, 26);
  pGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  pGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.9)');
  pGrad.addColorStop(0.76, 'rgba(255, 255, 255, 0.22)');
  pGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  pCtx.fillStyle = pGrad;
  pCtx.beginPath();
  pCtx.arc(32, 32, 26, 0, Math.PI * 2);
  pCtx.fill();
  const particleSprite = new THREE.CanvasTexture(spriteCanvas);
  particleSprite.colorSpace = THREE.SRGBColorSpace;

  return {
    membraneBump,
    membraneAlbedo,
    membraneRoughness,
    organelleOrganicBump,
    floorCytoplasmAlbedo,
    contactShadowTexture,
    particleSprite,
    dispose: () => {
      membraneBump.dispose();
      membraneAlbedo.dispose();
      membraneRoughness.dispose();
      organelleOrganicBump.dispose();
      floorCytoplasmAlbedo.dispose();
      contactShadowTexture.dispose();
      particleSprite.dispose();
    },
  };
}
