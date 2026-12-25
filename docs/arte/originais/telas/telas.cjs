// uso: node telas.cjs <prefixo> <pc|cel|deitado>
const R='/home/user/coroa-de-pedra/';const {chromium}=require(R+'node_modules/@playwright/test');const fs=require('fs'),path=require('path');
const [,,pre,modo]=process.argv;const V={pc:{width:1280,height:800},cel:{width:390,height:780},deitado:{width:844,height:390}}[modo];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json','.woff2':'font/woff2'};
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const c=await b.newContext({viewport:V,hasTouch:modo!=='pc',isMobile:modo!=='pc',deviceScaleFactor:modo==='pc'?1:2,serviceWorkers:'block'});const p=await c.newPage();
p.on('pageerror',e=>console.log('ERR',e.stack));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='jogo.local'){if(/fonts\.(googleapis|gstatic)/.test(u.host))return r.continue().catch(()=>{});return r.fulfill({status:200,body:''});}const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);fs.existsSync(f)?r.fulfill({contentType:T[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
await p.addInitScript(()=>localStorage.setItem('cp_tut',JSON.stringify({v:1,main:'declined',hints:{},hintsOn:false})));
await p.goto('http://jogo.local/');await p.waitForFunction(()=>window.game&&!document.getElementById('boot'));await p.waitForTimeout(500);
const s=async n=>{await p.waitForTimeout(250);await p.screenshot({path:`/home/user/prev/${pre}_${modo}_${n}.png`});};
await s('menu');
const bt=await p.$$eval('#overlay button',l=>l.map(e=>e.id+'|'+e.textContent.trim().slice(0,30)));console.log(bt.join(' ; '));
for(const [n,re] of [['nova',/^Nova partida/],['opcoes',/^Op/],['ajuda',/^Como jogar|^Ajuda/]]){const e=p.locator('#overlay button').filter({hasText:re}).first();if(!await e.count()){console.log('sem',n);continue;}await e.click();await s(n);const v=p.locator('#overlay button').filter({hasText:/Voltar|←/}).first();if(await v.count())await v.click();else await p.reload().then(()=>p.waitForFunction(()=>window.game&&!document.getElementById('boot')));}
await p.evaluate(async()=>{window.game.startGame('normal');const st=await import('/js/state.js'),en=await import('/js/entities.js'),ui=await import('/js/ui.js');const G=st.G;window.__s=st;window.__u=ui;Object.assign(G.res,{food:1240,wood:860,gold:415,stone:90});G.age[0]=3;const B=G.buildings.find(b=>b.team===0);window.__B=B;
const add=(t,x,y)=>en.addBuilding(t,B.x+x,B.y+y,0,true);window.__q=add('barracks',6,0);for(const [t,k] of [['soldier',5],['archer',4],['cavalry',3]])for(let i=0;i<k;i++)en.addUnit(t,B.x+5+i*.8,B.y+6+(t==='archer'?1:t==='cavalry'?2:0),0);st.cam.x=(B.x-B.y)*32+60;st.cam.y=(B.x+B.y)*16+130;if(innerWidth<900)st.cam.zoom=.8;});
const sel=async(n,f)=>{await p.evaluate(f);await p.evaluate(()=>{window.__u.refreshActions();window.__u.updateUI();});await s(n);};
await sel('base',()=>{const G=window.__s.G;G.selection=[window.__B];});
await sel('aldeao',()=>{const G=window.__s.G;G.selection=[G.units.find(u=>u.type==='villager'&&u.team===0)];});
await sel('tropa',()=>{const G=window.__s.G;G.selection=G.units.filter(u=>u.team===0&&u.type!=='villager');});
await sel('quartel',()=>{const G=window.__s.G,q=window.__q;q.queue=['soldier','soldier','swordsman'];q.trainTime=3;G.pop=[1,1];G.selection=[q];});
await p.click('#btnIdle');await s('aldeoes');await p.click('#btnIdle').catch(()=>{});
await p.click('#btnMenu');await s('pausa');
await b.close();})();
