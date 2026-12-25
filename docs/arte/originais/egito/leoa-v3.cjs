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
 const K={line:'#2e0f06',body:'#b8421f',light:'#e0682c',dark:'#7c2412',belly:'#f0b868',far:'#6e2410',claw:'#f8efd8'};
 const flame=(x,y,ang,len,w,ph)=>{const g=dr.ctx;g.save();g.translate(x,y);g.rotate(ang);const s=Math.sin(ph)*1.1;
   const d=`M0 ${-w}C${len*.45} ${-w*1.1} ${len*.6} ${-w*.2+s} ${len} ${s*1.6}C${len*.55} ${w*.25+s} ${len*.4} ${w*1.2} 0 ${w}Z`;const p=new Path2D(d);
   g.strokeStyle=K.line;g.lineWidth=1.1;g.lineJoin='round';g.stroke(p);const gr=g.createLinearGradient(0,0,len,0);gr.addColorStop(0,'#9c1f10');gr.addColorStop(.55,'#ee5a18');gr.addColorStop(1,'#ffd23a');g.fillStyle=gr;g.fill(p);g.restore();};
 const claws=(x,y)=>{for(let k=0;k<3;k++){const cx=x+k*1.5;const d=`M${cx} ${y-1.9}C${cx+1.6} ${y-1.8} ${cx+2.2} ${y-.6} ${cx+2} ${y+.5}C${cx+1.2} ${y-.6} ${cx+.6} ${y-.7} ${cx-.1} ${y-.7}Z`;line(d,K.line,.7);fill(d,K.claw);}};
 const nova=(sx,sy,z,face,o={})=>{const g=dr.ctx;g.save();g.translate(sx,sy);g.scale(z*face,z);
  const t=o.t??.3,walk=o.walk!=null,run=!!o.run,sleep=!!o.sleep,bite=!!o.bite,ph=t*TAU;
  E(1,.3,19,4,'rgba(40,25,5,.32)');
  const drop=sleep?7:run?1:0,bob=walk?-Math.abs(Math.sin(ph))*.8:run?-1.5:0;
  const HIND={x:-11,y:-13.5,up:6.6,low:7,w0:4.6,w1:2.3,w2:1.9,toe:2.4,foot:0,pad:true},FORE={x:8.5,y:-15,up:7.6,low:7.8,w0:4.6,w1:2.8,w2:2.4,toe:2.8,foot:.6,pad:true};
  const legs=(far,mode)=>{[[HIND,far?.5:0],[FORE,far?.75:.25]].forEach(([L,p],i)=>{if(mode==='front'&&i!==1)return;let fx=(far?[2,-2]:[-1,1.6])[i],fy=0;
     if(walk)[fx,fy]=paw(t+p,4,2.8,.62);if(run)[fx,fy]=paw(t+p*.4+(i?.5:0),8,5,.45);if(bite&&i===1&&!far){fx=9;fy=-8;}
     if(sleep){fx=i===0?5:6;fy=0;}
     const off=far?3:0,y=fy-(far?1.6:0),X=L.x+off+L.foot+fx,hy=L.y+bob+drop,bend=i===0?1:-1,col=far?K.far:K.body;
     if(mode!=='fill'&&mode!=='front')leg(L.x+off,hy,X,y,bend,L,col,K.far,K.line);if(mode!=='line')leg(L.x+off,hy,X,y,bend,L,col,far?K.line:K.dark);
     if(mode!=='line'&&!far&&!sleep){claws(X+1.2,y);
       if(i===1){const bx=X-1.6,by=y-4.4;line(`M${bx-2} ${by}L${bx+2.4} ${by-.4}`,K.line,3.4);line(`M${bx-2} ${by}L${bx+2.4} ${by-.4}`,GOLD,2.3);dot(bx+.2,by-.2,.8,BLUE);}}});};
  legs(true);
  const up=bob+drop;
  const TR='M-16-19C-15-24-9-24-5-21C-1-20 2-23 6-27C12-30 18-25 17-18C16-11 12-7.6 6-8C2-9 0-12-4-12C-7-11-9-7.6-13-8.4C-17.4-10-17.4-15-16-19Z';
  const tl=sleep?'M-14-13C-21-8-25-6-21-3':'M-14-19C-23-17-28-22-26-28';
  const inB=fn=>{g.save();g.translate(0,up);fn();g.restore();};
  // cauda: a ponta de fogo nasce por baixo do fim da cauda, na mesma direção
  inB(()=>{if(!sleep){flame(-26,-27.4,-1.35,9,2.6,ph+1);flame(-26,-27.4,-1.95,6,2,ph+3);}else flame(-21.6,-3.4,.5,6,2,ph);});
  // primeiro todos os contornos, depois o preenchimento: o corpo vira uma peça só
  inB(()=>{line(tl,K.line,3.8);line(TR,K.line,1.8);});
  legs(false,'line');
  inB(()=>line(tl,K.body,2.8));
  legs(false,'fill');
  inB(()=>{fill(TR,K.body);
    clipped(TR,()=>{E(9,-8.6,10,3.4,K.belly);E(-10,-22.5,8,2.4,K.light);E(9,-26,6,3,K.light);E(-11,-15,5.6,6,'rgba(255,190,110,.18)');E(9.5,-17,5,7,'rgba(255,190,110,.18)');
      line('M-15.4-14C-13-10-8-10.6-6-15',"rgba(70,16,6,.45)",.7);line('M3-12.6C1.6-17 3-22 7-25',"rgba(70,16,6,.45)",.7);
      line('M-8-23L-6-18M-4-22L-2.4-17.4M0-22L1.2-18','#5a140a',1.3);});});
  if(bite){legs(false,'line');legs(false,'front');}
  g.save();g.translate(0,bob+drop*1.3);
  g.translate(run?2:0,run?2:sleep?2:0);
  // juba de fogo (atrás da cabeça)
  const hx=17,hy=-26;
  if(!sleep){[[-1.75,12,3.4],[-2.2,15,3.8],[-2.65,17,4],[-3.1,16,4],[2.65,14,3.6],[2.15,11,3.2]].forEach(([a,l,w],i)=>flame(hx-2,hy+1,a,l,w,ph*2+i*1.7));
     [[-1.95,9,2.6],[-2.45,11,3],[-2.9,11,3],[2.85,9,2.6]].forEach(([a,l,w],i)=>flame(hx-1,hy+1,a,l,w,ph*2+i*2.3+2));}
  else [[-2.4,8,3],[-3,9,3],[2.7,8,2.6]].forEach(([a,l,w],i)=>flame(hx-2,hy+1,a,l,w,ph+i));
  g.translate(hx,hy);g.rotate(bite?-.18:sleep?.22:run?.08:0);
  const jaw=bite?.75:sleep?0:run?.5:.28;
  g.save();g.translate(1,2);g.rotate(jaw);const J='M-2 .4L10 .8C10 3.6 7 5.4 3 5.2C0 5-2 3.4-2 .4Z';line(J,K.line,1.3);fill(J,K.belly);
  if(jaw>.1){for(const x of[8.4,5.8])fill(`M${x-.9} 1l.9-2.8 .9 2.8z`,'#fff');}g.restore();
  if(jaw>.1){fill('M0 2L10 1.6L5 6Z','#6a0f0a');fill('M3 4C5 3 7.4 3.4 8.6 4.4C6.6 5.6 4 5.6 3 4Z','#d8564a');}
  const ear=(x,col)=>{const d=`M${x-2.4}-5C${x-3.6}-8 ${x-2.6}-10.6 ${x-.6}-10.8C${x+1}-10 ${x+2}-8 ${x+1.8}-5.6Z`;line(d,K.line,1.3);fill(d,col);};
  ear(-.5,K.far);
  const H='M-6-1C-6.4-6-2.4-8.4 2-7.8C5-7.4 6.4-6 7.6-4.4C10-4.2 11.8-2.6 12 0C12 1.8 10.6 2.8 8.4 2.8C6 3.6 2 3.6-1 4.2C-4 3.8-5.8 2-6-1Z';
  line(H,K.line,1.5);fill(H,K.body);clipped(H,()=>{E(8.6,2.2,5,2.6,K.belly);E(-.6,-7.6,5,1.8,K.light);E(1,3.4,5,1.6,K.belly);line('M-5-2L-1.6-1M-5 .6L-2 1M-4.4 3L-2 2.6','#5a140a',.8);});
  fill('M9.6-3.4C10.8-3.6 12-2.8 11.8-1.8C11-1.2 10-1.6 9.6-2.4Z','#4a1208');line('M10.4-1.6L10 .6M10 .6C9 1.6 7 1.8 5.6 1.4',K.line,.7);
  if(jaw>.1){for(const x of[9.2,6.6]){const d=`M${x-1} 2.2l1 3.4 1-3.6z`;line(d,K.line,.5);fill(d,'#fff');}}
  for(const[x,y]of[[8.2,-.4],[9.6,.4],[7.4,.6]])dot(x,y,.28,K.dark);
  if(sleep)line('M1-2.6C2-1.8 3.6-1.8 4.6-2.6',K.line,.9);else{fill('M.6-3.6C2-4.6 4.4-4 5.2-2.2C3.6-1.4 1.6-1.8.6-3.6Z','#160500');dot(3.1,-2.8,.95,'#ffd21f');dot(3.1,-2.8,2.1,'rgba(255,190,40,.4)');E(3.2,-2.8,.22,.8,'#160500');}
  line('M-.6-5.6C1.6-5.2 3.6-4.4 6-2.8',K.line,1.5);
  ear(1.8,K.body);
  // coroa: disco solar com a cobra
  line('M-4.8-9.6C-6.8-13-5.6-18-2-18.4M3.4-9.6C5.8-13 4.6-18 .8-18.4',K.line,2.4);line('M-4.8-9.6C-6.8-13-5.6-18-2-18.4M3.4-9.6C5.8-13 4.6-18 .8-18.4',GOLD,1.4);
  dot(-.7,-13.6,5.4,'rgba(255,150,60,.35)');dot(-.7,-13.6,4.1,K.line);dot(-.7,-13.6,3.4,RED);dot(-1.8,-14.8,1.1,'#ff9a5a');
  line('M3-9C5.4-9 5.8-11.4 4.4-12.4',K.line,2.4);line('M3-9C5.4-9 5.8-11.4 4.4-12.4',GOLD,1.4);dot(4.2,-12.8,1,GOLD);
  line('M-5.6-6.4C-2-8.8 2.4-8.6 5.6-6',K.line,2.2);line('M-5.6-6.4C-2-8.8 2.4-8.6 5.6-6',GOLD,1.3);
  g.rotate(0);line('M-5.6-1C-4.6 3-2.6 5.6 .6 6.8',K.line,4.4);line('M-5.6-1C-4.6 3-2.6 5.6 .6 6.8',GOLD,3.2);line('M-5.6-1C-4.6 3-2.6 5.6 .6 6.8',BLUE,1.1);dot(.8,6.8,1.3,RED);
  g.restore();
  if(sleep){for(const[x,y,k]of[[26,-26,1],[30,-32,1.4]])line(`M${x} ${y}h${2.6*k}l${-2.6*k} ${2.6*k}h${2.6*k}`,'#fff',.9);}
  g.restore();};
 const antes=(sx,sy,z,face,o={})=>{const g=dr.ctx;g.save();g.translate(sx,sy);g.scale(z*face,z);
  const t=o.t??.3,walk=o.walk!=null,run=!!o.run,sleep=!!o.sleep,bite=!!o.bite,ph=t*TAU;
  E(1,.3,19,4,'rgba(40,25,5,.32)');
  const drop=sleep?7:run?1:0,bob=walk?-Math.abs(Math.sin(ph))*.8:run?-1.5:0;
  const HIND={x:-11,y:-13.5,up:6.6,low:7,w0:4.6,w1:2.3,w2:1.9,toe:2.4,foot:0,pad:true},FORE={x:8.5,y:-15,up:7.6,low:7.8,w0:4.6,w1:2.8,w2:2.4,toe:2.8,foot:.6,pad:true};
  const legs=far=>{[[HIND,far?.5:0],[FORE,far?.75:.25]].forEach(([L,p],i)=>{let fx=(far?[2,-2]:[-1,1.6])[i],fy=0;
     if(walk)[fx,fy]=paw(t+p,4,2.8,.62);if(run)[fx,fy]=paw(t+p*.4+(i?.5:0),8,5,.45);if(bite&&i===1&&!far){fx=8;fy=-9;}
     if(sleep){fx=i===0?5:6;fy=0;}
     const off=far?3:0,y=fy-(far?1.6:0),X=L.x+off+L.foot+fx,hy=L.y+bob+drop,bend=i===0?1:-1,col=far?K.far:K.body;
     leg(L.x+off,hy,X,y,bend,L,col,K.far,K.line);leg(L.x+off,hy,X,y,bend,L,col,far?K.line:K.dark);
     if(!far&&!sleep){claws(X+1.2,y);
       if(i===1){const bx=X-1.6,by=y-4.4;line(`M${bx-2} ${by}L${bx+2.4} ${by-.4}`,K.line,3.4);line(`M${bx-2} ${by}L${bx+2.4} ${by-.4}`,GOLD,2.3);dot(bx+.2,by-.2,.8,BLUE);}}});};
  legs(true);
  g.save();g.translate(0,bob+drop);
  // cauda com ponta de fogo
  const tl=sleep?'M-15-15C-22-12-24-6-19-4':'M-15-19C-25-18-27-26-22-31C-20-33-18-32-18-30';line(tl,K.line,3.8);line(tl,K.body,2.4);
  if(!sleep){flame(-18.4,-30.4,-.5,8,2.6,ph+1);flame(-18.4,-30.4,.3,6,2,ph+3);}else flame(-19,-4,-.3,6,2,ph);
  // corpo: ancas, barriga fina e ombro enorme
  const TR='M-16-19C-15-24-9-24-5-21C-1-20 2-23 6-27C12-30 18-25 17-18C16-11 11-7 6-8C3-9 1-12-3-12C-6-11-9-8-13-9C-17-11-17-16-16-19Z';
  line(TR,K.line,1.4);fill(TR,K.body);
  clipped(TR,()=>{E(9,-9,10,4,K.belly);E(-10,-22.5,8,2.4,K.light);E(9,-26,6,3,K.light);E(-11,-15,5.6,6,'rgba(255,190,110,.2)');E(9.5,-17,5,7,'rgba(255,190,110,.2)');
    line('M-15-13C-9-9-5-13-7-20M2-12C0-18 3-23 8-25M15-15C12-11 8-11 5-13',"rgba(70,16,6,.55)",.8);
    line('M-8-23L-6-18M-4-22L-2.4-17.4M0-22L1.2-18','#5a140a',1.3);});
  g.restore();
  legs(false);
  g.save();g.translate(0,bob+drop*1.3);
  g.translate(run?2:0,run?2:sleep?2:0);
  // juba de fogo (atrás da cabeça)
  const hx=17,hy=-26;
  if(!sleep){[[-1.75,12,3.4],[-2.2,15,3.8],[-2.65,17,4],[-3.1,16,4],[2.65,14,3.6],[2.15,11,3.2]].forEach(([a,l,w],i)=>flame(hx-2,hy+1,a,l,w,ph*2+i*1.7));
     [[-1.95,9,2.6],[-2.45,11,3],[-2.9,11,3],[2.85,9,2.6]].forEach(([a,l,w],i)=>flame(hx-1,hy+1,a,l,w,ph*2+i*2.3+2));}
  else [[-2.4,8,3],[-3,9,3],[2.7,8,2.6]].forEach(([a,l,w],i)=>flame(hx-2,hy+1,a,l,w,ph+i));
  g.translate(hx,hy);g.rotate(bite?-.18:sleep?.22:run?.08:0);
  const jaw=bite?.75:sleep?0:run?.5:.28;
  g.save();g.translate(1,2);g.rotate(jaw);const J='M-2 .4L10 .8C10 3.6 7 5.4 3 5.2C0 5-2 3.4-2 .4Z';line(J,K.line,1.3);fill(J,K.belly);
  if(jaw>.1){for(const x of[8.4,5.8])fill(`M${x-.9} 1l.9-2.8 .9 2.8z`,'#fff');}g.restore();
  if(jaw>.1){fill('M0 2L10 1.6L5 6Z','#6a0f0a');fill('M3 4C5 3 7.4 3.4 8.6 4.4C6.6 5.6 4 5.6 3 4Z','#d8564a');}
  const ear=(x,col)=>{const d=`M${x-2.4}-5C${x-3.6}-8 ${x-2.6}-10.6 ${x-.6}-10.8C${x+1}-10 ${x+2}-8 ${x+1.8}-5.6Z`;line(d,K.line,1.3);fill(d,col);};
  ear(-.5,K.far);
  const H='M-6-1C-6.4-6-2.4-8.4 2-7.8C5-7.4 6.4-6 7.6-4.4C10-4.2 11.8-2.6 12 0C12 1.8 10.6 2.8 8.4 2.8C6 3.6 2 3.6-1 4.2C-4 3.8-5.8 2-6-1Z';
  line(H,K.line,1.5);fill(H,K.body);clipped(H,()=>{E(8.6,2.2,5,2.6,K.belly);E(-.6,-7.6,5,1.8,K.light);E(1,3.4,5,1.6,K.belly);line('M-5-2L-1.6-1M-5 .6L-2 1M-4.4 3L-2 2.6','#5a140a',.8);});
  fill('M9.6-3.4C10.8-3.6 12-2.8 11.8-1.8C11-1.2 10-1.6 9.6-2.4Z','#4a1208');line('M10.4-1.6L10 .6M10 .6C9 1.6 7 1.8 5.6 1.4',K.line,.7);
  if(jaw>.1){for(const x of[9.2,6.6]){const d=`M${x-1} 2.2l1 3.4 1-3.6z`;line(d,K.line,.5);fill(d,'#fff');}}
  for(const[x,y]of[[8.2,-.4],[9.6,.4],[7.4,.6]])dot(x,y,.28,K.dark);
  if(sleep)line('M1-2.6C2-1.8 3.6-1.8 4.6-2.6',K.line,.9);else{fill('M.6-3.6C2-4.6 4.4-4 5.2-2.2C3.6-1.4 1.6-1.8.6-3.6Z','#160500');dot(3.1,-2.8,.95,'#ffd21f');dot(3.1,-2.8,2.1,'rgba(255,190,40,.4)');E(3.2,-2.8,.22,.8,'#160500');}
  line('M-.6-5.6C1.6-5.2 3.6-4.4 6-2.8',K.line,1.5);
  ear(1.8,K.body);
  // coroa: disco solar com a cobra
  line('M-4.8-9.6C-6.8-13-5.6-18-2-18.4M3.4-9.6C5.8-13 4.6-18 .8-18.4',K.line,2.4);line('M-4.8-9.6C-6.8-13-5.6-18-2-18.4M3.4-9.6C5.8-13 4.6-18 .8-18.4',GOLD,1.4);
  dot(-.7,-13.6,5.4,'rgba(255,150,60,.35)');dot(-.7,-13.6,4.1,K.line);dot(-.7,-13.6,3.4,RED);dot(-1.8,-14.8,1.1,'#ff9a5a');
  line('M3-9C5.4-9 5.8-11.4 4.4-12.4',K.line,2.4);line('M3-9C5.4-9 5.8-11.4 4.4-12.4',GOLD,1.4);dot(4.2,-12.8,1,GOLD);
  line('M-5.6-6.4C-2-8.8 2.4-8.6 5.6-6',K.line,2.2);line('M-5.6-6.4C-2-8.8 2.4-8.6 5.6-6',GOLD,1.3);
  g.rotate(0);line('M-5.6-1C-4.6 3-2.6 5.6 .6 6.8',K.line,4.4);line('M-5.6-1C-4.6 3-2.6 5.6 .6 6.8',GOLD,3.2);line('M-5.6-1C-4.6 3-2.6 5.6 .6 6.8',BLUE,1.1);dot(.8,6.8,1.3,RED);
  g.restore();
  if(sleep){for(const[x,y,k]of[[26,-26,1],[30,-32,1.4]])line(`M${x} ${y}h${2.6*k}l${-2.6*k} ${2.6*k}h${2.6*k}`,'#fff',.9);}
  g.restore();};
 const c=document.createElement('canvas');c.width=1400;c.height=1500;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,c.width,c.height);
 const title=(t,x,y,s=24)=>{g.fillStyle='#fff';g.font=`bold ${s}px sans-serif`;g.fillText(t,x,y);};
 const view0=(z)=>{clear();cam.zoom=z;cam.x=0;cam.y=C0*32;G.time=1.3;re.render();};
 const grab=(x,y,w,h)=>{const d=dr.canvas.width/view.w;g.drawImage(dr.canvas,(view.w/2-w/2)*d,(view.h/2-h/2)*d,w*d,h*d,x,y,w,h);};
 title('1. Antes (junções coladas)',16,32);title('2. Agora (junções corrigidas)',718,32);
 view0(2);antes(view.w/2,view.h/2+175,8.6,1,{});grab(2,48,696,440);
 view0(2);nova(view.w/2,view.h/2+175,8.6,1,{});grab(702,48,696,440);
 title('Poses',16,526);
 [['Andando',{walk:1,t:.2}],['Correndo',{run:1,t:.45}],['Atacando',{bite:1,t:.6}],['Dormindo (cerveja vermelha)',{sleep:1}]].forEach(([n,o],i)=>{view0(2);nova(view.w/2-12,view.h/2+108,4.9,1,o);grab(i*350+2,540,346,310);title(n,i*350+12,566,17);});
 title('Tamanho de jogo (ampliado 1,4x): corrigida, com torre e Lanceiros',16,892);
 clear();cam.zoom=1.4;cam.x=0;cam.y=C0*32-50;G.age=[4,4];G.time=1.3;const cx=C0,cy=C0;
 const tw=en.addBuilding('tower',cx-5,cy+2,0,1);tw.era=4;re.render();re.render();
 const mk=(t,x,y,f,tm)=>{const u=en.addUnit(t,cx+x,cy+y,tm);Object.assign(u,{face:f,stance:'none'});return u;};
 G.units.length=0;const us=[mk('soldier',3.2,-6,-1,0),mk('soldier',4.4,-5.2,-1,0),mk('soldier',5.6,-4.4,-1,0)];G.units.length=0;
 let p=cm.worldToScreen(cx-2.2,cy+1.8);p=cm.worldToScreen(cx+1.4,cy-1.8);nova(p[0],p[1],cam.zoom*3.2,1,{});us.forEach(u=>sp.drawUnit(u));
 const d=dr.canvas.width/view.w;g.drawImage(dr.canvas,(view.w/2-698)*d,(view.h/2-300)*d,1396*d,590*d,2,908,1396,590);
 return c.toDataURL('image/png');});
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
