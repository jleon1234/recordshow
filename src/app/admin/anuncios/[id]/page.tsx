import Link from "next/link";
import { notFound } from "next/navigation";
import { detalleCampana, usarEjemplo } from "@/lib/meta";
import { CONFIG } from "@/lib";

const n = (v: number) => v.toLocaleString("es-EC");
const usd = (v: number) => "$" + v.toLocaleString("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default async function DetalleCampana({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ad?: string }> }) {
  const { id } = await params;
  const { ad: adId } = await searchParams;
  const c = await detalleCampana(id).catch(() => null);
  if (!c) notFound();
  const anuncios = c.anuncios ?? [];
  const a = anuncios.find((x) => x.id === adId) ?? anuncios[0];

  return (
    <>
      <Link href="/admin" className="volver">← Volver a publicidad</Link>
      <h2 className="section-title">{c.nombre}</h2>
      {usarEjemplo() && <p className="aviso">Anuncios de ejemplo.</p>}
      <div className="kpis">
        <div className="kpi"><b>{usd(c.metricas.gasto)}</b><span>inversión</span></div>
        <div className="kpi"><b>{n(c.metricas.alcance)}</b><span>alcance</span></div>
        <div className="kpi"><b>{n(c.metricas.clics)}</b><span>clics</span></div>
        <div className="kpi"><b>{c.metricas.ctr.toFixed(2)}%</b><span>CTR</span></div>
        <div className="kpi"><b>{c.metricas.mensajes}</b><span>chats WhatsApp</span></div>
        <div className="kpi"><b>{c.metricas.mensajes ? usd(c.metricas.gasto / c.metricas.mensajes) : "—"}</b><span>costo por chat</span></div>
      </div>

      {!a ? <p className="muted">Esta campaña aún no tiene anuncios.</p> : (
        <div className="detalle">
          <div className="fb-post">
            <div className="fb-head">
              <span className="fb-avatar">R</span>
              <div><b>{CONFIG.agencia}</b><small>Publicidad · 🌎</small></div>
            </div>
            <p className="fb-texto">{a.texto}</p>
            <div className="fb-media">
              {a.video
                ? <iframe src={a.video} title={a.nombre} allow="encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />
                // eslint-disable-next-line @next/next/no-img-element
                : a.imagen ? <img src={a.imagen} alt={a.nombre} /> : <div className="fb-vacio">Sin vista previa</div>}
            </div>
            <div className="fb-pie">
              <div><small>{CONFIG.agencia.toLowerCase()}.ec</small><b>{a.titulo}</b></div>
              {a.cta && <span className="fb-cta">{a.cta}</span>}
            </div>
          </div>

          <div>
            <h3 className="sub">Rendimiento de este anuncio</h3>
            <div className="kpis kpis-s">
              <div className="kpi"><b>{usd(a.metricas.gasto)}</b><span>inversión</span></div>
              <div className="kpi"><b>{n(a.metricas.impresiones)}</b><span>impresiones</span></div>
              <div className="kpi"><b>{n(a.metricas.clics)}</b><span>clics</span></div>
              <div className="kpi"><b>{a.metricas.mensajes}</b><span>chats</span></div>
            </div>
            <h3 className="sub">Anuncios de la campaña</h3>
            <div className="tabla">
              {anuncios.map((x) => (
                <Link key={x.id} href={`/admin/anuncios/${c.id}?ad=${x.id}`} className={`fila ad-item ${x.id === a.id ? "activo" : ""}`}>
                  <span className="thumb" style={x.imagen ? { backgroundImage: `url('${x.imagen}')` } : undefined}>{x.tipo === "video" && <i>▶</i>}</span>
                  <div><b>{x.nombre}</b><p className="muted">{x.tipo === "video" ? "Video" : "Foto"} · {n(x.metricas.clics)} clics · {x.metricas.mensajes} chats</p></div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
