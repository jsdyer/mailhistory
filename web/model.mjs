export function amount(value, min, max){
  const n=Number(value)
  return String(value).trim()&&Number.isFinite(n)&&n>=min&&n<=max?n:null
}
export function available(row,reservedGB){
  if(!row.shared)return row.mb
  if(reservedGB===null||reservedGB<0||reservedGB*1000>row.mb)return null
  return Math.round((row.mb-reservedGB*1000)*1e6)/1e6
}
export function capacity(mb,kb){
  if(mb===null||!Number.isFinite(kb)||kb<=0)return null
  return Math.floor(Math.round(mb*1e6)/Math.round(kb*1000))
}
export const encodedBytes=bytes=>Math.ceil(bytes/3)*4
export const maxBytes=r=>r.amount*(r.unit==='MiB'?1048576:1e6)
export function evaluate(row,bytes,encoding){
  const used=encoding&&row.scope==='Whole incoming message'?encodedBytes(bytes):bytes
  return used>maxBytes(row)?'Over limit':used===maxBytes(row)?'At limit':'Below limit'
}
export function select(data,q,provider,tier){
  return data.filter(r=>(!provider||r.provider===provider)&&(!tier||tier===r.tier)&&
   [r.date,r.note,r.title,r.provider].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
}
