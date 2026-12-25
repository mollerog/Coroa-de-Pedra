// Pirâmides no padrão das construções do jogo, comparadas às da arena. Não entra no jogo. Uso: node templo.cjs <repo> <saida.png>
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
 const W=cm.worldToScreen;
 const K=await I('render/build-kit.js'),eg=await I('render/egypt-art.js');
 const {OUT:INK,EDGE_PX,scene,P:Q,shape,pen,beam,oval:ov,flat,tone,stones,under,lit,soil,pad,pennant,trace,gateAt}=K;
 const S2='#f0dbab',TEAL='#2f7f9a',RED='#b5492f',GOLD='#e9b93a';
 const pyramid=b=>scene(b,()=>{
  const g=()=>dr.ctx,big=b.size===5,m=b.size/2,a=m-.34,H=big?180:108,hc=H*.82;
  const A=h=>a*(1-h/H);
  const grad=(pts,k,c)=>{const ys=pts.map(p=>p[1]);return flat(c,k,Math.min(...ys),Math.max(...ys));};
  soil(b.size*.6,{c:'#9a7440',k:.5});
  trace([Q(a,-a,0),Q(a+(big?1.5:.9),-a+(big?.8:.5),0),Q(a+(big?1.5:.9),a*.8,0),Q(a,a,0)]);g().fillStyle='rgba(45,28,8,.24)';g().fill();
  pad(m-.02,'#c9a86b',.4,2);pad(m-.11,'#dcc08a',.36);
  const FL=(s,h)=>Q(-a+s/EDGE_PX,A(h),h),FR=(s,h)=>Q(A(h),a-s/EDGE_PX,h),len=2*a*EDGE_PX;
  const face=(pts,M,k,c)=>shape(pts,grad(pts,k,c),()=>{stones(M,0,len,0,H,{row:8,block:15,ink:.22,all:.5});
    for(const [h,col,d] of [[7,RED,4],[13,TEAL,3]])shape([M(0,h),M(len,h),M(len,h+d),M(0,h+d)],col,null,.8);},2);
  face([Q(-a,a,0),Q(a,a,0),Q(0,0,H)],FL,lit('L')*1.06,'#ead29a');
  face([Q(a,a,0),Q(a,-a,0),Q(0,0,H)],FR,lit('R')*1.02,'#e0c58c');
  // ponta dourada
  const c=A(hc),cl=[Q(-c,c,hc),Q(c,c,hc),Q(0,0,H)],cr=[Q(c,c,hc),Q(c,-c,hc),Q(0,0,H)];
  shape(cl,grad(cl,1.08,'#f6c945'),null,1.8);shape(cr,grad(cr,.82,'#f6c945'),null,1.8);
  beam([Q(-c,c,hc),Q(c,c,hc),Q(c,-c,hc)],2.4,'#b98a22');
  // bordão nas três arestas
  for(const [x,y,h] of[[-a,a,hc],[a,a,hc],[a,-a,hc]]){const k=1-h/H,p=Q(x,y,0),q=Q(x*k,y*k,h);beam([p,q],big?3.6:3,S2);pen([[p[0]-1,p[1]],[q[0]-1,q[1]]],'rgba(255,248,226,.65)',1);}
  pen([Q(c,c,hc),Q(0,0,H)],'#fff0a8',1.8);
  // portal saliente na face da esquerda
  const w=big?.62:.44,hp=big?46:33,y1=a+.2;
  const side=[Q(w,y1,0),Q(w,A(0),0),Q(w,A(hp),hp),Q(w,y1,hp)];shape(side,grad(side,lit('R'),'#d9bd83'),null,1.8);
  const front=[Q(-w,y1,0),Q(w,y1,0),Q(w,y1,hp),Q(-w,y1,hp)];const F=(s,h)=>Q(s/EDGE_PX,y1,h);
  shape(front,grad(front,lit('L')*1.04,S2),()=>{stones((s,h)=>Q(-w+s/EDGE_PX,y1,h),0,2*w*EDGE_PX,0,hp,{row:7,block:12,ink:.18,all:.4});under((s,h)=>Q(-w+s/EDGE_PX,y1,h),0,2*w*EDGE_PX,hp,5,.3);},1.8);
  gateAt(F,0,big?19:14,hp-(big?15:12),{stone:'#c79a55',wood:'#7a4a24',trim:TEAL});
  const top=[Q(-w,y1,hp),Q(w,y1,hp),Q(w,A(hp),hp),Q(-w,A(hp),hp)];shape(top,tone(S2,1.08),null,1.8);
  // coroamento pintado e beiral do portal
  { const o=.07,L=[Q(-w-o,y1+o,hp),Q(w+o,y1+o,hp),Q(w+o,y1+o,hp+6),Q(-w-o,y1+o,hp+6)],R=[Q(w+o,y1+o,hp),Q(w+o,A(hp+6),hp),Q(w+o,A(hp+6),hp+6),Q(w+o,y1+o,hp+6)];
    shape(L,grad(L,1.05,S2),null,1.6);shape(R,grad(R,.8,S2),null,1.6);
    shape([Q(-w-o,y1+o,hp+6),Q(w+o,y1+o,hp+6),Q(w+o,A(hp+6),hp+6),Q(-w-o,A(hp+6),hp+6)],tone(S2,1.1),null,1.6);
    const n=big?11:8;for(let i=1;i<n;i++){const x=-w-o+2*(w+o)*i/n;pen([Q(x,y1+o,hp+1),Q(x,y1+o,hp+5)],[TEAL,GOLD,RED,GOLD][i%4],2.4);}
    beam([Q(-w-o,y1+o,hp),Q(w+o,y1+o,hp),Q(w+o,A(hp),hp)],2,GOLD); }
  { const h=hp-(big?7:6),c0=F(0,h),k=big?1:.75;for(const sg of[-1,1])shape([c0,F(sg*20*k,h+4*k),F(sg*17*k,h-1),F(sg*9*k,h-3*k)],TEAL,null,1);ov(c0[0],c0[1],3.6*k,3.6*k,'#d9542f',1.2); }
  // degraus
  for(let i=0;i<2;i++){const d=y1+.26-i*.12,h0=i*2.5,h1=h0+2.5,e=w*.75;
    shape([Q(e,d,h0),Q(e,y1,h0),Q(e,y1,h1),Q(e,d,h1)],tone(S2,.78),null,1.3);
    shape([Q(-e,d,h0),Q(e,d,h0),Q(e,d,h1),Q(-e,d,h1)],tone(S2,.98),null,1.3);
    shape([Q(-e,d,h1),Q(e,d,h1),Q(e,y1,h1),Q(-e,y1,h1)],tone(S2,1.1),null,1.3);}
  for(const [x,cl_] of[[-w-(big?.95:.62),0],[w+(big?.75:.52),1.6]])pennant(Q(x,a+.16,0),big?48:36,big?20:16,'#2f6fd6','#1d479a',true,cl_);
 });
 const cx=C,cy=C;G.units.length=0;G.age=[5,5];
 const us=[['soldier',cx-1,cy+3.3],['villager',cx+1.1,cy+3.3]].map(a=>({...en.addUnit(a[0],a[1],a[2],0),stance:'none'}));G.units.length=0;
 const shot=(isNew,size,z,w,h,oy)=>{cam.zoom=z;cam.x=(cx-cy)*32;cam.y=(cx+cy)*16-oy;G.time=1.3;G.guards=[];G.fauna=[];G.villages=[];G.relics=null;G.units.length=0;G.buildings.length=0;re.render();re.render();
  const p={kind:'p',type:size===5?'eg_pyramid':'eg_pyramid_s',x:cx-size/2,y:cy-size/2,size};
  if(isNew)pyramid(p);else eg.drawEgyptProp(p);
  const un=size===5?us:us.map(u=>({...u,x:cx+(u.x<cx?-.8:.8),y:cy+2.3}));un.forEach(sp.drawUnit);
  const d=dr.canvas.width/view.w;return[dr.canvas,(view.w/2-w/2)*d,(view.h/2-h/2)*d,w*d,h*d];};
 const c=document.createElement('canvas');c.width=1400;c.height=1520;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,c.width,c.height);g.font='bold 24px sans-serif';
 const cell=(args,x,y,w,h,t)=>{g.drawImage(...shot(...args),x,y,w,h);g.fillStyle='#fff';g.fillText(t,x+12,y-12);};
 cell([false,5,1.7,696,520,70],2,46,696,520,'Grande (5x5): antiga, a da arena');
 cell([true,5,1.7,696,520,70],702,46,696,520,'Grande (5x5): no padrão do jogo');
 cell([false,3,2.2,696,500,40],2,612,696,500,'Pequena (3x3): antiga, a da arena');
 cell([true,3,2.2,696,500,40],702,612,696,500,'Pequena (3x3): no padrão do jogo');
 cell([false,5,1,696,360,65],2,1158,696,360,'Em tamanho de jogo: antiga grande');
 cell([true,5,1,696,360,65],702,1158,696,360,'Em tamanho de jogo: nova grande');
 return c.toDataURL('image/png');});
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
