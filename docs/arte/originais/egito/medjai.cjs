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
 const {bow}=ua;const SK='#8d5a3b',SK_D='#6b4129',HIDE='#b07a42',HIDE_D='#7d5128';
 const quiver=c=>{at(-4.6,-8,-.45,()=>{for(const x of[-1.1,.2,1.4]){stick(x,-3,x,-7,.5,'#e8d2a0');part(`M${x-.9}-6L${x}-8.6L${x+.9}-6Z`,c,null,.5);}part('M-2-3.6L2-3.6L1.4 7L-1.4 7Z',HIDE_D,()=>{line('M-2-1.6L2-1.6M-1.6 4L1.6 4',GOLD,.8);});});};
 const head=c=>{part('M-2.7-.8C-2.6-3-.8-3.9.8-3.8C2.5-3.6 3.3-2.2 3.2-.8L4 .5C4 .9 3.6 1.1 3.2 1.1C3.2 2.5 2.2 3.4 1 3.3C-1.2 3.2-2.8 1.5-2.7-.8Z',SK,()=>E(-1.6,1.4,1.9,2.6,'rgba(60,30,15,.35)'));E(2,-.6,.85,.65,'#f4eee0');dot(2.2,-.6,.5,'#160c04');line('M1.2-1.7C1.8-2 2.4-2 2.9-1.7','#160c04',.55);part('M-2.9-.6C-4-3.6-1.6-5.6 1-5.2C3-4.9 3.8-3.4 3.6-2.2L1.6-2C.6-2.6-.4-1.6-.8-.2C-1 1.4-.2 2.4-.6 3.2C-2 3.4-3.4 2.4-2.9-.6Z','#1d130d');
   line('M-3-2.6C-1-3.8 1.8-3.8 3.6-2.6',c,1.5);dot(-3,-2.5,.9,GOLD);
   part('M-2.2-4C-4.6-6.6-5-9.4-3.6-11C-2-9.2-1.2-6.6-1-4.4Z','#f4eee0',()=>line('M-3.6-10.4L-1.6-4.6','#b9ae95',.6),.7);
   dot(.2,1.6,.9,GOLD);dot(.2,1.6,.4,SK);};
 const guard=(o,color)=>{const u={id:0,walking:!!o.walk};const g0=G.time;if(o.walk!=null)G.time=o.walk/2.07;else G.time=1.2;const g=stride(u);G.time=g0;
   const aim=o.pull!=null,p=o.pull||0;if(aim){g.f=[2.6,0];g.n=[-2.6,0];}
   E(0,.3,6.5,1.9,'rgba(40,25,5,.3)');
   humanLeg(true,g,SK_D,'#5a3b24');humanLeg(false,g,SK,'#6e4a2c');
   at(0,g.y,o.walk!=null?.05:0,()=>{
     quiver(color);
     const bx=aim?9.2:6.2,by=aim?-9.4:-3.6+g.sw*.4,hx=aim?bx-1.6-p*6.6:-4.6+g.sw*1.4,hy=aim?-9.4:-1.4;
     if(!aim)arm(3.4,-7.8,bx-.6,by,1,SK_D,SK_D);
     part(TORSO,SK,()=>{E(2.4,-5.4,2,3.4,'rgba(60,30,15,.3)');});
     line('M-3.6-8.6L3.6-2.4',OUT,2.6);line('M-3.6-8.6L3.6-2.4',color,1.7);
     part('M-3.8-2L4-2.2C4.6-.4 5 1.4 5.2 3L2.2 2.4L.6 4.6L-1.6 2.6L-4.8 3.4C-4.6 1.6-4.2 0-3.8-2Z',HIDE,()=>{for(const[x,y]of[[-2.6,.4],[0,1],[2.6,0],[1.4,2]])E(x,y,.9,.7,HIDE_D);},.95);
     line('M-3.8-1.8L4.1-2',OUT,2.2);line('M-3.8-1.8L4.1-2',color,1.3);
     part('M-3-8.8C-1.6-6.8 2.2-6.4 4-8.6C3-9.6 2-10 .4-10C-1.4-10-2.4-9.6-3-8.8Z',GOLD,null,.8);
     at(.9,-13,0,()=>head(color));
     if(aim){at(bx,by,0,()=>{bow(8.2,p,p>0);if(p>0){stick(-1.6-p*6.6+1.6,0,6-p*3,0,.5,'#e8d2a0');part(`M${6-p*3} -1.1L${8.6-p*3} 0L${6-p*3} 1.1Z`,'#c6ccd3',null,.5);}});arm(3.4,-7.8,bx+.4,by,1,SK_D,SK_D);arm(-2.6,-7.6,hx,hy,1,SK,SK);}
     else{at(bx,by,.12,()=>bow(8.2,0,false));dot(bx,by,1.5,OUT);dot(bx,by,1.15,SK_D);arm(-2.6,-7.6,hx,hy,1,SK,SK);}
   });};
 const fig=(sx,sy,z,face_,o,color)=>{const g=dr.ctx;g.save();g.translate(sx,sy);g.scale(z*face_,z);guard(o,color);g.restore();};
 const c=document.createElement('canvas');c.width=1400;c.height=1250;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,c.width,c.height);
 const title=(t,x,y,s=24)=>{g.fillStyle='#fff';g.font=`bold ${s}px sans-serif`;g.fillText(t,x,y);};
 const view0=(z)=>{clear();cam.zoom=z;cam.x=0;cam.y=C0*32;G.time=1.3;re.render();};
 const grab=(x,y,w,h)=>{const d=dr.canvas.width/view.w;g.drawImage(dr.canvas,(view.w/2-w/2)*d,(view.h/2-h/2)*d,w*d,h*d,x,y,w,h);};
 title('Arqueiro medjai: proposta de desenho (de perto)',16,32);
 [[1,TEAM[0],2],[-1,TEAM[0],466],[1,TEAM[1],930]].forEach(([f,col,x])=>{view0(2);fig(view.w/2,view.h/2+135,10.2,f,{},col);grab(x,48,462,440);});
 title('Poses',16,526);
 [['Andando',{walk:.12}],['Andando',{walk:.62}],['Mirando',{pull:.15}],['Puxando a corda',{pull:1}],['Soltou',{pull:0}]].forEach(([n,o],i)=>{view0(2);fig(view.w/2,view.h/2+92,6,1,o,TEAM[0]);grab(i*280+2,540,276,290);title(n,i*280+12,566,17);});
 title('Em tamanho de jogo (zoom normal ampliado 2x): 3 Medjai contra 3 Lanceiros atuais, com um Arqueiro atual',16,872);
 view0(2);const mk=(t,x,y,f,tm)=>{const u=en.addUnit(t,C0+x,C0+y,tm);Object.assign(u,{face:f,stance:'none'});return u;};
 G.units.length=0;G.age=[3,3];const us=[mk('soldier',1.4,-2.6,-1,1),mk('soldier',2.2,-1.8,-1,1),mk('soldier',3,-1,-1,1),mk('archer',-4,2,1,0)];G.units.length=0;
 [[-2.6,1.4,{}],[-1.8,2.2,{pull:1}],[-1,3,{walk:.3}]].forEach(([x,y,o])=>{const p=cm.worldToScreen(C0+x,C0+y);fig(p[0],p[1],cam.zoom,1,o,TEAM[0]);});us.forEach(u=>sp.drawUnit(u));grab(2,888,1396,360);
 return c.toDataURL('image/png');});
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
