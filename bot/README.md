# Bot RAG de ventas - RecordShow (prototipo)

## Archivos
- `kb.py` carga `../src/data/src/data/artistas.jsonon` -> `data/src/data/artistas.jsonon`
- `retriever.py` filtros (evento, ciudad, presupuesto) + FAQ
- `bot.py` `responder(numero, mensaje)` -> `{respuesta, pasar_a_humano, resumen_lead, etapa, modo}`; modo consola
- `webhook.py` webhook de WhatsApp Cloud API (esqueleto, sin credenciales)
- `PROMPT_SISTEMA.md`, `DISENO.md`, `GUION_VENTAS.md`, `FAQ.md`

## Probar en local (sin WhatsApp ni API key)
```bash
cd bot
python3 kb.py        # genera data/src/data/artistas.jsonon
python3 bot.py       # consola; sin ANTHROPIC_API_KEY responde en modo SIMULADO
```
Comandos: `/reset`, `/salir`. Solo biblioteca estándar en este modo.

## Con Claude (cuando quieras gastar tokens)
```bash
pip install -r requirements.txt
export ANTHROPIC_API_KEY=...   # o `ant auth login`
export BOT_MODEL=claude-sonnet-5-5   # o claude-haiku-5-5
python3 bot.py
```

## Webhook (solo cuando el dueño tenga la cuenta de WhatsApp Business)
Variables de entorno (nunca en el código): `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WHATSAPP_APP_SECRET`, `OWNER_WHATSAPP`, `ANTHROPIC_API_KEY`.
`flask --app webhook run -p 8000` y exponer por HTTPS. Verificar la versión de la Graph API en la documentación de Meta.
