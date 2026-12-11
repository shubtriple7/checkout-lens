# Checkout Lens

Checkout Lens is a Chrome extension that shows the amount Amazon India displays at checkout and which visible fees or discounts explain it.

![Checkout Lens showing an example subtotal, two fees, and the checkout total](docs/checkout-preview.png)

The screenshot uses a synthetic checkout fixture. The example shows ₹1,499.00 in items, ₹40.00 in delivery, and a ₹9.00 platform fee for a displayed total of ₹1,548.00.

## Try it in Chrome

This project includes a built copy in the local `dist` folder. To build from source, use Node.js 24 and run:

```sh
npm ci
npm run build
```

1. Open `chrome://extensions`, enable **Developer mode**, and select **Load unpacked**.
2. Choose this project's `dist` folder.
3. On Amazon India, proceed to checkout and stop at the order summary. Checkout Lens appears in the bottom-right corner.

The extension reads the displayed final total. It preserves the store's fee labels and flags any difference that the visible rows do not explain. If it cannot identify the final total, it shows an unavailable message. It reads the visible checkout markup on Amazon India checkout URLs only. It uses no server, storage, or network calls.

## Verify locally

```sh
npm test
npx playwright install chromium
npm run test:chrome
```

The browser test loads the actual unpacked extension in Chromium and serves a synthetic checkout at the matching URL. It checks attribution, live updates, collapsing the panel, and page scope. Signed-in Amazon checkout has not been verified, and the store may render different checkout layouts.

## References

- [Chrome content-script manifest](https://developer.chrome.com/docs/extensions/reference/manifest/content-scripts)
- [Amazon India's checkout walkthrough](https://www.youtube.com/watch?v=37P87hQDxpk)
