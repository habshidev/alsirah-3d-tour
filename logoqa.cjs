const fs=require('fs'),path=require('path'),{chromium}=require('playwright-core'),assert=require('assert')
const dir=path.resolve('verify-vercel/public'),routes=require('./verify-vercel/vercel.json').rewrites
const server=require('http').createServer((req,res)=>{
 let u=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 let file=path.join(dir,routes.find(a=>a.source===u)?.destination||(u==='/'?'index.html':u))
 if(!file.startsWith(dir)||!fs.existsSync(file)){file=path.join(dir,'404.html');res.statusCode=404}
 res.setHeader('Content-Type',({html:'text/html;charset=utf-8',png:'image/png',jpg:'image/jpeg',webp:'image/webp',woff2:'font/woff2',svg:'image/svg+xml',ico:'image/x-icon',webmanifest:'application/manifest+json'})[file.split('.').pop()]||'text/plain')
 fs.createReadStream(file).pipe(res)
}).listen(0,'127.0.0.1',async()=>{
let browser;try{
 const url='http://127.0.0.1:'+server.address().port
 browser=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-win64/chrome-headless-shell.exe',args:['--enable-unsafe-swiftshader']})
 let p=await browser.newPage({viewport:{width:390,height:844}}),errors=[]
 p.setDefaultTimeout(90000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().includes('missing'))errors.push(r.url())})
 for(let key of ['missing/page','400.html','403.html','429.html','500.html','502.html','503.html','504.html','privacy.html','about.html','help.html']){
 let r=await p.goto(url+'/'+key+'?lang=en')
 assert.equal(r.status(),key==='missing/page'?404:200)
 assert.equal(await p.locator('html').getAttribute('dir'),'ltr')
 await p.click('header button');assert.equal(await p.locator('html').getAttribute('dir'),'rtl')
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 if(key==='missing/page')await p.screenshot({path:'vercel404.jpg'})
 }
 console.log('errors and info pages passed',errors)
 await p.goto(url+'/?lang=ar');await p.waitForFunction(()=>document.querySelector('#places').options.length>2)
 await p.screenshot({path:'vercelhome.jpg'})
 await p.click('#langToggle');assert.equal(await p.title(),'alsirah 3d tour | by sawabe')
 await p.click('#explore');await p.waitForSelector('#home',{state:'hidden'})
 console.log('home and start passed')
 await p.setViewportSize({width:950,height:630})
 for(let route of ['tour','drone','map']){
 await p.goto(url+'/'+route+'?lang=en')
 await p.waitForSelector('#home',{state:'hidden'});await p.waitForFunction(()=>document.querySelector('canvas').dataset.camera)
 if(route==='drone')await p.screenshot({path:'drone-logo.jpg'});console.log(route,await p.getAttribute('canvas','data-camera'),await p.title())
 }
 assert.deepEqual(errors,[])
 console.log('passed')
} catch(e){console.error(e);process.exitCode=1}finally{await browser?.close();server.close()}
})

