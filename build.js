import { existsSync } from 'node:fs';
import { cp, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { minify } from 'html-minifier-terser';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)));
const distDirectory = resolve(root, 'dist');
const temporaryDirectory = resolve(root, '.dist-tmp');
const htmlFiles = ['index.html', 'tienda.html', 'wiki.html'];
const optionalRootFiles = ['robots.txt', 'sitemap.xml', 'favicon.ico', 'site.webmanifest'];

async function copyIfExists(source, destination) {
  if (existsSync(source)) await cp(source, destination, { recursive: true });
}

async function buildJavaScript(outputDirectory) {
  const entryPoints = ['app.js', 'wiki.js', 'assets/site-media.js']
    .map((file) => resolve(root, file))
    .filter((file) => existsSync(file));
  if (!entryPoints.length) return;

  await build({
    entryPoints,
    outbase: root,
    outdir: outputDirectory,
    bundle: false,
    minify: true,
    sourcemap: false,
    legalComments: 'none',
    charset: 'utf8',
    target: ['es2020'],
    logLevel: 'warning',
  });
}

async function buildStyles(outputDirectory) {
  const stylesDirectory = resolve(root, 'css');
  if (!existsSync(stylesDirectory)) return;

  const entryPoints = (await readdir(stylesDirectory))
    .filter((file) => extname(file) === '.css')
    .map((file) => resolve(stylesDirectory, file));
  if (!entryPoints.length) return;

  await build({
    entryPoints,
    outbase: root,
    outdir: outputDirectory,
    bundle: false,
    minify: true,
    sourcemap: false,
    legalComments: 'none',
    charset: 'utf8',
    target: ['es2020'],
    logLevel: 'warning',
  });
}

async function minifyHtml(outputDirectory) {
  for (const file of htmlFiles) {
    const source = resolve(root, file);
    if (!existsSync(source)) continue;
    const html = await readFile(source, 'utf8');
    const minified = await minify(html, {
      collapseWhitespace: true,
      conservativeCollapse: true,
      removeComments: true,
      removeRedundantAttributes: true,
      useShortDoctype: true,
      minifyCSS: false,
      minifyJS: false,
      keepClosingSlash: true,
      sortAttributes: false,
      sortClassName: false,
    });
    await writeFile(resolve(outputDirectory, file), minified, 'utf8');
  }
}

async function main() {
  await rm(temporaryDirectory, { recursive: true, force: true });
  await mkdir(temporaryDirectory, { recursive: true });

  try {
    await cp(resolve(root, 'assets'), resolve(temporaryDirectory, 'assets'), { recursive: true });
    for (const file of optionalRootFiles) {
      await copyIfExists(resolve(root, file), resolve(temporaryDirectory, file));
    }
    await buildJavaScript(temporaryDirectory);
    await buildStyles(temporaryDirectory);
    await minifyHtml(temporaryDirectory);

    await rm(distDirectory, { recursive: true, force: true });
    await rename(temporaryDirectory, distDirectory);
    console.log('Build listo: dist/ contiene HTML, CSS y JS minificados.');
  } catch (error) {
    await rm(temporaryDirectory, { recursive: true, force: true });
    throw error;
  }
}

main().catch((error) => {
  console.error('No se pudo generar la build:', error);
  process.exitCode = 1;
});
