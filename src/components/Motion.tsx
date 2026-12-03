"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/**
 * Motion do site inteiro. Cada animação tem um porquê:
 * - título da abertura sobe linha por linha (leitura no ritmo do "ponto por ponto");
 * - a etiqueta assenta no fio como se tivesse acabado de ser pendurada na bolsa;
 * - as costuras entre seções são "pespontadas" quando entram na tela: marcam a passagem de uma parte para outra;
 * - as fotos sobem de baixo para cima (como tirar a peça do saquinho), uma vez só;
 * - a textura do combinado tem um parallax curto, que dá relevo ao ponto.
 * GSAP + ScrollTrigger rodam fora do ciclo de render do React. Lenis só com mouse (no toque o nativo é melhor).
 * Com prefers-reduced-motion: nada disso roda e o conteúdo já nasce visível (tudo é `from`, aplicado via JS).
 */
export function Motion() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add("com-motion");

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    let lenis: Lenis | undefined;
    const tick = (time: number) => lenis?.raf(time * 1000);
    const limpa: Array<() => void> = [];
    if (finePointer) {
      lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
        const clique = (e: MouseEvent) => {
          const id = a.getAttribute("href");
          if (!id || id === "#") return;
          const alvo = document.querySelector(id);
          if (!alvo) return;
          e.preventDefault();
          lenis?.scrollTo(alvo as HTMLElement, { offset: -72 });
        };
        a.addEventListener("click", clique);
        limpa.push(() => a.removeEventListener("click", clique));
      });
    }

    const ctx = gsap.context(() => {
      // abertura
      gsap.from("[data-linhas] .linha-mascara > span", {
        yPercent: 105,
        duration: 1.3,
        ease: "expo.out",
        stagger: 0.09,
        delay: 0.1,
      });
      gsap.from("[data-hero-fade]", { opacity: 0, y: 14, duration: 1, ease: "power3.out", stagger: 0.1, delay: 0.55 });
      gsap.from(".hero__video", { clipPath: "inset(100% 0 0 0)", duration: 1.5, ease: "expo.inOut", delay: 0.05 });
      gsap.from(".hero__peca figcaption", { opacity: 0, duration: 1, delay: 1.1 });

      // etiqueta pendurada: desce pelo fio e balança até parar
      gsap.from(".etiqueta--pendurada", { y: -40, opacity: 0, duration: 0.6, ease: "power2.out", delay: 1 });
      gsap.from(".etiqueta--pendurada .etiqueta__corpo", {
        rotate: 14,
        duration: 2.4,
        ease: "elastic.out(1, 0.25)",
        delay: 1,
      });

      // fotos sobem de dentro do quadro, uma vez
      gsap.utils.toArray<HTMLElement>("[data-revela]").forEach((el) => {
        gsap.from(el, {
          clipPath: "inset(100% 0 0 0)",
          duration: 1.3,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      // texto entra junto
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 28,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });

      // amostras da cartela entram uma depois da outra, como se fossem presas no cartão
      ScrollTrigger.batch("[data-amostra]", {
        start: "top 92%",
        once: true,
        onEnter: (els) => gsap.from(els, { opacity: 0, y: 18, duration: 0.8, ease: "power3.out", stagger: 0.05 }),
      });

      // costura: o pesponto corre da esquerda para a direita quando a linha entra na tela
      gsap.utils.toArray<HTMLElement>(".costura svg").forEach((el) => {
        gsap.from(el, {
          clipPath: "inset(0 100% 0 0)",
          duration: 1.8,
          ease: "power2.inOut",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });

      // relevo: parallax curto
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -4 },
          { yPercent: 4, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    });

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
