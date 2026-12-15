import assert from 'node:assert/strict';
import {normalizeTrip,totalSpend,averageFare,filterTrips,monthTotal} from './logic.mjs';
const data=[normalizeTrip({id:'1',date:'2026-12-15',mode:'Auto',from:'Hostel',to:'College',fare:40,trips:2,note:'morning'}),normalizeTrip({id:'2',date:'2026-12-14',mode:'Metro',from:'College',to:'Home',fare:25,trips:1})];
assert.equal(data[0].fare,40); assert.equal(totalSpend(data),105); assert.equal(averageFare(data),35); assert.equal(filterTrips(data,'metro').length,1); assert.equal(monthTotal(data,'2026-12'),105); console.log('5 AutoFare checks passed');