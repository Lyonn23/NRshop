import { existsSync } from 'node:fs';
import { cp, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { extname, relative, resolve, sep } from 'node:path';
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

function outputMap(metafile) {
  const map = new Map();
  for (const [outputPath, info] of Object.entries(metafile.outputs)) {
    if (!info.entryPoint) continue;
    const entryPoint = info.entryPoint.split('\\').join('/');
    const output = relative(temporaryDirectory, resolve(outputPath)).split(sep).join('/');
    map.set(entryPoint, output);
  }
  return map;
}

async function buildJavaScript(outputDirectory) {
  const entryPoints = ['app.js', 'wiki.js', 'assets/site-media.js']
    .map((file) => resolve(root, file))
    .filter((file) => existsSync(file));
  if (!entryPoints.length) return new Map();

  const result = await build({
    entryPoints,
    outdir: outputDirectory,
    entryNames: '[name].[hash]',
    bundle: false,
    minify: true,
    sourcemap: false,
    legalComments: 'none',
    charset: 'utf8',
    target: ['es2020'],
    metafile: true,
    logLevel: 'warning',
  });
  return outputMap(result.metafile);
}

async function buildStyles(outputDirectory) {
  const stylesDirectory = resolve(root, 'css');
  if (!existsSync(stylesDirectory)) return new Map();

  const entryPoints = (await readdir(stylesDirectory))
    .filter((file) => extname(file) === '.css')
    .map((file) => resolve(stylesDirectory, file));
  if (!entryPoints.length) return new Map();

  const result = await build({
    entryPoints,
    outdir: outputDirectory,
    entryNames: '[name].[hash]',
    bundle: false,
    minify: true,
    sourcemap: false,
    legalComments: 'none',
    charset: 'utf8',
    target: ['es2020'],
    metafile: true,
    logLevel: 'warning',
  });
  return outputMap(result.metafile);
}

async function minifyHtml(outputDirectory, assetMap) {
  for (const file of htmlFiles) {
    const source = resolve(root, file);
    if (!existsSync(source)) continue;

    let html = await readFile(source, 'utf8');
    for (const [sourcePath, builtPath] of assetMap) {
      html = html.replaceAll(`"${sourcePath}"`, `"${builtPath}"`);
      html = html.replaceAll(`'${sourcePath}'`, `'${builtPath}'`);
    }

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
    // Las imágenes se copian tal cual; el JavaScript se genera con hash aparte.
    await cp(resolve(root, 'assets'), resolve(temporaryDirectory, 'assets'), {
      recursive: true,
      filter: (source) => !source.toLowerCase().endsWith('.js'),
    });
    for (const file of optionalRootFiles) {
      await copyIfExists(resolve(root, file), resolve(temporaryDirectory, file));
    }

    const assetMap = new Map();
    for (const [key, value] of await buildJavaScript(resolve(temporaryDirectory, 'assets'))) {
      assetMap.set(key, value);
    }
    for (const [key, value] of await buildStyles(resolve(temporaryDirectory, 'css'))) {
      assetMap.set(key, value);
    }

    await minifyHtml(temporaryDirectory, assetMap);

    await rm(distDirectory, { recursive: true, force: true });
    await rename(temporaryDirectory, distDirectory);
    console.log('Build listo: dist/ contiene HTML, CSS y JS minificados con nombres con hash.');
  } catch (error) {
    await rm(temporaryDirectory, { recursive: true, force: true });
    throw error;
  }
}

main().catch((error) => {
  console.error('No se pudo generar la build:', error);
  process.exitCode = 1;
});
