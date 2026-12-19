import "server-only";
import type { Lead } from "./leads";
import type { Anuncio, Campana, Resumen } from "./meta";

// Modo demo: SOLO con DEMO_MODE=1. Nunca lo actives con clientes reales.
export const demoActivo = () => process.env.DEMO_MODE === "1";
export const DEMO_USER = "demo";
export const DEMO_PASS = "demo1234";

const m = (gasto: number, impresiones: number, alcance: number, clics: number, mensajes: number): Resumen => ({
  gasto, impresiones, alcance, clics, ctr: +(clics / impresiones * 100).toFixed(2), cpc: +(gasto / clics).toFixed(2), mensajes,
});

const YT = { latino: "https://www.youtube.com/embed/LJ_lyTfNJLc", trampa: "https://www.youtube.com/embed/NcAG78TDuCY" };
const ad = (id: string, nombre: string, imagen: string, titulo: string, texto: string, cta: string, met: Resumen, video?: string): Anuncio =>
  ({ id, nombre, estado: "ACTIVE", tipo: video ? "video" : "imagen", imagen: `/artistas/${imagen}`, video, titulo, texto, cta, metricas: met });

const DEMO_BASE: Campana[] = [
  { id: "1001", nombre: "Bodas Loja – Mariachi y Baladas", estado: "ACTIVE", objetivo: "OUTCOME_ENGAGEMENT", metricas: m(184.5, 48200, 21300, 1260, 74) },
  { id: "1002", nombre: "Fiestas Privadas – Sandunga", estado: "ACTIVE", objetivo: "OUTCOME_ENGAGEMENT", metricas: m(126.9, 35400, 16800, 910, 52) },
  { id: "1003", nombre: "Discotecas – Género Latino", estado: "PAUSED", objetivo: "OUTCOME_TRAFFIC", metricas: m(74.2, 22100, 11900, 540, 19) },
  { id: "1004", nombre: "Quinceañeras Febrero", estado: "ACTIVE", objetivo: "OUTCOME_LEADS", metricas: m(98.0, 27600, 13200, 705, 41) },
  { id: "1005", nombre: "Corporativos – Fin de año", estado: "ACTIVE", objetivo: "OUTCOME_LEADS", metricas: m(150.0, 19800, 9400, 380, 23) },
];

const ANUNCIOS: Record<string, Anuncio[]> = {
  "1001": [
    ad("2001", "Video – Género Latino en vivo", "genero_latino.jpeg", "El show de tu boda 💍", "Música en vivo para el día más importante. Reserva tu fecha en Loja.", "Enviar mensaje", m(110.2, 29800, 13100, 790, 46), YT.latino),
    ad("2002", "Foto – Singlar baladas", "singlar.jpeg", "Baladas para tu primer baile", "Cotiza gratis por WhatsApp y asegura tu fecha.", "Enviar mensaje", m(74.3, 18400, 8200, 470, 28)),
  ],
  "1002": [
    ad("2003", "Foto – Orquesta Zandunga", "sandunga.jpg", "Que no pare la fiesta 🎉", "Orquesta completa para fiestas privadas en Loja y la región.", "Enviar mensaje", m(70.4, 19900, 9400, 520, 30)),
    ad("2004", "Video – La Trampa", "la_trampa.jpg", "La Trampa en tu evento", "Mira cómo se vive el show. Cotiza hoy.", "Enviar mensaje", m(56.5, 15500, 7400, 390, 22), YT.trampa),
  ],
  "1003": [
    ad("2005", "Foto – La Trampa noche", "la_trampa.jpg", "Noches que se recuerdan 🔥", "Show en vivo para tu discoteca. Pregunta por fechas.", "Más información", m(40.1, 12200, 6600, 300, 10)),
    ad("2006", "Video – Género Latino", "genero_latino.jpeg", "Llena tu pista de baile", "Género Latino, el ritmo que mueve Loja.", "Más información", m(34.1, 9900, 5300, 240, 9), YT.latino),
  ],
  "1004": [
    ad("2007", "Foto – Zandunga quince", "sandunga.jpg", "Los quince que soñó ella ✨", "Música y show en vivo para su gran noche.", "Enviar mensaje", m(52.0, 14800, 7000, 380, 22)),
    ad("2008", "Foto – Singlar", "singlar.jpeg", "Un vals inolvidable", "Cotiza tu fiesta de quince por WhatsApp.", "Enviar mensaje", m(46.0, 12800, 6200, 325, 19)),
  ],
  "1005": [
    ad("2009", "Foto – Vallenato corporativo", "internacionales_vallenato.jpeg", "Cierra el año con música en vivo", "Vallenato y más para tu evento empresarial.", "Solicitar cotización", m(82.0, 10800, 5100, 200, 12)),
    ad("2010", "Video – Género Latino", "genero_latino.jpeg", "Eventos corporativos con ritmo", "Artistas para cenas y fiestas de empresa.", "Solicitar cotización", m(68.0, 9000, 4300, 180, 11), YT.latino),
  ],
};
export const DEMO_CAMPANAS: Campana[] = DEMO_BASE.map((c) => ({ ...c, anuncios: ANUNCIOS[c.id] }));

const dias = (n: number) => new Date(Date.now() - n * 864e5).toISOString();
const L = (i: number, d: number, estado: Lead["estado"], nombre: string, evento: string, ciudad: string, artista: string, tel: string, detalles = ""): Lead => ({
  id: `demo-${i}`, creado: dias(d), estado, nombre, telefono: tel, evento, fecha: new Date(Date.now() + (10 + i * 6) * 864e5).toISOString().slice(0, 10),
  ciudad, artista, detalles, origen: "demo",
});
export const DEMO_LEADS: Lead[] = [
  L(1, 0, "nuevo", "María Fernanda Ortiz", "Boda", "Loja", "", "593991110001", "150 invitados, ceremonia y recepción"),
  L(2, 1, "nuevo", "Carlos Jaramillo", "Fiesta de quince", "Catamayo", "Sandunga", "593991110002", "Necesita 3 horas de show"),
  L(3, 2, "contactado", "Empresa Andina S.A.", "Corporativo", "Loja", "", "593991110003", "Cena de fin de año, 200 personas"),
  L(4, 3, "cotizado", "Luis Armijos", "Fiesta privada", "Zamora", "Género Latino", "593991110004"),
  L(5, 5, "cerrado", "Daniela Chamba", "Boda", "Loja", "Singlar", "593991110005", "Contrato firmado, anticipo 50%"),
  L(6, 8, "perdido", "Pedro Vélez", "Discoteca", "Cuenca", "La Trampa", "593991110006", "Presupuesto menor al mínimo"),
];
