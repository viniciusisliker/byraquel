# By Raquel

Site das bolsas de crochê autoral da Raquel. Next.js (export estático), publicado no GitHub Pages em `https://viniciusisliker.github.io/byraquel/`.

## Rodar

```bash
npm ci
npm run dev        # http://localhost:3000/byraquel/
npm run typecheck
npm run lint
npm run build      # gera a pasta out/ pronta para /byraquel
```

Para testar o build como no Pages, sirva `out/` sob o caminho `/byraquel`:

```bash
mkdir -p /tmp/site && ln -sfn "$PWD/out" /tmp/site/byraquel && python3 -m http.server 4321 -d /tmp/site
# abra http://localhost:4321/byraquel/
```

## Onde está cada coisa

- `src/lib/config.ts`: número do WhatsApp (único lugar), prazo, regiões de entrega e o link `wa.me` com a mensagem pronta.
- `src/lib/catalogo.ts`: as 13 bolsas (nome, ponto, alça, uma linha de descrição).
- `public/bolsas/`: fotos tratadas (AVIF + WebP, 480/960). O tratamento está documentado em `docs/fotos.md`.
- `public/bolsas/catalogo/`: catálogos do Dalí (3:4). Padrão e passo a passo para as outras bolsas em `docs/catalogo-dali.md`.
- `public/media/`: vídeo da abertura (AV1, VP9, H.264, sem áudio) e poster. Gerados por `scripts/dali-video.sh`.
- `public/texturas/`: recortes reais de ponto e ferragem (cartela e faixa de textura). Gerados por `scripts/texturas.py`.
- `assets/dali/`: arquivos-fonte do Dalí. **Não vão para o build.**
- `src/components/HeroVideo.tsx`: vídeo da abertura (só poster com movimento reduzido ou economia de dados).
- `src/components/Etiqueta.tsx`: etiqueta By Raquel (proposta, a aprovar).
- `src/components/BagStage.tsx` e `src/components/three/`: cena 3D aproximada. **Fora da página desde a entrada do vídeo do Dalí**, mas o código continua funcionando (é só voltar a usar `<BagStage />`).
- `src/components/Motion.tsx`: Lenis + GSAP ScrollTrigger.
- `.github/workflows/pages.yml`: deploy no Pages a cada push na `main`.

## Motion: por que GSAP e não Framer Motion

GSAP + ScrollTrigger roda fora do ciclo de render do React (sem re-render por frame), tem scrub, pin e batch de scroll prontos e conversa direto com o Lenis (`lenis.on("scroll", ScrollTrigger.update)`). Framer Motion brilha em transições de layout e de montagem/desmontagem de componentes, que este site quase não usa. Com `prefers-reduced-motion`, nada de Lenis nem animações: o conteúdo já nasce visível (as animações são `from`, aplicadas só via JS).

## Documentos

`docs/moodboard.md`, `docs/paleta.md`, `docs/cena-3d.md`, `docs/copy.md`, `docs/fotos.md`, `docs/catalogo-dali.md`, os briefs em `docs/tasks/` e os prints antes/depois em `docs/dali/`.
