import {newScenario} from './allocation'
import {getLang,setLang,onLangChange,t} from './i18n'
import {init} from './world'
const $=q=>document.querySelector(q)
const scenario=newScenario('المزيج المتنوع')
let world
setLang(getLang(),{persist:false})
function links(){
 for(let a of document.querySelectorAll('.siteLinks a'))a.search='?lang='+getLang()
 if(location.protocol.startsWith('http')&&location.search.includes('lang=')){
 let url=new URL(location);url.searchParams.set('lang',getLang());history.replaceState(null,'',url)
 }
}
links()
onLangChange(l=>{world?.setLang(l);links()})
$('#langToggle').onclick=()=>setLang(getLang()==='ar'?'en':'ar')
function goto(i,n){world?.show(i,scenario,n)}
const ready=Promise.allSettled([document.fonts.load('bold 60px V','Alsirah'),document.fonts.load('bold 60px V','السيرة')]).finally(()=>{
 try{world=init($,goto);world.setLang(getLang());goto(0)}
 catch(e){console.error(e);world=null;$('#explore').innerText=t('webglError')
 $('#explore').onclick=()=>location.assign('help.html?lang='+getLang()+'#graphics')}
})
function start(i){if(!world){if($('#explore').disabled)return;setTimeout(()=>start(i),300);return}$('#home').hidden=true;goto(i)}
$('#explore').onclick=()=>start(0)
$('#brandHome').onclick=()=>{goto(0);$('#home').hidden=false;if(location.protocol.startsWith('http'))history.replaceState(null,'','/?lang='+getLang())}
const route=location.pathname.split('/').pop()
if(location.hash==='#map'||location.hash==='#walk'||['tour','map','drone'].includes(route)){
 ready.then(()=>{
 if(!world)return
 start(route==='tour'||location.hash==='#walk'?2:0)
 if(route==='drone')$('#modeDrone').click()
 })
}

