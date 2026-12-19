"use server";
import { redirect } from "next/navigation";
import { abrirSesion, cerrarSesion, credencialesValidas } from "@/lib/session";

export async function entrar(_: string | null, fd: FormData) {
  await new Promise((r) => setTimeout(r, 600)); // frena fuerza bruta básica
  if (!credencialesValidas(String(fd.get("usuario") ?? ""), String(fd.get("clave") ?? ""))) return "Usuario o clave incorrectos";
  await abrirSesion(String(fd.get("usuario")));
  redirect("/admin");
}
export async function salir() { await cerrarSesion(); redirect("/login"); }
