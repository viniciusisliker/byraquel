#!/usr/bin/env python3
"""Recortes de textura (pontos e ferragens) usados como elemento gráfico do site.

Tudo sai das imagens que já existem: o catálogo do Dalí (alta resolução) e as fotos
tratadas em public/bolsas (recortadas, sem o fundo caseiro). Nada é desenhado ou inventado.

uso: python3 scripts/texturas.py
Saída: public/texturas/<nome>-{320,640}.{avif,webp} (quadrado) e as faixas largas.
"""
from pathlib import Path
from PIL import Image

DALI = "assets/dali/byraquel-bolsa-perolada-catalogo.png"
FOTO = "public/bolsas/{}-960.webp"
FUNDO = (241, 226, 222)  # --rosa-cha, por trás das fotos recortadas (fundo transparente)
out = Path("public/texturas")
out.mkdir(parents=True, exist_ok=True)

# nome: (origem, caixa x0, y0, x1, y1)
QUADRADOS = {
    # pontos
    "ponto-nervura-torcida": (DALI, 640, 1000, 1240, 1600),
    "ponto-relevo-flores": (FOTO.format("fendi-aro-dourado"), 120, 620, 420, 920),
    "ponto-pipoca": (FOTO.format("azul-royal-pipoca"), 90, 560, 370, 840),
    "ponto-concha": (FOTO.format("rosa-nude-concha"), 300, 740, 560, 1000),
    "ponto-vazado": (FOTO.format("bege-vazada-botoes"), 420, 700, 680, 960),
    "ponto-juta": (FOTO.format("juta-alca-bambu"), 330, 560, 610, 840),
    "ponto-baixo": (FOTO.format("terracota-aro-dourado"), 330, 640, 610, 920),
    "ponto-miudo": (FOTO.format("vinho-corrente-coracao"), 380, 700, 640, 960),
    # ferragens
    "ferragem-corrente-dourada": (DALI, 150, 760, 450, 1060),
    "ferragem-aro-dourado": (FOTO.format("terracota-aro-dourado"), 230, 140, 590, 500),
    "ferragem-bambu": (FOTO.format("juta-alca-bambu"), 240, 170, 600, 530),
    "ferragem-corrente-acrilica": (FOTO.format("nude-concha-corrente-acrilica"), 180, 560, 520, 900),
}

# faixas largas (macro em tela cheia), só do catálogo do Dalí, que tem resolução para isso
FAIXAS = {
    "faixa-nervuras": (DALI, 330, 880, 1450, 1560),
}


def abre(origem):
    im = Image.open(origem).convert("RGBA")
    fundo = Image.new("RGBA", im.size, FUNDO + (255,))
    fundo.alpha_composite(im)
    return fundo.convert("RGB")


def salva(im, base, larguras):
    for w in larguras:
        h = round(im.height * w / im.width)
        r = im.resize((w, h), Image.LANCZOS)
        r.save(f"{base}-{w}.webp", quality=76, method=6)
        r.save(f"{base}-{w}.avif", quality=56)


cache = {}
for nome, (origem, *caixa) in QUADRADOS.items():
    im = cache.setdefault(origem, abre(origem)).crop(caixa)
    salva(im, out / nome, (320,))
for nome, (origem, *caixa) in FAIXAS.items():
    im = cache.setdefault(origem, abre(origem)).crop(caixa)
    salva(im, out / nome, (800, 1600) if im.width >= 1100 else (800,))

for p in sorted(out.iterdir()):
    print(f"{p.name:44s} {p.stat().st_size // 1024:4d} KB")
