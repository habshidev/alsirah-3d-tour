const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'dist')
http.createServer((req,res)=>{
let url;try{url=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400);return res.end()}
let local=path.resolve(root,'.'+(url==='/'?'/index.html':url))
if(!local.startsWith(root+path.sep)||!fs.statSync(local,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);return res.end()}
let types={'.html':'text/html; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.pdf':'application/pdf','.txt':'text/plain; charset=utf-8'}
res.setHeader('Content-Type',types[path.extname(local)]||'application/octet-stream')
fs.createReadStream(local).pipe(res)
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'))
