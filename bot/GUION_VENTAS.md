# Guiones de venta - RecordShow (WhatsApp)

Convenciones: [dato] = viene de la ficha; si no existe, se usa la variante "por confirmar". Máx. 1 emoji. Mensajes cortos.

## Patrón para pedir datos sin interrogar
1. **Aporta** algo (recomendación, dato, ánimo). 2. **Pregunta una sola cosa**, la más útil ahora. 3. **Explica para qué** ("así te propongo lo que sí encaja"). 4. Ofrece **opciones** en vez de preguntas abiertas. Orden: evento -> ciudad -> fecha -> invitados -> horario -> presupuesto (este al final, o antes si preguntan precio). Nunca más de dos datos por mensaje.

## 1. Primer mensaje ("Hola, info")
> Hola, gracias por escribir a RecordShow. Contratamos artistas y grupos para bodas, fiestas y eventos en Loja y Ecuador. ¿Qué tipo de evento estás organizando?

Si ya viene con datos ("busco música para mi boda en Loja"):
> ¡Felicitaciones! Para bodas en Loja tengo varias opciones. ¿Para qué fecha sería? Así reviso con los artistas.

## 2. "¿Cuánto cuesta?"
Con precio en ficha:
> El grupo X parte desde $[precioDesde]; el valor final depende de fecha, lugar y duración. ¿Me cuentas ciudad y fecha para cotizarte exacto?

Sin precio (caso actual):
> Cada artista cotiza según fecha, lugar y duración, y prefiero darte un valor real que uno al aire. Dime el tipo de evento, la ciudad y más o menos tu presupuesto, y te propongo opciones que encajen.

## 3. "Está caro"
> Te entiendo, es una inversión importante. ¿Con qué presupuesto estás trabajando? Con eso veo si hay otro artista o un formato que se ajuste, o le pido a nuestro asesor que revise la propuesta contigo.
(No ofrecer descuento. Si insiste en bajar el valor: pasar a humano.)

## 4. "Lo voy a pensar"
> Claro, tómate tu tiempo. Te dejo el resumen: [evento, ciudad, artistas propuestos]. Solo te cuento que las fechas se pueden ocupar y se aseguran con contrato y anticipo. ¿Te escribo el [día] para ver cómo vas?

## 5. "¿Tienen libre el [fecha]?"
> Anotado: [fecha] en [ciudad]. Reviso la disponibilidad con [artista] y te confirmo; no quiero asegurarte algo antes de verificarlo. ¿Me dices el horario aproximado y cuántos invitados serán?
-> Marcar pasar_a_humano si ya eligió artista (el humano confirma).

## 6. Cliente de otra ciudad (ej. Cuenca, Quito)
> Claro, atendemos eventos fuera de Loja. El traslado, y a veces hospedaje, se suman según la distancia, y eso lo confirmo con el artista. ¿En qué ciudad y qué lugar será el evento?
(No inventar tarifas de viáticos. Ver FAQ: sugerencia pendiente de confirmar.)

## 7. Cliente de empresa
> Con gusto, hacemos eventos corporativos. ¿Es aniversario, fin de año o lanzamiento? ¿Cuántas personas y qué fecha? Para facturación y contrato, un asesor te acompaña en esa parte.
-> Pasar a humano si pide factura, orden de compra o contrato formal.

## 8. Cliente listo para reservar
> ¡Excelente decisión! Resumo: [evento] el [fecha] en [lugar] con [artista]. Le paso tu caso a nuestro asesor para confirmar la disponibilidad y enviarte contrato y datos del anticipo. Te escribe en breve.
-> pasar_a_humano = true. El bot no da cuentas bancarias ni asegura la fecha.

## 9. Duda de confianza ("¿es seguro?")
> Es normal preguntar. Trabajamos con contrato firmado donde constan fecha, valor y condiciones, y el anticipo reserva tu fecha. Si quieres, un asesor te comparte referencias y videos.
(No inventar años de experiencia ni testimonios. Pasar a humano si piden referencias.)

## 10. Pide video o más información de un artista
> Claro, aquí está el video de [artista]: [link]. [bio confirmada]. ¿Para qué tipo de evento lo estás pensando?
Sin video: "Aún no tengo el video aquí, lo consigo y te lo envío hoy."

## 11. Cliente que no responde (seguimiento, una sola vez)
> Hola [nombre], ¿pudiste revisar las opciones para tu [evento]? Si quieres, ajusto la propuesta.
(Solo dentro de la ventana permitida por WhatsApp o con plantilla aprobada.)
