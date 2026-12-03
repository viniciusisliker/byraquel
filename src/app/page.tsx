import { Etiqueta } from "@/components/Etiqueta";
import { Foto, FotoCatalogo, Textura } from "@/components/Foto";
import { HeroVideo } from "@/components/HeroVideo";
import { bolsas } from "@/lib/catalogo";
import { asset, PRAZO, REGIOES_ENTREGA, WHATSAPP_DISPLAY, whatsappLink } from "@/lib/config";
import { ferragens, pontos } from "@/lib/mostruario";

const regioes = REGIOES_ENTREGA.join(", ").replace(/, ([^,]*)$/, " e $1");
const num = (i: number) => `nº ${String(i + 1).padStart(2, "0")}`;

const carreiras = [
  { titulo: "fio e cor", texto: "A Raquel escolhe o fio e monta a cor de cada peça. Branco perolado, fendi, terracota e vinho saíram dessa cartela." },
  { titulo: "ponto", texto: "A bolsa cresce carreira por carreira, na agulha. O ponto escolhido é o que dá a forma: concha, nervura, pipoca, vazado." },
  { titulo: "alça e arremate", texto: "Aro, corrente ou alça de crochê entram no fim, presos à mão, junto com o arremate da borda." },
  { titulo: "na sua mão", texto: `Do pedido à entrega, ${PRAZO}. Entrega em São Paulo, nas regiões de ${regioes}.` },
];

/** Linha de pesponto (ponto corrido) entre seções. Desenha-se conforme a página desce. */
function Costura({ lado = "esq" }: { lado?: "esq" | "dir" }) {
  return (
    <div className={`costura costura--${lado}`} aria-hidden>
      <svg viewBox="0 0 1200 40" preserveAspectRatio="none">
        <path d="M0 20 C 200 4, 360 36, 600 20 S 1000 6, 1200 22" />
      </svg>
    </div>
  );
}

function Linhas({ linhas }: { linhas: React.ReactNode[] }) {
  return (
    <>
      {linhas.map((l, i) => (
        <span className="linha-mascara" key={i}>
          <span>{l}</span>
        </span>
      ))}
    </>
  );
}

const [destaque, ...demais] = bolsas;

export default function Home() {
  return (
    <>
      <header className="topo">
        <a href="#inicio" className="marca" aria-label="By Raquel, início">
          By Raquel
        </a>
        <nav aria-label="Seções">
          <a href="#pecas">peças</a>
          <a href="#cartela">cartela</a>
          <a href="#feito-a-mao">à mão</a>
          <a href="#encomenda">encomenda</a>
        </nav>
      </header>

      <main id="inicio">
        {/* ---------- abertura ---------- */}
        <section className="hero">
          <p className="hero__lado mono" aria-hidden>
            crochê · São Paulo · feito sob encomenda
          </p>
          <div className="hero__texto">
            <h1 className="hero__titulo" data-linhas>
              <Linhas linhas={["Ponto", "por ponto,", <em key="m">à mão.</em>]} />
            </h1>
            <p className="hero__sub" data-hero-fade>
              Bolsas de crochê feitas pela Raquel, uma de cada vez, depois do seu pedido.
            </p>
            <p className="hero__acoes" data-hero-fade>
              <a className="link" href="#pecas">
                ver as treze bolsas <span aria-hidden>↓</span>
              </a>
              <a className="link" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                falar com a Raquel <span aria-hidden>↗</span>
              </a>
            </p>
          </div>
          <figure className="hero__peca">
            <HeroVideo />
            <Etiqueta pendurada linha="feito à mão" numero="nº 01" className="hero__etiqueta" />
            <figcaption className="mono">
              <span>nº 01</span> branca perolada · nervura torcida · corrente dourada
              <br />
              toque na bolsa para ver a ficha
            </figcaption>
          </figure>
        </section>

        {/* ---------- o combinado (prazo, entrega, pedido) ---------- */}
        <section className="combinado" aria-labelledby="combinado-t">
          <div className="combinado__textura" data-revela>
            <picture>
              <source
                type="image/avif"
                srcSet={`${asset("/texturas/faixa-nervuras-800.avif")} 800w, ${asset("/texturas/faixa-nervuras-1600.avif")} 1600w`}
                sizes="(max-width: 800px) 100vw, 55vw"
              />
              <img
                src={asset("/texturas/faixa-nervuras-800.webp")}
                srcSet={`${asset("/texturas/faixa-nervuras-800.webp")} 800w, ${asset("/texturas/faixa-nervuras-1600.webp")} 1600w`}
                sizes="(max-width: 800px) 100vw, 55vw"
                alt="De perto: as nervuras torcidas da bolsa branca perolada"
                width={800}
                height={486}
                loading="lazy"
                decoding="async"
                data-parallax
              />
            </picture>
            <span className="mono combinado__legenda">nervura torcida, de perto</span>
          </div>
          <div className="combinado__texto" data-reveal>
            <h2 id="combinado-t" className="mono rotulo">o combinado</h2>
            <p className="combinado__frase">
              Nenhuma bolsa fica esperando na prateleira. A Raquel começa a sua quando você pede, e ela fica pronta em{" "}
              <mark>{PRAZO}</mark>.
            </p>
            <p>
              Entrega em <mark>{regioes}</mark>. O pedido é feito só pelo WhatsApp: não tem carrinho nem pagamento no
              site.
            </p>
          </div>
        </section>

        <Costura />

        {/* ---------- peças ---------- */}
        <section id="pecas" className="pecas" aria-labelledby="pecas-t">
          <header className="pecas__topo" data-reveal>
            <p className="pecas__numero" aria-hidden>
              13
            </p>
            <div>
              <h2 id="pecas-t">bolsas que a Raquel já fez</h2>
              <p>Cada uma pode ser encomendada de novo. A nova nasce no mesmo desenho, feita à mão do começo ao fim.</p>
            </div>
          </header>

          <article className="destaque" id={destaque.slug}>
            <div className="destaque__foto" data-revela>
              <FotoCatalogo bolsa={destaque} sizes="(max-width: 800px) 92vw, 46vw" />
            </div>
            <div className="destaque__texto" data-reveal>
              <p className="mono">{num(0)}</p>
              <h3>{destaque.nome}</h3>
              <p>{destaque.linha}</p>
              <p className="ficha mono">
                ponto: {destaque.ponto.toLowerCase()}
                <br />
                alça: {destaque.alca.toLowerCase()}
              </p>
              <a className="link" href={whatsappLink(destaque.nome)} target="_blank" rel="noopener noreferrer" aria-label={`Encomendar a bolsa ${destaque.nome} pelo WhatsApp`}>
                encomendar pelo WhatsApp <span aria-hidden>↗</span>
              </a>
            </div>
          </article>

          <ul className="vitrine">
            {demais.map((b, i) => (
              <li key={b.slug} id={b.slug} className="peca">
                <div className="peca__foto" data-revela>
                  <FotoCatalogo bolsa={b} />
                </div>
                <p className="mono peca__num">{num(i + 1)}</p>
                <h3>{b.nome}</h3>
                <p className="peca__linha">{b.linha}</p>
                <p className="ficha mono">
                  {b.ponto.toLowerCase()} · {b.alca.toLowerCase()}
                </p>
                <a className="link" href={whatsappLink(b.nome)} target="_blank" rel="noopener noreferrer" aria-label={`Encomendar a bolsa ${b.nome} pelo WhatsApp`}>
                  encomendar <span aria-hidden>↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <Costura lado="dir" />

        {/* ---------- cartela de pontos e ferragens ---------- */}
        <section id="cartela" className="cartela" aria-labelledby="cartela-t">
          <div className="cartela__topo" data-reveal>
            <h2 id="cartela-t">
              Cartela <em>da casa</em>
            </h2>
            <p>Pontos e ferragens das bolsas, de perto. Cada amostra é um pedaço de uma peça de verdade: toque para ver de qual.</p>
          </div>
          <div className="cartela__cartao">
            <p className="mono cartela__grupo">pontos</p>
            <ul className="amostras">
              {pontos.map((a) => (
                <li key={a.arquivo} data-amostra>
                  <a href={`#${a.de}`}>
                    <span className="amostra__lupa">
                      <Textura nome={a.arquivo} />
                    </span>
                    <span className="mono">{a.nome}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mono cartela__grupo">ferragens</p>
            <ul className="amostras amostras--ferragens">
              {ferragens.map((a) => (
                <li key={a.arquivo} data-amostra>
                  <a href={`#${a.de}`}>
                    <span className="amostra__lupa">
                      <Textura nome={a.arquivo} />
                    </span>
                    <span className="mono">{a.nome}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Costura />

        {/* ---------- feito à mão ---------- */}
        <section id="feito-a-mao" className="mao" aria-labelledby="mao-t">
          <div className="mao__texto">
            <h2 id="mao-t" data-reveal>
              Uma agulha, um fio <em>e tempo.</em>
            </h2>
            <p data-reveal>
              Crochê não tem máquina no meio. Cada ponto passa pela mão da Raquel, e a bolsa só ganha forma depois de muitas
              carreiras. Por isso duas peças nunca saem exatamente iguais, e por isso cada uma leva alguns dias.
            </p>
          </div>
          <figure className="mao__foto" data-revela>
            <div data-parallax>
              <FotoCatalogo bolsa={bolsas.find((b) => b.slug === "fendi-aro-dourado")!} sizes="(max-width: 800px) 80vw, 34vw" />
            </div>
            <figcaption className="mono">fendi com aro dourado: flores em relevo na barra</figcaption>
          </figure>
          <ol className="receita" aria-label="Como uma bolsa é feita">
            {carreiras.map((c, i) => (
              <li key={c.titulo} data-reveal>
                <span className="mono receita__carr">carr. {i + 1}</span>
                <h3>{c.titulo}</h3>
                <p>{c.texto}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- encomenda ---------- */}
        <section id="encomenda" className="encomenda" aria-labelledby="encomenda-t">
          <div className="bilhete" data-reveal>
            <Etiqueta linha="sob encomenda" className="bilhete__etiqueta" />
            <h2 id="encomenda-t">
              Escolheu? <em>Fala direto com a Raquel.</em>
            </h2>
            <ol className="bilhete__passos">
              <li>Toque em “encomendar” na bolsa que você gostou. A mensagem já vai com o nome do modelo.</li>
              <li>Combine cor e detalhes com a Raquel pelo WhatsApp.</li>
              <li>
                A bolsa fica pronta em {PRAZO} e é entregue em {regioes}.
              </li>
            </ol>
            <a className="whats" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
              <span className="mono">WhatsApp</span>
              <span className="whats__num">{WHATSAPP_DISPLAY}</span>
            </a>
            <p className="nota">Não há carrinho nem pagamento no site. Tudo é combinado direto com a Raquel.</p>
          </div>
          <div className="encomenda__amostra" aria-hidden>
            <span className="estudio estudio--css">
              <Foto slug="vinho-corrente-coracao" alt="" sizes="(max-width: 800px) 50vw, 26vw" />
            </span>
          </div>
        </section>
      </main>

      <footer className="rodape">
        <Etiqueta linha="crochê feito à mão" />
        <p className="mono">
          São Paulo · {regioes}
          <br />
          pedidos só pelo WhatsApp · {WHATSAPP_DISPLAY}
        </p>
      </footer>
    </>
  );
}
