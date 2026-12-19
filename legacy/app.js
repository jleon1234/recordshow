const fmt = (n) => CONFIG.moneda + n.toLocaleString("es-EC");
const precio = (a) => a.precioDesde ? `Desde ${fmt(a.precioDesde)}` : "Cotiza por WhatsApp";
const waLink = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
const iniciales = (n) => n.split(" ").map((p) => p[0]).slice(0, 2).join("");
const fondo = (a) => a.foto
  ? `background-image:linear-gradient(#0000,#000a),url('${a.foto}')`
  : `background:linear-gradient(135deg,${a.color[0]},${a.color[1]})`;

let genero = "Todos";
let evento = "";

// Filtros
const generos = ["Todos", ...new Set(ARTISTAS.map((a) => a.genero))];
const eventos = [...new Set(ARTISTAS.flatMap((a) => a.eventos))].sort();
const chips = document.getElementById("filtro-genero");
chips.innerHTML = generos.map((g) => `<button class="chip ${g === genero ? "active" : ""}" data-g="${g}">${g}</button>`).join("");
chips.addEventListener("click", (e) => {
  if (!e.target.dataset.g) return;
  genero = e.target.dataset.g;
  chips.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c.dataset.g === genero));
  render();
});
const selEvento = document.getElementById("filtro-evento");
selEvento.innerHTML += eventos.map((e) => `<option>${e}</option>`).join("");
selEvento.addEventListener("change", () => { evento = selEvento.value; render(); });

// Catálogo
const grid = document.getElementById("grid-artistas");
function render() {
  const lista = ARTISTAS.filter((a) =>
    (genero === "Todos" || a.genero === genero) && (!evento || a.eventos.includes(evento)));
  grid.innerHTML = lista.length ? lista.map((a) => `
    <article class="card" data-id="${a.id}">
      <div class="card-img" style="${fondo(a)}">${a.foto ? "" : iniciales(a.nombre)}<span class="badge">${a.genero}</span></div>
      <div class="card-body">
        <h3>${a.nombre}</h3>
        <div class="price">${precio(a)}</div>
        <p>${a.eventos.join(" · ")}</p>
      </div>
    </article>`).join("") : `<p class="empty">No hay artistas con ese filtro.</p>`;
}
grid.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (card) abrirPerfil(card.dataset.id);
});
render();

// Perfil (modal)
const modal = document.getElementById("modal");
function abrirPerfil(id) {
  const a = ARTISTAS.find((x) => x.id === id);
  const msg = `Hola ${CONFIG.agencia} 👋 Quiero cotizar a *${a.nombre}* (${a.genero}) para mi evento.\n\nFecha: \nCiudad: \nTipo de evento: `;
  const media = a.video
    ? `<iframe src="${a.video}" title="Video de ${a.nombre}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
    : a.foto ? "" : iniciales(a.nombre);
  document.getElementById("modal-body").innerHTML = `
    <div class="profile-hero" style="${a.video ? "" : fondo(a)}">${media}</div>
    <div class="profile">
      <h2>${a.nombre}</h2>
      <div class="price">${a.genero} · ${precio(a)}</div>
      <p>${a.bio}</p>
      <div class="facts">
        <div class="fact"><b>Formato</b>${a.formato}</div>
        <div class="fact"><b>Duración</b>${a.duracion}</div>
        <div class="fact"><b>Eventos</b>${a.eventos.join(", ")}</div>
        <div class="fact"><b>Ciudades</b>${a.ciudades.join(", ")}</div>
      </div>
      <a class="btn btn-wa" target="_blank" rel="noopener" href="${waLink(msg)}">Contratar por WhatsApp</a>
    </div>`;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
}
function cerrar() { modal.hidden = true; document.body.style.overflow = ""; document.getElementById("modal-body").innerHTML = ""; }
modal.addEventListener("click", (e) => { if (e.target === modal || e.target.closest(".modal-close")) cerrar(); });
document.addEventListener("keydown", (e) => e.key === "Escape" && cerrar());

// Formulario de cotización → WhatsApp
const selArtista = document.getElementById("form-artista");
selArtista.innerHTML += ARTISTAS.map((a) => `<option>${a.nombre}</option>`).join("");
document.getElementById("form-cotizar").addEventListener("submit", (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  const msg = `Hola ${CONFIG.agencia} 👋 Quiero cotizar un evento:\n\n` +
    `Nombre: ${d.nombre}\nEvento: ${d.evento}\nFecha: ${d.fecha}\nCiudad: ${d.ciudad}\n` +
    `Artista: ${d.artista || "Necesito recomendación"}\nDetalles: ${d.detalles || "-"}`;
  window.open(waLink(msg), "_blank");
});

document.getElementById("wa-float").href = waLink(`Hola ${CONFIG.agencia} 👋 Quiero información para mi evento.`);
document.getElementById("year").textContent = new Date().getFullYear();
