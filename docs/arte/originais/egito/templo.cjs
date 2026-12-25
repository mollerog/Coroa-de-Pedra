// Protótipo de desenho do Templo de pilonos. Não entra no jogo. Uso: node templo.cjs <repo> <saida.png>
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
 const unit=(type,x,y,face=1)=>{const u=en.addUnit(type,x,y,0);Object.assign(u,{face,stance:'none'});return u;};
 const mk=(type,x,y,face=1)=>({id:900+x*7|0,type,x,y,face,team:0,state:'idle',attackAnim:0,hitFlash:0,cooldown:1,kind:'u'});
 const scene=(z,w,h,oy)=>{G.units.length=0;G.age=[4,4];const cx=C,cy=C;const us=[unit('villager',cx-2.4,cy+3.6),unit('soldier',cx+3.4,cy+1.6,-1)];G.units.length=0;
   const es=[mk('eg_guard',cx-.9,cy+3.2),mk('eg_guard',cx+1.1,cy+3.1,-1),mk('eg_serpopard',cx+3.2,cy+3.4,-1)];
   cam.zoom=z;cam.x=(cx-cy)*32;cam.y=(cx+cy)*16-oy;G.time=1.3;G.guards=[];G.fauna=[];G.villages=[];G.relics=null;re.render();temple(cx,cy,G.time);us.forEach(sp.drawUnit);es.forEach(u=>eg.drawEgypt(u,...W(u.x,u.y)));
   const d=dr.canvas.width/view.w;return[dr.canvas,(view.w/2-w/2)*d,(view.h/2-h/2)*d,w*d,h*d];};
 const c=document.createElement('canvas');c.width=1400;c.height=1130;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,c.width,c.height);
 g.fillStyle='#fff';g.font='bold 24px sans-serif';g.fillText('Templo de pilonos (4x4): de perto',16,32);g.fillText('Em tamanho de jogo',16,752);
 scene(2.1,1396,660,52);g.drawImage(...scene(2.1,1396,660,52),2,48,1396,660);
 scene(1,700,360,45);g.drawImage(...scene(1,700,360,45),350,766,700,360);
 return c.toDataURL('image/png');});
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
