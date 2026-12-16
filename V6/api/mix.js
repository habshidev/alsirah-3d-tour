const {timingSafeEqual,createHash}=require('node:crypto')
const units=require('../units.json')
const hash=s=>createHash('sha256').update(s).digest()
const str=(v,n)=>typeof v==='string'&&v.length<=n
const categories=new Set('dates perfume crafts books heritageFashion arabicCoffee experience fashion beauty specialtyCoffee casualDining services wellness family anchorRestaurant premiumCafe bakery teaLounge heritageRest gardenRest gardenCafe desserts familyDining vacant'.split(' '))
const lua="local old=redis.call('HGET',KEYS[1],ARGV[1]);local v=0;if old then v=cjson.decode(old).revision end;if v~=tonumber(ARGV[2]) then return -1 end;redis.call('HSET',KEYS[1],ARGV[1],ARGV[3]);return v+1"
module.exports=async(req,res)=>{
res.setHeader('Cache-Control','no-store')
const fail=(n,error)=>res.status(n).json({error})
if(req.method!=='POST')return fail(405,'طريقة غير مدعومة')
const {ADMIN_CODE,UPSTASH_REDIS_REST_URL:url,UPSTASH_REDIS_REST_TOKEN:token}=process.env
if(!ADMIN_CODE||!url||!token)return fail(503,'إعدادات المشاركة غير مكتملة')
const {code,op,item}=req.body||{}
if(!str(code,256)||!timingSafeEqual(hash(code),hash(ADMIN_CODE)))return fail(403,'كود الإدارة غير صحيح')
async function redis(command){
let r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command)});let data=await r.json()
if(!r.ok||data.error)throw Error();return data.result}
try{
const k='alsirah:scenarios:v1'
if(op==='list')return res.json({items:(await redis(['HVALS',k])).map(v=>JSON.parse(v))})
if(op!=='put'||!item||!/^sc-[a-z0-9]{5,40}$/.test(item.id)||!str(item.name,100)||!units.every(u=>{
let a=item.assignments?.[u.id],z=item.zoneIdentities?.[u.zone]
return a&&z&&categories.has(a.category)&&str(a.note,700)&&str(a.brand,70)&&str(a.status,30)&&str(z.title,90)&&str(z.desc,600)
}))return fail(400,'بيانات غير صالحة')
let v=item.revision??0
if(!Number.isSafeInteger(v)||v<0||JSON.stringify(item).length>110000)return fail(400,'راجع حجم التصور وإصداره')
let revision=await redis(['EVAL',lua,1,k,item.id,v,JSON.stringify({...item,revision:v+1})])
if(revision===-1)return fail(409,'توجد نسخة أحدث. نزّلها للمقارنة أو انسخ تصورك باسم جديد.')
return res.json({revision})
}catch{return fail(502,'تعذر الاتصال بقاعدة البيانات')}
}