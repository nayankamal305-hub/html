export function normalizeTrip(input){return {id:String(input.id||Date.now()),date:input.date||'',mode:String(input.mode||'Auto'),from:String(input.from||'').trim().slice(0,80),to:String(input.to||'').trim().slice(0,80),fare:Math.max(0,Math.round((Number(input.fare)||0)*100)/100),trips:Math.max(1,Math.floor(Number(input.trips)||1)),note:String(input.note||'').trim().slice(0,160)}}
export function totalSpend(trips){return Math.round(trips.reduce((s,t)=>s+t.fare*t.trips,0)*100)/100}
export function averageFare(trips){const n=trips.reduce((s,t)=>s+t.trips,0);return n?Math.round((totalSpend(trips)/n)*100)/100:0}
export function filterTrips(trips,q){const needle=String(q||'').trim().toLowerCase();return !needle?trips:trips.filter(t=>[t.mode,t.from,t.to,t.note].some(v=>String(v).toLowerCase().includes(needle)))}
export function monthTotal(trips,ym){return totalSpend(trips.filter(t=>String(t.date).startsWith(ym)))}
