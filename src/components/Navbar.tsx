export default function Navbar() {
  return (
    <header className="nav">
      <a href="#inicio" className="logo">
        RECORD<span>SHOW</span>
      </a>
      <nav className="nav-links">
        <a href="#artistas">Artistas</a>
        <a href="#como">Cómo contratar</a>
        <a href="#cotizar">Cotizar</a>
      </nav>
      <a href="/login" className="nav-login">Ingresar</a>
      <a href="#cotizar" className="btn btn-primary nav-cta">Cotiza</a>
    </header>
  );
}
