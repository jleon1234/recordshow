"""Webhook de WhatsApp Cloud API (esqueleto). Sin credenciales en el código.

Variables de entorno: WHATSAPP_VERIFY_TOKEN, WHATSAPP_TOKEN, WHATSAPP_PHONE_ID,
WHATSAPP_APP_SECRET (firma), OWNER_WHATSAPP (aviso al dueño), ANTHROPIC_API_KEY.
Ejecutar: flask --app webhook run -p 8000  (y exponer por HTTPS con un túnel/hosting).
"""
import hashlib
import hmac
import os

from flask import Flask, abort, request

import bot

app = Flask(__name__)
GRAPH = "https://graph.facebook.com/v21.0"  # VERIFICAR la versión vigente en la doc de Meta
_vistos = set()  # deduplicación simple de message.id (en producción: Redis/BD)


def enviar_texto(para, texto):
    import requests
    token, phone_id = os.environ["WHATSAPP_TOKEN"], os.environ["WHATSAPP_PHONE_ID"]
    r = requests.post(f"{GRAPH}/{phone_id}/messages", timeout=15,
                      headers={"Authorization": f"Bearer {token}"},
                      json={"messaging_product": "whatsapp", "to": para, "type": "text", "text": {"body": texto}})
    r.raise_for_status()


@app.get("/webhook")
def verificar():
    if request.args.get("hub.mode") == "subscribe" and \
            hmac.compare_digest(request.args.get("hub.verify_token", ""), os.environ.get("WHATSAPP_VERIFY_TOKEN", "x-no-config")):
        return request.args.get("hub.challenge", ""), 200
    abort(403)


def _firma_valida():
    secreto = os.environ.get("WHATSAPP_APP_SECRET")
    if not secreto:
        return False
    esperado = "sha256=" + hmac.new(secreto.encode(), request.get_data(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(esperado, request.headers.get("X-Hub-Signature-256", ""))


@app.post("/webhook")
def recibir():
    if not _firma_valida():
        abort(403)
    datos = request.get_json(silent=True) or {}
    for entrada in datos.get("entry", []):
        for cambio in entrada.get("changes", []):
            for msg in cambio.get("value", {}).get("messages", []):
                if msg["id"] in _vistos:
                    continue
                _vistos.add(msg["id"])
                numero = msg["from"]
                if msg.get("type") != "text":
                    enviar_texto(numero, "Por ahora leo mejor los mensajes de texto. ¿Me cuentas por escrito qué evento tienes?")
                    continue
                r = bot.responder(numero, msg["text"]["body"])
                if r["respuesta"]:
                    enviar_texto(numero, r["respuesta"])
                if r["pasar_a_humano"] and os.environ.get("OWNER_WHATSAPP"):
                    enviar_texto(os.environ["OWNER_WHATSAPP"], f"Lead +{numero}\n{r['resumen_lead']}")
    return "ok", 200  # responder 200 rápido; en producción procesar en cola


if __name__ == "__main__":
    app.run(port=int(os.environ.get("PORT", 8000)))
