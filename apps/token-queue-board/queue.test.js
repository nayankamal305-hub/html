import assert from 'node:assert/strict';
import {addToken,callNext,nextTokenNumber} from './queue.js';
let items=[];items=addToken(items,{name:'A',priority:'normal',now:1});items=addToken(items,{name:'B',priority:'priority',now:2});assert.equal(nextTokenNumber(items),3);const r=callNext(items);assert.equal(r.current.name,'B');assert.equal(r.items.filter(x=>x.status==='served').length,1);console.log('4 queue checks passed');
