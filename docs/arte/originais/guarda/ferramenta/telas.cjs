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
const s=async n=>{await p.waitForTimeout(350);await p.screenshot({path:'/mnt/project-files/guarda/'+modo+'-'+n+'.png'});};
await p.evaluate(async()=>{window.game.app.mapCode='5';window.game.startGame('debug');const [st,en,ui,bu,un,ab,W]=await Promise.all(['state','entities','ui','buildings','units','abrigo','guarda'].map(m=>import('/js/'+m+'.js')));const G=st.G;Object.assign(window,{st,en,ui,bu,un,W});
G.age[0]=2;G.fog.seen.fill(1);const B=window.B=G.buildings.find(b=>b.type==='keep');
const ore=window.ore=G.resources.filter(r=>r.type==='gold').sort((a,b)=>Math.hypot(a.x-B.x,a.y-B.y)-Math.hypot(b.x-B.x,b.y-B.y))[0];
const vs=window.vs=G.units.filter(u=>u.team===0&&u.type==='villager');for(let i=0;i<2;i++)vs.push(en.addUnit('villager',ore.x-2,ore.y+2+i,0));
vs.forEach(v=>un.startGather(v,ore));for(let i=0;i<5;i++){const [x,y]=bu.spawnTileNear(B);en.addUnit('warden',x,y,0);}
for(let i=0;i<100;i++)window.game.updateGame(.1);
G.seen={};const cam=st.cam;cam.zoom=innerWidth<900?1.1:1.6;cam.x=(ore.x-ore.y)*32;cam.y=(ore.x+ore.y)*16+10;window.game.app.paused=true;G.selection=[vs[0],vs[1]];ui.refreshActions();ui.updateUI();});
await s('1-botao');
await p.click('[data-action="ward"]');await p.click('[data-action="ward"]');
await p.evaluate(()=>{for(let i=0;i<160;i++)window.game.updateGame(.1);ui.refreshActions();ui.updateUI();});await s('2-escolta');
await p.evaluate(()=>{for(let i=0;i<3;i++){const u=en.addUnit(i<2?'soldier':'archer',ore.x+4,ore.y+4+i,1);u.state='attack';u.target=vs[i];}for(let i=0;i<30;i++)window.game.updateGame(.1);ui.refreshActions();ui.updateUI();});await s('3-luta');
await p.evaluate(()=>{st.G.selection=[B];ui.refreshActions();ui.updateUI();});await s('4-base');
await b.close();})();