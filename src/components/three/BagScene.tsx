"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  OrbitControls,
  PerformanceMonitor,
} from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { createCrochetMaps } from "./crochet";

/**
 * Bolsa 3D — APROXIMAÇÃO feita por código a partir da foto da "Branca perolada".
 * Não é escaneamento da peça real (ver docs/cena-3d.md para o caminho até o modelo real).
 */

const W = 1.6; // largura
const H = 1.15; // altura
const D = 0.5; // profundidade

function usePillowGeometry() {
  return useMemo(() => {
    const g = new THREE.BoxGeometry(W, H, D, 72, 52, 18);
    const p = g.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const nx = v.x / (W / 2);
      const ny = v.y / (H / 2);
      // pouch macio: achata a profundidade nas bordas e afunila de leve no topo
      const soft = (1 - Math.pow(Math.abs(nx), 4) * 0.7) * (1 - Math.pow(Math.max(0, ny), 6) * 0.55);
      v.z *= Math.max(0.12, soft);
      v.x *= 1 - Math.max(0, ny) * 0.05;
      // base arredondada
      if (ny < -0.85) v.x *= 1 - (Math.abs(ny) - 0.85) * 0.35;
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    g.setAttribute("uv1", g.attributes.uv); // aoMap usa o 2º canal de UV
    return g;
  }, []);
}

function Chain({ onSelect }: { onSelect: () => void }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const { curve, count } = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-W / 2 + 0.06, H / 2 - 0.02, 0),
      new THREE.Vector3(-0.62, H / 2 + 0.55, 0.12),
      new THREE.Vector3(-0.2, H / 2 + 0.95, 0.05),
      new THREE.Vector3(0.25, H / 2 + 0.98, -0.04),
      new THREE.Vector3(0.65, H / 2 + 0.6, -0.1),
      new THREE.Vector3(W / 2 - 0.06, H / 2 - 0.02, 0),
    ]);
    return { curve: c, count: Math.round(c.getLength() / 0.045) };
  }, []);

  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const up = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const pos = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      o.position.copy(pos);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tan);
      // elos alternados giram 90° no próprio eixo
      if (i % 2) o.rotateX(Math.PI / 2);
      o.rotateOnAxis(up, 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [curve, count]);

  const yarn = useMemo(() => new THREE.TubeGeometry(curve, 160, 0.012, 8, false), [curve]);

  return (
    <group onClick={(e) => (e.stopPropagation(), onSelect())}>
      <instancedMesh ref={ref} args={[undefined, undefined, count]} castShadow>
        <torusGeometry args={[0.028, 0.0075, 8, 18]} />
        <meshStandardMaterial color="#d8b46a" metalness={1} roughness={0.22} />
      </instancedMesh>
      {/* fio branco entrelaçado na corrente, como na foto */}
      <mesh geometry={yarn}>
        <meshStandardMaterial color="#f3ecdf" roughness={0.85} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (W / 2 - 0.06), H / 2 + 0.01, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.05, 0.011, 10, 24]} />
          <meshStandardMaterial color="#d8b46a" metalness={1} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

function Bag({ onSelect, intro }: { onSelect: () => void; intro: boolean }) {
  const geo = usePillowGeometry();
  const maps = useMemo(() => createCrochetMaps({ base: [252, 248, 238] }), []);
  const rimMaps = useMemo(() => createCrochetMaps({ size: 128, base: [250, 245, 234] }), []);
  useMemo(() => {
    maps.map.repeat.set(2.6, 2.2);
    maps.normalMap.repeat.copy(maps.map.repeat);
    maps.aoMap.repeat.copy(maps.map.repeat);
    rimMaps.normalMap.repeat.set(30, 1);
    rimMaps.map.repeat.set(30, 1);
  }, [maps, rimMaps]);

  const rim = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const n = 64;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * (W / 2) * 0.95, H / 2 - 0.01, Math.sin(a) * D * 0.09));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 128, 0.035, 10, true);
  }, []);

  const group = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    document.body.style.cursor = hover ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover]);

  // entrada cinematográfica: sobe, gira meia volta e assenta
  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    if (!intro) {
      g.scale.setScalar(1);
      return;
    }
    if (start.current === null) start.current = clock.elapsedTime;
    const t = Math.min(1, (clock.elapsedTime - start.current) / 2.6);
    const e = 1 - Math.pow(1 - t, 4);
    g.position.y = -0.9 * (1 - e);
    g.rotation.y = -Math.PI * 0.9 * (1 - e);
    g.scale.setScalar(0.82 + 0.18 * e);
  });

  return (
    <group ref={group}>
      <Float speed={1.4} rotationIntensity={0.18} floatIntensity={0.35} floatingRange={[-0.04, 0.06]}>
        <group
          onClick={(e) => (e.stopPropagation(), onSelect())}
          onPointerOver={(e) => (e.stopPropagation(), setHover(true))}
          onPointerOut={() => setHover(false)}
        >
          <mesh geometry={geo} castShadow receiveShadow>
            <meshPhysicalMaterial
              map={maps.map}
              normalMap={maps.normalMap}
              normalScale={new THREE.Vector2(1.2, 1.2)}
              aoMap={maps.aoMap}
              aoMapIntensity={0.6}
              roughness={0.62}
              sheen={1}
              sheenRoughness={0.35}
              sheenColor="#fff6ea"
              clearcoat={0.08}
              clearcoatRoughness={0.6}
            />
          </mesh>
          <mesh geometry={rim} castShadow>
            <meshPhysicalMaterial
              map={rimMaps.map}
              normalMap={rimMaps.normalMap}
              roughness={0.7}
              sheen={1}
              sheenColor="#fff6ea"
            />
          </mesh>
        </group>
        <Chain onSelect={onSelect} />
      </Float>
    </group>
  );
}

function CameraIntro({ enabled }: { enabled: boolean }) {
  const { camera, size } = useThree();
  const dist = size.width / size.height < 0.8 ? 7.4 : 5.6;
  const start = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (start.current === -1) return;
    if (!enabled) {
      camera.position.set(0, 0.35, dist);
      camera.lookAt(0, 0.25, 0);
      start.current = -1;
      return;
    }
    if (start.current === null) start.current = clock.elapsedTime;
    const t = Math.min(1, (clock.elapsedTime - start.current) / 2.8);
    const e = 1 - Math.pow(1 - t, 3);
    camera.position.set(1.2 * (1 - e), 0.35 + 0.8 * (1 - e), dist + 3 * (1 - e));
    camera.lookAt(0, 0.25, 0);
    if (t >= 1) start.current = -1;
  });
  return null;
}

export default function BagScene({
  onSelect,
  reducedMotion,
}: {
  onSelect: () => void;
  reducedMotion: boolean;
}) {
  const [dpr, setDpr] = useState(1.5);
  return (
    <Canvas
      shadows="percentage"
      dpr={dpr}
      camera={{ position: [0, 0.35, 5.6], fov: 32 }}
      gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.2, powerPreference: "high-performance" }}
      aria-label="Bolsa em 3D: arraste para girar, pinça ou roda do mouse para aproximar, toque para ver detalhes"
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(Math.min(2, window.devicePixelRatio))} />
      <CameraIntro enabled={!reducedMotion} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[2.5, 4, 3]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
      {/* estúdio com softboxes, sem baixar HDRI */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 3, 2]} scale={[4, 2, 1]} color="#fff4ee" />
        <Lightformer form="rect" intensity={1.6} position={[-4, 1, 1]} rotation-y={Math.PI / 2} scale={[3, 2, 1]} color="#f4d9d6" />
        <Lightformer form="rect" intensity={1.2} position={[4, 0.5, -1]} rotation-y={-Math.PI / 2} scale={[3, 2, 1]} color="#ffffff" />
        <Lightformer form="ring" intensity={0.8} position={[0, 1, -4]} scale={2} color="#f1e2de" />
      </Environment>
      <group position={[0, -0.15, 0]}>
        <Bag onSelect={onSelect} intro={!reducedMotion} />
        <ContactShadows position={[0, -H / 2 - 0.35, 0]} opacity={0.38} scale={4.5} blur={2.6} far={1.6} color="#5b4a4c" />
      </group>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={2}
        maxDistance={9}
        minPolarAngle={Math.PI * 0.22}
        maxPolarAngle={Math.PI * 0.62}
        rotateSpeed={0.7}
        zoomSpeed={0.6}
        target={[0, 0.25, 0]}
      />
    </Canvas>
  );
}
