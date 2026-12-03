"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/config";
import { useReducedMotion } from "@/lib/useClientPrefs";
import { BagPanel } from "./BagPanel";

type NavigatorExtras = Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };

const poster = (ext: string) => asset(`/media/bolsa-perolada-poster.${ext}`);
const video = (arq: string) => asset(`/media/${arq}`);

/**
 * Vídeo do Dalí (giro da branca perolada) na abertura.
 * - O HTML já sai com o poster (quadro do próprio vídeo) num quadro 9:16: nada pula quando o vídeo entra.
 * - O <video> só é montado no navegador, e só se a pessoa não pediu menos movimento nem economia de dados.
 *   Nesses casos fica só o poster.
 * - Toca só enquanto está na tela; botão visível de pausar (WCAG 2.2.2).
 */
export function HeroVideo() {
  const reduced = useReducedMotion();
  const [pode, setPode] = useState(false);
  const [tocando, setTocando] = useState(false);
  const [pausadoPelaPessoa, setPausadoPelaPessoa] = useState(false);
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  const quadro = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const nav = navigator as NavigatorExtras;
    const economia = !!nav.connection?.saveData || /(^|-)2g$/.test(nav.connection?.effectiveType ?? "");
    // decide depois da primeira pintura, para o poster ser o LCP
    const id = requestAnimationFrame(() => setPode(!reduced && !economia));
    return () => cancelAnimationFrame(id);
  }, [reduced]);

  useEffect(() => {
    const v = ref.current;
    const el = quadro.current;
    if (!pode || !v || !el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !pausadoPelaPessoa) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [pode, pausadoPelaPessoa]);

  function alterna() {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      setPausadoPelaPessoa(false);
      v.play().catch(() => {});
    } else {
      setPausadoPelaPessoa(true);
      v.pause();
    }
  }

  return (
    <div className="hero__video" ref={quadro} data-tocando={tocando ? "" : undefined}>
      <button className="hero__abrir" onClick={() => setAberto(true)} aria-label="Ver a ficha da bolsa branca perolada">
        <picture className="hero__poster">
          <source type="image/avif" srcSet={poster("avif")} />
          <img src={poster("webp")} alt="Bolsa branca perolada com corrente dourada, sobre fundo rosa e grafite" width={720} height={1280} fetchPriority="high" />
        </picture>
        {pode && (
          <video
            ref={ref}
            className="hero__mp4"
            muted
            playsInline
            loop
            autoPlay={!pausadoPelaPessoa}
            preload="metadata"
            poster={poster("webp")}
            aria-hidden
            tabIndex={-1}
            onPlaying={() => setTocando(true)}
            onPause={() => setTocando(false)}
          >
            <source src={video("bolsa-perolada.av1.mp4")} type='video/mp4; codecs="av01.0.05M.08"' />
            <source src={video("bolsa-perolada.webm")} type='video/webm; codecs="vp9"' />
            <source src={video("bolsa-perolada.h264.mp4")} type="video/mp4" />
          </video>
        )}
      </button>
      {pode && (
        <button className="hero__pausa" onClick={alterna} aria-label={tocando ? "Pausar o vídeo" : "Tocar o vídeo"}>
          <span aria-hidden>{tocando ? "pausar ❙❙" : "tocar ▸"}</span>
        </button>
      )}
      <BagPanel open={aberto} onClose={() => setAberto(false)} />
    </div>
  );
}
