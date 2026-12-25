const R='/home/user/coroa-de-pedra/';const {chromium}=require(R+'node_modules/@playwright/test');const fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}).catch(()=>chromium.launch());
const p=await b.newPage({viewport:{width:1400,height:900}});p.on('pageerror',e=>console.log('ERR',e.stack));p.on('console',m=>m.type()==='error'&&console.log('C',m.text()));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='jogo.local')return r.fulfill({status:200,body:''});const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);fs.existsSync(f)?r.fulfill({contentType:T[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
await p.goto('http://jogo.local/');await p.waitForFunction(()=>window.game&&!document.getElementById('boot'));
const out=await p.evaluate(async()=>{
 const I=m=>import('/js/'+m);const [sc,st,re,en,dr,ca]=await Promise.all([I('showcase.js'),I('state.js'),I('render/renderer.js'),I('entities.js'),I('render/draw.js'),I('render/cache.js')]);
 window.game.startGame('showcase');const {cam,view,app}=st;const G=()=>st.G,C=G().tile.length**.5/2;
 sc.montarVitrine(1,false,'unidades');app.running=false;app.paused=true;dr.style.cache=false;
 const ops=['','A','B','C'],nomes=['Atual (duas cabanas)','A: palha até o chão','B: entrada coberta','C: quintal com varal'];
 const clear=()=>{G().units.length=0;G().buildings.length=0;G().resources.length=0;G().effects.length=0;G().objectAt.fill(null);G().showcaseLabels=[];G().age=[1,1];};
 const casa=(x,y,model,flip=0,team=0)=>{const h=en.addBuilding('house',x,y,team,1);Object.assign(h,{id:7,era:1,model,flip});return h;};
 const draw=(op,z,dy=-22)=>{globalThis.__op=op;G().time=.4;cam.zoom=z;cam.x=0;cam.y=C*32+dy;re.render();re.render();};
 const grab=(g,W,H,dx,dy,w=W,h=H)=>{const d=dr.canvas.width/view.w;g.drawImage(dr.canvas,(view.w/2-W/2)*d,(view.h/2-H/2)*d,W*d,H*d,dx,dy,w,h);};
 const novo=(W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold 22px sans-serif';return [c,g];};
 const O={};
 // de perto: normal e espelhada
 {const w=340,h=330,[c,g]=novo(4*w,50+2*h);ops.forEach((op,i)=>{g.fillStyle='#fff';g.fillText(nomes[i],i*w+14,34);[0,1].forEach(f=>{clear();casa(C-1,C-1,1,f,f);draw(op,3);grab(g,w,h,i*w+2,50+f*h+2,w-4,h-4);});});O['1-de-perto']=c.toDataURL('image/png');}
 // no jogo: fileira de casas como na tela dele, zoom 1.2
 {const w=700,h=430,[c,g]=novo(2*w,2*(h+40));ops.forEach((op,i)=>{clear();[[-5,2,0],[-3,0,2],[-1,-2,1],[1,-4,0],[3,-6,2],[5,-8,1]].forEach(([a,d,m])=>casa(C+a,C+d+2,m));
   [[0,2],[1,2.6],[2.4,1]].forEach(([a,d],k)=>{const u=en.addUnit('villager',C+a,C+d,0);Object.assign(u,{fem:k===1,pose:.6,stance:'none',face:1});});
   draw(op,1.3,0);const x=(i%2)*w,y=Math.floor(i/2)*(h+40);g.fillStyle='#fff';g.fillText(nomes[i],x+14,y+28);grab(g,w,h,x+2,y+40,w-4,h-2);});O['2-no-jogo']=c.toDataURL('image/png');}
 return O;});
for(const k in out)fs.writeFileSync(__dirname+'/'+k+'.png',Buffer.from(out[k].split(',')[1],'base64'));await b.close();})();
