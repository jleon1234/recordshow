"use client";
import { useActionState } from "react";
import { entrar } from "./actions";

export default function LoginForm() {
  const [error, accion, pendiente] = useActionState(entrar, null);
  return (
    <form action={accion} className="form login-card">
      <h1 className="logo">Record<span>Show</span> · Panel</h1>
      <input name="usuario" placeholder="Usuario" autoComplete="username" required />
      <input name="clave" type="password" placeholder="Clave" autoComplete="current-password" required />
      {error && <p className="err">{error}</p>}
      <button className="btn btn-primary" disabled={pendiente}>{pendiente ? "Entrando..." : "Entrar"}</button>
    </form>
  );
}
