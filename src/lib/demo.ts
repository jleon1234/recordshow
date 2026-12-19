import "server-only";
import type { Lead } from "./leads";
import type { Campana, Resumen } from "./meta";

// Modo demo: SOLO con DEMO_MODE=1. Nunca lo actives con clientes reales.
export const demoActivo = () => process.env.DEMO_MODE === "1";
export const DEMO_USER = "demo";
export const DEMO_PASS = "demo1234";

const m = (gasto: number, impresiones: number, alcance: number, clics: number, mensajes: number): Resumen => ({
  gasto, impresiones, alcance, clics, ctr: +(clics / impresiones * 100).toFixed(2), cpc: +(gasto / clics).toFixed(2), mensajes,
});

export const DEMO_CAMPANAS: Campana[] = [
  { id: "1001", nombre: "Bodas Loja – Mariachi y Baladas", estado: "ACTIVE", objetivo: "OUTCOME_ENGAGEMENT", metricas: m(184.5, 48200, 21300, 1260, 74) },
  { id: "1002", nombre: "Fiestas Privadas – Sandunga", estado: "ACTIVE", objetivo: "OUTCOME_ENGAGEMENT", metricas: m(126.9, 35400, 16800, 910, 52) },
  { id: "1003", nombre: "Discotecas – Género Latino", estado: "PAUSED", objetivo: "OUTCOME_TRAFFIC", metricas: m(74.2, 22100, 11900, 540, 19) },
  { id: "1004", nombre: "Quinceañeras Febrero", estado: "ACTIVE", objetivo: "OUTCOME_LEADS", metricas: m(98.0, 27600, 13200, 705, 41) },
  { id: "1005", nombre: "Corporativos – Fin de año", estado: "ACTIVE", objetivo: "OUTCOME_LEADS", metricas: m(150.0, 19800, 9400, 380, 23) },
];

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
