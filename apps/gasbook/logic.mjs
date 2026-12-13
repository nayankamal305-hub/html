export function toNumber(value){const n=Number(value);return Number.isFinite(n)?n:0}
export function nextDueDate(refillDate, intervalDays){const d=new Date(refillDate+'T00:00:00');if(Number.isNaN(d.getTime()))return '';d.setDate(d.getDate()+Math.max(1,Math.floor(toNumber(intervalDays)||30)));return d.toISOString().slice(0,10)}
export function daysUntil(date,today=new Date()){const d=new Date(date+'T00:00:00');const t=new Date(today);d.setHours(0,0,0,0);t.setHours(0,0,0,0);return Math.ceil((d-t)/86400000)}
export function statusFor(date,today=new Date()){const days=daysUntil(date,today);return days<0?'overdue':days<=3?'due-soon':'upcoming'}
export function totalSpent(rows){return rows.reduce((s,r)=>s+toNumber(r.cost),0)}
export function avgInterval(rows){const sorted=[...rows].filter(r=>r.refillDate).sort((a,b)=>a.refillDate.localeCompare(b.refillDate));if(sorted.length<2)return 0;let sum=0;for(let i=1;i<sorted.length;i++){const a=new Date(sorted[i-1].refillDate),b=new Date(sorted[i].refillDate);sum+=(b-a)/86400000}return Math.round(sum/(sorted.length-1))}
export function searchRows(rows,q){const query=(q||'').trim().toLowerCase();if(!query)return rows;return rows.filter(r=>[r.cylinder,r.supplier,r.note].some(v=>String(v||'').toLowerCase().includes(query)))}
