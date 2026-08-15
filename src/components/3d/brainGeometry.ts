import * as THREE from 'three';

/**
 * Simple 3D pseudo-noise (value noise) for deforming a sphere into a brain-like shape.
 * We deliberately avoid external noise libs to keep the bundle small.
 */
function hash(x: number, y: number, z: number) {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

function smoothstep(t: number) {
  return t * t * (3 - 2 * t);
}

function valueNoise3(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = smoothstep(xf), v = smoothstep(yf), w = smoothstep(zf);

  const c000 = hash(xi, yi, zi);
  const c100 = hash(xi + 1, yi, zi);
  const c010 = hash(xi, yi + 1, zi);
  const c110 = hash(xi + 1, yi + 1, zi);
  const c001 = hash(xi, yi, zi + 1);
  const c101 = hash(xi + 1, yi, zi + 1);
  const c011 = hash(xi, yi + 1, zi + 1);
  const c111 = hash(xi + 1, yi + 1, zi + 1);

  const x00 = c000 * (1 - u) + c100 * u;
  const x10 = c010 * (1 - u) + c110 * u;
  const x01 = c001 * (1 - u) + c101 * u;
  const x11 = c011 * (1 - u) + c111 * u;

  const y0 = x00 * (1 - v) + x10 * v;
  const y1 = x01 * (1 - v) + x11 * v;

  return y0 * (1 - w) + y1 * w;
}

function fbm(x: number, y: number, z: number, octaves = 4) {
  let sum = 0;
  let amp = 1;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise3(x * freq, y * freq, z * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.1;
  }
  return sum / norm;
}

/**
 * Build a brain-like hemisphere geometry by displacing a sphere with fbm noise
 * to simulate cortical gyri/sulci folds.
 */
export function createHemisphereGeometry(side: 'left' | 'right'): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 96, 96);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const sign = side === 'left' ? -1 : 1;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    // Squish along x to form each hemisphere
    let px = x * 0.55 + sign * 0.42;
    let py = y * 1.0;
    let pz = z * 1.15;

    // Longitudinal fissure - push near-midline inward
    const midlineDist = Math.abs(px - sign * 0.42);
    if (midlineDist < 0.05) {
      px += sign * 0.02;
    }

    // Cortical folds (gyri/sulci) via fbm noise
    const n = fbm(x * 3.2 + 5.1, y * 3.2 + 2.3, z * 3.2 + 8.7, 4);
    const fold = (n - 0.5) * 0.18;

    // Gentle overall shape adjustments: taper the front (frontal lobe rises), flatten bottom
    const frontTaper = z > 0 ? 1 + z * 0.05 : 1;
    const bottomFlatten = y < -0.5 ? 0.85 : 1;

    const scale = 1 + fold;
    pos.setXYZ(
      i,
      px * scale * frontTaper,
      py * scale * bottomFlatten,
      pz * scale * frontTaper,
    );
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Cerebellum: small bumpy sphere at the rear-bottom.
 */
export function createCerebellumGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.55, 64, 64);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Tight ridged folds
    const n = fbm(x * 8 + 1.7, y * 8 + 3.2, z * 8 + 4.5, 3);
    const s = 1 + (n - 0.5) * 0.12;
    pos.setXYZ(i, x * s * 1.15, y * s * 0.7, z * s * 0.9);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Brainstem: short tapered cylinder pointing down.
 */
export function createBrainstemGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.16, 0.22, 0.65, 32, 8, false);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Assign each vertex of a hemisphere to a lobe by spatial region, and return
 * a per-vertex color attribute. This allows us to paint the frontal/parietal/
 * temporal/occipital regions on the same mesh.
 */
export const LOBE_COLORS: Record<string, THREE.Color> = {
  frontal: new THREE.Color('#B43A3A'),
  parietal: new THREE.Color('#2563EB'),
  temporal: new THREE.Color('#7C3AED'),
  occipital: new THREE.Color('#E11D48'),
  cerebellum: new THREE.Color('#059669'),
  brainstem: new THREE.Color('#D97706'),
};

const BASE_TISSUE = new THREE.Color('#E8B8AE'); // pinkish cortical tissue

export function paintLobes(
  geo: THREE.BufferGeometry,
  activeLobe: string | null,
  side: 'left' | 'right',
) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const sign = side === 'left' ? -1 : 1;

  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const z = pos.getZ(i);

    // Determine lobe by rough anatomical regions
    let lobe: keyof typeof LOBE_COLORS;
    if (z > 0.45) lobe = 'frontal';
    else if (z < -0.55 && y > -0.1) lobe = 'occipital';
    else if (y < -0.15 && z > -0.55) lobe = 'temporal';
    else lobe = 'parietal';

    // Only highlight the mirrored side (both hemispheres get colored to match)
    void sign;

    let c: THREE.Color;
    if (activeLobe && activeLobe === lobe) {
      c = LOBE_COLORS[lobe].clone().lerp(new THREE.Color('#FFFFFF'), 0.15);
    } else if (activeLobe) {
      // Dim non-active lobes
      c = BASE_TISSUE.clone().lerp(new THREE.Color('#000000'), 0.15);
    } else {
      // No selection: subtle tint per lobe on top of tissue
      c = BASE_TISSUE.clone().lerp(LOBE_COLORS[lobe], 0.18);
    }

    colors[i * 3 + 0] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

export interface Tumor {
  id: string;
  position: [number, number, number];
  radius: number;
  severity: 'low' | 'medium' | 'high';
  label: string;
}

/** A few example tumor locations for the demo/visualization. */
export const DEMO_TUMORS: Tumor[] = [
  { id: 't1', position: [0.55, 0.35, 0.55], radius: 0.09, severity: 'high',   label: 'Right Frontal — 9mm' },
  { id: 't2', position: [-0.6, -0.25, -0.35], radius: 0.06, severity: 'medium', label: 'Left Temporal — 6mm' },
  { id: 't3', position: [0.15, 0.55, -0.7], radius: 0.05, severity: 'low',    label: 'Occipital — 4mm' },
];
