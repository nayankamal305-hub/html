import assert from "node:assert/strict";
import {cleanPlan,expiryDate,daysLeft,status,summary,totalSpend} from "./logic.mjs";
const today=new Date(2026,11,9);
const p=cleanPlan({id:"1",name:"Daily Data",provider:"Jio",amount:"299",started:"2026-12-01",validity:28,autoRenew:true});
assert.equal(p.amount,299);assert.equal(expiryDate(p).toISOString().slice(0,10),"2026-12-29");assert.equal(daysLeft(p,today),20);assert.equal(status(p,today),"active");
const urgent=cleanPlan({id:"2",name:"Top-up",provider:"Airtel",amount:19,started:"2026-12-08",validity:3});assert.equal(status(urgent,today),"urgent");
const expired=cleanPlan({id:"3",name:"Old",provider:"Vi",amount:50,started:"2026-10-01",validity:10});assert.equal(status(expired,today),"expired");
assert.equal(totalSpend([p,urgent]),318);assert.deepEqual(summary([p,urgent,expired],today),{total:3,urgent:1,soon:0,expired:1,spend:368});
console.log("6 data-pack diary checks passed");