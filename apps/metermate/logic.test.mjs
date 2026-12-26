import assert from "node:assert/strict"; import {normalizeReading,unitsUsed,slabCharge,estimateBill,averageDailyUsage,replaceReading} from "./logic.mjs"; assert.equal(normalizeReading("12.345"),12.35); assert.equal(unitsUsed(100,125),25); assert.equal(slabCharge(150,[{to:100,rate:3},{to:200,rate:5},{to:Infinity,rate:7}]),550); assert.deepEqual(estimateBill({previous:100,current:150,fixedCharge:50,slabs:[{to:100,rate:3},{to:200,rate:5},{to:Infinity,rate:7}]}),{units:50,energy:150,fixed:50,total:200}); assert.equal(averageDailyUsage([{date:"2026-12-01",value:100},{date:"2026-12-11",value:150}]),5); 
// editing a reading
const list=[{id:"a",name:"Home",date:"2026-12-01",value:100},{id:"b",name:"Home",date:"2026-12-11",value:150}];
const edited=replaceReading(list,"a",{id:"a",name:"Home",date:"2026-12-01",value:120});
assert.equal(edited[0].value,120);
assert.equal(edited[1].value,150);
assert.equal(list[0].value,100,"the saved list is not mutated");
assert.deepEqual(replaceReading(list,"gone",{id:"gone"}),list,"an unknown id changes nothing");
assert.equal(averageDailyUsage(edited),3,"30 units over 10 days");
console.log("9 metermate checks passed");