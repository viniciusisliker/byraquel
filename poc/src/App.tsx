import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Center, ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'
import { Bag, type TextureMode } from './Bag'

type ModelId = 'procedural' | 'trellis' | 'hunyuan' | 'triposg'
type View = 'full' | 'close' | 'side' | 'top'

const AI_MODELS: Record<Exclude<ModelId, 'procedural'>, string> = {
  trellis: './models/trellis.glb',
  hunyuan: './models/hunyuan.glb',
  triposg: './models/triposg.glb',
}

const VIEWS: Record<View, { pos: [number, number, number]; target: [number, number, number] }> = {
  full: { pos: [1.2, 2.3, 7.4], target: [0, 1.6, 0] },
  close: { pos: [0.35, 0.95, 1.75], target: [0.05, 0.75, 0.25] },
  side: { pos: [6.4, 2.0, 2.6], target: [0, 1.55, 0] },
  top: { pos: [0.4, 5.2, 3.4], target: [0, 1.2, 0] },
}

const params = new URLSearchParams(window.location.search)
const initialModel = (params.get('model') as ModelId) || 'procedural'
const initialTex = (params.get('tex') as TextureMode) || 'procedural'
const initialView = (params.get('view') as View) || 'full'
const initialRotate = params.get('rotate') === '1'
const hideUi = params.get('ui') === '0'

/** Softboxes de estúdio como Lightformers (env map gerado na GPU, 0 download). */
function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#7d716a']} />
      {/* Key: softbox grande à esquerda-frente */}
      <Lightformer form="rect" intensity={3.2} color="#fff4ea" position={[-5, 2.5, 2.5]} scale={[4, 3, 1]} target={[0, 1, 0]} />
      {/* Fill: rebatedor à direita */}
      <Lightformer form="rect" intensity={1.1} color="#ffffff" position={[5, 1.5, 2]} scale={[3, 4, 1]} target={[0, 1, 0]} />
      {/* Rim / recorte de trás */}
      <Lightformer form="rect" intensity={2.2} color="#ffe8dc" position={[1, 4, -5]} scale={[5, 2, 1]} target={[0, 1, 0]} />
      {/* Teto difuso */}
      <Lightformer form="circle" intensity={1.4} position={[0, 7, 0]} scale={6} target={[0, 0, 0]} />
      {/* Faixa de piso clara (bounce) */}
      <Lightformer form="rect" intensity={0.5} color="#f0e2da" position={[0, -1, 3]} scale={[8, 1, 1]} target={[0, 1, 0]} />
    </Environment>
  )
}

function GlbModel({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  const obj = useMemo(() => {
    const s = scene.clone(true)
    s.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh) {
        m.castShadow = true
        const mat = m.material as THREE.MeshStandardMaterial
        if (mat && 'roughness' in mat) mat.envMapIntensity = 1
      }
    })
    // Normaliza: altura total ~ 2.5 (igual à procedural com corrente).
    const box = new THREE.Box3().setFromObject(s)
    const size = box.getSize(new THREE.Vector3())
    const k = 2.5 / Math.max(size.y, 1e-6)
    s.scale.setScalar(k)
    return s
  }, [scene])
  return (
    <Center bottom position={[0, 0, 0]}>
      <primitive object={obj} />
    </Center>
  )
}

/** Prato giratório: gira a peça com a luz parada, como num estúdio de produto. */
function Turntable({ on, children }: { on: boolean; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (on && ref.current) ref.current.rotation.y += Math.min(dt, 0.5) * 0.8
  })
  return <group ref={ref}>{children}</group>
}

function CameraRig({ view }: { view: View }) {
  const ref = useRef<OrbitControlsImpl>(null)
  const camera = useThree((s) => s.camera)
  useEffect(() => {
    const v = VIEWS[view]
    camera.position.set(...v.pos)
    ref.current?.target.set(...v.target)
    ref.current?.update()
  }, [view, camera])
  return (
    <OrbitControls
      ref={ref}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={0.45}
      maxDistance={9}
      maxPolarAngle={Math.PI * 0.52}
    />
  )
}

export default function App() {
  const [model, setModel] = useState<ModelId>(initialModel)
  const [tex, setTex] = useState<TextureMode>(initialTex)
  const [view, setView] = useState<View>(initialView)
  const [rotate, setRotate] = useState(initialRotate)

  return (
    <div className="app">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ fov: 32, near: 0.05, far: 50, position: VIEWS[initialView].pos }}
        gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.12 }}
      >
        <color attach="background" args={['#efe7e1']} />
        <Suspense fallback={null}>
          <Studio />
          <Turntable on={rotate}>
            {model === 'procedural' ? <Bag mode={tex} /> : <GlbModel url={AI_MODELS[model]} />}
          </Turntable>
          <ContactShadows position={[0, 0.001, 0]} opacity={0.55} scale={6} blur={2.6} far={2.5} resolution={512} color="#4a3a33" />
        </Suspense>
        <directionalLight position={[-3, 5, 4]} intensity={0.6} />
        <CameraRig view={view} />
      </Canvas>

      {!hideUi && (
        <div className="panel">
          <div className="brand">By Raquel · POC 3D</div>
          <label>
            Modelo
            <select value={model} onChange={(e) => setModel(e.target.value as ModelId)}>
              <option value="procedural">(a) Procedural + foto</option>
              <option value="trellis">(c) IA: TRELLIS</option>
              <option value="hunyuan">(c) IA: Hunyuan3D-2</option>
              <option value="triposg">(c) IA: TripoSG</option>
            </select>
          </label>
          {model === 'procedural' && (
            <label>
              Textura
              <select value={tex} onChange={(e) => setTex(e.target.value as TextureMode)}>
                <option value="procedural">Ponto procedural (shader)</option>
                <option value="photo">Derivada da foto</option>
                <option value="plain">Sem textura (só forma)</option>
              </select>
            </label>
          )}
          <div className="row">
            {(['full', 'close', 'side', 'top'] as View[]).map((v) => (
              <button key={v} className={v === view ? 'on' : ''} onClick={() => setView(v)}>
                {{ full: 'Inteira', close: 'Close', side: 'Lado', top: 'Cima' }[v]}
              </button>
            ))}
          </div>
          <label className="check">
            <input type="checkbox" checked={rotate} onChange={(e) => setRotate(e.target.checked)} /> Girar
          </label>
          <p className="hint">Arraste pra girar · pinça/scroll pra aproximar</p>
        </div>
      )}
    </div>
  )
}
