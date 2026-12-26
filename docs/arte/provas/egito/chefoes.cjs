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
 const E=(x,y,rx,ry,c,rot=0)=>{const g=dr.ctx;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fillStyle=c;g.fill();};
 const tube=(p,wf)=>{const n=30,L=[],R=[],M=[];const seg=p.length;
   for(let k=0;k<seg;k++){const q=p[k];for(let i=(k?1:0);i<=n;i++){const t=i/n,u=1-t,f=j=>u*u*u*q[0][j]+3*u*u*t*q[1][j]+3*u*t*t*q[2][j]+t*t*t*q[3][j],d=j=>3*u*u*(q[1][j]-q[0][j])+6*u*t*(q[2][j]-q[1][j])+3*t*t*(q[3][j]-q[2][j]);
     const m=Math.hypot(d(0),d(1))||1,w=wf((k+t)/seg),nx=-d(1)/m*w,ny=d(0)/m*w;L.push([f(0)+nx,f(1)+ny]);R.push([f(0)-nx,f(1)-ny]);M.push([f(0),f(1),w,Math.atan2(d(1),d(0))]);}}
   const path=()=>{const g=dr.ctx;g.beginPath();[...L,...R.slice().reverse()].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();};return{path,M};};
 const layers=[];
 const layer=fn=>{const main=dr.ctx,cv=document.createElement('canvas');cv.width=main.canvas.width;cv.height=main.canvas.height;const c2=cv.getContext('2d');c2.setTransform(main.getTransform());dr.setContext(c2);fn();dr.setContext(main);return cv;};
 const stamp=(cv,color)=>{const main=dr.ctx,M=main.getTransform(),px=Math.max(1,Math.hypot(M.a,M.b)*.9);const t=document.createElement('canvas');t.width=cv.width;t.height=cv.height;const x=t.getContext('2d');x.drawImage(cv,0,0);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,t.width,t.height);
   main.save();main.setTransform(1,0,0,1,0,0);for(let k=0;k<24;k++)main.drawImage(t,Math.cos(k/24*Math.PI*2)*px,Math.sin(k/24*Math.PI*2)*px);main.drawImage(cv,0,0);main.restore();};
 const atop=fn=>{const g=dr.ctx;g.save();g.globalCompositeOperation='source-atop';fn();g.restore();};
 const TEAM=['#2f6fd6','#c8372d'],INK='#2a1b13',GOLD='#e9b93a';
 let g=dr.ctx;
 const P=d=>new Path2D(d),F=(d,c)=>{g.fillStyle=c;g.fill(P(d));},S=(d,c,w=1,a=1)=>{g.save();g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(P(d));g.restore();};
 const CL=(d,fn)=>{g.save();g.clip(P(d));fn();g.restore();};
 const O=(x,y,rx,ry,c,rot=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fillStyle=c;g.fill();};
 const draw=(sx,sy,z,fn)=>{g=dr.ctx;g.save();g.translate(sx,sy);g.scale(z,z);fn();g.restore();};
 // uma silhueta: tudo que vai dentro de solid() ganha um contorno só
 const solid=fn=>{const main=dr.ctx,cv=layer(()=>{g=dr.ctx;fn();});g=main;stamp(cv,INK);};
 const mound=(x,y,rx)=>{O(x,y+.6,rx+2,rx*.34,'rgba(70,45,15,.28)');g.beginPath();g.ellipse(x,y,rx,rx*.3,0,0,Math.PI);g.fillStyle='#b98f55';g.fill();g.beginPath();g.moveTo(x-rx,y);g.quadraticCurveTo(x-rx*.5,y+rx*.05,x,y+rx*.18);g.quadraticCurveTo(x+rx*.5,y+rx*.05,x+rx,y);g.quadraticCurveTo(x+rx*.6,y+rx*.45,x,y+rx*.4);g.quadraticCurveTo(x-rx*.6,y+rx*.45,x-rx,y);g.fillStyle='#d9b77a';g.fill();g.strokeStyle='rgba(90,60,25,.6)';g.lineWidth=.6;g.stroke();
   for(let i=0;i<7;i++)O(x-rx+i*rx/3,y+rx*.42+(i%3),1.2,.8,'#a57f49');};
 // ---------- Apófis ----------
 const AP={body:'#8c2f28',dark:'#4a1712',belly:'#e6b659',hi:'#c1503f'};
 const serpent=(tb,bellySide=1)=>{tb.path();g.fillStyle=AP.body;g.fill();g.save();tb.path();g.clip();
   tb.M.forEach(([x,y,w,a],i)=>{const nx=Math.cos(a+1.571),ny=Math.sin(a+1.571);
     if(i%6===3){g.strokeStyle=AP.dark;g.lineWidth=2.4;g.beginPath();g.moveTo(x+nx*w,y+ny*w);g.lineTo(x+Math.cos(a)*3.5,y+Math.sin(a)*3.5);g.lineTo(x-nx*w,y-ny*w);g.stroke();}});
   // ventre claro e brilho no lombo, em faixas contínuas
   const band=(k,c,lw)=>{g.strokeStyle=c;g.lineWidth=lw;g.lineCap='round';g.beginPath();tb.M.forEach(([x,y,w,a],i)=>{const px=x+Math.cos(a+1.571)*w*k,py=y+Math.sin(a+1.571)*w*k;i?g.lineTo(px,py):g.moveTo(px,py);});g.stroke();};
   band(.74*bellySide,AP.belly,5);band(-.55*bellySide,AP.hi,2.2);g.restore();
   tb.M.forEach(([x,y,w,a],i)=>{if(i%5===2){const nx=Math.cos(a+1.571)*bellySide,ny=Math.sin(a+1.571)*bellySide;g.strokeStyle='rgba(90,50,15,.55)';g.lineWidth=.6;g.beginPath();g.moveTo(x+nx*w*.55,y+ny*w*.55);g.lineTo(x+nx*w,y+ny*w);g.stroke();}});};
 const head=(hx,hy,rot,open,col)=>{g.save();g.translate(hx,hy);g.rotate(rot);
   solid(()=>{g.save();
     // mandíbula de baixo
     g.save();g.translate(-2,3);g.rotate(open*.55);F('M-6 -2C2 0 12 1 24 0C23 5 16 8 6 8C0 8 -5 5 -6 -2Z',AP.belly);g.restore();
     if(open>.1)F('M-3 2L22 0L18 6C10 11 2 8 -3 2Z','#4d0d10');
     const H='M-11 2C-13 -9 -4 -15 6 -13C14 -11 22 -8 28 -4C30 -1 28 2 24 2L-2 5C-6 7 -10 6 -11 2Z';
     F(H,AP.body);CL(H,()=>{S('M-9 -5C-2 -13 10 -12 22 -6',AP.hi,3);S('M-12 6C0 2 14 2 28 0',AP.belly,3.5);S('M-6 -14L-2 -6M1 -15L4 -8',AP.dark,2.2);});
     // chifres curtos na nuca
     F('M-7 -10L-15 -19L-3 -13Z',AP.dark);F('M-1 -12.5L-6 -23L4 -13Z',AP.dark);
     g.restore();});
   // presas, língua e olho
   if(open>.1){g.fillStyle='#fff6de';for(const [x,y,h] of[[21,1.4,7],[15,2,4],[9,2.6,3]]){g.beginPath();g.moveTo(x-1.6,y);g.lineTo(x+1.6,y-.2);g.lineTo(x+.2,y+h*Math.min(1,open*1.3));g.fill();}
     g.save();g.translate(-2,3);g.rotate(open*.55);for(const x of[20,14])F(`M${x-1.4} 0L${x+1.4} 0L${x} -3.4Z`,'#fff6de');g.restore();
     S('M6 7C16 9 22 13 30 11M30 11L35 8M30 11L35 14','#e2553a',1.4);}
   else S('M24 1.6C14 3 4 4 -3 5',INK,.9);
   O(8,-6,4.2,3,INK);O(8.4,-6,3.2,2.2,'#ffcf3a');O(9,-6,.8,2,'#1a0804');S('M2 -10C6 -11 10 -10 13 -7.5',INK,1.6);O(24,-3.6,1,.8,INK);
   g.restore();};
 const collar=(tb,at,col)=>{const [x,y,w,a]=tb.M[Math.round(tb.M.length*at)];g.save();g.translate(x,y);g.rotate(a);
   const B=`M-4 ${-w-1.2}C0 ${-w*.5} 0 ${w*.5} -4 ${w+1.2}L4 ${w+1}C8 ${w*.5} 8 ${-w*.5} 4 ${-w-1}Z`;F(B,col);S(B,INK,1);S(`M-2.6 ${-w}C1.4 ${-w*.5} 1.4 ${w*.5} -2.6 ${w}M3 ${-w}C7 ${-w*.5} 7 ${w*.5} 3 ${w}`,GOLD,1.6);g.restore();};
 const apofis=(sx,sy,z,o,col=TEAM[0])=>draw(sx,sy,z,()=>{
   if(o.hide){ // só o rastro na areia e os olhos
     for(const [x,r] of[[-38,11],[-20,15],[2,19]]){mound(x,0,r);S(`M${x-r*.7} -1C${x-r*.3} ${-r*.55} ${x+r*.3} ${-r*.55} ${x+r*.7} -1`,'#8a6a3a',1);F(`M${x-r*.7} 0C${x-r*.3} ${-r*.5} ${x+r*.3} ${-r*.5} ${x+r*.7} 0Z`,'#cfa968');}
     solid(()=>{F('M16 1C17 -10 28 -13 37 -8C43 -4 44 0 42 1Z',AP.body);});mound(30,2,17);
     for(const x of[27,36]){O(x,-6,2.6,2,INK);O(x+.3,-6,1.9,1.4,'#ffcf3a');O(x+.6,-6,.5,1.3,'#1a0804');}return;}
   O(4,3,52,11,'rgba(60,35,10,.25)');
   // corcovas que mergulham na areia (de trás para a frente)
   const hump=(x0,x1,h,w)=>{const tb=tube([[[x0,3],[x0,-h*1.3],[x1,-h*1.3],[x1,3]]],t=>w);solid(()=>serpent(tb,-1));mound(x0,1,w*1.6);mound(x1,1,w*1.6);};
   solid(()=>{const t=tube([[[-52,-22],[-58,-10],[-52,-2],[-46,2]]],t=>.8+t*4.4);serpent(t);});mound(-46,2,9);
   hump(-40,-18,17,6.4);hump(-14,12,26,8.6);
   const lunge=o.pose==='bite';
   const neck=lunge?tube([[[18,4],[10,-46],[34,-62],[50,-36]]],t=>12-t*4):tube([[[18,4],[-4,-30],[40,-42],[24,-70]]],t=>12-t*4.4);
   solid(()=>serpent(neck));collar(neck,.74,col);mound(18,3,19);
   const [hx,hy]=neck.M[neck.M.length-1];head(hx+(lunge?1:3),hy+(lunge?3:-1),lunge?.55:.12,lunge?1:o.pose==='idle'?0:.65,col);
 });
 // ---------- Crocodilo de Sobek ----------
 const CR={body:'#4f7d45',dark:'#2c4d2c',belly:'#d9cf8b',hi:'#7ea862'};
 const cleg=(x,y,near,step)=>{g.save();g.translate(x,y);const c=near?CR.body:'#3c6237';
   const L=`M-8 -4C-12 6 -9 12 ${-3+step} 15L${-6+step} 19L${-9+step} 24L${-4+step} 23L${-1+step} 25L${2+step} 23L${7+step} 24L${8+step} 21C${7+step} 18 ${4+step} 17 ${3+step} 16C9 12 11 3 8 -5Z`;F(L,c);
   if(near){S(`M-8 -2C-11 7 -8 11 ${-2+step} 15`,INK,.9,.85);S(`M8 -4C11 3 9 11 ${3+step} 16`,INK,.9,.85);S(`M-5 2C-2 6 2 6 5 2`,CR.dark,1,.8);F(`M${-4+step} 15C${-1+step} 17.4 ${2+step} 17.4 ${5+step} 15.4L${5+step} 18.6C${2+step} 20.4 ${-2+step} 20.4 ${-5+step} 18.6Z`,GOLD);}
   for(const dx of[-9,-1,7])F(`M${dx+step-1.4} 23L${dx+step+1.4} 23L${dx+step} 26.6Z`,'#f4ecd8');g.restore();};
 const croc=(sx,sy,z,o,col=TEAM[0])=>draw(sx,sy,z,()=>{
   const open=o.pose==='bite'?1:o.pose==='walk'?0:.22,w=o.walk!=null?Math.sin(o.walk*TAU)*4:0;
   if(o.pose==='water'){ O(4,0,70,19,'#c9a86b');O(4,0,66,17,'#3f93ad');O(4,1,58,13,'#56a9c2');
     solid(()=>{F('M-46 1C-40 -5 -30 -3 -26 1Z',CR.body);F('M-18 1C-12 -10 8 -11 16 1Z',CR.body);for(const x of[-12,-5,2,9])F(`M${x-3} -5L${x} -11L${x+3} -5Z`,CR.dark);
       F('M26 1C26 -9 32 -13 38 -11C42 -8 48 -6 62 -5C68 -4 68 0 65 1Z',CR.body);});
     O(34,-8,3,2.4,INK);O(34.4,-8,2.2,1.7,'#ffcf3a');O(34.8,-8,.6,1.5,'#1a0804');O(62,-4,1,.8,INK);
     for(const [a,b,y] of[[-50,-22,3],[-22,20,4],[22,68,3]])S(`M${a} ${y}C${(a+b)/2} ${y+3} ${(a+b)/2} ${y+3} ${b} ${y}`,'#e4f5fa',1.3,.9);return; }
   O(2,1,64,12,'rgba(50,32,8,.28)');
   g.save();g.translate(0,-25);
   solid(()=>{
     cleg(-20,2,false,-w);cleg(22,0,false,w);
     // rabo, dorso, pescoço e cabeça de cima numa peça só
     const B='M-78 12C-70 18 -52 14 -36 9C-22 16 8 17 26 9C32 7 36 2 40 0L66 -4C72 -5 74 -12 68 -14C62 -16 58 -13 52 -14C48 -15 48 -20 42 -21C36 -22 30 -19 26 -18C10 -26 -16 -26 -30 -15C-48 -6 -58 4 -78 12Z';
     // queixo
     g.save();g.translate(34,0);g.rotate(open*.42);F('M-10 -4C6 0 20 1 34 -2C35 2 31 5 24 6C10 9 -4 9 -10 -4Z',CR.belly);g.restore();
     if(open>.1){g.save();F('M36 -3L66 -5L62 5C52 12 42 8 36 -3Z','#7d2b2e');g.restore();}
     F(B,CR.body);CL(B,()=>{F('M-70 16C-40 6 -26 8 0 9C16 10 28 5 40 -1L70 -6L70 30L-70 30Z',CR.belly);
       for(let x=-28;x<30;x+=6)S(`M${x} 9C${x+1} 12 ${x+1} 15 ${x} 18`,'rgba(110,100,40,.6)',.8);
       S('M-52 3C-30 -16 0 -27 26 -18',CR.hi,4,.85);
       for(const [x,y] of[[-44,3],[-36,-3],[-28,-8],[-18,-12],[-8,-14],[2,-14],[12,-13],[-24,-1],[-14,-4],[-2,-5],[10,-4],[-34,4]])S(`M${x-2.6} ${y}Q${x} ${y-3.4} ${x+2.6} ${y}`,CR.dark,1.1,.9);});
     // placas do lombo ao rabo
     for(const [x,y,s] of[[-62,3.5,.7],[-52,-2.5,.85],[-42,-9,1],[-31,-16.5,1.1],[-20,-21,1.2],[-8,-23.5,1.25],[4,-23.5,1.2],[15,-21.5,1.05]])F(`M${x-5*s} ${y+2}L${x+1*s} ${y-7*s}L${x+5*s} ${y+1}Z`,CR.dark);
     cleg(-30,4,true,w);cleg(14,4,true,-w);
   });
   // dentes, olho, narina
   g.fillStyle='#fff6de';for(let x=42;x<68;x+=5){g.beginPath();g.moveTo(x-1.6,-1.6-(x-40)*.13);g.lineTo(x+1.6,-1.9-(x-40)*.13);g.lineTo(x,2.6-(x-40)*.13);g.fill();}
   if(open>.1){g.save();g.translate(34,0);g.rotate(open*.42);for(let x=12;x<32;x+=5)F(`M${x-1.5} 0L${x+1.5} -.3L${x} -4.4Z`,'#fff6de');g.restore();}
   else S('M38 0C50 -1 60 -3 68 -5',INK,.9);
   O(40,-15,4.4,3.6,INK);O(40.4,-15,3.4,2.7,'#ffcf3a');O(41,-15,.9,2.4,'#1a0804');S('M34 -20C38 -22 43 -21 46 -18',CR.dark,1.8);O(68,-11,1.6,1.1,INK);
   // colar largo na cor do time
   const K='M14 -22.5C24 -14 27 -2 22 10L32 6C38 -3 36 -14 27 -18.5Z';F(K,col);S(K,INK,1);S('M17 -21C26 -13 30 -3 25 8.6M24 -19.6C32 -13 34 -4 30 6',GOLD,1.8);
   for(const [x,y] of[[22,-9],[24,0]])O(x+3,y,1.5,1.5,GOLD);
   // coroa de Sobek: chifres, plumas e disco solar
   solid(()=>{g.save();g.translate(-9,3);
     F('M27 -31C24 -44 26 -55 31 -58C36 -55 36 -44 33 -31Z',GOLD);F('M35 -31C34 -44 37 -54 42 -56C46 -52 44 -42 40 -30Z',GOLD);
     S('M28 -36L32 -36M28 -42L33 -42M28.4 -48L33 -48M36 -36L41 -35M36.4 -42L42 -41M37.4 -48L43 -47','#2f7f9a',2);
     O(34,-29,6,6,'#e2553a');O(32,-31,1.8,1.6,'rgba(255,240,200,.8)');
     S('M22 -26C28 -22 40 -22 47 -26',GOLD,3.4);S('M22 -26C18 -28 17 -24 19 -22M47 -26C51 -29 52 -25 50 -22','#f4ecd8',2.4);
     S('M27 -19L30 -25M38 -20L37 -25',GOLD,3);g.restore();});
   g.restore();
 });
 // ---------- prancha ----------
 const c=document.createElement('canvas');c.width=1400;c.height=1500;const k=c.getContext('2d');k.fillStyle='#1c2430';k.fillRect(0,0,c.width,c.height);
 const title=(t,x,y,s=24)=>{k.fillStyle='#fff';k.font=`bold ${s}px sans-serif`;k.fillText(t,x,y);};
 const view0=z=>{clear();cam.zoom=z;cam.x=0;cam.y=C0*32;G.time=1.3;re.render();};
 const grab=(x,y,w,h)=>{const d=dr.canvas.width/view.w;k.drawImage(dr.canvas,(view.w/2-w/2)*d,(view.h/2-h/2)*d,w*d,h*d,x,y,w,h);};
 title('Apófis, a serpente do caos',16,32);view0(2);apofis(view.w/2+4,view.h/2+186,4.3,{});grab(2,48,696,460);
 title('Crocodilo de Sobek',716,32);view0(2);croc(view.w/2-4,view.h/2+120,4.1,{});grab(702,48,696,460);
 title('Poses do Apófis: escondido, parado, bote',16,546);
 [{hide:1},{pose:'idle'},{pose:'bite'}].forEach((o,i)=>{view0(2);apofis(view.w/2,view.h/2+112,2.6,o);grab(2+i*467,560,462,300);});
 title('Poses do Crocodilo: na água, andando, mordida',16,896);
 [{pose:'water'},{pose:'walk',walk:.2},{pose:'bite'}].forEach((o,i)=>{view0(2);croc(view.w/2,view.h/2+(i?80:30),2.8,o);grab(2+i*467,910,462,260);});
 title('Em tamanho de jogo, com 3 Lanceiros e um Aldeão atuais',16,1206);
 view0(1.6);const mk=(t,x,y,f,tm)=>{const u=en.addUnit(t,C0+x,C0+y,tm);Object.assign(u,{face:f,stance:'none'});return u;};
 G.units.length=0;G.age=[3,3];const us=[mk('soldier',.2,-.4,-1,1),mk('soldier',.8,.2,-1,1),mk('soldier',1.4,.8,-1,1),mk('villager',.6,2.2,-1,0)];G.units.length=0;
 const at_=(x,y)=>cm.worldToScreen(C0+x,C0+y);
 {const p=at_(-4,1.6);apofis(p[0],p[1]+75,cam.zoom,{});}us.forEach(u=>sp.drawUnit(u));{const p=at_(3.6,-2.4);croc(p[0],p[1],cam.zoom,{},TEAM[0]);}grab(2,1220,1396,276);
 return c.toDataURL('image/png');});
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
