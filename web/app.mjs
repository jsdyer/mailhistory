import {$,el,link,format,date,optionList,filterList,choose,download,setHash} from './ui.mjs'
import {amount,available,capacity,encodedBytes,evaluate,select} from './model.mjs'
const d=await fetch('./quotas.json').then(r=>r.json())
const rows=d.records.slice().sort((a,b)=>a.date.localeCompare(b.date))
const volume=n=>n===null?'—':n>=1000?format(n/1000,6)+' GB':format(n,6)+' MB'
const title=r=>r.provider+' · '+r.title
const sides=['a','b']
let pair
function calculate(){
  const kb=amount($('size').value,.001,1e9)
  const reserve=amount($('reserve').value,0,Number($('reserve').max))
  const mb=pair.map(r=>available(r,reserve))
  const maximum=Math.max(...mb,0)
  sides.forEach((key,i)=>{
    const n=capacity(mb[i],kb)
    $('value'+key).textContent=volume(mb[i])
    $('bar'+key).style.width=(maximum?100*mb[i]/maximum:0)+'%'
    $('estimate'+key).textContent=n===null?'Check the size below':format(n)+(n===1?' message':' messages')
  })
  let summary
  if(mb.includes(null))summary='Enter shared usage between 0 and '+$('reserve').max+' GB.'
  else if(kb===null)summary='Enter a positive stored message size from 0.001 to 1,000,000,000 kB.'
  else if(!Math.min(...mb))summary='No room remains in at least one mailbox. Lower the reserved space to compare.'
  else if(mb[0]===mb[1])summary='These two mailboxes have the same available storage.'
  else {
    const [x,y]=mb[0]>mb[1]?[0,1]:[1,0]
    summary=title(pair[x])+' has '+format(mb[x]/mb[y],3)+' times as much available space as '+title(pair[y])+'.'
  }
  $('summary').textContent=summary
}
function compare(ids,fromRow=false){
  const selected=choose(ids,rows,d.pair)
  pair=selected.map(id=>rows.find(r=>r.id===id))
  const shared=pair.find(r=>r.shared)
  $('pool').hidden=!shared
  $('reserve').max=shared?String(shared.mb/1000):'15'
  for(const [i,k] of sides.entries()){
    const r=pair[i]
    $(k).value=r.id
    $('title'+k).textContent=title(r)
    $('note'+k).textContent=r.note
    $('source'+k).textContent=r.tier+' · '+date(r.date)+' ↗'
    $('source'+k).href=r.source
  }
  const hash='compare='+selected.join(',')
  $('perma').href='#'+hash
  setHash(hash)
  calculate()
  if(fromRow){$('compare').scrollIntoView({block:'start'});$('a').focus({preventScroll:true})}
}
for(const k of sides){
  optionList($(k),rows.map(r=>[r.id,r.date.slice(0,4)+' · '+title(r)+' · '+volume(r.mb)]))
  $(k).onchange=()=>compare(sides.map(id=>$(id).value))
}
$('size').oninput=$('reserve').oninput=calculate
for(const b of document.querySelectorAll('[data-kb]')){
  b.onclick=()=>{$('size').value=b.dataset.kb;calculate()}
}
$('reset').onclick=()=>{$('size').value=50;$('reserve').value=0;compare(d.pair)}
$('shared').onclick=()=>{$('reserve').value=7;compare(['gmail-ten','gmail-pool'])}
$('upgrade').onclick=()=>compare(['hot-before','hot-upgrade'])
$('fast').onclick=()=>compare(['fast-enh04','fast-enh13'])
function check(){
  const file=amount($('file').value,.000001,1e6)
  const bytes=Math.round(file*1e6)
  const encode=$('encoded').checked
  $('fileStatus').textContent=file===null?'Enter a file size between one byte and 1,000,000 MB.':
    'Raw file '+format(bytes)+' bytes · '+(encode?'Base64 estimate '+format(encodedBytes(bytes))+' bytes':'Using raw size only')+'. No headers or other message content included.'
  $('limits').replaceChildren(...d.attachments.map(r=>{
    const div=el('div',undefined,'limit')
    const brand=el('span',r.scope)
    brand.prepend(el('b',r.title))
    const verdict=file===null?'Check size':evaluate(r,bytes,encode)
    div.append(brand,el('span',r.amount+' '+r.unit),link(date(r.date),r.source),el('strong',verdict,verdict==='Below limit'?'below':'over'))
    return div
  }))
}
$('file').oninput=$('encoded').onchange=check
filterList($('provider'),rows.map(r=>r.provider),'Every provider')
filterList($('tier'),rows.map(r=>r.tier),'Every type')
function list(){
  const visible=select(rows,$('query').value,$('provider').value,$('tier').value)
  $('count').textContent=visible.length+' of '+rows.length+' offers'
  $('list').replaceChildren(...visible.map(r=>{
    const div=el('div',undefined,'record')
    const controls=el('span',undefined,'tools')
    for(const [i,k] of sides.entries()){
      const b=el('button','Set '+k.toUpperCase())
      b.setAttribute('aria-label','Set '+k.toUpperCase()+' to '+title(r)+' '+r.date)
      b.onclick=()=>compare(pair.map((item,j)=>i===j?r.id:item.id),true)
      controls.append(b)
    }
    div.append(el('b',title(r)),el('span',volume(r.mb)+' · '+r.tier),link(date(r.date),r.source),controls)
    return div
  }))
  if(!visible.length)$('list').append(el('p','No match. Clear your filters and try a shorter name.','explain'))
  $('list').scrollTop=0
  const fields=['date','provider','title','tier','mb','shared','note','source']
  download($('csv'),'mailbox-history',fields,visible.map(r=>fields.map(field=>r[field])))
}
$('query').oninput=$('provider').onchange=$('tier').onchange=list
$('clear').onclick=()=>{$('query').value=$('provider').value=$('tier').value='';list()}
function route(){compare(new URLSearchParams(location.hash.slice(1)).get('compare')?.split(','))}
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#compare='))route()})
route();list();check()
document.body.dataset.ready='true'
