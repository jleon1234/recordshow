import { redirect } from "next/navigation";
import { usuarioActual } from "@/lib/session";
import { demoActivo, DEMO_USER, DEMO_PASS } from "@/lib/demo";
import LoginForm from "./LoginForm";

export const metadata = { title: "Panel | RecordShow", robots: { index: false } };

export default async function Login() {
  if (await usuarioActual()) redirect("/admin");
  return <main className="login-wrap"><LoginForm />
    {demoActivo() && <p className="aviso demo-hint">Modo demo · usuario <code>{DEMO_USER}</code> · clave <code>{DEMO_PASS}</code></p>}
  </main>;
}
