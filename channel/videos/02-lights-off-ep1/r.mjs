import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'; import http from 'http'; import fs from 'fs'; import path from 'path';
const dir=process.cwd(), mime={'.js':'text/javascript','.html':'text/html','.json':'application/json','.otf':'font/otf','.ttf':'font/ttf'};
const srv=http.createServer((q,s)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]));s.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).on('error',()=>{s.statusCode=404;s.end()}).pipe(s);}).listen(0);
await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message)); p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text())});
await p.goto(`http://localhost:${srv.address().port}/${process.env.PG||'index.html'}`); await p.waitForFunction('window.READY',null,{timeout:20000});
const mode=process.argv[2];
if(mode==='stills'){fs.mkdirSync('stills',{recursive:true});for(const t of process.argv.slice(3)){const d=await p.evaluate(t=>{render(t);return c.toDataURL('image/jpeg',.85)},+t);fs.writeFileSync(`stills/s_${t}.jpg`,Buffer.from(d.split(',')[1],'base64'));}}
else{const [a,z]=[+process.argv[3],+process.argv[4]];fs.mkdirSync('frames',{recursive:true});const t0=Date.now();
 for(let i=a;i<z;i++){const d=await p.evaluate(t=>{render(t);return c.toDataURL('image/png')},i/30);fs.writeFileSync(`frames/${String(i).padStart(4,'0')}.png`,Buffer.from(d.split(',')[1],'base64'));}
 console.log('frames',a,z,(Date.now()-t0)/1000,'s');}
await b.close();srv.close();
