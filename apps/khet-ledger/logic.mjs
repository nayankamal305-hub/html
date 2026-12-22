export const CATEGORIES = ['Seeds', 'Fertilizer', 'Pesticide', 'Labour', 'Irrigation', 'Machinery', 'Transport', 'Other'];
export function normalizeEntry(input) {
  const crop = String(input.crop ?? '').trim().slice(0, 60);
  const category = CATEGORIES.includes(input.category) ? input.category : 'Other';
  const date = String(input.date ?? '');
  const amount = Number(input.amount);
  const acres = input.acres === '' || input.acres == null ? null : Number(input.acres);
  if (!crop) throw new Error('Enter a crop name.');
  const parsedDate = new Date(`${date}T00:00:00`);
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(date) || Number.isNaN(parsedDate.getTime()) || parsedDate.toLocaleDateString('en-CA') !== date) throw new Error('Choose a valid date.');
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000) throw new Error('Enter an amount greater than zero.');
  if (acres !== null && (!Number.isFinite(acres) || acres <= 0 || acres > 100000)) throw new Error('Enter valid land area in acres.');
  return { id: String(input.id || `${Date.now()}-${Math.random().toString(36).slice(2)}`), crop, category, date, amount: Math.round(amount * 100) / 100, acres, note: String(input.note ?? '').trim().slice(0, 240) };
}
export function summarize(entries, crop = '') {
  const selected = crop ? entries.filter(e => e.crop.toLocaleLowerCase() === crop.toLocaleLowerCase()) : entries;
  const total = selected.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const cropAreas = new Map();
  for (const entry of selected) {
    if (Number.isFinite(entry.acres) && entry.acres > 0) cropAreas.set(entry.crop, Math.max(cropAreas.get(entry.crop) || 0, entry.acres));
  }
  const area = [...cropAreas.values()].reduce((sum, acres) => sum + acres, 0);
  const byCategory = Object.fromEntries(CATEGORIES.map(c => [c, selected.filter(e => e.category === c).reduce((s, e) => s + e.amount, 0)]));
  return { total: Math.round(total * 100) / 100, count: selected.length, area, perAcre: area > 0 ? Math.round(total / area * 100) / 100 : null, byCategory };
}
export function filterEntries(entries, query) {
  const q = String(query ?? '').trim().toLocaleLowerCase();
  if (!q) return [...entries];
  return entries.filter(e => [e.crop, e.category, e.note, e.date].some(v => String(v ?? '').toLocaleLowerCase().includes(q)));
}
export function csvEscape(value) { return `"${String(value ?? '').replaceAll('"', '""')}"`; }
