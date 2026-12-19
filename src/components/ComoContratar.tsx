const PASOS = [
  ["Elige tu artista", "Mira el catálogo, los videos y escoge el show que va con tu evento."],
  ["Cotiza por WhatsApp", "Cuéntanos fecha, lugar y tipo de evento. Te respondemos rápido con precio."],
  ["Nosotros coordinamos", "Contrato, horarios y logística con el artista. Tú solo disfrutas."],
];
const VENTAJAS = [
  "Artistas verificados",
  "Contrato y fecha asegurada",
  "Atención directa por WhatsApp",
  "Shows para todo tipo de evento",
];

export default function ComoContratar() {
  return (
    <section id="como" className="section section-alt">
      <h2 className="section-title">Contratar es fácil</h2>
      <p className="section-sub">En 3 pasos tu evento tiene artista.</p>
      <div className="steps">
        {PASOS.map(([t, d], i) => (
          <div className="step" key={t}>
            <span className="num">{i + 1}</span>
            <h3>{t}</h3>
            <p>{d}</p>
          </div>
        ))}
      </div>
      <div className="perks">
        {VENTAJAS.map((v) => <div key={v}>✔ {v}</div>)}
      </div>
    </section>
  );
}
