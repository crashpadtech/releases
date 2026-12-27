// Deploy only the approved public release metadata assets to the dedicated Worker.
// No dependencies, no credentials in source, no DNS/Access/domain updates.
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || '';
const workerName = 'crashpad-updates';
const apiBase = 'https://api.cloudflare.com/client/v4';
const workerPath = '/accounts/' + accountId + '/workers/scripts/' + workerName;
const types = new Map([['index.html', 'text/html']]);
for (const entry of await readdir(new URL('public/v1/', import.meta.url), {withFileTypes:true})) {
  if (!entry.isFile() || !/^[a-z][a-z0-9-]{0,63}\.json$/.test(entry.name)) throw new Error('Unexpected file in version feed');
  types.set('v1/'+entry.name, 'application/json');
}
if (!types.has('v1/events.json') || !types.has('v1/licensing.json')) throw new Error('Required product metadata missing');


async function readAssets() {
  const manifest = {};
  const files = new Map();
  for (const [name, type] of types) {
    const bytes = await readFile(new URL('public/'+name, import.meta.url));
    if (!bytes.length) throw new Error('Empty public asset: ' + name);
    if (name.startsWith('v1/')) {
      const release = JSON.parse(bytes.toString('utf8'));
      if (bytes.length > 2048 || Object.keys(release).sort().join(',') !== 'product,releasedAt,version' || release.product !== name.slice(3,-5) || !/^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/.test(release.version) || (!Number.isFinite(Date.parse(release.releasedAt)) || Date.parse(release.releasedAt)>Date.now()+600000)) throw new Error('Invalid release version metadata.');
    }
    const base64 = bytes.toString('base64');
    const ext = name.slice(name.lastIndexOf('.') + 1);
    const hash = createHash('sha256').update(base64 + ext).digest('hex').slice(0, 32);
    manifest['/' + name] = { hash, size: bytes.length };
    files.set(hash, { base64, type });
  }
  return { manifest, files };
}

async function request(path, method, body, token) {
  const headers = { Authorization: 'Bearer ' + token };
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }
  const response = await fetch(apiBase + path, { method, headers, body, redirect: 'error' });
  // Never print full responses: upload-session responses include short-lived credentials.
  let payload;
  try { payload = await response.json(); } catch { throw new Error('Cloudflare returned non-JSON HTTP ' + response.status); }
  if (!response.ok || !payload.success) {
    const codes = (payload.errors || []).map(e => e.code).join(', ');
    throw new Error('Cloudflare ' + method + ' ' + path.split('?')[0] + ' failed (HTTP ' + response.status + (codes ? '; error ' + codes : '') + ')');
  }
  return payload.result;
}

async function main() {
  const { manifest, files } = await readAssets();
  const rawHeaders = await readFile(new URL('public/_headers', import.meta.url), 'utf8');
  if (process.argv.includes('--check')) {
    console.log('Validated public asset manifest: ' + Object.keys(manifest).join(', '));
    return;
  }
  if (!/^[a-f0-9]{32}$/i.test(accountId)) throw new Error('Set CLOUDFLARE_ACCOUNT_ID in the Worker build environment.');
  if (process.env.WORKERS_CI_BRANCH && process.env.WORKERS_CI_BRANCH !== 'main') {
    throw new Error('Only main may deploy the production release feed.');
  }
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!token) throw new Error('CLOUDFLARE_API_TOKEN is not available in the build environment.');

  const session = await request(workerPath + '/assets-upload-session', 'POST', { manifest }, token);
  if (!session?.jwt || !Array.isArray(session.buckets)) throw new Error('Invalid upload session returned by Cloudflare.');
  let completion = session.buckets.length === 0 ? session.jwt : null;
  for (const bucket of session.buckets) {
    if (!Array.isArray(bucket) || !bucket.length) throw new Error('Invalid asset upload bucket.');
    const form = new FormData();
    for (const hash of bucket) {
      const asset = files.get(hash);
      if (!asset) throw new Error('Unexpected asset requested in upload session.');
      form.append(hash, new Blob([asset.base64], { type: asset.type }), hash);
    }
    const result = await request('/accounts/' + accountId + '/workers/assets/upload?base64=true', 'POST', form, session.jwt);
    if (result?.jwt) completion = result.jwt;
  }
  if (!completion) throw new Error('Asset upload did not return a completion token.');
  const metadata = {
    assets: { jwt: completion, config: {
      html_handling: 'auto-trailing-slash',
      not_found_handling: 'none',
      _headers: rawHeaders,
    }},
    compatibility_date: '2026-12-24',
    compatibility_flags: [],
    bindings: [],
    annotations: { 'workers/message': 'CrashPad release feed ' + (process.env.WORKERS_CI_COMMIT_SHA || 'manual deploy').slice(0, 64) },
  };
  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  const result = await request(workerPath, 'PUT', form, token);
  console.log('Deployed ' + workerName + (result?.id ? ' (' + result.id + ')' : '') + ' — https://updates.crashpad.tech/');
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});

