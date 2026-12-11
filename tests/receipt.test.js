import test from 'node:test';
import assert from 'node:assert/strict';
import { readReceipt } from '../src/receipt.js';

test('uses the displayed total and attributes the difference to source labels', () => {
  const receipt = readReceipt([
    ['Items:', '₹1,499.00'],
    ['Delivery:', '₹40.00'],
    ['Platform fee:', '₹9.00'],
    ['Order Total:', '₹1,548.00'],
  ]);

  assert.equal(receipt.total, 154800);
  assert.equal(receipt.items, 149900);
  assert.equal(receipt.difference, 4900);
  assert.equal(receipt.unexplained, 0);
  assert.deepEqual(receipt.adjustments, [
    { label: 'Delivery', amount: 4000 },
    { label: 'Platform fee', amount: 900 },
  ]);
});

test('does not double count a tax checkpoint and preserves unknown differences', () => {
  const receipt = readReceipt([
    ['Items:', '₹499.00'],
    ['Shipping & handling:', '₹40.00'],
    ['Total before tax:', '₹539.00'],
    ['Estimated tax:', '₹10.00'],
    ['Promotion applied:', '₹20.00'],
    ['Order Total:', '₹534.00'],
  ]);
  assert.equal(receipt.difference, 3500);
  assert.equal(receipt.unexplained, 500);
  assert.equal(receipt.adjustments.length, 3);
});

test('requires one unambiguous final total in rupees', () => {
  assert.equal(readReceipt([['Items', '₹499.00'], ['Total before tax', '₹519.00']]), null);
  assert.equal(readReceipt([['Order Total', '₹549.00'], ['Grand Total', '₹559.00']]), null);
  assert.equal(readReceipt([['Order Total', '$25.00']]), null);
});

test('shows an actual total without guessing a missing item subtotal', () => {
  const receipt = readReceipt([
    ['Shipping', 'FREE'],
    ['Coupon discount', '−₹25.00'],
    ['Order Total', '₹1,00,249.50'],
  ]);
  assert.equal(receipt.total, 10024950);
  assert.equal(receipt.items, null);
  assert.equal(receipt.unexplained, null);
  assert.deepEqual(receipt.adjustments.map(row => row.amount), [0, -2500]);
});
