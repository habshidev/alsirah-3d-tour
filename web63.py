from pathlib import Path
import zipfile,sys,io
sys.path.insert(0,'deps63')
from PIL import Image
v=Path('V6');d=v/'dist'
with zipfile.ZipFile('Alsirah-V6.3-Web.zip','w',8,compresslevel=9) as z:
 z.writestr('index.html',(d/'index.html').read_bytes().replace(b'<html lang=',b'<html data-web lang='))
 for f in (d/'assets').glob('*'):z.write(f,f.relative_to(d))
 for f in ['api/mix.js','units.json']:z.write(v/f,f)
 for f in (d/'plans').glob('*.webp'):
  im=Image.open(f)
  if len(z.namelist())==8: print(im.size,im.mode)
  im.thumbnail((1500,1500),Image.Resampling.LANCZOS)
  stream=io.BytesIO();im.save(stream,'WEBP',quality=78,method=5)
  z.writestr(f.relative_to(d).as_posix(),min(stream.getvalue(),f.read_bytes(),key=len))
with zipfile.ZipFile('Alsirah-V6.3-Web.zip') as z:
 assert z.testzip()==None and len([n for n in z.namelist() if n.endswith('.webp')])==103 and b'<html data-web' in z.read('index.html')
 print(len(z.namelist()),Path(z.filename).stat().st_size)
