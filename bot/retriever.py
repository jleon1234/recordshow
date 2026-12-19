"""Recuperación: filtros estructurados + puntaje por palabras clave (sin dependencias).

Para 7-50 artistas no hace falta base vectorial. Si el catálogo crece o las bios se
enriquecen, se puede añadir embeddings (ver DISENO.md) detrás de `puntaje_texto`.
"""
import re
import unicodedata
from pathlib import Path

from kb import cargar_artistas, es_pendiente, ficha_texto

FAQ_PATH = Path(__file__).resolve().parent / "FAQ.md"


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", str(s).lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


SINONIMOS_EVENTO = {
    "Bodas": ["boda", "matrimonio", "casamiento"],
    "Quinceañeros": ["quince", "quinceanera", "15 anos", "xv"],
    "Fiestas privadas": ["fiesta", "cumpleanos", "aniversario", "reunion", "graduacion"],
    "Corporativos": ["empresa", "corporativo", "institucion", "evento empresarial", "aniversario de la empresa", "navidenio"],
    "Discotecas": ["disco", "discoteca", "bar", "club", "local nocturno"],
    "Ferias": ["feria", "festival", "fiestas de la ciudad", "municipio", "gad"],
}


def detectar_evento(texto: str):
    t = norm(texto)
    for evento, claves in SINONIMOS_EVENTO.items():
        if any(c in t for c in claves + [norm(evento)]):
            return evento
    return None


def _tokens(s):
    return set(re.findall(r"[a-z0-9]{3,}", norm(s)))


def filtrar_artistas(artistas, evento=None, ciudad=None, presupuesto=None, genero=None):
    """Devuelve [(puntaje, artista, notas)] ordenado. Los datos pendientes NO descartan
    (no sabemos si no sirve); restan puntaje y se anotan para el humano."""
    res = []
    for a in artistas:
        p, notas = 0.0, []
        if evento:
            if any(norm(e) == norm(evento) for e in a["eventos"]):
                p += 3
            elif es_pendiente(a["eventos"]):
                notas.append("tipos de evento por confirmar")
            else:
                continue  # declara eventos y no incluye este
        if ciudad:
            if any(norm(ciudad) in norm(c) or "ecuador" in norm(c) for c in a["ciudades"]):
                p += 2
            elif es_pendiente(a["ciudades"]):
                notas.append("ciudades por confirmar")
            else:
                notas.append(f"no declara {ciudad}: consultar traslado (viáticos por confirmar)")
                p -= 0.5
        if presupuesto is not None:
            if "precioDesde" in a["pendientes"]:
                notas.append("precio por confirmar: no se puede comparar con el presupuesto")
            elif a["precioDesde"] <= presupuesto:
                p += 2
            else:
                continue
        if genero and norm(genero) in norm(a["genero"] + " " + a["bio"]):
            p += 2
        p += 0.2 * (len(a["pendientes"]) == 0) + 0.5 * bool(a.get("video"))  # fichas completas primero
        res.append((p, a, notas))
    res.sort(key=lambda x: (-x[0], x[1]["nombre"]))
    return res


def cargar_faq(path: Path = FAQ_PATH):
    """Trocea FAQ.md por encabezados '## ' (cada pregunta = un chunk)."""
    if not path.exists():
        return []
    chunks, actual = [], None
    for linea in path.read_text(encoding="utf-8").splitlines():
        if linea.startswith("## "):
            actual = {"titulo": linea[3:].strip(), "texto": ""}
            chunks.append(actual)
        elif actual is not None:
            actual["texto"] += linea + "\n"
    return chunks


def puntaje_texto(consulta, chunk):
    q, c = _tokens(consulta), _tokens(chunk["titulo"] + " " + chunk["texto"])
    t = _tokens(chunk["titulo"])
    return len(q & c) + 2 * len(q & t)


def buscar_faq(consulta, k=2, minimo=2):
    ranking = sorted(((puntaje_texto(consulta, c), c) for c in cargar_faq()), key=lambda x: -x[0])
    return [c for s, c in ranking[:k] if s >= minimo]


def mencionados(artistas, texto):
    t = norm(texto)
    return [a for a in artistas if norm(a["nombre"]) in t or norm(a["id"].replace("-", " ")) in t]


def armar_contexto(mensaje, lead, k_artistas=3):
    """Texto de contexto recuperado para el prompt: fichas + FAQ relevantes."""
    artistas = cargar_artistas()
    evento = lead.get("evento") or detectar_evento(mensaje)
    ranking = filtrar_artistas(artistas, evento, lead.get("ciudad"), lead.get("presupuesto"))
    elegidos = mencionados(artistas, mensaje) or [a for _, a, _ in ranking[:k_artistas]]
    notas = {a["id"]: n for _, a, n in ranking}
    partes = ["## ARTISTAS RECUPERADOS"]
    for a in elegidos:
        ficha = ficha_texto(a)
        if notas.get(a["id"]):
            ficha += "\n- Notas: " + "; ".join(notas[a["id"]])
        partes.append(ficha)
    if not elegidos:
        partes.append("(Ningún artista cumple los filtros con los datos actuales: derivar a humano.)")
    faq = buscar_faq(mensaje)
    if faq:
        partes.append("## POLÍTICAS / FAQ RELEVANTES")
        partes += [f"### {c['titulo']}\n{c['texto'].strip()}" for c in faq]
    return "\n\n".join(partes), elegidos
