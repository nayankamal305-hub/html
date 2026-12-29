// Khata Lite money helpers: loading, filtering, totals and the CSV export.
// Kept separate from the page so the arithmetic can be tested on its own.
(function (global) {
  'use strict';

  var DATE = /^\d{4}-\d{2}-\d{2}$/;

  function validEntries(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (x) {
      return x &&
        typeof x.id === 'string' &&
        Number.isFinite(x.amount) &&
        ['income', 'expense'].indexOf(x.kind) !== -1 &&
        DATE.test(x.date);
    });
  }

  function filterByMonth(entries, month) {
    if (month === 'all') return entries.slice();
    return entries.filter(function (x) { return x.date.slice(0, 7) === month; });
  }

  // Newest day first. Two entries on the same day keep the order they were
  // entered (createdAt), so adding one does not reshuffle the day. Entries
  // saved before createdAt existed fall back to the id order.
  function sortNewest(rows) {
    return rows.slice().sort(function (a, b) {
      return b.date.localeCompare(a.date) ||
        (b.createdAt || 0) - (a.createdAt || 0) ||
        b.id.localeCompare(a.id);
    });
  }

  function toPaise(n) { return Math.round(Number(n) * 100); }

  function totals(rows) {
    var income = 0;
    var expense = 0;
    rows.forEach(function (x) {
      if (x.kind === 'income') income += toPaise(x.amount);
      else if (x.kind === 'expense') expense += toPaise(x.amount);
    });
    return { income: income / 100, expense: expense / 100, balance: (income - expense) / 100 };
  }

  function monthKeys(entries, currentMonth) {
    var seen = {};
    var keys = [];
    entries.forEach(function (x) {
      var key = x.date.slice(0, 7);
      if (!seen[key]) { seen[key] = true; keys.push(key); }
    });
    if (currentMonth && !seen[currentMonth]) keys.push(currentMonth);
    return keys.sort().reverse();
  }

  function csvCell(value) {
    return '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"';
  }

  function csv(entries) {
    var header = ['Date', 'Type', 'Category', 'Note', 'Amount INR'];
    var rows = entries.slice()
      .sort(function (a, b) { return a.date.localeCompare(b.date); })
      .map(function (x) { return [x.date, x.kind, x.category, x.note, x.amount]; });
    return [header].concat(rows)
      .map(function (row) { return row.map(csvCell).join(','); })
      .join('\r\n');
  }

  // Replace one entry in place; unknown ids leave the list untouched.
  function replaceEntry(entries, id, item) {
    var found = false;
    var next = entries.map(function (x) {
      if (x.id !== id) return x;
      found = true;
      return item;
    });
    return found ? next : entries.slice();
  }

  global.Khata = {
    replaceEntry: replaceEntry,
    validEntries: validEntries,
    filterByMonth: filterByMonth,
    sortNewest: sortNewest,
    totals: totals,
    monthKeys: monthKeys,
    csv: csv
  };
})(typeof window !== 'undefined' ? window : globalThis);
