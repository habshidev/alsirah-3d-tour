export function audio($,tr){
let ctx,master,sources=[],enabled=false,step=0,chirp=0,prev=[0,0],loaded=0,noise
const button=$('#sound'),T=(k,d)=>tr?tr(k):d
function status(){button.textContent=enabled?(loaded?T('soundRecorded','الصوت · تسجيلات ')+loaded+'/3':T('soundLocal','الصوت · محلي')):T('soundOn','تشغيل الصوت')}
function tone(freq,to,volume,len,pan=0,kind='sine'){
let now=ctx.currentTime,g=ctx.createGain(),p=ctx.createStereoPanner(),a
if(kind==='noise'){a=ctx.createBufferSource();a.buffer=noise}
else{a=ctx.createOscillator();a.type=kind;a.frequency.setValueAtTime(freq,now);a.frequency.exponentialRampToValueAtTime(to,now+len)}
g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(volume,now+.02);g.gain.exponentialRampToValueAtTime(.0001,now+len)
p.pan.value=pan;a.connect(g).connect(p).connect(master);a.start(now);a.stop(now+len+.01)}
function init(){
ctx=new AudioContext();master=ctx.createGain();master.gain.value=.38;master.connect(ctx.destination)
noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
let buf=noise.getChannelData(0),v=0;for(let i=0;i<buf.length;i++){v=.94*v+.06*(Math.random()*2-1);buf[i]=v}
let files=['2/2f/Birds_chirping_in_a_garden.ogg','5/54/Cafe_ambiance.ogg','5/54/Fountainnoise.ogg']
files.forEach((url,i)=>{
let g=ctx.createGain(),pan=ctx.createStereoPanner(),amb=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),fallback=ctx.createGain()
amb.buffer=noise;amb.loop=true;amb.playbackRate.value=[.57,.84,1.92][i];filter.type='bandpass';filter.frequency.value=[420,690,1700][i]
amb.connect(filter).connect(fallback).connect(g);amb.start();g.gain.value=0;g.connect(pan).connect(master)
let a=new Audio();a.crossOrigin='anonymous';a.loop=true;a.preload='none'
let o={g,pan,a,ready:false,pts:[[[123,-5],[46,36],[-35,-10],[-90,40],[10,20]],[[50,103],[105,66],[-88,-30],[-52,-51],[-82,41],[-105,87]],[[45,66],[-32,0],[20,25],[20,65],[60,66],[98,-36]]][i]}
sources.push(o);ctx.createMediaElementSource(a).connect(g)
a.onplaying=()=>{if(!o.ready){loaded++;o.ready=true;status();fallback.gain.setTargetAtTime(.01,ctx.currentTime,.3)}}
a.src='https://upload.wikimedia.org/wikipedia/commons/'+url
})}
button.onclick=async()=>{if(!ctx)init();enabled=!enabled;status()
if(enabled){await ctx.resume();sources.forEach(s=>s.a.play().catch(()=>{}))}else{sources.forEach(s=>s.a.pause());await ctx.suspend()}}
$('#volume').oninput=e=>{if(master)master.gain.value=e.target.value/100}
function tick(dt,x,z,yaw,silent,inside){
if(!ctx||!enabled)return
let now=ctx.currentTime,volume=+$('#volume').value/100
master.gain.setTargetAtTime(silent?0:volume*(inside?.32:1),now,.04)
if(silent)return
let people=+$('#count').value,night=$('#light').selectedIndex===2
sources.forEach(({pts,g,pan,ready},i)=>{
let a,b,d=999
for(let [u,v] of pts){let l=Math.hypot(u-x,v-z);if(l<d){a=u-x;b=v-z;d=l}}
let n=[night?.05:.45,Math.min(.89,people/75),.63][i]
g.gain.setTargetAtTime(n*(ready?1:1.7)/(1+(d/[35,19,14][i])**2),now,.12)
pan.pan.setTargetAtTime((a*Math.cos(yaw)-b*Math.sin(yaw))/Math.max(1,d),now,.12)})
if(now>step&&Math.hypot(x-prev[0],z-prev[1])>.12){tone(125,44,.16,.13);tone(1,1,.21,.17,0,'noise');step=now+.34}
prev=[x,z]
if(now>chirp){chirp=now+1+Math.random()*3
if(!night&&!sources[0].ready)tone(1750+Math.random()*900,3520,.039,.14,Math.sin(now))
if(people&&Math.hypot(x+86,z-40)<19)tone(490,830,.037,.31,.2,'triangle')
if(Math.abs(z-134)<12||Math.abs(z+107+x*.248)<10)tone(84,42,.12,2,.45,'triangle')}
}
return {tick,mute(){if(master)master.gain.value=0},refresh:status}
}
