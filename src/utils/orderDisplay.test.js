import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextStatuses, vnpayCancelWarning } from './orderDisplay.js';

const vnpay = (status, paymentStatus) => ({ paymentMethod: 'VNPAY', status, paymentStatus });
const cod = status => ({ paymentMethod: 'COD', status, paymentStatus: 'UNPAID' });

test('admin can only cancel an unpaid pending VNPay order', () => {
  assert.deepEqual(nextStatuses(vnpay('PENDING', 'UNPAID')), ['CANCELLED']);
  assert.deepEqual(nextStatuses(vnpay('CANCELLED', 'CANCELLED')), []);
});

test('paid VNPay orders can be processed but never cancelled', () => {
  assert.deepEqual(nextStatuses(vnpay('PENDING', 'PAID')), ['CONFIRMED']);
  assert.deepEqual(nextStatuses(vnpay('CONFIRMED', 'PAID')), ['SHIPPING']);
  assert.deepEqual(nextStatuses(vnpay('SHIPPING', 'PAID')), ['COMPLETED']);
});

test('COD actions are unchanged', () => {
  assert.deepEqual(nextStatuses(cod('PENDING')), ['CONFIRMED', 'CANCELLED']);
  assert.deepEqual(nextStatuses(cod('CONFIRMED')), ['SHIPPING', 'CANCELLED']);
  assert.deepEqual(nextStatuses(cod('SHIPPING')), ['COMPLETED']);
  assert.deepEqual(nextStatuses(cod('COMPLETED')), []);
});

test('cancel warning reflects whether the customer can still pay', () => {
  const order = vnpay('PENDING', 'UNPAID');
  assert.match(vnpayCancelWarning(order, { state: 'PENDING', linkExpired: false, expiresAt: '2026-12-03T10:00:00Z' }), /còn hiệu lực/);
  assert.match(vnpayCancelWarning(order, { state: 'PENDING', linkExpired: true }), /sẽ được đóng/);
  assert.match(vnpayCancelWarning(order, { state: 'REQUIRES_RECONCILIATION', linkExpired: true }), /sẽ được đóng/);
  assert.match(vnpayCancelWarning(order, null), /Chưa tải được/);
  assert.equal(vnpayCancelWarning(cod('PENDING'), null), '');
});
