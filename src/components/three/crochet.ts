import * as THREE from "three";

/**
 * Texturas de crochê geradas por código (sem download).
 * APROXIMAÇÃO: imita as nervuras torcidas da bolsa branca perolada vista nas fotos.
 * Quando houver escaneamento real, estes mapas saem e entram os mapas "baked" do scan.
 */

const fract = (v: number) => v - Math.floor(v);

/** Altura 0..1 de um "tile" com `ribs` nervuras torcidas e pontos miúdos entre elas. */
function heightField(size: number, ribs: number, rows: number) {
  const h = new Float32Array(size * size);
  const angle = 1.12; // inclinação do laço da nervura
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * ribs;
      const v = (y / size) * rows;
      const fx = fract(u) - 0.5;
      // laços empilhados na mesma fase: a coluna lê como um cordão torcido vertical
      const fy = fract(v) - 0.5;

      // laço inclinado (elipse rotacionada)
      const rx = fx * ca - fy * sa;
      const ry = fx * sa + fy * ca;
      const d = (rx / 0.62) ** 2 + (ry / 0.3) ** 2;
      const laco = Math.max(0, 1 - d);
      const nervura = Math.sqrt(laco) * Math.max(0, 1 - Math.abs(fx) * 2.1);

      // fundo: pontos baixos miúdos entre as nervuras
      const fu = fract(u * 2) - 0.5;
      const fv = fract(v * 2 + 0.25) - 0.5;
      const fundo = 0.22 * Math.max(0, 1 - ((fu / 0.45) ** 2 + (fv / 0.32) ** 2));

      // fibra: listras finas ao longo do fio
      const fibra = 0.015 * Math.sin((rx * 24 + ry * 4) * Math.PI);

      h[y * size + x] = Math.min(1, Math.max(nervura, fundo) + fibra * (laco > 0 ? 1 : 0.4));
    }
  }
  return h;
}

function toNormalMap(h: Float32Array, size: number, strength: number) {
  const data = new Uint8Array(size * size * 4);
  const at = (x: number, y: number) => h[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      data[i + 1] = ((dy / len) * 0.5 + 0.5) * 255;
      data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      data[i + 3] = 255;
    }
  }
  return data;
}

export type CrochetMaps = {
  map: THREE.DataTexture;
  normalMap: THREE.DataTexture;
  aoMap: THREE.DataTexture;
};

export function createCrochetMaps(opts: { size?: number; base: [number, number, number] }): CrochetMaps {
  const size = opts.size ?? 256;
  const h = heightField(size, 4, 5);
  const [r, g, b] = opts.base;

  const color = new Uint8Array(size * size * 4);
  const ao = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const v = h[i];
    const occl = 0.72 + 0.28 * Math.min(1, v * 1.4); // fundos mais escuros
    const shade = 0.9 + 0.1 * v;
    color[i * 4] = Math.min(255, r * shade);
    color[i * 4 + 1] = Math.min(255, g * shade);
    color[i * 4 + 2] = Math.min(255, b * shade);
    color[i * 4 + 3] = 255;
    const a = occl * 255;
    ao[i * 4] = a;
    ao[i * 4 + 1] = a;
    ao[i * 4 + 2] = a;
    ao[i * 4 + 3] = 255;
  }

  const make = (data: Uint8Array, srgb: boolean) => {
    const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };

  return {
    map: make(color, true),
    normalMap: make(toNormalMap(h, size, 7), false),
    aoMap: make(ao, false),
  };
}
