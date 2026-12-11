const ink = '#17312d';
const formatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
});

function money(amount, signed = false) {
  return (signed && amount > 0 ? '+' : '') + formatter.format(amount / 100);
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const styles = [
  ':host { all: initial; position: fixed; z-index: 2147483647; bottom: 20px; right: 20px; width: min(350px, calc(100vw - 40px)); }',
  '*, *::before, *::after { box-sizing: border-box; }',
  'aside { font: 14px/1.45 system-ui, sans-serif; background: #fbfaf6; color: ' + ink + '; border: 1px solid #b1c6bc; box-shadow: 0 12px 38px #1029232e; border-radius: 14px; overflow: hidden; }',
  'header { display: flex; align-items: center; justify-content: space-between; padding: 9px 14px 9px 17px; gap: 8px; background: #193d35; color: #fff; }',
  'h2 { font: inherit; font-weight: 700; margin: 0; }',
  'button { font: inherit; font-weight: 600; color: inherit; background: transparent; border: 1px solid #8faea1; border-radius: 7px; padding: 5px 9px; cursor: pointer; }',
  'button:hover { background: #ffffff1a; }',
  'button:focus-visible { outline: 2px solid #ffdb8b; outline-offset: 2px; }',
  '.body { padding: 16px 17px; max-height: min(56vh, 450px); overflow-y: auto; }',
  '.body[hidden] { display: none; }',
  'p, dl, dd { margin: 0; }',
  '.muted { font-size: 12px; color: #455951; }',
  '.total { font-size: 31px; line-height: 1.15; font-weight: 760; margin: 3px 0 5px; font-variant-numeric: tabular-nums; }',
  'dl { margin: 12px 0 0; border-top: 1px solid #d5ded8; }',
  '.row { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 6px 0; border-bottom: 1px solid #e4e7df; }',
  'dd { white-space: nowrap; font-weight: 650; font-variant-numeric: tabular-nums; }',
  '.unexplained { color: #854100; }',
  '.note { margin-top: 10px; }',
  '@media (max-width: 600px) { :host { bottom: 10px; right: 10px; width: min(350px, calc(100vw - 20px)); } }',
].join('\n');

export function createPanel() {
  const host = element('div');
  const root = host.attachShadow({ mode: 'open' });
  const shell = element('aside');
  shell.setAttribute('aria-label', 'Checkout Lens');
  const header = element('header');
  const toggle = element('button', null, 'Hide');
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'true');
  toggle.setAttribute('aria-controls', 'receipt');
  toggle.setAttribute('aria-label', 'Collapse receipt');
  const body = element('div', 'body');
  body.id = 'receipt';
  toggle.addEventListener('click', () => {
    body.hidden = !body.hidden;
    toggle.textContent = body.hidden ? 'Show' : 'Hide';
    toggle.setAttribute('aria-expanded', String(!body.hidden));
    toggle.setAttribute('aria-label', body.hidden ? 'Expand receipt' : 'Collapse receipt');
  });
  header.append(element('h2', null, 'Checkout Lens'), toggle);
  shell.append(header, body);
  root.append(element('style', null, styles), shell);

  function row(list, label, amount, signed = true, className = '') {
    const line = element('div', 'row ' + className);
    line.append(element('dt', null, label), element('dd', null, money(amount, signed)));
    list.append(line);
  }

  function render(receipt) {
    if (!receipt) {
      body.replaceChildren(element('p', null, 'No final order total found. Continue to the order summary to see the breakdown.'));
      return;
    }

    const { total, items, adjustments, difference, unexplained } = receipt;
    const caption = element('p', 'muted', 'Amazon India · Order summary');
    const displayedTotal = element('p', 'total', money(total));
    displayedTotal.setAttribute('aria-label', 'Checkout total ' + money(total));
    const summary = element('p', 'muted', difference === null
      ? 'Item subtotal unavailable'
      : difference === 0 ? 'Same as item subtotal' : money(difference, true) + ' vs item subtotal');
    const list = element('dl');
    if (items !== null) row(list, 'Item subtotal', items, false);
    for (const { label, amount } of adjustments) row(list, label, amount);
    if (unexplained) row(list, 'Unexplained difference', unexplained, true, 'unexplained');
    const note = element('p', 'muted note', unexplained
      ? 'The visible fee and discount rows do not fully explain this total.'
      : 'Amounts come from the visible checkout summary.');
    body.replaceChildren(caption, displayedTotal, summary, list, note);
  }

  return { host, render };
}
