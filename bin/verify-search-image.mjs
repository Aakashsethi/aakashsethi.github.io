import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url);
const homepage = await readFile(new URL('index.html', dist), 'utf8');
const imagePath = '/assets/ai/aakash-sethi-with-dog.jpg';
const imageAlt = 'Aakash Sethi with his dog on a beach';
const checks = [
  ['rendered homepage image', homepage.includes(`src="${imagePath}"`) && homepage.includes(`alt="${imageAlt}"`)],
  ['large image preview directive', homepage.includes('content="max-image-preview:large"')],
  ['square Open Graph thumbnail', homepage.includes('https://aakashsethi.github.io/assets/og/aakash-sethi-with-dog-square.jpg')],
];

await access(join(new URL(dist).pathname, imagePath.slice(1)));
await access(new URL('assets/og/aakash-sethi-with-dog-square.jpg', dist));

const failed = checks.filter(([, passed]) => !passed);
if (failed.length) {
  throw new Error(`Search image validation failed: ${failed.map(([name]) => name).join(', ')}`);
}

console.log('Search image validation passed.');
