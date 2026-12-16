from pathlib import Path
import zipfile,json,shutil,sys,io
v=Path("V6");d=v/"dist";root=Path("alsirah-3d-tour-by-sawabe");p=root/"public"
name="alsirah 3d tour | by sawabe"
def write(f,text):
 f.parent.mkdir(parents=True,exist_ok=True);f.write_text(text,encoding="utf8")
def js(v):return json.dumps(v,ensure_ascii=False,indent=2)
pages={
"about":("عن الجولة","About the tour","استكشف حدائق السيرة في قباء بالمدينة المنورة. ابدأ من المخطط العام، ثم اختر سوق الصحبة أو سوق الجوار لزيارة واحدة من ٦٦ وحدة وفتح مخططها.","Explore Alsirah Gardens in Quba, Madinah. Start with the master plan, then choose Al Suhbah or Al Jiwar to visit one of 66 units and view its floor plan.","أعدّ فريق سوابع العقارية هذه الجولة للتعريف بالمشروع. المباني المحيطة ومسارات الحافلات تصوّرية. راجع المخططات المعتمدة لتأكيد المساحات والحدود.","Created by Sawabe Real Estate. The surrounding buildings and bus routes are illustrative. Refer to approved plans for exact areas and boundaries."),
"privacy":("الخصوصية","Privacy","يمكنك استخدام الجولة دون إنشاء حساب. يحتفظ المتصفح بتفضيلات مثل اللغة والإضاءة والجودة على جهازك. يمكنك مسحها من إعدادات بيانات الموقع.","You can explore without an account. Your browser stores preferences such as language, lighting and quality on your device. Clear site data in your browser to reset them.","تستقبل خدمة الاستضافة بيانات الاتصال اللازمة لعرض الموقع. عند تشغيل الصوت قد يطلب المتصفح تسجيلات من ويكيميديا كومنز، فتتلقى الخدمة عنوان الاتصال وبيانات الطلب.","The hosting provider receives connection details needed to serve the site. Enabling sound may fetch recordings from Wikimedia Commons, which then receives your IP address and request information."),
"help":("دليل الجولة","Tour guide","اختر الوحدة من قائمة السوق أو اختر معلمًا للانتقال إليه. اسحب لتغيير اتجاه النظر. تحرّك بالأسهم أو بمفاتيح WASD، واضغط Shift للتسريع. في وضع الدرون، استخدم Space للصعود وCtrl للنزول. على الهاتف استخدم أزرار الشاشة.","Select a unit or landmark to go there. Drag to look around. Move with the arrows or WASD and hold Shift to speed up. In drone mode use Space to ascend and Ctrl to descend. On mobile use the on-screen controls.","لو لم يظهر المشهد، استخدم متصفحًا حديثًا يدعم WebGL 2 وفعّل تسريع الرسوميات ثم أعد فتح الجولة. إذا كانت الحركة بطيئة، خفّض الجودة وعدد الزوار.","If the scene does not load, use a current browser that supports WebGL 2, enable hardware acceleration and reopen the tour. For smoother movement, reduce quality and visitor count.")}
for code,ar,en,a,e in [
(400,"تعذّر فتح الرابط","Invalid request","راجع عنوان الصفحة أو ابدأ من الرئيسية.","Check the address or start from the home page."),
(403,"الوصول محدود","Access restricted","هذا الرابط غير متاح للزيارة العامة.","This link is unavailable for public access."),
(404,"الصفحة غير موجودة","Page not found","ربما تغيّر الرابط. يمكنك العودة إلى الرئيسية أو استكشاف الحدائق من المخطط العام.","This link may have changed. Return home or explore the gardens from the master plan."),
(429,"طلبات كثيرة في وقت قصير","Too many requests","انتظر قليلًا قبل فتح الجولة من جديد.","Please wait a moment before opening the tour again."),
(500,"تعذّر عرض الصفحة","Something went wrong","حدث خطأ أثناء تحميل الصفحة. حاول مرة أخرى بعد قليل.","Something went wrong while loading the page. Try again shortly."),
(502,"تعذّر الاتصال بالخادم","Connection interrupted","لم يصل ردّ من الخادم. حاول مجددًا بعد قليل.","The server did not respond. Please try again shortly."),
(503,"الجولة غير متاحة مؤقتًا","Tour temporarily unavailable","حاول فتح الجولة مرة أخرى بعد بضع دقائق.","Please open the tour again in a few minutes."),
(504,"انتهت مهلة الاتصال","Request timed out","استغرق تحميل الصفحة وقتًا طويلًا. أعد المحاولة بعد قليل.","This page took too long to load. Try again shortly.")]:
 pages[str(code)]=(ar,en,a,e,"","")
template="""<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">ROBOTS<title>ARHEAD | alsirah 3d tour | by sawabe</title><link rel="icon" href="BASEfavicon.svg"><meta name="theme-color" content="#103e34">
<style>@font-face{font-family:V;src:url(BASEassets/arabic.woff2)}@font-face{font-family:V;src:url(BASEassets/latin.woff2);unicode-range:U+0000-00FF}
*{box-sizing:border-box}body{margin:0;color:#fff9ea;background:#0c342c;font:18px/1.75 V,Arial,sans-serif}
main{min-height:100vh;min-height:100svh;display:flex;flex-direction:column;justify-content:space-between;gap:44px;padding:6vh 8vw;background:linear-gradient(270deg,#092f29 0%,#092f29ed 36%,#092f2955),url(BASEassets/hero.jpg) center/cover}
[dir=ltr] main{background:linear-gradient(90deg,#092f29,#092f29ed 36%,#092f2955),url(BASEassets/hero.jpg) center/cover}
header,nav,footer{display:flex;align-items:center;gap:16px;flex-wrap:wrap}header,footer{justify-content:space-between}img{width:184px}section{max-width:640px}h1{font-size:clamp(34px,5vw,64px);line-height:1.33;margin:6px 0 15px}p{margin:10px 0}b{font:500 clamp(50px,8vw,90px)/1.1 Georgia;color:#f1cd88}
a,button{color:inherit;font:inherit;text-underline-offset:5px}button,nav a{border:1px solid #fff6;border-radius:12px;background:#10392f80;padding:9px 20px;text-decoration:none;cursor:pointer;font-size:16px}
nav{margin-top:28px}nav a:first-child{background:#edc480;color:#102f29;border-color:transparent;font-weight:bold}footer{border-top:1px solid #fff4;padding-top:18px;font-size:14px}
[lang=ar] .en,[lang=en] .ar{display:none}a:hover,button:hover{filter:brightness(1.18);text-decoration:underline}
@media(max-width:650px){main{padding:30px 6vw;gap:30px}section{font-size:16px}nav{gap:9px}nav a{padding:9px 13px}img{width:146px}}
</style></head><body><main><header><a href="HOME"><img src="BASEassets/gardens-white.svg" alt="حدائق السيرة · Al Sirah Gardens"></a><button onclick="window.lang(document.documentElement.lang==='ar'?'en':'ar',true)"><span class="ar">English</span><span class="en">العربية</span></button></header><section>CODE<div class="ar"><h1>ARHEAD</h1><p>ARONE</p><p id="graphics">ARTWO</p></div><div class="en"><h1>ENHEAD</h1><p>ENONE</p><p>ENTWO</p></div><nav><a href="HOME"><span class="ar">الصفحة الرئيسية</span><span class="en">Home</span></a><a href="MAP"><span class="ar">المخطط العام</span><span class="en">Master plan</span></a></nav></section>
<footer><span dir="ltr">alsirah 3d tour | by sawabe</span><a href="BASEhelp.html"><span class="ar">المساعدة</span><span class="en">Help</span></a></footer></main>
<script>let query=new URLSearchParams(location.search).get('lang'),saved;try{saved=localStorage.getItem('alsirah_lang')}catch{}
function lang(l,persist){let en=l==='en',el=document.documentElement;el.lang=en?'en':'ar';el.dir=en?'ltr':'rtl';document.title=document.querySelector(en?'.en h1':'.ar h1').textContent+' | alsirah 3d tour | by sawabe';for(let a of document.links)a.search='?lang='+el.lang;if(persist)try{localStorage.setItem('alsirah_lang',el.lang);let u=new URL(location);u.searchParams.set('lang',el.lang);history.replaceState(null,'',u)}catch{}}
lang(query||saved)</script></body></html>"""
for key,copy in pages.items():
 page=template.replace('ROBOTS','<meta name="robots" content="noindex">' if key.isdigit() else '').replace('CODE','<b dir="ltr">'+key+'</b>' if key.isdigit() else '')
 for k,val in zip(['ARHEAD','ENHEAD','ARONE','ENONE','ARTWO','ENTWO'],copy):page=page.replace(k,val)
 write(p/(key+'.html'),page.replace('BASE','/').replace('HOME','/').replace('MAP','/map'))
 if not key.isdigit():write(d/(key+'.html'),page.replace('BASE','').replace('HOME','index.html').replace('MAP','index.html#map'))
for lang in ['arabic','latin']:
 f=Path('node_modules/@fontsource/vazirmatn/files/vazirmatn-'+lang+'-400-normal.woff2')
 shutil.copy(f,d/'assets'/(lang+'.woff2'))
write(d/'site.webmanifest',js(dict(name=name,short_name="Alsirah 3D",start_url="./",display="standalone",background_color="#103e34",theme_color="#103e34",icons=[dict(src=f"icon-{n}.png",sizes=f"{n}x{n}",type="image/png") for n in [192,512]])))
for f in ['site.webmanifest','favicon.ico','favicon.svg','apple-touch-icon.png','icon-192.png','icon-512.png']:shutil.copy(d/f,p/f)
shutil.copytree(d/'assets',p/'assets',dirs_exist_ok=True)
for f in ['api/mix.js','units.json']:
 (root/f).parent.mkdir(exist_ok=True);shutil.copy(v/f,root/f)
write(p/'robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\n')
write(root/'vercel.json',js(dict(framework=None,buildCommand=None,outputDirectory="public",trailingSlash=False,rewrites=[dict(source='/'+r,destination='/index.html') for r in ['map','tour','drone']],headers=[dict(source='/(.*)',headers=[dict(key="X-Content-Type-Options",value="nosniff"),dict(key="Referrer-Policy",value="strict-origin-when-cross-origin")])])))
index=(d/'index.html').read_text(encoding='utf8').replace('<html lang=','<html data-web lang=')
write(p/'index.html',index)
with zipfile.ZipFile('Alsirah-V6.3-Web.zip') as old:
 for n in old.namelist():
  if n.startswith('plans/') and n.endswith('.webp') and Path(n).name==n[6:]:
   out=p/n;out.parent.mkdir(exist_ok=True)
   if (d/n).stat().st_mtime>Path(old.filename).stat().st_mtime: raise ValueError('Changed plan '+n)
   out.write_bytes(old.read(n))
assert len(list((p/'plans').glob('*.webp')))==103
with zipfile.ZipFile(root.with_suffix('.zip'),'w',8,compresslevel=9) as z:
 for f in root.rglob('*'):
  if f.is_file():z.write(f,f.relative_to(root))
with zipfile.ZipFile(root.with_suffix('.zip')) as z:
 assert z.testzip() is None
 print(len(z.namelist()),Path(z.filename).stat().st_size)
 z.extractall('verify-vercel')

