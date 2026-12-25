// uso: node gerar.cjs <pc|cel>
const R='/home/user/coroa-de-pedra/';const {chromium}=require(R+'node_modules/@playwright/test');const fs=require('fs'),path=require('path');
const modo=process.argv[2];const V={pc:{width:1280,height:800},cel:{width:390,height:780}}[modo];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const c=await b.newContext({viewport:V,hasTouch:modo!=='pc',isMobile:modo!=='pc',deviceScaleFactor:modo==='pc'?1:2,serviceWorkers:'block'});const p=await c.newPage();
p.on('pageerror',e=>console.log('ERR',e.stack));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='jogo.local')return /fonts\.(googleapis|gstatic)/.test(u.host)?r.continue().catch(()=>{}):r.fulfill({status:200,body:''});const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);fs.existsSync(f)?r.fulfill({contentType:T[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
await p.addInitScript(()=>{localStorage.setItem('cp_tut',JSON.stringify({v:1,main:'declined',hints:{},hintsOn:false}));localStorage.setItem('cp_relics','0');});
await p.goto('http://jogo.local/');await p.waitForFunction(()=>window.game&&!document.getElementById('boot'));
const s=async n=>{await p.waitForTimeout(350);await p.screenshot({path:`/mnt/project-files/recuar/${modo}-${n}.png`});};
await p.evaluate(async()=>{window.game.app.mapCode='5';window.game.startGame('debug');const [st,en,ui,bu,cm]=await Promise.all(['state','entities','ui','buildings','camera'].map(m=>import(`/js/${m}.js`)));const G=st.G;Object.assign(window,{st,en,ui,bu,cm});
G.age[0]=4;G.fog.seen.fill(1);const B=window.B=G.buildings.find(b=>b.type==='keep');B.maxHp=B.hp=1800;
window.T=en.addBuilding('tower',B.x+7,B.y+4,0,1);window.L=en.addBuilding('stonetower',B.x+4,B.y+7,0,1);
window.V=[];for(const [q,k] of [[T,'villager'],[L,'soldier']]){const l=[];for(let i=0;i<3;i++){const [x,y]=bu.spawnTileNear(q);l.push(en.addUnit(k,x,y,0));}V.push(l);}
G.seen={};const cx=B.x+6,cy=B.y+6;st.cam.x=(cx-cy)*32;st.cam.y=(cx+cy)*16+40;st.cam.zoom=1.1;window.game.app.paused=true;});
for(const [k,q] of [[0,'T'],[1,'L']]){await p.evaluate(k=>{st.G.selection=V[k];ui.refreshActions();ui.updateUI();},k);await p.click('[data-action="shelter"]');if(!k)await s('t1-abrigar');
const c=await p.evaluate(q=>{const b=window[q],r=document.getElementById('game').getBoundingClientRect(),[x,y]=cm.worldToScreen(b.x+.5,b.y+.5);return [r.left+x,r.top+y-18];},q);
await p.evaluate(()=>{window.game.app.paused=false;});modo==='pc'?await p.mouse.click(...c):await p.touchscreen.tap(...c);await p.evaluate(()=>{window.game.app.paused=true;});}
await p.evaluate(()=>{for(let i=0;i<70;i++)window.game.updateGame(.1);for(let i=0;i<5;i++){const u=en.addUnit('soldier',B.x+7+i%3,B.y+7+(i/3|0),1);u.hp=u.maxHp=500;}T.cooldown=L.cooldown=L.crewCd=0;for(let i=0;i<3;i++)window.game.updateGame(.05);st.G.selection=[L];ui.refreshActions();ui.updateUI();});await s('t2-torres');
console.log(await p.evaluate(()=>[T,L].map(b=>(b.shelter||[]).length).join()));
await b.close();})();
