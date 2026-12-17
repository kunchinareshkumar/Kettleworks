const toNumber = (text) => {
  const matches = String(text).replace(/,/g, '').match(/[$₹£€]\s?\d+(\.\d+)?/g);
  if (!matches) throw new Error(`No amount found in "${text}"`);
  return Number(matches[matches.length - 1].replace(/[^\d.]/g, ''));
};

const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

const priceWithPromo = (subtotal, { discountRate, gstRate }) => {
  const discount = round(subtotal * discountRate);
  const taxable = round(subtotal - discount);
  const gst = round(taxable * gstRate);
  return { discount, taxable, gst, total: round(taxable + gst) };
};

module.exports = { toNumber, round, priceWithPromo };
