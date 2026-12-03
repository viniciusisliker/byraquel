import { asset } from "@/lib/config";

type Props = {
  slug: string;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
};

/** Foto tratada da peça, em AVIF com WebP de reserva e dois tamanhos. */
export function Foto({ slug, alt, sizes = "(max-width: 720px) 90vw, 30vw", className, priority }: Props) {
  const src = (w: number, ext: string) => asset(`/bolsas/${slug}-${w}.${ext}`);
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={`${src(480, "avif")} 480w, ${src(960, "avif")} 960w`} sizes={sizes} />
      <source type="image/webp" srcSet={`${src(480, "webp")} 480w, ${src(960, "webp")} 960w`} sizes={sizes} />
      <img
        src={src(960, "webp")}
        alt={alt}
        width={960}
        height={1200}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
      />
    </picture>
  );
}

type CatalogoProps = {
  bolsa: { slug: string; nome: string; dali?: boolean };
  sizes?: string;
  priority?: boolean;
  className?: string;
};

/**
 * Imagem da bolsa no padrão de catálogo (quadro 3:4, parede rosa e grafite).
 * Com `dali`, usa o catálogo gerado pelo Dalí. Sem, monta o mesmo "estúdio" em CSS
 * e põe a foto recortada por cima. O quadro é o mesmo nos dois casos: trocar não mexe no layout.
 */
export function FotoCatalogo({ bolsa, sizes = "(max-width: 720px) 45vw, 30vw", priority, className }: CatalogoProps) {
  const alt = `Bolsa ${bolsa.nome.toLowerCase()}`;
  if (bolsa.dali) {
    const src = (w: number, ext: string) => asset(`/bolsas/catalogo/${bolsa.slug}-${w}.${ext}`);
    return (
      <picture className={`estudio estudio--dali ${className ?? ""}`}>
        <source type="image/avif" srcSet={`${src(480, "avif")} 480w, ${src(960, "avif")} 960w`} sizes={sizes} />
        <source type="image/webp" srcSet={`${src(480, "webp")} 480w, ${src(960, "webp")} 960w`} sizes={sizes} />
        <img
          src={src(960, "webp")}
          alt={alt}
          width={960}
          height={1280}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
        />
      </picture>
    );
  }
  return (
    <span className={`estudio estudio--css ${className ?? ""}`}>
      <Foto slug={bolsa.slug} alt={alt} sizes={sizes} priority={priority} />
    </span>
  );
}

/** Recorte de textura real (ponto ou ferragem), gerado por scripts/texturas.py. */
export function Textura({ nome, alt = "", largura = 320, className }: { nome: string; alt?: string; largura?: number; className?: string }) {
  const src = (ext: string) => asset(`/texturas/${nome}-${largura}.${ext}`);
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={src("avif")} />
      <img src={src("webp")} alt={alt} width={largura} height={largura} loading="lazy" decoding="async" />
    </picture>
  );
}
