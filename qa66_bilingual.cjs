const fs=require('fs'),path=require('path'),assert=require('assert'),{chromium}=require('playwright-core')
const outDir=path.join(process.cwd(),'shots64')
fs.mkdirSync(outDir,{recursive:true})
const AR_RE=/[\u0600-\u06FF]/

;(async()=>{
 const b=await chromium.launch({
  executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-win64/chrome-headless-shell.exe',
  args:['--enable-unsafe-swiftshader']
 })
 const errs=[]
 try{
  const ctx=await b.newContext({viewport:{width:1280,height:720}})
  const p=await ctx.newPage()
  p.setDefaultTimeout(100000)
  p.on('console',m=>{if(m.type()==='error')errs.push('DESK CONSOLE: '+m.text())})
  p.on('pageerror',e=>errs.push('DESK PAGEERROR: '+e.message))
  p.on('response',r=>{if(r.status()>=400)errs.push('DESK HTTP '+r.status()+': '+r.url())})

  const baseUrl=require('url').pathToFileURL(path.join(process.cwd(),'V6/dist/index.html')).href
  await p.goto(baseUrl+'?qa')
  await p.waitForFunction(()=>document.fonts.status==='loaded'&&document.querySelector('#places').options.length>1&&window.alsirahQA)
  await p.waitForTimeout(300)

  const initLang=await p.evaluate(()=>({
   lang:document.documentElement.lang,
   dir:document.documentElement.dir,
   toggle:document.querySelector('#langToggle').textContent.trim(),
   visible:!document.querySelector('#langToggle').hidden
  }))
  assert.equal(initLang.lang,'ar')
  assert.equal(initLang.dir,'rtl')
  assert.equal(initLang.toggle,'English')
  assert(initLang.visible,'#langToggle must be visible on #home')

  // Switch to English via homepage toggle
  await p.click('#langToggle')
  await p.waitForFunction(()=>document.documentElement.lang==='en'&&document.documentElement.dir==='ltr')
  await p.waitForTimeout(400)
  const homeEn=await p.evaluate(()=>{
   const tog=document.querySelector('#langToggle').innerText.trim()
   const bodyNoToggle=document.body.innerText.replace(tog,'')
   return {toggle:tog,title:document.title,homeText:bodyNoToggle,startText:document.querySelector('#explore').innerText.trim()}
  })
  assert.equal(homeEn.toggle,'العربية')
  assert(!AR_RE.test(homeEn.homeText),'Arabic leaked on English #home: '+homeEn.homeText.match(AR_RE)?.[0])
  assert.equal(homeEn.startText,'Start Tour')
  await p.screenshot({path:path.join(outDir,'22-home-en.jpg'),type:'jpeg',quality:90})

  // Master Plan / Overview in English
  await p.click('#explore')
  await p.waitForFunction(()=>document.querySelector('#home').hidden)
  await p.waitForTimeout(600)
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const overEn=await p.evaluate(()=>({
   modeMapOn:document.querySelector('#modeMap').classList.contains('on'),
   padDisplay:getComputedStyle(document.querySelector('#pad')).display,
   navRect:document.querySelector('#navBar').getBoundingClientRect().toJSON(),
   zoomRect:document.querySelector('#zoom').getBoundingClientRect().toJSON(),
   sohbahLen:document.querySelector('#sohbahUnits').options.length,
   jiwarLen:document.querySelector('#jiwarUnits').options.length,
   places:Array.from(document.querySelector('#places').options).map(o=>o.text),
   text:document.body.innerText
  }))
  assert(overEn.modeMapOn,'#modeMap should be active')
  assert.equal(overEn.padDisplay,'none')
  assert(overEn.navRect.left<300,'Expected LTR #navBar on left: '+overEn.navRect.left)
  assert(overEn.zoomRect.right>1100,'Expected LTR #zoom on right: '+overEn.zoomRect.right)
  assert.equal(overEn.sohbahLen,31)
  assert.equal(overEn.jiwarLen,37)
  assert(overEn.places.includes('Al Mahya')&&overEn.places.includes('Darb Al-Sunnah')&&overEn.places.includes('Al-Masjid an-Nabawi'))
  assert(!AR_RE.test(overEn.text),'Arabic leaked in English Overview: '+overEn.text.match(AR_RE)?.[0])
  await p.screenshot({path:path.join(outDir,'23-overview-en.jpg'),type:'jpeg',quality:90})

  // Unit jump to J08 -> check card + open plan + enter unit shell
  await p.selectOption('#jiwarUnits','J08')
  await p.waitForFunction(()=>document.querySelector('#modeWalk').classList.contains('on')&&!document.querySelector('#unitCard').hidden)
  await p.waitForTimeout(700)
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const cardEn=await p.evaluate(()=>({
   text:document.querySelector('#unitCard').innerText,
   rect:document.querySelector('#unitCard').getBoundingClientRect().toJSON()
  }))
  assert(cardEn.rect.left<300,'Expected LTR #unitCard on left: '+cardEn.rect.left)
  assert(cardEn.text.includes('Souq Al-Jiwar · R08')&&cardEn.text.includes('View Floor Plan'),cardEn.text)
  assert(!AR_RE.test(cardEn.text),'Arabic leaked in #unitCard: '+cardEn.text)
  await p.screenshot({path:path.join(outDir,'24-unit-walk-en.jpg'),type:'jpeg',quality:90})

  await p.click('#unitCard')
  await p.waitForFunction(()=>document.querySelector('#unitPlan').open)
  await p.waitForTimeout(400)
  const planEn=await p.evaluate(()=>document.querySelector('#unitPlan').innerText)
  assert(planEn.includes('Souq Al-Jiwar · R08')&&planEn.includes('Sheet 1')&&planEn.includes('Enter Unit'),planEn)
  assert(!AR_RE.test(planEn),'Arabic leaked in #unitPlan: '+planEn)
  await p.screenshot({path:path.join(outDir,'25-unit-plan-en.jpg'),type:'jpeg',quality:90})

  await p.click('#inside')
  await p.waitForFunction(()=>!document.querySelector('#shell').hidden)
  await p.waitForTimeout(400)
  const shellEn=await p.evaluate(()=>document.querySelector('#shell').innerText)
  assert(shellEn.includes('Souq Al-Jiwar · R08 · Ground')&&shellEn.includes('Exit Unit'),shellEn)
  assert(!AR_RE.test(shellEn),'Arabic leaked in #shell: '+shellEn)

  // Drone & compass in English
  await p.click('#modeDrone')
  await p.waitForFunction(()=>document.querySelector('#modeDrone').classList.contains('on'))
  await p.waitForTimeout(700)
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const droneEn=await p.evaluate(()=>({
   compass:document.querySelector('#bearing').innerText,
   labels:document.querySelector('#labels').innerText,
   pin:document.querySelector('#gardenPin').innerText,
   text:document.body.innerText
  }))
  assert(/[NESW]/.test(droneEn.compass),'Expected NESW compass ticks, got: '+droneEn.compass)
  assert(!AR_RE.test(droneEn.text),'Arabic leaked in Drone mode: '+droneEn.text.match(AR_RE)?.[0])
  await p.screenshot({path:path.join(outDir,'26-drone-en.jpg'),type:'jpeg',quality:90})

  // Darb Al-Sunnah 3D gantry sign
  await p.selectOption('#places',{label:'Darb Al-Sunnah'})
  await p.waitForFunction(()=>document.querySelector('canvas').dataset.camera.startsWith('182,1.72,-143'))
  await p.waitForTimeout(600)
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  await p.screenshot({path:path.join(outDir,'27-darb-sign-en.jpg'),type:'jpeg',quality:90})

  // Persistence check across reload + round-trip to Arabic
  const stored=await p.evaluate(()=>localStorage.getItem('alsirah_lang'))
  assert.equal(stored,'en','Expected localStorage alsirah_lang=en')
  await p.goto(baseUrl+'?qa')
  await p.waitForFunction(()=>document.fonts.status==='loaded'&&document.querySelector('#places').options.length>1&&window.alsirahQA)
  assert.equal(await p.evaluate(()=>document.documentElement.lang),'en','Expected English to persist across reload')
  await p.click('#langToggle')
  await p.waitForFunction(()=>document.documentElement.lang==='ar'&&document.documentElement.dir==='rtl')
  await p.click('#explore')
  await p.waitForFunction(()=>document.querySelector('#home').hidden)
  await p.waitForTimeout(400)
  const roundAr=await p.evaluate(()=>document.body.innerText)
  assert(!/\b(Low|Medium|High|Ultra|Al Mahya|Master Plan|3D Tour|Souq Al-|Darb Al-Sunnah|Drone)\b/.test(roundAr),'English leaked after round-trip to Arabic: '+roundAr)
  console.log('BILINGUAL DESKTOP QA OK:',{homeStart:homeEn.startText,places:overEn.places.length,shell:shellEn.replace(/\n/g,' | '),persisted:stored})
  await ctx.close()

  // --- MOBILE ENGLISH TEST (390x844 touch device) ---
  const mctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const mp=await mctx.newPage()
  mp.setDefaultTimeout(100000)
  mp.on('console',m=>{if(m.type()==='error')errs.push('MOB CONSOLE: '+m.text())})
  mp.on('pageerror',e=>errs.push('MOB PAGEERROR: '+e.message))
  await mp.goto(baseUrl+'?qa&lang=en')
  await mp.waitForFunction(()=>document.fonts.status==='loaded'&&document.querySelector('#places').options.length>1&&window.alsirahQA)
  await mp.click('#explore')
  await mp.waitForFunction(()=>document.querySelector('#home').hidden)
  await mp.selectOption('#jiwarUnits','J08')
  await mp.waitForFunction(()=>document.querySelector('#world').classList.contains('walk')&&!document.querySelector('#unitCard').hidden)
  await mp.waitForTimeout(700)
  await mp.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const mobEn=await mp.evaluate(()=>({
   lang:document.documentElement.lang,
   dir:document.documentElement.dir,
   padDisplay:getComputedStyle(document.querySelector('#pad')).display,
   padRect:document.querySelector('#pad').getBoundingClientRect().toJSON(),
   cardRect:document.querySelector('#unitCard').getBoundingClientRect().toJSON(),
   placesRect:document.querySelector('#places').getBoundingClientRect().toJSON(),
   zoomRect:document.querySelector('#zoom').getBoundingClientRect().toJSON(),
   text:document.body.innerText
  }))
  assert.equal(mobEn.lang,'en')
  assert.equal(mobEn.dir,'ltr')
  assert.equal(mobEn.padDisplay,'grid')
  assert(mobEn.padRect.left<40,'Expected LTR #pad on left, got '+mobEn.padRect.left)
  assert(mobEn.cardRect.left>=mobEn.padRect.right-2,'Expected LTR #unitCard to the right of #pad')
  assert(mobEn.placesRect.right<=mobEn.zoomRect.left+1,`Expected #places (${mobEn.placesRect.right}) not to overlap #zoom (${mobEn.zoomRect.left})`)
  assert(mobEn.placesRect.width>75,`Expected #places width > 75px, got ${mobEn.placesRect.width}`)
  assert(!AR_RE.test(mobEn.text),'Arabic leaked on mobile English: '+mobEn.text.match(AR_RE)?.[0])
  await mp.screenshot({path:path.join(outDir,'28-mobile-en.jpg'),type:'jpeg',quality:90})
  console.log('BILINGUAL MOBILE QA OK:',{padLeft:Math.round(mobEn.padRect.left),cardLeft:Math.round(mobEn.cardRect.left)})
  await mctx.close()

  assert.equal(errs.length,0,'Errors: '+errs.join('; '))
 }finally{
  await b.close()
 }
})()
