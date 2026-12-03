# Fotos: identificação e tratamento

As 13 fotos originais (celular, fundo caseiro) **não estão no repositório**, porque ele vai ser público. Só as versões tratadas ficam em `public/bolsas/`.

## Identificação (olhando cada foto)

| Foto original | Modelo (nome da lista) | Arquivo |
|---|---|---|
| 01 | Fendi com aro dourado e pontos em relevo | `fendi-aro-dourado` |
| 02 | Rosa nude concha com corrente | `rosa-nude-concha` |
| 03 | Marinho grande com aro marmorizado e pingente | `marinho-grande-aro-marmorizado` |
| 04 | Nude concha com corrente acrílica | `nude-concha-corrente-acrilica` |
| 05 | Saco de cordão bege | `saco-cordao-bege` |
| 06 | Juta com alça de bambu | `juta-alca-bambu` |
| 07 | Terracota com aro dourado | `terracota-aro-dourado` |
| 08 | Vinho com corrente de coração | `vinho-corrente-coracao` |
| 09 | Azul-marinho concha com aro branco e lenço | `azul-marinho-concha-lenco` |
| 10 | Marinho com pingente de franja | `marinho-pingente-franja` |
| 11 | Azul royal pipoca com corrente | `azul-royal-pipoca` |
| 12 | Bege vazada com botões de madeira | `bege-vazada-botoes` |
| 13 | Branca perolada com corrente dourada | `branca-perolada` |

**Para conferir:** as fotos 03, 09 e 10 aparecem quase pretas, mas segui a lista ("marinho"). Na 03 e na 09 a diferença está no aro (marmorizado e com pingente na 03; branco com lenço na 09). Na 08 não dá para ver o detalhe de coração na corrente; o nome veio da lista.

## Tratamento

1. **Recorte:** removi o fundo com BiRefNet (rembg, roda local, sem serviço pago) e mantive só a peça central. Os pedaços de outras bolsas nas bordas saíram.
2. **Limpeza:** na 01, tirei a agulha e o fio solto que estavam sobre a mesa ao lado da bolsa.
3. **Etiqueta da branca:** a etiqueta metálica foi coberta com os pontos da própria bolsa, copiados de três nervuras ao lado (clonagem com mescla de bordas). A forma, a cor e o ponto da peça continuam iguais.
4. **Luz:** ajuste suave só de luminância (exposição e contraste, 60% do ajuste automático). **Matiz e saturação não foram mexidos**, para a cor do fio continuar fiel.
5. **Saída:** fundo transparente, enquadramento 4:5 com respiro, 480 e 960 px de largura, em AVIF (principal) e WebP (reserva). Peso médio: ~25–70 KB por AVIF.

**Limites conhecidos:**
- Na 05 (saco de cordão) e na 08 (vinho), a foto original corta a alça ou a base na borda do quadro, então o recorte fica reto nesse ponto.
- O tamanho de 960 px é próximo da resolução original (960×1280). Para zoom de verdade, precisa de foto nova, de mais perto.

## Para a próxima sessão de fotos

Fundo liso (cartolina off-white ou cinza-claro), luz de janela lateral e o celular apoiado. Uma foto de frente, uma de lado, uma de cima e uma macro do ponto. É o mesmo material que serve depois para a fotogrametria (ver `docs/cena-3d.md`).
