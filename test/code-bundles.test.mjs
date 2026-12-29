import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');

// Static assets are public by default. The zips under /__hostlesswp/ hold the site's PHP sources, so requests for
// them must reach the Worker (run_worker_first) and the Worker must refuse them before anything else handles the path.
test('code bundles are routed to the Worker', () => {
  assert.match(read('lib/cloudflare.mjs'), /assets: \{[^}]*run_worker_first: \['\/__hostlesswp\/\*'\]/);
});

test('the Worker refuses code bundles before serving uploads or pages', () => {
  const src = read('runtime/src/index.js');
  const handler = src.slice(src.indexOf('export default {'));
  const guard = handler.indexOf("if (url.pathname.startsWith('/__hostlesswp/')) return new Response('Not found', { status: 404 });");
  assert.ok(guard > 0);
  assert.ok(guard < handler.indexOf('url.pathname.startsWith(UPLOADS_URL)'));
});
