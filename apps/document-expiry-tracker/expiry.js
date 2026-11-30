export function daysUntil(dateString, today = new Date()) {
  const target = new Date(`${dateString}T00:00:00`);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.ceil((target - start) / 86400000);
}

export function statusFor(days) {
  if (days < 0) return 'expired';
  if (days <= 30) return 'urgent';
  if (days <= 90) return 'soon';
  return 'valid';
}

export function sortDocuments(docs, today = new Date()) {
  return [...docs].sort((a, b) => daysUntil(a.expiry, today) - daysUntil(b.expiry, today));
}

export function summary(docs, today = new Date()) {
  return docs.reduce((acc, doc) => {
    const status = statusFor(daysUntil(doc.expiry, today));
    acc.total += 1;
    acc[status] += 1;
    return acc;
  }, { total: 0, expired: 0, urgent: 0, soon: 0, valid: 0 });
}