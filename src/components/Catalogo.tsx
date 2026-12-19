"use client";

import { useEffect, useMemo, useState } from "react";
import { ARTISTAS, CONFIG, fondo, iniciales, precio, waLink, type Artista } from "@/lib";

export default function Catalogo() {
  const [genero, setGenero] = useState("Todos");
  const [evento, setEvento] = useState("");
  const [abierto, setAbierto] = useState<Artista | null>(null);

  const generos = useMemo(() => ["Todos", ...new Set(ARTISTAS.map((a) => a.genero))], []);
  const eventos = useMemo(() => [...new Set(ARTISTAS.flatMap((a) => a.eventos))].sort(), []);
  const lista = ARTISTAS.filter(
    (a) => (genero === "Todos" || a.genero === genero) && (!evento || a.eventos.includes(evento)),
  );

  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(null);
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [abierto]);

  return (
    <section id="artistas" className="section">
      <h2 className="section-title">Nuestros artistas</h2>
      <div className="filters">
        <div className="chips">
          {generos.map((g) => (
            <button key={g} className={`chip ${g === genero ? "active" : ""}`} onClick={() => setGenero(g)}>
              {g}
            </button>
          ))}
        </div>
        <select id="filtro-evento" aria-label="Tipo de evento" value={evento} onChange={(e) => setEvento(e.target.value)}>
          <option value="">Todo tipo de evento</option>
          {eventos.map((e) => <option key={e}>{e}</option>)}
        </select>
      </div>

      <div className="grid">
        {lista.length ? (
          lista.map((a) => (
            <article className="card" key={a.id} onClick={() => setAbierto(a)}>
              <div className="card-img" style={fondo(a)}>
                {a.foto ? "" : iniciales(a.nombre)}
                <span className="badge">{a.genero}</span>
              </div>
              <div className="card-body">
                <h3>{a.nombre}</h3>
                <div className="price">{precio(a)}</div>
                <p>{a.eventos.join(" · ")}</p>
              </div>
            </article>
          ))
        ) : (
          <p className="empty">No hay artistas con ese filtro.</p>
        )}
      </div>

      {abierto && <Perfil a={abierto} onClose={() => setAbierto(null)} />}
    </section>
  );
}

function Perfil({ a, onClose }: { a: Artista; onClose: () => void }) {
  const msg = `Hola ${CONFIG.agencia} 👋 Quiero cotizar a *${a.nombre}* (${a.genero}) para mi evento.\n\nFecha: \nCiudad: \nTipo de evento: `;
  return (
    <div className="modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <button className="modal-close" aria-label="Cerrar" onClick={onClose}>×</button>
        <div className="profile-hero" style={a.video ? undefined : fondo(a)}>
          {a.video ? (
            <iframe
              src={a.video}
              title={`Video de ${a.nombre}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : a.foto ? null : iniciales(a.nombre)}
        </div>
        <div className="profile">
          <h2>{a.nombre}</h2>
          <div className="price">{a.genero} · {precio(a)}</div>
          <p>{a.bio}</p>
          <div className="facts">
            <div className="fact"><b>Formato</b>{a.formato}</div>
            <div className="fact"><b>Duración</b>{a.duracion}</div>
            <div className="fact"><b>Eventos</b>{a.eventos.join(", ")}</div>
            <div className="fact"><b>Ciudades</b>{a.ciudades.join(", ")}</div>
          </div>
          <a className="btn btn-wa" target="_blank" rel="noopener" href={waLink(msg)}>
            Contratar por WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
