# RecordShow (Next.js)

Agencia de contratación de artistas en Loja, Ecuador.

## Correr
    npm install   # solo la primera vez
    npm run dev   # http://localhost:3000

## Dónde se edita
- `src/data/artistas.json`: catálogo (nombre, género, bio, precio, foto, video...). `precioDesde: 0` muestra "Cotiza por WhatsApp".
- `src/data/config.json`: número de WhatsApp (con 593, sin + ni espacios).
- `public/artistas/`: fotos de los artistas (en el JSON: `"foto": "/artistas/archivo.jpg"`).
- `src/components/`: secciones de la página. `src/app/globals.css`: estilos.
- `bot/`: bot de WhatsApp (lee el mismo `artistas.json`).
- `legacy/`: la versión anterior en HTML simple, solo de referencia.
