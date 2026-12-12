// ============================================================================
// APEX // Procedural 3D smart-gym machines
// ----------------------------------------------------------------------------
// Every machine is built from primitives with PBR meshPhysicalMaterial.
// To swap in a real model, pass a `glb` url to <Machine> (e.g. "/models/rack.glb"
// placed in /public/models). It is loaded with drei's useGLTF.
// ============================================================================
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, Sparkles, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Shared procedural textures
// ---------------------------------------------------------------------------
let knurlTextureCache = null;
function getKnurlTexture() {
  if (knurlTextureCache) return knurlTextureCache;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#9a9aa2';
  g.fillRect(0, 0, 64, 64);
  g.strokeStyle = '#4b4b52';
  g.lineWidth = 2;
  for (let i = -64; i < 128; i += 8) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i + 64, 64);
    g.stroke();
    g.beginPath();
    g.moveTo(i + 64, 0);
    g.lineTo(i, 64);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 40);
  tex.colorSpace = THREE.SRGBColorSpace;
  knurlTextureCache = tex;
  return tex;
}

let rubberTextureCache = null;
function getRubberTexture() {
  if (rubberTextureCache) return rubberTextureCache;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#7a7a7a';
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 900; i++) {
    const v = 90 + Math.random() * 80;
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(Math.random() * 128, Math.random() * 128, 1.5, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  rubberTextureCache = tex;
  return tex;
}

// ---------------------------------------------------------------------------
// Materials
// ---------------------------------------------------------------------------
export function Steel({ color = '#3f3f46', rough = 0.32 }) {
  return <meshPhysicalMaterial color={color} metalness={0.95} roughness={rough} clearcoat={0.4} clearcoatRoughness={0.25} />;
}
export function Chrome() {
  return <meshPhysicalMaterial color="#d4d4d8" metalness={1} roughness={0.12} clearcoat={1} />;
}
export function Carbon({ color = '#111114' }) {
  return <meshPhysicalMaterial color={color} metalness={0.4} roughness={0.45} clearcoat={0.9} clearcoatRoughness={0.15} />;
}
export function Glow({ color, intensity = 2.5 }) {
  return <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} toneMapped={false} />;
}
function Knurled() {
  const map = useMemo(getKnurlTexture, []);
  return <meshPhysicalMaterial map={map} bumpMap={map} bumpScale={0.6} metalness={0.9} roughness={0.42} />;
}
function Rubber({ color = '#18181b' }) {
  const map = useMemo(getRubberTexture, []);
  return <meshStandardMaterial color={color} roughnessMap={map} roughness={0.9} metalness={0.05} />;
}

// ---------------------------------------------------------------------------
// Live telemetry screen (canvas texture redrawn a few times per second)
// ---------------------------------------------------------------------------
export function TelemetryScreen({ width = 0.6, height = 0.36, title = 'TELEMETRY', value = '0.00', unit = '', color = '#a3e635', active = false, ...props }) {
  const { canvas, texture } = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = Math.round((256 * height) / width);
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    return { canvas: cv, texture: tx };
  }, [width, height]);

  const history = useRef(Array.from({ length: 32 }, () => 0.4 + Math.random() * 0.3));
  const last = useRef(0);

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (t - last.current < (active ? 0.12 : 0.45)) return;
    last.current = t;
    const h = history.current;
    h.shift();
    h.push(Math.min(0.95, Math.max(0.1, h[h.length - 1] + (Math.random() - 0.5) * 0.25)));

    const g = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    g.fillStyle = '#05070a';
    g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,0.06)';
    for (let x = 0; x < W; x += 16) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, H);
      g.stroke();
    }
    g.fillStyle = color;
    g.font = 'bold 18px monospace';
    g.fillText(title, 12, 26);
    g.font = 'bold 40px monospace';
    g.fillText(value, 12, 72);
    const valueWidth = g.measureText(value).width;
    g.font = '16px monospace';
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.fillText(unit, 20 + valueWidth, 72);
    // sparkline
    g.strokeStyle = color;
    g.lineWidth = 3;
    g.beginPath();
    h.forEach((v, i) => {
      const x = 12 + (i / (h.length - 1)) * (W - 24);
      const y = H - 10 - v * (H - 90);
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    });
    g.stroke();
    // status dot
    g.fillStyle = Math.floor(t * 2) % 2 ? color : 'rgba(255,255,255,0.2)';
    g.beginPath();
    g.arc(W - 18, 20, 6, 0, Math.PI * 2);
    g.fill();
    texture.needsUpdate = true;
  });

  return (
    <group {...props}>
      <RoundedBox args={[width + 0.04, height + 0.04, 0.03]} radius={0.012} smoothness={3} position={[0, 0, -0.016]}>
        <Carbon color="#0a0a0c" />
      </RoundedBox>
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Building blocks
// ---------------------------------------------------------------------------
function Plate({ radius = 0.225, thickness = 0.05, color = '#18181b', accent, ...props }) {
  return (
    <group rotation={[0, 0, Math.PI / 2]} {...props}>
      <mesh castShadow>
        <cylinderGeometry args={[radius, radius, thickness, 40]} />
        <Rubber color={color} />
      </mesh>
      {accent && (
        <mesh>
          <torusGeometry args={[radius * 0.72, 0.006, 8, 48]} />
          <Glow color={accent} intensity={1.6} />
        </mesh>
      )}
      <mesh>
        <cylinderGeometry args={[0.03, 0.03, thickness + 0.004, 20]} />
        <Chrome />
      </mesh>
    </group>
  );
}

export function Barbell({ accent, plates = 2, ...props }) {
  const plateSet = Array.from({ length: plates }, (_, i) => i);
  return (
    <group {...props}>
      {/* knurled shaft */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.014, 0.014, 1.31, 24]} />
        <Knurled />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          {/* collar */}
          <mesh position={[s * 0.68, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.035, 0.035, 0.05, 24]} />
            <Chrome />
          </mesh>
          {/* sleeve */}
          <mesh position={[s * 0.92, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 0.42, 24]} />
            <Chrome />
          </mesh>
          {plateSet.map((i) => (
            <Plate key={i} position={[s * (0.74 + i * 0.056), 0, 0]} radius={0.225 - i * 0.02} accent={i === 0 ? accent : undefined} />
          ))}
        </group>
      ))}
    </group>
  );
}

function Upright({ height = 2.4, metal, ...props }) {
  const holes = useMemo(() => Array.from({ length: 22 }, (_, i) => 0.3 + i * 0.09), []);
  return (
    <group {...props}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.076, height, 0.076]} />
        <Steel color={metal} />
      </mesh>
      {holes.map((y) => (
        <mesh key={y} position={[0, y, 0.039]}>
          <circleGeometry args={[0.009, 10]} />
          <meshBasicMaterial color="#050505" />
        </mesh>
      ))}
    </group>
  );
}

// ---------------------------------------------------------------------------
// 1. Modular Biomechanical Power Rack + Olympic Barbell
// ---------------------------------------------------------------------------
export function PowerRack({ accent, accent2, metal, active }) {
  const bar = useRef();
  useFrame((s) => {
    if (!bar.current) return;
    // When focused, the barbell performs slow "reps" on the J-hooks
    const target = active ? 1.35 + Math.sin(s.clock.elapsedTime * 1.4) * 0.35 : 1.45;
    bar.current.position.y = THREE.MathUtils.lerp(bar.current.position.y, target, 0.08);
  });
  const W = 1.22;
  const D = 1.2;
  return (
    <group>
      {/* platform */}
      <mesh position={[0, 0.025, 0]} receiveShadow>
        <boxGeometry args={[2.6, 0.05, 2.2]} />
        <Rubber color="#141416" />
      </mesh>
      <mesh position={[0, 0.052, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.0, 2.1]} />
        <meshPhysicalMaterial color="#5b4636" roughness={0.55} clearcoat={0.5} />
      </mesh>
      {/* uprights */}
      {[
        [-W / 2, -D / 2],
        [W / 2, -D / 2],
        [-W / 2, D / 2],
        [W / 2, D / 2],
      ].map(([x, z]) => (
        <Upright key={`${x}${z}`} position={[x, 0.05, z]} metal={metal} />
      ))}
      {/* top & base crossmembers */}
      {[2.43, 0.12].map((y) =>
        [-D / 2, D / 2].map((z) => (
          <mesh key={`${y}${z}`} position={[0, y, z]} castShadow>
            <boxGeometry args={[W + 0.08, 0.076, 0.076]} />
            <Steel color={metal} />
          </mesh>
        ))
      )}
      {[-W / 2, W / 2].map((x) => (
        <mesh key={x} position={[x, 2.43, 0]} castShadow>
          <boxGeometry args={[0.076, 0.076, D + 0.08]} />
          <Steel color={metal} />
        </mesh>
      ))}
      {/* pull-up bar */}
      <mesh position={[0, 2.48, D / 2 + 0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.016, 0.016, W + 0.2, 20]} />
        <Knurled />
      </mesh>
      {/* accent light strips */}
      {[-W / 2, W / 2].map((x) => (
        <mesh key={x} position={[x + Math.sign(x) * 0.04, 1.3, D / 2]}>
          <boxGeometry args={[0.006, 2.0, 0.02]} />
          <Glow color={accent} intensity={active ? 4 : 1.6} />
        </mesh>
      ))}
      {/* J-hooks */}
      {[-W / 2, W / 2].map((x) => (
        <mesh key={x} position={[x, 1.38, D / 2 + 0.07]}>
          <boxGeometry args={[0.09, 0.09, 0.1]} />
          <Steel color="#18181b" />
        </mesh>
      ))}
      {/* spotter arms */}
      {[-W / 2, W / 2].map((x) => (
        <mesh key={x} position={[x, 0.85, 0]} castShadow>
          <boxGeometry args={[0.06, 0.05, D + 0.5]} />
          <Steel color="#27272a" />
        </mesh>
      ))}
      {/* flat bench */}
      <group position={[0, 0, -0.05]}>
        <RoundedBox args={[0.3, 0.08, 1.15]} radius={0.03} position={[0, 0.46, 0]} castShadow>
          <meshPhysicalMaterial color="#111" roughness={0.6} sheen={1} sheenColor="#333" />
        </RoundedBox>
        {[-0.45, 0.45].map((z) => (
          <mesh key={z} position={[0, 0.23, z]}>
            <boxGeometry args={[0.06, 0.42, 0.06]} />
            <Steel color={metal} />
          </mesh>
        ))}
      </group>
      {/* barbell */}
      <group ref={bar} position={[0, 1.45, D / 2 + 0.07]}>
        <Barbell accent={accent} plates={3} />
      </group>
      {/* VBT telemetry display on upright */}
      <TelemetryScreen position={[W / 2 + 0.36, 1.75, D / 2 + 0.05]} rotation={[0, -0.4, 0]} title="VBT · BAR SPEED" value="0.45" unit="m/s" color={accent2} active={active} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// 2. AI Cable Crossover Station
// ---------------------------------------------------------------------------
function WeightStack({ accent, active, ...props }) {
  const pin = useRef();
  const top = useRef();
  useFrame((s) => {
    if (!top.current) return;
    const y = active ? Math.max(0, Math.sin(s.clock.elapsedTime * 1.6)) * 0.35 : 0;
    top.current.position.y = THREE.MathUtils.lerp(top.current.position.y, 0.95 + y, 0.12);
    if (pin.current) pin.current.material.emissiveIntensity = active ? 3 + Math.sin(s.clock.elapsedTime * 6) : 1.2;
  });
  const plates = useMemo(() => Array.from({ length: 16 }, (_, i) => i), []);
  return (
    <group {...props}>
      {plates.slice(0, 10).map((i) => (
        <mesh key={i} position={[0, 0.2 + i * 0.05, 0]} castShadow>
          <boxGeometry args={[0.22, 0.042, 0.14]} />
          <Steel color="#1c1c20" rough={0.5} />
        </mesh>
      ))}
      <group ref={top} position={[0, 0.95, 0]}>
        {plates.slice(10).map((i) => (
          <mesh key={i} position={[0, (i - 10) * 0.05, 0]} castShadow>
            <boxGeometry args={[0.22, 0.042, 0.14]} />
            <Steel color="#1c1c20" rough={0.5} />
          </mesh>
        ))}
      </group>
      <mesh ref={pin} position={[0.12, 0.62, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.08, 10]} />
        <Glow color={accent} />
      </mesh>
      {/* guide rods */}
      {[-0.07, 0.07].map((x) => (
        <mesh key={x} position={[x, 1.1, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 1.9, 10]} />
          <Chrome />
        </mesh>
      ))}
    </group>
  );
}

export function CableStation({ accent, accent2, metal, active }) {
  const handles = useRef([]);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    handles.current.forEach((h, i) => {
      if (!h) return;
      const side = i === 0 ? -1 : 1;
      const fly = active ? (Math.sin(t * 1.6) + 1) / 2 : 0;
      h.position.x = THREE.MathUtils.lerp(h.position.x, side * (1.15 - fly * 0.85), 0.1);
      h.position.z = THREE.MathUtils.lerp(h.position.z, 0.3 + fly * 0.55, 0.1);
    });
  });
  const span = 2.7;
  return (
    <group>
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[3.4, 0.04, 1.8]} />
        <Rubber color="#141416" />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (span / 2), 0, -0.2]}>
          {/* tower */}
          <mesh position={[0, 1.25, -0.12]} castShadow>
            <boxGeometry args={[0.38, 2.5, 0.08]} />
            <Carbon />
          </mesh>
          {[-0.17, 0.17].map((x) => (
            <mesh key={x} position={[x, 1.25, 0]} castShadow>
              <boxGeometry args={[0.06, 2.5, 0.2]} />
              <Steel color={metal} />
            </mesh>
          ))}
          <WeightStack accent={accent} active={active} position={[0, 0, 0]} />
          {/* adjustable pulley carriage */}
          <mesh position={[side * -0.22, 1.8, 0.12]}>
            <boxGeometry args={[0.1, 0.18, 0.12]} />
            <Steel color="#18181b" />
          </mesh>
          <mesh position={[side * -0.28, 1.8, 0.2]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.05, 0.012, 10, 24]} />
            <Chrome />
          </mesh>
          {/* glow strip */}
          <mesh position={[0, 1.25, 0.11]}>
            <boxGeometry args={[0.012, 2.3, 0.01]} />
            <Glow color={accent2} intensity={active ? 3.5 : 1.3} />
          </mesh>
        </group>
      ))}
      {/* top beam with AI form camera + screen */}
      <mesh position={[0, 2.52, -0.2]} castShadow>
        <boxGeometry args={[span + 0.3, 0.12, 0.22]} />
        <Steel color={metal} />
      </mesh>
      <mesh position={[0, 2.42, -0.06]}>
        <sphereGeometry args={[0.05, 20, 20]} />
        <meshPhysicalMaterial color="#000" metalness={0.2} roughness={0.05} clearcoat={1} />
      </mesh>
      <mesh position={[0, 2.42, -0.012]}>
        <ringGeometry args={[0.03, 0.04, 24]} />
        <Glow color={accent2} intensity={3} />
      </mesh>
      <TelemetryScreen position={[0, 2.0, -0.06]} width={0.8} height={0.42} title="AI FORM SCORE" value="94" unit="%" color={accent} active={active} />
      {/* handles + cables */}
      {[-1, 1].map((side, i) => (
        <group key={side} ref={(el) => (handles.current[i] = el)} position={[side * 1.15, 1.2, 0.3]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.018, 0.018, 0.14, 12]} />
            <Rubber color="#0f0f10" />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <torusGeometry args={[0.07, 0.008, 8, 20, Math.PI]} />
            <Chrome />
          </mesh>
        </group>
      ))}
      <CableLines handles={handles} span={span} accent2={accent2} />
    </group>
  );
}

function CableLines({ handles, span, accent2 }) {
  const geos = useMemo(() => [new THREE.BufferGeometry(), new THREE.BufferGeometry()], []);
  const arr = useMemo(() => [new Float32Array(6), new Float32Array(6)], []);
  useEffect(() => {
    geos.forEach((g, i) => g.setAttribute('position', new THREE.BufferAttribute(arr[i], 3)));
    return () => geos.forEach((g) => g.dispose());
  }, [geos, arr]);
  useFrame(() => {
    [-1, 1].forEach((side, i) => {
      const h = handles.current[i];
      if (!h) return;
      const a = arr[i];
      a[0] = side * (span / 2 - 0.28);
      a[1] = 1.8;
      a[2] = 0.0;
      a[3] = h.position.x;
      a[4] = h.position.y + 0.12;
      a[5] = h.position.z;
      geos[i].attributes.position.needsUpdate = true;
    });
  });
  return geos.map((g, i) => (
    <lineSegments key={i} geometry={g}>
      <lineBasicMaterial color={accent2} />
    </lineSegments>
  ));
}

// ---------------------------------------------------------------------------
// 3. Smart Dumbbell / Kettlebell Rack
// ---------------------------------------------------------------------------
function Dumbbell({ size = 1, accent, ...props }) {
  const r = 0.05 + size * 0.018;
  const len = 0.05 + size * 0.02;
  return (
    <group {...props}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.016, 0.016, 0.16, 12]} />
        <Knurled />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * (0.08 + len / 2), 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[r, r, len, 6]} />
            <Rubber color="#121214" />
          </mesh>
          <mesh position={[s * (0.08 + len + 0.001), 0, 0]} rotation={[0, 0, (s * Math.PI) / 2]}>
            <circleGeometry args={[r * 0.5, 6]} />
            <Glow color={accent} intensity={1.2} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Kettlebell({ size = 1, accent, ...props }) {
  const r = 0.09 + size * 0.015;
  return (
    <group {...props}>
      <mesh position={[0, r, 0]} castShadow>
        <sphereGeometry args={[r, 28, 20]} />
        <meshPhysicalMaterial color="#1a1a1d" metalness={0.6} roughness={0.35} clearcoat={0.6} />
      </mesh>
      <mesh position={[0, r * 1.95, 0]}>
        <torusGeometry args={[r * 0.55, 0.016, 10, 24, Math.PI]} />
        <Steel color="#3a3a3f" />
      </mesh>
      <mesh position={[0, r, r * 0.98]}>
        <circleGeometry args={[r * 0.3, 20]} />
        <Glow color={accent} intensity={1.4} />
      </mesh>
    </group>
  );
}

export function DumbbellRack({ accent, accent2, metal, active }) {
  const lifted = useRef();
  useFrame((s) => {
    if (!lifted.current) return;
    const t = s.clock.elapsedTime;
    const y = active ? 1.55 + Math.sin(t * 1.5) * 0.35 : 0.93;
    lifted.current.position.y = THREE.MathUtils.lerp(lifted.current.position.y, y, 0.08);
    lifted.current.rotation.y = active ? Math.sin(t * 0.8) * 0.3 : 0;
  });
  const sizes = [1, 2, 3, 4, 5, 6];
  return (
    <group>
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[3.0, 0.04, 1.3]} />
        <Rubber color="#141416" />
      </mesh>
      {/* frame */}
      {[-1.25, 0, 1.25].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.45, -0.1]} rotation={[0.25, 0, 0]} castShadow>
            <boxGeometry args={[0.07, 0.95, 0.07]} />
            <Steel color={metal} />
          </mesh>
          <mesh position={[0, 0.45, 0.2]} castShadow>
            <boxGeometry args={[0.07, 0.9, 0.07]} />
            <Steel color={metal} />
          </mesh>
        </group>
      ))}
      {/* two angled shelves */}
      {[
        [0.55, 0.2, 0.15],
        [0.88, -0.12, 0.3],
      ].map(([y, z, tilt], i) => (
        <group key={i} position={[0, y, z]} rotation={[tilt, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.7, 0.03, 0.34]} />
            <Steel color="#202024" />
          </mesh>
          <mesh position={[0, 0.02, 0.17]}>
            <boxGeometry args={[2.7, 0.01, 0.012]} />
            <Glow color={i ? accent2 : accent} intensity={active ? 3 : 1.2} />
          </mesh>
          {sizes.map((sz, k) => (
            <Dumbbell key={k} size={sz + i * 2} accent={accent} position={[-1.12 + k * 0.45, 0.1, 0]} />
          ))}
        </group>
      ))}
      {/* top tray of kettlebells */}
      <mesh position={[0, 1.15, -0.3]} castShadow>
        <boxGeometry args={[2.7, 0.03, 0.3]} />
        <Steel color="#202024" />
      </mesh>
      {[0, 1, 2, 3, 4].map((k) => (
        <Kettlebell key={k} size={k} accent={accent2} position={[-1.0 + k * 0.5, 1.165, -0.3]} />
      ))}
      {/* lifted dumbbell (demo rep) */}
      <group ref={lifted} position={[1.75, 0.93, 0.5]} rotation={[0, 0, Math.PI / 2]}>
        <Dumbbell size={4} accent={accent} />
      </group>
      <TelemetryScreen position={[-1.85, 1.2, 0.2]} rotation={[0, 0.45, 0]} title="NFC REP TRACK" value="12" unit="reps" color={accent} active={active} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// 4. Recovery Cryo-Pod
// ---------------------------------------------------------------------------
export function CryoPod({ accent, accent2, metal, active }) {
  const ring = useRef();
  const door = useRef();
  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    if (ring.current) {
      ring.current.position.y = 0.6 + ((t * 0.5) % 1) * 1.3;
      ring.current.material.opacity = 0.4 + Math.sin(t * 3) * 0.2;
    }
    if (door.current) door.current.rotation.y = THREE.MathUtils.lerp(door.current.rotation.y, active ? -1.1 : 0, Math.min(1, dt * 3));
  });
  return (
    <group>
      {/* base */}
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.72, 0.8, 0.3, 48]} />
        <Carbon />
      </mesh>
      <mesh position={[0, 0.31, 0]}>
        <torusGeometry args={[0.68, 0.012, 10, 64]} />
        <Glow color={accent2} intensity={2.5} />
      </mesh>
      {/* inner chamber */}
      <mesh position={[0, 1.25, 0]}>
        <cylinderGeometry args={[0.52, 0.52, 1.8, 40, 1, true]} />
        <meshPhysicalMaterial color={accent2} emissive={accent2} emissiveIntensity={0.25} side={THREE.BackSide} roughness={0.3} metalness={0.2} />
      </mesh>
      {/* glass shell back half */}
      <mesh position={[0, 1.25, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 1.8, 48, 1, true, Math.PI * 0.5, Math.PI]} />
        <Steel color={metal} rough={0.2} />
      </mesh>
      {/* glass door front half (hinged) */}
      <group ref={door} position={[0.6, 1.25, 0]}>
        <mesh position={[-0.6, 0, 0]}>
          <cylinderGeometry args={[0.6, 0.6, 1.8, 48, 1, true, -Math.PI * 0.5, Math.PI]} />
          <meshPhysicalMaterial color="#cfefff" transparent opacity={0.22} roughness={0.05} metalness={0.1} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
      {/* top cap */}
      <mesh position={[0, 2.25, 0]} castShadow>
        <cylinderGeometry args={[0.66, 0.6, 0.22, 48]} />
        <Carbon />
      </mesh>
      <mesh position={[0, 2.37, 0]}>
        <torusGeometry args={[0.5, 0.01, 10, 64]} />
        <Glow color={accent} intensity={2} />
      </mesh>
      {/* scanning ring */}
      <mesh ref={ring} rotation={[Math.PI / 2, 0, 0]} position={[0, 1, 0]}>
        <torusGeometry args={[0.54, 0.008, 8, 64]} />
        <meshBasicMaterial color={accent2} transparent opacity={0.5} toneMapped={false} />
      </mesh>
      {/* cold mist */}
      <Sparkles count={active ? 80 : 40} scale={[0.9, 1.6, 0.9]} position={[0, 1.2, 0]} size={2.5} speed={0.4} color={accent2} />
      {/* side console */}
      <mesh position={[0.95, 0.6, 0.1]} castShadow>
        <boxGeometry args={[0.18, 1.2, 0.18]} />
        <Steel color={metal} />
      </mesh>
      <TelemetryScreen position={[0.95, 1.4, 0.15]} rotation={[0, -0.35, 0]} width={0.5} height={0.32} title="CHAMBER" value="-110" unit="°C" color={accent2} active={active} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// GLB swap support
// ---------------------------------------------------------------------------
function GLBModel({ url, scale = 1 }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);
  return <primitive object={cloned} scale={scale} />;
}

const PROCEDURAL = { rack: PowerRack, cable: CableStation, dumbbell: DumbbellRack, cryo: CryoPod };

/**
 * <Machine type="rack" glb="/models/rack.glb" />
 * Renders the procedural machine, or the GLB model if `glb` is provided.
 */
export function Machine({ type, glb, glbScale = 1, position, rotation, active, dimmed, onSelect, colors }) {
  const group = useRef();
  const halo = useRef();
  const [hovered, setHovered] = useState(false);
  const Procedural = PROCEDURAL[type];

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  useFrame((s) => {
    if (halo.current) {
      const target = active ? 1 : hovered ? 0.5 : 0.12;
      const m = halo.current.material;
      m.opacity = THREE.MathUtils.lerp(m.opacity, target * (0.75 + Math.sin(s.clock.elapsedTime * 3) * 0.25), 0.1);
    }
    if (group.current) {
      const sc = THREE.MathUtils.lerp(group.current.scale.x, dimmed ? 0.94 : 1, 0.08);
      group.current.scale.setScalar(sc);
    }
  });

  const props = { accent: colors.accent, accent2: colors.accent2, metal: colors.metal, active };

  return (
    <group position={position} rotation={rotation}>
      {/* floor halo */}
      <mesh ref={halo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
        <ringGeometry args={[1.75, 1.82, 96]} />
        <meshBasicMaterial color={colors.accent} transparent opacity={0.1} toneMapped={false} />
      </mesh>
      <group
        ref={group}
        onClick={(e) => {
          e.stopPropagation();
          onSelect?.();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        {glb ? (
          <Suspense fallback={<Procedural {...props} />}>
            <GLBModel url={glb} scale={glbScale} />
          </Suspense>
        ) : (
          <Procedural {...props} />
        )}
      </group>
    </group>
  );
}
