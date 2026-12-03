import * as THREE from 'three'

/**
 * Textura procedural do ponto da bolsa concha (ponto alto em relevo / "gomo").
 *
 * Um tile = 1 gomo de largura x 2 carreiras de altura.
 * Cada ponto tem: um cordão torcido em diagonal (lado esquerdo do gomo) e uma
 * "conta" arredondada (a cabeça do ponto, lado direito), com buracos escuros
 * entre as carreiras e sulco nas bordas do gomo. Proporções medidas na foto 02:
 * largura do gomo ~ 1,8x a altura da carreira.
 *
 * Gera altura -> normal map, AO e albedo direto em DataTexture (sem download).
 */

export interface CrochetMaps {
  map: THREE.DataTexture
  normalMap: THREE.DataTexture
  aoMap: THREE.DataTexture
  roughnessMap: THREE.DataTexture
}

const RIB_W = 1.8 // largura física do gomo em "alturas de carreira"
const ROWS = 2

function dome(dx: number, dy: number, ax: number, ay: number, rot: number): number {
  const c = Math.cos(rot)
  const s = Math.sin(rot)
  const x = (dx * c - dy * s) / ax
  const y = (dx * s + dy * c) / ay
  const d2 = x * x + y * y
  if (d2 >= 1) return -1
  return Math.sqrt(1 - d2)
}

/** Coordenada ao longo do eixo menor da elipse (pra estrias do fio de malha). */
function across(dx: number, dy: number, ax: number, rot: number): number {
  const c = Math.cos(rot)
  const s = Math.sin(rot)
  return (dx * c - dy * s) / ax
}

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** Altura no ponto (X em [0, RIB_W], Y em [0, ROWS]) e id do fio (0 fundo, 1 cordão, 2 conta). */
function heightAt(X: number, Y: number): [number, number] {
  // Fundo: tecido base, mais baixo no sulco entre gomos.
  const s = X / RIB_W
  let h = 0.18 + 0.14 * Math.sin(Math.PI * s)
  let id = 0

  for (let k = -1; k <= ROWS; k++) {
    const cy = k + 0.5
    const jitter = (hash(((k % ROWS) + ROWS) % ROWS) - 0.5) * 0.06

    // Cordão torcido (diagonal), lado esquerdo.
    const cordRot = 0.52
    const dxc = X - (0.6 + jitter)
    const dyc = Y - cy
    const dc = dome(dxc, dyc, 0.31, 0.74, cordRot)
    if (dc > 0) {
      const a = across(dxc, dyc, 0.31, cordRot)
      // Fio de malha: fita dobrada, 2 vincos ao longo do fio.
      const stripes = 0.035 * Math.cos(a * Math.PI * 2)
      const hc = 0.28 + 0.66 * Math.pow(dc, 0.55) + stripes * dc
      if (hc > h) {
        h = hc
        id = 1
      }
    }

    // Conta (cabeça do ponto), lado direito.
    const beadRot = -0.18
    const dxb = X - (1.22 - jitter)
    const dyb = Y - (cy + 0.04)
    const db = dome(dxb, dyb, 0.47, 0.5, beadRot)
    if (db > 0) {
      const a = across(dxb, dyb, 0.47, beadRot)
      const stripes = 0.03 * Math.cos(a * Math.PI * 2)
      const hb = 0.24 + 0.72 * Math.pow(db, 0.5) + stripes * db
      if (hb > h) {
        h = hb
        id = 2
      }
    }
  }
  return [h, id]
}

function toTexture(data: Uint8Array, size: number, srgb: boolean): THREE.DataTexture {
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.magFilter = THREE.LinearFilter
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = 8
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.needsUpdate = true
  return t
}

export function createCrochetMaps(baseHex = '#d2b0a1', size = 512): CrochetMaps {
  const H = new Float32Array(size * size)
  const ID = new Uint8Array(size * size)
  for (let j = 0; j < size; j++) {
    // v cresce pra cima na textura; Y cresce pra cima também.
    const Y = ((j + 0.5) / size) * ROWS
    for (let i = 0; i < size; i++) {
      const X = ((i + 0.5) / size) * RIB_W
      const [h, id] = heightAt(X, Y)
      H[j * size + i] = h
      ID[j * size + i] = id
    }
  }

  // Blur leve na altura (o fio é macio, sem degraus).
  const Hs = new Float32Array(size * size)
  const r = 2
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      let acc = 0
      let n = 0
      for (let dj = -r; dj <= r; dj++) {
        for (let di = -r; di <= r; di++) {
          const jj = (j + dj + size) % size
          const ii = (i + di + size) % size
          acc += H[jj * size + ii]
          n++
        }
      }
      Hs[j * size + i] = acc / n
    }
  }

  // Cavidade grande pra AO (média num raio maior).
  const big = new Float32Array(size * size)
  const R = 14
  const tmp = new Float32Array(size * size)
  for (let j = 0; j < size; j++) {
    let acc = 0
    for (let di = -R; di <= R; di++) acc += Hs[j * size + ((di + size) % size)]
    for (let i = 0; i < size; i++) {
      tmp[j * size + i] = acc / (2 * R + 1)
      acc += Hs[j * size + ((i + R + 1) % size)] - Hs[j * size + ((i - R + size) % size)]
    }
  }
  for (let i = 0; i < size; i++) {
    let acc = 0
    for (let dj = -R; dj <= R; dj++) acc += tmp[((dj + size) % size) * size + i]
    for (let j = 0; j < size; j++) {
      big[j * size + i] = acc / (2 * R + 1)
      acc += tmp[((j + R + 1) % size) * size + i] - tmp[((j - R + size) % size) * size + i]
    }
  }

  // Cor base em sRGB 0-255 (a textura é marcada como sRGB; não converter pra linear aqui).
  const base = {
    r: parseInt(baseHex.slice(1, 3), 16) / 255,
    g: parseInt(baseHex.slice(3, 5), 16) / 255,
    b: parseInt(baseHex.slice(5, 7), 16) / 255,
  }
  const nrm = new Uint8Array(size * size * 4)
  const ao = new Uint8Array(size * size * 4)
  const alb = new Uint8Array(size * size * 4)
  const rough = new Uint8Array(size * size * 4)
  // Altura física do relevo (em alturas de carreira) -> gradiente por unidade física.
  const heightScale = 0.42
  const gx = (heightScale * size) / (2 * RIB_W)
  const gy = (heightScale * size) / (2 * ROWS)
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const k = j * size + i
      const hL = Hs[j * size + ((i - 1 + size) % size)]
      const hR = Hs[j * size + ((i + 1) % size)]
      const hD = Hs[((j - 1 + size) % size) * size + i]
      const hU = Hs[((j + 1) % size) * size + i]
      const dx = (hR - hL) * gx
      const dy = (hU - hD) * gy
      let nx = -dx
      let ny = -dy
      let nz = 1
      const l = Math.hypot(nx, ny, nz)
      nx /= l
      ny /= l
      nz /= l
      nrm[k * 4] = (nx * 0.5 + 0.5) * 255
      nrm[k * 4 + 1] = (ny * 0.5 + 0.5) * 255
      nrm[k * 4 + 2] = (nz * 0.5 + 0.5) * 255
      nrm[k * 4 + 3] = 255

      const h = Hs[k]
      const cav = Math.max(0, Math.min(1, 0.5 + (h - big[k]) * 1.6))
      const occ = Math.max(0, Math.min(1, 0.42 + 0.58 * Math.pow(Math.min(1, h / 0.85), 0.9) * (0.6 + 0.4 * cav)))
      const a = occ * 255
      ao[k * 4] = ao[k * 4 + 1] = ao[k * 4 + 2] = a
      ao[k * 4 + 3] = 255

      // Albedo: fio levemente mais claro no topo, fundo um tom mais escuro e quente.
      const id = ID[k]
      const lift = id === 0 ? 0.82 : 0.97 + 0.06 * h
      const n = (hash(i * 0.37 + j * 1.91) - 0.5) * 0.03
      alb[k * 4] = Math.min(255, base.r * 255 * (lift + n))
      alb[k * 4 + 1] = Math.min(255, base.g * 255 * (lift * 0.985 + n))
      alb[k * 4 + 2] = Math.min(255, base.b * 255 * (lift * 0.97 + n))
      alb[k * 4 + 3] = 255

      // Fio de malha tem um brilho acetinado no topo; fundo mais fosco.
      const rgh = id === 0 ? 0.85 : 0.62 - 0.12 * h
      rough[k * 4] = rough[k * 4 + 1] = rough[k * 4 + 2] = rgh * 255
      rough[k * 4 + 3] = 255
    }
  }

  return {
    map: toTexture(alb, size, true),
    normalMap: toTexture(nrm, size, false),
    aoMap: toTexture(ao, size, false),
    roughnessMap: toTexture(rough, size, false),
  }
}
