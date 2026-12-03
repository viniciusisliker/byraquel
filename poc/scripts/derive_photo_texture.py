"""Deriva um tile de textura (albedo, normal, AO) da foto 02 (rosa nude concha).

A foto original fica fora do git (fotos-originais/ está no .gitignore).
Só os derivados tratados (um recorte de 2 gomos x 4 carreiras) vão pro repo.

Uso (da raiz do repo):
    python3 poc/scripts/derive_photo_texture.py
Requer: numpy, opencv-python-headless.
"""

from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "fotos-originais" / "02.jpg"
OUT = ROOT / "poc" / "public" / "textures"

# Medido na foto: gomo ~62 px (sulco a sulco), carreira ~35 px (autocorrelação).
X0, X1 = 457, 581  # 2 gomos, de sulco a sulco
Y0 = 760
ROW = 35
Y1 = Y0 + ROW * 4  # 4 carreiras
W, H = 256, 576  # saída (mantém a proporção 124 x 140 -> ~ 1 : 1.13, por gomo 128 x 576/4)
BLEND = 0.12  # fração da borda usada pra fazer o tile emendar


def seamless(img: np.ndarray, axis: int, frac: float) -> np.ndarray:
    """Cross-fade da borda final com a inicial para o tile repetir sem costura."""
    n = img.shape[axis]
    b = max(2, int(n * frac))
    a = np.take(img, range(0, n - b), axis=axis).copy()
    tail = np.take(img, range(n - b, n), axis=axis)
    head = np.take(a, range(0, b), axis=axis)
    w = np.linspace(0, 1, b).reshape([-1 if i == axis else 1 for i in range(img.ndim)])
    blended = tail * (1 - w) + head * w
    idx = [slice(None)] * img.ndim
    idx[axis] = slice(0, b)
    a[tuple(idx)] = blended
    return a


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    im = cv2.imread(str(SRC)).astype(np.float32) / 255.0
    crop = im[Y0:Y1, X0:X1]

    # Achata a iluminação da foto: divide pela luz de baixa frequência.
    low = cv2.GaussianBlur(im, (0, 0), 40)[Y0:Y1, X0:X1]
    mean = crop.reshape(-1, 3).mean(0)
    flat = np.clip(crop / np.maximum(low, 1e-3) * mean, 0, 1)

    flat = seamless(seamless(flat, 0, BLEND), 1, BLEND)
    flat = cv2.resize(flat, (W, H), interpolation=cv2.INTER_CUBIC)

    # Altura ~ luminância passa-alta (fio claro = alto, buraco escuro = baixo).
    g = cv2.cvtColor(flat, cv2.COLOR_BGR2GRAY)
    g = cv2.GaussianBlur(g, (0, 0), 1.2)
    hp = g - cv2.GaussianBlur(g, (0, 0), 24)
    hgt = (hp - hp.min()) / (hp.max() - hp.min())

    # Normal (tangent space, OpenGL / three.js: +Y pra cima).
    strength = 6.0
    # Diferença central com wrap (o tile repete).
    dx = (np.roll(hgt, -1, 1) - np.roll(hgt, 1, 1)) * 2.0
    dy = (np.roll(hgt, -1, 0) - np.roll(hgt, 1, 0)) * 2.0
    n = np.dstack([-dx * strength, dy * strength, np.ones_like(hgt)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    normal_rgb = ((n * 0.5 + 0.5) * 255).astype(np.uint8)

    ao = np.clip(0.35 + 0.65 * cv2.GaussianBlur(hgt, (0, 0), 3) ** 0.6, 0, 1)

    # Albedo: a foto tem dominante laranja (luz de casa). Usa só a luminância
    # como detalhe e calibra a cor pra nude medida sob luz neutra (BGR).
    target = np.array([0xAD, 0xBC, 0xE2], np.float32) / 255.0  # #e2bcad
    lum = cv2.cvtColor(flat, cv2.COLOR_BGR2GRAY)
    lum = lum / max(float(lum.mean()), 1e-3)
    lum = lum / np.maximum(ao, 0.55)  # tira parte da sombra embutida (AO vem separado)
    lum = 1.0 + (lum / lum.mean() - 1.0) * 0.6
    albedo = np.clip(target[None, None, :] * lum[..., None] * 0.95, 0, 1)

    cv2.imwrite(str(OUT / "photo-albedo.jpg"), (albedo * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])
    cv2.imwrite(str(OUT / "photo-normal.jpg"), cv2.cvtColor(normal_rgb, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 92])
    cv2.imwrite(str(OUT / "photo-ao.jpg"), (ao * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])
    print("mean color (sRGB hex):", "#%02x%02x%02x" % tuple(int(c * 255) for c in mean[::-1]))
    for f in sorted(OUT.glob("photo-*")):
        print(f.name, f.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
