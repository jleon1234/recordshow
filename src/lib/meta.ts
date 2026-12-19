import "server-only";
import { demoActivo, DEMO_CAMPANAS } from "./demo";

const V = process.env.META_API_VERSION || "v21.0";
const metaReal = () => !!(process.env.META_ACCESS_TOKEN && process.env.META_AD_ACCOUNT_ID);
// Mientras Meta no esté conectado (o en modo demo) se muestran anuncios de ejemplo.
export const usarEjemplo = () => demoActivo() || !metaReal();
export const metaConfigurado = () => true;

async function graph<T>(ruta: string, params: Record<string, string> = {}, post = false): Promise<T> {
  const url = new URL(`https://graph.facebook.com/${V}/${ruta}`);
  const body = new URLSearchParams({ ...params, access_token: process.env.META_ACCESS_TOKEN! });
  const res = post
    ? await fetch(url, { method: "POST", body, cache: "no-store" })
    : await fetch(`${url}?${body}`, { cache: "no-store" });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.message || `Meta API ${res.status}`);
  return json as T;
}
const cuenta = () => `act_${process.env.META_AD_ACCOUNT_ID!.replace(/^act_/, "")}`;

export type Resumen = { gasto: number; impresiones: number; alcance: number; clics: number; ctr: number; cpc: number; mensajes: number };
type Fila = { spend?: string; impressions?: string; reach?: string; clicks?: string; ctr?: string; cpc?: string;
  actions?: { action_type: string; value: string }[]; campaign_id?: string; campaign_name?: string };

const aResumen = (f?: Fila): Resumen => ({
  gasto: +(f?.spend ?? 0), impresiones: +(f?.impressions ?? 0), alcance: +(f?.reach ?? 0),
  clics: +(f?.clicks ?? 0), ctr: +(f?.ctr ?? 0), cpc: +(f?.cpc ?? 0),
  mensajes: +(f?.actions?.find((a) => a.action_type.startsWith("onsite_conversion.messaging_conversation_started"))?.value ?? 0),
});
const CAMPOS = "spend,impressions,reach,clicks,ctr,cpc,actions";

const demoEstado = new Map<string, string>();
export async function resumenCuenta(rango = "last_30d") {
  if (usarEjemplo()) {
    const t = DEMO_CAMPANAS.reduce((a, c) => ({
      gasto: a.gasto + c.metricas.gasto, impresiones: a.impresiones + c.metricas.impresiones, alcance: a.alcance + c.metricas.alcance,
      clics: a.clics + c.metricas.clics, mensajes: a.mensajes + c.metricas.mensajes, ctr: 0, cpc: 0 }), { gasto: 0, impresiones: 0, alcance: 0, clics: 0, mensajes: 0, ctr: 0, cpc: 0 });
    return { ...t, ctr: t.clics / t.impresiones * 100, cpc: t.gasto / t.clics };
  }
  const r = await graph<{ data: Fila[] }>(`${cuenta()}/insights`, { fields: CAMPOS, date_preset: rango });
  return aResumen(r.data[0]);
}

export type Anuncio = {
  id: string; nombre: string; estado: string; tipo: "imagen" | "video";
  imagen: string; video?: string; // video = URL embebible (YouTube) cuando existe
  titulo: string; texto: string; cta: string; metricas: Resumen;
};
export type Campana = { id: string; nombre: string; estado: string; objetivo: string; metricas: Resumen; anuncios?: Anuncio[]; miniatura?: string; tipo?: "imagen" | "video" };
export async function campanas(rango = "last_30d"): Promise<Campana[]> {
  if (usarEjemplo()) return DEMO_CAMPANAS.map((c) => ({ ...c, estado: demoEstado.get(c.id) ?? c.estado, miniatura: c.anuncios?.[0]?.imagen, tipo: c.anuncios?.[0]?.tipo }));
  const [lista, ins] = await Promise.all([
    graph<{ data: { id: string; name: string; status: string; objective: string }[] }>(`${cuenta()}/campaigns`,
      { fields: "name,status,objective", limit: "50" }),
    graph<{ data: Fila[] }>(`${cuenta()}/insights`,
      { fields: `campaign_id,${CAMPOS}`, level: "campaign", date_preset: rango, limit: "100" }),
  ]);
  const porId = new Map(ins.data.map((f) => [f.campaign_id, f]));
  return lista.data.map((c) => ({ id: c.id, nombre: c.name, estado: c.status, objetivo: c.objective, metricas: aResumen(porId.get(c.id)) }));
}

export async function cambiarEstadoCampana(id: string, estado: "ACTIVE" | "PAUSED") {
  if (!/^\d+$/.test(id)) throw new Error("id inválido");
  if (usarEjemplo()) { demoEstado.set(id, estado); return; }
  await graph(id, { status: estado }, true);
}

export async function detalleCampana(id: string): Promise<Campana | null> {
  if (!/^\d+$/.test(id)) return null;
  if (usarEjemplo()) {
    const c = DEMO_CAMPANAS.find((x) => x.id === id);
    return c ? { ...c, estado: demoEstado.get(c.id) ?? c.estado } : null;
  }
  const [info, ads, ins] = await Promise.all([
    graph<{ id: string; name: string; status: string; objective: string }>(id, { fields: "name,status,objective" }),
    graph<{ data: { id: string; name: string; status: string; creative?: { thumbnail_url?: string; image_url?: string; title?: string; body?: string;
      object_type?: string; video_id?: string; call_to_action_type?: string } }[] }>(`${id}/ads`,
      { fields: "name,status,creative{thumbnail_url,image_url,title,body,object_type,video_id,call_to_action_type}", limit: "25" }),
    graph<{ data: (Fila & { ad_id?: string })[] }>(`${id}/insights`, { fields: `ad_id,${CAMPOS}`, level: "ad", date_preset: "last_30d", limit: "100" }),
  ]);
  const porAd = new Map(ins.data.map((f) => [f.ad_id, f]));
  const anuncios: Anuncio[] = ads.data.map((a) => ({
    id: a.id, nombre: a.name, estado: a.status,
    tipo: a.creative?.video_id || a.creative?.object_type === "VIDEO" ? "video" : "imagen",
    imagen: a.creative?.image_url || a.creative?.thumbnail_url || "",
    titulo: a.creative?.title ?? "", texto: a.creative?.body ?? "",
    cta: (a.creative?.call_to_action_type ?? "").replace(/_/g, " ").toLowerCase(), metricas: aResumen(porAd.get(a.id)),
  }));
  return { id: info.id, nombre: info.name, estado: info.status, objetivo: info.objective, anuncios,
    metricas: aResumen((await graph<{ data: Fila[] }>(`${id}/insights`, { fields: CAMPOS, date_preset: "last_30d" })).data[0]) };
}
