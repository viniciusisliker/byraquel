# Tarefa byraquel-1 — By Raquel: primeira entrega (pesquisa + proposta)

Repo: viniciusisliker/byraquel (privado, novo, só README na main).
Cliente: Raquel, mãe do Vinícius, faz bolsas artesanais de crochê. Meta: o site mais premium possível.

## O que fazer
1. Crie a branch `cc/byraquel-1` a partir da main e salve este brief em `docs/tasks/byraquel-1.md`.
2. Use subagentes em paralelo (pesquisa, 3D, paleta/layout, copy).
3. **Moodboard** em `docs/moodboard.md`: referências reais e com link de sites de moda/artesanato de luxo (Bottega Veneta, Loewe, Jacquemus, Hermès, marcas de crochê/tricô autoral, vencedores do Awwwards em moda/e-commerce). Para cada um: link, o que copiar de ideia (tipografia, ritmo, espaço em branco, interação, vídeo de abertura) e por quê. Inclua como fazer um vídeo de abertura cinematográfico que fique leve no celular (poster, codecs, tamanho, fallback, prefers-reduced-motion). Curto e prático, 10-15 referências. Só links que você abriu e conferiu.
4. **Paleta** em `docs/paleta.md`: 2-3 opções (a sugerida é rosa e grafite delicados), com hex, uso de cada cor, contraste WCAG dos pares de texto, tipografia sugerida (fontes livres) e a sua recomendação justificada.
5. **Cena 3D** em `docs/cena-3d.md`: proposta da bolsa flutuando em alta definição, girar e aproximar (three.js / React Three Fiber + drei), mostrando cordão, pontos do crochê e relevo: normal/displacement/AO maps de crochê, iluminação de estúdio (HDRI, softbox), sombra de contato, LOD e compressão (Draco/Meshopt, KTX2) pra celular, fallback para aparelho fraco. Avalie e compare caminhos pra gerar o modelo 3D a partir das fotos reais (fotogrametria tipo RealityScan/Polycam, Gaussian splatting, image-to-3D por IA, modelagem manual em Blender) com prós, contras, custo e qualidade esperada. Diga qual você recomenda.
6. **Protótipo mínimo opcional** se der tempo: Next.js + R3F com uma bolsa placeholder (geometria simples com material de crochê procedural) e a paleta recomendada, numa página. Tudo marcado claramente como PLACEHOLDER; nada de produto inventado como real. As fotos reais da Raquel ainda vão chegar.
7. Copy de exemplo (se houver) em pt-BR natural, sem clichê de marketing.
8. Se houver código: typecheck, lint e build passando. Abra o PR em DRAFT para main com resumo, links e como testar.

## Limites
- Nada de deploy público, domínio, compra ou serviço pago. Nada de segredo no código.
- Não faça merge, não marque o PR como ready, não dê push na main.

## Complemento do Vinícius (vale junto do brief original)

1. **Hospedagem:** GitHub Pages do próprio repo viniciusisliker/byraquel. Prepare o site para Pages: export estático (Next.js `output: 'export'` com basePath `/byraquel`, ou Vite com base `/byraquel/`), e um workflow `.github/workflows/pages.yml` (actions/upload-pages-artifact + deploy-pages) que roda só ao dar push na main. Não ative o Pages nem mude a visibilidade do repo; não faça push na main. Anote no PR qualquer limitação do Pages (repo privado, tamanho de arquivo, LFS, etc).
2. Ao clicar na bolsa 3D, abre um painel com a descrição que deixa clara a ideia: crochê autoral, feito à mão pela Raquel; fala das cores autorais (como o branco perolado), do acabamento, da alça e do ponto. Copy em pt-BR natural, sem clichê de marketing.
3. As 13 fotos reais dos modelos estão na branch `fotos-originais`, pasta `fotos-originais/` (trazer com `git checkout origin/fotos-originais -- fotos-originais`). Ler o README de lá. Usar como base do catálogo e do 3D. Fundos são caseiros: fazer recorte e tratamento (fundo neutro/transparente, luz e cor equilibradas) SEM alterar a peça. Gerar versões web leves (AVIF/WebP, tamanhos responsivos). Identificar cada modelo olhando a foto e dar o nome da lista. Substituir os placeholders de produto pelas fotos reais.
4. A bolsa branca tem uma etiqueta com o nome de outra marca. Até o Vinícius confirmar, ela NÃO pode aparecer no site: ocultar a etiqueta no tratamento e não usar esse nome em lugar nenhum (código, copy, alt, nome de arquivo).
5. Para o 3D, usar as fotos como referência de textura/forma; se não houver modelo 3D real ainda, deixar claro no painel de dev que é uma aproximação.

## Regras de venda e publicação (Vinícius)

1. Pedido só pelo WhatsApp da Raquel: +55 11 99714-6266. Cada bolsa tem um botão que abre `https://wa.me/5511997146266?text=<mensagem pronta, URL-encoded, citando o nome do modelo>`, ex.: "Oi, Raquel! Vi no site a bolsa <modelo> e queria encomendar." O número fica numa constante só (config).
2. Mostrar que cada peça fica pronta em até 4 a 5 dias úteis, porque é feita à mão.
3. Entrega em São Paulo, nas regiões de Taboão da Serra, Campo Limpo e Embu das Artes.
4. Sem checkout, carrinho ou pagamento no site.
5. O repo vai ficar PÚBLICO (com histórico): NÃO commitar as fotos originais; só as versões tratadas (sem a etiqueta na branca). Nenhuma menção ao nome da etiqueta em arquivo nenhum nem no histórico.
6. O build estático sai numa pasta (`out/`) que funciona servida em https://viniciusisliker.github.io/byraquel/ (basePath `/byraquel`). Dizer no PR o comando de build e a pasta.

## Prioridade: moodboard

Terminar e dar push de `docs/moodboard.md` antes do resto (commit `moodboard`). Foco em sites artesanais e de crochê/tricô autoral (marcas independentes, ateliês premium, top sellers do Etsy com site próprio), não só grifes. Seção "Elementos de design soltos" (interações 3D, microanimações, galerias, tipografia), cada item com link aberto e conferido e uma linha do que aproveitar.

## Motion (Vinícius)

Motion profissional no site inteiro, nível Awwwards: scroll suave com Lenis; revelações e transições com GSAP + ScrollTrigger (ou Framer Motion, escolher um e justificar); microinterações em botões e cards; entrada cinematográfica da bolsa 3D. Respeitar `prefers-reduced-motion` (desliga Lenis e animações pesadas) e manter leve no celular (lazy-load do 3D, sem jank, Lighthouse mobile bom).
