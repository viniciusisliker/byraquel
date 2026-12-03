/**
 * PROPOSTA de etiqueta By Raquel (para o Vinícius e a Raquel aprovarem).
 * Inspirada na etiqueta de tecido costurada na peça: retângulo de algodão cru,
 * pesponto em volta, nome da marca e uma linha manuscrita-de-máquina (mono).
 * Feita só com HTML/CSS, sem imagem, para poder mudar o texto à vontade.
 */
type Props = { linha?: string; numero?: string; pendurada?: boolean; className?: string };

export function Etiqueta({ linha = "feito à mão", numero, pendurada, className }: Props) {
  return (
    <span className={`etiqueta ${pendurada ? "etiqueta--pendurada" : ""} ${className ?? ""}`} data-etiqueta>
      {pendurada && (
        <svg className="etiqueta__fio" viewBox="0 0 40 120" aria-hidden>
          <path d="M20 0 C 6 30, 34 52, 20 84 S 18 112, 20 120" />
        </svg>
      )}
      <span className="etiqueta__corpo">
        <span className="etiqueta__furo" aria-hidden />
        <span className="etiqueta__marca">By Raquel</span>
        <span className="etiqueta__linha">{linha}</span>
        {numero && <span className="etiqueta__num">{numero}</span>}
      </span>
    </span>
  );
}
