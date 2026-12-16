const assert=require('node:assert/strict'),handler=require('./api/mix'),units=require('./units.json')
assert.equal(units.length,66);assert.equal(new Set(units.map(u=>u.id)).size,66)
assert.equal(Math.round(units.reduce((a,u)=>a+u.total,0)*100),1177075)
const code=require('crypto').randomUUID()
Object.assign(process.env,{ADMIN_CODE:code,UPSTASH_REDIS_REST_URL:'https://example.invalid',UPSTASH_REDIS_REST_TOKEN:code})
let records={}
global.fetch=async(_,options)=>{
let [op,,,k,id,v,value]=JSON.parse(options.body)
let result=op==='HVALS'?Object.values(records):Number(v)!==(JSON.parse(records[id]||'{}').revision||0)?-1:(records[id]=value,Number(v)+1)
return {ok:true,json:async()=>({result})}}
let item={id:'sc-example',name:'example',assignments:{},zoneIdentities:{}}
for(let u of units){item.assignments[u.id]={brand:'',status:'',category:'vacant',note:''};item.zoneIdentities[u.zone]={title:'',desc:''}}
async function request(body){let status=200;return handler({method:'POST',body},{setHeader(){},status(s){status=s;return this},json(data){return {status,...data}}})}
;(async()=>{assert.equal((await request({op:'list'})).status,403)
assert.equal((await request({code,op:'put',item})).revision,1)
assert.equal((await request({code,op:'put',item})).status,409)
assert.equal((await request({code,op:'list'})).items[0].revision,1)
console.log('OK')})()