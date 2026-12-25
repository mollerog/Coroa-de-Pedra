const R='/home/user/coroa-de-pedra/';const {chromium}=require(R+'node_modules/@playwright/test');const fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
module.exports=async(fn,args,vp={width:1400,height:900},prefix='')=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}).catch(()=>chromium.launch());
const p=await b.newPage({viewport:vp});p.on('pageerror',e=>console.log('ERR',e.stack));p.on('console',m=>(m.type()==='error')&&console.log('C',m.text()));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='jogo.local')return r.fulfill({status:200,body:''});const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);fs.existsSync(f)?r.fulfill({contentType:T[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
await p.goto('http://jogo.local/');await p.waitForFunction(()=>window.game&&!document.getElementById('boot'));
const out=await p.evaluate(fn,args);
for(const k in out){if(out[k].startsWith('data:image'))fs.writeFileSync('/home/user/prev/'+prefix+k+'.png',Buffer.from(out[k].split(',')[1],'base64'));else console.log(k,out[k]);}await b.close();};
