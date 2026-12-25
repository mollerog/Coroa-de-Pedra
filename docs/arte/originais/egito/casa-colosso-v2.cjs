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
  // Anúbis deitado sobre o cofre
  rslab(.55,1.42,-.1,.36,0,17,.14,S,[13,GOLD]);
  { const G_=g(),y=.13,F=(x,h)=>Q(x,y,h);
    const path=(P_,cmds)=>{G_.beginPath();for(const [k,...p] of cmds){if(k==='M')G_.moveTo(...P_(p[0],p[1]));else if(k==='L')G_.lineTo(...P_(p[0],p[1]));else G_.quadraticCurveTo(...P_(p[0],p[1]),...P_(p[2],p[3]));}G_.closePath();};
    const fig=(yy,cmds,fill)=>{path((x,h)=>Q(x,yy,h),cmds);G_.lineJoin='round';G_.strokeStyle=INK;G_.lineWidth=1.8;G_.stroke();G_.fillStyle=fill;G_.fill();};
    // corpo, pescoço e cabeça num contorno só
    const body=[['M',.66,19],['C',.62,34,.86,32],['C',1.0,31,1.06,34],['C',1.09,39,1.07,42],['L',1.04,57],['C',1.11,52,1.14,46],['C',1.17,53,1.22,58],['C',1.24,50,1.24,45],['C',1.3,43,1.34,39],['L',1.48,36],['C',1.5,33,1.45,33],['C',1.34,33,1.27,34],['C',1.22,30,1.24,25],['C',1.3,21,1.42,22],['C',1.5,21,1.46,18],['L',1.08,17],['C',.98,19,.9,17],['L',.7,17],['C',.66,17,.66,19]];
    fig(y-.09,body,'#1c161a');fig(y,body,BLACK);
    pen([F(.7,20),F(.62,14),F(.66,6)],INK,6);pen([F(.7,20),F(.62,14),F(.66,6)],BLACK,3.6);
    pen([F(.73,21),F(.78,27),F(.9,27)],'rgba(255,240,220,.16)',1.4);
    pen([F(1.07,34),F(1.16,30),F(1.25,32)],GOLD,3);pen([F(1.18,30),F(1.16,25)],GOLD,2);
    pen([F(1.08,44),F(1.1,50)],GOLD,1.3);const e=F(1.26,40);ov(e[0],e[1],1.7,1.3,GOLD); }
  // vasos canópicos no chão, na frente
  [['#f0dbab',0,-1.0],['#4f8a5c',1,-.68],[BLACK,0,-.36],['#a85a34',2,-.04]].forEach(([c,k,x],i)=>jar(x+.3,1.22,0,c,k));
 });
 // ---------- Colosso sentado (2x2) ----------
 const colossus=b=>scene(b,()=>{
  soil(1.2,{c:'#9a7440',k:.5});
  trace([Q(.6,-.7,0),Q(1.7,-.3,0),Q(1.7,.9,0),Q(.6,.9,0)]);g().fillStyle='rgba(45,28,8,.2)';g().fill();
  rslab(-.92,.92,-.95,.95,0,7,.5,'#d9bc84');
  rslab(-.8,.8,-.84,.84,7,13,.42,S2);
  // encosto em arco
  { const arch=[[-.6,13],[.6,13]];for(let i=0;i<=20;i++){const t=i/20*Math.PI;arch.push([Math.cos(t)*.6,76+Math.sin(t)*40]);}
    const back=arch.map(p=>Q(p[0],-.76,p[1])),front=arch.map(p=>Q(p[0],-.58,p[1])),G_=g();
    G_.lineJoin='round';G_.lineCap='round';
    for(const p of[back,front]){poly_(p);G_.strokeStyle=INK;G_.lineWidth=2.1;G_.stroke();}
    for(const p of[back,front]){poly_(p);G_.fillStyle=tone('#c9a56e',.72);G_.fill();}
    for(let i=0;i<arch.length;i++){const j=(i+1)%arch.length;poly_([back[i],back[j],front[j],front[i]]);G_.fillStyle=tone('#c9a56e',.76);G_.fill();}
    poly_(front);const gr=G_.createLinearGradient(front[2][0],front[22][1],front[0][0],front[0][1]);gr.addColorStop(0,tone('#d4b27c',.92));gr.addColorStop(1,tone('#d4b27c',1.08));G_.fillStyle=gr;G_.fill();G_.strokeStyle=INK;G_.lineWidth=1.4;G_.stroke();
    for(const [r,col] of[[.5,TEAL],[.43,GOLD]]){const l=[];for(let i=0;i<=20;i++){const t=i/20*Math.PI;l.push(Q(Math.cos(t)*r,-.58,76+Math.sin(t)*40*r/.6));}pen(l,col,3);} }
  // assento
  rslab(-.56,.56,-.6,.1,13,44,.24,'#d4b27c',[37,TEAL]);
  for(const [h,off] of[[21,0],[29,.14]]){pen([Q(.56,-.38,h),Q(.56,-.1,h)],'rgba(90,60,25,.3)',1.1);for(const y of[-.34+off,-.14+off])pen([Q(.56,y,h),Q(.56,y,h+8)],'rgba(90,60,25,.3)',1.1);}
  cloth((s,h)=>Q(.57,-.16-s/EDGE_PX,h),0,34,10,18,'#2f6fd6','#1d479a',true);
  // caminho fechado com curvas: M ponto, L reta, C curva (controle, fim)
  const path=(F,cmds)=>{const G_=g();G_.beginPath();for(const [k,...p] of cmds){if(k==='M')G_.moveTo(...F(p[0],p[1]));else if(k==='L')G_.lineTo(...F(p[0],p[1]));else G_.quadraticCurveTo(...F(p[0],p[1]),...F(p[2],p[3]));}G_.closePath();};
  const fig=(F,cmds,fill,paint,w=1.9)=>{const G_=g();path(F,cmds);G_.lineJoin='round';G_.strokeStyle=INK;G_.lineWidth=w;G_.stroke();G_.fillStyle=fill;G_.fill();if(paint){G_.save();path(F,cmds);G_.clip();paint();G_.restore();}};
  const stoneG=(F,x0,x1,k=1)=>{const a=F(x0,60),c=F(x1,60),gr=g().createLinearGradient(a[0],0,c[0],0);gr.addColorStop(0,tone('#e6ca92',1.1*k));gr.addColorStop(.5,tone('#e6ca92',1*k));gr.addColorStop(1,tone('#e6ca92',.74*k));return gr;};
  // tronco, ombros e braços: um contorno só
  const T=(x,h)=>Q(x,-.34,h);
  const torso=[['M',-.3,54],['L',-.45,57],['C',-.58,62,-.53,78],['C',-.52,99,-.3,99],['C',-.14,99,-.11,104],['L',.11,104],['C',.14,99,.3,99],['C',.52,99,.53,78],['C',.58,62,.45,57],['L',.3,54],['C',0,50,-.3,54]];
  fig((x,h)=>Q(x+.0,-.42,h),torso,tone('#e6ca92',.72),null,1.5);
  fig(T,torso,stoneG(T,-.55,.55),()=>{for(const s of[-1,1])pen([T(s*.3,57),T(s*.31,70),T(s*.38,84),T(s*.34,90)],'rgba(80,52,20,.75)',1.5);pen([T(0,62),T(0,80)],'rgba(90,60,25,.35)',1.2);for(const s of[-1,1])pen([T(s*.04,82),T(s*.17,79),T(s*.27,85)],'rgba(90,60,25,.4)',1.3);});
  fig(T,[['M',-.34,97],['C',0,104,.34,97],['C',.24,82,0,79],['C',-.24,82,-.34,97]],TEAL,()=>{pen([T(-.28,93),T(0,83),T(.28,93)],GOLD,3);pen([T(-.32,97),T(0,90),T(.32,97)],RED,2.4);},1.5);
  // nemes e rosto
  const H=(x,h)=>Q(x,-.34,h);
  const nemes=[['M',-.43,86],['L',-.24,87],['C',-.2,96,-.19,104],['L',.19,104],['C',.2,96,.24,87],['L',.43,86],['C',.42,104,.3,115],['C',.3,134,0,135],['C',-.3,134,-.3,115],['C',-.42,104,-.43,86]];
  fig((x,h)=>Q(x,-.48,h),nemes,'#a9822c');
  fig(H,nemes,GOLD,()=>{for(let h=84;h<140;h+=5.5)pen([H(-.5,h),H(0,h+4),H(.5,h)],TEAL,2.4);});
  const face_=[['M',-.19,117],['C',0,124,.19,117],['C',.2,101,.07,97],['C',0,94,-.07,97],['C',-.2,101,-.19,117]];
  fig(H,face_,'#edd6a4',()=>{const gr=H(.06,110);g().fillStyle='rgba(140,95,45,.22)';g().beginPath();g().ellipse(gr[0]+7,gr[1],5,14,0,0,7);g().fill();});
  for(const s of[-1,1]){const e=H(s*.085,109.5);ov(e[0],e[1],3.1,1.6,'#fff',1);ov(e[0],e[1],1.2,1.3,BLACK);pen([H(s*.02,113.5),H(s*.085,115),H(s*.165,113)],BLACK,1.6);pen([H(s*.14,109.5),H(s*.185,109)],BLACK,1.3);}
  pen([H(0,110),H(-.022,103.5),H(.022,103)],'rgba(110,70,30,.85)',1.3);pen([H(-.055,100),H(0,99.2),H(.055,100)],'#8a4a2a',1.8);
  fig(H,[['M',-.04,96],['L',.04,96],['L',.06,82],['C',0,79,-.06,82]],TEAL,()=>{for(const h of[85,89,93])pen([H(-.07,h),H(.07,h)],GOLD,1.4);},1.4);
  fig(H,[['M',-.035,121],['L',.035,121],['C',.03,128,.06,132],['C',.02,140,-.04,135],['C',-.03,128,-.035,121]],GOLD,null,1.4);
  // colo arredondado, do tronco aos joelhos
  { const G_=g(),lap=(dy)=>{G_.beginPath();G_.moveTo(...Q(-.34,-.34,60-dy));G_.quadraticCurveTo(...Q(-.46,0,60-dy),...Q(-.41,.3,57-dy));G_.quadraticCurveTo(...Q(-.3,.44,56-dy),...Q(0,.36,55-dy));G_.quadraticCurveTo(...Q(.3,.44,56-dy),...Q(.41,.3,57-dy));G_.quadraticCurveTo(...Q(.46,0,60-dy),...Q(.34,-.34,60-dy));G_.closePath();};
    G_.lineJoin='round';for(const d of[13,0]){lap(d);G_.strokeStyle=INK;G_.lineWidth=2.1;G_.stroke();}
    for(let d=13;d>0;d-=1){lap(d);G_.fillStyle=tone('#e6ca92',.74);G_.fill();}
    lap(0);G_.fillStyle=tone('#e6ca92',1.1);G_.fill();G_.strokeStyle=INK;G_.lineWidth=1.2;G_.stroke();pen([Q(0,-.2,59.5),Q(0,.3,55.5)],'rgba(90,60,25,.4)',1.3); }
  // antebraços deitados sobre as coxas, continuando o braço (sem contorno no cotovelo)
  for(const s of[-1,1]){const col=tone('#e6ca92',s<0?1.04:.93),G_=g(),P_=(x,y,h)=>Q(s*x,y,h);
    const o0=P_(.53,-.34,66),oc=P_(.54,-.06,58),o1=P_(.34,.2,58),t=P_(.21,.3,56.5),i1=P_(.18,.14,61),ic=P_(.3,-.08,63),i0=P_(.34,-.34,68);
    const side=()=>{G_.beginPath();G_.moveTo(...o0);G_.quadraticCurveTo(...oc,...o1);G_.quadraticCurveTo(...t,...i1);G_.quadraticCurveTo(...ic,...i0);};
    side();G_.closePath();G_.fillStyle=col;G_.fill();side();G_.strokeStyle=INK;G_.lineWidth=1.5;G_.lineJoin=G_.lineCap='round';G_.stroke();
    for(const k of[.035,.075])pen([P_(.24+k,.17,59.6),P_(.21+k*.9,.25,57.6)],'rgba(80,52,20,.6)',1); }
  // pernas, saiote e pés: um contorno só
  const L=(x,h)=>Q(x,.34,h);
  const legs=[['M',-.4,56],['L',.4,56],['C',.43,42,.33,30],['C',.3,18,.38,14],['L',.4,9],['L',.08,9],['L',.08,16],['C',.13,30,.06,46],['L',-.06,46],['C',-.13,30,-.08,16],['L',-.08,9],['L',-.4,9],['L',-.38,14],['C',-.3,18,-.33,30],['C',-.43,42,-.4,56]];
  fig((x,h)=>Q(x,.22,h),legs,tone('#e6ca92',.7));
  fig(L,legs,stoneG(L,-.42,.42),()=>{for(const s of[-1,1]){pen([L(s*.22,44),L(s*.2,22)],'rgba(255,248,226,.55)',2);pen([L(s*.14,13),L(s*.34,13)],'rgba(90,60,25,.5)',1.2);}});
  fig(L,[['M',-.41,57],['L',.41,57],['L',.38,46],['C',.2,43,.08,47],['L',.11,27],['L',-.11,27],['L',-.08,47],['C',-.2,43,-.38,46]],LINEN,()=>{pen([L(-.42,54),L(.42,54)],GOLD,3.4);for(const x of[-.3,-.2,.2,.3])pen([L(x,52),L(x*1.05,44)],'rgba(130,105,70,.55)',1);for(const h of[32,38,44])pen([L(-.12,h),L(.12,h)],TEAL,2.6);},1.6);
 });
 const cx=C,cy=C;G.units.length=0;G.age=[5,5];
 const us=[['soldier',cx-1,cy+2.3],['villager',cx+1.1,cy+2.2]].map(a=>({...en.addUnit(a[0],a[1],a[2],0),stance:'none'}));G.units.length=0;
 const shot=(which,z,w,h,oy)=>{cam.zoom=z;cam.x=(cx-cy)*32;cam.y=(cx+cy)*16-oy;G.time=1.3;G.guards=[];G.fauna=[];G.villages=[];G.relics=null;G.units.length=0;G.buildings.length=0;G.objectAt.fill(null);re.render();re.render();
  if(which===0)house({x:cx-1.5,y:cy-1.5,size:3});else colossus({x:cx-1,y:cy-1,size:2});us.forEach(sp.drawUnit);
  const d=dr.canvas.width/view.w;return[dr.canvas,(view.w/2-w/2)*d,(view.h/2-h/2)*d,w*d,h*d];};
 const c=document.createElement('canvas');c.width=1400;c.height=1380;const g2=c.getContext('2d');g2.fillStyle='#1c2430';g2.fillRect(0,0,c.width,c.height);g2.font='bold 24px sans-serif';g2.fillStyle='#fff';
 const old=new Image();old.src=ANTES;await old.decode();
 const row=(which,oy,sx,y,t)=>{g2.drawImage(old,sx,46,696,620,2,y,696,620);g2.drawImage(...shot(which,3,696,620,oy),702,y,696,620);g2.fillStyle='#fff';g2.fillText(t+': antes',14,y-12);g2.fillText('Agora',714,y-12);};
 row(0,45,2,46,'Casa de embalsamar');row(1,70,702,720,'Colosso');
 return c.toDataURL('image/png');},'data:image/png;base64,'+fs.readFileSync('colosso-antes.png').toString('base64'));
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
