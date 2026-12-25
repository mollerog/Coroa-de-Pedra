// Casa de embalsamar e Colosso no padrão do jogo. Não entra no jogo. Uso: node templo.cjs <repo> <saida.png>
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
 const house=b=>scene(b,()=>{
  ground(1.5);
  // salão de tijolo cru ao fundo
  box(-1.25,1.25,-1.3,-.35,0,44,MUD,{stone:true,top:false});
  { const F=(x,h)=>Q(x,-.35,h);
    shape([F(-.3,0),F(.3,0),F(.27,30),F(-.27,30)],S2,null,1.6);shape([F(-.2,0),F(.2,0),F(.18,25),F(-.18,25)],'#2a170a',null,1.2);
    for(const x of[-.85,.85]){shape([F(x-.14,20),F(x+.14,20),F(x+.14,32),F(x-.14,32)],S2,null,1.4);shape([F(x-.09,22),F(x+.09,22),F(x+.09,30),F(x-.09,30)],'#2a170a',null,1);pen([F(x,22),F(x,30)],'#8a6236',1.3);}
    // olho de Hórus sobre a porta
    const c=F(0,37);pen([[c[0]-9,c[1]-6],[c[0],c[1]-9],[c[0]+10,c[1]+1]],TEAL,2);ov(c[0],c[1]-2,5.5,3,LINEN,1.1);ov(c[0],c[1]-2,2,2,BLACK);pen([[c[0]-1,c[1]+1],[c[0]-2,c[1]+6]],TEAL,1.6); }
  box(-1.31,1.31,-1.36,-.29,44,50,S2);
  { const n=16;for(let i=1;i<n;i++){const x=lp(-1.31,1.31,i/n);pen([Q(x,-.29,45.5),Q(x,-.29,48.5)],[TEAL,GOLD,RED,GOLD][i%4],2.4);} }
  box(-.95,-.35,-1.15,-.65,50,55,MUD,{});box(.45,.95,-1.1,-.7,50,54,MUD,{});
  for(const x of[-1.18,1.18])pennant(Q(x,-.45,50),24,18,'#2f6fd6','#1d479a',true,x>0?1.6:0);
  // tenda de purificação à esquerda, na frente
  const post=(x,y)=>beam([Q(x,y,0),Q(x,y,34)],3,'#8a6236');
  post(-1.28,.05);post(-.22,.05);
  // mesa de embalsamar com o corpo enfaixado
  for(const x of[-1.05,-.45])for(const y of[.35,.65])beam([Q(x,y,0),Q(x,y,9)],2.4,'#7a4f26');
  box(-1.14,-.36,.3,.7,9,13,'#a87a45',{});
  box(-1.02,-.52,.4,.6,13,19,LINEN,{});for(let i=1;i<6;i++){const x=lp(-1.02,-.52,i/6);pen([Q(x,.6,13),Q(x+.05,.6,19),Q(x-.02,.4,19)],'rgba(130,105,70,.6)',1);}
  { const p=Q(-.46,.5,18);ov(p[0],p[1],4.6,4.4,LINEN,1.5);pen([[p[0]-4,p[1]-1],[p[0]+4,p[1]+1]],'rgba(130,105,70,.7)',1.2); }
  post(-1.28,.95);post(-.22,.95);
  { const T=(x,y,h)=>Q(x,y,h),roof=[T(-1.36,1.02,33),T(-.14,1.02,33),T(-.14,-.02,37),T(-1.36,-.02,37)];
    shape(roof,LINEN,()=>{for(let i=0;i<6;i+=2){const a=-1.36+i*.2033,c=a+.2033;trace([T(a,1.02,33),T(c,1.02,33),T(c,-.02,37),T(a,-.02,37)]);g().fillStyle='rgba(181,73,47,.75)';g().fill();}},1.8);
    for(let i=0;i<8;i++){const a=-1.36+i*.1525,c=a+.1525;shape([T(a,1.02,33),T(c,1.02,33),T((a+c)/2,1.02,28)],i%2?RED:LINEN,null,1.1);} }
  // Anúbis deitado sobre o cofre, à direita
  box(.62,1.4,-.12,.33,0,18,S,{stone:true});pen([Q(.62,.33,14),Q(1.4,.33,14),Q(1.4,-.12,14)],GOLD,2.4);
  { const y1=.18,y0=.04;
    prism([[0.64,18],[1.22,18],[1.24,28],[1.16,33],[0.96,30],[0.74,30],[0.64,25]],y0,y1,BLACK);
    prism([[1.16,18],[1.40,18],[1.40,21],[1.20,22]],y0,y1,BLACK);
    prism([[1.04,27],[1.20,27],[1.22,38],[1.34,40],[1.34,44],[1.19,46],[1.16,56],[1.10,47],[1.06,56],[1.02,45],[1.04,36]],y0,y1,BLACK);
    pen([Q(1.04,y1,33),Q(1.21,y1,31)],GOLD,3);const e=Q(1.17,y1,43);ov(e[0],e[1],1.4,1.2,GOLD); }
  // vasos canópicos no chão, na frente
  [['#f0dbab',0,-1.0],['#4f8a5c',1,-.68],[BLACK,0,-.36],['#a85a34',2,-.04]].forEach(([c,k,x],i)=>jar(x+.3,1.22,0,c,k));
 });
 // ---------- Colosso sentado (2x2) ----------
 const colossus=b=>scene(b,()=>{
  ground(1.0);
  box(-.82,.82,-.86,.86,0,9,S,{stone:true,tc:S2});
  // trono inteiriço
  prism([[-.62,9],[.62,9],[.62,86],[.4,106],[-.4,106],[-.62,86]],-.8,-.6,'#c9a56e',{paint:F=>{for(const h of[78,84])pen([F(-.62,h),F(.62,h)],h>80?TEAL:RED,3);}});
  box(-.62,.62,-.6,.12,9,44,'#c9a56e',{stone:true,tc:S2});
  { const R=(y,h)=>Q(.62,y,h);pen([R(.06,38),R(-.54,38)],TEAL,3);pen([R(.06,15),R(-.54,15)],RED,3);cloth((s,h)=>Q(.625,-.2-s/EDGE_PX,h),0,35,13,20,'#2f6fd6','#1d479a',true); }
  // caminho fechado com curvas: M ponto, L reta, C curva (controle, fim)
  const path=(F,cmds)=>{const G_=g();G_.beginPath();for(const [k,...p] of cmds){if(k==='M')G_.moveTo(...F(p[0],p[1]));else if(k==='L')G_.lineTo(...F(p[0],p[1]));else G_.quadraticCurveTo(...F(p[0],p[1]),...F(p[2],p[3]));}G_.closePath();};
  const fig=(F,cmds,fill,paint,w=1.9)=>{const G_=g();path(F,cmds);G_.lineJoin='round';G_.strokeStyle=INK;G_.lineWidth=w;G_.stroke();G_.fillStyle=fill;G_.fill();if(paint){G_.save();path(F,cmds);G_.clip();paint();G_.restore();}};
  const stoneG=(F,x0,x1,k=1)=>{const a=F(x0,60),c=F(x1,60),gr=g().createLinearGradient(a[0],0,c[0],0);gr.addColorStop(0,tone('#e6ca92',1.1*k));gr.addColorStop(.5,tone('#e6ca92',1*k));gr.addColorStop(1,tone('#e6ca92',.74*k));return gr;};
  // tronco, ombros e braços: um contorno só
  const T=(x,h)=>Q(x,-.34,h);
  const torso=[['M',-.3,56],['L',-.33,66],['L',-.42,58],['L',-.54,60],['C',-.56,80,-.5,90],['C',-.47,99,-.3,99],['C',-.14,99,-.11,104],['L',.11,104],['C',.14,99,.3,99],['C',.47,99,.5,90],['C',.56,80,.54,60],['L',.42,58],['L',.33,66],['L',.3,56]];
  fig((x,h)=>Q(x+.0,-.46,h),torso,tone('#e6ca92',.72));
  fig(T,torso,stoneG(T,-.55,.55),()=>{for(const s of[-1,1]){pen([T(s*.33,66),T(s*.36,82),T(s*.33,90)],'rgba(90,60,25,.55)',1.6);}pen([T(0,62),T(0,80)],'rgba(90,60,25,.35)',1.2);for(const s of[-1,1])pen([T(s*.04,82),T(s*.17,79),T(s*.27,85)],'rgba(90,60,25,.4)',1.3);});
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
  // colo: uma superfície do tronco até os joelhos
  const lap=[Q(-.4,-.34,60),Q(.4,-.34,60),Q(.4,.34,56),Q(-.4,.34,56)];
  { const side=[Q(.4,-.34,60),Q(.4,.34,56),Q(.4,.34,44),Q(.4,-.34,44)];shape(side,tone('#e6ca92',.72),null,1.8);
    shape(lap,tone('#e6ca92',1.12),null,1.8); }
  // antebraços e mãos pousados no colo
  for(const s of[-1,1]){const col=tone('#e6ca92',s<0?1.07:.9),top=Q(s*.47,-.34,84),e=Q(s*.48,-.33,66),m=Q(s*.47,-.14,56),h=Q(s*.24,.18,60.5),G_=g();
    const line=(from,w,c)=>{G_.beginPath();G_.moveTo(...from);G_.lineTo(...e);G_.quadraticCurveTo(...m,...h);G_.strokeStyle=c;G_.lineWidth=w;G_.lineCap='round';G_.lineJoin='round';G_.stroke();};
    line(e,11.4,INK);line(top,8.2,col);ov(h[0]-s*1,h[1]+1,5.4,3.8,col,1.6);
    pen([[h[0]-s*1-2.4,h[1]+1.6],[h[0]-s*1-2,h[1]+4]],'rgba(90,60,25,.55)',1);pen([[h[0]-s*1+.8,h[1]+2],[h[0]-s*1+1.2,h[1]+4.4]],'rgba(90,60,25,.55)',1); }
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
 const c=document.createElement('canvas');c.width=1400;c.height=1100;const g2=c.getContext('2d');g2.fillStyle='#1c2430';g2.fillRect(0,0,c.width,c.height);g2.font='bold 24px sans-serif';
 const cell=(a,x,y,w,h,t)=>{g2.drawImage(...shot(...a),x,y,w,h);g2.fillStyle='#fff';g2.fillText(t,x+12,y-12);};
 cell([0,3,696,620,45],2,46,696,620,'Casa de embalsamar (3x3)');cell([1,3,696,620,70],702,46,696,620,'Colosso sentado (2x2)');
 cell([0,1.1,696,380,35],2,718,696,380,'Em tamanho de jogo');cell([1,1.1,696,380,55],702,718,696,380,'Em tamanho de jogo');
 return c.toDataURL('image/png');});
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
