import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { chromium } from 'playwright';

const profile = await mkdtemp(join(tmpdir(), 'checkout-lens-'));
const extension = resolve('dist');
let context;
try {
  context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium',
    headless: true,
    args: ['--disable-extensions-except=' + extension, '--load-extension=' + extension],
  });
  await context.route('**/*', route => route.request().url().startsWith('https://www.amazon.in/')
    ? route.fulfill({ path: 'tests/checkout.html', contentType: 'text/html; charset=utf-8' })
    : route.abort());
  const page = await context.newPage();
  await page.goto('https://www.amazon.in/checkout/test');
  const panel = page.getByRole('complementary', { name: 'Checkout Lens' });
  await panel.waitFor({ timeout: 4000 });
  assert.match(await panel.innerText(), /₹1,548\.00/);
  assert.match(await panel.innerText(), /Delivery\s+\+₹40\.00/);
  assert.match(await panel.innerText(), /Platform fee\s+\+₹9\.00/);
  assert.doesNotMatch(await panel.innerText(), /₹999/);
  async function capture(name) {
    const directory = process.env.CHECKOUT_LENS_SCREENSHOTS;
    if (directory) await panel.screenshot({ path: join(directory, name + '.png') });
  }
  await capture('checkout-preview');
  await page.locator('#total').evaluate(element => { element.textContent = '₹1,558.00'; });
  await panel.getByText('₹1,558.00', { exact: true }).waitFor();
  assert.match(await panel.innerText(), /Unexplained difference\s+\+₹10\.00/);
  await capture('checkout-unexplained');
  await panel.getByRole('button', { name: 'Collapse receipt' }).click();
  assert.equal(await panel.getByText('Delivery', { exact: true }).isVisible(), false);
  await capture('checkout-collapsed');
  await panel.getByRole('button', { name: 'Expand receipt' }).click();
  assert.equal(await panel.getByText('Delivery', { exact: true }).isVisible(), true);
  await page.goto('https://www.amazon.in/dp/off-checkout');
  assert.equal(await panel.count(), 0);
  console.log('Chrome extension receipt, checkout update, collapse and page scope verified.');
} finally {
  await context?.close();
  await rm(profile, { recursive: true, force: true });
}
