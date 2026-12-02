// Builds index.html: bundles src/app.js (anime.js v4) and inlines it with the CSS and SVG parts.
import { build, transform } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const out = process.argv[2] || 'index.html';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');

const js = (await build({ entryPoints: [new URL('src/app.js', import.meta.url).pathname], bundle: true, format: 'esm', minify: true, write: false, target: 'es2020', legalComments: 'none' })).outputFiles[0].text;
const css = (await transform(read('src/style.css'), { loader: 'css', minify: true })).code.trim();

const bolt = '<svg class="mq-bolt" viewBox="0 0 40 118" aria-hidden="true"><path fill="currentColor" d="M26 0 L0 67 L17.5 67 L9 118 L40 47 L22.5 47 L35 0Z"/></svg>';
const words = [['Broken Hearts', 'bl'], ['Los Angeles', ''], ['Baltimore', 'o'], ['Flash drops', ''], ['Guest artists', 'o'], ['Piercing', ''], ['Walk in', 'bl'], ['Book it', 'o']];
const set = '<div class="mq-set">' + words.map(([w, m]) => `<span class="mq-w${m ? ' mq-w--' + m : ''}">${w}</span>${bolt}`).join('') + '</div>';
const ink = '<svg class="ink" viewBox="0 0 300 10" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path pathLength="1" d="M2 6.2 C46 3.2 88 7.8 132 5.6 S214 3.4 252 5.9 S290 6.6 298 4.1"/></svg>';

let html = read('src/index.template.html')
  .replace('{{FAV}}', read('src/parts/fav.svg'))
  .replace('{{SEAL}}', read('src/parts/seal.svg'))
  .replace('{{STAGE}}', read('src/parts/stage.svg'))
  .replace('{{MARQUEE}}', set + set)
  .replaceAll('{{INK}}', ink)
  .replace('{{CSS}}', () => css)
  .replace('</body>', () => `<script type="module">${js}</script>\n</body>`);
writeFileSync(out, html);
console.log('wrote', out, (html.length / 1024).toFixed(1) + 'KB');
