const R='/home/user/coroa-de-pedra/';const {chromium}=require(R+'node_modules/@playwright/test');const fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const p=await b.newPage({viewport:{width:1400,height:900}});p.on('pageerror',e=>console.log('ERR',e.stack));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='jogo.local')return r.fulfill({status:200,body:''});const rel=u.pathname==='/'?'index.html':u.pathname.slice(1);const f=rel==='js/render/homes-art.js'?'/tmp/proto/'+rel:path.join(R,rel);fs.existsSync(f)?r.fulfill({contentType:T[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
await p.goto('http://jogo.local/');await p.waitForFunction(()=>window.game&&!document.getElementById('boot'));
const out=await p.evaluate(async()=>{
 const I=m=>import('/js/'+m);const [sc,st,re,en,dr]=await Promise.all([I('showcase.js'),I('state.js'),I('render/renderer.js'),I('entities.js'),I('render/draw.js')]);
 window.game.startGame('showcase');const {cam,view,app}=st;const G=()=>st.G,C=Math.sqrt(G().tile.length)/2;
 sc.montarVitrine(1,false,'unidades');app.running=false;app.paused=true;dr.style.cache=false;
 const clear=()=>{G().units.length=0;G().buildings.length=0;G().resources.length=0;G().effects.length=0;G().objectAt.fill(null);G().showcaseLabels=[];G().age=[1,1];};
 const casa=(x,y,look,flip=0,team=0)=>{const h=en.addBuilding('house',x,y,team,1);Object.assign(h,{id:7,era:1,model:1,flip:!!flip},look&&{look});return h;};
 const vil=(x,y,team=0)=>{const u=en.addUnit('villager',x,y,team);Object.assign(u,{fem:false,pose:.6,stance:'none',face:1});};
 const draw=(z,dy)=>{G().time=.4;cam.zoom=z;cam.x=0;cam.y=C*32+dy;re.render();re.render();};
 const grab=(g,W,H,dx,dy)=>{const d=dr.canvas.width/view.w;g.drawImage(dr.canvas,(view.w/2-W/2)*d,(view.h/2-H/2)*d,W*d,H*d,dx,dy,W,H);};
 const novo=(W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold 24px sans-serif';return [c,g];};
 const O={};const v=['','nova'],nomes=['ANTES (no jogo hoje)','DEPOIS (proposta)'];
 {const w=460,h=380,[c,g]=novo(2*w,44+2*h);v.forEach((l,i)=>{g.fillStyle='#fff';g.fillText(nomes[i],i*w+14,30);[0,1].forEach(f=>{clear();casa(C-1,C-1,l,f,f);vil(C+.6,C+1.3,f);draw(3.4,-24);grab(g,w-4,h-4,i*w+2,44+f*h+2);});});O['1-antes-depois']=c.toDataURL('image/png');}
 {const w=420,h=260,[c,g]=novo(2*w,44+2*h);v.forEach((l,i)=>{g.fillStyle='#fff';g.fillText(nomes[i],i*w+14,30);[1.2,0.6].forEach((z,k)=>{clear();[[-3,1],[-1,-1],[1,-3]].forEach(([a,d])=>casa(C+a,C+d,l));vil(C+.6,C+1.6);vil(C+1.8,C+.2);draw(z,-20);grab(g,w-4,h-4,i*w+2,44+k*h+2);});});O['2-no-jogo']=c.toDataURL('image/png');}
 return O;});
for(const k in out)fs.writeFileSync('/tmp/h/'+k+'.png',Buffer.from(out[k].split(',')[1],'base64'));await b.close();})();
