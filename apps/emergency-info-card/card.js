export function normalizePhone(value){return String(value||'').replace(/[^0-9+]/g,'').trim()}

// A phone number as something you can tap to dial. Empty when there are no
// digits, so a missing contact does not render a dead link.
export function telHref(value){
  const digits=normalizePhone(value).replace(/\+/g,'');
  if(!digits)return '';
  return 'tel:'+(String(value).trim().startsWith('+')?'+':'')+digits;
}

export function validateCard(card){const errors=[];if(!card.name?.trim())errors.push('Name is required');if(!card.bloodGroup?.trim())errors.push('Blood group is required');if(!card.primaryContact?.name?.trim())errors.push('Primary contact name is required');if(!normalizePhone(card.primaryContact?.phone))errors.push('Primary contact phone is required');return errors}

export function buildShareText(card){return ['EMERGENCY INFO','Name: '+(card.name||'-'),'Blood group: '+(card.bloodGroup||'-'),'Allergies: '+(card.allergies||'None known'),'Medical notes: '+(card.medicalNotes||'None'),'Primary contact: '+(card.primaryContact?.name||'-')+' ('+(card.primaryContact?.relation||'-')+')','Phone: '+(normalizePhone(card.primaryContact?.phone)||'-'),'Secondary contact: '+(card.secondaryContact?.name||'-'),'Phone: '+(normalizePhone(card.secondaryContact?.phone)||'-')].join('\n')}
