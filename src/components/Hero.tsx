const EVENTOS = ["BODAS", "FIESTAS PRIVADAS", "CORPORATIVOS", "DISCOTECAS", "QUINCEAÑEROS", "FERIAS"];

export default function Hero() {
  const cinta = [...EVENTOS, ...EVENTOS];
  return (
    <>
      <section id="inicio" className="hero">
        <div className="hero-glow" />
        <div className="hero-content">
          <p className="eyebrow">Agencia de artistas · Loja, Ecuador</p>
          <h1>
            Contrata el show que tu evento <span>merece</span>
          </h1>
          <p className="hero-sub">
            Orquestas, grupos y cantantes para bodas, fiestas, empresas y discotecas. Tú eliges, nosotros coordinamos todo.
          </p>
          <div className="hero-ctas">
            <a href="#cotizar" className="btn btn-primary">Cotiza tu evento</a>
            <a href="#artistas" className="btn btn-ghost">Ver artistas</a>
          </div>
          <div className="eq" aria-hidden="true">
            {Array.from({ length: 11 }, (_, i) => <i key={i} />)}
          </div>
        </div>
      </section>
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {cinta.map((e, i) => (
            <span key={i}>{e}</span>
          )).flatMap((el, i) => [el, <span key={`s${i}`}>★</span>])}
        </div>
      </div>
    </>
  );
}
