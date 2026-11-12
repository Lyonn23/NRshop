# Ninja's Rise

Sitio web servido por Node.js, sin cuentas, inicio de sesión ni panel de administración local. Requiere Node.js 22.5 o posterior. El servidor no necesita dependencias externas; `esbuild` y `html-minifier-terser` se usan solo para generar la build minificada.

## Arranque local en Windows

1. Instala Node.js 22.5 o posterior.
2. Ejecuta `npm install` para instalar las herramientas de build.
3. Opcionalmente, en PowerShell copia `.env.example` a `.env` para personalizar la configuración.
4. La tienda Ninja's Rise ya queda configurada por defecto. Si necesitas otra dirección, cambia `TIP4SERV_STORE_URL` en `.env` o en las variables de entorno del hosting.
5. Ejecuta `npm start` y abre `http://localhost:3000`.

## Build minificada

`npm start` sirve los archivos fuente, para trabajar normalmente. Para generar la versión minificada:

```bash
npm run build
npm run preview
```

- `npm run build` crea `dist/` con HTML, CSS y JavaScript minificados, con nombres que incluyen un hash y sin source maps.
- En producción no se publican `app.js`, `wiki.js` ni los CSS fuente: el HTML usa los archivos con hash.
- `npm run preview` genera la build y sirve `dist/` en `http://localhost:3000`.
- No edites los archivos de `dist/`: se regeneran en cada build.
- En producción con Node.js, ejecuta `npm run build` y arranca con `npm run start:prod`.
- En Cloudflare, `wrangler.jsonc` apunta a `dist/` y ejecuta `npm run build` antes de desplegar.

La minificación solo hace que el código sea más difícil de leer. No oculta el frontend: HTML, CSS, JavaScript e imágenes siguen siendo descargables por el navegador.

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
