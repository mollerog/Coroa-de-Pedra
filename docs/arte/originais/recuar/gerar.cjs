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
await p.evaluate(async()=>{window.game.app.mapCode='5';window.game.startGame('debug');const [st,en,ui,bu,un,ab]=await Promise.all(['state','entities','ui','buildings','units','abrigo'].map(m=>import(`/js/${m}.js`)));const G=st.G;Object.assign(window,{st,en,ui,bu,un,ab});
G.age[0]=4;G.fog.seen.fill(1);const B=window.B=G.buildings.find(b=>b.type==='keep');B.maxHp=B.hp=1800;
for(let i=0;i<13;i++){const [x,y]=bu.spawnTileNear(B);en.addUnit('villager',x,y,0);}
const near=[...G.resources].filter(r=>r.type!=='fish'&&un.exposed(r)).sort((a,b)=>Math.hypot(a.x-B.x,a.y-B.y)-Math.hypot(b.x-B.x,b.y-B.y));
G.units.filter(u=>u.team===0&&u.type==='villager').forEach((u,i)=>un.startGather(u,near[(i*3)%24]));
for(let i=0;i<60;i++)window.game.updateGame(.1);
G.seen={};st.cam.x=(B.x-B.y)*32;st.cam.y=(B.x+B.y)*16+(innerWidth<900?70:60);st.cam.zoom=innerWidth<900?.75:1;window.game.app.paused=true;G.selection=[];ui.refreshActions();ui.updateUI();});
await s('1-antes');
await p.click('#btnBell');await p.evaluate(()=>{for(let i=0;i<14;i++)window.game.updateGame(.1);ui.updateUI();});await s('2-recuar');
await p.evaluate(()=>{for(let i=0;i<90;i++)window.game.updateGame(.1);const [x,y]=[B.x+7,B.y+4];for(let i=0;i<4;i++){const u=en.addUnit('soldier',x+i%2,y+(i>>1),1);u.hp=u.maxHp=500;}
B.cooldown=0;for(let i=0;i<3;i++)window.game.updateGame(.05);st.G.selection=[B];ui.refreshActions();ui.updateUI();});await s('3-dentro');
await p.evaluate(()=>{for(const u of st.G.units.filter(u=>u.team===1&&u.type==='soldier'))en.kill(u);for(let i=0;i<4;i++){const [x,y]=bu.spawnTileNear(B);en.addUnit(i%2?'soldier':'archer',x,y,0);}st.G.selection=st.G.units.filter(u=>u.team===0&&u.type!=='villager'&&u.type!=='scout');ui.refreshActions();ui.updateUI();});await s('4-tropa');
await b.close();})();
