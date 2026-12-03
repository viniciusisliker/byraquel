import type { Metadata, Viewport } from "next";
// Fraunces (serifa com tamanho óptico: no título fica dramática, no texto corrido fica calma)
// e DM Mono para etiquetas, fichas e legendas (a "letra de máquina" da etiqueta costurada).
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/fraunces/opsz-italic.css";
import "@fontsource/dm-mono/latin-400.css";
import "./globals.css";
import { Motion } from "@/components/Motion";

export const metadata: Metadata = {
  title: "By Raquel · bolsas de crochê feitas à mão",
  description:
    "Bolsas de crochê autoral feitas à mão pela Raquel, uma de cada vez. Prontas em até 4 a 5 dias úteis, com entrega em Taboão da Serra, Campo Limpo e Embu das Artes.",
};

export const viewport: Viewport = {
  themeColor: "#FAF6F4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
        <Motion />
      </body>
    </html>
  );
}
