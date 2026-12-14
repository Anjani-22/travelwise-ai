export function rank(legs, people, budget, deadline, start, end, round, returnDay, rate) {
  function workMinutes(a,b) {
    let total=0
    for(let d=Math.floor(a/86400000)*86400000;d<b;d+=86400000)
      total+=Math.max(0,Math.min(b,d+end*3600000)-Math.max(a,d+start*3600000))/60000
    return total
  }
  const time=s=>Date.parse(s+'Z') // Compare IST wall clocks on one uniform timeline
  const options=legs.map(l=>{
    const a=time(l.depart), b=time(l.arrive)
    if(!(b>a)) throw Error('Each arrival must follow its departure.')
    return {...l,a,b,cost:l.fare*people+l.shared,minutes:workMinutes(a,b)}
  })
  const returns=round?options.filter(l=>l.back && l.depart.startsWith(returnDay)):[null]
  const results=[]
  for(const out of options.filter(l=>!l.back && l.b<=time(deadline))){
    for(const back of returns){
      if(back && back.a<=out.b) continue
      const cost=out.cost+(back?.cost||0)
      const minutes=out.minutes+(back?.minutes||0)
      if(cost<=budget) results.push({out,back,cost,minutes,score:cost+rate*minutes/60})
    }
  }
  return results.sort((a,b)=>a.score-b.score||a.cost-b.cost||a.minutes-b.minutes)
}
