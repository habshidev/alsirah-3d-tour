const fs=require('fs'),path=require('path'),assert=require('assert'),{chromium}=require('playwright-core')
const outDir=path.join(process.cwd(),'shots64')
fs.mkdirSync(outDir,{recursive:true})

;(async()=>{
 const b=await chromium.launch({
  executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-win64/chrome-headless-shell.exe',
  args:['--enable-unsafe-swiftshader']
 })
 const errs=[]
 try{
  // --- DESKTOP TEST (1280x720) ---
  const p=await b.newPage({viewport:{width:1280,height:720}})
  p.setDefaultTimeout(100000)
  p.on('console',m=>{if(m.type()==='error')errs.push('DESK CONSOLE: '+m.text())})
  p.on('pageerror',e=>errs.push('DESK PAGEERROR: '+e.message))
  p.on('response',r=>{if(r.status()>=400)errs.push('DESK HTTP '+r.status()+': '+r.url())})

  const url=require('url').pathToFileURL(path.join(process.cwd(),'V6/dist/index.html')).href+'?qa'
  await p.goto(url)
  await p.waitForFunction(()=>document.fonts.status==='loaded'&&document.querySelector('#places').options.length>1&&window.alsirahQA)
  await p.waitForTimeout(400)

  const homeBtns=await p.evaluate(()=>Array.from(document.querySelectorAll('.homeActions button')).map(b=>b.textContent.trim()))
  assert.deepEqual(homeBtns,['ابدأ الجولة'],'Home actions mismatch: '+JSON.stringify(homeBtns))
  await p.screenshot({path:path.join(outDir,'18-clean-home-ar.jpg'),type:'jpeg',quality:90})

  await p.click('#explore')
  await p.waitForFunction(()=>document.querySelector('#home').hidden)
  await p.waitForTimeout(600)
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))

  const overviewCheck=await p.evaluate(()=>({
   modeMapOn:document.querySelector('#modeMap').classList.contains('on'),
   modeWalkOn:document.querySelector('#modeWalk').classList.contains('on'),
   modeDroneOn:document.querySelector('#modeDrone').classList.contains('on'),
   padDisplay:getComputedStyle(document.querySelector('#pad')).display,
   removedMissing:['#mini','#help','#jump','#target','#route','#sheet','#versions','#copy','#sync'].every(s=>!document.querySelector(s)),
   sohbahLen:document.querySelector('#sohbahUnits').options.length,
   jiwarLen:document.querySelector('#jiwarUnits').options.length,
   placesText:Array.from(document.querySelector('#places').options).map(o=>o.text),
   visibleText:document.body.innerText
  }))
  assert(overviewCheck.modeMapOn,'#modeMap should be active after #explore')
  assert(!overviewCheck.modeWalkOn&&!overviewCheck.modeDroneOn,'Other modes should be inactive')
  assert.equal(overviewCheck.padDisplay,'none','Mobile #pad must be hidden on desktop')
  assert(overviewCheck.removedMissing,'Removed UI elements still present in DOM')
  assert.equal(overviewCheck.sohbahLen,31,'Expected 31 options in #sohbahUnits')
  assert.equal(overviewCheck.jiwarLen,37,'Expected 37 options in #jiwarUnits')
  assert(overviewCheck.placesText.includes('المحيا'),'Expected المحيا in #places')
  assert(overviewCheck.placesText.includes('المسجد النبوي'),'Expected المسجد النبوي in #places')
  assert(!overviewCheck.placesText.includes('مبنى أول النور'),'Unexpected مبنى أول النور in #places')
  assert(!overviewCheck.placesText.includes('ساحات النبوي'),'Unexpected ساحات النبوي in #places')
  assert(!/\b(Low|Medium|High|Ultra|Al Mahya|3D|PDF|Z1|Z2)\b/.test(overviewCheck.visibleText),'Found leaked English text in UI: '+overviewCheck.visibleText.match(/\b(Low|Medium|High|Ultra|Al Mahya|3D|PDF|Z1|Z2)\b/)?.[0])
  await p.screenshot({path:path.join(outDir,'19-clean-overview-ar.jpg'),type:'jpeg',quality:90})

  // Select J08 from #jiwarUnits -> switches to 3D walk facing J08
  await p.selectOption('#jiwarUnits','J08')
  await p.waitForFunction(()=>document.querySelector('#modeWalk').classList.contains('on')&&!document.querySelector('#unitCard').hidden)
  await p.waitForTimeout(800)
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const j08Check=await p.evaluate(()=>({
   walkOn:document.querySelector('#modeWalk').classList.contains('on'),
   selIdx:document.querySelector('#jiwarUnits').selectedIndex,
   card:document.querySelector('#unitCard').innerText
  }))
  assert(j08Check.walkOn,'#modeWalk should be active')
  assert.equal(j08Check.selIdx,0,'#jiwarUnits should reset to placeholder')
  assert(j08Check.card.includes('سوق الجوار · R08')&&!/Z[12]/.test(j08Check.card),'Unexpected card text: '+j08Check.card)
  await p.screenshot({path:path.join(outDir,'20-unit-jump-jiwar-ar.jpg'),type:'jpeg',quality:90})

  // Select S07 from #sohbahUnits -> enter by walking forward
  await p.selectOption('#sohbahUnits','S07')
  await p.waitForFunction(()=>document.querySelector('#unitCard').innerText.includes('سوق الصحبة · R07'))
  await p.keyboard.down('KeyW')
  try{await p.waitForFunction(()=>!document.querySelector('#shell').hidden,{timeout:10000})}finally{await p.keyboard.up('KeyW')}
  const s07Shell=await p.textContent('#shellName')
  assert(s07Shell.includes('سوق الصحبة · R07'),'Expected S07 shell name, got '+s07Shell)

  // Switch to Drone mode via header button & test Space/Ctrl
  await p.click('#modeDrone')
  await p.waitForFunction(()=>document.querySelector('#modeDrone').classList.contains('on'))
  const d0=await p.evaluate(()=>window.alsirahQA.state().alt)
  await p.keyboard.down('Space');await p.waitForTimeout(400);await p.keyboard.up('Space')
  const d1=await p.evaluate(()=>window.alsirahQA.state().alt)
  await p.keyboard.down('ControlLeft');await p.waitForTimeout(400);await p.keyboard.up('ControlLeft')
  const d2=await p.evaluate(()=>window.alsirahQA.state().alt)
  assert(d1>d0&&d2<d1,`Drone lift failed: ${d0} -> ${d1} -> ${d2}`)

  // Select درب السنة & المسجد النبوي from #places
  await p.selectOption('#places',{label:'درب السنة'})
  await p.waitForFunction(()=>document.querySelector('canvas').dataset.camera.startsWith('182,1.72,-143'))
  await p.selectOption('#places',{label:'المسجد النبوي'})
  await p.waitForFunction(()=>document.querySelector('canvas').dataset.camera.startsWith('182,1.72,-840'))
  console.log('DESKTOP QA OK:', {homeBtns, overview: {sohbah: overviewCheck.sohbahLen, jiwar: overviewCheck.jiwarLen}, j08Card: j08Check.card.replace(/\n/g,' | '), s07Shell, droneAlt: [d0,d1,d2]})
  await p.close()

  // --- MOBILE TEST (390x844 touch device) ---
  const mc=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const mp=await mc.newPage()
  mp.setDefaultTimeout(100000)
  mp.on('console',m=>{if(m.type()==='error')errs.push('MOB CONSOLE: '+m.text())})
  mp.on('pageerror',e=>errs.push('MOB PAGEERROR: '+e.message))
  await mp.goto(url)
  await mp.waitForFunction(()=>document.fonts.status==='loaded'&&document.querySelector('#places').options.length>1&&window.alsirahQA)
  await mp.click('#explore')
  await mp.waitForFunction(()=>document.querySelector('#home').hidden)
  await mp.selectOption('#jiwarUnits','J08')
  await mp.waitForFunction(()=>document.querySelector('#world').classList.contains('walk'))
  await mp.waitForTimeout(800)
  await mp.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))

  const mobCheck=await mp.evaluate(()=>({
   padDisplay:getComputedStyle(document.querySelector('#pad')).display,
   padRect:document.querySelector('#pad').getBoundingClientRect().toJSON(),
   cardRect:document.querySelector('#unitCard').getBoundingClientRect().toJSON()
  }))
  assert.equal(mobCheck.padDisplay,'grid','Expected #pad grid on mobile walk mode')
  assert(mobCheck.cardRect.right<=mobCheck.padRect.left+2||mobCheck.cardRect.bottom<=mobCheck.padRect.top,'Mobile #unitCard overlaps #pad')
  await mp.screenshot({path:path.join(outDir,'21-mobile-arrows-ar.jpg'),type:'jpeg',quality:90})

  // Test touch/pointer on mobile forward arrow
  const before=await mp.evaluate(()=>window.alsirahQA.state())
  const upBox=await mp.locator('#pad [data-k="KeyW"]').boundingBox()
  await mp.mouse.move(upBox.x+upBox.width/2,upBox.y+upBox.height/2)
  await mp.mouse.down()
  await mp.waitForTimeout(1000)
  await mp.mouse.up()
  await mp.waitForTimeout(200)
  const after=await mp.evaluate(()=>window.alsirahQA.state())
  const moved=Math.hypot(after.x-before.x,after.z-before.z)
  assert(moved>0.5,`Expected mobile arrow to move camera, moved=${moved}`)
  console.log('MOBILE QA OK:', {padDisplay: mobCheck.padDisplay, moved: moved.toFixed(2)+'m'})
  await mc.close()

  assert.equal(errs.length,0,'Errors: '+errs.join('; '))
 }finally{
  await b.close()
 }
})()
