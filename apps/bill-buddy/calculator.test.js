import{strict as assert}from'node:assert';import{calculateShares}from'./calculator.js';
const total=rows=>Math.round(rows.reduce((s,r)=>s+r.amount,0)*100);
const a=calculateShares({bill:2400,fixed:0,method:'equal',people:[{name:'A'},{name:'B'}]});assert.equal(a.rows[0].amount,1200);
const b=calculateShares({bill:2400,fixed:300,method:'units',people:[{name:'A',units:100},{name:'B',units:200}]});assert.equal(b.rows[0].amount,850);assert.equal(b.rows[1].amount,1550);

// --- the shares always add back up to the bill ----------------------------
const three=calculateShares({bill:100,fixed:0,method:'equal',people:[{name:'A'},{name:'B'},{name:'C'}]});
assert.deepEqual(three.rows.map(r=>r.amount),[33.34,33.33,33.33],'the extra paise go to the first people');
assert.equal(total(three.rows),10000,'₹100 split three ways adds up to ₹100');

const cents=calculateShares({bill:0.02,fixed:0,method:'equal',people:[{name:'A'},{name:'B'},{name:'C'}]});
assert.equal(total(cents.rows),2,'two paise split three ways still adds up');

const seven=calculateShares({bill:999.99,fixed:0,method:'equal',people:Array.from({length:7},(_,i)=>({name:'P'+i}))});
assert.equal(total(seven.rows),99999,'a rupee-and-paise bill split seven ways adds up');

const units=calculateShares({bill:400,fixed:100,method:'units',people:[{name:'A',units:1},{name:'B',units:1},{name:'C',units:2}]});
assert.deepEqual(units.rows.map(r=>r.amount),[108.34,108.33,183.33],'fixed ₹100 spread evenly, ₹300 by units');
assert.equal(total(units.rows),40000,'units mode adds up to the bill');

const oddUnits=calculateShares({bill:100,fixed:0,method:'units',people:[{name:'A',units:1},{name:'B',units:1},{name:'C',units:1}]});
assert.equal(total(oddUnits.rows),10000,'a third of the bill does not get lost in units mode');

// --- fixed costs bigger than the bill -------------------------------------
const overFixed=calculateShares({bill:300,fixed:500,method:'units',people:[{name:'A',units:1},{name:'B',units:2}]});
assert.equal(total(overFixed.rows),30000,'fixed costs cannot push the shares past the bill');
assert.deepEqual(overFixed.rows.map(r=>r.amount),[150,150],'the bill itself becomes the fixed part');

// --- empty input ----------------------------------------------------------
assert.deepEqual(calculateShares({bill:0,fixed:0,method:'equal',people:[{name:'A'}]}),{message:'बिल और लोग भरें।',rows:[]});
assert.deepEqual(calculateShares({bill:100,fixed:0,method:'equal',people:[]}),{message:'बिल और लोग भरें।',rows:[]});
console.log('13 calculator tests passed')
