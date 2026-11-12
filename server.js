import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(fileURLToPath(new URL('.', import.meta.url)));
const distRoot = resolve(projectRoot, 'dist');
const wantsBuiltSite = process.argv.includes('--dist') || process.env.NODE_ENV === 'production';
const useBuiltSite = wantsBuiltSite && existsSync(resolve(distRoot, 'index.html'));
const root = useBuiltSite ? distRoot : projectRoot;
const port = Number(process.env.PORT || 3000);
const baseUrl = (process.env.BASE_URL || `http://localhost:${port}`).replace(/\/$/, '');

if (wantsBuiltSite && !useBuiltSite) {
  console.warn('No se encontró dist/index.html. Ejecuta "npm run build"; se usarán los archivos fuente.');
}

// Solo estos archivos y carpetas se pueden pedir desde el navegador.
// Cualquier otra cosa (server.js, .env, .git, configs, etc.) responde 404.
const publicFiles = new Set([
  'index.html',
  'tienda.html',
  'wiki.html',
  ...(useBuiltSite ? [] : ['app.js', 'wiki.js']),
  'robots.txt',
  'sitemap.xml',
  'favicon.ico',
  'site.webmanifest',
]);
const publicDirectories = ['assets', 'css'];
const tip4ServStoreUrl = (() => {
  const value = (process.env.TIP4SERV_STORE_URL || 'https://ninjariseshop.tip4serv.com').trim();
  if (!value) return '';
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:' && !parsed.username && !parsed.password) return parsed.href.replace(/\/$/, '');
  } catch {}
  return '';
})();

function json(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
  });
  res.end(JSON.stringify(data));
}

function fail(res, status, message) {
  json(res, status, { error: message });
}

function contentType(path) {
  const extension = extname(path).toLowerCase();
  return ({
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
  })[extension] || 'application/octet-stream';
}

function cacheControl(path) {
  const extension = extname(path).toLowerCase();
  if (extension === '.html') return 'no-cache';
  if (extension === '.js' || extension === '.css') {
    return useBuiltSite ? 'public, max-age=31536000, immutable' : 'no-cache';
  }
  return 'public, max-age=3600';
}

function publicPath(pathname) {
  const relativePath = normalize(pathname.replace(/^\/+/, '')).split(sep).join('/');
  if (!relativePath || relativePath.startsWith('..') ||
      relativePath.split('/').some((segment) => !segment || segment.startsWith('.'))) return '';
  if (publicFiles.has(relativePath)) return relativePath;
  if (publicDirectories.some((directory) => relativePath.startsWith(`${directory}/`))) return relativePath;
  return '';
}

async function serveStatic(req, res, url) {
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
  } catch {
    return fail(res, 400, 'Ruta no válida.');
  }
  if (pathname.includes('\0')) return fail(res, 400, 'Ruta no válida.');

  const relativePath = publicPath(pathname);
  if (!relativePath) return fail(res, 404, 'No encontrado.');

  const filePath = resolve(root, relativePath);
  if (!filePath.startsWith(`${root}${sep}`)) return fail(res, 404, 'No encontrado.');

  try {
    const content = await readFile(filePath);
    res.writeHead(200, {
      'Content-Type': contentType(filePath),
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'SAMEORIGIN',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Cache-Control': cacheControl(filePath),
    });
    res.end(req.method === 'HEAD' ? undefined : content);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EISDIR') return fail(res, 404, 'No encontrado.');
    throw error;
  }
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) {
      if (req.method === 'GET' && url.pathname === '/api/config') {
        return json(res, 200, {
          tip4ServStoreUrl,
          tip4ServReady: Boolean(tip4ServStoreUrl),
        });
      }
      return fail(res, 404, 'Ruta no encontrada.');
    }
    if (req.method === 'GET' || req.method === 'HEAD') return await serveStatic(req, res, url);
    fail(res, 405, 'Método no permitido.');
  } catch (error) {
    if (res.headersSent) {
      console.error('Request failed after response headers:', error);
      return res.end();
    }
    console.error('Request failed:', error.message);
    fail(res, error.status || 500, error.status ? error.message : 'Ocurrió un error interno.');
  }
});

server.listen(port, () => {
  console.log(`Ninja's Rise listo en ${baseUrl} (${useBuiltSite ? 'build minificada' : 'archivos fuente'})`);
  if (!tip4ServStoreUrl) console.warn('Configura TIP4SERV_STORE_URL con la dirección HTTPS de la tienda para habilitar los enlaces.');
});

process.on('SIGINT', () => server.close());
process.on('SIGTERM', () => server.close());
