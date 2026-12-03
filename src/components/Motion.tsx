"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/**
 * Motion do site inteiro.
 * GSAP + ScrollTrigger: linhas do tempo precisas, scrub ligado ao scroll e integração direta com o Lenis,
 * tudo fora do ciclo de render do React (sem re-render a cada frame).
 * Com prefers-reduced-motion: nada de Lenis, nada de animação; o conteúdo já nasce visível.
 */
export function Motion() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add("com-motion");

    // scroll suave só em ponteiro fino; no toque o nativo do celular já é melhor e mais leve
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    let lenis: Lenis | undefined;
    const tick = (time: number) => lenis?.raf(time * 1000);
    if (finePointer) {
      lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      // âncoras internas passam pelo Lenis
      document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
        a.addEventListener("click", (e) => {
          const id = a.getAttribute("href");
          if (!id || id === "#") return;
          const alvo = document.querySelector(id);
          if (!alvo) return;
          e.preventDefault();
          lenis?.scrollTo(alvo as HTMLElement, { offset: -24 });
        });
      });
    }

    const ctx = gsap.context(() => {
      // entrada do hero: palavras sobem de dentro de uma máscara
      gsap.from("[data-split] .palavra > span", {
        yPercent: 110,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.06,
        delay: 0.15,
      });
      gsap.from("[data-hero-fade]", { opacity: 0, y: 16, duration: 1, ease: "power3.out", stagger: 0.1, delay: 0.6 });
      gsap.from(".palco", { opacity: 0, scale: 0.96, duration: 1.6, ease: "power3.out", delay: 0.2 });

      // revelações no scroll
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 40,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      // cards do catálogo entram em cascata por linha
      ScrollTrigger.batch(".card", {
        start: "top 90%",
        once: true,
        onEnter: (els) =>
          gsap.from(els, { opacity: 0, y: 60, duration: 1, ease: "power3.out", stagger: 0.08, overwrite: true }),
      });

      // imagens do processo com leve parallax
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -6 },
          { yPercent: 6, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });

      // linha fina que cresce sob os títulos de seção
      gsap.utils.toArray<HTMLElement>(".secao__linha").forEach((el) => {
        gsap.from(el, { scaleX: 0, transformOrigin: "left", duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });
    });

    // botões "magnéticos" (só com mouse)
    const limpa: Array<() => void> = [];
    if (finePointer) {
      document.querySelectorAll<HTMLElement>("[data-magnetico]").forEach((el) => {
        const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * 0.18);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.3);
        };
        const sai = () => {
          xTo(0);
          yTo(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", sai);
        limpa.push(() => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", sai);
        });
      });
    }

    return () => {
      limpa.forEach((f) => f());
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis?.destroy();
      document.documentElement.classList.remove("com-motion");
    };
  }, []);

  return null;
}
