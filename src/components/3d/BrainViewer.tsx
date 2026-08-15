import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Environment, Html, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  createHemisphereGeometry,
  createCerebellumGeometry,
  createBrainstemGeometry,
  paintLobes,
  LOBE_COLORS,
  DEMO_TUMORS,
  type Tumor,
} from './brainGeometry';
import {
  RotateCw,
  Pause,
  Play,
  Boxes,
  Layers,
  AlertTriangle,
  Eye,
  EyeOff,
  Maximize2,
  Crosshair,
} from 'lucide-react';
import { cn } from '../../utils/cn';

/* ============================================================================
 * Hemisphere mesh
 * ========================================================================== */
interface HemisphereProps {
  side: 'left' | 'right';
  activeLobe: string | null;
  wireframe: boolean;
  onPickLobe: (lobe: string) => void;
}

const Hemisphere: React.FC<HemisphereProps> = ({ side, activeLobe, wireframe, onPickLobe }) => {
  const geometry = useMemo(() => createHemisphereGeometry(side), [side]);

  useEffect(() => {
    paintLobes(geometry, activeLobe, side);
  }, [geometry, activeLobe, side]);

  const handleClick = (e: any) => {
    e.stopPropagation();
    // Determine which lobe was picked from the intersection point
    const p = e.point as THREE.Vector3;
    let lobe = 'parietal';
    if (p.z > 0.45) lobe = 'frontal';
    else if (p.z < -0.55 && p.y > -0.1) lobe = 'occipital';
    else if (p.y < -0.15 && p.z > -0.55) lobe = 'temporal';
    onPickLobe(lobe);
  };

  return (
    <mesh
      geometry={geometry}
      castShadow
      receiveShadow
      onClick={handleClick}
      onPointerOver={(e) => (e.stopPropagation(), (document.body.style.cursor = 'pointer'))}
      onPointerOut={() => (document.body.style.cursor = 'default')}
    >
      <meshStandardMaterial
        vertexColors
        roughness={0.55}
        metalness={0.05}
        wireframe={wireframe}
        flatShading={false}
      />
    </mesh>
  );
};

/* ============================================================================
 * Cerebellum
 * ========================================================================== */
const Cerebellum: React.FC<{ active: boolean; wireframe: boolean; onClick: () => void }> = ({
  active,
  wireframe,
  onClick,
}) => {
  const geo = useMemo(() => createCerebellumGeometry(), []);
  return (
    <mesh
      geometry={geo}
      position={[0, -0.55, -0.85]}
      onClick={(e) => (e.stopPropagation(), onClick())}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        color={active ? LOBE_COLORS.cerebellum : '#C89890'}
        roughness={0.6}
        wireframe={wireframe}
        emissive={active ? LOBE_COLORS.cerebellum : '#000000'}
        emissiveIntensity={active ? 0.25 : 0}
      />
    </mesh>
  );
};

/* ============================================================================
 * Brainstem
 * ========================================================================== */
const Brainstem: React.FC<{ active: boolean; wireframe: boolean; onClick: () => void }> = ({
  active,
  wireframe,
  onClick,
}) => {
  const geo = useMemo(() => createBrainstemGeometry(), []);
  return (
    <mesh
      geometry={geo}
      position={[0, -0.85, -0.45]}
      rotation={[0.35, 0, 0]}
      onClick={(e) => (e.stopPropagation(), onClick())}
      castShadow
    >
      <meshStandardMaterial
        color={active ? LOBE_COLORS.brainstem : '#B8867A'}
        roughness={0.55}
        wireframe={wireframe}
        emissive={active ? LOBE_COLORS.brainstem : '#000000'}
        emissiveIntensity={active ? 0.25 : 0}
      />
    </mesh>
  );
};

/* ============================================================================
 * Tumor marker — pulsating sphere with halo
 * ========================================================================== */
const TumorMarker: React.FC<{ tumor: Tumor; onHover: (t: Tumor | null) => void }> = ({
  tumor,
  onHover,
}) => {
  const ref = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);

  const color =
    tumor.severity === 'high' ? '#EF4444' : tumor.severity === 'medium' ? '#F59E0B' : '#EAB308';

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pulse = 1 + Math.sin(t * 3 + tumor.position[0] * 5) * 0.15;
    if (ref.current) ref.current.scale.setScalar(pulse);
    if (haloRef.current) {
      const halo = 1.6 + Math.sin(t * 3 + tumor.position[0] * 5) * 0.5;
      haloRef.current.scale.setScalar(halo);
      const mat = haloRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.35 - Math.sin(t * 3 + tumor.position[0] * 5) * 0.15;
    }
  });

  return (
    <group position={tumor.position}>
      {/* Solid tumor */}
      <mesh
        ref={ref}
        onPointerOver={(e) => (e.stopPropagation(), onHover(tumor))}
        onPointerOut={() => onHover(null)}
      >
        <sphereGeometry args={[tumor.radius, 24, 24]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
          roughness={0.3}
        />
      </mesh>
      {/* Halo */}
      <mesh ref={haloRef}>
        <sphereGeometry args={[tumor.radius, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.25} depthWrite={false} />
      </mesh>
      {/* Crosshair ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[tumor.radius * 2.2, tumor.radius * 2.5, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/* ============================================================================
 * Optional custom GLB loader (if user provides /models/brain.glb)
 * ========================================================================== */
const CustomBrainGLB: React.FC<{ url: string; wireframe: boolean }> = ({ url, wireframe }) => {
  const gltf = useLoader(GLTFLoader, url);
  useEffect(() => {
    gltf.scene.traverse((o: any) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        if (o.material) o.material.wireframe = wireframe;
      }
    });
  }, [gltf, wireframe]);
  return <primitive object={gltf.scene} scale={1.2} />;
};

/* ============================================================================
 * Scene contents
 * ========================================================================== */
interface SceneProps {
  activeLobe: string | null;
  onPickLobe: (l: string) => void;
  wireframe: boolean;
  autoRotate: boolean;
  showTumors: boolean;
  onTumorHover: (t: Tumor | null) => void;
  useCustomModel: boolean;
}

const Scene: React.FC<SceneProps> = ({
  activeLobe,
  onPickLobe,
  wireframe,
  autoRotate,
  showTumors,
  onTumorHover,
  useCustomModel,
}) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.35;
    }
  });

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[5, 6, 4]}
        intensity={1.1}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4, 2, -3]} intensity={0.35} color="#7ec8ff" />
      <pointLight position={[0, -3, 2]} intensity={0.3} color="#ffb6a1" />

      <group ref={groupRef}>
        {useCustomModel ? (
          <Suspense fallback={null}>
            <CustomBrainGLB url="/models/brain.glb" wireframe={wireframe} />
          </Suspense>
        ) : (
          <>
            <Hemisphere
              side="left"
              activeLobe={activeLobe}
              wireframe={wireframe}
              onPickLobe={onPickLobe}
            />
            <Hemisphere
              side="right"
              activeLobe={activeLobe}
              wireframe={wireframe}
              onPickLobe={onPickLobe}
            />
            <Cerebellum
              active={activeLobe === 'cerebellum'}
              wireframe={wireframe}
              onClick={() => onPickLobe('cerebellum')}
            />
            <Brainstem
              active={activeLobe === 'brainstem'}
              wireframe={wireframe}
              onClick={() => onPickLobe('brainstem')}
            />
          </>
        )}

        {/* Tumor markers */}
        {showTumors &&
          DEMO_TUMORS.map((t) => <TumorMarker key={t.id} tumor={t} onHover={onTumorHover} />)}
      </group>

      <ContactShadows
        position={[0, -1.3, 0]}
        opacity={0.35}
        scale={6}
        blur={2.4}
        far={2}
        color="#000000"
      />
      <Environment preset="studio" />
    </>
  );
};

/* ============================================================================
 * Main exported component
 * ========================================================================== */
interface BrainViewerProps {
  heightClassName?: string;
}

const LOBE_LABELS: Record<string, string> = {
  frontal: 'Frontal Lobe',
  parietal: 'Parietal Lobe',
  temporal: 'Temporal Lobe',
  occipital: 'Occipital Lobe',
  cerebellum: 'Cerebellum',
  brainstem: 'Brainstem',
};

export const BrainViewer: React.FC<BrainViewerProps> = ({
  heightClassName = 'h-[560px]',
}) => {
  const [activeLobe, setActiveLobe] = useState<string | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [showTumors, setShowTumors] = useState(true);
  const [hoveredTumor, setHoveredTumor] = useState<Tumor | null>(null);
  const [useCustomModel, setUseCustomModel] = useState(false);
  const [modelChecked, setModelChecked] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-detect a user-provided GLB model at /models/brain.glb
  useEffect(() => {
    let cancelled = false;
    fetch('/models/brain.glb', { method: 'HEAD' })
      .then((r) => {
        if (!cancelled && r.ok) setUseCustomModel(true);
      })
      .catch(() => {})
      .finally(() => !cancelled && setModelChecked(true));
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) el.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full rounded-3xl overflow-hidden border border-[#1a1a1a]',
        'bg-gradient-to-br from-[#0a0f1a] via-[#0f1524] to-[#050810] shadow-2xl',
        heightClassName,
      )}
    >
      {/* Grid backdrop */}
      <div
        className="absolute inset-0 opacity-[0.12] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(#4fd1ff33 1px, transparent 1px), linear-gradient(90deg, #4fd1ff33 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Top left: title chip */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur border border-white/10 text-white text-xs font-semibold">
          <Crosshair className="w-3.5 h-3.5 text-[#4fd1ff]" />
          NEURO-3D · Tumor Detection Viewport
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-black/40 backdrop-blur border border-white/10 text-[10px] text-white/70 font-mono">
          {modelChecked
            ? useCustomModel
              ? '● LOADED: /models/brain.glb'
              : '● PROCEDURAL MESH MODE'
            : '● INITIALIZING…'}
        </div>
      </div>

      {/* Top right: control buttons */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2 items-end">
        <div className="flex gap-1.5 p-1 rounded-xl bg-black/50 backdrop-blur border border-white/10">
          <IconBtn
            label={autoRotate ? 'Pause rotation' : 'Auto-rotate'}
            active={autoRotate}
            onClick={() => setAutoRotate((v) => !v)}
          >
            {autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </IconBtn>
          <IconBtn
            label="Toggle wireframe"
            active={wireframe}
            onClick={() => setWireframe((v) => !v)}
          >
            {wireframe ? <Layers className="w-4 h-4" /> : <Boxes className="w-4 h-4" />}
          </IconBtn>
          <IconBtn
            label={showTumors ? 'Hide tumor markers' : 'Show tumor markers'}
            active={showTumors}
            danger
            onClick={() => setShowTumors((v) => !v)}
          >
            {showTumors ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </IconBtn>
          <IconBtn label="Reset view" onClick={() => setActiveLobe(null)}>
            <RotateCw className="w-4 h-4" />
          </IconBtn>
          <IconBtn label="Fullscreen" onClick={toggleFullscreen}>
            <Maximize2 className="w-4 h-4" />
          </IconBtn>
        </div>
      </div>

      {/* Lobe quick-select pills */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-wrap gap-1.5 max-w-[92%] justify-center p-1.5 rounded-2xl bg-black/50 backdrop-blur border border-white/10">
        {Object.keys(LOBE_LABELS).map((k) => (
          <button
            key={k}
            onClick={() => setActiveLobe(activeLobe === k ? null : k)}
            className={cn(
              'px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-all border',
              activeLobe === k
                ? 'text-white border-white/30 shadow-lg'
                : 'text-white/70 border-transparent hover:text-white hover:bg-white/10',
            )}
            style={
              activeLobe === k
                ? {
                    backgroundColor: '#' + LOBE_COLORS[k].getHexString(),
                  }
                : undefined
            }
          >
            <span
              className="inline-block w-2 h-2 rounded-full mr-1.5 align-middle"
              style={{ backgroundColor: '#' + LOBE_COLORS[k].getHexString() }}
            />
            {LOBE_LABELS[k]}
          </button>
        ))}
      </div>

      {/* Tumor info panel */}
      <div className="absolute bottom-24 sm:bottom-20 right-4 z-10 w-64 max-w-[calc(100%-2rem)]">
        <div className="rounded-2xl bg-black/60 backdrop-blur border border-red-500/30 p-3 text-white shadow-xl">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <span className="text-xs font-bold tracking-wide uppercase text-red-300">
              Detected Lesions
            </span>
            <span className="ml-auto text-[10px] font-mono text-white/60">
              {DEMO_TUMORS.length} FOUND
            </span>
          </div>
          <ul className="space-y-1.5">
            {DEMO_TUMORS.map((t) => (
              <li
                key={t.id}
                className="flex items-center gap-2 text-[11px] py-1 px-2 rounded-md bg-white/5"
              >
                <span
                  className={cn(
                    'w-1.5 h-1.5 rounded-full animate-pulse',
                    t.severity === 'high'
                      ? 'bg-red-500'
                      : t.severity === 'medium'
                      ? 'bg-amber-400'
                      : 'bg-yellow-300',
                  )}
                />
                <span className="flex-1 text-white/85">{t.label}</span>
                <span
                  className={cn(
                    'text-[9px] font-bold uppercase px-1.5 py-0.5 rounded',
                    t.severity === 'high'
                      ? 'bg-red-500/20 text-red-300'
                      : t.severity === 'medium'
                      ? 'bg-amber-400/20 text-amber-200'
                      : 'bg-yellow-300/20 text-yellow-200',
                  )}
                >
                  {t.severity}
                </span>
              </li>
            ))}
          </ul>
          {hoveredTumor && (
            <div className="mt-2 pt-2 border-t border-white/10 text-[10px] text-white/70 font-mono">
              ▸ {hoveredTumor.label}
            </div>
          )}
        </div>
      </div>

      {/* Active lobe display */}
      {activeLobe && (
        <div className="absolute top-24 left-4 z-10 max-w-[240px]">
          <div className="rounded-2xl bg-black/60 backdrop-blur border border-white/10 p-3 text-white shadow-xl">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: '#' + LOBE_COLORS[activeLobe].getHexString() }}
              />
              <span className="text-xs font-bold uppercase tracking-wide">
                {LOBE_LABELS[activeLobe]}
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-white/70 leading-relaxed">
              {LOBE_DESCRIPTIONS[activeLobe]}
            </p>
          </div>
        </div>
      )}

      {/* Canvas */}
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.3, 4.2], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense
          fallback={
            <Html center>
              <div className="text-white text-xs font-mono animate-pulse">Loading neural mesh…</div>
            </Html>
          }
        >
          <Scene
            activeLobe={activeLobe}
            onPickLobe={setActiveLobe}
            wireframe={wireframe}
            autoRotate={autoRotate}
            showTumors={showTumors}
            onTumorHover={setHoveredTumor}
            useCustomModel={useCustomModel}
          />
        </Suspense>
        <OrbitControls
          enablePan={false}
          minDistance={2.5}
          maxDistance={7}
          enableDamping
          dampingFactor={0.08}
        />
      </Canvas>
    </div>
  );
};

/* ============================================================================
 * Helpers
 * ========================================================================== */
const LOBE_DESCRIPTIONS: Record<string, string> = {
  frontal: 'Executive function, planning, motor control, and speech production.',
  parietal: 'Somatosensory input, spatial reasoning, and navigation.',
  temporal: 'Auditory processing, memory, and language comprehension.',
  occipital: 'Primary visual cortex — color, motion, and form.',
  cerebellum: 'Balance, coordination, and fine motor precision.',
  brainstem: 'Autonomic control: breathing, heart rate, sleep-wake cycle.',
};

const IconBtn: React.FC<{
  label: string;
  active?: boolean;
  danger?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ label, active, danger, onClick, children }) => (
  <button
    title={label}
    aria-label={label}
    onClick={onClick}
    className={cn(
      'p-2 rounded-lg transition-colors text-white/80 hover:text-white',
      active
        ? danger
          ? 'bg-red-500/30 text-red-200'
          : 'bg-[#4fd1ff]/25 text-[#4fd1ff]'
        : 'hover:bg-white/10',
    )}
  >
    {children}
  </button>
);
