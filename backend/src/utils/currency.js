/**
 * Nigerian Naira (NGN / ₦) Reusable Currency Formatter
 * Used across the entire backend for standard formatting of financial figures.
 */

function formatNaira(amount) {
  const numericAmount = Number(amount) || 0;
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(numericAmount);
}

function parseNaira(currencyString) {
  if (typeof currencyString === 'number') return currencyString;
  if (!currencyString) return 0;
  const clean = currencyString.toString().replace(/[^0-9.-]+/g, '');
  return parseFloat(clean) || 0;
}

module.exports = {
  formatNaira,
  parseNaira
};
