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
 const C={line:'#2c1c0c',body:'#c79a3c',dark:'#6e4a1c',belly:'#f1dfae',gold:'#f0bf3e'};
 const TEAM=['#2f6fd6','#c23b32'];
 const tube=(p,wf)=>{const n=30,L=[],R=[],M=[];const seg=p.length;
   for(let k=0;k<seg;k++){const q=p[k];for(let i=(k?1:0);i<=n;i++){const t=i/n,u=1-t,f=j=>u*u*u*q[0][j]+3*u*u*t*q[1][j]+3*u*t*t*q[2][j]+t*t*t*q[3][j],d=j=>3*u*u*(q[1][j]-q[0][j])+6*u*t*(q[2][j]-q[1][j])+3*t*t*(q[3][j]-q[2][j]);
     const m=Math.hypot(d(0),d(1))||1,w=wf((k+t)/seg),nx=-d(1)/m*w,ny=d(0)/m*w;L.push([f(0)+nx,f(1)+ny]);R.push([f(0)-nx,f(1)-ny]);M.push([f(0),f(1),w,Math.atan2(d(1),d(0))]);}}
   const g=dr.ctx,path=()=>{g.beginPath();[...L,...R.slice().reverse()].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();};return{path,M};};
 const layers=[];
 const layer=fn=>{const main=dr.ctx,cv=document.createElement('canvas');cv.width=main.canvas.width;cv.height=main.canvas.height;const c2=cv.getContext('2d');c2.setTransform(main.getTransform());dr.setContext(c2);fn();dr.setContext(main);return cv;};
 const stamp=(cv,color)=>{const main=dr.ctx,M=main.getTransform(),px=Math.max(1,Math.hypot(M.a,M.b)*.65);const t=document.createElement('canvas');t.width=cv.width;t.height=cv.height;const x=t.getContext('2d');x.drawImage(cv,0,0);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,t.width,t.height);
   main.save();main.setTransform(1,0,0,1,0,0);for(let k=0;k<24;k++)main.drawImage(t,Math.cos(k/24*Math.PI*2)*px,Math.sin(k/24*Math.PI*2)*px);main.drawImage(cv,0,0);main.restore();};
 const atop=fn=>{const g=dr.ctx;g.save();g.globalCompositeOperation='source-atop';fn();g.restore();};
 const body=(tb,bands)=>{const g=dr.ctx;tb.path();g.fillStyle=C.body;g.fill();g.save();tb.path();g.clip();
   tb.M.forEach(([x,y,w,a],i)=>{if(i%bands===2){g.strokeStyle=C.dark;g.lineWidth=1.1;g.beginPath();g.moveTo(x+Math.cos(a+1.57)*w,y+Math.sin(a+1.57)*w);g.lineTo(x+Math.cos(a)*1.3,y+Math.sin(a)*1.3);g.lineTo(x-Math.cos(a+1.57)*w,y-Math.sin(a+1.57)*w);g.stroke();}});
   g.restore();};
 const serp=(sx,sy,z,face,o,color)=>{let g=dr.ctx;g.save();g.translate(sx,sy);g.scale(z*face,z);
  E(-2,.3,12,3,'rgba(40,25,5,.3)');
  const walk=o.walk!=null,w=walk?o.walk*TAU:0,wy=i=>walk?Math.sin(w+i)*1.4:0;
  const back=o.pose==='coil',spit=o.pose==='spit';
  const jaw=spit?.7:back?.35:0;const main=g;let nk,hx,hy;
  const cv=layer(()=>{g=dr.ctx;
  // rabo e rolo no chão
  if(walk){body(tube([[[-20,-1.2+wy(0)*.3],[-16,-5+wy(1)],[-12,1+wy(2)],[-7,-2.4+wy(3)]],[[-7,-2.4+wy(3)],[-3,-5+wy(4)],[0,0+wy(5)*.5],[4,-3]]],t=>.5+t*2.9),6);}
  else{body(tube([[[-17,-.8],[-12,-6],[-7,0],[0,-1.6]],[[0,-1.6],[9,-2.6],[9,-8],[0,-7.6]],[[0,-7.6],[-9,-7],[-8,-2],[3,-3.4]]],t=>.5+t*3),7);}
  // pescoço erguido
  hx=back?-3:spit?11:5.5;hy=back?-22:spit?-19.5:-23+(walk?Math.sin(w)*.5:0);
  nk=tube([[[3,-3.4],[9,back?-10:-8],[back?-8:-3,-14],[hx,hy]]],t=>3.4-t*1.3);
  // capuz aberto, atrás do pescoço
  const hw=o.pose==='walk'||walk?.75:spit||back?1.12:1;
  const M=nk.M[Math.round(nk.M.length*.7)];g.save();g.translate(M[0]-.6,M[1]);g.rotate(M[3]+1.57);g.scale(hw,1);
  const HOOD='M0 7C-3 5-7 1-6.6-3.4C-6.2-7.4-3-9 0-9C3-9 6.2-7.4 6.6-3.4C7 1 3 5 0 7Z';fill(HOOD,color);
  clipped(HOOD,()=>{for(const x of[-5,-2.6,2.6,5])line(`M${x} -10L${x*.4} 8`,C.gold,1.1);});line(HOOD,C.gold,.6);g.restore();
  body(nk,7);
  // barriga clara
  g.strokeStyle=C.belly;g.lineWidth=2.2;g.lineCap='round';g.beginPath();nk.M.forEach(([x,y,ww,a],i)=>{if(i<4||i>nk.M.length-4)return;const px=x-Math.cos(a+1.57)*ww*.45,py=y-Math.sin(a+1.57)*ww*.45;i>4?g.lineTo(px,py):g.moveTo(px,py);});g.stroke();
  const J='M-1.4.4L5.4 1C5 2.6 2 3.2-1 2.4Z';
  const H='M-3-1.2C-2.6-3.6 0-4.2 2.4-3.6C4.6-3 6.6-1.8 7-.4C7 .8 5.8 1.2 4.4 1L-2 1.6C-3 .8-3.2-.2-3-1.2Z';
  // cabeça (preenchimento dentro da mesma silhueta)
  g.save();g.translate(hx,hy);g.rotate(spit?.2:back?-.1:.05);
  g.save();g.rotate(jaw*.7);fill(J,C.belly);g.restore();
  if(jaw)fill('M-.6 .6L5.4 .8L1.4 3Z','#8e2a27');
  fill(H,C.body);clipped(H,()=>E(2,.9,5,.9,C.belly));g.restore();
  });g=main;stamp(cv,C.line);
  g.save();g.translate(hx,hy);g.rotate(spit?.2:back?-.1:.05);
  if(jaw){fill('M4 .9l.3 2.4 1-2.3z','#fff');line('M-.6 .8L5.8 1',C.line,.6);}else line('M-1.6 1.3L5.6 .9',C.line,.6);
  E(2.4,-1.7,1.05,.85,'#c0392b');dot(2.6,-1.7,.4,'#160c04');line('M.8-3L4-2.3',C.line,.8);
  // disco solar
  dot(-.6,-5.4,2.3,C.line);dot(-.6,-5.4,1.7,'#e2553a');line('M-3-4.2C-4-7-2-8.6-1-8M1.8-4.2C2.8-7 .8-8.6-.2-8',C.gold,.8);
  if(!jaw&&!walk){const lick='M7 .2C9 .4 9.4 1.6 11 1.2M11 1.2l1.4-.7M11 1.2l1.2.9';line(lick,'#c0392b',.6);}
  if(spit){for(const[x,y,r]of[[9,2.4,1.2],[12.6,3.6,1.5],[16.6,5.4,1.8],[20.6,8,1.3],[15,2.6,.7],[19,4.4,.6]]){dot(x,y,r+.45,'#2f4a12');dot(x,y,r,'#a5e23c');dot(x-.3,y-.3,r*.35,'#e8ffb0');}}
  g.restore();g.restore();};
 const c=document.createElement('canvas');c.width=1400;c.height=1260;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,c.width,c.height);
 const title=(t,x,y,s=24)=>{g.fillStyle='#fff';g.font=`bold ${s}px sans-serif`;g.fillText(t,x,y);};
 const view0=(z)=>{clear();cam.zoom=z;cam.x=0;cam.y=C0*32;G.time=1.3;re.render();};
 const grab=(x,y,w,h)=>{const d=dr.canvas.width/view.w;g.drawImage(dr.canvas,(view.w/2-w/2)*d,(view.h/2-h/2)*d,w*d,h*d,x,y,w,h);};
 title('Naja do faraó: proposta de desenho (de perto)',16,32);
 [[1,TEAM[0],2],[-1,TEAM[1],702]].forEach(([f,col,x])=>{view0(2);serp(view.w/2+10*f,view.h/2+150,10.5,f,{},col);grab(x,48,696,440);});
 title('Poses',16,526);
 [['Andando',{walk:.12}],['Andando',{walk:.62}],['Armando o cuspe',{pose:'coil'}],['Cuspindo veneno',{pose:'spit'}]].forEach(([n,o],i)=>{view0(2);serp(view.w/2-30,view.h/2+100,5.8,1,o,TEAM[0]);grab(i*350+2,540,346,300);title(n,i*350+12,566,17);});
 title('Em tamanho de jogo (ampliado 2x): 3 Najas contra 3 Lanceiros atuais, com um Aldeão',16,882);
 view0(2);const mk=(t,x,y,f,tm)=>{const u=en.addUnit(t,C0+x,C0+y,tm);Object.assign(u,{face:f,stance:'none'});return u;};
 G.units.length=0;G.age=[3,3];const us=[mk('soldier',.5,-.9,-1,1),mk('soldier',1.3,-.1,-1,1),mk('soldier',2.1,.7,-1,1),mk('villager',-5,1.4,1,0)];G.units.length=0;
 [[-3,.6,{}],[-1,1,{pose:'spit'}],[-.8,3.4,{walk:.3}]].forEach(([x,y,o])=>{const p=cm.worldToScreen(C0+x,C0+y);serp(p[0],p[1],cam.zoom,1,o,TEAM[0]);});us.forEach(u=>sp.drawUnit(u));grab(2,898,1396,360);
 return c.toDataURL('image/png');});
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
