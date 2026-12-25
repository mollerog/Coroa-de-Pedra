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
 const C={line:'#3a2411',body:'#d9a64e',light:'#eec878',belly:'#f6e6c0',far:'#8f6a30',spot:'#4a2a10',gold:'#f0bf3e'};
 const TEAM=['#2f6fd6','#c23b32'];
 const TRUNK='M-11-15C-9-19-3-18 0-17C4-19 9-19 11-16C13-13 11-9 8-8.4C4-8 2-9.6-1-9.8C-4-9.6-6-7.6-9-8C-13-9-13-13-11-15Z';
 // pescoço: curva de Bézier com espessura que afina (como a tromba do elefante)
 const neck=(p,w0,w1)=>{const n=18,L=[],R=[],M=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t,q=k=>u*u*u*p[0][k]+3*u*u*t*p[1][k]+3*u*t*t*p[2][k]+t*t*t*p[3][k],d=k=>3*u*u*(p[1][k]-p[0][k])+6*u*t*(p[2][k]-p[1][k])+3*t*t*(p[3][k]-p[2][k]);
   const m=Math.hypot(d(0),d(1))||1,w=w0+(w1-w0)*Math.min(1,t*1.6),nx=-d(1)/m*w,ny=d(0)/m*w;L.push([q(0)+nx,q(1)+ny]);R.push([q(0)-nx,q(1)-ny]);M.push([q(0),q(1),w,Math.atan2(d(1),d(0))]);}
   const g=dr.ctx,path=()=>{g.beginPath();[...L,...R.slice().reverse()].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();};
   return{path,M};};
 const spot=(x,y,r=.8)=>{const g=dr.ctx;g.strokeStyle=C.spot;g.lineWidth=.6;g.beginPath();g.arc(x,y,r,.5,5.2);g.stroke();dot(x,y,r*.35,'#a8702a');};
 const serp=(sx,sy,z,face,o,color)=>{const g=dr.ctx;g.save();g.translate(sx,sy);g.scale(z*face,z);
  E(0,.3,13,3,'rgba(40,25,5,.3)');
  const walk=o.walk!=null,t=walk?o.walk:0,bob=walk?-Math.abs(Math.sin(t*TAU))*.6:0;
  const HIND={x:-8,y:-12,up:5.6,low:6,w0:2.9,w1:1.6,w2:1.3,toe:1.8,foot:0},FORE={x:7,y:-12.4,up:6,low:6.2,w0:2.5,w1:1.6,w2:1.35,toe:1.9,foot:.6,pad:true};
  const legs=far=>{[[HIND,far?.5:0],[FORE,far?.75:.25]].forEach(([L,ph],i)=>{const[fx,fy]=walk?paw(t+ph,3.6,2.4,.62):[(far?[1,-.6]:[-.6,.8])[i],0];const off=far?1.8:0,y=fy-(far?1.2:0),b=i===0?1:-1;
     leg(L.x+off,L.y+bob,L.x+off+L.foot+fx,y,b,L,far?C.far:C.body,C.far,C.line);leg(L.x+off,L.y+bob,L.x+off+L.foot+fx,y,b,L,far?C.far:C.body,'#6b4a24');});};
  legs(true);
  g.save();g.translate(0,bob);
  const tail='M-11-14C-17-14-19-9-18-4C-17.4-1.6-20-.6-21-2.6';line(tail,C.line,2.6);line(tail,C.body,1.6);dot(-21,-2.8,1.3,C.spot);
  g.restore();
  g.save();g.translate(0,bob);line(TRUNK,C.line,1.2);fill(TRUNK,C.body);clipped(TRUNK,()=>{E(0,-8,13,2.6,C.belly);E(-4,-17.6,7,1.8,C.light);E(7,-18,4,1.8,C.light);[[-8,-14],[-5,-11.6],[-3,-15.4],[0,-12.6],[3,-15.6],[5.6,-12],[8,-15.4],[-10,-11],[9,-11]].forEach(p=>spot(...p,1));});g.restore();
  legs(false);
  g.save();g.translate(0,bob);
  // pose do pescoço: [controle1, controle2, fim] e ângulo da cabeça
  const P={idle:[[16,-20],[2,-27],[10,-33],.12],coil:[[18,-18],[-8,-30],[4,-29],.25],strike:[[13,-30],[18,-38],[28,-27],.5],walk:[[16,-19],[3,-26],[11,-31],.15]}[o.pose||(walk?'walk':'idle')];
  const sway=walk?Math.sin(t*TAU)*.7:0,end=[P[2][0]+sway,P[2][1]];
  const nk=neck([[8,-13.6],P[0],P[1],end],3.6,1.9);
  nk.path();g.strokeStyle=C.line;g.lineWidth=1.3;g.lineJoin='round';g.stroke();g.fillStyle=C.body;g.fill();
  g.save();nk.path();g.clip();
  nk.M.forEach(([x,y,w,a],i)=>{if(i>2&&i%2===0)spot(x+Math.cos(a+1.57)*w*(i%4?-.35:.35),y+Math.sin(a+1.57)*w*(i%4?-.35:.35),.85);});
  g.strokeStyle='rgba(246,230,192,.85)';g.lineWidth=1.3;g.beginPath();nk.M.forEach(([x,y,w,a],i)=>{const px=x+Math.cos(a+1.57)*w*.75,py=y+Math.sin(a+1.57)*w*.75;i?g.lineTo(px,py):g.moveTo(px,py);});g.stroke();
  g.restore();
  // colares do time no pescoço
  for(const i of [3,5]){const[x,y,w,a]=nk.M[i];const nx=-Math.sin(a)*(w+.2),ny=Math.cos(a)*(w+.2);g.lineCap='butt';g.strokeStyle=C.line;g.lineWidth=2.4;g.beginPath();g.moveTo(x+nx,y+ny);g.lineTo(x-nx,y-ny);g.stroke();g.strokeStyle=i===3?C.gold:color;g.lineWidth=1.7;g.stroke();}
  // cabeça
  g.translate(end[0],end[1]);g.rotate(P[3]);
  const jaw=o.pose==='strike'?.55:o.pose==='coil'?.3:0;
  const ear=(x,col)=>{const d=`M${x}-2.6L${x-1}-7L${x+2.6}-3.6Z`;line(d,C.line,1.1);fill(d,col);};
  ear(-.6,C.far);
  g.save();g.translate(0,1.2);g.rotate(jaw);const J='M-1 0L6.4.4C6 2.4 3 3 -.4 2.4Z';line(J,C.line,1);fill(J,C.belly);if(jaw){fill('M3.4.3l.7-1.6.7 1.6z','#fff');}g.restore();
  if(jaw){fill('M0 1L6 1.2L2 3.4Z','#8e2a27');fill('M4.4 1.2l.6 2 .8-2z','#fff');fill('M2 1.2l.5 1.4.6-1.4z','#fff');
    const lick='M5 2.4C8 3.4 9 2 11 3M9.2 2.7L10.8 1.4';line(lick,'#c0392b',.6);}
  const HEAD='M-3-1C-3-4 0-5.2 2.4-4.4C4.6-3.6 6.4-2.6 7.6-1C8.4.4 7.4 1.6 5.6 1.6L-.6 2.2C-2.4 1.8-3 .6-3-1Z';
  line(HEAD,C.line,1.2);fill(HEAD,C.body);clipped(HEAD,()=>{E(5.6,1.2,3,1.4,C.belly);E(0,-4.2,3,1.2,C.light);spot(-1,-2.4,.55);spot(.4,-3.4,.5);});
  dot(7.4,-.5,.75,'#5a2a20');E(2.8,-1.8,1.15,.75,'#160c04');dot(2.9,-1.8,.55,'#9fe04a');line('M1.2-3.2L4.2-2.6',C.line,.7);
  ear(1,C.body);
  g.restore();g.restore();};
 const c=document.createElement('canvas');c.width=1400;c.height=1260;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,c.width,c.height);
 const title=(t,x,y,s=24)=>{g.fillStyle='#fff';g.font=`bold ${s}px sans-serif`;g.fillText(t,x,y);};
 const view0=(z)=>{clear();cam.zoom=z;cam.x=0;cam.y=C0*32;G.time=1.3;re.render();};
 const grab=(x,y,w,h)=>{const d=dr.canvas.width/view.w;g.drawImage(dr.canvas,(view.w/2-w/2)*d,(view.h/2-h/2)*d,w*d,h*d,x,y,w,h);};
 title('Serpopardo: proposta de desenho (de perto)',16,32);
 [[1,TEAM[0],2],[-1,TEAM[1],702]].forEach(([f,col,x])=>{view0(2);serp(view.w/2-10*f,view.h/2+160,8.6,f,{},col);grab(x,48,696,440);});
 title('Poses',16,526);
 [['Andando',{walk:.12}],['Andando',{walk:.62}],['Recolhendo o pescoço',{pose:'coil'}],['Bote por cima',{pose:'strike'}]].forEach(([n,o],i)=>{view0(2);serp(view.w/2-38,view.h/2+110,5.4,1,o,TEAM[0]);grab(i*350+2,540,346,300);title(n,i*350+12,566,17);});
 title('Em tamanho de jogo (ampliado 2x): 3 Serpopardos contra 3 Lanceiros atuais, com um Aldeão',16,882);
 view0(2);const mk=(t,x,y,f,tm)=>{const u=en.addUnit(t,C0+x,C0+y,tm);Object.assign(u,{face:f,stance:'none'});return u;};
 G.units.length=0;G.age=[3,3];const us=[mk('soldier',.5,-.9,-1,1),mk('soldier',1.3,-.1,-1,1),mk('soldier',2.1,.7,-1,1),mk('villager',-5,1.4,1,0)];G.units.length=0;
 [[-3,.6,{}],[-1,1,{pose:'strike'}],[-.8,3.4,{walk:.3}]].forEach(([x,y,o])=>{const p=cm.worldToScreen(C0+x,C0+y);serp(p[0],p[1],cam.zoom,1,o,TEAM[0]);});us.forEach(u=>sp.drawUnit(u));grab(2,898,1396,360);
 return c.toDataURL('image/png');});
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
