import test from 'node:test';
import assert from 'node:assert/strict';
import { dashboardRange } from './dashboardRange.js';
test('all-time has no date restriction', () => {
  assert.deepEqual(dashboardRange('all'), { allTime: true });
});
test('quick filters preserve UTC dates', () => {
  const now = new Date('2026-11-01T01:00:00+07:00');
  assert.deepEqual(dashboardRange('7days', now), { from: '2026-10-25', to: '2026-11-01' });
  assert.deepEqual(dashboardRange('30days', now), { from: '2026-10-02', to: '2026-11-01' });
});
test('unsupported filters are rejected', () => {
  assert.throws(() => dashboardRange('month'));
});
