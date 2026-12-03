import { BagStage } from "@/components/BagStage";
import { Foto } from "@/components/Foto";
import { bolsas } from "@/lib/catalogo";
import { PRAZO, REGIOES_ENTREGA, WHATSAPP_DISPLAY, whatsappLink } from "@/lib/config";

function Palavras({ texto }: { texto: string }) {
  return (
    <>
      {texto.split(" ").map((p, i) => (
        <span key={i}>
          <span className="palavra">
            <span>{p}</span>
          </span>{" "}
        </span>
      ))}
    </>
  );
}

const regioes = REGIOES_ENTREGA.join(", ").replace(/, ([^,]*)$/, " e $1");

const passos = [
  { n: "01", titulo: "fio e cor", texto: "A Raquel escolhe o fio e monta a cor de cada peça. Branco perolado, fendi, terracota e vinho saíram dessa cartela." },
  { n: "02", titulo: "ponto", texto: "A bolsa cresce carreira por carreira, na agulha. O ponto escolhido é o que dá a forma: concha, nervura, pipoca, vazado." },
  { n: "03", titulo: "alça e arremate", texto: "Aro, corrente ou alça de crochê entram no fim, presos à mão, junto com o arremate da borda." },
  { n: "04", titulo: "na sua mão", texto: `Do pedido à entrega, ${PRAZO}. Entrega em São Paulo, nas regiões de ${regioes}.` },
];

export default function Home() {
  return (
    <>
      <header className="topo">
        <a href="#inicio" className="marca" aria-label="By Raquel, início">
          B Y &nbsp; R A Q U E L
        </a>
        <nav aria-label="Seções">
          <a href="#pecas">peças</a>
          <a href="#processo">processo</a>
          <a href="#encomenda">encomenda</a>
        </nav>
      </header>

      <main id="inicio">
        <section className="hero">
          <div className="hero__texto">
            <p className="rotulo" data-hero-fade>
              crochê autoral · São Paulo
            </p>
            <h1 className="hero__titulo" data-split>
              <Palavras texto="Ponto por ponto, à mão." />
            </h1>
            <p className="hero__sub" data-hero-fade>
              Bolsas de crochê desenhadas e feitas pela Raquel, uma de cada vez. Cada peça fica pronta em {PRAZO}.
            </p>
            <div className="hero__acoes" data-hero-fade>
              <a className="botao botao--cheio" href="#pecas" data-magnetico>
                ver as peças
              </a>
              <a className="botao" href={whatsappLink()} target="_blank" rel="noopener noreferrer" data-magnetico>
                falar com a Raquel
              </a>
            </div>
          </div>
          <BagStage />
        </section>

        <section className="faixa" aria-label="Prazo e entrega">
          <p>
            <span className="rotulo">feita à mão</span> pronta em {PRAZO}
          </p>
          <p>
            <span className="rotulo">entrega</span> {regioes} · SP
          </p>
          <p>
            <span className="rotulo">pedido</span> só pelo WhatsApp, sem carrinho
          </p>
        </section>

        <section id="pecas" className="secao">
          <header className="secao__topo" data-reveal>
            <p className="rotulo">peças</p>
            <h2>Treze bolsas, treze pontos de partida</h2>
            <span className="secao__linha" aria-hidden />
            <p className="secao__intro">
              São as peças que a Raquel já fez. Cada uma pode ser encomendada de novo: a nova nasce no mesmo desenho, feita
              à mão do começo ao fim.
            </p>
          </header>

          <ul className="grade">
            {bolsas.map((b) => (
              <li key={b.slug} className="card">
                <div className="card__foto">
                  <Foto slug={b.slug} alt={`Bolsa ${b.nome.toLowerCase()}`} />
                </div>
                <div className="card__texto">
                  <h3>{b.nome}</h3>
                  <p>{b.linha}</p>
                  <dl>
                    <div>
                      <dt>ponto</dt>
                      <dd>{b.ponto}</dd>
                    </div>
                    <div>
                      <dt>alça</dt>
                      <dd>{b.alca}</dd>
                    </div>
                  </dl>
                  <a
                    className="botao botao--linha"
                    href={whatsappLink(b.nome)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Encomendar a bolsa ${b.nome} pelo WhatsApp`}
                  >
                    encomendar pelo WhatsApp <span aria-hidden>→</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="processo" className="secao secao--rosa">
          <header className="secao__topo" data-reveal>
            <p className="rotulo">processo</p>
            <h2>O tempo de uma bolsa</h2>
            <span className="secao__linha" aria-hidden />
          </header>
          <div className="processo">
            <figure className="processo__foto" data-reveal>
              <div data-parallax>
                <Foto slug="fendi-aro-dourado" alt="Detalhe dos pontos em relevo da bolsa fendi" sizes="(max-width: 900px) 90vw, 40vw" />
              </div>
            </figure>
            <ol className="passos">
              {passos.map((p) => (
                <li key={p.n} data-reveal>
                  <span className="passos__n">{p.n}</span>
                  <h3>{p.titulo}</h3>
                  <p>{p.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="encomenda" className="secao encomenda">
          <div data-reveal>
            <p className="rotulo">encomenda</p>
            <h2>Escolheu? Fala direto com a Raquel.</h2>
            <span className="secao__linha" aria-hidden />
            <ol className="encomenda__passos">
              <li>Toque em “encomendar” na bolsa que você gostou. A mensagem já vai com o nome do modelo.</li>
              <li>Combine cor e detalhes com a Raquel pelo WhatsApp.</li>
              <li>A bolsa fica pronta em {PRAZO} e é entregue em {regioes}.</li>
            </ol>
            <a className="botao botao--cheio" href={whatsappLink()} target="_blank" rel="noopener noreferrer" data-magnetico>
              WhatsApp {WHATSAPP_DISPLAY}
            </a>
            <p className="nota">Não há carrinho nem pagamento no site. Tudo é combinado direto com a Raquel.</p>
          </div>
        </section>
      </main>

      <footer className="rodape">
        <span>By Raquel · crochê autoral feito à mão</span>
        <span>São Paulo · {regioes}</span>
      </footer>
    </>
  );
}
