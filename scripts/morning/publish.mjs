// Run only in the cloud producer AFTER source review and both-page visual review.
// Usage: node scripts/morning/publish.mjs manifest.json final.pdf
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { validateEdition } from '../../supabase/functions/_shared/morning.mjs';

const [manifestFile, pdfFile] = process.argv.slice(2);
if (!manifestFile || !pdfFile) throw new Error('Usage: publish.mjs manifest.json final.pdf');
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key || !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)) throw new Error('Cloud secrets missing');
const manifest = validateEdition(JSON.parse(await readFile(manifestFile, 'utf8')));
const bytes = await readFile(pdfFile);
const hash = createHash('sha256').update(bytes).digest('hex');
if (hash !== manifest.pdf_sha256 || bytes.length > 8 * 1024 * 1024) throw new Error('PDF mismatch/oversize');
execFileSync(process.env.MORNING_PYTHON || 'python3', [new URL('./inspect_pdf.py', import.meta.url).pathname, pdfFile], { stdio: 'inherit' });
const headers = { apikey: key, Authorization: `Bearer ${key}` };
async function request(path, init = {}) {
  const res = await fetch(`${url}${path}`, { ...init, headers: { ...headers, ...init.headers }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`Publish HTTP ${res.status}`);
  return res;
}
// Immutable edition: never overwrite a published day, even on a producer retry.
const existing = await (await request(`/rest/v1/morning_editions?date=eq.${manifest.date}&select=date,manifest`)).json();
if (existing.length) {
  if (existing[0].manifest.pdf_sha256 !== hash) throw new Error('Edition exists with different PDF; stop and investigate');
  console.log('Already published; no change.');
  process.exit(0);
}
const pdfPath = `${manifest.date}/${hash}.pdf`;
const objectPath = `/storage/v1/object/morning-private/${pdfPath}`;
const upload = await fetch(`${url}${objectPath}`, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/pdf', 'x-upsert': 'false' }, body: bytes, signal: AbortSignal.timeout(30000) });
if (!upload.ok && upload.status !== 400 && upload.status !== 409) throw new Error(`Upload HTTP ${upload.status}`);
// Also handles an earlier successful upload followed by a lost response.
const readback = new Uint8Array(await (await request(`/storage/v1/object/authenticated/morning-private/${pdfPath}`)).arrayBuffer());
if (createHash('sha256').update(readback).digest('hex') !== hash) throw new Error('Storage readback mismatch');
await request('/rest/v1/morning_editions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date: manifest.date, manifest, pdf_path: pdfPath }) });
console.log(`Published verified edition ${manifest.date} to private delivery storage.`);
