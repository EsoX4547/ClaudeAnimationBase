import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'; import fs from 'fs';
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e)); await p.goto('file://'+process.cwd()+'/motion.html'); await p.waitForFunction('window.READY');
fs.rmSync('mframes',{recursive:true,force:true});fs.mkdirSync('mframes'); const N=7*30;
for(let i=0;i<N;i++){const d=await p.evaluate(t=>{render(t);return c.toDataURL('image/png')},i/30); fs.writeFileSync(`mframes/${String(i).padStart(4,'0')}.png`,Buffer.from(d.split(',')[1],'base64'));}
await b.close();
