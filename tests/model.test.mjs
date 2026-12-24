import test from 'node:test'
import assert from 'node:assert/strict'
import {available,capacity,encodedBytes,evaluate,amount,select} from '../web/model.mjs'
test('decimal capacity and shared reserve',()=>{
 assert.equal(capacity(2,50),40)
 assert.equal(capacity(1000,50),20000)
 assert.equal(capacity(1,300),3)
 assert.equal(capacity(0,300),0)
 assert.equal(available({shared:true,mb:15000},7),8000)
 assert.equal(available({shared:true,mb:15000},16),null)
 assert.equal(available({shared:false,mb:15000},16),15000)
 assert.equal(amount('',0,15),null)
})
test('attachment and total message thresholds',()=>{
 const a={unit:'MiB',amount:10,scope:'Attachment'}
 const b={unit:'MB',amount:10,scope:'Whole incoming message'}
 assert.equal(encodedBytes(4),8)
 assert.equal(evaluate(a,10485760,true),'At limit')
 assert.equal(evaluate(a,10485761,true),'Over limit')
 assert.equal(evaluate(b,9000000,false),'Below limit')
 assert.equal(evaluate(b,9000000,true),'Over limit')
})
test('new provider can be found in notes and filtered by tier',()=>{
 const row={provider:'Example',tier:'Paid',note:'Expanded plan'}
 assert.deepEqual(select([row],'expand','Example','Paid'),[row])
 assert.deepEqual(select([row],'expand','Example','Free'),[])
})
