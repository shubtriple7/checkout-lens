# Checkout Lens

Checkout Lens is a Chrome extension that shows the amount Amazon India displays at checkout and which visible fees or discounts explain it.

## Demo

![Checkout Lens reads a displayed total, flags an unexplained change, and collapses the panel](docs/checkout-demo.gif)

These captures show the real extension running in Chromium on a simulated checkout. The first receipt shows ₹1,499.00 in items, ₹40.00 in delivery, and a ₹9.00 platform fee. Then the displayed total rises by ₹10.00 without a matching fee row, and the extension flags the difference.

| Fee breakdown | Unexplained difference |
| --- | --- |
| ![Checkout Lens showing the subtotal, delivery, platform fee, and displayed total](docs/checkout-preview.png) | ![Checkout Lens showing an additional unexplained difference of ten rupees](docs/checkout-unexplained.png) |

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
