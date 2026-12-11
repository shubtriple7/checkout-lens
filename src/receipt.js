const totalLabels = /^(?:order total|grand total|total payable|amount payable|total amount payable)$/i;
const itemLabels = /^(?:items?(?: total| subtotal)?|merchandise subtotal)$/i;
const adjustmentLabels = /\b(?:delivery|shipping|handling|packaging|convenience|platform|fee|fees|charge|charges|tax|gst|discount|promotion|promotions|coupon|savings|credit|gift card|no rush)\b/i;
const deductionLabels = /\b(?:discount|promotion|promotions|coupon|savings|credit|gift card)\b/i;

function parseMoney(value) {
  const text = value.trim().replaceAll('\u2212', '-');
  if (/^free$/i.test(text)) return 0;
  const match = /^(-)?\s*(?:₹|INR|Rs\.?)\s*(-)?\s*(\d+(?:,\d{2,3})*)(?:\.(\d{1,2}))?$/i.exec(text);
  if (!match || (match[1] && match[2])) return null;
  const paise = Number(match[3].replaceAll(',', '')) * 100 + Number((match[4] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(paise) ? (match[1] || match[2] ? -paise : paise) : null;
}

export function readReceipt(rows) {
  const totals = new Set();
  const subtotals = new Set();
  const adjustments = [];
  for (const [rawLabel, value] of rows) {
    const label = rawLabel.trim().replace(/:\s*$/, '').trim();
    const parsed = parseMoney(value);
    if (parsed === null) continue;

    if (totalLabels.test(label) && parsed >= 0) {
      totals.add(parsed);
    } else if (itemLabels.test(label) && parsed >= 0) {
      subtotals.add(parsed);
    } else if (adjustmentLabels.test(label) && !/\b(?:subtotal|total)\b/i.test(label)) {
      const amount = deductionLabels.test(label) && parsed > 0 ? -parsed : parsed;
      adjustments.push({ label, amount });
    }
  }

  if (totals.size !== 1) return null;
  const [total] = totals;
  const items = subtotals.size === 1 ? [...subtotals][0] : null;
  const difference = items === null ? null : total - items;
  const explained = adjustments.reduce((sum, row) => sum + row.amount, 0);
  return { total, items, adjustments, difference, unexplained: difference === null ? null : difference - explained };
}
