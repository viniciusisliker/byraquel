"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { canUse3D, useReducedMotion } from "@/lib/useClientPrefs";
import { BagPanel } from "./BagPanel";
import { Foto } from "./Foto";
import "./BagStage.css";

// three.js só baixa quando o palco entra na tela (fica fora do bundle inicial)
const BagScene = dynamic(() => import("./three/BagScene"), { ssr: false });

type Estado = "poster" | "3d" | "fallback";

export function BagStage() {
  const reduced = useReducedMotion();
  const [estado, setEstado] = useState<Estado>("poster");
  const [motivo, setMotivo] = useState<string>();
  const [aberto, setAberto] = useState(false);
  const [devAberto, setDevAberto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const check = canUse3D();
        // espera o navegador respirar antes de montar o WebGL
        const go = () => {
          if (check.ok) setEstado("3d");
          else {
            setMotivo(check.motivo);
            setEstado("fallback");
          }
        };
        if ("requestIdleCallback" in window) window.requestIdleCallback(go, { timeout: 1200 });
        else setTimeout(go, 300);
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="palco" data-estado={estado}>
      {estado !== "3d" && (
        <button className="palco__poster" onClick={() => setAberto(true)} aria-label="Ver detalhes da bolsa branca perolada">
          <Foto slug="branca-perolada" alt="Bolsa branca perolada com corrente dourada" priority sizes="(max-width: 900px) 90vw, 45vw" />
        </button>
      )}
      {estado === "3d" && <BagScene onSelect={() => setAberto(true)} reducedMotion={reduced} />}

      <p className="palco__dica" aria-hidden={estado !== "3d"}>
        {estado === "3d" ? "arraste para girar · pinça para aproximar · toque na bolsa" : "toque na bolsa para ver de perto"}
      </p>

      <div className="dev">
        <button className="dev__botao" onClick={() => setDevAberto((v) => !v)} aria-expanded={devAberto}>
          dev
        </button>
        {devAberto && (
          <div className="dev__painel" role="note">
            <strong>Aproximação 3D.</strong> Modelo gerado por código (geometria + textura de crochê procedural), usando
            a foto da Branca perolada como referência de forma, ponto e alça. Não é escaneamento da peça real.
            <br />
            Estado: {estado}
            {motivo ? ` (${motivo})` : ""} · movimento reduzido: {reduced ? "sim" : "não"}
          </div>
        )}
      </div>

      <BagPanel open={aberto} onClose={() => setAberto(false)} />
    </div>
  );
}
