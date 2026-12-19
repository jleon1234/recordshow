"use client";

import { ARTISTAS, CONFIG, waLink } from "@/lib";

export default function Cotizar() {
  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const msg =
      `Hola ${CONFIG.agencia} 👋 Quiero cotizar un evento:\n\n` +
      `Nombre: ${d.nombre}\nEvento: ${d.evento}\nFecha: ${d.fecha}\nCiudad: ${d.ciudad}\n` +
      `Artista: ${d.artista || "Necesito recomendación"}\nDetalles: ${d.detalles || "-"}`;
    // Guarda el lead en el CRM sin bloquear (así el navegador no frena la ventana de WhatsApp).
    fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d), keepalive: true }).catch(() => {});
    window.open(waLink(msg), "_blank");
  }

  return (
    <section id="cotizar" className="section">
      <h2 className="section-title">Cotiza tu evento</h2>
      <p className="section-sub">Llena los datos y te respondemos por WhatsApp.</p>
      <form className="form" onSubmit={enviar}>
        <input name="nombre" placeholder="Tu nombre" required />
        <input name="telefono" type="tel" placeholder="Tu WhatsApp (ej. 0991234567)" />
        <select name="evento" required defaultValue="">
          <option value="" disabled>Tipo de evento</option>
          {["Boda", "Fiesta privada", "Corporativo", "Discoteca", "Serenata", "Fiesta de quince", "Otro"].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <input name="fecha" type="date" required />
        <input name="ciudad" placeholder="Ciudad" required />
        <select name="artista" defaultValue="">
          <option value="">Artista (opcional)</option>
          {ARTISTAS.map((a) => <option key={a.id}>{a.nombre}</option>)}
        </select>
        <textarea name="detalles" rows={3} placeholder="Número de invitados, horario, detalles..." />
        <button type="submit" className="btn btn-primary">Enviar por WhatsApp</button>
      </form>
    </section>
  );
}
