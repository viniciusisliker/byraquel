# Padrão de catálogo do Dalí

A imagem `assets/dali/byraquel-bolsa-perolada-catalogo.png` (branca perolada) é o **padrão visual** do catálogo. As outras 12 bolsas vão ganhar uma imagem igual, gerada pelo Dalí, e o site já está pronto para receber cada uma sem mexer no layout.

![padrão](../public/bolsas/catalogo/branca-perolada-480.webp)

## O padrão (para pedir ao Dalí)

| Item | Valor |
|---|---|
| Proporção | **3:4 vertical**, de preferência 1792×2400 px (mínimo 960×1280) |
| Formato | PNG (ou JPG de alta qualidade), sem texto, sem marca d'água, sem logo |
| Cenário | Canto de estúdio: **parede rosa delicado à esquerda** (~62% da largura) e **parede grafite à direita** (~38%). O encontro das paredes fica atrás do lado direito da bolsa |
| Piso | Rosado, começa a ~60% da altura; mais claro à esquerda, puxa para o cinza à direita |
| Luz | Suave, vindo da esquerda e de frente; sombra de contato curta embaixo da bolsa; sem sol duro e sem reflexo forte |
| Ângulo | **De frente**, câmera na altura do meio da bolsa, levíssimo três-quartos (a lateral direita aparece um pouco) |
| Tamanho e enquadramento | O corpo da bolsa ocupa **~60% da largura** e fica centralizado; topo do corpo a ~25% da altura, base a ~65%. A alça aparece inteira ou sai pelo topo do quadro, e a corrente/alça longa pode descansar no piso |
| Cor da peça | **Fiel à foto real** (sem saturar, sem mudar o tom do fio). Ferragens (corrente, aro, bambu, acrílico) com a mesma forma e cor das fotos |
| Proibido | O nome "STAR Bag" ou qualquer etiqueta/marca na peça; fundo caseiro; objetos de cena; mãos ou modelo |

Cores de referência tiradas da imagem padrão (também usadas no CSS como `--estudio-*`):

| Onde | Hex |
|---|---|
| parede rosa (topo → meio) | `#EFD1D3` → `#DCB8BC` |
| parede grafite (topo → meio) | `#6D676E` → `#555057` |
| piso (esquerda → direita) | `#E6BEC4` → `#8A7F87` |

## Nome dos arquivos

Salve em `assets/dali/` com o slug da bolsa (lista em `src/lib/catalogo.ts` e `docs/fotos.md`):

```
assets/dali/<slug>-catalogo.png      ex.: assets/dali/fendi-aro-dourado-catalogo.png
```

## Como trocar a imagem de uma bolsa (2 passos)

```bash
# 1. gera as versões web (AVIF + WebP, 480 e 960 px, sempre 3:4)
python3 scripts/catalogo-dali.py assets/dali/fendi-aro-dourado-catalogo.png fendi-aro-dourado
```

```ts
// 2. em src/lib/catalogo.ts, marque a bolsa
{ slug: "fendi-aro-dourado", ..., dali: true },
```

Pronto. O componente `FotoCatalogo` (`src/components/Foto.tsx`) passa a usar `public/bolsas/catalogo/<slug>-*` no lugar da foto recortada. O quadro é 3:4 nos dois casos, então nada se mexe na página.

**Enquanto a bolsa não tem catálogo do Dalí**, o site monta o mesmo cenário (parede rosa e grafite, piso rosado) em CSS (`.estudio--css` em `src/app/globals.css`) e põe por cima a foto recortada que já existe. Fica coerente com o padrão, mas é uma aproximação: o catálogo do Dalí sempre fica melhor.

Se a imagem do Dalí não vier exatamente em 3:4, o script corta pelo centro e avisa. O ideal é pedir de novo em 3:4.

## Pesos atuais (branca perolada)

| Arquivo | Peso |
|---|---|
| `branca-perolada-480.avif` | 18 KB |
| `branca-perolada-480.webp` | 23 KB |
| `branca-perolada-960.avif` | 64 KB |
| `branca-perolada-960.webp` | 75 KB |

O PNG original (5,6 MB) fica só em `assets/dali/` e **não vai para o build** (o Next só publica o que está em `public/`).

## Vídeo

O vídeo da abertura segue o mesmo cenário. Para gerar as versões web de um vídeo novo do Dalí:

```bash
scripts/dali-video.sh assets/dali/byraquel-bolsa-perolada.mp4 bolsa-perolada
```

Faz: tira o áudio, emenda o fim no começo com um crossfade de 0,8 s (o loop não pula), 720×1280 a 24 fps, e gera AV1 (~0,8 MB), VP9/WebM (~1,2 MB), H.264 (~1,5 MB) e o poster (primeiro quadro) em AVIF/WebP (~30 KB). Tudo em `public/media/`.

## Texturas

Os recortes de ponto e ferragem da "Cartela da casa" e a faixa de nervuras saem de `scripts/texturas.py`, que recorta as fotos tratadas e o catálogo do Dalí (coordenadas no próprio script). Quando chegarem os catálogos novos, dá para trocar a origem de cada amostra para a imagem do Dalí, que tem mais resolução.
