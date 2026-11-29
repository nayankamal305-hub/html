export const STORAGE_KEY='token-queue-board-v1';
export function nextTokenNumber(items){return items.reduce((m,x)=>Math.max(m,x.number),0)+1}
export function addToken(items,{name='',service='',priority='normal',now=Date.now()}){return items.concat([{id:crypto.randomUUID(),number:nextTokenNumber(items),name:name.trim(),service:service.trim(),priority,createdAt:now,status:'waiting'}])}
export function callNext(items){const waiting=items.filter(x=>x.status==='waiting');if(!waiting.length)return {items:items,current:null};const chosen=waiting.slice().sort((a,b)=>a.priority===b.priority?a.createdAt-b.createdAt:(a.priority==='priority'?-1:1))[0];return {items:items.map(x=>x.id===chosen.id?Object.assign({},x,{status:'served',servedAt:Date.now()}):x),current:chosen}}
export function resetDay(){return []}
