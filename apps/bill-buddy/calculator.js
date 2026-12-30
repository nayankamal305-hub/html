// Splitting a bill between people.
//
// The money is worked out in paise (whole rupees times 100) so the shares add
// back up to the bill exactly. A plain divide gives 100 / 3 = 33.333333 each,
// which shows as three rows of ₹33.33 and a total of ₹99.99 on the page.

function toPaise(value) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

function fromPaise(paise) {
  return paise / 100;
}

// Split a paise amount as evenly as possible; the leftover paise go to the
// first people in the list, one each, so nothing is lost.
function splitEvenly(totalPaise, count) {
  const base = Math.floor(totalPaise / count);
  let leftover = totalPaise - base * count;
  const parts = [];
  for (let i = 0; i < count; i += 1) {
    const extra = leftover > 0 ? 1 : 0;
    if (extra) leftover -= 1;
    parts.push(base + extra);
  }
  return parts;
}

// Split a paise amount in proportion to units, using the largest remainder
// method so the parts still add up to the whole.
function splitByUnits(totalPaise, units) {
  const totalUnits = units.reduce((sum, u) => sum + u, 0);
  const exact = units.map((u) => (totalPaise * u) / totalUnits);
  const parts = exact.map((value) => Math.floor(value));
  let leftover = totalPaise - parts.reduce((sum, p) => sum + p, 0);
  const byRemainder = exact
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder);
  let cursor = 0;
  while (leftover > 0) {
    parts[byRemainder[cursor % byRemainder.length].index] += 1;
    leftover -= 1;
    cursor += 1;
  }
  return parts;
}

export function calculateShares({ bill, fixed, method, people }) {
  if (!bill || people.length === 0) return { message: 'बिल और लोग भरें।', rows: [] };

  const billPaise = Math.max(0, toPaise(bill));
  // Fixed costs cannot be more than the bill itself; anything over it is
  // ignored instead of pushing the shares past the total.
  const fixedPaise = Math.min(Math.max(0, toPaise(fixed)), billPaise);
  const variablePaise = billPaise - fixedPaise;
  const names = people.map((p) => p.name || 'बिना नाम');

  if (method === 'units') {
    const units = people.map((p) => Math.max(0, Number(p.units) || 0));
    const totalUnits = units.reduce((sum, u) => sum + u, 0);
    if (!totalUnits) return { message: 'यूनिट mode में कम-से-कम एक यूनिट भरें।', rows: [] };
    const fixedParts = splitEvenly(fixedPaise, people.length);
    const variableParts = splitByUnits(variablePaise, units);
    return {
      message: `कुल ${totalUnits} यूनिट के आधार पर बाँटा गया।`,
      rows: names.map((name, i) => ({ name, amount: fromPaise(fixedParts[i] + variableParts[i]) }))
    };
  }

  const parts = splitEvenly(billPaise, people.length);
  return {
    message: `बराबर ${people.length} हिस्सों में बाँटा गया।`,
    rows: names.map((name, i) => ({ name, amount: fromPaise(parts[i]) }))
  };
}

export function formatCurrency(n) {
  return new Intl.NumberFormat('hi-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n);
}
