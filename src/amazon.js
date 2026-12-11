import { readReceipt } from './receipt.js';

const summaryIds = ['#orderSummary', '#order-summary', '#checkout-order-summary', '#subtotals-marketplace-table'];
const summaryHeading = /^(?:order summary|order totals?|payment summary|price details)$/i;

function text(element) {
  return (element?.innerText ?? '').trim().replace(/\s+/g, ' ');
}

function visible(element) {
  return element.getClientRects().length > 0 && getComputedStyle(element).visibility === 'visible';
}

function receiptIn(container) {
  const rows = [];
  for (const row of container.querySelectorAll('tr, [role="row"], .a-row, dt')) {
    if (!visible(row)) continue;
    if (row.matches('dt')) {
      const value = row.nextElementSibling;
      if (value?.matches('dd') && visible(value)) rows.push([text(row), text(value)]);
      continue;
    }

    // Amazon also uses ARIA grids and two-column display rows instead of tables.
    const children = Array.from(row.children).filter(visible);
    if (children.length === 2) rows.push(children.map(text));
  }
  return readReceipt(rows);
}

export function readAmazonCheckout(document) {
  for (const selector of summaryIds) {
    const container = document.querySelector(selector);
    const receipt = container && visible(container) && receiptIn(container);
    if (receipt) return receipt;
  }

  for (const heading of document.querySelectorAll('h1, h2, h3, h4, [role="heading"]')) {
    if (!visible(heading) || !summaryHeading.test(text(heading))) continue;
    let container = heading.parentElement;
    for (let depth = 0; container && !container.matches('main, body, html') && depth < 4; depth++) {
      const receipt = receiptIn(container);
      if (receipt) return receipt;
      container = container.parentElement;
    }
  }
  return null;
}
