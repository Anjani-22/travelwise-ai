const day = 86400000
const time = value => Date.parse(value + 'Z') // Uniform IST wall clock

function overlap(a, b, start, end) {
  if (start == null || end == null) return 0
  const begin = Math.round(start * 60)
  const finish = Math.round(end * 60) + (end < start ? 1440 : 0)
  // Include the previous evening for shifts crossing midnight.
  function accumulated(t) {
    const minutes = t / 60000 - begin
    const days = Math.floor(minutes / 1440)
    const length = finish - begin
    return days * length + Math.min(minutes - days * 1440, length)
  }
  return accumulated(b) - accumulated(a)
}

export function rank(legs, people, budget, deadline, start, end, round, returnDay, rate, prefs = {}) {
  if (!Number.isSafeInteger(people) || people < 1) throw Error('Check passenger count.')
  const within = (leg, date) => !date ||
    Math.abs(Date.parse(leg.depart.slice(0, 10)) - Date.parse(date)) <= (prefs.flex || 0) * day
  const options = legs.map(leg => {
    const a = time(leg.depart)
    const b = time(leg.arrive)
    if (!(b > a)) throw Error('Each arrival must follow its departure.')
    const matches = Number(!!prefs.preferred && leg.mode === prefs.preferred) +
      Number(!!prefs.comfort && leg.level === prefs.comfort)
    return {
      ...leg, a, b, matches, cost: leg.fare * people + leg.shared,
      minutes: overlap(a, b, start, end),
      sleep: overlap(a, b, prefs.bed, prefs.wake)
    }
  })
  const returns = round ? options.filter(l => l.back && returnDay && within(l, returnDay)) : [null]
  const results = []
  for (const out of options) {
    if (out.back || !within(out, prefs.leave) || (deadline && out.b > time(deadline))) continue
    for (const back of returns) {
      if (back && back.a <= out.b) continue
      const cost = out.cost + (back?.cost || 0)
      const minutes = out.minutes + (back?.minutes || 0)
      const sleep = out.sleep + (back?.sleep || 0)
      const matches = out.matches + (back?.matches || 0)
      if (cost <= budget) results.push({out, back, cost, minutes, sleep, matches, score: cost + rate * minutes / 60})
    }
  }
  return results.sort((a, b) => a.score - b.score || b.matches - a.matches || a.cost - b.cost || a.minutes - b.minutes)
}
