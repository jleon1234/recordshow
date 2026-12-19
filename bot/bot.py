"""Bot de ventas RecordShow. responder(numero, mensaje) -> dict.

Modelo: claude-sonnet-5-5 por defecto (BOT_MODEL=claude-haiku-5-5 para abaratar).
Sin ANTHROPIC_API_KEY (ni `ant auth login`) usa un modo simulado local.
"""
import json
import os
import re
from datetime import datetime, timezone
from pathlib import Path

from retriever import armar_contexto, detectar_evento, norm

MODELO = os.environ.get("BOT_MODEL", "claude-sonnet-5-5")
DIR_CONV = Path(__file__).resolve().parent / "data" / "conversaciones"
PROMPT_MD = Path(__file__).resolve().parent / "PROMPT_SISTEMA.md"
MAX_TURNOS = 12  # mensajes recientes que se reenvían al modelo
CIUDADES = ["loja", "quito", "cuenca", "guayaquil", "machala", "zamora", "ambato", "riobamba", "manta", "ibarra", "azogues", "catamayo", "macara", "cariamanga", "saraguro"]
GATILLOS_HUMANO = ["reservar", "reservemos", "anticipo", "deposito", "transferencia", "contrato", "descuento",
                   "rebaja", "negociar", "hablar con", "persona real", "humano", "dueno", "queja", "reclamo", "factura"]


# ---------- memoria por número (solo lo necesario; el número se usa como hash en disco) ----------
def _ruta(numero):
    import hashlib
    DIR_CONV.mkdir(parents=True, exist_ok=True)
    return DIR_CONV / (hashlib.sha256(numero.encode()).hexdigest()[:16] + ".json")


def cargar_estado(numero):
    r = _ruta(numero)
    if r.exists():
        return json.loads(r.read_text(encoding="utf-8"))
    return {"numero": numero, "historial": [], "lead": {}, "etapa": "saludo", "humano": False}


def guardar_estado(e):
    _ruta(e["numero"]).write_text(json.dumps(e, ensure_ascii=False, indent=1), encoding="utf-8")


def reiniciar(numero):
    _ruta(numero).unlink(missing_ok=True)


# ---------- extracción simple de datos del lead (respaldo/modo simulado) ----------
def extraer_datos(texto, lead):
    t = norm(texto)
    ev = detectar_evento(texto)
    if ev:
        lead["evento"] = ev
    for c in CIUDADES:
        if re.search(rf"\b{c}\b", t):
            lead["ciudad"] = c.capitalize()
    m = re.search(r"(\d{2,4})\s*(invitados|personas|pax|asistentes)", t)
    if m:
        lead["invitados"] = int(m.group(1))
    m = re.search(r"(?:\$|usd\s*)\s*(\d[\d.,]*)|(\d[\d.,]*)\s*(?:dolares|usd|\$)", t)
    if m:
        lead["presupuesto"] = float((m.group(1) or m.group(2)).replace(",", "").rstrip("."))
    m = re.search(r"(\d{1,2}\s+de\s+[a-z]+(?:\s+(?:de\s+)?\d{4})?|\d{1,2}/\d{1,2}(?:/\d{2,4})?)", t)
    if m:
        lead["fecha"] = m.group(1)
    return lead


def _prompt_sistema():
    txt = PROMPT_MD.read_text(encoding="utf-8")
    m = re.search(r"<!-- INICIO_PROMPT -->(.*?)<!-- FIN_PROMPT -->", txt, re.S)
    return m.group(1).strip() if m else txt


def _hay_credenciales():
    return bool(os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("ANTHROPIC_AUTH_TOKEN")) or os.environ.get("BOT_FORZAR_API") == "1"


# ---------- modo simulado ----------
def _simulado(mensaje, lead, elegidos):
    faltan = [k for k in ("fecha", "ciudad", "evento", "invitados") if not lead.get(k)]
    if elegidos:
        nombres = ", ".join(a["nombre"] for a in elegidos)
        if any(w in norm(mensaje) for w in ("cuanto", "precio", "cuesta", "costo", "tarifa")):
            txt = ("Depende de la fecha, el lugar y la duración, así que no quiero darte un número que no sea real. "
                   f"Lo confirmo con el artista y te cotizo. Para {nombres}, ¿para qué fecha sería?")
            return txt
        else:
            txt = f"Por lo que me cuentas, te puedo proponer: {nombres}. La disponibilidad y el precio los confirmo con cada artista."
    else:
        txt = "Con gusto te ayudo. Cuéntame qué tipo de evento es."
    if faltan and elegidos:
        txt += f" ¿Me dices {faltan[0]}?"
    return txt


def _llamar_claude(sistema, contexto, historial, lead):
    import anthropic  # import perezoso: el prototipo corre sin el SDK instalado
    client = anthropic.Anthropic()  # lee ANTHROPIC_API_KEY o perfil de `ant auth login`
    sistema_bloques = [
        {"type": "text", "text": sistema, "cache_control": {"type": "ephemeral"}},  # parte estable, cacheable
    ]
    mensajes = list(historial)
    # El contexto recuperado va junto al último mensaje del usuario (no en el system) para no romper el caché.
    ult = mensajes[-1]
    mensajes[-1] = {"role": "user", "content": (
        f"<contexto_recuperado>\n{contexto}\n</contexto_recuperado>\n"
        f"<datos_del_lead>{json.dumps(lead, ensure_ascii=False)}</datos_del_lead>\n"
        f"<mensaje_del_cliente>\n{ult['content']}\n</mensaje_del_cliente>")}
    resp = client.messages.create(
        model=MODELO, max_tokens=1024, system=sistema_bloques, messages=mensajes,
        output_config={"effort": "low"},  # chat corto: esfuerzo bajo
    )
    if resp.stop_reason == "refusal":
        return None
    return "".join(b.text for b in resp.content if b.type == "text")


def _separar_meta(salida):
    m = re.search(r"<meta>(.*?)</meta>", salida, re.S)
    meta = {}
    if m:
        try:
            meta = json.loads(m.group(1))
        except json.JSONDecodeError:
            meta = {}
    return re.sub(r"<meta>.*?</meta>", "", salida, flags=re.S).strip(), meta


def resumen_lead(lead, motivo=""):
    campos = ["evento", "fecha", "ciudad", "invitados", "presupuesto", "horario", "artistas_interes"]
    lineas = [f"- {c}: {lead.get(c, 'sin dato')}" for c in campos]
    return "RESUMEN DE LEAD\n" + "\n".join(lineas) + (f"\n- motivo del traspaso: {motivo}" if motivo else "")


def responder(numero, mensaje, usar_api=None):
    """Devuelve {'respuesta', 'pasar_a_humano', 'resumen_lead', 'etapa', 'modo'}."""
    e = cargar_estado(numero)
    lead = extraer_datos(mensaje, e["lead"])
    e["historial"].append({"role": "user", "content": mensaje})
    contexto, elegidos = armar_contexto(mensaje, lead)
    pedir_humano = any(g in norm(mensaje) for g in GATILLOS_HUMANO)
    usar_api = _hay_credenciales() if usar_api is None else usar_api
    modo, meta, texto = "simulado", {}, None
    if e.get("humano"):  # ya está con un humano: el bot no interviene
        e["historial"].pop()
        guardar_estado(e)
        return {"respuesta": "", "pasar_a_humano": True, "resumen_lead": resumen_lead(lead, "conversación ya en manos humanas"),
                "etapa": e["etapa"], "modo": "silencio"}
    if usar_api:
        try:
            salida = _llamar_claude(_prompt_sistema(), contexto, e["historial"][-MAX_TURNOS:], lead)
            if salida:
                texto, meta = _separar_meta(salida)
                modo = MODELO
        except Exception as ex:  # fallo de API: traspaso seguro, nunca inventar
            meta = {"pasar_a_humano": True, "motivo": f"error técnico: {type(ex).__name__}"}
            texto = "Dame un momento, te confirmo en seguida con el equipo."
            modo = "error"
    if texto is None:
        texto = _simulado(mensaje, lead, elegidos)
    lead.update({k: v for k, v in (meta.get("lead") or {}).items() if v})
    if elegidos:
        lead["artistas_interes"] = [a["nombre"] for a in elegidos]
    humano = bool(meta.get("pasar_a_humano")) or pedir_humano
    if humano and pedir_humano and modo == "simulado":
        texto = "Perfecto, le paso tu caso a nuestro asesor para confirmar disponibilidad y los detalles. Te escribe en breve."
    e["etapa"] = meta.get("etapa", "traspaso" if humano else e["etapa"] if e["etapa"] != "saludo" else "calificacion")
    e["humano"] = humano
    e["lead"] = lead
    e["historial"].append({"role": "assistant", "content": texto})
    e["historial"] = e["historial"][-40:]
    e["actualizado"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
    guardar_estado(e)
    return {"respuesta": texto, "pasar_a_humano": humano, "resumen_lead": resumen_lead(lead, meta.get("motivo", "cliente pide cerrar/negociar" if pedir_humano else "")) if humano else resumen_lead(lead),
            "etapa": e["etapa"], "modo": modo}


def consola():
    print("RecordShow bot (consola). /reset reinicia, /salir termina.")
    print("Modo:", "API " + MODELO if _hay_credenciales() else "SIMULADO (sin ANTHROPIC_API_KEY)")
    numero = "593000000000"
    while True:
        try:
            m = input("\nTú: ").strip()
        except (EOFError, KeyboardInterrupt):
            break
        if m == "/salir":
            break
        if m == "/reset":
            reiniciar(numero); print("(reiniciado)"); continue
        if not m:
            continue
        r = responder(numero, m)
        print(f"\nBot [{r['modo']}|{r['etapa']}]: {r['respuesta']}")
        if r["pasar_a_humano"]:
            print("\n>>> PASAR A HUMANO\n" + r["resumen_lead"])


if __name__ == "__main__":
    consola()
