# POC 3D: bolsa concha rosa nude

Prova de conceito de bolsa 3D com relevo de crochê, que gira e aproxima no navegador e é leve no celular. Stack: three.js r187 + React Three Fiber 9 + drei 10.

- Demo: `poc/` (`cd poc && npm i && npm run dev`).
- Parâmetros de URL pra prints: `?model=procedural|trellis|hunyuan|triposg`, `?tex=procedural|photo|plain`, `?view=full|close|side|top`, `?rotate=1`, `?ui=0`.

## Qual bolsa e por quê

**Rosa nude concha (foto 02).** É a melhor foto pra textura entre as duas candidatas:

- está de frente, centrada e ocupa ~70% do quadro, com os 12 gomos visíveis de ponta a ponta;
- o ponto em relevo (cordão torcido + "conta" em cada carreira) aparece com luz lateral suave, sem estourar;
- a forma (leque que abre a partir da boca franzida) é bem definida, e isso dá pra modelar de forma paramétrica;
- a branca perolada (foto 13) aparece pequena no quadro, com fundo poluído e a etiqueta da marca no meio da frente. Ia exigir retoque antes de servir de textura.

Limite das fotos atuais: todas têm **960×1280 px** (compressão de WhatsApp). Cada gomo tem ~62 px de largura e cada carreira ~35 px na foto 02. Isso é o teto de nitidez de qualquer coisa derivada dessas fotos.

## Comparativo

| | (a1) Procedural (shader) | (a2) Procedural + textura da foto | (b) Fotogrametria / splat (com fotos 360°) | (c) IA imagem→3D |
|---|---|---|---|---|
| **Relevo dos pontos** | Alto e nítido em qualquer zoom, mas "limpo demais" (parece massinha no close) | Médio: cara de fio de verdade, mas mole no close (60 px por gomo esticados) | Malha: médio-alto (relevo grosso na malha, fino na textura). Splat: o mais alto, mostra até as fibras | _ver seção (c)_ |
| **Fidelidade à peça real** | Média: forma e cor certas, ponto estilizado | Média-alta no material; a forma é a mesma estilizada | Altíssima: é a própria peça | _ver seção (c)_ |
| **Peso no celular** | ~360 KB gz de JS (three/R3F/drei, compartilhado) + **0 KB** de textura; ~200 mil triângulos; textura gerada em ~0,1 s (desktop) | igual a (a1) + **68 KB** de textura | GLB: 2–5 MB (Meshopt + KTX2). Splat: 3–10 MB (SOG/SPZ) | GLB 1–30 MB antes de otimizar |
| **Custo** | R$ 0 | R$ 0 | R$ 0 a ~US$ 18/mês (app); dá pra fazer 100% grátis no desktop | Grátis (open source) ou US$ 0,30–0,50 por modelo nos pagos |
| **Tempo** | Feito. Cada modelo novo de bolsa = ~1 dia de modelagem (forma + ponto próprios) | +1 h por bolsa (recorte + script) | 30–45 min de fotos + 1–2 h de processamento e limpeza por bolsa | Minutos por bolsa, mais limpeza |
| **Esforço da Raquel** | Nenhum | 1 foto frontal boa (perto, luz difusa, arquivo original) | Uma sessão de fotos por bolsa (roteiro abaixo) | 1 foto boa |

## (a) Hoje, só com a foto

O que foi feito (`poc/src/`):

- **Forma** (`bagGeometry.ts`): superfície paramétrica da concha. Cada um dos 12 gomos sai da boca franzida e abre em leque até o contorno redondo. Os gomos são **deslocamento real na malha**, por isso a silhueta fica ondulada. A frente é espelhada pra fazer as costas, e a boca é um cordão (tubo) com o mesmo ponto.
- **Ponto de crochê procedural** (`crochetTexture.ts`): um tile de 1 gomo × 2 carreiras gerado no navegador (altura → normal map, AO, albedo, roughness), sem baixar nada. As proporções do ponto foram medidas na foto: o gomo tem ~1,8× a altura da carreira.
- **Textura derivada da foto** (`scripts/derive_photo_texture.py`): recorta 2 gomos × 4 carreiras da foto 02, achata a luz e emenda as bordas pra repetir. Daí saem a altura (passa-alta da luminância), o normal e o AO. A cor foi calibrada à mão, porque a foto tem dominante laranja da luz de casa. **Só o tile tratado vai pro repo; a foto original não.**
- **Corrente grumet**: ~75 elos (um `InstancedMesh`, 1 draw call), metal dourado rosé, com argolas e mosquetões nas quinas.
- **Estúdio**: softboxes como `Lightformer` (o env map é gerado na GPU, sem baixar HDRI), sombra de contato, tone mapping Neutral (não lava o rosa) e prato giratório.

### Prints

| Procedural, inteira | Procedural, close |
|---|---|
| ![](poc-3d/a-procedural-inteira.png) | ![](poc-3d/a-procedural-close.png) |

| Textura da foto, inteira | Textura da foto, close |
|---|---|
| ![](poc-3d/a-foto-inteira.png) | ![](poc-3d/a-foto-close.png) |

| Só a forma (sem textura) | Lado | Cima |
|---|---|---|
| ![](poc-3d/a-forma-sem-textura.png) | ![](poc-3d/a-procedural-lado.png) | ![](poc-3d/a-procedural-cima.png) |

Vídeo girando (~9 s, gravado com Playwright): [`poc-3d/a-giro.mp4`](poc-3d/a-giro.mp4)

### O que aprendi com (a)

- A **forma** fica convincente rápido; é a parte que mais "vende" a concha.
- O **procedural** ganha em nitidez e peso (0 KB), mas perde em alma: no close parece massinha. Dá pra melhorar (fio com torção, variação por ponto, fiapos), mas é trabalho artesanal por tipo de ponto.
- A **textura da foto** tem a cara certa do fio de malha (brilho acetinado, vincos), mas é limitada pelos 960 px do WhatsApp.
- **Limitações conhecidas**: a emenda lateral frente/costas aparece espelhada; o ponto repete idêntico em todos os gomos; o fundo da bolsa não foi modelado à parte. Cada bolsa nova (vazada, pipoca, juta…) exige modelagem nova. **(a) não escala pras 13 bolsas.**
- Em produção: pré-assar as texturas procedurais em KTX2 (tira os ~0,5 s de CPU no celular) e baixar a malha do corpo pra ~60 mil triângulos (o relevo fino já está no normal map).

## (b) Ideal: fotogrametria ou Gaussian splat

Não dá pra executar sem fotos em volta da peça, então segue o **roteiro pra Raquel**.

### Roteiro de fotos (por bolsa)

**Preparação**

1. **Tire a corrente** (ela solta nos mosquetões). Metal brilhante e fino confunde a reconstrução; a corrente a gente faz em 3D, como no POC. Tire também as fotos da corrente sozinha (ver "Detalhes").
2. **Apoio**: bolsa em pé sobre um suporte mais estreito que ela, pra base ficar visível. Serve um pote ou uma lata virada coberta com pano liso, uns 10–15 cm de altura, no meio do cômodo, com espaço pra andar em volta. **Não pendure pela alça**, porque balança. Encha a bolsa com papel de seda pra manter a forma.
3. **Fundo e superfície**: lisos e foscos (pano, lençol ou parede clara). **Nada de mesa de vidro** (as fotos atuais estão em vidro: reflexo e transparência atrapalham) e nada de estampa atrás.
4. **Luz**: difusa e uniforme, como dia nublado perto de uma janela (sem sol direto) ou o cômodo com as luzes acesas rebatidas no teto. **Sem flash.** Sem sombra dura nem de um lado só.

**Celular**

5. Lente **1×** (nada de zoom, ultra-wide, modo retrato ou noturno). Desligue HDR se der. Proporção 4:3, resolução máxima.
6. **Trave foco e exposição** na bolsa antes de começar. No iPhone, segure o dedo na bolsa até aparecer "AE/AF Bloqueado". No Android, use o modo Pro/Manual e fixe foco e ISO, ou o "bloquear AE/AF" da câmera.
7. A bolsa ocupa **60–70% do quadro**. Mantenha a mesma distância em cada anel.

**Fotos (quem anda é a Raquel; a bolsa não se mexe)**

8. **Anel baixo** (celular na altura do meio da bolsa, quase reto): **24 fotos**, uma a cada passo pequeno (~15°) dando a volta inteira.
9. **Anel médio** (celular ~35° acima, olhando pra baixo): **24 fotos**.
10. **Anel alto** (~60° acima, mostrando a boca): **16 fotos**.
11. **Topo**: 4 fotos de cima, por cima da boca.
12. **Sobreposição**: cada foto deve repetir ~70% da anterior. Na dúvida, tire mais.
13. **Não encoste na bolsa** durante a sessão. Se mexer, recomece o anel.
14. (Opcional) **Fundo**: deite a bolsa de lado e faça mais um anel de 16 fotos.

**Detalhes (pra textura de alta resolução)**

15. **10 fotos de perto** dos pontos (frente, lateral, boca, base), a ~15 cm, de frente pro tecido, com a mesma luz.
16. **Corrente e ferragens**: 3 fotos da corrente esticada sobre o pano e 2 de cada mosquetão/argola (pra copiar cor e formato).

**Total: ~70 fotos de volta + ~15 de detalhe, cerca de 30–40 min por bolsa.**

**Envio**

17. Mande os **arquivos originais** (Google Drive, Google Fotos com "qualidade original" ou WeTransfer). **Não mande pelo WhatsApp**: ele reduz pra 960×1280, que é exatamente o limite que travou a qualidade deste POC. Uma pasta por bolsa, com o nome dela.

### Qual app / ferramenta

| Ferramenta | Plataforma | Custo (dez/2026, conferir na hora) | Saída | Observação |
|---|---|---|---|---|
| **RealityScan** (Epic) | iOS/Android + desktop | Grátis | Malha (GLB/OBJ via Sketchfab ou desktop) | Boa pra malha; o app no celular guia a captura |
| **KIRI Engine** | iOS/Android/web | Photo Scan grátis com export; 3DGS no Pro (~US$ 80/ano) | GLB/OBJ/USDZ, splat PLY | Bom equilíbrio; exige conta |
| **Polycam** | iOS/Android/web | Grátis com marca d'água / limites; Pro ~US$ 27/mês | GLB/USDZ, splat | Fácil, mas limitado no grátis |
| **Apple Object Capture** (Reality Composer no iPhone) | iPhone com LiDAR / Mac | Grátis | USDZ (converte pra GLB) | Só ecossistema Apple |
| **Luma AI** | iOS | Grátis | Splat (PLY) | App aparentemente sem desenvolvimento desde 2026; **não recomendo** |

**Recomendação: a Raquel só fotografa (câmera normal + roteiro acima) e manda os originais; o processamento fica com a gente no desktop.** Assim ela não precisa de app, conta nem assinatura, e o resultado não depende do celular dela. Com as mesmas fotos dá pra gerar:

- **Malha GLB** (RealityScan desktop, grátis): limpar e decimar no Blender pra ~60–100 mil triângulos, assar normal e AO de alta resolução, e comprimir com `gltf-transform` (Meshopt + texturas KTX2: UASTC no normal, ETC1S no albedo). Fica com **2–5 MB** e roda bem no celular. É o caminho principal.
- **Gaussian splat** (ferramentas abertas como Brush ou Postshot, ou KIRI Pro): é o que mais impressiona no crochê, porque fio fofo e fibra são justamente o ponto forte do splat. Exportar em **SOG/SPZ (3–10 MB)** e mostrar com o **Spark** (renderer de splat pra three.js, MIT, roda em WebGL2 no celular). Não aceita relighting nem sombra igual a uma malha, então serve como "visualizador uau" opcional.
- Se ela preferir fazer tudo no celular, o **KIRI Engine** é a melhor opção (Android e iOS, export grátis no Photo Scan).

**Como entra no site**: carregar só quando a pessoa interage (antes, poster em imagem/vídeo leve), com `useGLTF` + `MeshoptDecoder` + `KTX2Loader`. Teto de ~5 MB por bolsa no celular. A corrente e as ferragens são as procedurais do POC, encaixadas no scan (metal fica melhor em 3D modelado do que escaneado).

## (c) IA de imagem para 3D

_Em andamento._

## Recomendação

_Em andamento._
