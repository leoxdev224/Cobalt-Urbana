# Cobalt Urbana

Landing estática ARS → USDT. Conserva el símbolo original de la marca y usa el Meta Pixel `1722586392721853` con un único `PageView` por carga.

Los botones de contacto llevan al prefiltro. Tras responder las tres preguntas, «Continuar a Telegram» abre un borrador de mensaje a https://t.me/Cobaltcambios, envía las respuestas a Google Sheets y registra `Contact` con `contact_channel: telegram`. El visitante debe revisar y enviar el mensaje; `Contact` mide la apertura, no confirma un mensaje enviado ni una reunión reservada.

El guardado requiere `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL` y `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` como variables de entorno de producción; la cuenta de servicio debe tener acceso de edición a la hoja. Las filas se agregan a `Hoja 1` y la fecha se guarda en UTC. El navegador muestra un aviso si no puede confirmar el guardado; no hay cola de reintentos.

Verificación local sin enviar eventos a Meta: `node --test tests/meta-pixel.test.cjs`.

La API de conversiones envía el evento `Contact` desde `api/meta-contact.js`, con el mismo identificador que el Pixel para deduplicación. Configurar `META_CONVERSIONS_TOKEN` como variable privada de producción en Vercel y volver a desplegar. No agregar tokens al repositorio. No se envían las respuestas del prefiltro a Meta. La vista previa estática no ejecuta la función: probar la recepción y deduplicación en el Administrador de eventos de Meta después del despliegue. `PageView` continúa siendo solo de navegador.

## Vista previa local

Requiere Node.js, sin instalar dependencias:

```sh
node scripts/preview.mjs
```

Abrir http://127.0.0.1:4173. Para finalizar el servidor, presionar Ctrl+C.

## Publicación en Vercel

Proyecto estático, sin build ni dependencias. Publicar la raíz del repositorio, incluyendo `index.html`, `styles.css`, `script.js`, `assets/hero-city.webp` y los archivos de marca existentes. El servidor de vista previa no se usa en producción.

## Contenido y contacto

- Telegram informado por el usuario: https://t.me/Cobaltcambios (@Cobaltcambios). El formulario prepara un mensaje; la persona debe enviarlo. No se integró un bot.
- El equipo comparte https://calendly.com/gestionloly/nueva-reunion dentro de Telegram para coordinar la reunión, según el recorrido confirmado por el usuario. La landing no envía mensajes ni entrega automáticamente el enlace de Calendly.
- Se conserva `#agendar` como enlace a la sección de contacto.
- No hay una cotización automática ni un formulario que aparente enviar solicitudes: el visitante inicia el contacto en Telegram y coordina la reunión con el equipo.
- Faltan datos verificables de la empresa/prestador, horarios, comisiones, mínimos y plazos. No se publicaron cifras, licencias ni garantías sin acreditar. Las respuestas indican qué debe acordarse con el equipo. Reemplazarlas por condiciones concretas cuando el negocio las confirme.
- La imagen de ciudad/notebook es ilustrativa; no representa oficinas o activos de la empresa.
- El video anterior se conserva en el repositorio pero ya no se descarga en la nueva página.

## Imagen principal

Generada con la herramienta integrada de imágenes y optimizada a WebP (aprox. 130 KB). Archivo: `assets/hero-city.webp`.

Brief utilizado: escena fotográfica nocturna de una ciudad financiera azul oscuro junto al agua, edificios iluminados hacia la derecha, notebook abierta sin marca en la esquina inferior derecha, espacio negativo oscuro a la izquierda para texto HTML, reflejos azules y acentos cian. Sin textos, logos, símbolos monetarios ni monedas. Las monedas y la flecha se implementaron con CSS/SVG, no dentro de la imagen.
