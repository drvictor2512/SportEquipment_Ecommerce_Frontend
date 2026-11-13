import test from 'node:test';
import assert from 'node:assert/strict';
import { readAdminPages } from './readAdminPages.js';

const response = (content, page, last, totalPages = 2) => ({ data: { data: { content, page, last, totalPages } } });

test('reads paginated responses, including accounts/products beyond the first page', async () => {
  const calls = [];
  const rows = await readAdminPages(async params => {
    calls.push(params);
    return response([{ id: String(params.page) }], params.page, params.page === 1);
  });
  assert.deepEqual(rows.map(row => row.id), ['0', '1']);
  assert.deepEqual(calls, [{ page: 0, size: 100 }, { page: 1, size: 100 }]);
});

test('accepts a genuinely empty database response', async () => {
  assert.deepEqual(await readAdminPages(async () => response([], 0, true, 0)), []);
});

test('rejects malformed data rather than pretending the database is empty', async () => {
  await assert.rejects(readAdminPages(async () => ({ data: { data: {} } })));
});

test('fails when a later page fails instead of returning a partial list', async () => {
  await assert.rejects(readAdminPages(async ({ page }) => {
    if (page) throw new Error('Server unavailable');
    return response([{ id: 'first' }], 0, false);
  }), /Server unavailable/);
});

test('deduplicates IDs when records move between pages during loading', async () => {
  const rows = await readAdminPages(async ({ page }) => response([{ id: 'same' }], page, page === 1));
  assert.equal(rows.length, 1);
});
