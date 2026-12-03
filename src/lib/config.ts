/** Número da Raquel, só dígitos com DDI. Único lugar onde ele aparece. */
export const WHATSAPP_NUMBER = "5511997146266";
export const WHATSAPP_DISPLAY = "+55 11 99714-6266";

export const PRAZO = "até 4 a 5 dias úteis";
export const REGIOES_ENTREGA = ["Taboão da Serra", "Campo Limpo", "Embu das Artes"] as const;

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function asset(path: string) {
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}

export function whatsappLink(modelo?: string) {
  const texto = modelo
    ? `Oi, Raquel! Vi no site a bolsa ${modelo} e queria encomendar.`
    : "Oi, Raquel! Vi o site da By Raquel e queria conversar sobre uma bolsa.";
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`;
}
