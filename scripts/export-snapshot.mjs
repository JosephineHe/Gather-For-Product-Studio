import { readFile, readdir, writeFile } from 'node:fs/promises';
import { basename, dirname, extname, resolve } from 'node:path';
import { build } from 'vite';

const output = process.argv[2];
if (!output?.endsWith('.html')) {
  throw new Error('Pass a new HTML filename, such as Gather_Rule_of_Thirds_v1.html.');
}

const result = await build({ mode: 'snapshot', build: { write: false } });
const entries = (Array.isArray(result) ? result : [result]).flatMap((entry) => entry.output);
const asset = (path, type) => {
  const entry = entries.find(({ fileName }) => fileName === path.replace(/^\//, ''));
  if (entry?.type !== type) throw new Error(`Snapshot build did not produce ${path}.`);
  return type === 'chunk' ? entry.code : String(entry.source);
};
let html = asset('index.html', 'asset');
const script = html.match(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/);
const stylesheet = html.match(/<link\b[^>]*href="([^"]+\.css)"[^>]*>/);
if (!script || !stylesheet) throw new Error('Snapshot build did not produce the expected HTML assets.');

let scriptSource = asset(script[1], 'chunk');
const imageTypes = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const encodeImage = async (imagePath) => {
  const mimeType = imageTypes[extname(imagePath)];
  if (!mimeType) throw new Error(`Unsupported snapshot image type ${imagePath}`);
  const bytes = await readFile(resolve('public', imagePath.slice(1)));
  return `data:${mimeType};base64,${bytes.toString('base64')}`;
};
const dynamicImage = /([\x22\x27\x60])(\/images\/[^\x22\x27\x60]+)\1\s*\+\s*([\w$.]+)\s*\+\s*([\x22\x27\x60])(\.(?:jpg|jpeg|png|webp))\4/g;
for (const [expression, , prefix, key, , extension] of [...scriptSource.matchAll(dynamicImage)]) {
  const directory = dirname(prefix).replaceAll('\\', '/');
  const stem = basename(prefix);
  const names = await readdir(resolve('public', directory.slice(1)));
  const entries = await Promise.all(names
    .filter((name) => name.startsWith(stem) && name.endsWith(extension))
    .map(async (name) => [name.slice(stem.length, -extension.length), await encodeImage(directory + '/' + name)]));
  scriptSource = scriptSource.replace(expression, '(' + JSON.stringify(Object.fromEntries(entries)) + ')[' + key + ']');
}
const imagePaths = new Set(Array.from(scriptSource.matchAll(/([\x22\x27\x60])(\/images\/[^\x22\x27\x60]+)\1/g), (match) => match[2]));
for (const imagePath of imagePaths) {
  scriptSource = scriptSource.replaceAll(imagePath, await encodeImage(imagePath));
}
const styles = asset(stylesheet[1], 'asset');
html = html.replace(script[0], () => `<script type="module">${scriptSource.replace(/<\/script/gi, '<\\/script')}</script>`);
html = html.replace(stylesheet[0], () => `<style>${styles}</style>`);

await writeFile(output, html, { flag: 'wx' });
console.log(`Saved standalone snapshot to ${output}`);
