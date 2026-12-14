import * as THREE from 'three';
import type { MissionBiome, VisualAestheticMode } from '../types/game';
import {
  BIOME_LIGHTING_PROFILES,
  computeInkStyleForMesh,
  computeMulticoloredInkRgb,
  transformRgbToCosmic,
  type InkLineWeightTier,
} from './aestheticConfig';

/**
 * Generates procedural 2D canvas textures and shared materials for the three visual aesthetics:
 * 1) scientific (original PBR materials restored intact)
 * 2) ink_paper (alternating B&W drawn on paper with varying-thickness black ink lines & crosshatching)
 * 3) cosmic_space (vibrant luminous cosmic/nebula colors + deep-space starfield backdrop)
 */
export class SceneAestheticStyler {
  private readonly inkHatchTexture: THREE.CanvasTexture;
  private readonly paperFloorTexture: THREE.CanvasTexture;
  private readonly inkMembraneDomeTexture: THREE.CanvasTexture;
  private readonly cosmicFloorTexture: THREE.CanvasTexture;
  private readonly cosmicMembraneDomeTexture: THREE.CanvasTexture;
  private readonly cosmicSkyTexture: THREE.CanvasTexture;
  private readonly inkToonGradient: THREE.DataTexture;

  // Shared varying-thickness calligraphic inverted-hull outline materials (3 distinct nib weights)
  private readonly inkOutlineMaterials: Record<InkLineWeightTier, THREE.ShaderMaterial>;
  private readonly inkEdgeBlackMat: THREE.LineBasicMaterial;
  private readonly inkEdgeWhiteMat: THREE.LineBasicMaterial;
  private readonly inkLineDarkMat: THREE.LineBasicMaterial;
  private readonly cosmicLineCyanMat: THREE.LineBasicMaterial;
  private readonly cosmicLineMagentaMat: THREE.LineBasicMaterial;

  private readonly createdMaterials = new Set<THREE.Material>();
  private readonly createdGeometries = new Set<THREE.BufferGeometry>();
  private meshCounter = 0;

  public readonly cosmicBackdropGroup: THREE.Group;
  private cosmicStarPoints: THREE.Points | null = null;
  private activeMissionBiome: MissionBiome | null = null;

  constructor(maxAnisotropy: number) {
    const aniso = Math.min(8, Math.max(1, maxAnisotropy));

    this.inkHatchTexture = this.createInkHatchTexture(aniso);
    this.paperFloorTexture = this.createPaperFloorTexture(aniso);
    this.inkMembraneDomeTexture = this.createInkMembraneDomeTexture(aniso);
    this.cosmicFloorTexture = this.createCosmicFloorTexture(aniso);
    this.cosmicMembraneDomeTexture = this.createCosmicMembraneDomeTexture(aniso);
    this.cosmicSkyTexture = this.createCosmicSkyTexture(aniso);

    // 3-band crisp cel/ink gradient for graphic novel B&W shading
    const gradData = new Uint8Array([92, 92, 92, 255, 202, 202, 202, 255, 255, 255, 255, 255]);
    this.inkToonGradient = new THREE.DataTexture(gradData, 3, 1, THREE.RGBAFormat);
    this.inkToonGradient.minFilter = THREE.NearestFilter;
    this.inkToonGradient.magFilter = THREE.NearestFilter;
    this.inkToonGradient.needsUpdate = true;

    this.inkOutlineMaterials = {
      fine: this.createInkOutlineShader(0.022),
      medium: this.createInkOutlineShader(0.052),
      bold: this.createInkOutlineShader(0.095),
    };

    this.inkEdgeBlackMat = new THREE.LineBasicMaterial({
      color: 0x0b0b0d,
      transparent: true,
      opacity: 0.82,
    });
    this.inkEdgeWhiteMat = new THREE.LineBasicMaterial({
      color: 0xf7f4ec,
      transparent: true,
      opacity: 0.72,
    });
    this.inkLineDarkMat = new THREE.LineBasicMaterial({
      color: 0x141418,
      transparent: true,
      opacity: 0.62,
    });
    this.cosmicLineCyanMat = new THREE.LineBasicMaterial({
      color: 0x38f2ff,
      transparent: true,
      opacity: 0.74,
    });
    this.cosmicLineMagentaMat = new THREE.LineBasicMaterial({
      color: 0xf472ff,
      transparent: true,
      opacity: 0.68,
    });

    this.cosmicBackdropGroup = this.buildCosmicBackdrop();
    this.cosmicBackdropGroup.visible = false;
  }

  /**
   * Calligraphic inverted-hull ink silhouette shader: extrudes vertices along normals
   * with distance-calibrated nib scaling so fine, medium, and bold black ink lines
   * remain crisply distinct at both close-up molecular and wide lobby distances.
   */
  private createInkOutlineShader(thickness: number): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      uniforms: {
        uThickness: { value: thickness },
        uInkColor: { value: new THREE.Color(0x0b0b0d) },
        uFogColor: { value: new THREE.Color(0xf6f3ea) },
        uFogDensity: { value: 0.0052 },
      },
      vertexShader: `
        uniform float uThickness;
        varying float vFogDepth;
        void main() {
          vec4 mvCenter = modelViewMatrix * vec4(position, 1.0);
          float dist = length(mvCenter.xyz);
          // Smooth calligraphic pen weight scaling with camera distance
          float distScale = clamp(dist * 0.032, 0.55, 2.55);
          vec3 nrm = length(normal) > 0.0001 ? normalize(normal) : vec3(0.0, 1.0, 0.0);
          vec3 displaced = position + nrm * (uThickness * distScale);
          vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
          vFogDepth = -mvPos.z;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uInkColor;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        varying float vFogDepth;
        void main() {
          float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth);
          vec3 col = mix(uInkColor, uFogColor, clamp(fogFactor, 0.0, 0.92));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: true,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
  }

  private createInkHatchTexture(aniso: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#f5f2e8';
    ctx.fillRect(0, 0, 256, 256);

    // Subtle paper grain
    let seed = 9187;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(20,20,24,0.06)' : 'rgba(255,255,255,0.22)';
      ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
    }

    // Alternating fine & medium diagonal ink hatching strokes
    for (let offset = -256; offset < 512; offset += 11) {
      ctx.strokeStyle = offset % 22 === 0 ? 'rgba(14,14,18,0.68)' : 'rgba(14,14,18,0.34)';
      ctx.lineWidth = offset % 33 === 0 ? 2.2 : 1.05;
      ctx.beginPath();
      ctx.moveTo(offset, 0);
      ctx.lineTo(offset + 256, 256);
      ctx.stroke();
    }

    // Delicate counter-crosshatch in alternating bands
    ctx.strokeStyle = 'rgba(14,14,18,0.22)';
    ctx.lineWidth = 0.9;
    for (let offset = -256; offset < 512; offset += 24) {
      ctx.beginPath();
      ctx.moveTo(offset + 256, 0);
      ctx.lineTo(offset, 256);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.anisotropy = aniso;
    return tex;
  }

  private createPaperFloorTexture(aniso: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#f6f3ea';
    ctx.fillRect(0, 0, 512, 512);

    let seed = 3371;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Archival watercolor paper fiber stippling
    for (let i = 0; i < 1100; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 0.6 + rand() * 1.4;
      ctx.fillStyle = rand() > 0.35 ? 'rgba(24,22,20,0.065)' : 'rgba(180,174,158,0.14)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hand-inked topographic & cellular contour loops of varying pen thickness
    for (let i = 0; i < 28; i++) {
      const x1 = rand() * 512;
      const y1 = rand() * 512;
      const angle = rand() * Math.PI * 2;
      const len = 70 + rand() * 145;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(15,15,18,0.44)' : 'rgba(15,15,18,0.22)';
      ctx.lineWidth = i % 4 === 0 ? 2.8 : i % 2 === 0 ? 1.5 : 0.85;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(
        x1 + Math.cos(angle + 0.55) * len * 0.55,
        y1 + Math.sin(angle + 0.55) * len * 0.55,
        x1 + Math.cos(angle) * len,
        y1 + Math.sin(angle) * len
      );
      ctx.stroke();
    }

    // Delicate ink stipple rings (like textbook cellular cross-sections)
    for (let i = 0; i < 22; i++) {
      const cx = rand() * 512;
      const cy = rand() * 512;
      const rad = 10 + rand() * 26;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(14,14,18,0.34)' : 'rgba(14,14,18,0.20)';
      ctx.lineWidth = i % 3 === 0 ? 2.1 : 0.95;
      ctx.setLineDash(i % 2 === 0 ? [5, 4] : []);
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(7, 7);
    tex.anisotropy = aniso;
    return tex;
  }

  private createCosmicFloorTexture(aniso: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#07031c';
    ctx.fillRect(0, 0, 512, 512);

    let seed = 7719;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Luminous nebula pools
    const nebulaColors = [
      'rgba(192, 38, 211, 0.24)',
      'rgba(0, 240, 255, 0.20)',
      'rgba(99, 102, 241, 0.22)',
      'rgba(251, 191, 36, 0.14)',
    ];
    for (let i = 0; i < 18; i++) {
      const cx = rand() * 512;
      const cy = rand() * 512;
      const r = 45 + rand() * 110;
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      grad.addColorStop(0, nebulaColors[i % nebulaColors.length]);
      grad.addColorStop(1, 'rgba(7,3,28,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing constellation grid lines
    ctx.strokeStyle = 'rgba(56, 242, 255, 0.24)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 28; i++) {
      const x1 = rand() * 512;
      const y1 = rand() * 512;
      const angle = rand() * Math.PI * 2;
      const len = 75 + rand() * 140;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + Math.cos(angle) * len, y1 + Math.sin(angle) * len);
      ctx.stroke();
    }

    // Pinpoint cosmic floor stars
    const starCols = ['#ffffff', '#38f2ff', '#f472ff', '#fde047'];
    for (let i = 0; i < 220; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 0.7 + rand() * 1.8;
      ctx.fillStyle = starCols[i % starCols.length];
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    tex.anisotropy = aniso;
    return tex;
  }

  /**
   * Seamless 512x512 alpha-transparent engraved ink phospholipid bilayer texture for the
   * enclosing plasma membrane dome in ink_paper mode. Lets the warm archival paper sky shine
   * cleanly through while rendering crisp phospholipid headgroup rings, polygonal cortical
   * spectrin lines, pore glyphs, and delicate pen stippling.
   */
  private createInkMembraneDomeTexture(aniso: number): THREE.CanvasTexture {
    const SIZE = 512;
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, SIZE, SIZE);

    // Very faint warm ink wash so the curved membrane envelope feels airy and uncluttered
    ctx.fillStyle = 'rgba(24, 24, 30, 0.025)';
    ctx.fillRect(0, 0, SIZE, SIZE);

    let seed = 6133;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const drawWrap = (fn: (ox: number, oy: number) => void, x: number, y: number, margin: number) => {
      const oxs = [0];
      const oys = [0];
      if (x < margin) oxs.push(SIZE);
      if (x > SIZE - margin) oxs.push(-SIZE);
      if (y < margin) oys.push(SIZE);
      if (y > SIZE - margin) oys.push(-SIZE);
      for (let i = 0; i < oxs.length; i++) {
        for (let j = 0; j < oys.length; j++) {
          fn(oxs[i], oys[j]);
        }
      }
    };

    // 1. Delicate polygonal cortical spectrin / actin pen web (seamless toroidal lattice)
    const gridN = 6;
    const step = SIZE / gridN;
    const nodes: Array<{ x: number; y: number }> = [];
    for (let gx = 0; gx < gridN; gx++) {
      for (let gy = 0; gy < gridN; gy++) {
        nodes.push({
          x: (gx + 0.16 + rand() * 0.68) * step,
          y: (gy + 0.16 + rand() * 0.68) * step,
        });
      }
    }

    ctx.lineCap = 'round';
    const maxEdge = step * 1.48;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        if (dx > SIZE * 0.5) dx -= SIZE;
        if (dx < -SIZE * 0.5) dx += SIZE;
        if (dy > SIZE * 0.5) dy -= SIZE;
        if (dy < -SIZE * 0.5) dy += SIZE;
        const dist = Math.hypot(dx, dy);
        if (dist < maxEdge) {
          const x2 = a.x + dx;
          const y2 = a.y + dy;
          const mx = (a.x + x2) * 0.5 + (dy / Math.max(1, dist)) * 6;
          const my = (a.y + y2) * 0.5 - (dx / Math.max(1, dist)) * 6;
          ctx.strokeStyle = (i + j) % 3 === 0 ? 'rgba(18, 18, 22, 0.24)' : 'rgba(26, 26, 32, 0.13)';
          ctx.lineWidth = (i + j) % 3 === 0 ? 1.35 : 0.75;
          for (const ox of [-SIZE, 0, SIZE]) {
            for (const oy of [-SIZE, 0, SIZE]) {
              if (a.x + ox < -90 || a.x + ox > SIZE + 90 || a.y + oy < -90 || a.y + oy > SIZE + 90) {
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

    // 2. Light phospholipid headgroup pen circles with airy spacing
    for (let i = 0; i < 120; i++) {
      const x = rand() * SIZE;
      const y = rand() * SIZE;
      const r = 7.5 + rand() * 12;
      const weight = rand() > 0.72 ? 1.0 : 0.65;
      const alpha = 0.10 + rand() * 0.12;
      drawWrap(
        (ox, oy) => {
          const cx = x + ox;
          const cy = y + oy;
          ctx.strokeStyle = `rgba(16, 16, 20, ${alpha.toFixed(2)})`;
          ctx.lineWidth = weight;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();

          // Subtle inner pen crescent
          ctx.strokeStyle = `rgba(18, 18, 22, ${(alpha * 0.55).toFixed(2)})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.68, 0.45, 2.35);
          ctx.stroke();
        },
        x,
        y,
        r + 2
      );
    }

    // 3. Subtle etched transmembrane pore rings
    for (let i = 0; i < 10; i++) {
      const x = rand() * SIZE;
      const y = rand() * SIZE;
      const r = 12 + rand() * 11;
      drawWrap(
        (ox, oy) => {
          const cx = x + ox;
          const cy = y + oy;
          ctx.strokeStyle = 'rgba(14, 14, 18, 0.28)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = 'rgba(18, 18, 24, 0.10)';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.46, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = 'rgba(16, 16, 20, 0.18)';
          ctx.lineWidth = 0.65;
          for (let k = 0; k < 8; k++) {
            const a = (k / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a) * r * 0.56, cy + Math.sin(a) * r * 0.56);
            ctx.lineTo(cx + Math.cos(a) * r * 0.96, cy + Math.sin(a) * r * 0.96);
            ctx.stroke();
          }
        },
        x,
        y,
        r + 3
      );
    }

    // 4. Delicate botanical ink stipple dots across membrane surface
    for (let i = 0; i < 320; i++) {
      const sx = rand() * SIZE;
      const sy = rand() * SIZE;
      const sr = 0.65 + rand() * 1.1;
      ctx.fillStyle = `rgba(16, 16, 20, ${(0.07 + rand() * 0.10).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(10, 6);
    tex.anisotropy = aniso;
    return tex;
  }

  /**
   * Seamless 512x512 luminous cosmic bilayer web texture for the plasma membrane dome
   * in cosmic_space mode. Lets deep-space stars shine through glowing hexagonal/Voronoi
   * membrane veins and sparkling lipid headgroup nodes.
   */
  private createCosmicMembraneDomeTexture(aniso: number): THREE.CanvasTexture {
    const SIZE = 512;
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, SIZE, SIZE);

    ctx.fillStyle = 'rgba(42, 16, 96, 0.24)';
    ctx.fillRect(0, 0, SIZE, SIZE);

    let seed = 8821;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const drawWrap = (fn: (ox: number, oy: number) => void, x: number, y: number, margin: number) => {
      const oxs = [0];
      const oys = [0];
      if (x < margin) oxs.push(SIZE);
      if (x > SIZE - margin) oxs.push(-SIZE);
      if (y < margin) oys.push(SIZE);
      if (y > SIZE - margin) oys.push(-SIZE);
      for (let i = 0; i < oxs.length; i++) {
        for (let j = 0; j < oys.length; j++) {
          fn(oxs[i], oys[j]);
        }
      }
    };

    // Soft glowing phospholipid bubbles
    for (let i = 0; i < 140; i++) {
      const x = rand() * SIZE;
      const y = rand() * SIZE;
      const r = 8 + rand() * 14;
      const tint = i % 3;
      drawWrap(
        (ox, oy) => {
          const cx = x + ox;
          const cy = y + oy;
          const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
          if (tint === 0) {
            g.addColorStop(0, 'rgba(92, 240, 255, 0.24)');
            g.addColorStop(0.65, 'rgba(124, 58, 237, 0.12)');
            g.addColorStop(1, 'rgba(30, 10, 72, 0)');
          } else if (tint === 1) {
            g.addColorStop(0, 'rgba(232, 121, 249, 0.22)');
            g.addColorStop(0.65, 'rgba(99, 102, 241, 0.11)');
            g.addColorStop(1, 'rgba(30, 10, 72, 0)');
          } else {
            g.addColorStop(0, 'rgba(167, 139, 250, 0.20)');
            g.addColorStop(0.65, 'rgba(56, 189, 248, 0.10)');
            g.addColorStop(1, 'rgba(30, 10, 72, 0)');
          }
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        },
        x,
        y,
        r + 2
      );
    }

    // Delicate luminous Voronoi-like spectrin filaments
    const gridN = 6;
    const step = SIZE / gridN;
    const nodes: Array<{ x: number; y: number }> = [];
    for (let gx = 0; gx < gridN; gx++) {
      for (let gy = 0; gy < gridN; gy++) {
        nodes.push({
          x: (gx + 0.18 + rand() * 0.64) * step,
          y: (gy + 0.18 + rand() * 0.64) * step,
        });
      }
    }

    const maxEdge = step * 1.48;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        if (dx > SIZE * 0.5) dx -= SIZE;
        if (dx < -SIZE * 0.5) dx += SIZE;
        if (dy > SIZE * 0.5) dy -= SIZE;
        if (dy < -SIZE * 0.5) dy += SIZE;
        const dist = Math.hypot(dx, dy);
        if (dist < maxEdge) {
          const x2 = a.x + dx;
          const y2 = a.y + dy;
          ctx.strokeStyle =
            (i + j) % 2 === 0 ? 'rgba(56, 242, 255, 0.26)' : 'rgba(244, 114, 255, 0.22)';
          ctx.lineWidth = 1.3;
          for (const ox of [-SIZE, 0, SIZE]) {
            for (const oy of [-SIZE, 0, SIZE]) {
              if (a.x + ox < -90 || a.x + ox > SIZE + 90 || a.y + oy < -90 || a.y + oy > SIZE + 90) {
                continue;
              }
              ctx.beginPath();
              ctx.moveTo(a.x + ox, a.y + oy);
              ctx.lineTo(x2 + ox, y2 + oy);
              ctx.stroke();
            }
          }
        }
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(10, 6);
    tex.anisotropy = aniso;
    return tex;
  }

  private createCosmicSkyTexture(aniso: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 256);
    bgGrad.addColorStop(0, '#040114');
    bgGrad.addColorStop(0.45, '#120432');
    bgGrad.addColorStop(0.75, '#070826');
    bgGrad.addColorStop(1, '#030110');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 512, 256);

    let seed = 10429;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Sweeping cosmic nebula ribbons (magenta, electric cyan, solar gold, ultraviolet)
    const clouds = [
      'rgba(232, 60, 245, 0.34)',
      'rgba(0, 232, 255, 0.28)',
      'rgba(139, 92, 246, 0.34)',
      'rgba(255, 196, 46, 0.20)',
      'rgba(16, 255, 178, 0.20)',
    ];
    for (let i = 0; i < 28; i++) {
      const cx = rand() * 512;
      const cy = 24 + rand() * 195;
      const rx = 45 + rand() * 110;
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      grad.addColorStop(0, clouds[i % clouds.length]);
      grad.addColorStop(1, 'rgba(4,1,20,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, rx, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp multi-colored star field
    const starPalette = ['#ffffff', '#99f6ff', '#f5b3ff', '#fef08a', '#c4b5fd'];
    for (let i = 0; i < 420; i++) {
      const x = rand() * 512;
      const y = rand() * 256;
      const r = rand() > 0.9 ? 1.7 : 0.7 + rand() * 0.8;
      ctx.fillStyle = starPalette[i % starPalette.length];
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = aniso;
    return tex;
  }

  private buildCosmicBackdrop(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'cosmic_backdrop';

    const skyGeo = new THREE.SphereGeometry(680, 32, 20);
    const skyMat = new THREE.MeshBasicMaterial({
      map: this.cosmicSkyTexture,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    skyDome.renderOrder = -20;
    skyDome.userData.__aestheticSkip = true;
    group.add(skyDome);
    this.createdGeometries.add(skyGeo);
    this.createdMaterials.add(skyMat);

    // 3D Parallax Starfield orbiting outside the expanded 10x cell cosmos
    const starCount = 1100;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0x38f2ff),
      new THREE.Color(0xf472ff),
      new THREE.Color(0xfde047),
      new THREE.Color(0xa78bfa),
      new THREE.Color(0x34ffa8),
    ];
    let seed = 88421;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < starCount; i++) {
      const r = 250 + rand() * 340;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = Math.max(-42, r * Math.cos(phi));
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const col = palette[i % palette.length];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 1.55,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      fog: false,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const stars = new THREE.Points(starGeo, starMat);
    stars.userData.__aestheticSkip = true;
    group.add(stars);
    this.cosmicStarPoints = stars;
    this.createdGeometries.add(starGeo);
    this.createdMaterials.add(starMat);

    return group;
  }

  public tick(dt: number, aesthetic: VisualAestheticMode): void {
    this.cosmicBackdropGroup.visible = aesthetic === 'cosmic_space';
    if (aesthetic === 'cosmic_space') {
      if (this.cosmicStarPoints) {
        this.cosmicStarPoints.rotation.y += dt * 0.014;
      }
      this.cosmicMembraneDomeTexture.offset.x = (this.cosmicMembraneDomeTexture.offset.x + dt * 0.0022) % 1;
      this.cosmicMembraneDomeTexture.offset.y = (this.cosmicMembraneDomeTexture.offset.y + dt * 0.0008) % 1;
    } else if (aesthetic === 'ink_paper') {
      this.inkMembraneDomeTexture.offset.x = (this.inkMembraneDomeTexture.offset.x + dt * 0.0018) % 1;
      this.inkMembraneDomeTexture.offset.y = (this.inkMembraneDomeTexture.offset.y + dt * 0.0006) % 1;
    }
  }

  public setActiveBiome(biome: MissionBiome | null): void {
    this.activeMissionBiome = biome;
  }

  public syncInkFog(fogHex: number, fogDensity: number): void {
    for (const mat of Object.values(this.inkOutlineMaterials)) {
      mat.uniforms.uFogColor.value.setHex(fogHex);
      mat.uniforms.uFogDensity.value = fogDensity;
    }
  }

  /**
   * Applies the active visual aesthetic reversibly across any 3D subtree.
   * Restores exact scientific originals when aesthetic === 'scientific'.
   * In 'ink_paper' mode, any structure subtree whose __structureId is in awakenedStructureIds
   * (or __awakenedTrack === true) blooms into vibrant hand-painted multicolor while keeping
   * its crisp varying-thickness black ink outlines!
   */
  public applyToSubtree(
    root: THREE.Object3D,
    aesthetic: VisualAestheticMode,
    awakenedStructureIds?: ReadonlySet<string>
  ): void {
    const pendingInkAttachments: Array<{
      mesh: THREE.Mesh;
      decision: ReturnType<typeof computeInkStyleForMesh>;
    }> = [];

    const visit = (obj: THREE.Object3D, inheritedAwakened: boolean): void => {
      if (obj.userData.__aestheticSkip) return;

      const ownStructureId = obj.userData.__structureId as string | undefined;
      const isAwakened =
        ownStructureId !== undefined
          ? Boolean(awakenedStructureIds && awakenedStructureIds.has(ownStructureId))
          : obj.userData.__awakenedTrack === true
            ? true
            : inheritedAwakened;

      // Toggle existing ink linework overlays
      if (obj.userData.__aestheticOverlay) {
        obj.visible = aesthetic === 'ink_paper';
        // When an india_ink_black mesh awakens into bright multicolor, flip its interior creases from white to black ink!
        if (aesthetic === 'ink_paper' && obj instanceof THREE.LineSegments && obj.userData.__isInkCrease) {
          obj.material = isAwakened
            ? this.inkEdgeBlackMat
            : obj.userData.__inkCreaseOrigMat ?? this.inkEdgeBlackMat;
        }
        return;
      }

      // Style Line / LineSegments (contour rings, latitude arcs, filaments)
      if (obj instanceof THREE.Line || obj instanceof THREE.LineSegments) {
        if (!obj.userData.__origMaterial) {
          obj.userData.__origMaterial = obj.material;
        }
        if (aesthetic === 'scientific') {
          obj.material = obj.userData.__origMaterial;
        } else if (aesthetic === 'ink_paper') {
          obj.material = isAwakened ? obj.userData.__origMaterial : this.inkLineDarkMat;
        } else {
          const idx =
            typeof obj.userData.__aestheticIdx === 'number'
              ? obj.userData.__aestheticIdx
              : (obj.userData.__aestheticIdx = this.meshCounter++);
          obj.material = idx % 2 === 0 ? this.cosmicLineCyanMat : this.cosmicLineMagentaMat;
        }
        return;
      }

      if (obj instanceof THREE.Points) {
        this.stylePoints(obj, aesthetic);
        return;
      }

      if (obj instanceof THREE.InstancedMesh) {
        this.styleInstancedMesh(obj, aesthetic);
        return;
      }

      if (obj instanceof THREE.Mesh) {
        if (!obj.userData.__origMaterial) {
          obj.userData.__origMaterial = obj.material;
        }
        if (typeof obj.userData.__aestheticIdx !== 'number') {
          obj.userData.__aestheticIdx = this.meshCounter++;
        }

        const role = (obj.userData.__aestheticRole as string | undefined) ?? 'auto';
        const origMat = obj.userData.__origMaterial as THREE.Material;

        if (aesthetic === 'scientific') {
          obj.material = origMat;
        } else if (
          !Array.isArray(origMat) &&
          (origMat.visible === false ||
            (origMat.transparent &&
              (origMat.opacity ?? 1) <= 0.015 &&
              role !== 'floor' &&
              role !== 'dome'))
        ) {
          // Never restyle invisible raycast hit-proxy spheres or zero-opacity helper meshes!
          obj.material = origMat;
        } else if (aesthetic === 'ink_paper') {
          // Always ensure base ink material & calligraphic outlines exist first
          if (!obj.userData.__inkMaterial) {
            const { mat, decision, attachOutline } = this.createInkMaterialForMesh(
              obj,
              origMat,
              role,
              obj.userData.__aestheticIdx as number
            );
            obj.userData.__inkMaterial = mat;
            if (attachOutline && decision) {
              pendingInkAttachments.push({ mesh: obj, decision });
            }
          }

          if (isAwakened && role !== 'floor' && role !== 'dome' && role !== 'shadow') {
            if (!obj.userData.__inkColorMaterial) {
              obj.userData.__inkColorMaterial = this.createMulticoloredInkMaterialForMesh(
                origMat,
                role,
                obj.userData.__aestheticIdx as number
              );
            }
            obj.material = obj.userData.__inkColorMaterial;
          } else {
            obj.material = obj.userData.__inkMaterial;
          }
        } else if (aesthetic === 'cosmic_space') {
          if (!obj.userData.__cosmicMaterial) {
            obj.userData.__cosmicMaterial = this.createCosmicMaterialForMesh(origMat, role);
          }
          obj.material = obj.userData.__cosmicMaterial;
        }
      }

      for (let i = 0; i < obj.children.length; i++) {
        visit(obj.children[i], isAwakened);
      }
    };

    visit(root, false);

    // Attach varying-thickness black ink outlines & crisp interior creases outside traversal
    for (const item of pendingInkAttachments) {
      if (item.mesh.userData.__hasInkOverlays) continue;
      item.mesh.userData.__hasInkOverlays = true;
      this.attachInkLinework(item.mesh, item.decision);
      // If the mesh was already awakened during initial attachment, ensure black creases immediately
      const isAwakenedNow = item.mesh.material === item.mesh.userData.__inkColorMaterial;
      if (isAwakenedNow) {
        for (const child of item.mesh.children) {
          if (child instanceof THREE.LineSegments && child.userData.__isInkCrease) {
            child.material = this.inkEdgeBlackMat;
          }
        }
      }
    }
  }

  private styleInstancedMesh(inst: THREE.InstancedMesh, aesthetic: VisualAestheticMode): void {
    if (!inst.userData.__origMaterial) {
      inst.userData.__origMaterial = inst.material;
    }
    if (aesthetic === 'scientific') {
      inst.material = inst.userData.__origMaterial;
      return;
    }
    if (aesthetic === 'ink_paper') {
      if (!inst.userData.__inkMaterial) {
        const mat = new THREE.MeshBasicMaterial({
          color: 0x16161a,
          transparent: true,
          opacity: 0.72,
        });
        this.createdMaterials.add(mat);
        inst.userData.__inkMaterial = mat;
      }
      inst.material = inst.userData.__inkMaterial;
      return;
    }
    // cosmic_space
    if (!inst.userData.__cosmicMaterial) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.95,
      });
      this.createdMaterials.add(mat);
      inst.userData.__cosmicMaterial = mat;
    }
    inst.material = inst.userData.__cosmicMaterial;
  }

  private stylePoints(pts: THREE.Points, aesthetic: VisualAestheticMode): void {
    if (!pts.userData.__origMaterial) {
      pts.userData.__origMaterial = pts.material;
    }
    const orig = pts.userData.__origMaterial as THREE.PointsMaterial;
    if (aesthetic === 'scientific') {
      pts.material = orig;
      return;
    }
    if (aesthetic === 'ink_paper') {
      if (!pts.userData.__inkMaterial) {
        const mat = new THREE.PointsMaterial({
          color: 0x1a1a22,
          map: orig.map ?? null,
          size: (orig.size ?? 0.92) * 0.78,
          sizeAttenuation: orig.sizeAttenuation,
          vertexColors: false,
          transparent: true,
          opacity: 0.58,
          alphaTest: 0.02,
          depthWrite: false,
          blending: THREE.NormalBlending,
        });
        this.createdMaterials.add(mat);
        pts.userData.__inkMaterial = mat;
      }
      pts.material = pts.userData.__inkMaterial;
      return;
    }
    // cosmic_space
    if (!pts.userData.__cosmicMaterial) {
      const mat = new THREE.PointsMaterial({
        color: 0xffffff,
        map: orig.map ?? null,
        size: (orig.size ?? 1.0) * 1.15,
        sizeAttenuation: orig.sizeAttenuation,
        vertexColors: orig.vertexColors,
        transparent: true,
        opacity: 0.92,
        alphaTest: 0.02,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      this.createdMaterials.add(mat);
      pts.userData.__cosmicMaterial = mat;
    }
    pts.material = pts.userData.__cosmicMaterial;
  }

  private createInkMaterialForMesh(
    mesh: THREE.Mesh,
    origMat: THREE.Material,
    role: string,
    meshIdx: number
  ): {
    mat: THREE.Material;
    decision: ReturnType<typeof computeInkStyleForMesh> | null;
    attachOutline: boolean;
  } {
    const anyOrig = origMat as THREE.MeshStandardMaterial;

    // 1. Sculpted terrain floors -> archival paper sheet softly tinted by active mission biome function
    if (role === 'floor') {
      const floorTintHex = this.activeMissionBiome
        ? BIOME_LIGHTING_PROFILES[this.activeMissionBiome].inkFloorTint
        : 0xfbf9f3;
      const floorMat = new THREE.MeshLambertMaterial({
        color: floorTintHex,
        map: this.paperFloorTexture,
        vertexColors: false,
      });
      this.createdMaterials.add(floorMat);
      return { mat: floorMat, decision: null, attachOutline: false };
    }

    // 1b. Biome signature arches & functional landmarks -> hand-tinted botanical watercolor wash + crisp ink lines
    if (role === 'biome_accent' && this.activeMissionBiome) {
      if (!mesh.geometry.boundingSphere) {
        mesh.geometry.computeBoundingSphere();
      }
      const radius = mesh.geometry.boundingSphere?.radius ?? 1.5;
      const washHex = BIOME_LIGHTING_PROFILES[this.activeMissionBiome].inkAccentWash;
      const washColor = new THREE.Color(washHex);
      if (anyOrig.color instanceof THREE.Color) {
        washColor.lerp(anyOrig.color, 0.35);
      }
      // Keep watercolor airy & archival so India-ink linework reads crisply against it
      washColor.lerp(new THREE.Color(0xfcfbf7), 0.28);
      const washMat = new THREE.MeshToonMaterial({
        color: washColor,
        gradientMap: this.inkToonGradient,
        transparent: Boolean(anyOrig.transparent),
        opacity: anyOrig.transparent ? Math.max(0.58, anyOrig.opacity ?? 0.72) : 1.0,
        side: anyOrig.side ?? THREE.FrontSide,
      });
      this.createdMaterials.add(washMat);
      const decision = computeInkStyleForMesh(meshIdx, 0.72, radius, radius >= 2.8);
      const posAttr = mesh.geometry.attributes?.position;
      const hasNormals = Boolean(mesh.geometry.attributes?.normal);
      const attachOutline = Boolean(posAttr && posAttr.count >= 12 && hasNormals && radius >= 0.14 && radius <= 65);
      return { mat: washMat, decision, attachOutline };
    }

    // 2. Outer cell membrane dome -> delicate translucent phospholipid bilayer ink texture over crisp paper sky
    if (role === 'dome') {
      const domeMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        map: this.inkMembraneDomeTexture,
        transparent: true,
        opacity: 0.46,
        side: THREE.BackSide,
        depthWrite: false,
      });
      this.createdMaterials.add(domeMat);
      return { mat: domeMat, decision: null, attachOutline: false };
    }

    // 3. Contact shadows -> soft stippled graphite shadow on paper
    if (role === 'shadow' || (anyOrig.map && anyOrig.transparent && anyOrig.depthWrite === false && !anyOrig.emissive)) {
      const shadowMat = new THREE.MeshBasicMaterial({
        color: 0x111114,
        map: anyOrig.map ?? null,
        transparent: true,
        opacity: Math.min(0.45, anyOrig.opacity ?? 0.35),
        depthWrite: false,
      });
      this.createdMaterials.add(shadowMat);
      return { mat: shadowMat, decision: null, attachOutline: false };
    }

    // 4. Waypoint beams, ribbons, glowing rings -> stark India ink dark graphic elements
    const isAdditiveOrGuide =
      role === 'guide' || anyOrig.blending === THREE.AdditiveBlending;

    if (isAdditiveOrGuide) {
      const isSoftBeam = (anyOrig.opacity ?? 1) < 0.55;
      const guideMat = new THREE.MeshBasicMaterial({
        color: isSoftBeam ? 0x1a1a1f : 0x0d0d10,
        transparent: true,
        opacity: isSoftBeam ? Math.max(0.24, Math.min(0.45, (anyOrig.opacity ?? 0.3) * 1.15)) : 0.88,
        side: anyOrig.side ?? THREE.FrontSide,
        depthWrite: !isSoftBeam,
      });
      this.createdMaterials.add(guideMat);
      return { mat: guideMat, decision: null, attachOutline: false };
    }

    // 4b. Translucent biological envelopes (nuclear membrane, vesicles, vacuoles) -> frosted tracing paper + crisp black ink rim
    if (anyOrig.transparent && (anyOrig.opacity ?? 1) < 0.78) {
      if (!mesh.geometry.boundingSphere) {
        mesh.geometry.computeBoundingSphere();
      }
      const radius = mesh.geometry.boundingSphere?.radius ?? 1.0;
      const veilMat = new THREE.MeshBasicMaterial({
        color: 0xfbf9f3,
        transparent: true,
        opacity: Math.max(0.10, Math.min(0.24, (anyOrig.opacity ?? 0.35) * 0.58)),
        side: anyOrig.side ?? THREE.FrontSide,
        depthWrite: false,
      });
      this.createdMaterials.add(veilMat);
      const decision = computeInkStyleForMesh(meshIdx, 0.85, radius, radius >= 2.8);
      const posAttr = mesh.geometry.attributes?.position;
      const hasNormals = Boolean(mesh.geometry.attributes?.normal);
      const attachOutline = Boolean(posAttr && posAttr.count >= 12 && hasNormals && radius >= 0.25 && radius <= 45);
      return { mat: veilMat, decision, attachOutline };
    }

    // 5. Primary 3D biological meshes -> alternating crisp paper-white, crosshatched midtone, and deep India-ink black!
    if (!mesh.geometry.boundingSphere) {
      mesh.geometry.computeBoundingSphere();
    }
    const radius = mesh.geometry.boundingSphere?.radius ?? 1.0;
    const srcColor = anyOrig.color instanceof THREE.Color ? anyOrig.color : new THREE.Color(0x999999);
    const srcLum = 0.299 * srcColor.r + 0.587 * srcColor.g + 0.114 * srcColor.b;
    const isHero =
      Boolean(mesh.userData.organelleId) ||
      Boolean(mesh.userData.entityId) ||
      role === 'hero' ||
      radius >= 2.8;

    const decision = computeInkStyleForMesh(meshIdx, srcLum, radius, isHero);

    const toonMat = new THREE.MeshToonMaterial({
      color: decision.fillHex,
      gradientMap: this.inkToonGradient,
      map: decision.useHatchMap ? this.inkHatchTexture : null,
      side: anyOrig.side ?? THREE.FrontSide,
    });
    this.createdMaterials.add(toonMat);

    // Attach crisp calligraphic ink outlines on solid closed-ish geometry
    const posAttr = mesh.geometry.attributes?.position;
    const hasNormals = Boolean(mesh.geometry.attributes?.normal);
    const attachOutline = Boolean(posAttr && posAttr.count >= 12 && hasNormals && radius >= 0.12 && radius <= 65);

    return { mat: toonMat, decision, attachOutline };
  }

  private attachInkLinework(
    mesh: THREE.Mesh,
    decision: ReturnType<typeof computeInkStyleForMesh>
  ): void {
    // Tier A: Varying-thickness calligraphic silhouette outline (BackSide extruded along normals)
    const outlineMat = this.inkOutlineMaterials[decision.lineWeightTier];
    const outlineMesh = new THREE.Mesh(mesh.geometry, outlineMat);
    outlineMesh.userData.__aestheticOverlay = true;
    outlineMesh.raycast = () => {}; // Never block gameplay raycasting
    mesh.add(outlineMesh);

    // Tier B: Fine interior pen-and-ink structural creases (black on white/hatched, paper-white on solid black!)
    const posCount = mesh.geometry.attributes?.position?.count ?? 0;
    if (posCount <= 2200) {
      const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, 26);
      if (edgesGeo.attributes.position && edgesGeo.attributes.position.count > 0) {
        const edgeMat =
          decision.fillRole === 'india_ink_black' ? this.inkEdgeWhiteMat : this.inkEdgeBlackMat;
        const lines = new THREE.LineSegments(edgesGeo, edgeMat);
        lines.userData.__aestheticOverlay = true;
        lines.userData.__isInkCrease = true;
        lines.userData.__inkCreaseOrigMat = edgeMat;
        lines.raycast = () => {};
        mesh.add(lines);
        this.createdGeometries.add(edgesGeo);
      } else {
        edgesGeo.dispose();
      }
    }
  }

  /**
   * Builds a rich hand-painted multicolored watercolor/gouache cel material for awakened structures
   * in Ink-on-Paper mode (paired with the existing varying-thickness black ink outlines).
   */
  private createMulticoloredInkMaterialForMesh(
    origMat: THREE.Material,
    role: string,
    meshIdx: number
  ): THREE.Material {
    const anyOrig = origMat as THREE.MeshStandardMaterial;
    const srcColor = anyOrig.color instanceof THREE.Color ? anyOrig.color : new THREE.Color(0x38bdf8);
    const [mr, mg, mb] = computeMulticoloredInkRgb(srcColor.r, srcColor.g, srcColor.b, meshIdx);
    const vividCol = new THREE.Color(mr, mg, mb);

    // Awakened guide rings / beacons glow in vibrant color on paper
    if (role === 'guide' || anyOrig.blending === THREE.AdditiveBlending) {
      const guideMat = new THREE.MeshBasicMaterial({
        color: vividCol,
        transparent: true,
        opacity: Math.max(0.45, Math.min(0.85, anyOrig.opacity ?? 0.65)),
        side: anyOrig.side ?? THREE.FrontSide,
        depthWrite: false,
      });
      this.createdMaterials.add(guideMat);
      return guideMat;
    }

    // Translucent biological envelopes (e.g. Nuclear envelope, Peroxisome shell) -> tinted watercolor glass
    if (anyOrig.transparent && (anyOrig.opacity ?? 1) < 0.78) {
      const glassMat = new THREE.MeshToonMaterial({
        color: vividCol,
        gradientMap: this.inkToonGradient,
        transparent: true,
        opacity: Math.max(0.24, Math.min(0.44, (anyOrig.opacity ?? 0.35) * 0.95)),
        side: anyOrig.side ?? THREE.FrontSide,
        depthWrite: false,
      });
      this.createdMaterials.add(glassMat);
      return glassMat;
    }

    // Primary 3D biological sub-parts -> vibrant hand-tinted multicolored toon fill over ink outlines
    const toonColorMat = new THREE.MeshToonMaterial({
      color: vividCol,
      gradientMap: this.inkToonGradient,
      side: anyOrig.side ?? THREE.FrontSide,
    });
    this.createdMaterials.add(toonColorMat);
    return toonColorMat;
  }

  private createCosmicMaterialForMesh(origMat: THREE.Material, role: string): THREE.Material {
    const anyOrig = origMat as THREE.MeshStandardMaterial;

    if (role === 'floor') {
      const floorMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: this.cosmicFloorTexture,
        emissive: new THREE.Color(0x230b52),
        emissiveIntensity: 0.45,
        roughness: 0.44,
        metalness: 0.24,
        vertexColors: false,
      });
      this.createdMaterials.add(floorMat);
      return floorMat;
    }

    if (role === 'dome') {
      const domeMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: this.cosmicMembraneDomeTexture,
        bumpMap: anyOrig.bumpMap ?? null,
        bumpScale: 0.26,
        emissive: new THREE.Color(0x6d28d9),
        emissiveMap: this.cosmicMembraneDomeTexture,
        emissiveIntensity: 0.45,
        roughness: 0.28,
        metalness: 0.14,
        transparent: true,
        opacity: 0.42,
        side: THREE.BackSide,
        depthWrite: false,
      });
      this.createdMaterials.add(domeMat);
      return domeMat;
    }

    if (role === 'shadow') {
      const shadowMat = new THREE.MeshBasicMaterial({
        color: 0x19053b,
        map: anyOrig.map ?? null,
        transparent: true,
        opacity: Math.min(0.45, anyOrig.opacity ?? 0.35),
        depthWrite: false,
      });
      this.createdMaterials.add(shadowMat);
      return shadowMat;
    }

    const srcColor = anyOrig.color instanceof THREE.Color ? anyOrig.color : new THREE.Color(0x5cd6c8);
    const transformed = transformRgbToCosmic(srcColor.r, srcColor.g, srcColor.b);
    const col = new THREE.Color(transformed.color[0], transformed.color[1], transformed.color[2]);
    const emi = new THREE.Color(transformed.emissive[0], transformed.emissive[1], transformed.emissive[2]);

    if (origMat instanceof THREE.MeshBasicMaterial) {
      const basic = new THREE.MeshBasicMaterial({
        color: col,
        transparent: anyOrig.transparent,
        opacity: anyOrig.opacity,
        side: anyOrig.side,
        depthWrite: anyOrig.depthWrite,
        blending: anyOrig.blending,
        wireframe: anyOrig.wireframe,
      });
      this.createdMaterials.add(basic);
      return basic;
    }

    const isTranslucentShell = Boolean(anyOrig.transparent && (anyOrig.opacity ?? 1) < 0.78);
    const cosmicMat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: emi,
      emissiveIntensity:
        role === 'guide'
          ? 1.05
          : isTranslucentShell
            ? 0.48
            : transformed.emissiveIntensity * 0.78,
      roughness: isTranslucentShell ? 0.14 : 0.26,
      metalness: isTranslucentShell ? 0.18 : 0.28,
      transparent: anyOrig.transparent,
      opacity: anyOrig.opacity,
      side: anyOrig.side,
      depthWrite: anyOrig.depthWrite,
      blending: anyOrig.blending,
      wireframe: anyOrig.wireframe,
    });
    this.createdMaterials.add(cosmicMat);
    return cosmicMat;
  }

  public dispose(): void {
    this.inkHatchTexture.dispose();
    this.paperFloorTexture.dispose();
    this.inkMembraneDomeTexture.dispose();
    this.cosmicFloorTexture.dispose();
    this.cosmicMembraneDomeTexture.dispose();
    this.cosmicSkyTexture.dispose();
    this.inkToonGradient.dispose();
    for (const mat of Object.values(this.inkOutlineMaterials)) {
      mat.dispose();
    }
    this.inkEdgeBlackMat.dispose();
    this.inkEdgeWhiteMat.dispose();
    this.inkLineDarkMat.dispose();
    this.cosmicLineCyanMat.dispose();
    this.cosmicLineMagentaMat.dispose();
    for (const mat of this.createdMaterials) {
      mat.dispose();
    }
    for (const geo of this.createdGeometries) {
      geo.dispose();
    }
    this.createdMaterials.clear();
    this.createdGeometries.clear();
  }
}
