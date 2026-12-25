// Protótipo do Templo de pilonos v2 (kit de construções do jogo), comparado ao v1 e à catedral. Não entra no jogo. Uso: node templo.cjs <repo> <saida.png>
const R=require('path').resolve(process.argv[2])+'/';const OUT=process.argv[3];const {chromium}=require(R+'node_modules/@playwright/test');const fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const p=await b.newPage({viewport:{width:1400,height:900}});p.on('pageerror',e=>console.log('ERR',e.stack));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='jogo.local')return r.fulfill({status:200,body:''});const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);fs.existsSync(f)?r.fulfill({contentType:T[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
await p.addInitScript(()=>localStorage.setItem('cp_type','desert'));
await p.goto('http://jogo.local/');await p.waitForFunction(()=>window.game&&!document.getElementById('boot'));
const url=await p.evaluate(async()=>{
 const I=m=>import('/js/'+m);const [st,re,en,dr,cm,sp]=await Promise.all(['state.js','render/renderer.js','entities.js','render/draw.js','camera.js','render/sprites.js'].map(I));
 window.game.startGame('normal');const {cam,view,app}=st;app.running=false;app.paused=true;const G=st.G;G.spectate=true;if(G.fog)G.fog.on=false;for(const k of Object.keys(G)){if(/^(vis|seen|explored|visible)/i.test(k)&&G[k]?.fill)G[k].fill(1);}for(const k of ["villages","aldeias","animals","fauna","relics","chests"])if(Array.isArray(G[k]))G[k].length=0;
 const N=Math.round(Math.sqrt(G.tile.length)),C=N/2|0;
 G.units.length=0;G.buildings.length=0;G.resources.length=0;G.effects.length=0;G.objectAt.fill(null);G.tile.fill(2);
 if(G.lift)G.lift.fill(0);G.desertGround=new Set([...G.tile.keys()]);(await I('render/ground.js')).buildGround();
 const W=cm.worldToScreen,{poly}=dr;
 const P=(x,y,h)=>{const s=W(x,y);return[s[0],s[1]-h*cam.zoom];};
 const line=(a,c,col,w)=>{const g=dr.ctx;g.strokeStyle=col;g.lineWidth=w*cam.zoom;g.beginPath();g.moveTo(...a);g.lineTo(...c);g.stroke();};
 const lerp=(a,c,t)=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t];
 // tronco de pirâmide: base s0 (lado) em h0, topo s1 em h1, centrado em (cx,cy)
 const frustum=(cx,cy,s0,s1,h0,h1,L,Rr,top,courses,joint)=>{const q=(s,h)=>({w:P(cx-s/2,cy+s/2,h),s:P(cx+s/2,cy+s/2,h),e:P(cx+s/2,cy-s/2,h),n:P(cx-s/2,cy-s/2,h)});
  const a=q(s0,h0),t=q(s1,h1);poly([a.w,a.s,t.s,t.w],L);poly([a.s,a.e,t.e,t.s],Rr);if(s1>0.01)poly([t.n,t.e,t.s,t.w],top);
  for(let i=1;i<courses;i++){const k=i/courses;const l=lerp(a.w,t.w,k),m=lerp(a.s,t.s,k),r=lerp(a.e,t.e,k);line(l,m,joint,.8);line(m,r,joint,.8);
   const n=Math.max(2,Math.round((s0+(s1-s0)*k)*2.4)),k2=(i-1)/courses;
   for(const [u,v] of [['w','s'],['s','e']])for(let j=1;j<n;j++){const f=(j+(i%2)*.5)/n;if(f>=1)continue;line(lerp(lerp(a[u],t[u],k2),lerp(a[v],t[v],k2),f),lerp(lerp(a[u],t[u],k),lerp(a[v],t[v],k),f),joint,.6);}}
  line(a.s,t.s,'#f3dfae',1.2);line(a.w,a.s,'rgba(60,40,15,.45)',1.5);line(a.s,a.e,'rgba(60,40,15,.45)',1.5);};
 const eg=await I('render/egypt-art.js');const g0=()=>dr.ctx;
 const L='#dcbc7c',Rc='#b39156',TOP='#ecd59c',J='rgba(120,88,40,.34)',OUT='rgba(60,40,15,.6)';
 // bloco com talude: base [x0,x1]x[y0,y1] em h0; topo recuado ix/iy em h1 (negativo = beiral)
 const block=(x0,x1,y0,y1,h0,h1,ix=0,iy=0,o={})=>{const a={w:P(x0,y1,h0),s:P(x1,y1,h0),e:P(x1,y0,h0)},t={w:P(x0+ix,y1-iy,h1),s:P(x1-ix,y1-iy,h1),e:P(x1-ix,y0+iy,h1),n:P(x0+ix,y0+iy,h1)};
  poly([a.w,a.s,t.s,t.w],o.L||L);poly([a.s,a.e,t.e,t.s],o.R||Rc);poly([t.n,t.e,t.s,t.w],o.T||TOP);
  for(let i=1;i<(o.c||1);i++){const k=i/o.c,l=lerp(a.w,t.w,k),m=lerp(a.s,t.s,k),r=lerp(a.e,t.e,k);line(l,m,J,.8);line(m,r,J,.8);}
  for(const [p,q] of [[a.w,a.s],[a.s,a.e],[a.w,t.w],[a.s,t.s],[a.e,t.e],[t.w,t.s],[t.s,t.e],[t.n,t.w],[t.n,t.e]])line(p,q,OUT,1);
  return {a,t};};
 // ponto na face da frente de um bloco com talude (u de 0 a 1 na largura, h em px)
 const face=(x0,x1,y1,h0,h1,ix,iy)=>(u,h)=>{const k=(h-h0)/(h1-h0);return P(x0+ix*k+(x1-x0-2*ix*k)*u,y1-iy*k,h);};
 const oval=(c,rx,ry,col)=>{const g=g0();g.fillStyle=col;g.beginPath();g.ellipse(c[0],c[1],rx*cam.zoom,ry*cam.zoom,0,0,7);g.fill();g.strokeStyle=OUT;g.lineWidth=cam.zoom;g.stroke();};
 const column=(x,y,h)=>{block(x-.14,x+.14,y-.14,y+.14,8,h,.02,.02,{L:'#e4cc96',R:'#b89a62'});block(x-.15,x+.15,y-.15,y+.15,h*.62,h*.68,0,0,{L:'#2f6f8f',R:'#24556d'});block(x-.13,x+.13,y-.13,y+.13,h,h+10,-.11,-.11,{L:'#5f9a6a',R:'#467750'});block(x-.26,x+.26,y-.26,y+.26,h+10,h+14,0,0);};
 // figura do faraó erguendo a maça, pintada na parede
 const relief=(F,m)=>{const g=g0(),U=(u,h)=>F(m?1-u:u,h),pg=(pts,c)=>poly(pts.map(p=>U(...p)),c);
  pg([[.30,20],[.37,20],[.46,48],[.40,50]],'#a5552f');pg([[.62,20],[.69,20],[.56,50],[.50,48]],'#a5552f');
  pg([[.37,44],[.62,44],[.57,56],[.42,56]],'#f4ead0');pg([[.42,56],[.57,56],[.62,72],[.38,72]],'#a5552f');pg([[.39,70],[.61,70],[.58,74],[.42,74]],'#2f6f8f');
  pg([[.44,74],[.55,74],[.56,84],[.45,84]],'#a5552f');pg([[.41,80],[.46,88],[.57,88],[.60,80],[.55,84],[.46,84]],'#e8b93a');
  line(U(.40,70),U(.22,80),'#a5552f',3);line(U(.22,80),U(.24,92),'#a5552f',3);line(U(.24,88),U(.22,98),'#6b4520',2);oval(U(.22,99),3,3,'#e8b93a');
  line(U(.60,70),U(.80,62),'#a5552f',3);line(U(.82,30),U(.82,84),'#8d6c38',1.6);};
 const tower=(cx,cy,x0,x1,m,t)=>{const y0=cy+.55,y1=cy+1.75,H=118,ix=.16,iy=.2;
  block(x0,x1,y0,y1,8,H,ix,iy,{c:11});
  const F=face(x0,x1,y1,8,H,ix,iy);
  for(const [h,c,d] of [[H-12,'#2f6f8f',5],[H-20,'#b0432c',3],[13,'#b0432c',4]])poly([F(.04,h),F(.96,h),F(.96,h+d),F(.04,h+d)],c);
  relief(F,m);
  block(x0+ix,x1-ix,y0+iy,y1-iy,H,H+4,-.02,-.02,{L:'#e8b93a',R:'#c2901f'});
  block(x0+ix,x1-ix,y0+iy,y1-iy,H+4,H+14,-.14,-.14,{L:'#ecd59c',R:'#c7a768'});
  const G1=face(x0+ix-.02,x1-ix+.02,y1-iy+.02,H+4,H+14,-.12,-.12);
  for(let i=1;i<12;i++)line(G1(i/12,H+5),G1(i/12,H+13),i%2?'#2f6f8f':'#b0432c',2);
  const px=m?x0+(x1-x0)*.16:x0+(x1-x0)*.84,py=y1+.12;line(P(px,py,8),P(px,py,H+34),'#6b4520',3);
  dr.flag(P(px,py,H+8),30*cam.zoom,'#2f6fd6',t+(m?1:0));};
 const temple=(cx,cy,t)=>{
  poly([P(cx+2.3,cy-2.3,0),P(cx+3.5,cy-1.7,0),P(cx+3.5,cy+2.2,0),P(cx+2.3,cy+2.3,0)],'rgba(40,25,5,.22)');
  block(cx-2.35,cx+2.35,cy-2.35,cy+2.2,0,8,.03,.03,{L:'#c7a768',R:'#a1824b',T:'#dcc287'});
  // santuário no fundo
  block(cx-1.35,cx+1.35,cy-2.1,cy-.9,8,66,.07,.07,{c:6});block(cx-1.28,cx+1.28,cy-2.03,cy-.97,66,74,-.1,-.1,{L:'#ecd59c',R:'#c7a768'});
  const S=face(cx-1.35,cx+1.35,cy-.9,8,66,.07,.07);poly([S(.38,8),S(.62,8),S(.6,42),S(.4,42)],'#2a1a0a');poly([S(.35,42),S(.65,42),S(.65,47),S(.35,47)],'#2f6f8f');
  // muros do pátio e colunas
  block(cx-2.1,cx-1.88,cy-1.9,cy+.6,8,32,.02,0,{c:3});
  for(const y of [cy-.55,cy+.1]){column(cx-1.35,y,46);column(cx+1.35,y,46);}
  poly([P(cx-.4,cy-.9,8.5),P(cx+.4,cy-.9,8.5),P(cx+.4,cy+1.2,8.5),P(cx-.4,cy+1.2,8.5)],'#cbb079');
  block(cx+1.88,cx+2.1,cy-1.9,cy+.6,8,32,.02,0,{c:3});
  tower(cx,cy,cx-2.2,cx-.42,false,t);
  // portal
  block(cx-.5,cx+.5,cy+.85,cy+1.5,8,76,0,0,{c:7,L:'#e4cc96'});
  const D=face(cx-.5,cx+.5,cy+1.5,8,76,0,0);
  poly([D(.14,8),D(.86,8),D(.82,54),D(.18,54)],'#8d6c38');poly([D(.24,8),D(.76,8),D(.73,48),D(.27,48)],'#2a1a0a');
  block(cx-.55,cx+.55,cy+.82,cy+1.55,76,86,-.1,-.08,{L:'#ecd59c',R:'#c7a768'});
  const c=D(.5,65),g=g0(),z=cam.zoom;for(const sgn of [-1,1]){poly([c,D(.5+sgn*.47,71),D(.5+sgn*.42,65),D(.5+sgn*.3,61)],'#2f6f8f');line(c,D(.5+sgn*.42,66),'#e8b93a',1.4);}
  oval(c,5.5,5.5,'#d9542f');
  tower(cx,cy,cx+.42,cx+2.2,true,t);
  poly([P(cx-.45,cy+2.2,8),P(cx+.45,cy+2.2,8),P(cx+.45,cy+2.8,0),P(cx-.45,cy+2.8,0)],'#e6cd92');
 };
 const K=await I('render/build-kit.js');
 const {OUT:INK,EDGE_PX,scene,P:Q,shape,pen,beam,oval:ov,flat,tone,stones,under,lit,lathe,lid,pad,soil,cloth,pennant,campfire,ball,trace,lerp:lp,arch}=K;
 const S='#e2c48a',S2='#eed7a2',TEAL='#2f7f9a',RED='#b5492f',GOLD='#e9b93a',SKIN='#a85a34';
 const temple2=b=>scene(b,()=>{
  const C2=()=>dr.ctx;
  // face de um bloco em talude, como parede do kit: M(s,h)
  const frontM=(x0,y1,h0,h1,ix,iy)=>(s,h)=>{const k=(h-h0)/(h1-h0);return Q(x0+ix*k+s/EDGE_PX,y1-iy*k,h);};
  const sideM=(x1,y1,h0,h1,ix,iy)=>(s,h)=>{const k=(h-h0)/(h1-h0);return Q(x1-ix*k,y1-s/EDGE_PX,h);};
  const paintStone=(M,len,h0,h1)=>()=>{stones(M,0,len,h0,h1,{row:7.5,block:13,ink:.18,all:.42});under(M,0,len,h1,5,.2);under(M,0,len,h0+4,4,.2);};
  const slab=(x0,x1,y0,y1,h0,h1,ix=0,iy=0,o={})=>{const L=o.c||S,q=(x,y,h)=>Q(x,y,h);
   const F=[q(x0,y1,h0),q(x1,y1,h0),q(x1-ix,y1-iy,h1),q(x0+ix,y1-iy,h1)],R_=[q(x1,y1,h0),q(x1,y0,h0),q(x1-ix,y0+iy,h1),q(x1-ix,y1-iy,h1)];
   const grad=(pts,k)=>{const ys=pts.map(p=>p[1]);return flat(L,k,Math.min(...ys),Math.max(...ys));};
   const MF=frontM(x0,y1,h0,h1,ix,iy),MR=sideM(x1,y1,h0,h1,ix,iy);
   shape(F,grad(F,lit('L')*1.04),o.plain?null:paintStone(MF,(x1-x0)*EDGE_PX,h0,h1));
   shape(R_,grad(R_,lit('R')*1.02),o.plain?null:paintStone(MR,(y1-y0)*EDGE_PX,h0,h1));
   shape([q(x0+ix,y1-iy,h1),q(x1-ix,y1-iy,h1),q(x1-ix,y0+iy,h1),q(x0+ix,y0+iy,h1)],tone(L,1.16),null,1.6);
   return {MF,MR};};
  // cornija egípcia: garganta curva que abre para fora, com caneluras, e tampa
  const cornice=(x0,x1,y0,y1,h,H=12,o=.11)=>{
   const flare=(a,c)=>{const g=C2(),p0=Q(a[0],a[1],h),p1=Q(c[0],c[1],h),t1=Q(c[2],c[3],h+H),t0=Q(a[2],a[3],h+H),m0=Q(a[0],a[1],h+H*.55),m1=Q(c[0],c[1],h+H*.55);
    const path=()=>{g.beginPath();g.moveTo(...p0);g.lineTo(...p1);g.quadraticCurveTo(...m1,...t1);g.lineTo(...t0);g.quadraticCurveTo(...m0,...p0);g.closePath();};
    path();g.strokeStyle=INK;g.lineWidth=2;g.stroke();g.fillStyle=tone(S2,a[4]);g.fill();g.save();path();g.clip();
    const n=Math.max(4,Math.round(Math.hypot(p1[0]-p0[0],p1[1]-p0[1])/4.2));
    for(let i=0;i<n;i++){const u=(i+.5)/n,B=[lp(p0[0],p1[0],u),lp(p0[1],p1[1],u)],T=[lp(t0[0],t1[0],u),lp(t0[1],t1[1],u)];pen([B,[lp(B[0],T[0],.2),lp(B[1],T[1],.55)],T],[TEAL,GOLD,RED,GOLD][i%4],2);}
    g.restore();};
   flare([x0,y1,x0-o,y1+o,lit('L')],[x1,y1,x1+o,y1+o]);
   flare([x1,y1,x1+o,y1+o,lit('R')],[x1,y0,x1+o,y0-o]);
   slab(x0-o,x1+o,y0-o,y1+o,h+H,h+H+4,0,0,{c:S2,plain:true});
   beam([Q(x0,y1,h),Q(x1,y1,h),Q(x1,y0,h)],2.6,GOLD);};
  // bordão redondo nas quinas (dá volume)
  const torus=(x0,x1,y0,y1,h0,h1,ix,iy)=>{for(const [a,c] of [[[x0,y1],[x0+ix,y1-iy]],[[x1,y1],[x1-ix,y1-iy]],[[x1,y0],[x1-ix,y0+iy]]]){const p=Q(a[0],a[1],h0),q=Q(c[0],c[1],h1);beam([p,q],3,tone(S2,.98));pen([[p[0]-1,p[1]],[q[0]-1,q[1]]],'rgba(255,248,226,.6)',.9);}};
  const column=(x,y,h)=>{lathe(x,y,[[7,.17],[10,.13],[18,.15],[h-6,.11],[h,.11]],S2,M=>{for(const [k,c] of [[h-9,TEAL],[h-13,GOLD],[h-17,RED],[14,TEAL]])pen([-7,-3.5,0,3.5,7].map(s=>M(s,k)),c,3);for(const s of[-5,0,5])pen([M(s,19),M(s*.8,h-19)],'rgba(90,60,25,.35)',.8);});
   lathe(x,y,[[h,.11],[h+5,.13],[h+11,.23]],'#5f9a6a',M=>{for(let s=-9;s<=9;s+=4.5)pen([M(s*.4,h),M(s,h+11)],'#2f5e40',1);});
   slab(x-.14,x+.14,y-.14,y+.14,h+11,h+15,0,0,{c:S2,plain:true});};
  const king=(M,len,m)=>{const g=C2(),U=(u,h)=>M((m?1-u:u)*len,13+(h-13)*.74),pg=(pts,c,w=1.2)=>shape(pts.map(p=>U(...p)),c,null,w);
   pg([[.26,20],[.37,20],[.50,48],[.40,50]],SKIN);pg([[.66,20],[.76,20],[.60,50],[.50,48]],tone(SKIN,.85));
   pg([[.35,43],[.66,43],[.60,57],[.40,57]],'#f6ecd2');pg([[.40,54],[.60,54],[.60,58],[.40,58]],GOLD,.8);
   pg([[.40,57],[.60,57],[.66,73],[.34,73]],SKIN);pg([[.36,70],[.64,70],[.59,76],[.41,76]],TEAL,.9);
   beam([U(.37,71),U(.17,82),U(.21,93)],3.2,SKIN);beam([U(.21,86),U(.19,99)],1.6,'#7a4f26');ov(...U(.19,101),3.4,3.4,GOLD,1.2);
   beam([U(.63,71),U(.80,62),U(.84,66)],3.2,SKIN);beam([U(.85,28),U(.85,86)],1.6,'#8a6236');ov(...U(.85,89),2.4,3,TEAL,1);
   pg([[.43,75],[.57,75],[.58,85],[.45,86]],SKIN);pg([[.37,76],[.44,80],[.44,89],[.58,89],[.60,83],[.54,86],[.46,85]],GOLD,1);
   pg([[.47,89],[.56,89],[.53,97],[.49,96]],'#f6ecd2',.9);pen([U(.50,82),U(.53,82)],INK,1.6);};
  const tower=(x0,x1,m)=>{const y0=.22,y1=1.05,h0=7,H=96,ix=.11,iy=.14;
   const {MF,MR}=slab(x0,x1,y0,y1,h0,H,ix,iy);const len=(x1-x0)*EDGE_PX;
   for(const [h,c,d] of [[H-9,TEAL,5],[H-15,GOLD,2.5],[H-20,RED,3],[h0+4,RED,4]])shape([MF(2,h),MF(len-5,h),MF(len-5,h+d),MF(2,h+d)],c,null,1);
   // hieróglifos e janelas-frestas na face lateral
   const lr=(y1-y0)*EDGE_PX;for(let i=0;i<3;i++){const h=66-i*17;shape([MR(lr*.35,h),MR(lr*.6,h),MR(lr*.6,h+9),MR(lr*.35,h+9)],'#2a1a10',null,1.6);pen([MR(lr*.3,h-1),MR(lr*.65,h-1)],S2,2);}
   for(const s of [.16,.84])for(let i=0;i<7;i++){const h=62-i*6.5,p=MF(len*(m?1-s:s),h);if(s>.5)continue;[()=>ov(p[0],p[1],1.7,2,TEAL,.7),()=>pen([[p[0]-2,p[1]],[p[0]+2,p[1]-1]],'#7a4f26',1.3),()=>shape([[p[0]-2,p[1]+1.5],[p[0],p[1]-2.5],[p[0]+2,p[1]+1.5]],RED,null,.7)][i%3]();}
   king((s,h)=>MF(s,h),len-4,m);
   torus(x0,x1,y0,y1,h0,H,ix,iy);cornice(x0+ix,x1-ix,y0+iy,y1-iy,H);
   const top=Q((x0+x1)/2,(y0+y1)/2,H+16);
   pennant(top,24,19,'#2f6fd6','#1d479a',true,m?1.6:0);};
  soil(1.72,{c:'#9a7440',k:.55});
  { const sh=[Q(1.45,-1.45,0),Q(2.35,-1.0,0),Q(2.35,1.5,0),Q(1.45,1.45,0)];trace(sh);C2().fillStyle='rgba(45,28,8,.24)';C2().fill(); }
  pad(1.46,'#c9a86b',.3,2);pad(1.38,'#dcc08a',.27);
  { const g=C2();for(let i=-4;i<=4;i++){pen([Q(i*.3,-1.32,0),Q(i*.3,1.32,0)],'rgba(110,78,35,.22)',.8);pen([Q(-1.32,i*.3,0),Q(1.32,i*.3,0)],'rgba(110,78,35,.22)',.8);} }
  // santuário
  slab(-.8,.8,-1.3,-.62,0,52,.06,.06);torus(-.8,.8,-1.3,-.62,0,52,.06,.06);
  { const M=frontM(-.8,-.62,0,52,.06,.06),w=1.6*EDGE_PX;K.gateAt(M,w/2,15,30,{stone:S2,wood:'#3a2412',trim:TEAL}); }
  cornice(-.74,.74,-1.24,-.68,52,9,.09);
  // muros do pátio
  const wall=(x0,x1)=>{slab(x0,x1,-1.2,.3,0,24,.02,0);slab(x0-.03,x1+.03,-1.23,.33,24,28,0,0,{c:S2,plain:true});};
  wall(-1.28,-1.1);
  column(-.66,-.35,40);column(.66,-.35,40);column(-.66,.05,40);
  column(.66,.05,40);
  wall(1.1,1.28);
  tower(-1.3,-.28,false);
  // portal
  slab(-.34,.34,.45,.92,7,62,0,0,{c:S2});
  { const M=frontM(-.34,.92,7,62,0,0),w=.68*EDGE_PX;
    K.gateAt(M,w/2,15,33,{stone:'#c79a55',wood:'#7a4a24',trim:TEAL});
    for(const sg of[-1,1]){const c=M(w/2,49),g=[M(w/2+sg*w*.47,55),M(w/2+sg*w*.42,48),M(w/2+sg*w*.26,45)];shape([c,...g],TEAL,null,1);pen([c,M(w/2+sg*w*.4,50)],GOLD,1.4);}
    ov(...M(w/2,49),4.6,4.6,'#d9542f',1.4);ov(M(w/2,49)[0]-1.4,M(w/2,49)[1]-1.6,1.4,1.2,'#f6b08a'); }
  cornice(-.34,.34,.45,.92,62,9,.09);
  tower(.28,1.3,true);
  // escada, braseiros
  for(let i=0;i<3;i++)slab(-.34+i*.0,.34,.92,1.42-i*.14,i*2.4,(i+1)*2.4,0,0,{c:S2,plain:true});
  for(const x of[-.66,.66]){lathe(x,1.3,[[0,.1],[3,.05],[11,.05],[16,.13],[18,.13]],'#b9833a',M=>pen([-6,-3,0,3,6].map(s=>M(s,13)),TEAL,2.4));lid(x,1.3,.11,18,'#3a2412',1.2);campfire(Q(x,1.3,18),.6);}
 });
 const temple3=b=>scene(b,()=>{
  const C2=()=>dr.ctx;
  // face de um bloco em talude, como parede do kit: M(s,h)
  const frontM=(x0,y1,h0,h1,ix,iy)=>(s,h)=>{const k=(h-h0)/(h1-h0);return Q(x0+ix*k+s/EDGE_PX,y1-iy*k,h);};
  const sideM=(x1,y1,h0,h1,ix,iy)=>(s,h)=>{const k=(h-h0)/(h1-h0);return Q(x1-ix*k,y1-s/EDGE_PX,h);};
  const paintStone=(M,len,h0,h1)=>()=>{stones(M,0,len,h0,h1,{row:7.5,block:13,ink:.18,all:.42});under(M,0,len,h1,5,.2);under(M,0,len,h0+4,4,.2);};
  const slab=(x0,x1,y0,y1,h0,h1,ix=0,iy=0,o={})=>{const L=o.c||S,q=(x,y,h)=>Q(x,y,h);
   const F=[q(x0,y1,h0),q(x1,y1,h0),q(x1-ix,y1-iy,h1),q(x0+ix,y1-iy,h1)],R_=[q(x1,y1,h0),q(x1,y0,h0),q(x1-ix,y0+iy,h1),q(x1-ix,y1-iy,h1)];
   const grad=(pts,k)=>{const ys=pts.map(p=>p[1]);return flat(L,k,Math.min(...ys),Math.max(...ys));};
   const MF=frontM(x0,y1,h0,h1,ix,iy),MR=sideM(x1,y1,h0,h1,ix,iy);
   shape(F,grad(F,lit('L')*1.04),o.plain?null:paintStone(MF,(x1-x0)*EDGE_PX,h0,h1));
   shape(R_,grad(R_,lit('R')*1.02),o.plain?null:paintStone(MR,(y1-y0)*EDGE_PX,h0,h1));
   shape([q(x0+ix,y1-iy,h1),q(x1-ix,y1-iy,h1),q(x1-ix,y0+iy,h1),q(x0+ix,y0+iy,h1)],tone(L,1.16),null,1.6);
   return {MF,MR};};
  // cornija egípcia: garganta curva que abre para fora, com caneluras, e tampa
  const cornice=(x0,x1,y0,y1,h,H=12,o=.11)=>{
   const flare=(a,c)=>{const g=C2(),p0=Q(a[0],a[1],h),p1=Q(c[0],c[1],h),t1=Q(c[2],c[3],h+H),t0=Q(a[2],a[3],h+H),m0=Q(a[0],a[1],h+H*.55),m1=Q(c[0],c[1],h+H*.55);
    const path=()=>{g.beginPath();g.moveTo(...p0);g.lineTo(...p1);g.quadraticCurveTo(...m1,...t1);g.lineTo(...t0);g.quadraticCurveTo(...m0,...p0);g.closePath();};
    path();g.strokeStyle=INK;g.lineWidth=2;g.stroke();g.fillStyle=tone(S2,a[4]);g.fill();g.save();path();g.clip();
    const n=Math.max(4,Math.round(Math.hypot(p1[0]-p0[0],p1[1]-p0[1])/4.2));
    for(let i=0;i<n;i++){const u=(i+.5)/n,B=[lp(p0[0],p1[0],u),lp(p0[1],p1[1],u)],T=[lp(t0[0],t1[0],u),lp(t0[1],t1[1],u)];pen([B,[lp(B[0],T[0],.2),lp(B[1],T[1],.55)],T],[TEAL,GOLD,RED,GOLD][i%4],2);}
    g.restore();};
   flare([x0,y1,x0-o,y1+o,lit('L')],[x1,y1,x1+o,y1+o]);
   flare([x1,y1,x1+o,y1+o,lit('R')],[x1,y0,x1+o,y0-o]);
   slab(x0-o,x1+o,y0-o,y1+o,h+H,h+H+4,0,0,{c:S2,plain:true});
   beam([Q(x0,y1,h),Q(x1,y1,h),Q(x1,y0,h)],2.6,GOLD);};
  // bordão redondo nas quinas (dá volume)
  const torus=(x0,x1,y0,y1,h0,h1,ix,iy)=>{for(const [a,c] of [[[x0,y1],[x0+ix,y1-iy]],[[x1,y1],[x1-ix,y1-iy]],[[x1,y0],[x1-ix,y0+iy]]]){const p=Q(a[0],a[1],h0),q=Q(c[0],c[1],h1);beam([p,q],3,tone(S2,.98));pen([[p[0]-1,p[1]],[q[0]-1,q[1]]],'rgba(255,248,226,.6)',.9);}};
  const column=(x,y,h)=>{lathe(x,y,[[7,.17],[10,.13],[18,.15],[h-6,.11],[h,.11]],S2,M=>{for(const [k,c] of [[h-9,TEAL],[h-13,GOLD],[h-17,RED],[14,TEAL]])pen([-7,-3.5,0,3.5,7].map(s=>M(s,k)),c,3);for(const s of[-5,0,5])pen([M(s,19),M(s*.8,h-19)],'rgba(90,60,25,.35)',.8);});
   lathe(x,y,[[h,.11],[h+5,.13],[h+11,.23]],'#5f9a6a',M=>{for(let s=-9;s<=9;s+=4.5)pen([M(s*.4,h),M(s,h+11)],'#2f5e40',1);});
   slab(x-.14,x+.14,y-.14,y+.14,h+11,h+15,0,0,{c:S2,plain:true});};
  const king=(M,len,m)=>{const g=C2(),U=(u,h)=>M((m?1-u:u)*len,13+(h-13)*.74),pg=(pts,c,w=1.2)=>shape(pts.map(p=>U(...p)),c,null,w);
   pg([[.26,20],[.37,20],[.50,48],[.40,50]],SKIN);pg([[.66,20],[.76,20],[.60,50],[.50,48]],tone(SKIN,.85));
   pg([[.35,43],[.66,43],[.60,57],[.40,57]],'#f6ecd2');pg([[.40,54],[.60,54],[.60,58],[.40,58]],GOLD,.8);
   pg([[.40,57],[.60,57],[.66,73],[.34,73]],SKIN);pg([[.36,70],[.64,70],[.59,76],[.41,76]],TEAL,.9);
   beam([U(.37,71),U(.17,82),U(.21,93)],3.2,SKIN);beam([U(.21,86),U(.19,99)],1.6,'#7a4f26');ov(...U(.19,101),3.4,3.4,GOLD,1.2);
   beam([U(.63,71),U(.80,62),U(.84,66)],3.2,SKIN);beam([U(.85,28),U(.85,86)],1.6,'#8a6236');ov(...U(.85,89),2.4,3,TEAL,1);
   pg([[.43,75],[.57,75],[.58,85],[.45,86]],SKIN);pg([[.37,76],[.44,80],[.44,89],[.58,89],[.60,83],[.54,86],[.46,85]],GOLD,1);
   pg([[.47,89],[.56,89],[.53,97],[.49,96]],'#f6ecd2',.9);pen([U(.50,82),U(.53,82)],INK,1.6);};
  const tower=(x0,x1,m)=>{const y0=-.95,y1=-.2,h0=7,H=94,ix=.1,iy=.13;
   const {MF,MR}=slab(x0,x1,y0,y1,h0,H,ix,iy);const len=(x1-x0)*EDGE_PX;
   for(const [h,c,d] of [[H-9,TEAL,5],[H-15,GOLD,2.5],[h0+4,RED,4]])shape([MF(2,h),MF(len-5,h),MF(len-5,h+d),MF(2,h+d)],c,null,1);
   // hieróglifos e janelas-frestas na face lateral
   const lr=(y1-y0)*EDGE_PX;for(let i=0;i<2;i++){const h=60-i*24;shape([MR(lr*.35,h),MR(lr*.6,h),MR(lr*.6,h+9),MR(lr*.35,h+9)],'#2a1a10',null,1.6);pen([MR(lr*.3,h-1),MR(lr*.65,h-1)],S2,2);}
   king((s,h)=>MF(s,h),len-4,m);
   torus(x0,x1,y0,y1,h0,H,ix,iy);cornice(x0+ix,x1-ix,y0+iy,y1-iy,H);
   const top=Q((x0+x1)/2,(y0+y1)/2,H+16);
   pennant(top,24,19,'#2f6fd6','#1d479a',true,m?1.6:0);};
  soil(2.25,{c:'#9a7440',k:.55});
  { trace([Q(1.95,-1.95,0),Q(2.85,-1.5,0),Q(2.85,2.0,0),Q(1.95,1.95,0)]);C2().fillStyle='rgba(45,28,8,.24)';C2().fill(); }
  pad(1.96,'#c9a86b',.35,2);pad(1.87,'#dcc08a',.32);
  { for(let i=-5;i<=5;i++){pen([Q(i*.34,-1.78,0),Q(i*.34,1.78,0)],'rgba(110,78,35,.18)',.8);pen([Q(-1.78,i*.34,0),Q(1.78,i*.34,0)],'rgba(110,78,35,.18)',.8);} }
  pad(.42,'#cfae72',.1); 
  // santuário atrás dos pilonos
  slab(-.75,.75,-1.82,-1.2,0,46,.05,.05);torus(-.75,.75,-1.82,-1.2,0,46,.05,.05);cornice(-.7,.7,-1.77,-1.25,46,9,.09);
  tower(-1.82,-.62,false);
  slab(-.42,.42,-.75,-.32,7,58,0,0,{c:S2});
  { const M=frontM(-.42,-.32,7,58,0,0),w=.84*EDGE_PX;
    K.gateAt(M,w/2,18,32,{stone:'#c79a55',wood:'#7a4a24',trim:TEAL});
    for(const sg of[-1,1]){const c=M(w/2,45),g=[M(w/2+sg*w*.46,51),M(w/2+sg*w*.4,44),M(w/2+sg*w*.24,41)];shape([c,...g],TEAL,null,1);pen([c,M(w/2+sg*w*.38,46)],GOLD,1.4);}
    ov(...M(w/2,45),4.6,4.6,'#d9542f',1.4); }
  cornice(-.4,.4,-.73,-.34,58,9,.09);
  tower(.62,1.82,true);
  for(let i=0;i<3;i++)slab(-.42,.42,-.32,.14-i*.13,i*2.4,(i+1)*2.4,0,0,{c:S2,plain:true});
  // pátio aberto na frente: muretas baixas e colunas nas laterais
  const curb=(x0,x1)=>{slab(x0,x1,.05,1.75,0,11,0,0);slab(x0-.03,x1+.03,.02,1.78,11,14,0,0,{c:S2,plain:true});};
  curb(-1.84,-1.68);
  for(const y of[.4,1.05,1.65])column(-1.38,y,36);
  for(const y of[.4,1.05,1.65])column(1.45,y,36);
  curb(1.68,1.84);
 });
 // corpo único: fachada, lateral e salão saem de um contorno só
 const uni=(b,o)=>scene(b,()=>{
  const g=()=>dr.ctx,H=92,Hp=58,h0=2,ix=.12,iy=.12,{x0,x1,gap,y0,y1,yb,hh,court}=o;
  const k=h=>(h-h0)/(H-h0),F=(x,h)=>Q(x,y1-iy*k(h),h),Rs=(y,h)=>Q(x1-ix*k(h),y,h),xl=-gap,xr=gap;
  const grad=(pts,m,c=S)=>{const ys=pts.map(p=>p[1]);return flat(c,m,Math.min(...ys),Math.max(...ys));};
  const tex=(M,a,z,h)=>()=>{stones(M,a,z,h0,h,{row:8,block:15,ink:.14,all:.36});under(M,a,z,h0+5,5,.22);};
  const band=(M,a,z,h,c,d)=>shape([M(a,h),M(z,h),M(z,h+d),M(a,h+d)],c,null,1);
  const cornice=(a,z,c,d,h,Hh=10,ov_=.09)=>{
   const flare=(p,q_,m)=>{const G_=g(),A=Q(p[0],p[1],h),B=Q(q_[0],q_[1],h),T1=Q(q_[2],q_[3],h+Hh),T0=Q(p[2],p[3],h+Hh),m0=Q(p[0],p[1],h+Hh*.55),m1=Q(q_[0],q_[1],h+Hh*.55);
    const path=()=>{G_.beginPath();G_.moveTo(...A);G_.lineTo(...B);G_.quadraticCurveTo(...m1,...T1);G_.lineTo(...T0);G_.quadraticCurveTo(...m0,...A);G_.closePath();};
    path();G_.strokeStyle=INK;G_.lineWidth=2;G_.stroke();G_.fillStyle=tone(S2,m);G_.fill();G_.save();path();G_.clip();
    const n=Math.max(4,Math.round(Math.hypot(B[0]-A[0],B[1]-A[1])/5));for(let i=0;i<n;i++){const u=(i+.5)/n;pen([[lp(A[0],B[0],u),lp(A[1],B[1],u)],[lp(T0[0],T1[0],u),lp(T0[1],T1[1],u)]],[TEAL,GOLD,RED,GOLD][i%4],2);}G_.restore();};
   flare([a,d,a-ov_,d+ov_],[z,d,z+ov_,d+ov_],lit('L'));flare([z,d,z+ov_,d+ov_],[z,c,z+ov_,c-ov_],lit('R'));
   shape([Q(a-ov_,d+ov_,h+Hh),Q(z+ov_,d+ov_,h+Hh),Q(z+ov_,c-ov_,h+Hh),Q(a-ov_,c-ov_,h+Hh)],tone(S2,1.1),null,1.8);
   beam([Q(a,d,h),Q(z,d,h),Q(z,c,h)],2.2,GOLD);};
  const torus=pts=>{beam(pts,3.2,S2);pen(pts.map(p=>[p[0]-1,p[1]]),'rgba(255,248,226,.6)',.9);};
  const king=(cxw,m)=>{const w=40,M=(s,h)=>F(cxw+(s-w/2)/EDGE_PX,h),U=(u,h)=>M((m?1-u:u)*w,12+(h-20)*.66),pg=(pts,c,wd=1.2)=>shape(pts.map(p=>U(...p)),c,null,wd);
   pg([[.26,20],[.37,20],[.50,48],[.40,50]],SKIN);pg([[.66,20],[.76,20],[.60,50],[.50,48]],tone(SKIN,.85));
   pg([[.35,43],[.66,43],[.60,57],[.40,57]],'#f6ecd2');pg([[.40,54],[.60,54],[.60,58],[.40,58]],GOLD,.8);
   pg([[.40,57],[.60,57],[.66,73],[.34,73]],SKIN);pg([[.36,70],[.64,70],[.59,76],[.41,76]],TEAL,.9);
   beam([U(.37,71),U(.17,82),U(.21,93)],3,SKIN);beam([U(.21,86),U(.19,99)],1.6,'#7a4f26');ov(...U(.19,101),3,3,GOLD,1.2);
   beam([U(.63,71),U(.80,62),U(.84,66)],3,SKIN);beam([U(.85,28),U(.85,86)],1.6,'#8a6236');
   pg([[.43,75],[.57,75],[.58,85],[.45,86]],SKIN);pg([[.37,76],[.44,80],[.44,89],[.58,89],[.60,83],[.54,86],[.46,85]],GOLD,1);pg([[.47,89],[.56,89],[.53,97],[.49,96]],'#f6ecd2',.9);};
  // chão: uma base só, sob o prédio inteiro
  const fy=court?1.8:y1+.12,X0=x0-.14,X1=x1+.14,Y0=yb-.14,Y1=fy+.14;
  soil((X1-X0)*.62,{c:'#9a7440',k:.45});
  trace([Q(X1,Y0,0),Q(X1+.85,Y0+.4,0),Q(X1+.85,Y1,0),Q(X1,Y1,0)]);g().fillStyle='rgba(45,28,8,.22)';g().fill();
  shape([Q(X0,Y0,0),Q(X1,Y0,0),Q(X1,Y1,0),Q(X0,Y1,0)],'#d3b57c',null,2);
  // muro e colunata do lado de lá (do mesmo corpo)
  const colx=(x,y,h)=>{lathe(x,y,[[2,.14],[6,.105],[14,.125],[h-5,.095],[h,.095]],S2,M=>{for(const [kk,c] of [[h-8,TEAL],[h-12,GOLD],[h-16,RED]])pen([-7,-3,0,3,7].map(t=>M(t,kk)),c,2.8);});
   lathe(x,y,[[h,.095],[h+4,.11],[h+8,.19]],'#5f9a6a',M=>{for(let t=-8;t<=8;t+=4)pen([M(t*.4,h),M(t,h+8)],'#2f5e40',1);});};
  const wallSlab=(a,z,c,d,h)=>{const L_=[Q(a,d,h0),Q(z,d,h0),Q(z,d,h),Q(a,d,h)],R_=[Q(z,d,h0),Q(z,c,h0),Q(z,c,h),Q(z,d,h)];
   shape(L_,grad(L_,lit('L')),tex((t,v)=>Q(a+t/EDGE_PX,d,v),0,(z-a)*EDGE_PX,h));shape(R_,grad(R_,lit('R')),tex((t,v)=>Q(z,d-t/EDGE_PX,v),0,(d-c)*EDGE_PX,h));
   shape([Q(a,d,h),Q(z,d,h),Q(z,c,h),Q(a,c,h)],tone(S2,1.08),null,1.6);};
  const lintel=(a,z,c,d,h)=>{wallSlabAt(a,z,c,d,h,h+8);};
  const wallSlabAt=(a,z,c,d,lo,h)=>{const L_=[Q(a,d,lo),Q(z,d,lo),Q(z,d,h),Q(a,d,h)],R_=[Q(z,d,lo),Q(z,c,lo),Q(z,c,h),Q(z,d,h)];
   shape(L_,grad(L_,lit('L'),S2),null);shape(R_,grad(R_,lit('R'),S2),null);shape([Q(a,d,h),Q(z,d,h),Q(z,c,h),Q(a,c,h)],tone(S2,1.12),null,1.6);
   if(h-lo>5)pen([Q(a,d,lo+4),Q(z,d,lo+4),Q(z,c,lo+4)],TEAL,2.6);};
  if(court){wallSlab(x0,x0+.2,y1-.1,fy,44);
   for(const y of[y1+.55,y1+1.15,y1+1.72])colx(x0+.55,y,36);
   wallSlabAt(x0,x0+.7,y1-.12,fy,44,52);}
  // salão atrás: mesmo plano lateral da fachada
  const roof=[Q(x0+.06,yb,hh),Q(x1-.05,yb,hh),Q(x1-.05,y0,hh),Q(x0+.06,y0,hh)];shape(roof,tone(S2,1.02),null,2);
  pen([Q(x0+.2,yb+.14,hh),Q(x1-.19,yb+.14,hh),Q(x1-.19,y0,hh)],'rgba(110,78,35,.45)',1.4);
  beam([Q(x1-.05,yb,hh),Q(x0+.06,yb,hh),Q(x0+.06,y0,hh)],2.8,S2);
  // topos das torres e face interna da torre esquerda
  const inner=[Q(xl,y1-iy*k(Hp),Hp),Q(xl,y0,Hp),Q(xl,y0,H),Q(xl,y1-iy,H)];shape(inner,grad(inner,lit('R')),null,2);
  shape([Q(xl,y1-iy*k(Hp),Hp),Q(xr,y1-iy*k(Hp),Hp),Q(xr,y0,Hp),Q(xl,y0,Hp)],tone(S2,1.05),null,1.6);
  // FACHADA: um polígono só, com o vão no meio
  const face_=[F(x0,h0),F(x1,h0),F(x1-ix,H),F(xr,H),F(xr,Hp),F(xl,Hp),F(xl,H),F(x0+ix,H)];
  shape(face_,grad(face_,lit('L')*1.03),()=>{const M=(t,v)=>F(x0+t/EDGE_PX,v),len=(x1-x0)*EDGE_PX;tex(M,0,len,H)();
    band((x,v)=>F(x,v),x0,x1,7,RED,4);band((x,v)=>F(x,v),x0,xl,H-10,TEAL,5);band((x,v)=>F(x,v),xr,x1,H-10,TEAL,5);band((x,v)=>F(x,v),x0,x1,Hp-9,GOLD,2.5);under((t,v)=>F(x0+t/EDGE_PX,v),0,(xl-x0)*EDGE_PX,H,5,.2);under((t,v)=>F(xr+t/EDGE_PX,v),0,(x1-xr)*EDGE_PX,H,5,.2);});
  king((x0+ix*.4+xl)/2,false);king((x1-ix*.4+xr)/2,true);
  { const M=(s,h)=>F(s/EDGE_PX,h);K.gateAt(M,0,Math.min(19,gap*EDGE_PX*1.25),32,{stone:'#c79a55',wood:'#7a4a24',trim:TEAL});
    for(const sg of[-1,1]){const w=gap*EDGE_PX*2,c=M(0,45);shape([c,M(sg*w*.46,51),M(sg*w*.4,44),M(sg*w*.24,41)],TEAL,null,1);pen([c,M(sg*w*.38,46)],GOLD,1.4);}
    ov(...M(0,45),4.4,4.4,'#d9542f',1.4); }
  // LATERAL: um contorno só (torre que desce para o salão)
  const wh=44,end=court?fy:y1,side=court?[Rs(fy,h0),Rs(fy,wh),Rs(y1-iy*k(wh),wh),Rs(y1-iy,H),Rs(y0,H),Rs(y0,hh),Rs(yb,hh),Rs(yb,h0)]:[Rs(y1,h0),Rs(y1-iy,H),Rs(y0,H),Rs(y0,hh),Rs(yb,hh),Rs(yb,h0)];
  if(court)shape([Rs(fy,wh),Q(x1-.2,fy,wh),Q(x1-.2,y1-.1,wh),Rs(y1-iy*k(wh),wh)],tone(S2,1.1),null,1.8);
  shape(side,grad(side,lit('R')*1.02),()=>{const M=(t,v)=>Rs(y1-t/EDGE_PX,v),len=(y1-yb)*EDGE_PX;if(court){const C_=(t,v)=>Rs(fy-t/EDGE_PX,v),cl=(fy-y1)*EDGE_PX;stones(C_,0,cl+8,h0,wh,{row:8,block:15,ink:.14,all:.36});band(C_,0,cl+6,7,RED,4);band(C_,0,cl+6,wh-9,TEAL,4);for(const t of [cl*.25,cl*.55])shape([C_(t-3,18),C_(t+3,18),C_(t+3,28),C_(t-3,28)],'#2a1a10',null,1.4);}tex(M,0,len,H)();
    band((t,v)=>M(t,v),0,len,7,RED,4);band((t,v)=>M(t,v),0,(y1-y0)*EDGE_PX,H-10,TEAL,5);band((t,v)=>M(t,v),(y1-y0)*EDGE_PX,len,hh-7,TEAL,4);
    for(const t of [(y1-y0)*EDGE_PX*.5,(y1-y0)*EDGE_PX+14,(y1-y0)*EDGE_PX+32]){if(t>len-5)continue;shape([M(t-3,20),M(t+3,20),M(t+3,31),M(t-3,31)],'#2a1a10',null,1.4);}});
  // cornijas (a mesma nas três alturas) e bordão no contorno
  cornice(xl+.09,xr-.09,y1-iy*k(Hp)-.2,y1-iy*k(Hp),Hp,9);
  cornice(x0+ix,xl-.02,y0,y1-iy,H);cornice(xr+.02,x1-ix,y0,y1-iy,H);
  torus([F(x0,h0),F(x0+ix,H)]);torus(court?[Rs(fy,h0),Rs(fy,wh)]:[Rs(y1,h0),Rs(y1-iy,H)]);torus([Rs(yb,h0),Rs(yb,hh)]);beam([Rs(y0,hh),Rs(yb,hh)],2.8,S2);
  for(const [a,z,m] of [[x0,xl,0],[xr,x1,1.6]])pennant(Q((a+z)/2,(y0+y1-iy)/2,H+14),22,18,'#2f6fd6','#1d479a',true,m);
  if(court){wallSlab(x0,-.45,fy-.2,fy,22);wallSlab(.45,x1-.1,fy-.2,fy,22);}
  else for(let i=0;i<3;i++)wallSlabAt(-.36,.36,y1,y1+.34-i*.11,i*2.4,(i+1)*2.4);
 });
 const A={x0:-1.35,x1:1.35,gap:.34,y0:.05,y1:.95,yb:-1.3,hh:42,court:false};
 const B={x0:-1.8,x1:1.8,gap:.42,y0:-1.0,y1:-.2,yb:-1.8,hh:38,court:true};
 const cx=C,cy=C;G.units.length=0;G.age=[5,5];
 const cat=en.addBuilding('temple',cx-1,cy-1,0,true);cat.progress=1;cat.done=true;cat.hp=cat.maxHp;
 const bs=[...G.buildings];
 const shot=(which,z,w,h,oy)=>{cam.zoom=z;cam.x=(cx-cy)*32;cam.y=(cx+cy)*16-oy;G.time=1.3;G.guards=[];G.fauna=[];G.villages=[];G.relics=null;
  G.buildings.length=0;if(which===4)G.buildings.push(...bs);G.objectAt.fill(null);G.units.length=0;re.render();re.render();
  const b3={x:cx-1,y:cy-1,size:3},b4={x:cx-1.5,y:cy-1.5,size:4};
  if(which===0)temple2(b3);if(which===1)uni(b3,A);if(which===2)temple3(b4);if(which===3)uni(b4,B);
  const d=dr.canvas.width/view.w;return[dr.canvas,(view.w/2-w/2)*d,(view.h/2-h/2)*d,w*d,h*d];};
 const c=document.createElement('canvas');c.width=1400;c.height=1500;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,c.width,c.height);g.font='bold 24px sans-serif';
 const names=['Compacto: antes','Compacto: agora, peça única','Aberto: antes','Aberto: agora, peça única'];
 for(let i=0;i<4;i++){const x=(i%2)*700,y=Math.floor(i/2)*550;g.drawImage(...shot(i,2,696,500,55),x+2,y+46,696,500);g.fillStyle='#fff';g.fillText(names[i],x+14,y+32);}
 g.fillStyle='#fff';g.fillText('Em tamanho de jogo: compacto, aberto e a catedral',14,1134);
 [1,3,4].forEach((w,i)=>g.drawImage(...shot(w,1,466,340,45),i*466+1,1150,464,340));
 return c.toDataURL('image/png');});
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
