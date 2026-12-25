// Casa de embalsamar e Colosso no padrão do jogo. Não entra no jogo. Uso: node templo.cjs <repo> <saida.png>
const R=require('path').resolve(process.argv[2])+'/';const OUT=process.argv[3];const {chromium}=require(R+'node_modules/@playwright/test');const fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const p=await b.newPage({viewport:{width:1400,height:900}});p.on('pageerror',e=>console.log('ERR',e.stack));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='jogo.local')return r.fulfill({status:200,body:''});const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);fs.existsSync(f)?r.fulfill({contentType:T[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
await p.addInitScript(()=>localStorage.setItem('cp_type','desert'));
await p.goto('http://jogo.local/');await p.waitForFunction(()=>window.game&&!document.getElementById('boot'));
const url=await p.evaluate(async(ANTES)=>{
 const I=m=>import('/js/'+m);const [st,re,en,dr,cm,sp]=await Promise.all(['state.js','render/renderer.js','entities.js','render/draw.js','camera.js','render/sprites.js'].map(I));
 window.game.startGame('normal');const {cam,view,app}=st;app.running=false;app.paused=true;const G=st.G;G.spectate=true;if(G.fog)G.fog.on=false;for(const k of Object.keys(G)){if(/^(vis|seen|explored|visible)/i.test(k)&&G[k]?.fill)G[k].fill(1);}for(const k of ["villages","aldeias","animals","fauna","relics","chests"])if(Array.isArray(G[k]))G[k].length=0;
 const N=Math.round(Math.sqrt(G.tile.length)),C=N/2|0;
 G.units.length=0;G.buildings.length=0;G.resources.length=0;G.effects.length=0;G.objectAt.fill(null);G.tile.fill(2);
 if(G.lift)G.lift.fill(0);G.desertGround=new Set([...G.tile.keys()]);(await I('render/ground.js')).buildGround();
 const W=cm.worldToScreen;
 const K=await I('render/build-kit.js');
 const {OUT:INK,EDGE_PX,scene,P:Q,shape,pen,beam,oval:ov,flat,tone,stones,under,lit,soil,pad,pennant,campfire,trace,lathe,lid,lerp:lp,cloth,gateAt,windowAt}=K;
 const S='#e3c58c',S2='#f0dbab',MUD='#c99a62',TEAL='#2f7f9a',RED='#b5492f',GOLD='#e9b93a',LINEN='#f4ecd8',BLACK='#2b2228';
 const g=()=>dr.ctx;
 const grad=(pts,k,c)=>{const ys=pts.map(p=>p[1]);return flat(c,k,Math.min(...ys),Math.max(...ys));};
 const box=(x0,x1,y0,y1,h0,h1,c=S,o={})=>{const L=[Q(x0,y1,h0),Q(x1,y1,h0),Q(x1,y1,h1),Q(x0,y1,h1)],R=[Q(x1,y1,h0),Q(x1,y0,h0),Q(x1,y0,h1),Q(x1,y1,h1)],w=o.w??1.6;
  shape(L,grad(L,lit('L')*1.04,c),o.stone?()=>{const M=(s,h)=>Q(x0+s/EDGE_PX,y1,h),n=(x1-x0)*EDGE_PX;stones(M,0,n,h0,h1);under(M,0,n,h1,5,.25);}:null,w);
  shape(R,grad(R,lit('R'),c),o.stone?()=>{const M=(s,h)=>Q(x1,y1-s/EDGE_PX,h),n=(y1-y0)*EDGE_PX;stones(M,0,n,h0,h1);under(M,0,n,h1,5,.25);}:null,w);
  if(o.top!==false)shape([Q(x0,y1,h1),Q(x1,y1,h1),Q(x1,y0,h1),Q(x0,y0,h1)],tone(o.tc||c,1.14),null,w);};
 // forma de frente (x, altura) com espessura para trás: mesma perspectiva em qualquer contorno
 const prism=(pts,y0,y1,c,o={})=>{let a=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];a+=p[0]*q[1]-q[0]*p[1];});const cc=a>0?pts:[...pts].reverse();
  cc.forEach((p,i)=>{const q=cc[(i+1)%cc.length],nx=q[1]-p[1],nh=-(q[0]-p[0])*32;if(nx>0||nh>0){const f=[Q(p[0],y1,p[1]),Q(q[0],y1,q[1]),Q(q[0],y0,q[1]),Q(p[0],y0,p[1])];shape(f,tone(c,Math.abs(nh)>Math.abs(nx)&&nh>0?1.14:.74),null,1.3);}});
  const fr=cc.map(p=>Q(p[0],y1,p[1]));shape(fr,grad(fr,lit('L')*1.04,c),o.paint?()=>o.paint((x,h)=>Q(x,y1,h)):null,1.7);};
 const ground=(m)=>{soil(m*1.2,{c:'#9a7440',k:.5});trace([Q(m,-m,0),Q(m+.8,-m+.4,0),Q(m+.8,m,0),Q(m,m,0)]);g().fillStyle='rgba(45,28,8,.22)';g().fill();pad(m-.02,'#c9a86b',.4,2);pad(m-.11,'#dcc08a',.36);};
 const jar=(x,y,h0,headC,kind)=>{lathe(x,y,[[h0,.055],[h0+4,.085],[h0+10,.07],[h0+12,.055]],LINEN,M=>pen([-5,-2,0,2,5].map(t=>M(t,h0+6)),TEAL,2),1.3);
  const p=Q(x,y,h0+15.5);ov(p[0],p[1],3.4,3.6,headC,1.3);if(kind===0)for(const s of[-1,1])shape([[p[0]+s*1,p[1]-3],[p[0]+s*3.6,p[1]-7.5],[p[0]+s*3.4,p[1]-1.5]],headC,null,1);
  if(kind===1)shape([[p[0]-1,p[1]],[p[0]-5.5,p[1]+2.5],[p[0]-1,p[1]+3]],'#e9b93a',null,1);};
 // ---------- Casa de embalsamar (3x3) ----------
  // bloco de cantos redondos com volume
  const ring=(x0,x1,y0,y1,r,h)=>{const pts=[];for(const [cx_,cy_,a0] of[[x1-r,y1-r,0],[x0+r,y1-r,1],[x0+r,y0+r,2],[x1-r,y0+r,3]])for(let i=0;i<=8;i++){const t=(a0+i/8)*Math.PI/2;pts.push([cx_+Math.cos(t)*r,cy_+Math.sin(t)*r]);}return pts;};
  const poly_=(pts)=>{const G_=g();G_.beginPath();pts.forEach((p,i)=>i?G_.lineTo(...p):G_.moveTo(...p));G_.closePath();};
  const rslab=(x0,x1,y0,y1,h0,h1,r,c,band)=>{const G_=g(),lo=ring(x0,x1,y0,y1,r,0),n=lo.length,low=lo.map(p=>Q(p[0],p[1],h0)),up=lo.map(p=>Q(p[0],p[1],h1));
    const xs=up.map(p=>p[0]),mn=Math.min(...xs),mx=Math.max(...xs);
    G_.lineJoin='round';G_.strokeStyle=INK;G_.lineWidth=2.1;for(const p of[low,up]){poly_(p);G_.stroke();}
    for(const i of[0,n-1]){}
    const side=G_.createLinearGradient(mn,0,mx,0);side.addColorStop(0,tone(c,1.02));side.addColorStop(.5,tone(c,.94));side.addColorStop(1,tone(c,.66));
    const ext=xs.indexOf(mn),ex2=xs.indexOf(mx);pen([low[ext],up[ext]],INK,1.8);pen([low[ex2],up[ex2]],INK,1.8);
    G_.fillStyle=side;poly_(low);G_.fill();for(let i=0;i<n;i++){const j=(i+1)%n;poly_([low[i],low[j],up[j],up[i]]);G_.fill();G_.strokeStyle=side;G_.lineWidth=.8;G_.stroke();}
    if(band){for(let i=0;i<n;i++){const j=(i+1)%n,p=lo[i],q=lo[j];if((q[1]-p[1])+(p[0]-q[0])>0)pen([Q(p[0],p[1],band[0]),Q(q[0],q[1],band[0])],band[1],3);}}
    const top=G_.createLinearGradient(mn,0,mx,0);top.addColorStop(0,tone(c,1.2));top.addColorStop(1,tone(c,1.04));poly_(up);G_.fillStyle=top;G_.fill();G_.strokeStyle=INK;G_.lineWidth=1.4;G_.stroke();};
 // cada parte: [p0,r0,p1,r1]; p=[x,y,h] no mundo
 const blob=(parts,grow,dx,dy,k,color)=>{const G_=g();G_.fillStyle=color;G_.beginPath();for(const [a,ra,b_,rb] of parts){const A=Q(...a),B=Q(...b_),n=Math.max(2,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/.6));
   for(let i=0;i<=n;i++){const t=i/n,r=lp(ra,rb,t)*k+grow,x=lp(A[0],B[0],t)+dx*lp(ra,rb,t),y=lp(A[1],B[1],t)+dy*lp(ra,rb,t);G_.moveTo(x+r,y);G_.arc(x,y,Math.max(.3,r),0,7);}}G_.fill();};
 // cut = quanto da ponta presa ao corpo fica sem contorno, para a junção sumir
 const solid=(parts,cols,cut=0,line=INK,w=1.3)=>{const edge=parts.map((p,i)=>{if(i||!cut)return p;const [a,ra,b_,rb]=p;return[a.map((v,j)=>lp(v,b_[j],cut)),lp(ra,rb,cut),b_,rb];});
   blob(edge,w,0,0,1,line);blob(parts,0,0,0,1,cols[0]);blob(parts,0,-.14,-.14,.8,cols[1]);blob(parts,0,-.3,-.32,.42,cols[2]);};
 const house=b=>scene(b,()=>{
  ground(1.5);
  // salão de cantos redondos
  rslab(-1.27,1.27,-1.32,-.35,0,54,.2,MUD);
  { const M=(t,h)=>Q(-1.07+t/EDGE_PX,-.35,h);stones(M,0,2.14*EDGE_PX,2,52);under(M,0,2.14*EDGE_PX,54,6,.25);
    const R=(t,h)=>Q(1.27,-.55-t/EDGE_PX,h);stones(R,0,.57*EDGE_PX,2,52); }
  { const F=(x,h)=>Q(x,-.35,h),G_=g();
    const arch=(w,h0,hs,ht,fill)=>{G_.beginPath();G_.moveTo(...F(-w,h0));G_.lineTo(...F(-w,hs));G_.quadraticCurveTo(...F(-w,ht),...F(0,ht));G_.quadraticCurveTo(...F(w,ht),...F(w,hs));G_.lineTo(...F(w,h0));G_.closePath();G_.fillStyle=fill;G_.fill();G_.strokeStyle=INK;G_.lineWidth=1.5;G_.stroke();};
    arch(.3,0,24,33,S2);arch(.2,0,20,27,'#2a170a');
    for(const x of[-.82]){const c=F(x,29);ov(c[0],c[1],7,9,S2,1.5);ov(c[0],c[1],4,6,'#2a170a',1.1);pen([F(x,23),F(x,35)],'#8a6236',1.3);}
    // olho de Hórus inteiro, com folga até a cornija
    const c=F(0,42);pen([[c[0]-9,c[1]-4],[c[0],c[1]-7],[c[0]+10,c[1]+1]],TEAL,2);ov(c[0],c[1],6,3.2,LINEN,1.1);ov(c[0],c[1],2,2.2,BLACK);pen([[c[0]-1,c[1]+3],[c[0]-3,c[1]+7]],TEAL,1.5); }
  rslab(-1.34,1.34,-1.39,-.28,54,61,.24,S2);
  { const n=16;for(let i=2;i<n-1;i++){const x=lp(-1.34,1.34,i/n);pen([Q(x,-.28,56),Q(x,-.28,59)],[TEAL,GOLD,RED,GOLD][i%4],2.4);} }
  rslab(-.98,-.3,-1.15,-.62,61,67,.2,MUD);rslab(.42,.98,-1.1,-.66,61,66,.18,MUD);
  for(const x of[-1.14,1.14])pennant(Q(x,-.5,61),22,18,'#2f6fd6','#1d479a',true,x>0?1.6:0);
  // tenda de purificação à esquerda, na frente
  const post=(x,y)=>beam([Q(x,y,0),Q(x,y,34)],3,'#8a6236');
  post(-1.28,.05);post(-.22,.05);
  // mesa de embalsamar com o corpo enfaixado
  for(const x of[-1.05,-.45])for(const y of[.35,.65])beam([Q(x,y,0),Q(x,y,9)],2.4,'#7a4f26');
  rslab(-1.16,-.34,.3,.7,9,13,.14,'#a87a45');
  rslab(-1.04,-.56,.4,.6,13,19,.1,LINEN);
  for(let i=1;i<5;i++){const x=lp(-1.04,-.56,i/5);pen([Q(x,.6,13.5),Q(x+.05,.55,19),Q(x-.01,.42,19)],'rgba(130,105,70,.6)',1);}
  { const p=Q(-.47,.5,17.5);ov(p[0],p[1],4.8,4.6,LINEN,1.5);pen([[p[0]-4,p[1]-1],[p[0]+4,p[1]+1]],'rgba(130,105,70,.7)',1.2); }
  post(-1.28,.95);post(-.22,.95);
  { const T=(x,y,h)=>Q(x,y,h),roof=[T(-1.36,1.02,33),T(-.14,1.02,33),T(-.14,-.02,37),T(-1.36,-.02,37)];
    shape(roof,LINEN,()=>{for(let i=0;i<6;i+=2){const a=-1.36+i*.2033,c=a+.2033;trace([T(a,1.02,33),T(c,1.02,33),T(c,-.02,37),T(a,-.02,37)]);g().fillStyle='rgba(181,73,47,.75)';g().fill();}},1.8);
    for(let i=0;i<8;i++){const a=-1.36+i*.1525,c=a+.1525;shape([T(a,1.02,33),T(c,1.02,33),T((a+c)/2,1.02,28)],i%2?RED:LINEN,null,1.1);} }
  // Anúbis deitado sobre o cofre, modelado em volume
  box(.58,1.56,-.12,.38,0,17,S,{stone:true,tc:S2});pen([Q(.58,.38,13),Q(1.56,.38,13),Q(1.56,-.12,13)],GOLD,2.6);
  { const K3=['#171219','#27202c','#3d3343'],y=.12;
    const leg=(yy)=>[[[1.12,yy,24],5.2,[1.18,yy,20.5],3.8],[[1.18,yy,20.5],3.8,[1.46,yy,19.8],3]];
    solid(leg(y-.13),K3,.4);
    solid([[[.8,y,27],10,[.98,y,26],8],[[.98,y,26],8,[1.13,y,28],9.2],[[1.13,y,30],7.8,[1.21,y,45],5],[[1.21,y,48],6.6,[1.25,y,48],6.6],[[1.26,y,47.5],4.8,[1.48,y,44.5],2.4]],K3);
    for(const [dy,c] of[[-.11,K3[0]],[.09,K3[2]]]){shape([Q(1.17,y+dy-.05,52),Q(1.15,y+dy,66),Q(1.29,y+dy,52)],c,null,1.3);}
    solid([[[.84,y+.13,25],8,[.96,y+.17,22],5.4]],K3,0,'#07050a',.9);
    solid([[[.96,y+.17,21],3.6,[1.14,y+.18,19.8],2.8]],K3,.2,'#07050a',.9);
    solid(leg(y+.13),K3,.4,'#07050a',.9);
    solid([[[.74,y+.02,24],3,[.64,y+.14,19.5],2.6],[[.64,y+.14,19.5],2.6,[.78,y+.24,19],1.8]],K3,.35,'#07050a',.9);
    pen([Q(1.13,y+.14,38),Q(1.2,y+.14,33),Q(1.29,y+.06,37)],GOLD,2.6);pen([Q(1.2,y+.14,33),Q(1.19,y+.15,27)],GOLD,1.8);
    const e=Q(1.3,y+.1,50);ov(e[0],e[1],1.8,1.3,GOLD);const n=Q(1.51,y,45.5);ov(n[0],n[1],1.6,1.5,'#000',.6); }
  // vasos canópicos no chão, na frente
  [['#f0dbab',0,-1.0],['#4f8a5c',1,-.68],[BLACK,0,-.36],['#a85a34',2,-.04]].forEach(([c,k,x],i)=>jar(x+.3,1.22,0,c,k));
 });
 // ---------- Colosso sentado (2x2) ----------
 const colossus=b=>scene(b,()=>{
  ground(1.0);
  // base quadrada, como na primeira versão
  box(-.84,.84,-.88,.88,0,11,S,{stone:true,tc:S2});
  // encosto de topo redondo
  { const G_=g(),arch=[[-.62,11],[.62,11]];for(let i=0;i<=24;i++){const t=i/24*Math.PI;arch.push([Math.cos(t)*.62,84+Math.sin(t)*36]);}
    const bk=arch.map(p=>Q(p[0],-.8,p[1])),fr=arch.map(p=>Q(p[0],-.6,p[1])),P2=pts=>{G_.beginPath();pts.forEach((p,i)=>i?G_.lineTo(...p):G_.moveTo(...p));G_.closePath();};
    G_.lineJoin='round';for(const p of[bk,fr]){P2(p);G_.strokeStyle=INK;G_.lineWidth=2.6;G_.stroke();}
    G_.fillStyle=tone('#c9a56e',.74);P2(bk);G_.fill();for(let i=0;i<arch.length;i++){const j=(i+1)%arch.length;P2([bk[i],bk[j],fr[j],fr[i]]);G_.fill();}
    P2(fr);G_.fillStyle='#d6b47d';G_.fill();G_.strokeStyle=INK;G_.lineWidth=1.3;G_.stroke();
    for(const [r,col] of[[.53,TEAL],[.46,GOLD]]){const l=[Q(-r,-.6,20)];for(let i=24;i>=0;i--){const t=i/24*Math.PI;l.push(Q(Math.cos(t)*r,-.6,84+Math.sin(t)*36*r/.62));}l.push(Q(r,-.6,20));pen(l,col,2.6);} }
  // assento quadrado
  box(-.6,.6,-.62,.1,11,44,'#d4b27c',{stone:true,tc:S2});
  cloth((s,h)=>Q(.61,-.14-s/EDGE_PX,h),0,36,11,19,'#2f6fd6','#1d479a',true);
  const ST=['#b8955e','#dcbd85','#f2dcaa'],SF=['#a98752','#cfae77','#e8d09b'],LN=['#c9bc9c','#ece3cc','#fffaea'],SOFT='rgba(70,44,16,.9)';
  const arm=s=>{const c=s<0?ST:SF;return[[[s*.38,-.38,91],9.5,[s*.52,-.34,66],6.6],[[s*.52,-.34,66],6.6,[s*.34,.06,66],5]];};
  const hand=s=>[[[s*.34,.06,66],4.8,[s*.25,.24,64.5],4.6],[[s*.25,.24,64.5],4.6,[s*.22,.34,63],3]];
  const fingers=s=>{for(const k of[-.035,.025])pen([Q(s*.24+k,.24,69),Q(s*.22+k,.35,65)],'rgba(80,52,20,.6)',.9);};
  const leg=s=>[[[s*.2,-.3,54],11,[s*.24,.3,55],8.6],[[s*.24,.3,55],8.4,[s*.24,.33,40],7.4],[[s*.24,.33,40],7.4,[s*.24,.38,17],4.8],[[s*.24,.38,17],5,[s*.24,.62,15],4.4]];
  // quadril e tronco: cintura fina e peito largo
  solid([[[-.17,-.34,54],12,[.17,-.34,54],12],[[0,-.36,56],13,[0,-.38,68],11],[[0,-.38,68],11,[0,-.37,84],15],[[-.24,-.37,88],11,[.24,-.37,88],11],[[0,-.36,90],9,[0,-.34,104],6.4]],ST);
  { pen([Q(-.33,-.2,84),Q(-.16,-.14,80),Q(0,-.14,83),Q(.16,-.14,80),Q(.33,-.2,84)],'rgba(90,60,25,.45)',1.4);pen([Q(0,-.14,79),Q(0,-.12,66)],'rgba(90,60,25,.3)',1.1); }
  const limb=(s,isArm)=>{if(isArm){solid(arm(s),s<0?ST:SF,.22,SOFT,1.1);solid(hand(s),s<0?ST:SF,.3,SOFT,1.1);fingers(s);
      pen([Q(s*.33-.08,.09,69),Q(s*.33,.1,70.5),Q(s*.33+.08,.09,68)],GOLD,2.6);}
    else{solid(leg(s),s<0?ST:SF,.12,SOFT,1.3);
      pen([Q(s*.24-.1,.42,24),Q(s*.24+.1,.42,23)],GOLD,2.2);pen([Q(s*.24,.63,19),Q(s*.24,.68,12)],'rgba(80,52,20,.6)',1);}};
  limb(-1,false);limb(1,false);
  { const kilt=[[[-.2,-.3,55],11.4,[-.236,.17,55.6],9.4],[[.2,-.3,55],11.4,[.236,.17,55.6],9.4],[[-.14,-.26,56],10,[.14,-.26,56],10],[[-.12,0,56],8,[.12,0,56],8]];
    blob(kilt,1.3,0,0,1,SOFT);blob(kilt,0,0,0,1,'#cbbd9c');blob(kilt,0,-.12,-.12,.84,'#e9dfc6');
    for(const s of[-1,1]){pen([Q(s*.236-.16,.17,58),Q(s*.236,.19,65),Q(s*.236+.16,.17,56)],GOLD,2.6);for(const k of[-.06,.06])pen([Q(s*.21+k,-.2,66),Q(s*.232+k,.1,64.5)],'rgba(130,105,70,.4)',1);}
    pen([Q(-.36,-.3,62),Q(-.16,-.2,68),Q(0,-.18,66),Q(.16,-.2,68),Q(.36,-.3,60)],GOLD,3); }
  // pala do saiote entre os joelhos
  shape([Q(-.08,.14,64),Q(.08,.14,64),Q(.12,.42,30),Q(-.12,.42,30)],GOLD,null,1.3);for(const h of[37,45,53])pen([Q(-.1,.38,h),Q(.1,.38,h)],TEAL,2.2);
  limb(-1,true);limb(1,true);
  // toucado atrás da cabeça
  const path=(F,cmds)=>{const G_=g();G_.beginPath();for(const [k,...p] of cmds){if(k==='M')G_.moveTo(...F(p[0],p[1]));else if(k==='L')G_.lineTo(...F(p[0],p[1]));else G_.quadraticCurveTo(...F(p[0],p[1]),...F(p[2],p[3]));}G_.closePath();};
  const fig=(F,cmds,fill,paint,w=1.6)=>{const G_=g();path(F,cmds);G_.lineJoin='round';G_.strokeStyle=INK;G_.lineWidth=w;G_.stroke();G_.fillStyle=fill;G_.fill();if(paint){G_.save();path(F,cmds);G_.clip();paint();G_.restore();}};
  const H=(x,h)=>Q(x,-.22,h);
  const nemes=[['M',-.4,87],['L',-.21,88],['C',-.17,98,-.19,106],['L',.19,106],['C',.17,98,.21,88],['L',.4,87],['C',.4,104,.29,114],['C',.31,134,0,135],['C',-.31,134,-.29,114],['C',-.4,104,-.4,87]];
  fig((x,h)=>Q(x,-.44,h),nemes,'#a9822c');
  fig(H,nemes,GOLD,()=>{for(let h=84;h<142;h+=5.5)pen([H(-.5,h),H(0,h+4),H(.5,h)],TEAL,2.3);});
  // rosto redondo com volume
  const face_=[['M',-.2,118],['C',0,126,.2,118],['C',.22,102,.08,98],['C',0,95,-.08,98],['C',-.22,102,-.2,118]];
  fig(H,face_,'#e2c48d',()=>{const G_=g(),c=H(-.04,112),gr=G_.createRadialGradient(c[0]-2,c[1]-3,2,c[0],c[1],17);gr.addColorStop(0,'#f6e3b4');gr.addColorStop(.6,'#e2c48d');gr.addColorStop(1,'#b4905a');G_.fillStyle=gr;G_.fillRect(c[0]-25,c[1]-25,50,50);});
  for(const s of[-1,1]){const e=H(s*.085,111);ov(e[0],e[1],2.8,1.5,'#fff',.9);ov(e[0],e[1],1.1,1.2,BLACK);pen([H(s*.02,114),H(s*.085,115.5),H(s*.16,113.5)],BLACK,1.3);pen([H(s*.13,111),H(s*.18,110.5)],BLACK,1.1);}
  pen([H(0,111),H(-.02,105),H(.025,104.5)],'rgba(110,70,30,.85)',1.2);pen([H(-.05,101),H(0,100.4),H(.05,101)],'#8a4a2a',1.8);
  fig(H,[['M',-.035,97],['L',.035,97],['C',.06,88,.045,84],['C',0,81,-.045,84],['C',-.06,88,-.035,97]],TEAL,()=>{for(const h of[86,90,94])pen([H(-.07,h),H(.07,h)],GOLD,1.3);},1.3);
  fig(H,[['M',-.03,121],['L',.03,121],['C',.03,128,.06,131],['C',.02,139,-.035,134],['C',-.03,128,-.03,121]],GOLD,null,1.3);
  // colar largo sobre os ombros
  { const c=[Q(-.34,-.2,95),Q(-.2,-.12,87),Q(0,-.1,83),Q(.2,-.12,87),Q(.34,-.2,95)];pen(c,INK,5.6);pen(c,TEAL,3.6);pen(c.map(p=>[p[0],p[1]-2]),GOLD,1.6); }
 });
 const cx=C,cy=C;G.units.length=0;G.age=[5,5];
 const us=[['soldier',cx-1,cy+2.3],['villager',cx+1.1,cy+2.2]].map(a=>({...en.addUnit(a[0],a[1],a[2],0),stance:'none'}));G.units.length=0;
 const shot=(which,z,w,h,oy)=>{cam.zoom=z;cam.x=(cx-cy)*32;cam.y=(cx+cy)*16-oy;G.time=1.3;G.guards=[];G.fauna=[];G.villages=[];G.relics=null;G.units.length=0;G.buildings.length=0;G.objectAt.fill(null);re.render();re.render();
  if(which===0)house({x:cx-1.5,y:cy-1.5,size:3});else colossus({x:cx-1,y:cy-1,size:2});us.forEach(sp.drawUnit);
  const d=dr.canvas.width/view.w;return[dr.canvas,(view.w/2-w/2)*d,(view.h/2-h/2)*d,w*d,h*d];};
 const c=document.createElement('canvas');c.width=1400;c.height=1380;const g2=c.getContext('2d');g2.fillStyle='#1c2430';g2.fillRect(0,0,c.width,c.height);g2.font='bold 24px sans-serif';g2.fillStyle='#fff';
 const old=new Image();old.src=ANTES;await old.decode();
 const row=(which,oy,sy,y,t)=>{g2.drawImage(old,702,sy,696,620,2,y,696,620);g2.drawImage(...shot(which,3,696,620,oy),702,y,696,620);g2.fillStyle='#fff';g2.fillText(t+': antes',14,y-12);g2.fillText('Agora',714,y-12);};
 row(0,45,46,46,'Casa de embalsamar');row(1,70,720,720,'Colosso');
 return c.toDataURL('image/png');},'data:image/png;base64,'+fs.readFileSync('prev.png').toString('base64'));
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
