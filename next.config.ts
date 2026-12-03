import type { NextConfig } from "next";

// O site é publicado em https://viniciusisliker.github.io/byraquel/
// Para servir em outro caminho, defina NEXT_PUBLIC_BASE_PATH (ex.: "" na raiz de um domínio).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/byraquel";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  reactStrictMode: true,
};

export default nextConfig;
