# Diseño del bot RAG de ventas por WhatsApp - RecordShow

## 1. Arquitectura (simple)

```
Cliente WhatsApp -> Meta Cloud API -> webhook.py (verifica firma, deduplica)
                                         |
                                  bot.responder(numero, mensaje)
                    ┌────────────────────┼─────────────────────┐
              memoria (por número)   retriever.py           Claude API
              estado + lead + últimos  filtros + FAQ        (system + contexto)
              12 mensajes              (kb.py <- src/data/artistas.json)       |
                    └────────────────────┴──── respuesta + <meta> ─┘
                                         |
                          enviar al cliente  /  si pasar_a_humano:
                          aviso al dueño con resumen del lead
```
Sin base de datos vectorial ni servicios extra: JSON en disco para el prototipo; en producción, SQLite o Postgres.

## 2. Flujo de la conversación

```
[Saludo] -- presenta RecordShow, pregunta por el evento (o responde lo que preguntó)
   v
[Calificación] -- evento + ciudad primero; luego fecha, invitados, horario, presupuesto
   |              (un dato por mensaje, siempre aportando algo antes de preguntar)
   v
[Recomendación] -- 2-3 artistas desde el contexto recuperado, 1 frase de por qué; video si hay
   v
   ├── precio ----> "desde" solo si existe; si no, "lo confirmo con el artista" + pedir presupuesto
   ├── "caro" ----> valida, valor real, alternativa/ajuste, o asesor revisa presupuesto
   ├── "lo pienso" > resumen + ofrecer enviarlo + seguimiento acordado (sin presión falsa)
   ├── "¿fecha X?" > "reviso con el artista", toma de datos -> HUMANO confirma
   └── duda de confianza -> proceso + contrato; referencias solo si existen, si no HUMANO
   v
[Cierre] -- intención de reservar: resumir lo acordado, explicar siguiente paso
   v
[Traspaso a humano] -- aviso al cliente + resumen de lead al dueño; el bot se silencia
   v
(Humano: disponibilidad -> cotización final -> contrato -> anticipo ~50% -> coordinación -> evento -> saldo)
```
Seguimiento sugerido (fase 2): si el cliente dijo "lo pienso", un recordatorio una sola vez a las 48-72 h dentro de la ventana de 24 h de WhatsApp o con plantilla aprobada por Meta.

## 3. Base de conocimiento

Fuente única: `src/data/artistas.json` (lo edita el dueño). `kb.py` lo convierte a `data/src/data/artistas.jsonon` sin ejecutar JavaScript (extrae el literal, quita comentarios y comas finales, y convierte claves a JSON).

| Chunk | Origen | Contenido | Notas |
|---|---|---|---|
| Ficha de artista (1 por artista) | `src/data/artistas.json` | nombre, género, bio, precio, eventos, ciudades, formato, duración, ¿hay video? | Los campos vacíos, 0 o "Por confirmar" se escriben como `[POR CONFIRMAR]`; el prompt prohíbe rellenarlos. La disponibilidad se declara "NO CONOCIDA". |
| FAQ / política (1 por pregunta) | `FAQ.md` (`##`) | cómo contratar, anticipo, pagos, qué incluye, viáticos, cancelaciones, rider, confianza | Las sugerencias vienen marcadas; el bot no las presenta como política vigente. |
| Prompt de sistema | `PROMPT_SISTEMA.md` | rol, reglas, flujo | Estable y cacheable. |

Cuando el dueño complete datos en `src/data/artistas.json`, basta ejecutar de nuevo (el bot lee el archivo en cada consulta). Campos útiles a añadir después: `ciudadBase`, `viaticos`, `rider`, `repertorio`, `integrantes`, `redes`, `fechasBloqueadas` (nunca confirmar disponibilidad solo con esto).

## 4. Estrategia de recuperación

Elección: **filtros estructurados + puntaje por palabras clave; embeddings opcionales después.**
- Con 7-50 artistas, todo el catálogo cabe en el contexto (cada ficha ~100 tokens), así que el problema no es "encontrar en millones de textos" sino decidir a quién recomendar. Eso lo resuelven mejor los filtros exactos (tipo de evento, ciudad, presupuesto <= precio) que la similitud semántica.
- Los datos faltantes no descartan a un artista (no sabemos que no sirva): restan prioridad y generan una nota para el humano. Sí se descarta si declara eventos y no incluye el pedido, o si su precio conocido supera el presupuesto.
- Orden: coincidencia de evento (+3), ciudad (+2), presupuesto (+2), género pedido (+2), ficha completa y video (pequeño empuje).
- Si el cliente nombra a un artista, se recupera ese directamente.
- FAQ: coincidencia de palabras con el título (peso doble) y el texto, mínimo 2 aciertos; 2 chunks máximo.
- Cuándo añadir embeddings: >50 artistas, o bios largas con repertorio donde el cliente pide "algo como X" o "música para bailar toda la noche". Se añaden en `puntaje_texto` sin cambiar el resto (embeddings pagos: fuera del alcance de este prototipo).

## 5. Memoria por número de WhatsApp

- Clave: hash SHA-256 del número (el archivo en disco no expone el teléfono). Guarda: etapa, `lead` (evento, fecha, ciudad, invitados, presupuesto, horario, artistas de interés), últimos 40 mensajes, bandera `humano`.
- Al modelo se le envían solo los últimos 12 mensajes + el lead resumido en cada turno (barato y suficiente).
- Privacidad: no se piden ni guardan cédulas, tarjetas ni datos de pago; borrar a pedido del cliente (`reiniciar`) y purgar conversaciones inactivas (>90 días, sugerido). Los logs no deben imprimir el contenido completo en producción.
- Producción: SQLite/Postgres con índice por número y bloqueo por conversación (evitar dos respuestas simultáneas).

## 6. Traspaso a humano

Disparadores: reservar/anticipo/contrato/pago; fecha concreta con artista elegido; negociación o descuento; dato crítico desconocido; corporativo con facturación; queja o petición de persona; confusión repetida; error técnico de la API. Hay dos capas: el modelo (`pasar_a_humano` en el meta) y un respaldo por palabras clave en `bot.py`.
Cómo: 1) el bot avisa al cliente; 2) `webhook.py` envía al dueño un resumen (`resumen_lead`) con los datos y los pendientes; 3) se marca `humano=true` y el bot se silencia para ese número hasta que el dueño lo reactive (pendiente: comando de reactivación, p. ej. responder `/bot` desde el número del dueño). Meta: respuesta humana en horas hábiles; fuera de horario el bot lo dice con honestidad.

## 7. Métricas

| Métrica | Definición | Meta inicial sugerida |
|---|---|---|
| Tasa de respuesta | % de mensajes entrantes respondidos < 1 min | > 95% |
| Lead calificado | tiene evento + fecha + ciudad + (invitados o presupuesto) | > 50% de las conversaciones |
| Propuestas enviadas | conversaciones con 2-3 artistas propuestos | seguimiento |
| Cotizaciones | leads que pasan a cotización final (lo marca el humano) | seguimiento |
| Reservas | contrato + anticipo / leads calificados | línea base primero |
| Tiempo a traspaso | del primer mensaje al aviso al dueño | seguimiento |
| Calidad | % de conversaciones revisadas con dato inventado | 0 |
| Costo | tokens y USD por conversación (usar `usage` de la API) | < centavos |
Registro: un evento por conversación (etapa final, motivo de traspaso, canal de origen) para calcular el embudo consulta -> calificado -> propuesta -> cotización -> reserva. Revisión semanal de 20 chats para afinar prompt y FAQ.

## 8. Decisiones y riesgos
- Modelo: `claude-sonnet-5-5` por calidad en reglas y ventas; `claude-haiku-5-5` si se prioriza costo (ver PROMPT_SISTEMA.md).
- El modelo emite `<meta>` en texto y el código lo parsea; si falla el parseo, se usa el respaldo por palabras clave.
- Riesgo principal: datos pendientes en el catálogo -> el bot deriva mucho a humano hasta que el dueño complete fichas y precios.
- Los refusals de la API se tratan como traspaso. Si se despliega con los modelos 5.x, evaluar el parámetro `fallbacks` del lado servidor (no incluido por no poder verificarse aquí).
