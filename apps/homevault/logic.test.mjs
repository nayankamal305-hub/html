import assert from 'node:assert/strict'
import {daysUntil,warrantyStatus,filterItems,summarize} from './logic.mjs'
const today=new Date(2026,11,9)
assert.equal(daysUntil('2026-12-20',today),11)
assert.equal(warrantyStatus('2027-01-20',today),'active')
assert.equal(warrantyStatus('2026-12-25',today),'soon')
assert.equal(warrantyStatus('2026-12-01',today),'expired')
const items=[{name:'Fridge',category:'Appliance',location:'Kitchen',notes:'',warrantyDate:'2027-01-01',amount:'30000'},{name:'Laptop',category:'Electronics',location:'Desk',notes:'work',warrantyDate:'2026-11-01',amount:'60000'}]
assert.equal(filterItems(items,'kitchen','all',today).length,1)
assert.deepEqual(summarize(items,today),{total:2,active:1,soon:0,value:90000})
console.log('6 homevault checks passed')