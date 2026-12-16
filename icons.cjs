const {chromium}=require('playwright-core'),path=require('path')
;(async()=>{let b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-win64/chrome-headless-shell.exe'})
try{let p=await b.newPage()
for(let size of [180,192,512,64]){
 await p.setViewportSize({width:size,height:size})
 await p.setContent('<body style="margin:0"><div style="width:100%">'+require('fs').readFileSync('V6/dist/favicon.svg','utf8').replaceAll('512','100%')+'</div></body>')
 await p.screenshot({path:'V6/dist/'+(size===180?'apple-touch-icon':'icon-'+size)+'.png',omitBackground:size===64})
}}finally{await b.close()}})()
