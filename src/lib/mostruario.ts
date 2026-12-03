/**
 * Cartela de pontos e ferragens. Cada amostra é um recorte de uma bolsa real
 * (gerado por scripts/texturas.py a partir das fotos tratadas e do catálogo do Dalí).
 * `de` aponta para a bolsa de onde a amostra saiu.
 */
export type Amostra = { arquivo: string; nome: string; de: string };

export const pontos: Amostra[] = [
  { arquivo: "ponto-nervura-torcida", nome: "nervura torcida", de: "branca-perolada" },
  { arquivo: "ponto-relevo-flores", nome: "flores em relevo", de: "fendi-aro-dourado" },
  { arquivo: "ponto-pipoca", nome: "pipoca", de: "azul-royal-pipoca" },
  { arquivo: "ponto-concha", nome: "concha em gomos", de: "rosa-nude-concha" },
  { arquivo: "ponto-baixo", nome: "ponto baixo encorpado", de: "terracota-aro-dourado" },
  { arquivo: "ponto-miudo", nome: "ponto fechado miúdo", de: "vinho-corrente-coracao" },
  { arquivo: "ponto-vazado", nome: "vazado", de: "bege-vazada-botoes" },
  { arquivo: "ponto-juta", nome: "juta em listras", de: "juta-alca-bambu" },
];

export const ferragens: Amostra[] = [
  { arquivo: "ferragem-corrente-dourada", nome: "corrente dourada com fio", de: "branca-perolada" },
  { arquivo: "ferragem-aro-dourado", nome: "aro dourado", de: "terracota-aro-dourado" },
  { arquivo: "ferragem-bambu", nome: "aro de bambu", de: "juta-alca-bambu" },
  { arquivo: "ferragem-corrente-acrilica", nome: "corrente acrílica", de: "nude-concha-corrente-acrilica" },
];
