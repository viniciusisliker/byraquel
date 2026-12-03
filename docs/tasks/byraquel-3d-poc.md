# Tarefa byraquel-3d-poc — Prova de conceito da bolsa 3D (By Raquel)

Repo: viniciusisliker/byraquel. Crie a branch `cc/byraquel-3d-poc` a partir da main e salve este brief em `docs/tasks/byraquel-3d-poc.md`. (Outra sessão trabalha em paralelo na `cc/byraquel-1`; não mexa nela.)

Contexto: site premium das bolsas de crochê feitas à mão pela Raquel. O mais difícil é a bolsa 3D com relevo de alta qualidade (pontos, cordão, alça, acabamento), girar e aproximar, no navegador e leve no celular (three.js / React Three Fiber).

Fotos reais: branch `fotos-originais`, pasta `fotos-originais/` (13 JPGs + README). Busque LOGO no início: `git fetch origin fotos-originais && git checkout origin/fotos-originais -- fotos-originais`, porque essa branch vai ser apagada em breve. NÃO commite as fotos originais (o repo vai ficar público): mantenha-as fora do git (.gitignore) e commite só derivados tratados. A bolsa branca tem uma etiqueta de marca: não pode aparecer em nenhum print, textura ou arquivo, nem o nome.

## Escolha UMA bolsa
Rosa nude concha ou branca perolada (a que tiver a melhor foto pra textura). Diga qual e por quê.

## Compare os caminhos, com prints de cada um
(a) **Hoje, só com a foto**: modelo base esculpido/procedural (forma da bolsa, alça, corrente) + textura de crochê procedural (shader) e/ou normal/displacement/AO map derivado da foto; iluminação de estúdio (HDRI livre, softbox, sombra de contato). Página de demo em `poc/` (ou rota /poc) rodando em R3F. Prints em close (relevo dos pontos) e de corpo inteiro, e um vídeo curto girando (Playwright gravando ~8 s, webm/mp4) se der.
(b) **Ideal, fotogrametria ou Gaussian splat** (Luma AI, Polycam, Apple Object Capture, KIRI Engine, RealityScan): não dá pra executar sem as fotos em volta. Escreva em `docs/poc-3d.md` o roteiro exato pra Raquel fotografar com o celular: quantas fotos (30-50+), alturas e ângulos (3 anéis), sobreposição, luz (difusa, sem sol direto, sem flash), fundo, como apoiar a bolsa (alça pendurada? base?), foco/exposição travados, sem mexer a bolsa, fotos de detalhe dos pontos, formato e como enviar. E qual app você recomenda, custo, formato de saída (GLB/USDZ/splat) e como entra no site (tamanho, compressão Draco/Meshopt/KTX2, viewer de splat).
(c) **IA de imagem para 3D**: avalie Meshy, Tripo, Rodin (Hyper3D) e TRELLIS. Tente de graça o que for possível sem conta nem pagamento (ex.: TRELLIS open source via Hugging Face Space/gradio ou rodando local se houver GPU). Se precisar criar conta, de cartão ou de créditos pagos, NÃO faça: só descreva e deixe anotado. Mostre o resultado (GLB carregado no viewer + print) do que conseguir rodar.

## Entrega
- `docs/poc-3d.md`: tabela comparando qualidade do relevo, fidelidade à peça real, peso no celular, custo, tempo e esforço da Raquel; prints embutidos (`docs/poc-3d/*.png`); recomendação clara (o que fazer agora e o que fazer quando vierem as fotos 360°).
- typecheck, lint e build passando. PR em DRAFT para main.
- Sem gastar dinheiro, sem conta nova, sem deploy, sem segredo. Não faça merge, não marque ready, não dê push na main.
