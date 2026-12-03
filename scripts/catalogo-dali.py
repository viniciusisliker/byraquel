#!/usr/bin/env python3
"""Versões web de um catálogo do Dalí (padrão em docs/catalogo-dali.md).

uso: python3 scripts/catalogo-dali.py assets/dali/byraquel-bolsa-perolada-catalogo.png branca-perolada

Saída: public/bolsas/catalogo/<slug>-480.{avif,webp} e <slug>-960.{avif,webp}, sempre 3:4.
Se a imagem não vier em 3:4, corta pelo centro e avisa (o ideal é o Dalí já entregar 3:4).
Depois, marque a bolsa em src/lib/catalogo.ts com `dali: true`.
"""
import sys
from pathlib import Path
from PIL import Image

src, slug = sys.argv[1], sys.argv[2]
out = Path("public/bolsas/catalogo")
out.mkdir(parents=True, exist_ok=True)

im = Image.open(src).convert("RGB")
w, h = im.size
alvo = 3 / 4
if abs(w / h - alvo) > 0.005:
    print(f"aviso: {w}x{h} não é 3:4, cortando pelo centro", file=sys.stderr)
    if w / h > alvo:
        nw = round(h * alvo)
        im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = round(w / alvo)
        im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))

for largura in (480, 960):
    r = im.resize((largura, largura * 4 // 3), Image.LANCZOS)
    base = out / f"{slug}-{largura}"
    r.save(f"{base}.webp", quality=78, method=6)
    r.save(f"{base}.avif", quality=58)
    for ext in ("avif", "webp"):
        p = Path(f"{base}.{ext}")
        print(f"{p}  {p.stat().st_size // 1024} KB")
