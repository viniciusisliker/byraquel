/**
 * Catálogo a partir das 13 fotos reais (tratadas em public/bolsas).
 *
 * Imagem de cada bolsa:
 * - `dali: true`  → usa o catálogo do Dalí em public/bolsas/catalogo/<slug>-{480,960}.{avif,webp} (3:4).
 * - sem `dali`    → usa a foto recortada (public/bolsas/<slug>-*) sobre um fundo de estúdio em CSS
 *                   que imita o padrão do Dalí (parede rosa e grafite, piso rosado). Mesmo quadro 3:4,
 *                   então trocar uma pela outra não mexe no layout. Passo a passo em docs/catalogo-dali.md.
 * Nomes vêm da lista informada pelo Vinícius; descrições citam só o que se vê na foto.
 * Medidas, fio e preço: a confirmar com a Raquel (por isso não aparecem).
 */
export type Bolsa = {
  slug: string;
  nome: string;
  linha: string; // uma frase curta, só o que a foto mostra
  ponto: string;
  alca: string;
  /** já tem catálogo do Dalí gerado (ver docs/catalogo-dali.md) */
  dali?: boolean;
};

export const bolsas: Bolsa[] = [
  {
    slug: "branca-perolada",
    nome: "Branca perolada com corrente dourada",
    linha: "Nervuras torcidas de cima a baixo, num branco com brilho de pérola.",
    ponto: "Relevo em cordões torcidos",
    alca: "Corrente dourada entrelaçada com o fio",
    dali: true,
  },
  {
    slug: "fendi-aro-dourado",
    nome: "Fendi com aro dourado",
    linha: "Barra de flores em relevo e corpo em ponto trançado, no tom fendi.",
    ponto: "Pontos em relevo (pipoca e trança)",
    alca: "Aro dourado",
  },
  {
    slug: "terracota-aro-dourado",
    nome: "Terracota com aro dourado",
    linha: "Formato quadrado, ponto fechado e encorpado, cor de barro queimado.",
    ponto: "Ponto baixo encorpado",
    alca: "Aro dourado",
  },
  {
    slug: "vinho-corrente-coracao",
    nome: "Vinho com corrente de coração",
    linha: "Trama miúda e regular em vinho, com faixa de acabamento na base.",
    ponto: "Ponto fechado miúdo",
    alca: "Corrente de coração, dourada",
  },
  {
    slug: "rosa-nude-concha",
    nome: "Rosa nude concha com corrente",
    linha: "Gomos que abrem em leque, em degradê do rosa nude ao areia.",
    ponto: "Concha em gomos",
    alca: "Corrente prateada",
  },
  {
    slug: "nude-concha-corrente-acrilica",
    nome: "Nude concha com corrente acrílica",
    linha: "Concha em nude com corrente grossa de acrílico marmorizado.",
    ponto: "Concha em gomos",
    alca: "Corrente acrílica",
  },
  {
    slug: "azul-marinho-concha-lenco",
    nome: "Azul-marinho concha com aro branco e lenço",
    linha: "Concha ampla em marinho, aro branco e lenço estampado amarrado na alça.",
    ponto: "Concha em gomos",
    alca: "Aro branco com lenço",
  },
  {
    slug: "marinho-grande-aro-marmorizado",
    nome: "Marinho grande com aro marmorizado e pingente",
    linha: "A maior das conchas, com aro marmorizado e pingente de franja.",
    ponto: "Concha em gomos",
    alca: "Aro marmorizado",
  },
  {
    slug: "marinho-pingente-franja",
    nome: "Marinho com pingente de franja",
    linha: "Corpo franzido em nervuras, alça curta toda em crochê e franja lateral.",
    ponto: "Nervuras verticais",
    alca: "Alça de mão em crochê",
  },
  {
    slug: "azul-royal-pipoca",
    nome: "Azul royal pipoca com corrente",
    linha: "Ponto pipoca do começo ao fim, num azul royal bem vivo.",
    ponto: "Pipoca",
    alca: "Corrente dourada",
  },
  {
    slug: "bege-vazada-botoes",
    nome: "Bege vazada com botões de madeira",
    linha: "Trama aberta em bege, com flor aplicada e botões de madeira.",
    ponto: "Vazado (ponto aberto)",
    alca: "Alças de ombro em crochê",
  },
  {
    slug: "juta-alca-bambu",
    nome: "Juta com alça de bambu",
    linha: "Fio de juta em ondas horizontais, preso a duas alças de bambu em aro.",
    ponto: "Ponto aberto em listras",
    alca: "Alça de bambu",
  },
  {
    slug: "saco-cordao-bege",
    nome: "Saco de cordão bege",
    linha: "Bolsa saco com fechamento de cordão e alça longa transversal.",
    ponto: "Nervuras verticais",
    alca: "Alça longa em crochê",
  },
];
