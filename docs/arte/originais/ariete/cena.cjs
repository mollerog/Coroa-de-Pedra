const R='/home/user/mollerog/coroa-de-pedra/';
const {chromium}=require(R+'node_modules/@playwright/test');const fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760},serviceWorkers:'block'});p.on('pageerror',e=>console.log('ERR',e.stack));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='jogo.local')return r.fulfill({status:200,body:''});const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);fs.existsSync(f)?r.fulfill({contentType:T[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
await p.addInitScript(()=>{localStorage.setItem('cp_tut',JSON.stringify({v:1,main:'declined',hints:{},hintsOn:false}))});
await p.goto('http://jogo.local/');await p.waitForFunction(()=>window.game&&!document.getElementById('boot'));
await p.evaluate(async()=>{const S=await import('/js/state.js'),E=await import('/js/entities.js');window.game.app.mapCode='P-J-A-5';window.game.startGame('debug');const G=S.G;G.age=[4,4];S.G.resources.length;G.fog.seen&&G.fog.seen.fill(1);
 const k=G.buildings.find(b=>b.type==='keep'&&b.team===0);const cx=k.x+(k.x<24?13:-9),cy=k.y+2;
 G.resources.filter(r=>Math.hypot(r.x-cx,r.y-cy)<9).forEach(r=>E.kill?0:0);
 for(let i=-6;i<=6;i++){const y=cy+i;if(G.objectAt[y*G.size+cx])continue;const t=i===0?'stonegate':Math.abs(i)===4?'tower':'wall';try{E.addBuilding(t,cx,y,1,1)}catch(e){console.log(e)}}
 G.units=G.units.filter(u=>u.team===0&&u.type!=='villager');
 const add=(t,dx,dy,o={})=>Object.assign(E.addUnit(t,cx+dx,cy+dy,0),{face:-1},o);
 const g=G.buildings.find(b=>b.type==='stonegate'),w=G.buildings.find(b=>b.type==='wall'&&b.y===cy+2);
 const F={face:-1};add('ram',2.2,.45,{...F,state:'attack',target:g,attackAnim:.17,cooldown:4});add('ram',2.3,2.7,{...F,state:'attack',target:w,cooldown:.5});
 for(let i=0;i<4;i++){add('swordsman',1.9+(i%2)*.7,4+i*.5,F);add('archer',4+(i%2)*.7,4+i*.5,F);}
 const c=S.cam;c.zoom=1.7;c.x=(cx+2-cy)*32;c.y=(cx+2+cy)*16-6;window.game.app.paused=true;G.selection=[];window.cc=[cx,cy];});
await p.waitForTimeout(700);await p.addStyleTag({content:'body>*:not(canvas):not(:has(canvas)){visibility:hidden!important}'});await p.screenshot({path:'/mnt/project-files/ariete/6-no-jogo-maior.png'});await b.close();})();
