import { rank } from './planner.mjs'

const $ = id => document.getElementById(id)
const form = $('trip')
const fields = form.elements
const results = $('results')
const rows = () => [...$('legs').children]
const clear = () => results.replaceChildren()
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date())
fields.leave.min = today
fields.returnDay.min = today
fields.leave.oninput = () => { fields.returnDay.min = fields.leave.value || today }
form.oninput = clear
form.addEventListener('invalid', event => {
  const panel = event.target.closest('details')
  if (panel) panel.open = true
}, true)

function setRound(round) {
  $('round').ariaPressed = String(round)
  $('single').ariaPressed = String(!round)
  $('returnLabel').hidden = fields.returnDay.disabled = !round
  clear()
}
$('single').onclick = () => setRound(false)
$('round').onclick = () => setRound(true)
$('swap').onclick = () => {
  const { origin, destination } = fields
  const previous = origin.value
  origin.value = destination.value
  destination.value = previous
  clear()
}

function add(back = false) {
  clear()
  const row = $('row').content.firstElementChild.cloneNode(true)
  row.querySelector('select').selectedIndex = Number(back)
  row.querySelector('button').onclick = () => {
    row.remove()
    clear()
  }
  for (const input of row.querySelectorAll('input[type=datetime-local]')) input.min = today + 'T00:00'
  row.querySelector('select').options[1].disabled = fields.returnDay.disabled
  $('legs').append(row)
  return row
}
$('add').onclick = () => add().querySelector('select').focus()

function showQuotes(active) {
  clear()
  $('plan').hidden = active
  $('quotes').hidden = !active
  for (const row of rows()) {
    const direction = row.querySelector('select')
    const unused = fields.returnDay.disabled && direction.value === 'Return'
    direction.options[1].disabled = fields.returnDay.disabled
    row.hidden = unused
    for (const input of row.querySelectorAll('input,select')) input.disabled = !active || unused
  }
  $(active ? 'edit' : 'round').focus()
  form.scrollIntoView({ block: 'start' })
}
$('edit').onclick = () => showQuotes(false)

function message(value) {
  results.textContent = value
  results.scrollIntoView({ block: 'nearest' })
}

form.onsubmit = event => {
  event.preventDefault()
  clear()
  const data = new FormData(form)
  const get = key => (data.get(key) || '').trim()
  const hour = key => {
    const [h, m] = get(key).split(':').map(Number)
    return h + m / 60
  }
  const from = get('origin')
  const to = get('destination')
  const day = get('returnDay')
  const leave = get('leave')
  if (!from || !to || from.toLowerCase() === to.toLowerCase()) return message('Enter two different cities.')
  if (hour('start') === hour('end')) return message('Choose different work start and end times.')
  if (hour('bed') === hour('wake')) return message('Choose different sleep and wake times.')
  if ($('quotes').hidden) {
    $('route').textContent = from + (day ? ' ↔ ' : ' → ') + to
    $('dates').textContent = leave + (day ? ' / ' + day : '') + ' · ± ' + get('flex') + ' days · Passengers ' + get('people')
    const has = direction => rows().some(row => row.querySelector('select').value === direction)
    if (!has('Outbound')) add()
    if (day && !has('Return')) add(true)
    return showQuotes(true)
  }
  const legs = rows().filter(row => !row.hidden).map((row, i) => {
    const v = key => row.querySelector('[name=' + key + ']').value
    return {
      name: '#' + (i + 1) + ' ' + v('mode'), mode: v('mode'), level: v('level'),
      back: v('direction') === 'Return', depart: v('depart'), arrive: v('arrive'),
      fare: +v('fare'), shared: +v('shared')
    }
  })
  if (!legs.some(l => !l.back)) return message('Add an outbound option.')
  if (day && !legs.some(l => l.back)) return message('Add a return option.')
  try {
    const list = rank(legs, +get('people'), Number(get('budget') || Infinity), get('deadline'),
      hour('start'), hour('end'), !!day, day, +get('rate'), {
        leave, flex: +get('flex'), preferred: get('preferred'), comfort: get('comfort'),
        bed: hour('bed'), wake: hour('wake')
      })
    if (!list.length) return message('No matching trip. Check dates, connections, budget and arrival deadline.')
    const duration = m => Math.floor(m / 60) + 'h ' + m % 60 + 'm'
    list.forEach(({ out, back, cost, minutes, sleep }, i) => {
      const card = document.createElement('article')
      const title = document.createElement('h3')
      title.textContent = (i ? 'Option ' + (i + 1) : 'Best match') + ' · ₹' + cost.toLocaleString('en-IN') + ' total'
      card.append(title, duration(minutes) + ' work missed · ' + duration(sleep) + ' during sleep hours')
      for (const leg of [out, back].filter(Boolean)) {
        const p = document.createElement('p')
        p.textContent = (leg.back ? to + ' → ' + from : from + ' → ' + to) + ' · ' + leg.name +
          ' · ' + leg.level + ' · ' + leg.depart.replace('T', ' ') + ' → ' + leg.arrive.replace('T', ' ') +
          ' · ₹' + leg.cost.toLocaleString('en-IN')
        card.append(p)
      }
      results.append(card)
    })
    results.scrollIntoView()
  } catch (error) {
    message(error.message)
  }
}
