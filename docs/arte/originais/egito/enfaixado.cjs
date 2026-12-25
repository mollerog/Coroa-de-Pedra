// Protótipo de desenho da Ammit. Não entra no jogo. Uso: node ammit.cjs <repo> <saida.png>
const R=require('path').resolve(process.argv[2])+'/';const OUT=process.argv[3];const {chromium}=require(R+'node_modules/@playwright/test');const fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const p=await b.newPage({viewport:{width:1400,height:900}});p.on('pageerror',e=>console.log('ERR',e.stack));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='jogo.local')return r.fulfill({status:200,body:''});const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);fs.existsSync(f)?r.fulfill({contentType:T[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
await p.addInitScript(()=>localStorage.setItem('cp_type','desert'));
await p.goto('http://jogo.local/');await p.waitForFunction(()=>window.game&&!document.getElementById('boot'));
const url=await p.evaluate(async()=>{
 const I=m=>import('/js/'+m);const [st,re,en,dr,cm,sp,fa]=await Promise.all(['state.js','render/renderer.js','entities.js','render/draw.js','camera.js','render/sprites.js','render/fauna-art.js'].map(I));
 const {fill,line,clipped,at,leg,paw,dot,TAU}=fa;
 window.game.startGame('normal');const {cam,view,app}=st;app.running=false;app.paused=true;const G=st.G;G.spectate=true;if(G.fog)G.fog.on=false;
 const N=Math.round(Math.sqrt(G.tile.length)),C0=N/2|0;
 const clear=()=>{G.units.length=0;G.buildings.length=0;G.resources.length=0;G.effects.length=0;G.objectAt.fill(null);G.guards=[];G.fauna=[];G.villages=[];G.relics=null;};clear();
 G.tile.fill(2);if(G.lift)G.lift.fill(0);(await I('render/ground.js')).buildGround();
 const ua=await I('render/units-art.js');const {part,stick,TORSO,humanLeg,stride,arm,face,slash,OUT,SKIN,GOLD}=ua;ua.setNear(true);
 const TAN='#c98e5f',TAN_D='#a26d44',LINEN='#f2ead6',LINEN_D='#cbbd9a',BRONZE='#d9a344',BRONZE_L='#f6d489';
 const TEAM=['#2f6fd6','#c23b32'];
 const E=(x,y,rx,ry,c)=>{const g=dr.ctx;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=c;g.fill();};
 const W0='#e6dcc0',W1='#c3b28c',W2='#8f7d5c';
 const wraps=(n,y0,y1,x0=-6,x1=7)=>{for(let i=0;i<n;i++){const y=y0+(y1-y0)*i/n;line(`M${x0} ${y+(i%2?1.4:-.2)}L${x1} ${y+(i%2?-.4:1.2)}`,i%3===2?W2:W1,.55);}};
 const strip=(x,y,sw,len,c=W0)=>{const d=`M${x} ${y}C${x-2-sw} ${y+1}${' '}${x-3-sw*2} ${y+len*.6} ${x-4-sw*3} ${y+len}`;line(d,OUT,2);line(d,c,1.1);};
 const limbW=(x0,y0,x1,y1,w)=>{stick(x0,y0,x1,y1,w,W0);const n=4;for(let i=1;i<n;i++){const k=i/n,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k;line(`M${x-w/2} ${y-.3}L${x+w/2} ${y+.5}`,W2,.5);}};
 const mask=c=>{const d='M-3.4-1.6C-3.6-5 -.8-6 1.2-5.4C3.4-4.8 4-2.6 3.8-.6C3.6 1.8 2.6 3.4 1 3.6C-.2 3.6-1 3-1.4 2L-3.8 4.2L-4.8 3.4C-4 2-3.6.4-3.4-1.6Z';
   part(d,GOLD,()=>{for(const y of[-4.2,-2.2,-.2,1.8])line(`M-5 ${y+1.4}L-.6 ${y}`,c,1.1);E(2.6,.8,1.6,2.4,'rgba(130,80,20,.25)');},1);
   line('M-.6-5.6C-.8-3-.6-.4-1.4 2',OUT,.5);
   E(1.9,-1.4,1.25,.85,'#160c04');dot(2.1,-1.4,.5,'#7ff0c8');line('M.4-2.8L3.6-2.6','#2f6f9f',.7);line('M3-1.2L4-.2','#160c04',.55);line('M1.4 1.6L3 1.5','#7a4a18',.55);};
 const blade=()=>{stick(0,1.8,0,-1,1.1,'#6e4a2c');part('M-1-1L-1.1-6L0-8.6L1.1-6L1-1Z','#d9a344',()=>line('M0-7.6L0-1.6','#f6d489',.5),.8);};
 const guard=(o,color)=>{const u={id:0,walking:!!o.walk};const g0=G.time;if(o.walk!=null)G.time=o.walk/2.07;else G.time=1.2;const g=stride(u);G.time=g0;
   if(o.walk!=null){g.n=[g.n[0]*.6,g.n[1]*.4];g.f=[g.f[0]*.6,g.f[1]*.4];}   // arrasta os pés
   const v=o.blow||0,sink=o.rise!=null?(1-o.rise)*17:0;
   E(0,.3,6.5,1.9,'rgba(40,25,5,.3)');
   dr.ctx.save();if(o.rise!=null){dr.ctx.beginPath();dr.ctx.rect(-40,-60,80,60.2);dr.ctx.clip();dr.ctx.translate(0,sink);}
   humanLeg(true,g,W1,W2);humanLeg(false,g,W0,W1);
   for(const[fx,fy,c]of[[g.f[0]+1.2,g.f[1],W2],[g.n[0]-.6,g.n[1],W1]])for(const k of[.25,.55])line(`M${fx*k-1.6} ${g.y+(fy-g.y)*k}l3.2 .9`,c,.6);
   at(0,g.y,.13+v*.16,()=>{
     const sw=o.walk!=null?g.sw*.6:.2,hx=v>0?8.6:v<0?-4:8.4,hy=v>0?-5.4:v<0?-12.6:-6.2+sw;
     strip(-2,-9,sw,9,W1);
     limbW(3.4,-7.8,9+Math.max(0,v),-7.4-sw,2.4);dot(9.4+Math.max(0,v),-7.4-sw,1.4,OUT);dot(9.4+Math.max(0,v),-7.4-sw,1,W1);
     part(TORSO,W0,()=>{E(2.6,-5,2.2,4,'rgba(90,70,40,.25)');wraps(8,-10,-1);E(1.6,-4.4,1,1.6,'#4a3a26');});
     part('M-3.8-2L4-2.2L4.6 2.6L2.6 1.8L1.8 4.4L-.4 2.4L-2.6 4L-4.4 2Z',W0,()=>wraps(4,-2,4),.95);
     line('M-3.8-1.8L4.1-2',OUT,2.2);line('M-3.8-1.8L4.1-2',color,1.3);dot(1.4,-1.9,1.1,GOLD);
     strip(-3.4,-1.6,sw,7,color);
     part('M-3-8.8C-1.6-6.4 2.2-6 4-8.6C3-9.6 2-10 .4-10C-1.4-10-2.4-9.6-3-8.8Z',color,()=>line('M-2.4-8.4C-1-7.2 2-7 3.4-8.4',GOLD,.8),.8);
     at(.9,-13,.08-v*.08,()=>{strip(-3,-1,sw,8);mask(color);});
     if(v>0)at(-.6,-7.4,0,()=>slash(.25,18,-1.2,.5));
     at(hx,hy,v>0?1.7:v<0?-.7:1.0,blade);limbW(-2.6,-7.6,hx,hy,2.6);dot(hx,hy,1.55,OUT);dot(hx,hy,1.15,W0);
   });
   dr.ctx.restore();
   if(o.rise!=null){const n=[[-7,.2,2.6],[-3,1.2,3.2],[2,1.4,3.4],[6,.4,2.8],[0,-.2,4.4]];for(const[x,y,r]of n)E(x,y,r,r*.45,'#b8894f');for(const[x,y]of[[-9,-3],[8,-4],[5,-8],[-6,-7]])dot(x,y,.7,'#b8894f');E(0,.6,4,1.1,'#d9ae70');}
 };
 const fig=(sx,sy,z,face_,o,color)=>{const g=dr.ctx;g.save();g.translate(sx,sy);g.scale(z*face_,z);guard(o,color);g.restore();};
 const c=document.createElement('canvas');c.width=1400;c.height=1250;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,c.width,c.height);
 const title=(t,x,y,s=24)=>{g.fillStyle='#fff';g.font=`bold ${s}px sans-serif`;g.fillText(t,x,y);};
 const view0=(z)=>{clear();cam.zoom=z;cam.x=0;cam.y=C0*32;G.time=1.3;re.render();};
 const grab=(x,y,w,h)=>{const d=dr.canvas.width/view.w;g.drawImage(dr.canvas,(view.w/2-w/2)*d,(view.h/2-h/2)*d,w*d,h*d,x,y,w,h);};
 title('Enfaixado: proposta de desenho (de perto)',16,32);
 [[1,TEAM[0],2],[-1,TEAM[0],466],[1,TEAM[1],930]].forEach(([f,col,x])=>{view0(2);fig(view.w/2,view.h/2+135,10.5,f,{},col);grab(x,48,462,440);});
 title('Poses',16,526);
 [['Saindo da areia',{rise:.4}],['Andando',{walk:.12}],['Andando',{walk:.62}],['Armando o golpe',{blow:-1}],['Golpe',{blow:1}]].forEach(([n,o],i)=>{view0(2);fig(view.w/2,view.h/2+75,6.5,1,o,TEAM[0]);grab(i*280+2,540,276,290);title(n,i*280+12,566,17);});
 title('Em tamanho de jogo (zoom normal ampliado 2x): 3 Enfaixados contra 3 Lanceiros atuais, com um Aldeão',16,872);
 view0(2);const mk=(t,x,y,f,tm)=>{const u=en.addUnit(t,C0+x,C0+y,tm);Object.assign(u,{face:f,stance:'none'});return u;};
 G.units.length=0;G.age=[3,3];const us=[mk('soldier',1.4,-2.6,-1,1),mk('soldier',2.2,-1.8,-1,1),mk('soldier',3,-1,-1,1),mk('villager',-4,2,1,0)];G.units.length=0;
 [[-2.6,1.4,{}],[-1.8,2.2,{blow:1}],[-1,3,{rise:.5}]].forEach(([x,y,o])=>{const p=cm.worldToScreen(C0+x,C0+y);fig(p[0],p[1],cam.zoom,1,o,TEAM[0]);});us.forEach(u=>sp.drawUnit(u));grab(2,888,1396,360);
 return c.toDataURL('image/png');});
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
