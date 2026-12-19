import Link from "next/link";
import { redirect } from "next/navigation";
import { usuarioActual } from "@/lib/session";
import { demoActivo } from "@/lib/demo";
import { salir } from "../login/actions";

export const metadata = { title: "Panel | RecordShow", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await usuarioActual())) redirect("/login");
  return (
    <div className="admin">
      <header className="admin-top">
        <span className="logo">Record<span>Show</span></span>
        <nav className="admin-tabs">
          <Link href="/admin" className="ico" data-i="📣">Publicidad</Link>
          <Link href="/admin/leads" className="ico" data-i="👥">Clientes</Link>
          <Link href="/" target="_blank" className="ico" data-i="🌐">Ver web</Link>
        </nav>
        <form action={salir}><button className="btn btn-ghost">Salir</button></form>
      </header>
      <main className="admin-main">
        {demoActivo() && <p className="aviso">Modo demo: clientes y anuncios de Facebook son datos de ejemplo.</p>}
        {children}
      </main>
    </div>
  );
}
