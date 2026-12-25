// Obelisco no padrão das construções do jogo. Não entra no jogo. Uso: node templo.cjs <repo> <saida.png>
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
 const K=await I('render/build-kit.js');
 const {OUT:INK,EDGE_PX,scene,P:Q,shape,pen,beam,oval:ov,flat,tone,stones,under,lit,soil,pad,pennant,campfire,trace,lathe,lid,lerp:lp,cloth}=K;
 const S='#e3c58c',S2='#f0dbab',TEAL='#2f7f9a',RED='#b5492f',GOLD='#e9b93a';
 const obelisk=b=>scene(b,()=>{
  const g=()=>dr.ctx;
  const grad=(pts,k,c)=>{const ys=pts.map(p=>p[1]);return flat(c,k,Math.min(...ys),Math.max(...ys));};
  // tronco com o mesmo talude nas quatro faces
  const frustum=(a0,a1,h0,h1,c,o={})=>{const L=[Q(-a0,a0,h0),Q(a0,a0,h0),Q(a1,a1,h1),Q(-a1,a1,h1)],R=[Q(a0,a0,h0),Q(a0,-a0,h0),Q(a1,-a1,h1),Q(a1,a1,h1)];
   const A=h=>lp(a0,a1,(h-h0)/(h1-h0)),FL=(u,h)=>Q(u*A(h),A(h),h),FR=(u,h)=>Q(A(h),-u*A(h),h);
   for(const [pts,F,k] of [[L,FL,lit('L')*1.06],[R,FR,lit('R')*1.02]])shape(pts,grad(pts,k,c),()=>{if(o.stone){const len=2*a0*EDGE_PX,M=(s,h)=>Q(-a0+s/EDGE_PX,A(h),h);
      stones(F===FL?M:(s,h)=>Q(A(h),a0-s/EDGE_PX,h),0,len,h0,h1,{row:6.4,block:11,ink:.2,all:.5});}o.paint&&o.paint(F);},1.8);
   if(o.top!==false)shape([Q(-a1,a1,h1),Q(a1,a1,h1),Q(a1,-a1,h1),Q(-a1,-a1,h1)],tone(o.tc||c,1.14),null,1.6);};
  const edges=(a0,a1,h0,h1,w=3)=>{for(const [x,y] of[[-1,1],[1,1],[1,-1]]){const p=Q(x*a0,y*a0,h0),q=Q(x*a1,y*a1,h1);beam([p,q],w,S2);pen([[p[0]-1,p[1]],[q[0]-1,q[1]]],'rgba(255,248,226,.65)',.9);}};
  soil(1.25,{c:'#9a7440',k:.5});
  trace([Q(.6,-.6,0),Q(2.1,.0,0),Q(2.1,.5,0),Q(.6,.6,0)]);g().fillStyle='rgba(45,28,8,.24)';g().fill();
  pad(.98,'#c9a86b',.3,2);pad(.9,'#dcc08a',.27);
  // degraus e pedestal
  frustum(.68,.68,0,5,S,{tc:S2});frustum(.56,.56,5,10,S,{tc:S2});
  frustum(.44,.41,10,37,S,{stone:true,top:false});
  frustum(.47,.47,37,42,S2,{tc:S2});
  beam([Q(-.47,.47,37),Q(.47,.47,37),Q(.47,-.47,37)],2.2,GOLD);
  edges(.44,.41,10,37,2.6);
  // faixa pintada e estandarte do time no pedestal
  for(const [F] of [[(u,h)=>Q(u*.425,.425,h)],[(u,h)=>Q(.425,-u*.425,h)]]){for(const [h,c,d] of [[13,RED,3],[30,TEAL,3.5]])shape([F(-.92,h),F(.92,h),F(.92,h+d),F(-.92,h+d)],c,null,.9);
    for(let i=0;i<7;i++){const u=-.75+i*.25,p=F(u,22);if(i%3===0)ov(p[0],p[1],2,2.4,TEAL,.8);else if(i%3===1)shape([[p[0]-2.4,p[1]+2.4],[p[0],p[1]-2.8],[p[0]+2.4,p[1]+2.4]],RED,null,.8);else pen([[p[0]-2.4,p[1]-2],[p[0]+2.4,p[1]+2]],'#7a4f26',1.6);}}
  cloth((s,h)=>Q(s/EDGE_PX,.445,h),0,35,12,22,'#2f6fd6','#1d479a',true);
  // fuste
  const a0=.27,a1=.17,h0=42,h1=166;
  frustum(a0,a1,h0,h1,'#ecd29a',{top:false,paint:F=>{
    shape([F(-.42,h0+8),F(.42,h0+8),F(.42,h1-10),F(-.42,h1-10)],'rgba(150,105,45,.2)',null,.9);
    for(let i=0,h=h0+16;h<h1-16;h+=11,i++){const p=F(0,h),x=p[0],y=p[1],k=i%5;
      if(k===0)ov(x,y,2.3,2.8,RED,.9);
      else if(k===1){pen([[x-3,y+1],[x,y-3],[x+3,y+1]],'#6d4420',1.6);ov(x,y+2.5,1.2,1.2,'#6d4420');}
      else if(k===2)shape([[x-3,y+2.5],[x,y-3],[x+3,y+2.5]],TEAL,null,.9);
      else if(k===3){pen([[x-3,y-2],[x+3,y-2]],'#6d4420',1.7);pen([[x-3,y+2],[x+3,y+2]],'#6d4420',1.7);}
      else{ov(x,y-1,2.6,1.6,'#6d4420');pen([[x,y],[x,y+4]],'#6d4420',1.4);}}
    for(const h of[h0+3,h1-6])shape([F(-1,h),F(1,h),F(1,h+2.5),F(-1,h+2.5)],TEAL,null,.8);}});
  edges(a0,a1,h0,h1,2.4);
  // ponta dourada
  { const tip=Q(0,0,h1+24),L=[Q(-a1,a1,h1),Q(a1,a1,h1),tip],R=[Q(a1,a1,h1),Q(a1,-a1,h1),tip];
    shape(L,grad(L,1.1,'#f6c945'),null,1.8);shape(R,grad(R,.82,'#f6c945'),null,1.8);beam([Q(-a1,a1,h1),Q(a1,a1,h1),Q(a1,-a1,h1)],2,'#b98a22');pen([Q(a1,a1,h1),tip],'#fff0a8',1.6);}
  // braseiros nos cantos da esquerda e da direita: não cobrem o obelisco
  for(const [x,y] of[[-.72,.72],[.72,-.72]]){lathe(x,y,[[0,.11],[3,.055],[12,.055],[17,.15],[19,.15]],'#b9833a',M=>pen([-6,-3,0,3,6].map(s=>M(s,14)),TEAL,2.4));lid(x,y,.13,19,'#3a2412',1.2);campfire(Q(x,y,19),.6);}
 });
 const cx=C,cy=C;G.units.length=0;G.age=[5,5];
 const us=[['soldier',cx-.7,cy+1.8],['villager',cx+.9,cy+1.6]].map(a=>({...en.addUnit(a[0],a[1],a[2],0),stance:'none'}));G.units.length=0;
 const tw=en.addBuilding('tower',cx+2,cy-3,0,true);tw.progress=1;tw.done=true;tw.hp=tw.maxHp;const bs=[...G.buildings];
 const shot=(mode,z,w,h,oy)=>{cam.zoom=z;cam.x=(cx-cy)*32;cam.y=(cx+cy)*16-oy;G.time=1.3;G.guards=[];G.fauna=[];G.villages=[];G.relics=null;G.units.length=0;G.buildings.length=0;if(mode)G.buildings.push(...bs);G.objectAt.fill(null);re.render();re.render();
  obelisk({x:cx-1,y:cy-1,size:2});us.forEach(sp.drawUnit);
  const d=dr.canvas.width/view.w;return[dr.canvas,(view.w/2-w/2)*d,(view.h/2-h/2)*d,w*d,h*d];};
 const c=document.createElement('canvas');c.width=1400;c.height=800;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,c.width,c.height);g.font='bold 24px sans-serif';g.fillStyle='#fff';
 g.fillText('Obelisco (2x2): de perto',14,32);g.fillText('Em tamanho de jogo, ao lado da Torre atual',714,32);
 g.drawImage(...shot(false,2.8,696,750,85),2,48,696,750);g.drawImage(...shot(true,1.2,696,750,75),702,48,696,750);
 return c.toDataURL('image/png');});
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
