"use client";

import { useEffect, useRef } from "react";
import { PRAZO, REGIOES_ENTREGA, whatsappLink } from "@/lib/config";
import { bolsas } from "@/lib/catalogo";
import { FotoCatalogo } from "./Foto";

const BOLSA = bolsas.find((b) => b.slug === "branca-perolada")!;
const MODELO = BOLSA.nome;

export function BagPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="painel"
      aria-labelledby="painel-titulo"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="painel__corpo">
        <button className="painel__fechar" onClick={onClose} aria-label="Fechar">
          <span aria-hidden>×</span>
        </button>

        <p className="rotulo">nº 01 · feita à mão pela Raquel</p>
        <h2 id="painel-titulo" className="painel__titulo">
          Branca perolada
        </h2>

        <p>
          Esta bolsa não sai de molde de fábrica. A Raquel desenha a peça, escolhe o ponto e tece tudo com as próprias
          mãos, uma bolsa de cada vez. Por isso duas nunca ficam exatamente iguais.
        </p>
        <p>
          As cores também são dela. O branco perolado tem um brilho discreto que muda conforme a luz bate no fio. Na
          mesma cartela estão o fendi, o terracota, o vinho, o rosa nude e os marinhos.
        </p>

        <dl className="painel__ficha">
          <div>
            <dt>Ponto</dt>
            <dd>Nervuras torcidas em relevo, de cima a baixo. Dão volume e deixam o corpo firme.</dd>
          </div>
          <div>
            <dt>Acabamento</dt>
            <dd>Borda de cima arrematada num cordão de pontos, que fecha a boca da bolsa sem deformar.</dd>
          </div>
          <div>
            <dt>Alça</dt>
            <dd>Corrente dourada com o mesmo fio da bolsa passado por dentro dos elos, presa por argolas.</dd>
          </div>
          <div>
            <dt>Prazo</dt>
            <dd>Fica pronta em {PRAZO}, porque é feita à mão depois do pedido.</dd>
          </div>
          <div>
            <dt>Entrega</dt>
            <dd>São Paulo: {REGIOES_ENTREGA.join(", ").replace(/, ([^,]*)$/, " e $1")}.</dd>
          </div>
        </dl>

        <figure className="painel__foto">
          <FotoCatalogo bolsa={BOLSA} sizes="(max-width: 720px) 80vw, 360px" />
          <figcaption>Imagem de estúdio feita a partir da peça da Raquel.</figcaption>
        </figure>

        <a className="botao botao--cheio" href={whatsappLink(MODELO)} target="_blank" rel="noopener noreferrer">
          Encomendar pelo WhatsApp
        </a>
      </div>
    </dialog>
  );
}
