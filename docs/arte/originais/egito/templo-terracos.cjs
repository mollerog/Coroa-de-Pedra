// Templo em terraços (Hatshepsut), do zero, com o kit do jogo. Não entra no jogo. Uso: node templo.cjs <repo> <saida.png>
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
 const {OUT:INK,EDGE_PX,scene,P:Q,shape,pen,beam,oval:ov,flat,tone,stones,under,lit,soil,pennant,trace,lerp:lp,lathe,pad}=K;
 const S='#e3c58c',S2='#f0dbab',TEAL='#2f7f9a',RED='#b5492f',GOLD='#e9b93a',SKIN='#a85a34',DARK='#4a2c1a';
 const temple=b=>scene(b,()=>{
  const g=()=>dr.ctx;
  const grad=(pts,m,c)=>{const ys=pts.map(p=>p[1]);return flat(c,m,Math.min(...ys),Math.max(...ys));};
  const poly_=(pts,c,w=1.4,paint)=>shape(pts,c,paint,w);
  // caixa de faces retas: frente (+y) e lado (+x) com a mesma luz em todo o prédio
  const box=(x0,x1,y0,y1,h0,h1,c=S,o={})=>{const L=[Q(x0,y1,h0),Q(x1,y1,h0),Q(x1,y1,h1),Q(x0,y1,h1)],R=[Q(x1,y1,h0),Q(x1,y0,h0),Q(x1,y0,h1),Q(x1,y1,h1)];
   shape(L,grad(L,lit('L')*1.04,c),o.stone?()=>{const M=(s,h)=>Q(x0+s/EDGE_PX,y1,h),len=(x1-x0)*EDGE_PX;stones(M,0,len,h0,h1);under(M,0,len,h1-7,5,.3);}:null,o.w??1.6);
   shape(R,grad(R,lit('R')*1.0,c),o.stone?()=>{const M=(s,h)=>Q(x1,y1-s/EDGE_PX,h),len=(y1-y0)*EDGE_PX;stones(M,0,len,h0,h1);under(M,0,len,h1-7,5,.3);}:null,o.w??1.6);
   if(o.top!==false)shape([Q(x0,y1,h1),Q(x1,y1,h1),Q(x1,y0,h1),Q(x0,y0,h1)],tone(o.tc||S2,1.04),null,o.w??1.6);};
  // coroamento: friso pintado e beiral saliente, igual nos três andares
  const crownT=(x0,x1,y0,y1,h)=>{const o=.06;
   box(x0,x1,y0,y1,h-7,h-3,TEAL,{top:false,w:1});
   const n=Math.round((x1-x0)*EDGE_PX/6);for(let i=1;i<n;i++){const x=lp(x0,x1,i/n);pen([Q(x,y1,h-6.5),Q(x,y1,h-3.5)],i%2?GOLD:RED,2);}
   const m=Math.round((y1-y0)*EDGE_PX/6);for(let i=1;i<m;i++){const y=lp(y0,y1,i/m);pen([Q(x1,y,h-6.5),Q(x1,y,h-3.5)],i%2?'#b98f2c':'#8f3a26',2);}
   box(x0-o,x1+o,y0-o,y1+o,h-3,h+3,S2,{tc:S2});
   beam([Q(x0-o,y1+o,h-3),Q(x1+o,y1+o,h-3),Q(x1+o,y0-o,h-3)],2.2,GOLD);
   // piso rebaixado dentro da mureta
   shape([Q(x0+.08,y1-.08,h+3),Q(x1-.08,y1-.08,h+3),Q(x1-.08,y0+.08,h+3),Q(x0+.08,y0+.08,h+3)],'#d9bd83',null,1);
   pen([Q(x0+.08,y1-.08,h+1),Q(x0+.08,y0+.08,h+1),Q(x1-.08,y0+.08,h+1)],'rgba(90,60,25,.5)',1.6);};
  // galeria de pilares na frente: fundo escuro pintado e pilares com duas faces
  const gallery=(x0,x1,y,h0,h1,n)=>{const F=(x,h)=>Q(x,y,h),hole=[F(x0,h0+1),F(x1,h0+1),F(x1,h1),F(x0,h1)];
   shape(hole,DARK,()=>{g().fillStyle='rgba(20,8,4,.45)';trace([F(x0,h1),F(x1,h1),F(x1,h1-6),F(x0,h1-6)]);g().fill();for(const [h,c] of [[h0+8,'#8a3f2a'],[h0+11,'#b98f2c']])pen([F(x0,h),F(x1,h)],c,2);},1.6);
   const w=.085,step=(x1-x0)/n;
   for(let i=0;i<=n;i++){const x=Math.min(x1-.05,Math.max(x0+.05,x0+i*step));
    lathe(x,y-.02,[[h0,.068],[h0+2.5,.048],[(h0+h1)/2,.052],[h1-4,.04],[h1,.072]],S2,M=>{for(const [h,c] of [[h1-5,TEAL],[h1-8,GOLD],[h0+4,RED]])pen([-5,-2,0,2,5].map(t=>M(t,h)),c,1.8);},1.3);}
   box(x0-.02,x1+.02,y-.08,y+.015,h1,h1+2.5,S2,{w:1});};
  // parede lateral: pilastras rasas e um registro de figuras pintadas entre elas
  const torus=(x0,x1,y0,y1,h0,h1)=>{for(const [x,y] of[[x0,y1],[x1,y1],[x1,y0]]){const a=Q(x,y,h0),c=Q(x,y,h1);beam([a,c],3.6,S2);pen([[a[0]-1,a[1]],[c[0]-1,c[1]]],'rgba(255,248,226,.65)',1);}};
  const flank=(x,y0,y1,h0,h1,n)=>{const R=(y,h)=>Q(x,y,h),step=(y1-y0)/n;
   for(let i=0;i<n;i++){const a=y1-i*step-.07,c=y1-(i+1)*step+.07,m=(a+c)/2,hb=h0+4,ht=h1-9;
    shape([R(a,hb),R(c,hb),R(c,ht),R(a,ht)],tone(S,.9),null,1);
    const H=ht-hb,P_=(dy,k)=>R(m-dy,hb+H*k),fig=(dy,col)=>{shape([P_(dy-.035,.08),P_(dy+.035,.08),P_(dy+.022,.42),P_(dy-.022,.42)],'#f6ecd2',null,.7);shape([P_(dy-.028,.42),P_(dy+.028,.42),P_(dy+.042,.68),P_(dy-.042,.68)],col,null,.7);ov(...P_(dy,.8),2,2.2,SKIN,.7);pen([P_(dy-.05,.6),P_(dy-.085,.82)],col,1.6);};
    fig(-.06,SKIN);fig(.08,i%2?TEAL:RED);
    pen([R(a,ht+2),R(c,ht+2)],GOLD,1.4);}};
  // rampa central com corrimãos baixos
  const ramp=(hw,yb,yt,h0,h1)=>{const at=(x,t,d=0)=>Q(x,lp(yb,yt,t),lp(h0,h1,t)+d);
   const side=[Q(hw,yb,h0),Q(hw,yt,h0),at(hw,1)];shape(side,grad(side,lit('R'),S),null,1.6);
   const deck=[at(-hw,0),at(hw,0),at(hw,1),at(-hw,1)];shape(deck,grad(deck,1.06,'#d8bb80'),null,1.8);
   for(let i=1;i<10;i++)pen([at(-hw+.07,i/10),at(hw-.07,i/10)],'rgba(95,62,25,.45)',1.1);
   for(const [a,c] of [[-hw,-hw+.08],[hw-.08,hw]]){const face_=[at(c,0),at(c,1),at(c,1,5),at(c,0,5)];shape(face_,tone(S,.82),null,1.2);
    shape([at(a,0,5),at(c,0,5),at(c,1,5),at(a,1,5)],tone(S2,1.06),null,1.4);
    shape([at(a,0),at(c,0),at(c,0,5),at(a,0,5)],tone(S2,.96),null,1.2);
    ov(...at((a+c)/2,.02,8),3.2,3.2,GOLD,1.3);}};
  // estátua de Osíris encostada no pilar
  const osiris=(x,y,h0)=>{const c=Q(x,y,h0),p=(dx,dh)=>[c[0]+dx,c[1]-dh*.78];
   box(x-.075,x+.075,y-.12,y-.02,h0,h0+22,S2,{w:1.1});
   shape([p(-3.4,0),p(3.4,0),p(2.8,8),p(4.4,15),p(2,18),p(-2,18),p(-4.4,15),p(-2.8,8)],'#f7efda',null,1.3);
   pen([p(-4,13),p(3,17)],SKIN,2);pen([p(4,13),p(-3,17)],SKIN,2);
   ov(...p(0,20.5),2.6,2.8,'#4f8a5c',1.2);
   shape([p(-2.6,22.5),p(2.6,22.5),p(1.6,27),p(0,30),p(-1.6,27)],'#f7efda',null,1.1);ov(...p(0,30.4),1.3,1.3,GOLD,.8);
   pen([p(0,18),p(0,15.5)],'#2a1a10',1.6);};
  // ---- chão ----
  soil(2.3,{c:'#9a7440',k:.5});
  trace([Q(1.95,-1.95,0),Q(2.7,-1.55,0),Q(2.7,1.95,0),Q(1.95,1.95,0)]);g().fillStyle='rgba(45,28,8,.22)';g().fill();
  pad(1.99,'#c9a86b',.42,2);pad(1.9,'#d9bd83',.38);
  for(let i=2;i<9;i++){const t=-1.96+i*.392;pen([Q(t,1.0,0),Q(t,1.96,0)],'rgba(110,78,35,.25)',.8);}
  for(const y of[1.3,1.64])pen([Q(-1.96,y,0),Q(1.96,y,0)],'rgba(110,78,35,.25)',.8);
  // espelhos d'água rentes ao chão
  for(const [a,c] of [[-1.7,-.7],[.7,1.7]]){const r=(x,y)=>Q(x,y,0);shape([r(a,1.2),r(c,1.2),r(c,1.78),r(a,1.78)],S2,null,1.6);
   shape([r(a+.08,1.28),r(c-.08,1.28),r(c-.08,1.7),r(a+.08,1.7)],'#3f93ad',null,1.2);pen([r(a+.16,1.36),r(c-.4,1.36)],'rgba(220,245,250,.75)',1.4);
   for(const [u,v] of [[.3,1.55],[.62,1.45],[.75,1.6]]){const p=r(lp(a,c,u),v);ov(p[0],p[1],4,2.2,'#4f8a46',.9);ov(p[0]+1,p[1]-1.6,1.7,1.5,'#f4dbe4',.7);}}
  // ---- três andares ----
  box(-1.75,1.75,-1.75,.9,0,30,S,{stone:true,top:false});
  gallery(-1.66,-.44,.9,2,20,4);gallery(.44,1.66,.9,2,20,4);
  flank(1.75,-1.6,.78,1,30,6);
  torus(-1.75,1.75,-1.75,.9,0,23);
  crownT(-1.75,1.75,-1.75,.9,30);
  box(-1.38,1.38,-1.75,-.1,33,60,S,{stone:true,top:false});
  gallery(-1.3,-.42,-.1,34,50,3);gallery(.42,1.3,-.1,34,50,3);
  flank(1.38,-1.65,-.2,33,60,4);
  torus(-1.38,1.38,-1.75,-.1,33,53);
  crownT(-1.38,1.38,-1.75,-.1,60);
  // santuário
  box(-.95,.95,-1.75,-1.05,63,96,S,{stone:true,top:false});
  flank(.95,-1.7,-1.1,64,96,2);
  { const F=(x,h)=>Q(x,-1.05,h);
    shape([F(-.2,63),F(.2,63),F(.2,80),F(-.2,80)],GOLD,null,1.6);shape([F(-.14,63),F(.14,63),F(.14,76),F(-.14,76)],'#241207',null,1.2);
    const c=F(0,85);for(const sg of[-1,1])shape([c,F(sg*.36,88),F(sg*.31,83),F(sg*.17,81)],TEAL,null,1);ov(c[0],c[1],4,4,'#d9542f',1.3); }
  torus(-.95,.95,-1.75,-1.05,63,89);
  for(const x of[-.72,-.42,.42,.72])osiris(x,-.95,63);
  crownT(-.95,.95,-1.75,-1.05,96);
  { const t=Q(0,-1.4,130),a=Q(-.34,-1.06,99),c=Q(.34,-1.06,99),d=Q(.34,-1.74,99);
    shape([a,c,t],tone('#f6c945',lit('L')),null,1.8);shape([c,d,t],tone('#f6c945',lit('R')),null,1.8);pen([c,t],'#fff0a8',1.6); }
  for(const x of[-.86,.86])pennant(Q(x,-1.2,99),24,19,'#2f6fd6','#1d479a',true,x>0?1.6:0);
  // rampas por último, de trás para a frente
  ramp(.34,.62,-.1,33,63);
  ramp(.38,1.86,.9,0,33);
 });
 const cx=C,cy=C;G.units.length=0;G.age=[5,5];
 const cat=en.addBuilding('temple',cx-1,cy-1,0,true);cat.progress=1;cat.done=true;cat.hp=cat.maxHp;
 const bs=[...G.buildings];
 const us=[['soldier',cx-.9,cy+2.95],['villager',cx+1.1,cy+2.95]].map(a=>({...en.addUnit(a[0],a[1],a[2],0),stance:'none'}));G.units.length=0;
 const shot=(which,z,w,h,oy)=>{cam.zoom=z;cam.x=(cx-cy)*32;cam.y=(cx+cy)*16-oy;G.time=1.3;G.guards=[];G.fauna=[];G.villages=[];G.relics=null;
  G.buildings.length=0;if(which===1)G.buildings.push(...bs);G.objectAt.fill(null);G.units.length=0;re.render();re.render();
  if(which===0){temple({x:cx-1.5,y:cy-1.5,size:4});us.forEach(sp.drawUnit);}
  const d=dr.canvas.width/view.w;return[dr.canvas,(view.w/2-w/2)*d,(view.h/2-h/2)*d,w*d,h*d];};
 const c=document.createElement('canvas');c.width=1400;c.height=1260;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,c.width,c.height);g.font='bold 24px sans-serif';g.fillStyle='#fff';
 g.fillText('Templo em terraços (4x4): de perto, com um aldeão e um lanceiro para escala',14,32);g.drawImage(...shot(0,2.8,1396,760,55),2,48,1396,760);
 g.fillStyle='#fff';g.fillText('Em tamanho de jogo',14,844);g.fillText('Catedral atual do jogo',714,844);
 g.drawImage(...shot(0,1,696,390,45),2,862,696,390);g.drawImage(...shot(1,1,696,390,45),702,862,696,390);
 return c.toDataURL('image/png');});
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
