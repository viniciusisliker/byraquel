# By Raquel — Paleta e tipografia

Três caminhos de cor para o site. A opção **A** (rosa delicado + grafite) segue a sugestão da cliente e é a recomendada; já está no protótipo. B e C são alternativas para comparação.

Contrastes calculados com a fórmula de luminância relativa da WCAG 2.x (script Node, não estimados). Critérios: **AA normal ≥ 4.5**, **AA grande ≥ 3.0** (texto ≥ 24px, ou ≥ 18.66px em negrito), **AAA ≥ 7.0**.

---

## Opção A — Rosa delicado + grafite (recomendada)

| Token | Hex | Uso |
|---|---|---|
| `--porcelana` | `#FAF6F4` | Fundo da página |
| `--rosa-cha` | `#F1E2DE` | Superfícies suaves, faixas de seção, cards |
| `--rosa-argila` | `#B07173` | Acento: detalhes, ícones, filetes, hover decorativo, títulos grandes |
| `--rosa-profundo` | `#8E4F55` | Links, texto de destaque, fundo de botão primário |
| `--grafite` | `#2B292C` | Texto principal, títulos |
| `--grafite-suave` | `#5B565A` | Texto secundário, legendas, metadados |
| `--linha` | `#E2D7D3` | Bordas e divisores |

| Texto | Fundo | Razão | AA normal | AA grande | AAA |
|---|---|---|---|---|---|
| grafite | porcelana | 13.43:1 | passa | passa | passa |
| grafite | rosa-chá | 11.45:1 | passa | passa | passa |
| grafite-suave | porcelana | 6.69:1 | passa | passa | falha |
| grafite-suave | rosa-chá | 5.70:1 | passa | passa | falha |
| rosa-profundo | porcelana | 5.75:1 | passa | passa | falha |
| rosa-profundo | rosa-chá | 4.90:1 | passa | passa | falha |
| **rosa-argila** | porcelana | 3.58:1 | **falha** | passa | falha |
| **rosa-argila** | rosa-chá | 3.06:1 | **falha** | passa (no limite) | falha |
| porcelana (botão) | rosa-profundo | 5.75:1 | passa | passa | falha |
| porcelana (botão) | grafite | 13.43:1 | passa | passa | passa |
| **porcelana** | rosa-argila | 3.58:1 | **falha** | passa | falha |
| rosa-chá | grafite | 11.45:1 | passa | passa | passa |
| linha | porcelana | 1.31:1 | não é texto | — | — |

**Onde cada cor pode ir:**
- `--rosa-argila` **nunca em texto corrido, links ou botões com texto pequeno.** Só em títulos display grandes (≥ 24px), numerais decorativos, ícones, filetes, sublinhados e estados de hover sem informação nova. Sobre `--rosa-cha` fica em 3.06:1, colado no limite: prefira usá-la só sobre `--porcelana`.
- Botão primário: texto `--porcelana` sobre `--rosa-profundo` (5.75:1). Hover: escurecer para `--grafite` (13.43:1), não clarear para rosa-argila.
- `--linha` é só para bordas decorativas. Bordas de campos de formulário precisam de ≥ 3:1 (WCAG 1.4.11): use `--grafite-suave` nos inputs.

> **Ajuste opcional:** se quiser a rosa-argila também em texto pequeno, `#9C5F63` chega a 4.62:1 sobre porcelana (mas só 3.94:1 sobre rosa-chá). Manteria `#B07173` como está e usaria `--rosa-profundo` para todo texto rosa.

---

## Opção B — Linho + terracota rosada + café (mais quente, artesanal)

| Token | Hex | Uso |
|---|---|---|
| `--linho` | `#F6F0E8` | Fundo da página |
| `--cru` | `#EBE1D3` | Superfícies, seções |
| `--terracota` | `#B8735F` | Acento decorativo |
| `--terracota-profunda` | `#8C4A3B` | Links, botões |
| `--cafe` | `#3A2B25` | Texto principal |
| `--cafe-suave` | `#6A584E` | Texto secundário |
| `--linha` | `#DDD0BF` | Bordas |

| Texto | Fundo | Razão | AA normal | AA grande | AAA |
|---|---|---|---|---|---|
| café | linho | 11.95:1 | passa | passa | passa |
| café | cru | 10.46:1 | passa | passa | passa |
| café-suave | linho | 5.95:1 | passa | passa | falha |
| café-suave | cru | 5.21:1 | passa | passa | falha |
| terracota-profunda | linho | 5.87:1 | passa | passa | falha |
| terracota-profunda | cru | 5.14:1 | passa | passa | falha |
| **terracota** | linho | 3.28:1 | **falha** | passa | falha |
| **terracota** | cru | 2.87:1 | **falha** | **falha** | falha |
| linho (botão) | terracota-profunda | 5.87:1 | passa | passa | falha |
| linho (botão) | café | 11.95:1 | passa | passa | passa |
| **linho** | terracota | 3.28:1 | **falha** | passa | falha |

`--terracota` sobre `--cru` não serve nem para título grande: só decorativo. Risco da opção: fica "rústico/boho", menos alta-moda, e o bege puxa os tons quentes das fotos.

---

## Opção C — Off-white + grafite profundo + rosa empoeirado como único acento (alto contraste)

| Token | Hex | Uso |
|---|---|---|
| `--off-white` | `#FBFAF8` | Fundo |
| `--nevoa` | `#EFEDEA` | Superfícies |
| `--rosa-empoeirado` | `#C4A09E` | Acento decorativo único (filetes, selos, fundos de destaque escuros) |
| `--rosa-empoeirado-texto` | `#8A5857` | Versão do acento para texto e links |
| `--grafite-profundo` | `#18181A` | Texto, botões, rodapé escuro |
| `--cinza` | `#56555A` | Texto secundário |
| `--linha` | `#E3E0DC` | Bordas |

| Texto | Fundo | Razão | AA normal | AA grande | AAA |
|---|---|---|---|---|---|
| grafite-profundo | off-white | 17.00:1 | passa | passa | passa |
| grafite-profundo | névoa | 15.17:1 | passa | passa | passa |
| cinza | off-white | 7.08:1 | passa | passa | passa |
| cinza | névoa | 6.32:1 | passa | passa | falha |
| rosa-empoeirado-texto | off-white | 5.57:1 | passa | passa | falha |
| rosa-empoeirado-texto | névoa | 4.97:1 | passa | passa | falha |
| **rosa-empoeirado** | off-white | 2.27:1 | **falha** | **falha** | falha |
| off-white (botão) | grafite-profundo | 17.00:1 | passa | passa | passa |
| off-white (botão) | rosa-empoeirado-texto | 5.57:1 | passa | passa | falha |
| rosa-empoeirado | grafite-profundo | 7.49:1 | passa | passa | passa |

O rosa empoeirado claro só funciona como texto **sobre o grafite** (rodapé, faixa escura, etiqueta "Novo"). Sobre fundo claro é puramente decorativo. Visual mais "galeria/editorial de moda", mas perde parte da delicadeza pedida.

---

## Tipografia

Todas as fontes abaixo são livres (SIL Open Font License 1.1), disponíveis no Google Fonts e no Fontsource (`@fontsource/...`), uso comercial e self-hosting permitidos.

| Opção | Display | Texto | Leitura |
|---|---|---|---|
| A | Cormorant Garamond (300–500) | Manrope (400–600) | Clássico, delicado, feminino |
| B | Fraunces (opsz alto, 300–400, `SOFT` 50–100) | DM Sans | Quente, artesanal, levemente retrô |
| C | Bodoni Moda (400–500) ou Italiana | Jost | Alta-moda, contraste forte |

**Avaliação honesta do par A (Cormorant + Manrope):** combina bem com o rosa e lê como "boutique". Pontos de atenção: Cormorant tem hastes muito finas e fica frágil abaixo de ~28px e em telas de baixa densidade, então usar só em títulos grandes; é uma escolha bem comum em marcas artesanais, então o diferencial vem de detalhes (itálico em palavras-chave, tamanhos generosos). Manrope é limpa e legível, um pouco "tech"; funciona.
**Alternativas para A:** *Instrument Serif* (display mais contemporâneo e marcante, só peso 400 + itálico) ou *Fraunces* em opsz 144 (mais corpo, aguenta melhor tamanhos médios). No texto, *DM Sans* ou *Jost* deixam o conjunto mais suave que Manrope; Inter é segura, mas genérica.

### Escala (base 16px, mobile → desktop)

```css
--fs-display: clamp(2.75rem, 1.6rem + 5.2vw, 5.5rem);   /* hero */
--fs-h1:      clamp(2.25rem, 1.5rem + 3.2vw, 4rem);
--fs-h2:      clamp(1.75rem, 1.3rem + 2vw, 2.75rem);
--fs-h3:      clamp(1.375rem, 1.2rem + 0.8vw, 1.75rem);
--fs-body:    clamp(1rem, 0.95rem + 0.25vw, 1.125rem);   /* 16–18px */
--fs-small:   0.875rem;                                    /* 14px */
--fs-label:   0.75rem;                                     /* 12px, versalete */
```

- **Line-height:** display 1.05–1.1; h2/h3 1.2; corpo 1.6–1.7; labels 1.4.
- **Letter-spacing:** display −0.01em a −0.02em; corpo 0; labels em caixa alta (texto sans) **+0.12em a +0.18em**, peso 500–600.
- **Medida:** 60–72 caracteres (`max-width: 65ch`) no texto corrido.

**Regras:**
- Serifa display só em pesos 300–500. Nunca serifa em negrito, e nunca serifa em caixa alta + negrito.
- Caixa alta só em labels curtos (categoria, "Feito à mão", CTA) na fonte sans.
- Itálico da serifa para ênfase editorial ("*bolsas* feitas à mão"), no máximo uma vez por bloco.
- Corpo nunca abaixo de 16px; preço e informações de compra na sans, peso 500.
- No máximo 2 famílias e 4 arquivos de fonte carregados; `font-display: swap`.

---

## Paleta x fotos do produto

- O crochê é colorido e de textura rica: **a foto é a protagonista, a paleta é a moldura.** Fundos de foto em neutros (porcelana, linho, cinza claro, cimento queimado) para que a cor do fio saia fiel.
- **Nunca fotografar sobre `--rosa-cha` ou `--rosa-argila`:** fundo rosado contamina o balanço de branco e briga com bolsas rosa, vermelhas ou terrosas.
- O rosa aparece no layout (filetes, botões, faixas), não atrás do produto. Cards de produto ficam sobre `--porcelana` com borda `--linha` ou sem borda.
- Fotografar com luz natural difusa e cartão cinza para corrigir o branco; padronizar proporção (4:5 para catálogo) e fundo em toda a coleção.
- Em seções com fundo `--rosa-cha`, preferir fotos de ambiente/lifestyle ou detalhes da mão da Raquel, não o packshot do produto.

## Modo escuro

**Recomendação: não ter modo escuro no lançamento.** Sites de moda de luxo (editoriais, ateliês) quase sempre têm uma única identidade clara, porque a marca é a ambientação. Um tema escuro mudaria a percepção das cores das bolsas e exigiria uma segunda paleta testada. Em vez disso: fixar `color-scheme: light`, dar fundo explícito ao `body` e usar o grafite em blocos escuros pontuais (rodapé, faixa de destaque) para ter ritmo. Se um dia houver modo escuro, ele deve ser desenhado à parte (grafite `#2B292C` como fundo, porcelana como texto, rosa-argila já passa 3.75:1 sobre grafite só para títulos grandes), não uma inversão automática.

---

## CSS — Opção A

```css
:root {
  color-scheme: light;

  /* Cor */
  --porcelana:     #FAF6F4; /* fundo */
  --rosa-cha:      #F1E2DE; /* superfícies */
  --rosa-argila:   #B07173; /* decorativo e títulos ≥24px — NÃO usar em texto pequeno */
  --rosa-profundo: #8E4F55; /* links, botão primário */
  --grafite:       #2B292C; /* texto principal */
  --grafite-suave: #5B565A; /* texto secundário, borda de inputs */
  --linha:         #E2D7D3; /* divisores decorativos */

  /* Papéis */
  --bg: var(--porcelana);
  --surface: var(--rosa-cha);
  --text: var(--grafite);
  --text-muted: var(--grafite-suave);
  --link: var(--rosa-profundo);
  --btn-bg: var(--rosa-profundo);
  --btn-text: var(--porcelana);
  --btn-bg-hover: var(--grafite);

  /* Tipografia */
  --font-display: "Cormorant Garamond", "Times New Roman", serif;
  --font-body: "Manrope", system-ui, sans-serif;
  --fs-display: clamp(2.75rem, 1.6rem + 5.2vw, 5.5rem);
  --fs-h1: clamp(2.25rem, 1.5rem + 3.2vw, 4rem);
  --fs-h2: clamp(1.75rem, 1.3rem + 2vw, 2.75rem);
  --fs-h3: clamp(1.375rem, 1.2rem + 0.8vw, 1.75rem);
  --fs-body: clamp(1rem, 0.95rem + 0.25vw, 1.125rem);
  --fs-small: 0.875rem;
  --fs-label: 0.75rem;
  --tracking-label: 0.14em;
}

body { background: var(--bg); color: var(--text); font: 400 var(--fs-body)/1.65 var(--font-body); }
```

---

## Recomendação: Opção A

- **Atende ao pedido da cliente** (rosa delicado + grafite) sem cair no "rosa infantil": o rosa é empoeirado e o grafite dá peso de marca adulta.
- **Acessível de verdade:** todo texto funcional passa AA (grafite 13.43:1, secundário 6.69:1, links e botões 5.75:1); a única cor que falha em texto pequeno (rosa-argila) tem papel decorativo bem definido.
- **Respeita as fotos:** fundos quase neutros (porcelana) deixam as cores do crochê fiéis; o rosa fica no layout, não atrás do produto.
- **Já está implementada no protótipo**, então o custo de adotar é zero; B e C servem como referência caso a cliente queira algo mais quente (B) ou mais "galeria" (C).
- **Tipografia coerente e gratuita:** Cormorant + Manrope (OFL) já entregam o tom editorial; se faltar personalidade, trocar só o display por Instrument Serif ou Fraunces, sem mexer na paleta.
