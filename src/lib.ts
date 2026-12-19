import artistasJson from "@/data/artistas.json";
import config from "@/data/config.json";

export type Artista = {
  id: string;
  nombre: string;
  genero: string;
  bio: string;
  precioDesde: number; // 0 = "Cotiza por WhatsApp"
  eventos: string[];
  ciudades: string[];
  formato: string;
  duracion: string;
  foto: string;
  video: string;
  color: [string, string];
};

export const CONFIG = config;
export const ARTISTAS = artistasJson as Artista[];

export const fmt = (n: number) => CONFIG.moneda + n.toLocaleString("es-EC");
export const precio = (a: Artista) =>
  a.precioDesde ? `Desde ${fmt(a.precioDesde)}` : "Cotiza por WhatsApp";
export const waLink = (msg: string) =>
  `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
export const iniciales = (n: string) =>
  n.split(" ").map((p) => p[0]).slice(0, 2).join("");
export const fondo = (a: Artista): React.CSSProperties =>
  a.foto
    ? { backgroundImage: `linear-gradient(#0000,#000a), url('${a.foto}')` }
    : { background: `linear-gradient(135deg, ${a.color[0]}, ${a.color[1]})` };
