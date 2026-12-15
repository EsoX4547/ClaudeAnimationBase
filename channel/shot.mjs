import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [,,page,out,w,h]=process.argv; const b=await chromium.launch(); const p=await b.newPage({viewport:{width:+w,height:+h}});
p.on('pageerror',e=>console.log('ERR',e)); p.on('console',m=>console.log(m.text()));
await p.goto('file://'+process.cwd()+'/'+page); await p.waitForFunction('window.READY'); await p.screenshot({path:out}); await b.close();
