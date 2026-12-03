# Tarefa byraquel-dali — vídeo e catálogo do Dalí no site By Raquel

Repo: viniciusisliker/byraquel (PÚBLICO). Você está na branch `cc/byraquel-dali`, criada a partir de `cc/byraquel-1` (o site atual, já publicado no GitHub Pages pela branch gh-pages). Trabalhe e faça push SÓ em `cc/byraquel-dali`. Abra um PR em DRAFT de `cc/byraquel-dali` para `cc/byraquel-1` (base = cc/byraquel-1, não main).

## Contexto
O Vinícius preferiu a versão em vídeo/imagem feita pelo Dalí (geração de imagem) à prova de conceito 3D e autorizou colocar no site. Os arquivos estão em `assets/dali/`:
- `assets/dali/byraquel-bolsa-perolada.mp4`: 9:16, 720x1280, 10 s, giro parcial da bolsa branca perolada, tem faixa de áudio.
- `assets/dali/byraquel-bolsa-perolada-catalogo.png`: 3:4, 1792x2400, a bolsa de frente sobre fundo rosa e grafite. É o PADRÃO VISUAL do catálogo.

## O que fazer
1. Vídeo: usar na abertura (hero) ou no destaque da bolsa branca perolada, no lugar mais bonito e premium. Leve no celular:
   - tirar o áudio; comprimir até uns 2 MB (H.264 e, se possível, WebM/VP9 ou AV1 como fonte alternativa);
   - `poster` antes de carregar (um quadro do próprio vídeo, leve);
   - `muted playsinline loop autoplay`, `preload="metadata"` ou lazy; com prefers-reduced-motion, mostrar só o poster;
   - reservar proporção 9:16 para não dar pulo de layout.
2. Catálogo: usar a imagem de catálogo como padrão visual da bolsa branca perolada no catálogo (card e/ou painel). Gerar versões web leves (AVIF/WebP, 480 e 960 px de largura). Guardar o padrão (proporção 3:4, fundo rosa e grafite, mesmo ângulo, tamanho e enquadramento) documentado em `docs/catalogo-dali.md`, porque o Dalí vai gerar os catálogos das outras 12 bolsas nesse mesmo padrão e eles chegarão depois. Deixe o código preparado para trocar a imagem de cada bolsa por um catálogo Dalí sem refazer o layout.
3. A bolsa 3D aproximada que existe hoje na abertura: pode sair do destaque se o vídeo entrar lá, mas não apague código à toa; se remover, diga no PR.
4. Mantenha: pedido só por WhatsApp (wa.me/5511997146266), prazo 4 a 5 dias úteis, entrega em Taboão da Serra, Campo Limpo e Embu das Artes, sem checkout. O nome "STAR Bag" não pode aparecer em lugar nenhum. Não use fotos originais brutas (as de fundo caseiro).
5. Os arquivos-fonte em `assets/dali/` podem ficar no repo (já estão nesta branch), mas não podem ir para o build publicado se forem pesados: o site deve servir só as versões otimizadas.
6. Tire prints antes/depois (desktop e mobile) e, se der, um vídeo curto da página; coloque em `docs/dali/`.
7. Rode typecheck, lint e build (com NEXT_PUBLIC_BASE_PATH=/byraquel) e testes se houver.
8. PR em DRAFT com descrição: o que mudou, por quê, como testar, riscos, como reverter. Salve este brief em `docs/tasks/byraquel-dali.md`.

## Nunca
- Push na main ou na gh-pages, merge, marcar PR como ready, force-push.
- Publicar no GitHub Pages ou mudar configuração do Pages: só quando o Vinícius aprovar a versão.
- Mudar visibilidade do repo, gastar dinheiro, mexer em segredos.

---

# Complemento — identidade própria e artesanal para o site By Raquel

O Vinícius achou o site muito genérico, com cara de feito por IA, e pediu mais originalidade. Faça junto com a tarefa do vídeo e catálogo do Dalí, na mesma branch `cc/byraquel-dali`, no mesmo PR em draft (base `cc/byraquel-1`).

1. Tire os clichês de IA: gradientes, cards iguais com ícone, frases de marketing, layouts padrão de template (hero centralizado, faixa de três colunas com rótulo, grade uniforme de cards).
2. Traga elementos que só essa marca teria: textura e relevo de crochê de verdade como elemento gráfico (tirados das fotos/do catálogo do Dalí, sem inventar), fio, agulha, detalhes das ferragens (correntes, aros, bambu), etiqueta By Raquel. Se criar uma etiqueta/selo, deixe claro no PR que é proposta para o Vinícius aprovar.
3. Tipografia com personalidade; layout editorial e assimétrico; composição com espaço, como nas referências do moodboard (Lauren Manoogian, Flavia Aranha, Hooked by Lade; ver `docs/moodboard.md`).
4. Conte a história da Raquel e do feito à mão, em copy natural e curta. Não invente fatos biográficos: se faltar informação, escreva um texto genérico sobre o processo à mão e liste no PR o que o Vinícius precisa contar da Raquel.
5. Motions com intenção, não como enfeite. Respeite prefers-reduced-motion e mantenha leve no celular.

Visual: mantenha o padrão do Dalí (catálogo e vídeo em rosa delicado e grafite) como base das fotos. Não diminua nada, só melhore: todo conteúdo atual (13 bolsas, WhatsApp, prazo, regiões) continua.

Entrega: prints de ANTES (site atual em cc/byraquel-1) e DEPOIS, no desktop e no celular, em `docs/dali/`. Só PR em draft. Não publicar no Pages, não push na main/gh-pages, não merge.
