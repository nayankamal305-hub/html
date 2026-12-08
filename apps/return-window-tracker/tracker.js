export function daysLeft(purchaseDate, windowDays, today = new Date()) {
  const start = new Date(purchaseDate + "T00:00:00");
  const deadline = new Date(start);
  deadline.setDate(deadline.getDate() + Number(windowDays));
  const now = new Date(today);
  now.setHours(0,0,0,0);
  return Math.ceil((deadline - now) / 86400000);
}
export function getStatus(item, today = new Date()) {
  if (item.status === "returned" || item.status === "kept") return item.status;
  const d = daysLeft(item.purchaseDate, item.windowDays, today);
  if (d < 0) return "expired";
  if (d <= 2) return "urgent";
  return "open";
}
export function summary(items, today = new Date()) {
  return items.reduce((a, item) => { a[getStatus(item,today)] = (a[getStatus(item,today)]||0)+1; return a; }, {});
}
