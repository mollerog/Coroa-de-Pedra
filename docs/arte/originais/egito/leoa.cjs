// Protótipo de desenho da Ammit. Não entra no jogo. Uso: node ammit.cjs <repo> <saida.png>
const R=require('path').resolve(process.argv[2])+'/';const OUT=process.argv[3];const {chromium}=require(R+'node_modules/@playwright/test');const fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const p=await b.newPage({viewport:{width:1400,height:900}});p.on('pageerror',e=>console.log('ERR',e.stack));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='jogo.local')return r.fulfill({status:200,body:''});const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);fs.existsSync(f)?r.fulfill({contentType:T[path.extname(f)]||'text/plain',body:f.endsWith('fauna-art.js')?fs.readFileSync(f,'utf8').replace('const LION_C','export const LION_C'):fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
await p.addInitScript(()=>localStorage.setItem('cp_type','desert'));
await p.goto('http://jogo.local/');await p.waitForFunction(()=>window.game&&!document.getElementById('boot'));
const url=await p.evaluate(async()=>{
 const I=m=>import('/js/'+m);const [st,re,en,dr,cm,sp,fa]=await Promise.all(['state.js','render/renderer.js','entities.js','render/draw.js','camera.js','render/sprites.js','render/fauna-art.js'].map(I));
 const {fill,line,clipped,at,leg,paw,dot,TAU}=fa;
 window.game.startGame('normal');const {cam,view,app}=st;app.running=false;app.paused=true;const G=st.G;G.spectate=true;if(G.fog)G.fog.on=false;
 const N=Math.round(Math.sqrt(G.tile.length)),C0=N/2|0;
 const clear=()=>{G.units.length=0;G.buildings.length=0;G.resources.length=0;G.effects.length=0;G.objectAt.fill(null);G.guards=[];G.fauna=[];G.villages=[];G.relics=null;};clear();
 G.tile.fill(2);if(G.lift)G.lift.fill(0);(await I('render/ground.js')).buildGround();
 Object.assign(fa.LION_C,{body:'#c8642c',light:'#e8914a',belly:'#f4cf94',leg:'#bc5a26',farLeg:'#7c3614',hoof:'#4a1e0c',line:'#3a1608',dark:'#8e2a18'});
 const E=(x,y,rx,ry,c,rot=0)=>{const g=dr.ctx;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fillStyle=c;g.fill();};
 const GOLD='#f0bf3e',RED='#d8321f',BLUE='#2f6f9f',OUT='#3a1608';
 const dress={
  body:()=>{line('M-9-15.4L-7.6-12M-5.6-15.8L-4.6-12.6M-2-15L-1.4-12.4',"#8e2a18",1);
    for(const x of[-7,-3.4]){E(x,-9.6,.9,.9,GOLD);}},
  neck:()=>{line('M-2.6-4.6C-.4-1 1 2 -.2 5.2',OUT,4.2);line('M-2.6-4.6C-.4-1 1 2-.2 5.2',GOLD,3.1);line('M-2.6-4.6C-.4-1 1 2-.2 5.2',BLUE,1);dot(.4,3.4,1.1,RED);},
  head:()=>{
    // disco solar com a cobra
    dot(-.4,-9.4,4.6,'rgba(255,150,60,.35)');dot(-.4,-9.4,3.5,OUT);dot(-.4,-9.4,2.9,RED);dot(-1.3,-10.4,.9,'#ff9a5a');
    line('M-3.6-6C-5-8.4-4-12.6-1.4-12.8M2.8-6C4.4-8.4 3.4-12.6.6-12.8',GOLD,1);
    line('M2.6-6.4C4.4-6.6 4.4-8.6 3.2-9.2',GOLD,1.2);dot(3.1,-9.4,.8,GOLD);
    line('M-3.8-2.6C-1.6-4.6 2-4.8 4.2-2.8',GOLD,.8);
    E(2.3,-1,1.15,.75,'#2a0a04');dot(2.45,-1.05,.6,'#ffd21f');dot(2.45,-1.05,1.3,'rgba(255,190,40,.4)');
    line('M.9-.6L-.9 1','#2a0a04',.6);}};
 const leoa=(sx,sy,z,face,o={})=>{const g=dr.ctx;g.save();g.translate(sx,sy);g.scale(z*face,z);
  E(0,.3,15,3.4,'rgba(40,25,5,.3)');
  const T0=G.time;if(o.t!=null)G.time=o.t;
  fa.drawCat({type:'lion',id:2,walking:!!o.walk||!!o.run,state:o.run?'chase':o.sleep?'idle':'idle',attackAnim:o.bite?.2:0,down:o.sleep?1:0},null,'lion',dress);
  G.time=T0;
  if(o.sleep){for(const[x,y,k]of[[14,-20,1],[18,-25,1.4]])line(`M${x} ${y}h${2.6*k}l${-2.6*k} ${2.6*k}h${2.6*k}`,'#fff',.8);}
  g.restore();};
 const c=document.createElement('canvas');c.width=1400;c.height=1500;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,c.width,c.height);
 const title=(t,x,y,s=24)=>{g.fillStyle='#fff';g.font=`bold ${s}px sans-serif`;g.fillText(t,x,y);};
 const view0=(z)=>{clear();cam.zoom=z;cam.x=0;cam.y=C0*32;G.time=1.3;re.render();};
 const grab=(x,y,w,h)=>{const d=dr.canvas.width/view.w;g.drawImage(dr.canvas,(view.w/2-w/2)*d,(view.h/2-h/2)*d,w*d,h*d,x,y,w,h);};
 title('Leoa de Sekhmet: proposta de desenho (de perto)',16,32);
 [[1,2],[-1,702]].forEach(([f,x])=>{view0(2);leoa(view.w/2-30*f,view.h/2+150,11,f,{});grab(x,48,696,440);});
 title('Poses',16,526);
 [['Andando',{walk:1,t:.2}],['Correndo',{run:1,t:.45}],['Atacando',{bite:1}],['Dormindo (cerveja vermelha)',{sleep:1}]].forEach(([n,o],i)=>{view0(2);leoa(view.w/2-14,view.h/2+95,6,1,o);grab(i*350+2,540,346,290);title(n,i*350+12,566,17);});
 title('Ao lado de uma torre e de Lanceiros (tamanho de jogo, ampliado 1,4x)',16,872);
 clear();cam.zoom=1.4;cam.x=0;cam.y=C0*32-50;G.age=[4,4];G.time=1.3;const cx=C0,cy=C0;
 const tw=en.addBuilding('tower',cx-4,cy+1,0,1);tw.era=4;re.render();re.render();
 const mk=(t,x,y,f,tm)=>{const u=en.addUnit(t,cx+x,cy+y,tm);Object.assign(u,{face:f,stance:'none'});return u;};
 G.units.length=0;const us=[mk('soldier',1.6,-4.2,-1,0),mk('soldier',2.8,-3.4,-1,0),mk('soldier',4,-2.6,-1,0),mk('archer',3.4,-5.4,-1,0),mk('archer',5.2,-3.8,-1,0)];G.units.length=0;
 const p=cm.worldToScreen(cx-.4,cy+.4);leoa(p[0],p[1],cam.zoom*3.45,1,{});us.forEach(u=>sp.drawUnit(u));
 const d=dr.canvas.width/view.w;g.drawImage(dr.canvas,(view.w/2-698)*d,(view.h/2-300)*d,1396*d,590*d,2,890,1396,590);
 return c.toDataURL('image/png');});
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
