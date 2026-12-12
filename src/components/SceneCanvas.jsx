// ============================================================================
// APEX // Pinned, scroll-driven 3D biomechanics stage
// - GSAP ScrollTrigger maps scroll progress -> camera path (hero -> machine tour)
// - Muscle-group selection overrides the path and orbits to the matching machine
// - Theme changes lerp scene background, fog and light colours
// ============================================================================
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Html, Grid } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Machine } from './GymEquipment3D.jsx';
import { MUSCLE_GROUPS } from '../data/gymData.js';
import { useTheme } from '../lib/theme.jsx';

gsap.registerPlugin(ScrollTrigger);

const RADIUS = 4.4;

// Machine layout around the stage. Each machine faces outward (+z local).
// Optional: set `glb: '/models/rack.glb'` to load a real model instead.
export const MACHINES = [
  { id: 'rack', name: 'Biomechanical Power Rack', angle: 0, glb: null },
  { id: 'cable', name: 'AI Cable Crossover', angle: Math.PI / 2, glb: null },
  { id: 'dumbbell', name: 'Smart Dumbbell Rack', angle: Math.PI, glb: null },
  { id: 'cryo', name: 'Recovery Cryo-Pod', angle: (3 * Math.PI) / 2, glb: null },
];

// Per-muscle camera framing around the selected machine.
const VIEW = {
  chest: { offset: 0.5, height: 2.3, dist: 5.8, look: 1.1 },
  back: { offset: 0.1, height: 2.1, dist: 6.4, look: 1.4 },
  legs: { offset: -0.25, height: 1.7, dist: 6.0, look: 1.1 },
  shoulders: { offset: 0.3, height: 2.0, dist: 5.8, look: 1.1 },
  core: { offset: 0.45, height: 1.6, dist: 5.8, look: 1.2 },
  recovery: { offset: 0.2, height: 2.3, dist: 6.6, look: 1.3 },
};

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const angleLerp = (a, b, t) => {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
};

// ---------------------------------------------------------------------------
function ThemeRig() {
  const { theme } = useTheme();
  const { scene, gl } = useThree();
  const amb = useRef();
  const key = useRef();
  const rim = useRef();
  const fill = useRef();
  const target = useMemo(() => ({ bg: new THREE.Color(), key: new THREE.Color(), rim: new THREE.Color(), fill: new THREE.Color() }), []);

  useEffect(() => {
    if (!scene.background) scene.background = new THREE.Color(theme.scene.background);
    if (!scene.fog) scene.fog = new THREE.Fog(theme.scene.fog, 12, 30);
  }, [scene, theme]);

  useFrame((_, dt) => {
    const s = theme.scene;
    const k = Math.min(1, dt * 3);
    target.bg.set(s.background);
    target.key.set(s.key);
    target.rim.set(s.rim);
    target.fill.set(s.fill);
    scene.background.lerp(target.bg, k);
    scene.fog.color.copy(scene.background);
    if (amb.current) amb.current.intensity = THREE.MathUtils.lerp(amb.current.intensity, s.ambient, k);
    if (key.current) key.current.color.lerp(target.key, k);
    if (rim.current) rim.current.color.lerp(target.rim, k);
    if (fill.current) fill.current.color.lerp(target.fill, k);
    gl.toneMappingExposure = THREE.MathUtils.lerp(gl.toneMappingExposure, s.exposure, k);
  });

  return (
    <>
      <ambientLight ref={amb} intensity={0.25} />
      <directionalLight
        ref={key}
        position={[6, 10, 6]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0004}
      />
      <pointLight ref={rim} position={[-6, 4, -6]} intensity={40} distance={20} />
      <pointLight ref={fill} position={[6, 2.5, -4]} intensity={25} distance={18} />
      <Environment resolution={256} key={theme.id}>
        <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 4, 1]} />
        <Lightformer form="rect" intensity={2.5} color={theme.scene.accent} position={[-8, 2, 0]} rotation-y={Math.PI / 2} scale={[10, 1.2, 1]} />
        <Lightformer form="rect" intensity={2.5} color={theme.scene.accent2} position={[8, 2, 0]} rotation-y={-Math.PI / 2} scale={[10, 1.2, 1]} />
        <Lightformer form="ring" intensity={2} color="#ffffff" position={[0, 3, 9]} scale={4} />
      </Environment>
    </>
  );
}

// ---------------------------------------------------------------------------
function CameraRig({ progress, selected, onTourChange }) {
  const { camera, size } = useThree();
  const look = useRef(new THREE.Vector3(0, 1, 0));
  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredLook = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const lastTour = useRef(-1);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const p = progress.current;
    const wide = size.width > 900;

    if (selected) {
      const muscle = MUSCLE_GROUPS.find((m) => m.id === selected);
      const machine = MACHINES.find((m) => m.id === muscle.machine);
      const v = VIEW[selected];
      const a = machine.angle + v.offset + Math.sin(t * 0.25) * 0.06;
      const mx = Math.sin(machine.angle) * RADIUS;
      const mz = Math.cos(machine.angle) * RADIUS;
      desiredPos.set(mx + Math.sin(a) * v.dist, v.height, mz + Math.cos(a) * v.dist);
      // aim between the machine and its floating callout
      desiredLook.set(mx + Math.cos(machine.angle) * 0.9, v.look, mz - Math.sin(machine.angle) * 0.9);
    } else {
      // Hero: slow wide orbit. Tour: step through machines with scroll.
      const heroA = t * 0.05 + p * 2;
      const heroPos = tmp.set(Math.sin(heroA) * 15.5, 6.4, Math.cos(heroA) * 15.5).clone();
      const heroLook = new THREE.Vector3(0, 1, 0);
      if (wide) {
        // shift subject to the right half so hero copy stays readable
        const right = new THREE.Vector3().subVectors(heroLook, heroPos).cross(camera.up).normalize();
        heroLook.addScaledVector(right, -5.2);
      }

      const tourT = Math.min(1, Math.max(0, (p - 0.3) / 0.65)) * (MACHINES.length - 1);
      const i0 = Math.floor(tourT);
      const i1 = Math.min(MACHINES.length - 1, i0 + 1);
      const f = smooth(0.25, 0.75, tourT - i0);
      const ang = angleLerp(MACHINES[i0].angle, MACHINES[i1].angle, f);
      const swing = Math.sin(t * 0.3) * 0.08;
      const tourPos = new THREE.Vector3(Math.sin(ang + 0.25 + swing) * (RADIUS + 6.2), 2.8, Math.cos(ang + 0.25 + swing) * (RADIUS + 6.2));
      const tourLook = new THREE.Vector3(Math.sin(ang) * RADIUS, 1.2, Math.cos(ang) * RADIUS);
      if (wide) {
        const right = new THREE.Vector3().subVectors(tourLook, tourPos).cross(camera.up).normalize();
        tourLook.addScaledVector(right, -1.8);
      }

      const w = smooth(0.12, 0.32, p);
      desiredPos.copy(heroPos).lerp(tourPos, w);
      desiredLook.copy(heroLook).lerp(tourLook, w);

      const idx = w > 0.6 ? Math.round(tourT) : -1;
      if (idx !== lastTour.current) {
        lastTour.current = idx;
        onTourChange?.(idx >= 0 ? MACHINES[idx].id : null);
      }
    }

    const k = 1 - Math.pow(0.02, dt); // frame-rate independent damping
    camera.position.lerp(desiredPos, k);
    look.current.lerp(desiredLook, k);
    camera.lookAt(look.current);
  });

  return null;
}

// ---------------------------------------------------------------------------
function Callout({ muscleId, onClose }) {
  const muscle = MUSCLE_GROUPS.find((m) => m.id === muscleId);
  const machine = MACHINES.find((m) => m.id === muscle.machine);
  // Float the callout beside the machine (perpendicular to its facing direction)
  const side = 1.9;
  const pos = [
    Math.sin(machine.angle) * RADIUS + Math.cos(machine.angle) * side,
    1.9,
    Math.cos(machine.angle) * RADIUS - Math.sin(machine.angle) * side,
  ];
  return (
    <Html position={pos} center zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
      <div className="pointer-events-auto w-[260px] rounded-xl border border-volt/50 bg-bg/90 p-4 text-left shadow-2xl backdrop-blur-md md:w-[300px]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-volt">{muscle.label} · Biomechanics</p>
            <p className="mt-1 font-display text-lg font-bold uppercase leading-tight text-ink">{muscle.machineName}</p>
          </div>
          <button onClick={onClose} className="rounded-md border border-line px-2 py-0.5 text-xs text-mute hover:text-ink" aria-label="Close callout">
            ✕
          </button>
        </div>
        <p className="mt-3 font-mono text-[11px] text-cyan">{muscle.telemetry}</p>
        <p className="mt-2 text-xs text-mute">
          <span className="font-semibold text-ink">Load spec:</span> {muscle.load}
        </p>
        <ul className="mt-2 space-y-1">
          {muscle.cues.map((c) => (
            <li key={c} className="flex gap-2 text-xs text-ink">
              <span className="text-volt">▸</span>
              {c}
            </li>
          ))}
        </ul>
      </div>
    </Html>
  );
}

function TourLabel({ machineId }) {
  const machine = MACHINES.find((m) => m.id === machineId);
  if (!machine) return null;
  const pos = [Math.sin(machine.angle) * RADIUS, 2.95, Math.cos(machine.angle) * RADIUS];
  return (
    <Html position={pos} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
      <div className="whitespace-nowrap rounded-full border border-cyan/60 bg-bg/80 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-cyan backdrop-blur">
        ● {machine.name}
      </div>
    </Html>
  );
}

// ---------------------------------------------------------------------------
function Stage({ progress, selected, onSelect, tourMachine, onTourChange }) {
  const { theme } = useTheme();
  const colors = { accent: theme.scene.accent, accent2: theme.scene.accent2, metal: theme.scene.metal };
  const focusMachine = selected ? MUSCLE_GROUPS.find((m) => m.id === selected)?.machine : tourMachine;

  return (
    <>
      <ThemeRig />
      <CameraRig progress={progress} selected={selected} onTourChange={onTourChange} />

      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[30, 64]} />
        <meshStandardMaterial color={theme.scene.floor} roughness={0.85} metalness={0.15} envMapIntensity={0.4} />
      </mesh>
      <Grid
        position={[0, 0.003, 0]}
        args={[40, 40]}
        cellSize={0.5}
        cellThickness={0.6}
        cellColor={theme.scene.metal}
        sectionSize={2.5}
        sectionThickness={1}
        sectionColor={theme.scene.accent}
        fadeDistance={26}
        fadeStrength={1.5}
        infiniteGrid
      />
      {/* centre telemetry plinth */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.2, 1.26, 96]} />
        <meshBasicMaterial color={theme.scene.accent2} toneMapped={false} />
      </mesh>

      {MACHINES.map((m) => {
        const muscleForMachine = MUSCLE_GROUPS.find((g) => g.machine === m.id);
        return (
          <Machine
            key={m.id}
            type={m.id}
            glb={m.glb}
            position={[Math.sin(m.angle) * RADIUS, 0, Math.cos(m.angle) * RADIUS]}
            rotation={[0, m.angle, 0]}
            active={focusMachine === m.id}
            dimmed={!!focusMachine && focusMachine !== m.id}
            colors={colors}
            onSelect={() => onSelect(muscleForMachine.id)}
          />
        );
      })}

      {selected ? <Callout muscleId={selected} onClose={() => onSelect(null)} /> : tourMachine && <TourLabel machineId={tourMachine} />}
    </>
  );
}

// ---------------------------------------------------------------------------
export default function SceneCanvas({ triggerRef, selected, onSelect, onTourChange }) {
  const progress = useRef(0);
  const holder = useRef();
  const [tourMachine, setTourMachine] = useState(null);
  const [inView, setInView] = useState(true);

  // Scroll progress across the pinned hero + stage wrapper
  useEffect(() => {
    if (!triggerRef?.current) return undefined;
    const st = ScrollTrigger.create({
      trigger: triggerRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        progress.current = self.progress;
      },
    });
    return () => st.kill();
  }, [triggerRef]);

  // Stop rendering when the stage is scrolled out of view
  useEffect(() => {
    if (!holder.current) return undefined;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    io.observe(holder.current);
    return () => io.disconnect();
  }, []);

  const handleTour = (id) => {
    setTourMachine(id);
    onTourChange?.(id);
  };

  return (
    <div ref={holder} className="h-full w-full">
      <Canvas
        shadows
        dpr={[1, 1.6]}
        frameloop={inView ? 'always' : 'never'}
        camera={{ position: [0, 5.2, 12], fov: 42, near: 0.1, far: 80 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, powerPreference: 'high-performance' }}
        onPointerMissed={() => selected && onSelect(null)}
      >
        <Stage progress={progress} selected={selected} onSelect={onSelect} tourMachine={tourMachine} onTourChange={handleTour} />
      </Canvas>
    </div>
  );
}
