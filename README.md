# Ninja's Rise

Sitio web servido por Node.js, sin cuentas, inicio de sesión ni panel de administración local. Requiere Node.js 22.5 o posterior y no usa dependencias externas.

## Arranque local en Windows

1. Instala Node.js 22.5 o posterior.
2. Opcionalmente, en PowerShell copia `.env.example` a `.env` para personalizar la configuración.
3. La tienda Ninja's Rise ya queda configurada por defecto. Si necesitas otra dirección, cambia `TIP4SERV_STORE_URL` en `.env` o en las variables de entorno del hosting.
4. Ejecuta `npm start` y abre `http://localhost:3000`.

## Cambiar imágenes e iconos desde el código

Edita `assets/site-media.js` para cambiar las rutas de las imágenes del sitio. Los archivos locales deben estar dentro de `assets/`; también puedes usar una URL HTTPS. Deja una ruta de banner vacía para conservar la ilustración CSS original.

- `brandLogo`: logo de cabecera, pie de página y pantalla de carga.
- `favicon`: icono de la pestaña del navegador; ahora usa la imagen recibida en `assets/ninja-rise-favicon.png`.
- `heroLogo`: logo grande de la portada.
- `discordIcon`: icono de Discord que aparece en los enlaces de Discord.
- `homeBanner`, `wikiPromo`, `storeBanner`, `wikiBanner`: imágenes decorativas de las distintas páginas. Ahora `wikiPromo` y `storeBanner` usan las imágenes adjuntas para Wiki y tienda, y `wikiBanner` usa el logo de Ninja's Rise.

Para cambiar el archivo del icono de la pestaña, reemplaza `assets/ninja-rise-favicon.png` y conserva ese nombre, o actualiza `favicon` en `assets/site-media.js`. Las demás imágenes se cambian editando su ruta en ese mismo archivo.

## Tienda Tip4Serv

La web enlaza por defecto a `https://ninjariseshop.tip4serv.com`; `TIP4SERV_STORE_URL` permite reemplazarla mediante `.env` o las variables de entorno del hosting. La tienda alojada en Tip4Serv administra los productos, pagos y entregas. Esta aplicación no procesa ni almacena compras.

La versión anunciada del servidor es Minecraft Java Edition 1.12.2.

Comprueba la sintaxis con `npm run check`.
