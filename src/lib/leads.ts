import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { DEMO_LEADS } from "./demo";

export type Estado = "nuevo" | "contactado" | "cotizado" | "cerrado" | "perdido";
export const ESTADOS: Estado[] = ["nuevo", "contactado", "cotizado", "cerrado", "perdido"];
export type Lead = {
  id: string; creado: string; estado: Estado;
  nombre: string; telefono: string; evento: string; fecha: string; ciudad: string;
  artista: string; detalles: string; origen: string;
};

// En Render usa un Disco persistente y apunta DATA_DIR a él (ej. /var/data).
const ARCHIVO = path.join(process.env.DATA_DIR || path.join(process.cwd(), "data"), "leads.json");

export async function listarLeads(): Promise<Lead[]> {
  let reales: Lead[] = [];
  try { reales = JSON.parse(await fs.readFile(ARCHIVO, "utf8")); } catch {}
  return reales;
}
async function guardar(l: Lead[]) {
  await fs.mkdir(path.dirname(ARCHIVO), { recursive: true });
  await fs.writeFile(ARCHIVO, JSON.stringify(l, null, 2));
}
const limpiar = (v: unknown, n = 300) => String(v ?? "").trim().slice(0, n);

export async function crearLead(d: Record<string, unknown>, origen: string) {
  const lead: Lead = {
    id: randomUUID(), creado: new Date().toISOString(), estado: "nuevo",
    nombre: limpiar(d.nombre, 100), telefono: limpiar(d.telefono, 30), evento: limpiar(d.evento, 60),
    fecha: limpiar(d.fecha, 20), ciudad: limpiar(d.ciudad, 60), artista: limpiar(d.artista, 80),
    detalles: limpiar(d.detalles, 1000), origen,
  };
  if (!lead.nombre) throw new Error("nombre requerido");
  const todos = await listarLeads();
  todos.unshift(lead);
  await guardar(todos);
  return lead;
}
export async function cambiarEstado(id: string, estado: Estado) {
  if (!ESTADOS.includes(estado)) return;
  const todos = await listarLeads();
  const l = todos.find((x) => x.id === id);
  if (l) { l.estado = estado; await guardar(todos); }
}

// Para el panel: si aún no hay clientes reales, muestra ejemplos (id "demo-*", no editables).
export async function leadsParaPanel(): Promise<{ leads: Lead[]; ejemplo: boolean }> {
  const reales = await listarLeads();
  return reales.length ? { leads: reales, ejemplo: false } : { leads: DEMO_LEADS, ejemplo: true };
}
