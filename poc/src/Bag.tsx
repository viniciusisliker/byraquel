import { useLayoutEffect, useMemo, useRef } from 'react'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { RIBS, ROWS, cornerPoints, createRimCurve, createShellGeometry } from './bagGeometry'
import { createCrochetMaps } from './crochetTexture'

export type TextureMode = 'procedural' | 'photo' | 'plain'

const YARN = '#e2bcad' // rosa nude (foto 02 sob luz neutra)
const METAL = '#e3b98f' // dourado rosé da corrente

const PHOTO_URLS = {
  map: './textures/photo-albedo.jpg',
  normalMap: './textures/photo-normal.jpg',
  aoMap: './textures/photo-ao.jpg',
}

function useYarnMaterial(mode: TextureMode, repeatU: number, repeatV: number) {
  const photo = useTexture(PHOTO_URLS)
  const procedural = useMemo(() => createCrochetMaps(YARN, 512), [])

  return useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.68,
      sheen: 0.8,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color('#f6dccf'),
      side: THREE.DoubleSide,
    })
    const setRepeat = (t: THREE.Texture, ru: number, rv: number) => {
      const c = t.clone()
      c.wrapS = c.wrapT = THREE.RepeatWrapping
      c.repeat.set(ru, rv)
      c.anisotropy = 8
      c.needsUpdate = true
      return c
    }
    if (mode === 'procedural') {
      // Tile procedural = 1 gomo x 2 carreiras.
      mat.map = setRepeat(procedural.map, repeatU, repeatV / 2)
      mat.normalMap = setRepeat(procedural.normalMap, repeatU, repeatV / 2)
      mat.aoMap = setRepeat(procedural.aoMap, repeatU, repeatV / 2)
      mat.roughnessMap = setRepeat(procedural.roughnessMap, repeatU, repeatV / 2)
      mat.roughness = 1
      mat.normalScale.set(1.15, 1.15)
      mat.aoMapIntensity = 1
    } else if (mode === 'photo') {
      // Tile da foto = 2 gomos x 4 carreiras.
      photo.map.colorSpace = THREE.SRGBColorSpace
      mat.map = setRepeat(photo.map, repeatU / 2, repeatV / 4)
      mat.normalMap = setRepeat(photo.normalMap, repeatU / 2, repeatV / 4)
      mat.aoMap = setRepeat(photo.aoMap, repeatU / 2, repeatV / 4)
      mat.normalScale.set(1.0, 1.0)
    } else {
      mat.color.set(YARN)
    }
    return mat
  }, [mode, photo, procedural, repeatU, repeatV])
}

function Shell({ mode }: { mode: TextureMode }) {
  const geo = useMemo(() => createShellGeometry(), [])
  const mat = useYarnMaterial(mode, RIBS, ROWS)
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      <mesh geometry={geo} material={mat} scale={[1, 1, -1]} castShadow receiveShadow />
    </group>
  )
}

function Rim({ mode }: { mode: TextureMode }) {
  const curve = useMemo(() => createRimCurve(), [])
  const geo = useMemo(() => new THREE.TubeGeometry(curve, 220, 0.055, 18, true), [curve])
  // Acabamento da boca: carreira de pontos baixos, gira ao longo do cordão.
  const mat = useYarnMaterial(mode, 46, 2)
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow />
      {/* Fundo escuro dentro da boca (forro / interior). */}
      <mesh position={[0, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.72, 0.11, 1]}>
        <circleGeometry args={[1, 48]} />
        <meshStandardMaterial color="#5a463f" roughness={1} />
      </mesh>
    </group>
  )
}

function metalMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: METAL,
    metalness: 1,
    roughness: 0.22,
    clearcoat: 0.3,
    clearcoatRoughness: 0.15,
  })
}

/** Corrente grumet (curb): elos de toro achatados, alternando 90°, com leve torção. */
function Chain() {
  const ref = useRef<THREE.InstancedMesh>(null)
  const [left, right] = cornerPoints()
  const curve = useMemo(() => {
    const top = 2.35
    return new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(left.x - 0.13, left.y + 0.02, 0),
        new THREE.Vector3(left.x - 0.1, 1.15, 0),
        new THREE.Vector3(-0.62, 1.95, 0),
        new THREE.Vector3(0, top, 0),
        new THREE.Vector3(0.62, 1.95, 0),
        new THREE.Vector3(right.x + 0.1, 1.15, 0),
        new THREE.Vector3(right.x + 0.13, right.y + 0.02, 0),
      ],
      false,
      'centripetal',
    )
  }, [left.x, left.y, right.x, right.y])

  const linkLen = 0.078
  const count = Math.floor(curve.getLength() / linkLen)
  const geo = useMemo(() => {
    // Elo grumet: largo e achatado (deita no plano da corrente).
    const g = new THREE.TorusGeometry(0.034, 0.0125, 10, 28)
    g.scale(1.35, 1, 0.62)
    return g
  }, [])
  const mat = useMemo(metalMaterial, [])

  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const dummy = new THREE.Object3D()
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count
      const p = curve.getPointAt(t)
      const tan = curve.getTangentAt(t)
      dummy.position.copy(p)
      // Eixo X do elo segue a tangente.
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), tan)
      dummy.quaternion.copy(q)
      const twist = i % 2 === 0 ? 0.5 : -0.5 + Math.PI
      dummy.rotateX(twist)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  }, [count, curve])

  return <instancedMesh ref={ref} args={[geo, mat, count]} castShadow />
}

/** Argola em D + mosquetão em cada quina. */
function Hardware() {
  const mat = useMemo(metalMaterial, [])
  const [left, right] = cornerPoints()
  return (
    <group>
      {[left, right].map((p, i) => {
        const side = i === 0 ? -1 : 1
        return (
          <group key={i} position={[p.x + side * 0.05, p.y - 0.02, 0]}>
            {/* Argola D presa na lateral */}
            <mesh material={mat} rotation={[0, Math.PI / 2, 0]} castShadow>
              <torusGeometry args={[0.07, 0.013, 12, 32]} />
            </mesh>
            {/* Mosquetão */}
            <group position={[side * 0.08, 0.1, 0]} rotation={[0, 0, side * -0.35]}>
              <mesh material={mat} castShadow>
                <capsuleGeometry args={[0.022, 0.11, 6, 16]} />
              </mesh>
              <mesh material={mat} position={[0, 0.1, 0]} castShadow>
                <torusGeometry args={[0.025, 0.007, 8, 20]} />
              </mesh>
            </group>
          </group>
        )
      })}
    </group>
  )
}

export function Bag({ mode }: { mode: TextureMode }) {
  // Assenta a base da concha no chão (y = 0). Fundo do contorno = -SQUASH_Y.
  return (
    <group position={[0, 0.92, 0]}>
      <Shell mode={mode} />
      <Rim mode={mode} />
      <Chain />
      <Hardware />
    </group>
  )
}
