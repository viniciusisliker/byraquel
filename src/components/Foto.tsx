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
