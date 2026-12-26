const R='/home/user/coroa-de-pedra/';const {chromium}=require(R+'node_modules/@playwright/test');const fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const p=await b.newPage({viewport:{width:1400,height:900}});p.on('pageerror',e=>console.log('ERR',e.stack));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='jogo.local')return r.fulfill({status:200,body:''});const rel=u.pathname==='/'?'index.html':u.pathname.slice(1);const f=rel==='js/render/works-art.js'?'/tmp/proto2/'+rel:path.join(R,rel);fs.existsSync(f)?r.fulfill({contentType:T[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
await p.goto('http://jogo.local/');await p.waitForFunction(()=>window.game&&!document.getElementById('boot'));
const out=await p.evaluate(async()=>{
 const I=m=>import('/js/'+m);const [sc,st,re,en,dr]=await Promise.all([I('showcase.js'),I('state.js'),I('render/renderer.js'),I('entities.js'),I('render/draw.js')]);
 window.game.startGame('showcase');const {cam,view,app}=st;const G=()=>st.G,C=Math.sqrt(G().tile.length)/2;
 sc.montarVitrine(1,false,'unidades');app.running=false;app.paused=true;dr.style.cache=false;
 const clear=()=>{G().units.length=0;G().buildings.length=0;G().resources.length=0;G().effects.length=0;G().objectAt.fill(null);G().showcaseLabels=[];G().age=[1,1];};
 const moinho=(x,y,look,era,flip=0,team=0)=>{const h=en.addBuilding('mill',x,y,team,1);Object.assign(h,{id:7,era,model:1,flip:!!flip},look&&{look});return h;};
 const vil=(x,y,team=0)=>{const u=en.addUnit('villager',x,y,team);Object.assign(u,{fem:false,pose:.6,stance:'none',face:1});};
 const set=e=>{clear();G().age=[e,e];};
 const draw=(z,dy)=>{G().time=.4;cam.zoom=z;cam.x=0;cam.y=C*32+dy;re.render();re.render();};
 const grab=(g,W,H,dx,dy)=>{const d=dr.canvas.width/view.w;g.drawImage(dr.canvas,(view.w/2-W/2)*d,(view.h/2-H/2)*d,W*d,H*d,dx,dy,W,H);};
 const novo=(W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold 22px sans-serif';return [c,g];};
 const O={};
 {const w=300,h=330,[c,g]=novo(4*w,80+2*h);['II','III','IV','V'].forEach((n,i)=>{['','nova'].forEach((l,r)=>{set(i+2);moinho(C-1,C-1,l,i+2);vil(C+.5,C+1.3);draw(3,-36);grab(g,w-4,h-4,i*w+2,40+r*(h+40)+2);g.fillStyle='#fff';g.fillText((r?'DEPOIS':'ANTES')+' · Era '+n,i*w+12,28+r*(h+40));});});O['1-eras']=c.toDataURL('image/png');}
 {const w=460,h=360,[c,g]=novo(2*w,44+h);['','nova'].forEach((l,i)=>{g.fillStyle='#fff';g.fillText(i?'DEPOIS · espelhado, vermelho':'ANTES · espelhado, vermelho',i*w+12,30);set(3);moinho(C-1,C-1,l,3,1,1);vil(C+1.3,C+.5,1);draw(3,-36);grab(g,w-4,h-4,i*w+2,44);});O['2-espelhado']=c.toDataURL('image/png');}
 return O;});
for(const k in out)fs.writeFileSync('/tmp/h/m-'+k+'.png',Buffer.from(out[k].split(',')[1],'base64'));await b.close();})();
