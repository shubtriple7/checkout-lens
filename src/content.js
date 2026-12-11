import { readAmazonCheckout } from './amazon.js';
import { createPanel } from './panel.js';

const panel = createPanel();
let lastReceipt;
let scheduled = false;

function refresh() {
  scheduled = false;
  if (!panel.host.isConnected) document.body.append(panel.host);
  const receipt = readAmazonCheckout(document);
  const signature = JSON.stringify(receipt);
  if (signature === lastReceipt) return;
  lastReceipt = signature;
  panel.render(receipt);
}

const observer = new MutationObserver(() => {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(refresh);
});
refresh();
observer.observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true });
