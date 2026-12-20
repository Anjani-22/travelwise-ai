import {rank} from './public/planner.mjs'
import assert from 'node:assert/strict'
const train={depart:'2027-01-26T22:00',arrive:'2027-01-28T08:00',fare:2000,shared:500}
const flight={...train,depart:'2027-01-27T09:00',arrive:'2027-01-27T18:00',fare:6000}
const back={...flight,back:true,depart:'2027-02-04T08:00',arrive:'2027-02-04T14:00'}
const run=(budget=50000,day='2027-02-04')=>rank([flight,train,back],5,budget,'2027-01-28T09:00',9,18,true,day,500)
assert.equal(run().length,1)
assert.equal(run()[0].cost,41000)
assert.equal(run()[0].minutes,840)
assert.equal(run(40000).length,0)
assert.equal(run(90000,'2027-02-05').length,0)
assert.equal(rank([train],1,5000,'2027-01-28T07:00',9,18,false,'',0).length,0)
assert.equal(rank([train],1,5000,'2027-01-28T08:00',9,18,false,'',0)[0].minutes,540)

const overnight = { ...train, mode: 'Train', level: 'Standard', arrive: '2027-01-27T08:00' }
const prefs = { leave: '2027-01-27', flex: 1, bed: 23, wake: 7 }
const compare = (flex, day, people = 2) => rank([overnight, back], people, Infinity, '',
  22, 6, !!day, day, 0, { ...prefs, flex })

assert.equal(compare(0).length, 0)
assert.equal(compare(1)[0].minutes, 480)
assert.equal(compare(1)[0].sleep, 480)
assert.equal(compare(1)[0].cost, 4500)
assert.equal(compare(1, '2027-02-03').length, 1)
assert.equal(compare(1, '2027-02-02').length, 0)
assert.equal(compare(3, '2027-02-01').length, 1)
assert.throws(() => compare(1, '', 0), /passenger/)
assert.throws(() => compare(1, '', 1.5), /passenger/)
const alternative = { ...overnight, mode: 'Bus', level: 'Premium' }
const tie = preferences => rank([overnight, alternative], 1, Infinity, '', 9, 18,
  false, '', 0, preferences)
assert.equal(tie({ preferred: 'Bus' })[0].out.mode, 'Bus')
assert.equal(tie({ comfort: 'Standard' })[0].out.mode, 'Train')
assert.equal(tie({ comfort: 'Premium' })[0].out.mode, 'Bus')
assert.equal(tie({ bed: 9, wake: 12 })[0].sleep, 0)
