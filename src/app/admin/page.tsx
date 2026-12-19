import { campanas, resumenCuenta, usarEjemplo } from "@/lib/meta";
import { leadsParaPanel } from "@/lib/leads";
import Link from "next/link";
import { alternarCampana } from "./actions";

const n = (v: number) => v.toLocaleString("es-EC");
const usd = (v: number) => "$" + v.toLocaleString("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default async function Resumen() {
  const { leads } = await leadsParaPanel();
  let meta: Awaited<ReturnType<typeof resumenCuenta>> | null = null;
  let lista: Awaited<ReturnType<typeof campanas>> = [];
  let error = "";
  {
    try { [meta, lista] = await Promise.all([resumenCuenta(), campanas()]); }
    catch (e) { error = e instanceof Error ? e.message : "Error con Meta"; }
  }
  return (
    <>
      <h2 className="section-title">Resumen (últimos 30 días)</h2>
      <div className="kpis">
        <div className="kpi"><b>{leads.length}</b><span>solicitudes totales</span></div>
        <div className="kpi"><b>{leads.filter((l) => l.estado === "cerrado").length}</b><span>contratos cerrados</span></div>
        {meta && <>
          <div className="kpi"><b>{usd(meta.gasto)}</b><span>inversión en ads</span></div>
          <div className="kpi"><b>{n(meta.alcance)}</b><span>personas alcanzadas</span></div>
          <div className="kpi"><b>{n(meta.clics)}</b><span>clics</span></div>
          <div className="kpi"><b>{meta.mensajes}</b><span>chats de WhatsApp</span></div>
        </>}
      </div>

      <h2 className="section-title">Publicidad en Facebook / Instagram</h2>
      {usarEjemplo() && (
        <p className="aviso"><b>Anuncios de ejemplo.</b> Así se verán tus campañas de Facebook e Instagram. Se reemplazan por las reales cuando conectes Meta (<code>META_ACCESS_TOKEN</code> y <code>META_AD_ACCOUNT_ID</code> en Render).</p>
      )}
      {error && <p className="err">Meta respondió: {error}</p>}
      {lista.length > 0 && (
        <div className="tabla">
          {lista.map((c) => (
            <div key={c.id} className="fila camp">
              <Link href={`/admin/anuncios/${c.id}`} className="camp-link">
                <span className="thumb" style={c.miniatura ? { backgroundImage: `url('${c.miniatura}')` } : undefined}>{c.tipo === "video" && <i>▶</i>}</span>
                <div>
                  <b>{c.nombre}</b> <small>{c.estado} · {c.objetivo}</small>
                  <p className="muted">{usd(c.metricas.gasto)} gastados · {n(c.metricas.impresiones)} impresiones · {n(c.metricas.clics)} clics · CTR {c.metricas.ctr.toFixed(2)}% · {c.metricas.mensajes} chats</p>
                  <small className="ver">Ver anuncio y detalle →</small>
                </div>
              </Link>
              {(c.estado === "ACTIVE" || c.estado === "PAUSED") && (
                <form action={alternarCampana}>
                  <input type="hidden" name="id" value={c.id} /><input type="hidden" name="estado" value={c.estado} />
                  <button className="btn btn-ghost">{c.estado === "ACTIVE" ? "Pausar" : "Activar"}</button>
                </form>
              )}
            </div>
          ))}
        </div>
      )}
      <p className="muted" style={{ marginTop: 16 }}>
        Para crear anuncios nuevos usa <a href="https://adsmanager.facebook.com" target="_blank" style={{ color: "var(--gold)" }}>Meta Ads Manager</a>; aquí ves y controlas lo que ya corre.
      </p>
    </>
  );
}
