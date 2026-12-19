import { leadsParaPanel, ESTADOS } from "@/lib/leads";
import { waLink } from "@/lib";
import { actualizarLead } from "../actions";

export default async function Leads() {
  const { leads, ejemplo } = await leadsParaPanel();
  const por = (e: string) => leads.filter((l) => l.estado === e).length;
  return (
    <>
      <h2 className="section-title">Clientes (CRM)</h2>
      {ejemplo && <p className="aviso">Datos de ejemplo. Desaparecen solos cuando llegue tu primera solicitud real desde la web.</p>}
      <div className="kpis">
        {ESTADOS.map((e) => <div key={e} className="kpi"><b>{por(e)}</b><span>{e}</span></div>)}
      </div>
      {leads.length === 0 && <p className="muted">Aún no hay solicitudes. Llegan desde el formulario “Cotiza tu evento” de la web.</p>}
      <div className="tabla">
        {leads.map((l) => (
          <div key={l.id} className="fila">
            <div>
              <b>{l.nombre}</b> <small>{new Date(l.creado).toLocaleString("es-EC")}</small>
              <p>{l.evento} · {l.fecha} · {l.ciudad} · {l.artista || "sin artista"}</p>
              {l.detalles && <p className="muted">{l.detalles}</p>}
            </div>
            <form action={actualizarLead} className="acciones">
              <input type="hidden" name="id" value={l.id} />
              <select name="estado" defaultValue={l.estado} disabled={ejemplo}>{ESTADOS.map((e) => <option key={e}>{e}</option>)}</select>
              {!ejemplo && <button className="btn btn-primary">Guardar</button>}
              {l.telefono && <a className="btn btn-wa" target="_blank" href={`https://wa.me/${l.telefono.replace(/\D/g, "")}?text=${encodeURIComponent(`Hola ${l.nombre}, te escribimos de RecordShow por tu cotización.`)}`}>WhatsApp</a>}
            </form>
          </div>
        ))}
      </div>
    </>
  );
}
