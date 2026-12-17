import { normalizePhone, telHref, validateCard, buildShareText } from './card.js';
const form=document.querySelector('#cardForm'), errors=document.querySelector('#errors'), preview=document.querySelector('#preview'), previewBody=document.querySelector('#previewBody'), key='emergency-info-card-v1';
function readCard(){return {name:form.name.value.trim(),bloodGroup:form.bloodGroup.value,allergies:form.allergies.value.trim(),medicalNotes:form.medicalNotes.value.trim(),primaryContact:{name:form.primaryName.value.trim(),relation:form.primaryRelation.value.trim(),phone:normalizePhone(form.primaryPhone.value)},secondaryContact:{name:form.secondaryName.value.trim(),relation:form.secondaryRelation.value.trim(),phone:normalizePhone(form.secondaryPhone.value)}}}
function setCard(c){form.name.value=c.name||'';form.bloodGroup.value=c.bloodGroup||'';form.allergies.value=c.allergies||'';form.medicalNotes.value=c.medicalNotes||'';form.primaryName.value=c.primaryContact?.name||'';form.primaryRelation.value=c.primaryContact?.relation||'';form.primaryPhone.value=c.primaryContact?.phone||'';form.secondaryName.value=c.secondaryContact?.name||'';form.secondaryRelation.value=c.secondaryContact?.relation||'';form.secondaryPhone.value=c.secondaryContact?.phone||''}
function esc(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]))}
// A phone number as a link you can tap to dial, so nobody has to copy digits
// out of a screen in a hurry.
function phoneCell(contact){
  const href=telHref(contact?.phone);
  if(!href)return esc(contact?.phone||'—');
  const who=contact?.name?('Call '+contact.name):'Call this number';
  return '<a class="call" href="'+esc(href)+'" aria-label="'+esc(who)+'">'+esc(contact.phone)+'</a>';
}
function render(c){
  const rows=[
    ['Name',esc(c.name)],
    ['Blood group',esc(c.bloodGroup)],
    ['Allergies',esc(c.allergies||'None known')],
    ['Medical notes',esc(c.medicalNotes||'None')],
    ['Primary contact',esc((c.primaryContact.name+' '+(c.primaryContact.relation||'')).trim())],
    ['Phone',phoneCell(c.primaryContact)],
    ['Secondary contact',esc(c.secondaryContact.name||'Not added')],
    ['Phone',phoneCell(c.secondaryContact)]
  ];
  previewBody.innerHTML=rows.map(r=>'<div class="row"><span>'+r[0]+'</span><strong>'+r[1]+'</strong></div>').join('');
  preview.hidden=false;
}
function save(){const c=readCard(),e=validateCard(c);if(e.length){errors.hidden=false;errors.textContent=e.join(' • ');return null}errors.hidden=true;localStorage.setItem(key,JSON.stringify(c));render(c);return c}
form.addEventListener('submit',e=>{e.preventDefault();save()});
document.querySelector('#clearBtn').addEventListener('click',()=>{localStorage.removeItem(key);form.reset();preview.hidden=true;errors.hidden=true});
document.querySelector('#shareBtn').addEventListener('click',async()=>{const c=save();if(!c)return;const text=buildShareText(c);if(navigator.share)await navigator.share({title:'Emergency Info',text});else{await navigator.clipboard.writeText(text);alert('Emergency summary copied')}});
document.querySelector('#printBtn').addEventListener('click',()=>window.print());
const saved=localStorage.getItem(key);if(saved){try{const c=JSON.parse(saved);setCard(c);render(c)}catch{localStorage.removeItem(key)}}
