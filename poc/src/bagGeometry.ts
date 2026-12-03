import * as THREE from 'three'

/**
 * Bolsa concha procedural, em unidades onde a largura máxima = 2 (raio 1).
 *
 * Frente: superfície paramétrica (u, v).
 *  - u em [0, 1] atravessa os gomos (esquerda -> direita),
 *  - v em [0, 1] desce do topo (franzido) até a borda redonda.
 * Cada gomo vai de um ponto da borda de cima T(u) até um ponto do contorno B(u),
 * em leque, como na foto. A profundidade (estufado) depende de v.
 * Os gomos são deslocamento real na malha; os pontos ficam no normal map.
 * Costas = frente espelhada em z.
 */

export const RIBS = 12 // gomos visíveis na frente (foto 02: ~11-12)
export const ROWS = 14 // carreiras ao longo de um gomo (foto: ~35 px x 14 = altura)

const TOP_Y = 0.66
const SQUASH_Y = 0.92
const DEPTH = 0.29 // meia espessura máxima (bolsa ~0,3x mais funda que larga)
const TOP_DEPTH = 0.11 // meia espessura na boca (franzida)

const cornerAngle = Math.atan2(TOP_Y / SQUASH_Y, Math.sqrt(1 - (TOP_Y / SQUASH_Y) ** 2))
export const TOP_HALF_W = Math.cos(cornerAngle)

function topPoint(u: number): THREE.Vector2 {
  // A boca é franzida: os gomos começam mais juntos que o contorno.
  const x = (u * 2 - 1) * TOP_HALF_W * 0.9
  return new THREE.Vector2(x, TOP_Y)
}

function boundaryPoint(u: number): THREE.Vector2 {
  // Da quina esquerda, passando por baixo, até a quina direita.
  const a0 = Math.PI - cornerAngle
  const a1 = 2 * Math.PI + cornerAngle
  const a = a0 + (a1 - a0) * u
  return new THREE.Vector2(Math.cos(a), Math.sin(a) * SQUASH_Y)
}

function depthProfile(v: number): number {
  const peak = 0.42
  if (v <= peak) {
    const t = (peak - v) / peak
    return 1 - (1 - TOP_DEPTH / DEPTH) * t * t
  }
  const t = (v - peak) / (1 - peak)
  return Math.sqrt(Math.max(0, 1 - t * t))
}

function basePoint(u: number, v: number, out: THREE.Vector3): THREE.Vector3 {
  const T = topPoint(u)
  const B = boundaryPoint(u)
  // Leve curva pra fora no meio do gomo (o leque "abre").
  const ev = v
  const x = T.x + (B.x - T.x) * ev
  const y = T.y + (B.y - T.y) * ev
  const edge = Math.pow(Math.sin(Math.PI * Math.min(Math.max(u, 0), 1)), 0.45)
  const z = DEPTH * depthProfile(v) * (0.25 + 0.75 * edge)
  return out.set(x, y, z)
}

/** Perfil do gomo atravessando: crista no meio (s=0.5), sulco nas bordas. */
function ribProfile(s: number): number {
  const c = Math.sin(Math.PI * s)
  return Math.pow(c, 0.55)
}

export function createShellGeometry(segU = RIBS * 22, segV = 150): THREE.BufferGeometry {
  const nu = segU + 1
  const nv = segV + 1
  const pos = new Float32Array(nu * nv * 3)
  const uv = new Float32Array(nu * nv * 2)
  const p = new THREE.Vector3()
  const pu = new THREE.Vector3()
  const pv = new THREE.Vector3()
  const n = new THREE.Vector3()
  const eps = 1e-3

  for (let j = 0; j < nv; j++) {
    const v = j / segV
    for (let i = 0; i < nu; i++) {
      const u = i / segU
      basePoint(u, v, p)
      // Normal da superfície base por diferenças finitas.
      basePoint(Math.min(1, u + eps), v, pu).sub(basePoint(Math.max(0, u - eps), v, n))
      basePoint(u, Math.min(1, v + eps), pv).sub(basePoint(u, Math.max(0, v - eps), n))
      n.crossVectors(pv, pu).normalize()
      if (!Number.isFinite(n.x) || n.lengthSq() < 0.5) n.set(0, 0, 1)
      if (n.z < -0.2 && v < 0.98) n.negate()

      // Gomo: amplitude cresce do topo (franzido) pra borda.
      const s = (u * RIBS) % 1
      const amp = (0.018 + 0.05 * Math.pow(v, 0.8)) * Math.min(1, (1 - v) * 14 + 0.25)
      const sideFade = Math.min(1, Math.min(u, 1 - u) * RIBS * 1.5)
      const d = (ribProfile(s) - 0.55) * amp * (0.35 + 0.65 * sideFade)
      p.addScaledVector(n, d)

      const k = j * nu + i
      pos[k * 3] = p.x
      pos[k * 3 + 1] = p.y
      pos[k * 3 + 2] = p.z
      uv[k * 2] = u
      uv[k * 2 + 1] = 1 - v
    }
  }

  const idx: number[] = []
  for (let j = 0; j < segV; j++) {
    for (let i = 0; i < segU; i++) {
      const a = j * nu + i
      const b = a + 1
      const c = a + nu
      const d = c + 1
      idx.push(a, c, b, b, c, d)
    }
  }

  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  // Garante frente pra +z (o sentido dos triângulos depende da parametrização).
  const nz = g.getAttribute('normal').getZ(Math.floor(nv / 2) * nu + Math.floor(nu / 2))
  if (nz < 0) {
    for (let t = 0; t < idx.length; t += 3) {
      const tmp = idx[t + 1]
      idx[t + 1] = idx[t + 2]
      idx[t + 2] = tmp
    }
    g.setIndex(idx)
    g.computeVertexNormals()
  }
  return g
}

/** Curva da boca (contorno do topo), pra o acabamento em cordão. */
export function createRimCurve(): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = []
  const w = TOP_HALF_W * 0.92
  const steps = 40
  for (let k = 0; k < steps; k++) {
    const a = (k / steps) * Math.PI * 2
    pts.push(new THREE.Vector3(Math.cos(a) * w, TOP_Y + 0.015, Math.sin(a) * TOP_DEPTH * 1.05))
  }
  return new THREE.CatmullRomCurve3(pts, true, 'centripetal')
}

/** Quinas da boca, onde entram as argolas da corrente. */
export function cornerPoints(): [THREE.Vector3, THREE.Vector3] {
  const x = TOP_HALF_W * 0.97
  return [new THREE.Vector3(-x, TOP_Y - 0.02, 0), new THREE.Vector3(x, TOP_Y - 0.02, 0)]
}

export const SHELL = { TOP_Y, SQUASH_Y, DEPTH }
