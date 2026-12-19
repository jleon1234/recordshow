"use server";
import { revalidatePath } from "next/cache";
import { usuarioActual } from "@/lib/session";
import { cambiarEstado, ESTADOS, type Estado } from "@/lib/leads";
import { cambiarEstadoCampana } from "@/lib/meta";

async function exigir() { if (!(await usuarioActual())) throw new Error("No autorizado"); }

export async function actualizarLead(fd: FormData) {
  await exigir();
  const estado = String(fd.get("estado")) as Estado;
  if (!ESTADOS.includes(estado)) return;
  await cambiarEstado(String(fd.get("id")), estado);
  revalidatePath("/admin/leads");
}
export async function alternarCampana(fd: FormData) {
  await exigir();
  const nuevo = fd.get("estado") === "ACTIVE" ? "PAUSED" : "ACTIVE";
  await cambiarEstadoCampana(String(fd.get("id")), nuevo);
  revalidatePath("/admin");
}
