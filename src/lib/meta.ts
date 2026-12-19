import "server-only";

const V = process.env.META_API_VERSION || "v21.0";
export const metaConfigurado = () => !!(process.env.META_ACCESS_TOKEN && process.env.META_AD_ACCOUNT_ID);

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

export async function resumenCuenta(rango = "last_30d") {
  const r = await graph<{ data: Fila[] }>(`${cuenta()}/insights`, { fields: CAMPOS, date_preset: rango });
  return aResumen(r.data[0]);
}

export type Campana = { id: string; nombre: string; estado: string; objetivo: string; metricas: Resumen };
export async function campanas(rango = "last_30d"): Promise<Campana[]> {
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
  await graph(id, { status: estado }, true);
}
