function parseLocalDate(date,time){return new Date(date+'T'+time+':00');}
function nextOccurrence(item, now=new Date()){let d=parseLocalDate(item.date,item.time); if(item.repeat==='daily'){while(d<=now)d.setDate(d.getDate()+1)} else if(item.repeat==='weekly'){while(d<=now)d.setDate(d.getDate()+7)} return d}
function formatWhen(item, now=new Date()){const d=nextOccurrence(item,now); return d.toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})}
function sortReminders(items,now=new Date()){return [...items].sort((a,b)=>nextOccurrence(a,now)-nextOccurrence(b,now))}
function summary(items,now=new Date()){const sorted=sortReminders(items,now); return {total:items.length,high:items.filter(x=>x.priority==='high').length,next:sorted[0]||null}}
if(typeof module!=='undefined')module.exports={parseLocalDate,nextOccurrence,formatWhen,sortReminders,summary};