import { writeFileSync } from 'node:fs';

const raw = process.env.API_BASE_URL?.trim();
if (process.env.VERCEL && !raw) throw new Error('API_BASE_URL is required for Vercel builds.');
const baseUrl = raw || 'http://127.0.0.1:8080';
let url;
try {
  url = new URL(baseUrl);
} catch {
  throw new Error('API_BASE_URL must be an absolute http(s) URL.');
}
if (!['http:', 'https:'].includes(url.protocol) || url.pathname !== '/' || url.search || url.hash) {
  throw new Error('API_BASE_URL must be an http(s) origin without /api, path, query, or fragment.');
}
if (process.env.VERCEL && url.protocol !== 'https:') {
  throw new Error('Vercel API_BASE_URL must use HTTPS.');
}
writeFileSync(new URL('../public/api-config.js', import.meta.url),
  `window.API_BASE_URL = ${JSON.stringify(url.origin)};\n`);
