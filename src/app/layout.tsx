import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/300.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource-variable/manrope";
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
