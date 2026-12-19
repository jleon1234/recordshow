"""Carga el catálogo desde src/data/artistas.json (la misma fuente que usa la web Next.js)
-> lista de dicts limpia + copia en bot/data/artistas.json."""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
FUENTE = RAIZ / "src" / "data" / "artistas.json"
FUENTE_CONFIG = RAIZ / "src" / "data" / "config.json"
SALIDA = Path(__file__).resolve().parent / "data" / "artistas.json"
PENDIENTE = {"", "por confirmar", "informacion proximamente.", "información próximamente."}


def es_pendiente(valor) -> bool:
    if isinstance(valor, (int, float)):
        return valor == 0
    if isinstance(valor, list):
        return len(valor) == 0
    return str(valor or "").strip().lower() in PENDIENTE


def cargar_artistas(fuente: Path = FUENTE):
    artistas = json.loads(fuente.read_text(encoding="utf-8"))
    for a in artistas:
        a.pop("color", None)
        a["pendientes"] = [k for k in ("genero", "bio", "precioDesde", "formato", "duracion", "foto", "video")
                           if es_pendiente(a.get(k))]
    return artistas


def cargar_config(fuente: Path = FUENTE_CONFIG) -> dict:
    return json.loads(fuente.read_text(encoding="utf-8"))


def exportar_json():
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    arts = cargar_artistas()
    SALIDA.write_text(json.dumps(arts, ensure_ascii=False, indent=2), encoding="utf-8")
    return arts


def ficha_texto(a: dict) -> str:
    """Chunk de texto por artista; los datos pendientes se marcan explícitamente."""
    def v(k, fmt=str):
        return "[POR CONFIRMAR]" if k in a["pendientes"] else fmt(a[k])
    precio = "[POR CONFIRMAR - cotizar con el artista]" if "precioDesde" in a["pendientes"] else f"desde ${a['precioDesde']} USD"
    return (f"ARTISTA: {a['nombre']} (id: {a['id']})\n"
            f"- Género: {v('genero')}\n- Descripción: {v('bio')}\n- Precio: {precio}\n"
            f"- Eventos: {', '.join(a['eventos']) or '[POR CONFIRMAR]'}\n"
            f"- Ciudades/zonas declaradas: {', '.join(a['ciudades']) or '[POR CONFIRMAR]'}\n"
            f"- Formato: {v('formato')}\n- Duración del show: {v('duracion')}\n"
            f"- Video/foto: {'sí' if a.get('video') or a.get('foto') else '[POR CONFIRMAR]'}\n"
            f"- Disponibilidad en fecha: NO CONOCIDA (la confirma un humano)")


if __name__ == "__main__":
    arts = exportar_json()
    print(f"{len(arts)} artistas -> {SALIDA}")
