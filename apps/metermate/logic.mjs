export function normalizeReading(value){const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.round(n*100)/100):0} export function unitsUsed(previous,current){return Math.max(0,normalizeReading(current)-normalizeReading(previous))} export function slabCharge(units,slabs){let remaining=Math.max(0,units),prev=0,total=0;for(const slab of slabs){const band=Math.min(remaining,slab.to===Infinity?remaining:slab.to-prev);if(band>0) total+=band*slab.rate;remaining-=band;prev=slab.to;if(remaining<=0) break}return Math.round(total*100)/100} export function estimateBill({previous,current,fixedCharge=0,slabs}){const units=unitsUsed(previous,current),energy=slabCharge(units,slabs),fixed=Math.max(0,Number(fixedCharge)||0);return{units,energy,fixed,total:Math.round((energy+fixed)*100)/100}} export function averageDailyUsage(readings){if(!Array.isArray(readings)||readings.length<2)return 0;const sorted=[...readings].sort((a,b)=>new Date(a.date)-new Date(b.date)),first=sorted[0],last=sorted.at(-1),days=Math.max(1,Math.round((new Date(last.date)-new Date(first.date))/86400000));return Math.round((unitsUsed(first.value,last.value)/days)*100)/100}

// Replace one saved reading, leaving the rest in order. An unknown id changes
// nothing, so a stale button cannot wipe a reading.
export function replaceReading(readings, id, reading){
  if(!Array.isArray(readings)) return [];
  const at = readings.findIndex(r => r.id === id);
  if(at === -1) return readings.slice();
  const next = readings.slice();
  next[at] = reading;
  return next;
}
