// ============================================================
// DATOS DE ARTISTAS — edita este archivo para cambiar el catálogo.
// Este mismo archivo servirá después como base del bot de WhatsApp.
// ============================================================

const CONFIG = {
  agencia: "RecordShow",
  whatsapp: "593900000000", // ← CAMBIAR: número con código de país, sin + ni espacios
  moneda: "$",
};

const ARTISTAS = [
  {
    id: "genero-latino",
    nombre: "Grupo Género Latino",
    genero: "Tropical",
    bio: "Agrupación musical tropical ecuatoriana de cinco integrantes. Interpreta cumbia, salsa, tecnocumbia y ritmos populares en eventos y presentaciones en todo Ecuador.",
    precioDesde: 0, // 0 = "Cotiza por WhatsApp"
    eventos: ["Bodas", "Fiestas privadas", "Corporativos"],
    ciudades: ["Loja y todo Ecuador"],
    formato: "Grupo de 5 integrantes",
    duracion: "Por confirmar",
    foto: "artistas/genero_latino.jpeg",
    video: "https://www.youtube.com/embed/LJ_lyTfNJLc?si=FiqU7R7awSByTpHe",
    color: ["#7b2ff7", "#f107a3"],
  },
  {
    id: "la-trampa",
    nombre: "Grupo La Trampa",
    genero: "Por confirmar",
    bio: "De Quito",
    precioDesde: 0, // 0 = "Cotiza por WhatsApp"
    eventos: ["Bodas", "Fiestas privadas", "Corporativos"],
    ciudades: ["Loja"],
    formato: "Por confirmar",
    duracion: "Por confirmar",
    foto: "artistas/la_trampa.jpg",
    video: "https://www.youtube.com/embed/NcAG78TDuCY?si=kQjeJb5_xHYmJa7U",
    color: ["#fc466b", "#3f5efb"],
  },
  {
    id: "internacionales-vallenato",
    nombre: "Los Internacionales del Vallenato",
    genero: "Vallenato",
    bio: "Originales de Colombia",
    precioDesde: 0, // 0 = "Cotiza por WhatsApp"
    eventos: ["Bodas", "Fiestas privadas", "Corporativos"],
    ciudades: ["Loja"],
    formato: "Por confirmar",
    duracion: "Por confirmar",
    foto: "artistas/internacionales_vallenato.jpeg",
    video: "",
    color: ["#11998e", "#38ef7d"],
  },
  {
    id: "singlar",
    nombre: "Singlar",
    genero: "Por confirmar",
    bio: "De Quito",
    precioDesde: 0, // 0 = "Cotiza por WhatsApp"
    eventos: ["Bodas", "Fiestas privadas", "Corporativos"],
    ciudades: ["Loja"],
    formato: "Por confirmar",
    duracion: "Por confirmar",
    foto: "artistas/singlar.jpeg",
    video: "",
    color: ["#00c6ff", "#0072ff"],
  },
  {
    id: "zandunga",
    nombre: "Orquesta Zandunga",
    genero: "Orquesta",
    bio: "Información próximamente.",
    precioDesde: 0, // 0 = "Cotiza por WhatsApp"
    eventos: ["Bodas", "Fiestas privadas", "Corporativos"],
    ciudades: ["Loja"],
    formato: "Por confirmar",
    duracion: "Por confirmar",
    foto: "artistas/sandunga.jpg",
    video: "",
    color: ["#ee0979", "#ff6a00"],
  },
  {
    id: "jorge-armando",
    nombre: "Jorge Armando",
    genero: "Por confirmar",
    bio: "Vocalista del grupo La Trampa",
    precioDesde: 0, // 0 = "Cotiza por WhatsApp"
    eventos: ["Bodas", "Fiestas privadas", "Corporativos"],
    ciudades: ["Loja"],
    formato: "Por confirmar",
    duracion: "Por confirmar",
    foto: "",
    video: "",
    color: ["#f7971e", "#ffd200"],
  },
  {
    id: "leos",
    nombre: "Grupo Leos",
    genero: "Por confirmar",
    bio: "Información próximamente.",
    precioDesde: 0, // 0 = "Cotiza por WhatsApp"
    eventos: ["Bodas", "Fiestas privadas", "Corporativos"],
    ciudades: ["Loja"],
    formato: "Por confirmar",
    duracion: "Por confirmar",
    foto: "",
    video: "",
    color: ["#8b3dff", "#f5c542"],
  },
];
