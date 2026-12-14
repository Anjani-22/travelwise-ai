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
