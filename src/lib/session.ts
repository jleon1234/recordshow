import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { demoActivo, DEMO_USER, DEMO_PASS } from "./demo";

export const COOKIE = "rs_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 días

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error("Falta SESSION_SECRET (mínimo 16 caracteres)");
  return s;
}
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");

export function crearToken(user: string) {
  const payload = Buffer.from(JSON.stringify({ u: user, exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verificarToken(token?: string): string | null {
  if (!token) return null;
  const [payload, firma] = token.split(".");
  if (!payload || !firma) return null;
  const esperada = sign(payload);
  const a = Buffer.from(firma), b = Buffer.from(esperada);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const { u, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return exp > Date.now() ? u : null;
  } catch { return null; }
}

export async function usuarioActual() {
  return verificarToken((await cookies()).get(COOKIE)?.value);
}

export async function abrirSesion(user: string) {
  (await cookies()).set(COOKIE, crearToken(user), {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: MAX_AGE,
  });
}
export async function cerrarSesion() { (await cookies()).delete(COOKIE); }

export function credencialesValidas(user: string, pass: string) {
  const u = process.env.ADMIN_USER, p = process.env.ADMIN_PASSWORD;
  const eq = (x: string, y: string) => {
    const a = Buffer.from(x), b = Buffer.from(y);
    return a.length === b.length && timingSafeEqual(a, b);
  };
  if (demoActivo() && eq(user, DEMO_USER) && eq(pass, DEMO_PASS)) return true;
  return !!u && !!p && eq(user, u) && eq(pass, p);
}
