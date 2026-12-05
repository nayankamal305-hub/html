const assert=require('assert'); const {nextOccurrence,sortReminders,summary}=require('./logic');
const now=new Date('2026-12-05T09:00:00');
const daily={name:'Tank',date:'2026-12-05',time:'08:00',repeat:'daily',priority:'high'};
const weekly={name:'Pump',date:'2026-12-06',time:'10:00',repeat:'weekly',priority:'normal'};
assert(nextOccurrence(daily,now)>now); assert(nextOccurrence(daily,now).getDate()===6);
assert(sortReminders([weekly,daily],now)[0].name==='Tank');
assert(summary([daily,weekly],now).high===1 && summary([daily,weekly],now).total===2);
console.log('4 water reminder checks passed');