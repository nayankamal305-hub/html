import {estimateBill, averageDailyUsage} from "./logic.mjs";
const KEY = "metermate-readings-v1";
const $ = id => document.getElementById(id);
const state = { readings: JSON.parse(localStorage.getItem(KEY) || "[]") };
const slabs = [{to:100,rate:3},{to:200,rate:5},{to:Infinity,rate:7}];
const money = n => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2}).format(n);
const esc = text => String(text).replace(/[&<>]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
function save(){ localStorage.setItem(KEY, JSON.stringify(state.readings)); render(); }
function render(){
  $("countMetric").textContent = state.readings.length;
  $("avgMetric").textContent = averageDailyUsage(state.readings) + " units/day";
  const latest = [...state.readings].sort((a,b)=>new Date(b.date)-new Date(a.date))[0];
  $("latestMetric").textContent = latest ? latest.value + " units" : "—";
  $("historyHint").textContent = state.readings.length ? state.readings.length + " saved locally." : "No readings yet.";
  const box = $("history"); box.innerHTML = "";
  if (!state.readings.length){ box.innerHTML = '<div class="empty">Add your first reading to start a history.</div>'; return; }
  [...state.readings].sort((a,b)=>new Date(b.date)-new Date(a.date)).forEach(r => {
    const item = document.createElement("div");
    item.className = "history-item";
    item.innerHTML = '<div><strong>'+esc(r.name)+' · '+r.value+' units</strong><small>'+r.date+(r.note?' · '+esc(r.note):'')+'</small></div><div class="history-actions"><button class="icon-btn" data-delete="'+r.id+'">Delete</button></div>';
    box.appendChild(item);
  });
  box.querySelectorAll("[data-delete]").forEach(btn => btn.onclick = () => { state.readings = state.readings.filter(r => r.id !== btn.dataset.delete); save(); });
}
function renderSlabs(){
  $("slabList").innerHTML = slabs.map((s,i)=>'<div class="slab-row"><label>'+(i===0?"0–100":i===1?"101–200":"201+")+' units<input data-rate="'+i+'" type="number" min="0" step="0.01" value="'+s.rate+'"></label><label>Rate per unit<input data-rate="'+i+'" type="number" min="0" step="0.01" value="'+s.rate+'"></label></div>').join("");
}
function updateEstimate(){
  const p=Number($("prevValue").value), c=Number($("currValue").value);
  if(!Number.isFinite(p)||!Number.isFinite(c)||!$("prevValue").value||!$("currValue").value){$("estimate").innerHTML="<span>Enter readings to calculate.</span>";return;}
  const custom = slabs.map((s,i)=>({...s,rate:Number(document.querySelectorAll('[data-rate="'+i+'"]').at(-1)?.value||s.rate)}));
  const e = estimateBill({previous:p,current:c,fixedCharge:Number($("fixedCharge").value||0),slabs:custom});
  $("estimate").innerHTML="<span>"+e.units+" units used</span><strong>"+money(e.total)+"</strong><small>Energy "+money(e.energy)+" + fixed charge "+money(e.fixed)+"</small>";
}
$("readingDate").value = new Date().toISOString().slice(0,10);
$("readingForm").onsubmit = e => {
  e.preventDefault();
  const name=$("meterName").value.trim(), date=$("readingDate").value, value=Number($("readingValue").value);
  if(!name||!date||!Number.isFinite(value)||value<0){$("formMsg").textContent="Enter a name, date, and valid non-negative reading.";return;}
  state.readings.push({id:crypto.randomUUID(),name,date,value,note:$("readingNote").value.trim()});
  save(); e.target.reset(); $("readingDate").value=new Date().toISOString().slice(0,10);
  $("formMsg").textContent="Reading saved on this device."; setTimeout(()=>$("formMsg").textContent="",2400);
};
["prevValue","currValue","fixedCharge"].forEach(id=>$(id).addEventListener("input",updateEstimate));
$("slabList").addEventListener("input",updateEstimate);
$("clearBtn").onclick=()=>{if(confirm("Delete all local readings?")){state.readings=[];save();}};
$("exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify(state.readings,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="metermate-backup.json";a.click();URL.revokeObjectURL(a.href);};
renderSlabs(); render();