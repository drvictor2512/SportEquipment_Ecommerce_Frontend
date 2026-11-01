import { test } from 'node:test';
import assert from 'node:assert/strict';
import { refreshCheckoutResult } from './checkoutResult.js';

const snapshot = { order: { id: 'order-1', status: 'PENDING' }, payment: { id: 'payment-1', state: 'PENDING' } };
const response = value => ({ data: { data: value } });
const fail = status => async () => { throw Object.assign(new Error('Request failed'), { response: { status } }); };

test('deleted order removes snapshot without looking up its payment', async () => {
  const result = await refreshCheckoutResult(snapshot, fail(404), () => assert.fail('Orphan payment must not be read'));
  assert.equal(result, null);
});

test('network, authorization and server errors do not mean the order was deleted', async () => {
  for (const status of [undefined, 401, 403, 409, 500, 503]) {
    await assert.rejects(refreshCheckoutResult(snapshot, fail(status), () => assert.fail('Payment must not be read')));
  }
  assert.equal(snapshot.order.id, 'order-1');
});

test('missing payment preserves an existing order without the old payment link', async () => {
  const order = { id: 'order-1', status: 'PENDING' };
  assert.deepEqual(await refreshCheckoutResult(snapshot, async () => response(order), fail(404)), { order, payment: null });
});

test('payment server errors preserve retry behavior', async () => {
  await assert.rejects(refreshCheckoutResult(snapshot, async () => response(snapshot.order), fail(503)));
});

test('order and payment state come from the server', async () => {
  const order = { id: 'order-1', status: 'COMPLETED' };
  const payment = { id: 'payment-1', state: 'SUCCEEDED' };
  const result = await refreshCheckoutResult(snapshot, async id => { assert.equal(id, order.id); return response(order); },
    async id => { assert.equal(id, payment.id); return response(payment); });
  assert.deepEqual(result, { order, payment });
});

test('COD refresh does not require a payment', async () => {
  const result = await refreshCheckoutResult({ order: snapshot.order }, async () => response(snapshot.order), () => assert.fail());
  assert.deepEqual(result, { order: snapshot.order, payment: null });
});

test('malformed responses do not silently remove a saved order', async () => {
  await assert.rejects(refreshCheckoutResult(snapshot, async () => response(null), () => assert.fail()));
});
