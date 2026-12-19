import { redirect } from "next/navigation";
import { usuarioActual } from "@/lib/session";
import LoginForm from "./LoginForm";

export const metadata = { title: "Panel | RecordShow", robots: { index: false } };

export default async function Login() {
  if (await usuarioActual()) redirect("/admin");
  return <main className="login-wrap"><LoginForm /></main>;
}
