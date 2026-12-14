import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const source = readFileSync('client/src/pages/Storefront.jsx', 'utf8').replace(/^\uFEFF/, '');
const lines = source.split(/\r?\n/);
const dataLines = lines.slice(19, 432);
const body = dataLines.map((line) => line.replace(/^const /, 'export const '));
const content = [
  '// Catalogue data for the KITVERSE storefront.',
  '// Extracted from the previous landing page; shapes match ProductDetailModal and inventory helpers.',
  '',
  ...body,
  '',
].join('\r\n');

mkdirSync('client/src/data', { recursive: true });
writeFileSync('client/src/data/storefront.js', content, 'utf8');
console.log('lines:', body.length, 'starts:', body[0]);
