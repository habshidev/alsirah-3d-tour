import * as T from 'three'
export function lighting({$,sky,sun,renderer,scene,model,canvas,refresh}){
const hemi=scene.children.find(o=>o.isHemisphereLight)
sky.material.uniforms={upper:{value:new T.Color()},lower:{value:new T.Color()},axis:{value:new T.Vector3()},power:{value:0}}
sky.material.fragmentShader=`varying vec3 p; uniform vec3 upper,lower,axis;uniform float power;
void main(){vec3 d=normalize(p);float t=smoothstep(-.05,.66,d.y);
float s=max(dot(d,axis),0.);vec3 col=mix(lower,upper,t)+vec3(1.,.64,.26)*power*(.52*pow(s,16.)+.68*pow(s,120.)+1.2*pow(s,2200.));
gl_FragColor=vec4(col,1.);}`
let halo=document.createElement('canvas');halo.width=halo.height=128;let g=halo.getContext('2d'),grad=g.createRadialGradient(64,64,1,64,64,64)
grad.addColorStop(0,'#ffda8cff');grad.addColorStop(.22,'#ffba5360');grad.addColorStop(1,'#ff9a3200');g.fillStyle=grad;g.fillRect(0,0,128,128)
let haloTex=new T.CanvasTexture(halo)
let glow=new T.PointsMaterial({map:haloTex,size:4.6,sizeAttenuation:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
let M=new T.Matrix4(),pos=[]
for(let o of [...scene.children])if(o.material===model.materials.light&&o.isInstancedMesh)for(let i=0;i<o.count;i++){
o.getMatrixAt(i,M);let v=new T.Vector3().setFromMatrixPosition(M);pos.push(v.x,v.y,v.z)}
let glowGeo=new T.BufferGeometry();glowGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3));scene.add(new T.Points(glowGeo,glow))
let pool=new T.MeshBasicMaterial({map:haloTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
let pools=new T.InstancedMesh(new T.PlaneGeometry(9,8),pool,model.shops.length),PM=new T.Object3D();PM.rotation.x=-Math.PI/2
model.shops.forEach((u,i)=>{PM.position.set(u.x+Math.sin(u.a)*5,.14,u.z+Math.cos(u.a)*5);PM.updateMatrix();pools.setMatrixAt(i,PM.matrix)})
pools.instanceMatrix.needsUpdate=true;scene.add(pools)
let quality=$('#quality'),light=$('#light')
let gl=renderer.getContext(),extension=gl.getExtension('WEBGL_debug_renderer_info')
let software=extension&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(extension.UNMASKED_RENDERER_WEBGL))
if(software)quality.selectedIndex=0;else if(innerWidth<720)quality.selectedIndex=1
try{for(let e of [light,quality]){let value=localStorage.getItem('alsirah-'+e.id);if(value!==null)e.selectedIndex=+value}}catch{}
function apply(){
let i=light.selectedIndex,j=quality.selectedIndex
let U=sky.material.uniforms
U.upper.value.setRGB(...[[.26,.58,.86],[.26,.39,.56],[.07,.15,.30]][i])
U.lower.value.setRGB(...[[.93,.95,.96],[1,.755,.49],[.28,.36,.52]][i])
U.power.value=[.4,.92,0][i];U.axis.value.set(-.92,[.74,.14,.52][i],.34).normalize()
sun.position.set(-240,[340,119,204][i],97);sun.color.set([0xfff5e5,0xffbe75,0xa9c3ff][i]);sun.intensity=[3.2,3.52,1.25][i]
hemi.color.set([0xe4f3ff,0xffebd7,0xb9d0ff][i]);hemi.groundColor.set([0xffdbb1,0xffc192,0x9a8a80][i]);hemi.intensity=[1.8,1.14,1.85][i];renderer.toneMappingExposure=[1.12,1.12,1.42][i]
glow.opacity=[.06,.6,.9][i];pool.opacity=[.015,.32,.7][i]
model.materials.window.color.setScalar([1,1.45,2.25][i]);model.materials.glass.emissive.set([0x312719,0x654124,0xf28f38][i])
for(let [name,m] of Object.entries(model.materials))if(m.emissive&&['clay','lime','sand','stone'].includes(name)){m.emissive.set(0xff9737);m.emissiveIntensity=[0,.025,.11][i]}
for(let name of ['#fffdf2','#ebe5d8','#cac1ad']){let m=model.materials[name];if(m&&m.emissive){m.emissive.set(0xffe6c0);m.emissiveIntensity=[0,.03,.14][i]}}
scene.traverse(o=>{let ms=Array.isArray(o.material)?o.material:[o.material];for(let m of ms)if(m?.userData?.nightGlow&&m.emissive)m.emissive.setHex([0x000000,0x0b0805,0x1e1913][i])})
renderer.setPixelRatio([software?.6:.78,1,1.25,1.65][j])
renderer.shadowMap.enabled=j!==0
let size=Math.min(renderer.capabilities.maxTextureSize,[512,1024,2048,4096][j])
if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
sun.shadow.mapSize.set(size,size);renderer.shadowMap.needsUpdate=true
canvas.dataset.lighting=i;canvas.dataset.quality=j
try{for(let e of [quality,light])localStorage.setItem('alsirah-'+e.id,e.selectedIndex)}catch{}
refresh();canvas.focus()
}
quality.onchange=light.onchange=apply;apply()
const f=()=>{if(scene.fog){scene.fog.color.set([0xe3ebe8,0xf2d3ad,0x425574][light.selectedIndex]);scene.fog.density=[.00145,.00145,.0012][light.selectedIndex]}}
f.apply=apply;return f
}
