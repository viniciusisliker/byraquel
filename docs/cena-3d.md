# Cena 3D das bolsas — proposta técnica

> Documento de planejamento para a vitrine 3D do site **By Raquel**.
> Stack: Next.js (App Router) + React Three Fiber (R3F) + drei.
> Objetivo: a bolsa flutuando em alta definição, com giro e zoom, mostrando bem a alça/cordão, os pontos de crochê e o relevo.
> Restrição: custo zero sempre que der. Tudo que é pago está marcado como **(opcional, pago)**, com preço aproximado e fonte.
> Situação: as fotos reais das bolsas ainda não chegaram. Até lá, trabalhamos com um modelo provisório (placeholder).

---

## 0. Resumo em 30 segundos

- **Cena:** bolsa centralizada, flutuando devagar (`<Float>`), fundo rosa suave, sombra de contato embaixo, luz de estúdio feita com `Lightformer` (sem baixar HDRI). Câmera com `CameraControls` (giro, pinça para zoom, limites) e 2 ou 3 *hotspots* que levam a câmera até a alça e até os pontos.
- **Material:** `MeshPhysicalMaterial` com **sheen** (é o que faz a linha parecer linha, e não plástico), normal map com o relevo dos pontos, AO e roughness alta. Nada de displacement em tempo real.
- **Modelo:** híbrido. Fotogrametria grátis (RealityScan Mobile ou RealityScan desktop/Meshroom) para pegar a **forma**; retopologia no Blender; *bake* de normal/AO a partir do scan; um mapa de crochê repetível (tileable) para o detalhe fino. Gaussian splat fica como experimento "hero", não como base.
- **Performance:** GLB com **Meshopt** + texturas **KTX2** (UASTC nos normais, ETC1S na cor). Meta de **≤ 3–5 MB no celular**. Canvas carregado sob demanda, com foto-pôster enquanto carrega.
- **Fallback:** aparelho fraco, modo economia de dados ou movimento reduzido → sequência 360° em imagens ou fotos em alta com zoom.

---

## 1. Cena proposta

### 1.1 Composição
- Uma bolsa por vez, centralizada, ocupando ~60–70% da altura do canvas. Origem do modelo **no centro da bolsa** (não na base), assim o giro fica natural.
- Alça para cima e levemente para trás na pose inicial, em ¾ (uns 25–35° de rotação em Y). Assim aparecem a frente, a lateral e a alça de uma vez.
- Fundo liso, sem cenário. A bolsa é o cenário.
- Sombra de contato suave embaixo (dá peso e mostra que está flutuando).

### 1.2 Câmera e controles
Para o que queremos (giro + zoom por pinça + animação até hotspots), a melhor opção é **`<CameraControls>`** do drei (usa a lib `camera-controls`). Ela tem transição animada (`setLookAt(..., true)`), amortecimento e limites. `OrbitControls` também serve, mas animar a câmera até um ponto exige código manual. `PresentationControls` gira o *objeto* (e não a câmera) e não faz zoom de pinça de verdade. Ele é ótimo para um "card" decorativo, mas fraco para inspecionar pontos.

Valores iniciais sugeridos (bolsa com ~30 cm, escala 1 unidade = 1 m):

| Parâmetro | Valor | Motivo |
|---|---|---|
| `fov` | 30–35 | Lente "de produto", com menos distorção |
| `minDistance` / `maxDistance` | 0.18 / 1.2 | Perto o bastante para ver o ponto, sem atravessar a malha |
| `minPolarAngle` / `maxPolarAngle` | 0.35π / 0.62π (~63°–112°) | Não deixa olhar de baixo nem de cima demais (esconde o fundo da bolsa, se estiver feio) |
| azimute | livre (360°) | Ver a bolsa toda |
| `smoothTime` (CameraControls) | 0.25–0.35 | Amortecimento suave. No `OrbitControls`, o equivalente é `enableDamping` + `dampingFactor≈0.08` |
| pan | desligado (`truck` desativado) | No celular, arrastar com 2 dedos para os lados confunde |
| `dollyToCursor` | ligado no desktop | O zoom vai para onde está o mouse |

**Mobile/touch:** 1 dedo gira, pinça faz zoom, 2 dedos *não* fazem pan. No `CameraControls`: `touches.one = ROTATE`, `touches.two = DOLLY` (sem TRUCK). Importante: o canvas captura o gesto, então **não pode ocupar a tela inteira no celular**. Senão o usuário não consegue rolar a página. Use altura de ~70svh e deixe margem para o dedo rolar, ou só ative a interação depois de um toque ("toque para girar").

### 1.3 Flutuação
`<Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.4} floatingRange={[-0.01, 0.01]}>`. O movimento deve ser quase imperceptível: um respiro, não um barco. Com `prefers-reduced-motion`, desligue (`speed={0}`) ou nem renderize o Float.

### 1.4 Hotspots de detalhe
- No Blender, crie *Empties* nomeados `hotspot_alca`, `hotspot_ponto`, `hotspot_fecho` no lugar exato. Eles vão dentro do GLB, e a posição fica com o modelo, não no código.
- No R3F, leia esses nós e desenhe um botão com `<Html>` do drei (um círculo pequeno, `occlude` para sumir atrás da bolsa).
- Ao clicar: `controls.setLookAt(camPos..., alvo..., true)` leva a câmera até ~0.2 m do ponto. Mostre um texto curto ("Ponto alto em fio de algodão, feito à mão") e um botão "voltar".
- O hotspot "ponto" é o momento de mostrar o detalhe. É aí que o normal map de alta resolução (ou o mapa tileable) se paga.

### 1.5 Revelar ao rolar (opcional)
Não use `ScrollControls` do drei: ele assume a rolagem da página inteira. Prefira uma progressão simples: `IntersectionObserver` (ou `motion`/GSAP ScrollTrigger fora do canvas) escreve um valor 0→1 num `ref`, e o `useFrame` usa esse valor para girar a bolsa de 0° a 35° e aproximar a câmera. Se o usuário já interagiu, a rolagem para de controlar a câmera.

---

## 2. Materiais

### 2.1 Base: `MeshPhysicalMaterial`
| Propriedade | Valor inicial | Observação |
|---|---|---|
| `color` / `map` | foto da linha (sRGB) | Cor real calibrada (ver §3.4) |
| `roughness` | 0.8–0.95 | Linha de algodão é fosca. Fio náutico/poliéster brilha mais (0.5–0.7) |
| `metalness` | 0 | Sempre |
| `sheen` | 0.6–1.0 | **O segredo do tecido.** Dá o brilho aveludado na borda das fibras |
| `sheenRoughness` | 0.5–0.8 | Mais alto = brilho mais espalhado, mais "felpudo" |
| `sheenColor` | um tom mais claro e dessaturado da cor da linha | Em linha rosa, um rosa quase branco |
| `normalMap` + `normalScale` | relevo dos pontos; escala 1–1.5 | É ele que mostra o crochê |
| `aoMap` | sombra dentro dos pontos | Na three atual, não precisa mais de `uv2` (as texturas têm `.channel`) |

O glTF já suporta sheen (extensão `KHR_materials_sheen`). O Blender exporta o sheen do Principled BSDF, e o `GLTFLoader` cria o `MeshPhysicalMaterial` sozinho. Ajuste fino pode ser feito em código depois.

### 2.2 Relevo: por que não usar displacement
`displacementMap` move vértices. Para o relevo de um ponto de crochê (~3–5 mm) aparecer, a malha precisaria de **centenas de milhares a milhões** de triângulos. Isso é inviável no celular. Ordem de preferência:
1. **Normal map** (padrão): engana a luz, custa só uma textura.
2. **Geometria real** só onde a silhueta importa: borda da boca da bolsa, alça, franjas, pompons. Silhueta não se finge com normal map.
3. **Parallax/POM:** a three não tem isso pronto no `MeshPhysicalMaterial`. Exige shader customizado (`onBeforeCompile`). Só vale se, no zoom máximo, o normal map ficar "chapado" demais. Deixar para depois.

### 2.3 Detalhe fino repetível (detail map)
O problema: uma textura única de 2k espalhada na bolsa inteira dá ~1 pixel por mm, o que fica borrado no zoom. A solução é separar em duas escalas:
- **Macro** (UV única, 1k–2k): forma, dobras, costuras, AO geral. Vem do *bake* do scan.
- **Micro** (tileable, 512–1k, repetido muitas vezes): a torção do fio e o ponto em si.

Na three, cada textura escolhe seu conjunto de UV via `texture.channel`. Dá para pôr o mapa tileable no canal 1 (UV com `repeat` alto, `RepeatWrapping`). Só que o material tem **um** `normalMap`. Para somar macro + micro existem dois caminhos:
- **(a) Simples:** combinar tudo no bake (Blender) num único normal de 2k–4k. É o que recomendamos para começar.
- **(b) Melhor zoom:** shader com `onBeforeCompile` que mistura um segundo normal ("detail normal", técnica *whiteout/RNM*). Umas 20 linhas de GLSL. Fazer só se o hotspot de zoom pedir.

### 2.4 Como produzir os mapas de crochê
| Caminho | Ferramenta | Custo |
|---|---|---|
| Bake de high-poly → low-poly | **Blender** (Cycles → Bake: Normal, AO). O high-poly vem do scan ou de pontos modelados | Grátis |
| Foto plana → normal/AO/rough | **Materialize** (Bounding Box Software, Windows) | Grátis |
| Procedural (padrão de ponto paramétrico, tileable por definição) | **Material Maker** (open source) ou Geometry Nodes do Blender | Grátis |
| Pintura 3D / ajustes | **ArmorPaint** | Código aberto (compilar = grátis). Binário pronto é pago, verificar preço |
| Foto → material, IA | Substance 3D Sampler **(opcional, pago)** | Assinatura Adobe, verificar preço |

**Receita para mapa tileable a partir de foto:** foto bem de cima de um pedaço plano de crochê (amostra da Raquel, ~10×10 cm), com luz difusa, sem sombra dura → recortar quadrado → tornar repetível (Materialize tem *Make Seamless*; ou GIMP *Filtros → Mapa → Tornar lado a lado*) → gerar height → normal, AO e roughness no Materialize. **Melhor ainda:** pedir à Raquel uma amostra do mesmo ponto e da mesma linha de cada bolsa.

### 2.5 Alça / cordão
- Modelar como **curva** no Blender (Bezier → Geometry → Bevel com perfil circular) ou, em código, `TubeGeometry` sobre uma `CatmullRomCurve3`. Em ambos, a UV corre **ao longo** do tubo, perfeita para um mapa repetido.
- Normal map de **fio torcido** (listras diagonais) repetido ao longo do comprimento (`repeat.x` alto). Dá para fazer proceduralmente (Material Maker ou Blender: textura *Wave* em diagonal → bake).
- Se a alça for de corrente, couro ou madeira: material próprio, separado, e com geometria real.
- Polígonos: 8–12 lados no perfil bastam. A silhueta redonda vem do normal map + sheen.

---

## 3. Iluminação

### 3.1 Ambiente (IBL)
Duas opções, ambas grátis:
- **`<Environment>` com `Lightformer`s** (recomendado): monta um "softbox" virtual em código, sem baixar arquivo. Exemplo: um retângulo grande em cima (luz principal), um à esquerda (preenchimento), uma faixa fina atrás (recorte/rim). Use `frames={1}` para renderizar uma vez só.
- **HDRI local:** um `.hdr` de estúdio em **1k** (~1–1.5 MB) do Poly Haven (CC0), servido de `/public/hdri/`. **Não use `preset="studio"` em produção**: os presets baixam o arquivo de um CDN externo.

### 3.2 Luz principal e rim
- Uma `directionalLight` fraca como *key* (só se precisar de sombra/realce direcional). O IBL faz quase todo o trabalho.
- **Rim light atrás** é o que mais valoriza crochê: acende o sheen e a "penugem" da borda, e separa a bolsa do fundo.

### 3.3 Tone mapping e cor
- R3F já configura `outputColorSpace = sRGB`. Texturas de cor ficam em sRGB. Normal, roughness e AO ficam lineares (o GLTFLoader faz isso sozinho).
- Tone mapping: o padrão do R3F é ACES, que **desatura e escurece rosas**. Para produto, testar **`NeutralToneMapping`** (Khronos PBR Neutral, feito para cor fiel de e-commerce) e **`AgXToneMapping`**. Nossa aposta é Neutral. Configure com `<Canvas gl={{ toneMapping: THREE.NeutralToneMapping }}>`.
- Comparar sempre lado a lado com a foto real da bolsa, na mesma tela.

### 3.4 Sombras
- **`ContactShadows`**: barata e bonita. Como a bolsa flutua, a sombra deveria "respirar" junto. Isso exige recalcular todo frame (`frames={Infinity}`), o que é caro no celular. Opções: no desktop, dinâmica; no celular, `frames={1}` (estática) ou uma **PNG de sombra pré-renderizada** num plano, mudando só a opacidade/escala junto com o Float (custo zero).
- **`AccumulativeShadows` + `RandomizedLight`**: sombra suave de altíssima qualidade, mas acumulada em vários frames e pensada para objeto parado. Boa para um modo "foto" no desktop, não para o padrão.

### 3.5 Fundo e paleta
- Fundo do canvas = mesma cor da seção do site (ex.: rosa suave `#F4E6E8`, valor a confirmar com a identidade visual). Use `<color attach="background" args={['#F4E6E8']} />`, ou canvas transparente (`gl={{ alpha: true }}`) com o fundo feito em CSS. O transparente facilita gradiente e troca de tema.
- Em seção grafite (`#2B2B2F`), suba o rim light e reduza a sombra de contato.
- Cuidado: o tone mapping altera o fundo se ele for desenhado *dentro* da cena. Fundo em CSS evita a diferença de tom entre o canvas e a página.

---

## 4. Performance no celular

### 4.1 Orçamentos
| Item | Celular | Desktop |
|---|---|---|
| Triângulos (bolsa + alça) | 30–60 mil | 100–150 mil |
| Texturas de cor | 1k (1024²) | 2k |
| Normal (bolsa) | 2k | 2k–4k |
| Tileable de detalhe | 512–1k | 1k |
| Draw calls | ≤ 5 (bolsa, alça, ferragem) | ≤ 10 |
| **Peso total baixado** | **≤ 3–5 MB** | ≤ 8–12 MB |
| `dpr` | `[1, 1.5]` | `[1, 2]` |

### 4.2 LOD
`<Detailed distances={[0, 0.6, 1.0]}>` com 2–3 versões (100% / 40% / 15%). Gere-as com `gltf-transform simplify` ou o Decimate do Blender. Num visualizador de produto o LOD ajuda pouco (a câmera fica perto). O ganho maior é ter **dois GLBs por tier** (mobile/desktop) e escolher qual baixar.

### 4.3 Pipeline de arquivo
```
Blender (.blend) → exporta .glb (sem compressão)
  → gltf-transform: dedup, prune, weld, resize, simplify (LOD)
  → gltf-transform: meshopt (geometria)
  → gltf-transform: uastc (normal, AO/rough) + etc1s (baseColor) → KTX2
  → gltfjsx --types  (gera o componente React tipado)
```
Comandos (conferir `npx @gltf-transform/cli --help`; as flags mudam entre versões):
```bash
npx @gltf-transform/cli optimize in.glb tmp.glb --compress meshopt --texture-compress false
npx @gltf-transform/cli uastc tmp.glb tmp2.glb --slots "{normalTexture,occlusionTexture,metallicRoughnessTexture}" --level 2 --zstd 18
npx @gltf-transform/cli etc1s tmp2.glb out.glb --slots "{baseColorTexture,sheenColorTexture}" --quality 200
npx gltfjsx out.glb --types --output components/three/models/BolsaAurora.tsx
```
As etapas KTX2 precisam do `toktx` (KTX-Software, grátis) instalado.

### 4.4 Draco ou Meshopt? → **Meshopt**
- Decodifica muito mais rápido e o decoder é menor (não baixa um WASM de ~300 KB à parte).
- Combina bem com gzip/brotli do servidor/CDN.
- O Draco às vezes comprime um pouco mais a geometria *pura*, mas no nosso caso **quem pesa são as texturas**, não a malha. A diferença não compensa.
- `useGLTF(url, false, true)`: o 3º argumento liga o Meshopt no drei.

### 4.5 Texturas KTX2/Basis
- KTX2 fica comprimido **também na memória da GPU** (PNG/JPG/WebP são descompactados em RGBA cheio). No celular, é isso que evita crash por falta de memória.
- **UASTC** para normal maps (preserva detalhe, sem blocos). **ETC1S** para cor e sheen (bem menor, perda aceitável).
- O transcoder Basis vai em `/public/basis/` (copiar de `three/examples/jsm/libs/basis/`), para não depender de CDN externo.

### 4.6 Runtime
- `dpr={[1, 1.5]}` no celular. `<PerformanceMonitor onDecline={() => setDpr(1)} onIncline={...}>` ajusta em tempo real. Se cair várias vezes (`flipflops`), troque para o fallback.
- **`frameloop`:** o `Float` anima todo frame, então `"demand"` não ajuda enquanto ele estiver ligado. Estratégia:
  - canvas fora da tela (IntersectionObserver) → `frameloop="never"`;
  - tier baixo ou movimento reduzido → sem Float + `frameloop="demand"` (só renderiza quando o usuário mexe).
- `gl={{ antialias: true, powerPreference: 'high-performance' }}`. Desligar `shadows` do renderer (usamos ContactShadows).
- **Carregamento:** o Canvas vai num Client Component importado com `next/dynamic(() => import(...), { ssr: false })`. No App Router, o `ssr:false` só é permitido dentro de um componente `'use client'`. Enquanto carrega: a **foto-pôster** (`next/image`, prioridade alta) ocupa exatamente o mesmo espaço, e o canvas aparece por cima com fade quando o `<Suspense>` resolve. Comece a baixar o GLB só quando a seção estiver perto da tela (`useGLTF.preload` disparado pelo IntersectionObserver).

---

## 5. Fallback

### 5.1 Detecção (em ordem)
| Sinal | Como | Ação |
|---|---|---|
| Sem WebGL2 | `canvas.getContext('webgl2') === null` | Fallback |
| `prefers-reduced-motion` | `matchMedia` | 3D sem Float nem animação de câmera, ou fallback estático |
| Economia de dados | `navigator.connection?.saveData` (só Chromium) | Fallback, com botão "ver em 3D" |
| Pouca memória | `navigator.deviceMemory <= 2` (só Chromium; Safari não expõe) | GLB mobile + dpr 1, ou fallback |
| GPU fraca | `detect-gpu` (pmndrs) → `tier 0/1`. Hospedar os benchmarks localmente | Tier |
| Queda de FPS em uso | `PerformanceMonitor` (`onFallback`) | Troca para fallback em tempo real |

Sempre deixar o usuário escolher: "Ver em 3D / Ver fotos".

### 5.2 O que mostrar
- **Giro 360° por sequência de imagens:** 24–36 fotos WebP/AVIF (~40–80 KB cada) da bolsa girando no prato. Arrastar troca o frame. É barato e funciona em qualquer aparelho. **E é feito com as mesmas fotos da fotogrametria** (§6.3), sem custo extra.
- **Fotos estáticas em alta + zoom** (pinch-zoom nativo ou lightbox). É o mínimo garantido.

### 5.3 `<model-viewer>` (Google): vale comparar
| | R3F + drei | `<model-viewer>` |
|---|---|---|
| Controle de material (sheen ajustado, detail normal, shader) | Total | Limitado ao que vem no glTF |
| Hotspots, pôster, lazy-load, AR (Quick Look/Scene Viewer) | Fazemos à mão | **Prontos** |
| Integração visual com o site (cena, transições, scroll) | Total | Web component isolado |
| Peso de JS | three + R3F + drei (~200–300 KB gz) | ~250 KB gz (inclui three) |

**Conclusão:** R3F como principal (é onde temos controle de sheen, luz e hotspots animados). `<model-viewer>` é o plano B se o prazo apertar, e serve para dar um botão de **AR no celular** com o mesmo GLB (+ USDZ para iOS) sem esforço.

---

## 6. Como gerar o modelo 3D a partir das bolsas reais

### 6.1 Comparativo
Preços e status verificados por busca em 02/12/2026 (ver Fontes). **Confirmar no site antes de pagar.**

| Método | Prós | Contras | Custo | Qualidade para crochê | Esforço | Equipamento |
|---|---|---|---|---|---|---|
| **Fotogrametria: RealityScan** (Epic; o RealityCapture virou RealityScan 2.0 em 2025, com app móvel separado) | Desktop muito preciso; mobile guia a captura; máscara por IA | Desktop: Windows + GPU NVIDIA (CUDA) para malha. Mobile processa na nuvem com limites | **Grátis** abaixo de US$ 1 mi/ano de receita. Mobile grátis, inclusive uso comercial | Forma ótima. Relevo de ponto: bom com fotos nítidas e próximas. **Furos finos viram "pele"**. Penugem vira ruído | Médio | Celular, prato giratório, luz difusa |
| **Polycam** | App fácil, também gera splat | Plano grátis limitado; exportação boa é paga | Grátis limitado; pago **(opcional)** ~US$ 12–30/mês, preços variam entre fontes, **verificar preço** | Igual à fotogrametria em geral, um pouco menos controle | Baixo | Celular |
| **KIRI Engine** | Tem modo para objeto sem textura; splat + malha | 3DGS e limites maiores só no Pro | Grátis limitado; Pro **(opcional)** ~US$ 79,99/ano no site, app store varia, **verificar preço** | Parecido com Polycam | Baixo | Celular |
| **Meshroom** (AliceVision, open source) | 100% grátis e local, sem limite | Lento; malha densa precisa de GPU NVIDIA; interface técnica | Grátis | Similar ao RealityScan, com mais ruído | Alto | PC com GPU |
| **Gaussian splatting** (Postshot, KIRI Pro, Polycam, Scaniverse; render com **Spark** ou `@mkkellogg/gaussian-splats-3d`) | **O mais fotorrealista**: penugem, translucidez e furos aparecem "de verdade" | Não é malha: luz e sombra vêm "assadas" da foto (não reage à nossa iluminação nem à paleta); arquivo de 5–50 MB (SPZ ajuda); ordenação pesa no celular; bordas com "névoa" | Scaniverse grátis (exporta PLY/SPZ); Postshot grátis só **não comercial**, Indie **(opcional, pago)** verificar preço; Luma descontinuou a captura | Visual excelente, interação limitada | Médio | Igual à fotogrametria |
| **IA imagem→3D** (Meshy, Tripo; open: Hunyuan3D-2.x, TRELLIS) | Rápido; serve para **placeholder** já | **Perde o ponto** (inventa textura "parecida"); topologia ruim; Meshy grátis sai em CC BY 4.0; licença do Hunyuan exclui UE/Reino Unido/Coreia do Sul | Meshy: grátis 100 créditos/mês, Pro **(opcional)** US$ 20/mês. Tripo: grátis ~200–300 créditos, pago a partir de ~US$ 16–20/mês, **verificar preço**. Open source: grátis, mas precisa de GPU com muita VRAM | Ruim para detalhe; ok para silhueta | Muito baixo | Nenhum (1–4 fotos) |
| **Modelagem manual no Blender** | Controle total; malha limpa; pontos perfeitos via Geometry Nodes (instanciar um "ponto" ao longo de curvas) e bake | Mais lento; exige alguém com prática em Blender; risco de ficar "perfeito demais" (sem a mão da artesã) | Grátis | Detalhe excelente e controlável. Forma depende de referência | Alto (dias por bolsa) | Nenhum |

### 6.2 Recomendação: híbrido
1. **Agora (sem fotos):** placeholder. Uma bolsa genérica modelada no Blender (ou gerada por IA no Meshy/Tripo grátis, **só para desenvolvimento, não para publicar**) com o material de crochê procedural. Isso destrava todo o código: cena, hotspots, pipeline, fallback.
2. **Com a bolsa real:** **fotogrametria** (RealityScan Mobile para começar; RealityScan desktop ou Meshroom se houver PC com NVIDIA) → **retopologia** no Blender (Quad Remesher é pago; usar Remesh/Decimate + retopo manual, que é grátis) → **bake** de normal + AO do scan denso para o low-poly → **mapa tileable** do ponto (§2.4) para o zoom → **alça refeita** como curva (o scan quase sempre estraga alças finas).
3. **Experimento "hero" (opcional):** splat da bolsa principal com Scaniverse (grátis) ou Postshot, renderizado com Spark, em uma página/campanha específica. Se impressionar e rodar no celular médio, vira destaque. Não substitui a malha no catálogo.

**Por quê:** a fotogrametria dá a forma *real* (com a mão da Raquel) de graça. O bake transfere o relevo real. O mapa tileable cobre o zoom extremo que nenhum scan de celular alcança. E tudo continua reagindo à nossa luz e paleta, coisa que o splat não faz.

### 6.3 Checklist de captura (celular) para Raquel / Vinícius
**Preparação**
- [ ] **Nunca** passar spray, talco ou fosqueador na bolsa. Ela é o produto. Crochê já é fosco o suficiente.
- [ ] Encher a bolsa por dentro (papel de seda ou plástico-bolha) para ela ficar na forma de uso. Esconder o enchimento.
- [ ] Alça presa na posição final (fio de nylon transparente, ou um suporte fino que depois é apagado), sem balançar.
- [ ] Prato giratório (vale um de bolo, ~R$ 30–60, ou um banquinho que gire). Fundo neutro **fosco** (cartolina cinza-claro).
- [ ] **Marcadores:** folhas impressas com padrões/números ou jornal **em volta da bolsa, no prato** (nunca sobre a bolsa). Ajudam o software a se localizar.
- [ ] Luz **difusa** e uniforme: dia nublado perto da janela, ou 2–3 luminárias atrás de lençol/papel vegetal. Sem sol direto, sem flash.
- [ ] (Opcional, barato) Luz polarizada cruzada: filme polarizador na luz + filtro polarizador na lente. Tira o brilho, útil se o fio for brilhante (fio náutico).

**Captura**
- [ ] Câmera em modo manual se possível: foco travado, exposição travada, **sem HDR, sem modo retrato**, ISO baixo. Celular apoiado ou mão firme. **Zero tremido** (conferir dando zoom em cada foto).
- [ ] **3 alturas** em volta: baixa (~15°), média (~35°), alta (~60°). Mais um anel por cima.
- [ ] Girar o prato **10–15° por foto**: 24–36 fotos por altura → **~80–150 fotos** no total. Cada foto deve sobrepor 60–70% da anterior.
- [ ] **Alça:** passada extra só dela, fotos próximas, de vários lados.
- [ ] **Detalhe:** 10–20 fotos bem próximas (10–15 cm) dos pontos, alça e fecho. Servem para o mapa de detalhe e para os hotspots.
- [ ] Virar a bolsa e repetir para o fundo, se o fundo aparecer.
- [ ] Foto de um **cartão de cor** (ou folha branca) na mesma luz, para calibrar a cor.
- [ ] Medir a bolsa com fita (altura, largura, profundidade, comprimento da alça), para a escala real.
- [ ] **Bônus:** a volta na altura média, com a câmera parada e o prato girando, já serve como **sequência 360°** do fallback.

---

## 7. Estrutura de pastas e código

```
app/
  (loja)/bolsas/[slug]/page.tsx        ← Server Component; pôster + <BagViewer>
components/three/
  BagViewer.tsx      ← 'use client'; detecção de tier, dynamic(ssr:false), fallback
  BagScene.tsx       ← Canvas, luz, controles, sombra
  BagModel.tsx       ← gerado pelo gltfjsx (um por bolsa ou genérico por URL)
  Hotspots.tsx       ← lê empties hotspot_* e faz <Html> + setLookAt
  materials/crochet.ts  ← ajustes de sheen / detail normal
  useDeviceTier.ts   ← WebGL2, deviceMemory, saveData, reduced-motion, detect-gpu
  Spin360.tsx        ← fallback de sequência de imagens
public/
  models/<slug>/<slug>.mobile.glb, <slug>.desktop.glb
  textures/crochet/ponto-alto_normal.ktx2 ...   ← tileables compartilhados
  hdri/studio_1k.hdr            ← se não usar só Lightformers
  basis/                        ← transcoder KTX2
  spin/<slug>/00.webp ... 35.webp
scripts/optimize-model.sh       ← pipeline gltf-transform da §4.3
3d-src/  (FORA do git ou via Git LFS) ← .blend, scans brutos, fotos de captura
```

Esboço do `BagScene.tsx`:

```tsx
'use client'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { CameraControls, ContactShadows, Environment, Float, Lightformer,
         PerformanceMonitor, useGLTF } from '@react-three/drei'
import { Suspense, useRef, useState } from 'react'

function Bag({ url }: { url: string }) {
  const { scene } = useGLTF(url, false, true) // sem Draco, com Meshopt
  return <primitive object={scene} />
}

export default function BagScene({ url, calm = false }: { url: string; calm?: boolean }) {
  const [dpr, setDpr] = useState(1.5)
  const controls = useRef<CameraControls>(null)
  return (
    <Canvas dpr={dpr} frameloop={calm ? 'demand' : 'always'} camera={{ fov: 32, position: [0.5, 0.15, 0.7] }}
      gl={{ alpha: true, antialias: true, toneMapping: THREE.NeutralToneMapping }}>
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)} />
      <Suspense fallback={null}>
        <Float speed={calm ? 0 : 1.2} rotationIntensity={0.15} floatIntensity={0.4}>
          <Bag url={url} />
        </Float>
        <ContactShadows position={[0, -0.2, 0]} opacity={0.35} blur={2.5} scale={1} frames={calm ? 1 : Infinity} />
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={2} position={[0, 2, 1]} scale={[3, 2, 1]} />
          <Lightformer form="rect" intensity={0.6} position={[-2, 0.5, 1]} scale={[1, 2, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[0, 0.5, -2]} scale={[2, 0.3, 1]} /> {/* rim */}
        </Environment>
      </Suspense>
      <CameraControls ref={controls} makeDefault minDistance={0.18} maxDistance={1.2}
        minPolarAngle={Math.PI * 0.35} maxPolarAngle={Math.PI * 0.62} smoothTime={0.3} />
    </Canvas>
  )
}
```
*(Falta, de propósito: KTX2Loader via 4º argumento do `useGLTF`, hotspots, e o desligamento de TRUCK no touch: `controls.touches.two = CameraControlsImpl.ACTION.TOUCH_DOLLY`.)*

---

## 8. Riscos e perguntas em aberto

**Riscos**
- **Fidelidade de cor**: rosa é a cor mais traiçoeira em tela (tone mapping, telas diferentes, foto sem calibração). Mitigar: cartão de cor na captura, Neutral tone mapping, comparar com foto real.
- **Furos do crochê** (pontos abertos, rendados): a fotogrametria os fecha. Se o vazado for parte da identidade da peça, precisamos de **alpha map** (recorte), o que custa ordenação de transparência e cuidado com sombras.
- **Alças finas e franjas** quase sempre saem quebradas no scan → remodelar. Isso consome tempo de Blender.
- **Tempo de Blender por bolsa** (retopo + bake + ajuste): estimativa de 1–2 dias no início, caindo com prática. Escala mal para um catálogo grande → talvez 3D só para as peças "carro-chefe" e o 360° em imagens para o resto.
- **Rolagem no celular** travada pelo canvas (§1.2). Testar em iPhone e Android reais.
- **Peso**: um normal de 4k mal comprimido sozinho estoura o orçamento mobile.
- **Licenças**: saídas do Meshy grátis são CC BY 4.0; Hunyuan3D tem restrição territorial; Postshot grátis é não comercial. Nada disso deve ir para produção sem checar.
- **Splat**: bonito, mas pode decepcionar no celular médio e não combina com a nossa luz. Tratar como experimento.

**Perguntas em aberto**
1. Quantas bolsas terão 3D no lançamento? Todas, ou só 2–3 carro-chefe?
2. Quem vai operar o Blender (retopo/bake)? Vinícius, freelancer **(opcional, pago)** ou aprender no projeto?
3. Há PC Windows com GPU NVIDIA disponível (RealityScan desktop/Meshroom)? Se não, só app móvel/nuvem.
4. Que fios a Raquel usa (algodão, barbante, fio náutico, ráfia)? Isso muda roughness, sheen e a técnica de captura.
5. As bolsas têm partes vazadas importantes, forro, ferragens metálicas, pompons?
6. Queremos AR ("ver na minha mesa") já no lançamento? Se sim, `<model-viewer>` + USDZ entram no escopo.
7. Cores exatas da paleta (rosa e grafite) e se o fundo do 3D muda por seção.
8. Variações de cor da mesma bolsa: trocar só a textura/cor no material (barato) ou escanear cada uma?

---

## Fontes

As páginas oficiais **não puderam ser abertas diretamente** neste ambiente (a rede da sessão bloqueou os domínios). Os dados abaixo vieram de **resultados de busca na web em 02/12/2026**, a partir destes links. **Abrir e confirmar antes de qualquer decisão de compra.**

- RealityCapture → RealityScan 2.0, licença grátis < US$ 1 mi: https://www.realityscan.com/news/realityscan-20-new-release-brings-powerful-new-features-to-a-rebranded-realitycapture · https://www.cgchannel.com/2025/06/epic-games-releases-realityscan-2-0-and-realityscan-mobile-1-7/ · https://all3dp.com/4/realitycapture-is-now-realityscan-its-free-and-has-powerful-new-ai-features/
- Polycam (preços variam entre fontes): https://poly.cam/pricing · https://www.getapp.com/emerging-technology-software/a/polycam/
- KIRI Engine (Pro, 3DGS só no Pro): https://www.kiriengine.app/pricing · https://digitalproduction.com/2025/09/13/faster-wider-cleaner-kiri-engine-4-0-drops-mobile-scan-limits/
- Luma (captura descontinuada na prática): https://radiancefields.com/radiance-field-uploads-suspended-on-luma-ai · https://scaniverse.com/news/creating-splats-which-app-to-choose
- Scaniverse / SPZ: https://nianticspatial.com/products/scaniverse · https://github.com/nianticlabs/spz
- Postshot (Free não comercial): https://activation.jawset.com/shop/pricing · https://activation.jawset.com/eula
- Spark (renderer de splat para three.js, MIT): https://sparkjs.dev/ · https://github.com/sparkjsdev/spark
- GaussianSplats3D (manutenção modesta, limitações no mobile): https://github.com/mkkellogg/GaussianSplats3D
- Meshy (Free 100 créditos, CC BY 4.0; Pro US$ 20/mês): https://docs.meshy.ai/webapp/pricing · https://help.meshy.ai/en/articles/12062933-meshy-pricing-plans-free-pro-studio-enterprise
- Tripo (números divergentes): https://tripo3d.ai/pricing · https://www.tripo3d.ai/help/billing/which-tripo-ai-plan-is-right-for-me
- Hunyuan3D 2.1 (licença com exclusão territorial): https://huggingface.co/tencent/Hunyuan3D-2/blob/main/LICENSE · https://huggingface.co/tencent/Hunyuan3D-2.1/tree/main

Não verificados nesta rodada (conferir): TRELLIS/TRELLIS.2 (Microsoft) e licença; preço do ArmorPaint e do Substance 3D Sampler; flags atuais do `@gltf-transform/cli` e do `gltfjsx`; requisitos de GPU do RealityScan 2.0 e do Meshroom.
