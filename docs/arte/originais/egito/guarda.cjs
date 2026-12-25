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
 // khopesh: origem = punho; a lâmina sobe e curva em foice
 const khopesh=()=>{stick(0,2.2,0,-1,1.1,'#6e4a2c');stick(-1.3,-1,1.3,-1,.9,GOLD);
   part('M-.8-1.4L-.9-5.6C-.8-8.4 1-11.4 4.4-12.2C6.4-12.6 7.6-11.4 7.4-9.6C6.4-10.6 4.8-10.6 3.6-9.8C1.8-8.6 1-7 .9-5.2L.9-1.4Z',BRONZE,()=>line('M-.3-2L-.4-5.6C-.2-8 1.4-10.6 4.4-11.5',BRONZE_L,.6),.8);};
 const shield=c=>{const d='M-4.4 6L-4.4-4C-4.4-8.6-2.4-10.6 0-10.6C2.4-10.6 4.4-8.6 4.4-4L4.4 6Z';part(d,c,()=>{fill('M0-11L5-11L5 7L0 7Z','rgba(0,0,0,.2)');line('M-4.4-3.6L4.4-3.6M-4.4 3L4.4 3',LINEN,1);E(0,-.3,1.7,1.7,GOLD);E(-.4,-.7,.6,.6,BRONZE_L);},1.1);};
 const nemes=c=>{part('M-2-3.8C-.6-5.4 2.4-5.2 3.6-2.6L3-1.8C1.6-2.6.4-2.4-.4-1.4C-1 0-.6 2.4.4 4.6C-1.4 5.6-3.8 5.2-5 3.8C-3.6 2.4-4.4-.2-3.8-1.8C-3.4-2.8-2.8-3.4-2-3.8Z',LINEN,()=>{line('M-6-2L2-6M-6.4.6L3.6-4.4M-6 3L0-.2M-5 5.4L1 2.4',c,1.1);},.95);
   line('M-2.6-3.1C-.4-4.2 2-3.8 3.5-2.4',GOLD,.9);dot(3.4,-3,.7,GOLD);};
 const guard=(o,color)=>{const u={id:0,walking:!!o.walk};const g0=G.time;if(o.walk!=null)G.time=o.walk/2.07;else G.time=1.2;const g=stride(u);G.time=g0;
   const v=o.blow||0,lunge=Math.max(0,v)*2.2;if(v){g.f=[1.5+lunge*1.1,0];g.n=[-1.1-Math.abs(v)*1.6,0];g.y+=Math.max(0,v)*.7;}
   E(0,.3,6.5,1.9,'rgba(40,25,5,.3)');
   humanLeg(true,g,TAN_D,'#6e4a2c');humanLeg(false,g,TAN,'#8a5e38');
   at(lunge,g.y,(o.walk!=null?.05:0)+v*.13,()=>{
     const pull=o.pull||0,sx=pull?11.8:8-Math.max(0,v)*.6,sy=pull?-6:-2.6;
     arm(3.4,-7.8,sx-1,sy,1,TAN_D,TAN_D);
     part(TORSO,TAN,()=>{E(2.4,-5.4,2,3.4,'rgba(120,70,40,.28)');line('M.6-6.2C1.8-5.4 3-5.4 4-6',TAN_D,.55);line('M1-4.6L1-2',TAN_D,.5);});
     part('M-3.8-2L4-2.2C4.8 0 5.4 2 5.8 4.2C2.6 5.2-2 5.2-5 4.2C-4.8 2-4.4 0-3.8-2Z',LINEN,()=>{line('M-2.6-1L-3.6 5M-.6-1L-1 5.4M3-1L4.2 5',LINEN_D,.6);});
     part('M.4-1.6L3.2-1.6L4 5.4L.2 5.6Z',color,()=>line('M.4 4.4L4 4.2',GOLD,1),.8);
     line('M-3.8-1.8L4.1-2',OUT,2.2);line('M-3.8-1.8L4.1-2',GOLD,1.3);
     part('M-3.2-8.8C-1.6-6.2 2.2-5.8 4.2-8.6C3.4-9.6 2.2-10 .4-10C-1.4-10-2.6-9.6-3.2-8.8Z',GOLD,()=>line('M-2.6-8.2C-1-6.8 2-6.6 3.6-8.2',color,.9),.8);
     at(.9,-13,v*-.06,()=>{face();nemes(color);});
     at(sx,sy,pull?.5:.04,()=>{dr.ctx.scale(.72,.72);shield(color);});
     const ang=v>0?-.5+2.25*v:v<0?-.22+.75*v:(pull?-1.05:-.85),hx=v>0?-3.4+8*v:v<0?-5-.4*-v:-5,hy=v>0?-13+6.4*v:v<0?-3+9.4*v:-3;
     if(v>0)at(-.6,-7.4,0,()=>slash(.25,20,-1.75,.2));
     at(hx,hy,ang,khopesh);arm(-2.6,-7.6,hx,hy,1,TAN,TAN);
   });};
 const fig=(sx,sy,z,face_,o,color)=>{const g=dr.ctx;g.save();g.translate(sx,sy);g.scale(z*face_,z);guard(o,color);g.restore();};
 const c=document.createElement('canvas');c.width=1400;c.height=1250;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,c.width,c.height);
 const title=(t,x,y,s=24)=>{g.fillStyle='#fff';g.font=`bold ${s}px sans-serif`;g.fillText(t,x,y);};
 const view0=(z)=>{clear();cam.zoom=z;cam.x=0;cam.y=C0*32;G.time=1.3;re.render();};
 const grab=(x,y,w,h)=>{const d=dr.canvas.width/view.w;g.drawImage(dr.canvas,(view.w/2-w/2)*d,(view.h/2-h/2)*d,w*d,h*d,x,y,w,h);};
 title('Guarda de khopesh: proposta de desenho (de perto)',16,32);
 [[1,TEAM[0],2],[-1,TEAM[0],466],[1,TEAM[1],930]].forEach(([f,col,x])=>{view0(2);fig(view.w/2,view.h/2+115,11,f,{},col);grab(x,48,462,440);});
 title('Poses',16,526);
 [['Andando',{walk:.12}],['Andando',{walk:.62}],['Armando o golpe',{blow:-1}],['Golpe',{blow:1}],['Puxando o escudo',{pull:1}]].forEach(([n,o],i)=>{view0(2);fig(view.w/2,view.h/2+75,6.5,1,o,TEAM[0]);grab(i*280+2,540,276,290);title(n,i*280+12,566,17);});
 title('Em tamanho de jogo (zoom normal ampliado 2x): 3 Guardas contra 3 Lanceiros atuais, com um Aldeão',16,872);
 view0(2);const mk=(t,x,y,f,tm)=>{const u=en.addUnit(t,C0+x,C0+y,tm);Object.assign(u,{face:f,stance:'none'});return u;};
 G.units.length=0;G.age=[3,3];const us=[mk('soldier',1.4,-2.6,-1,1),mk('soldier',2.2,-1.8,-1,1),mk('soldier',3,-1,-1,1),mk('villager',-4,2,1,0)];G.units.length=0;
 [[-2.6,1.4,{}],[-1.8,2.2,{blow:1}],[-1,3,{walk:.3}]].forEach(([x,y,o])=>{const p=cm.worldToScreen(C0+x,C0+y);fig(p[0],p[1],cam.zoom,1,o,TEAM[0]);});us.forEach(u=>sp.drawUnit(u));grab(2,888,1396,360);
 return c.toDataURL('image/png');});
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
