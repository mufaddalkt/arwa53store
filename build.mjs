// Builds the storefront: bundles React (esbuild) + CSS (Tailwind CLI) into /assets and stamps index.html with a cache-busting hash.
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

mkdirSync('assets', { recursive: true });

await build({
  entryPoints: ['src/main.jsx'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2019'],
  outfile: 'assets/app.js',
  loader: { '.js': 'jsx' },
  define: { 'process.env.NODE_ENV': '"production"' },
  external: ['*.webp'],
  legalComments: 'none',
  logLevel: 'info',
});

execFileSync(process.execPath, ['node_modules/tailwindcss/lib/cli.js', '-i', 'src/styles.css', '-o', 'assets/app.css', '--minify'], { stdio: 'inherit' });

const h = (f) => createHash('sha1').update(readFileSync(f)).digest('hex').slice(0, 8);
let html = readFileSync('index.html', 'utf8');
html = html.replace(/assets\/app\.js\?v=[\w]*/, `assets/app.js?v=${h('assets/app.js')}`).replace(/assets\/app\.css\?v=[\w]*/, `assets/app.css?v=${h('assets/app.css')}`);
writeFileSync('index.html', html);
console.log('built ✔');
