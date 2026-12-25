const { chromium } = require('playwright'); const fs=require('fs'),path=require('path');
const ROOT='/home/user/mollerog/coroa-de-pedra', T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
(async()=>{ const [,, file, out, ...a]=process.argv; const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:760}});
 p.on('pageerror',e=>console.log('ERR',e.message)); p.on('console',m=>m.type()==='error'&&console.log('CON',m.text()));
 await p.route('http://jogo.local/**',r=>{const u=new URL(r.request().url());const f=u.pathname.startsWith('/s/')?'/tmp/s/'+u.pathname.slice(3):path.join(ROOT,u.pathname==='/'?'index.html':decodeURIComponent(u.pathname)); if(!fs.existsSync(f))return r.fulfill({status:404,body:''}); r.fulfill({status:200,contentType:T[path.extname(f)]||'text/plain',body:fs.readFileSync(f)})});
 await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
 await p.goto('http://jogo.local/'); await p.waitForFunction(()=>window.game&&!document.getElementById('boot'));
 const res=await p.evaluate(async([f,a])=>{ const m=await import('/s/'+f); return m.default(...a)},[file,a]);
 fs.writeFileSync(out,Buffer.from(res.split(',')[1],'base64')); await b.close(); })();
