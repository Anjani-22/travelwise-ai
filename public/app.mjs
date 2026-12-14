import {rank} from './planner.mjs'
const $=id=>document.getElementById(id)
const results=$('results')
const clear=()=>results.replaceChildren()
$('trip').oninput=clear
function add(){
  clear()
  const row=$('row').content.firstElementChild.cloneNode(true)
  row.querySelector('button').onclick=()=>{row.remove();clear()}
  $('legs').append(row)
}
$('add').onclick=add
add()
$('trip').onsubmit=e=>{
  e.preventDefault()
  clear()
  const f=new FormData(e.target)
  const get=k=>f.get(k).trim()
  const from=get('origin'), to=get('destination'), day=get('returnDay')
  if(!from||!to||from.toLowerCase()===to.toLowerCase()) return results.textContent='Enter two different cities.'
  if(+get('start')>=+get('end')) return results.textContent='Work must end after it starts.'
  const legs=Array.from($('legs').children,(row,i)=>{
    const v=k=>row.querySelector('[name='+k+']').value
    return {name:'#'+(i+1)+' '+v('mode'),back:v('direction')==='Return',depart:v('depart'),arrive:v('arrive'),fare:+v('fare'),shared:+v('shared')}
  })
  if(!day&&legs.some(l=>l.back)) return results.textContent='Enter a return date or remove return options.'
  if(day&&!legs.some(l=>l.back)) return results.textContent='Add a return option.'
  try{
    const list=rank(legs,+get('people'),Number(get('budget')||Infinity),get('deadline'),+get('start'),+get('end'),!!day,day,+get('rate'))
    if(!list.length) results.textContent='No matching trip. Check options, budget, deadline and return date.'
    list.forEach(({out,back,cost,minutes},i)=>{
      const card=document.createElement('article')
      const title=document.createElement('h3')
      title.textContent=(i?'Option '+(i+1):'Best match')+' · ₹'+cost.toLocaleString('en-IN')+' total · '+Math.floor(minutes/60)+'h '+minutes%60+'m work missed'
      card.append(title)
      for(const l of [out,back].filter(Boolean)){
        const p=document.createElement('p')
        p.textContent=(l.back?to+' → '+from:from+' → '+to)+' · '+l.name+' · '+l.depart.replace('T',' ')+' → '+l.arrive.replace('T',' ')+' · ₹'+l.cost.toLocaleString('en-IN')
        card.append(p)
      }
      results.append(card)
    })
  }catch(error){results.textContent=error.message}
  results.scrollIntoView()
}
