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
 const X=()=>dr.ctx;const el=(x,y,rx,ry,c,rot=0)=>{const g=X();g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fillStyle=c;g.fill();};
 const C={line:'#2a1f16',hip:'#8b7684',hipL:'#a99aa6',hipB:'#c4a7a6',hipF:'#5d4e59',lion:'#cf9f58',lionL:'#e6c283',lionB:'#f0dcb2',lionF:'#86612f',mane:'#6a3f1c',maneL:'#96622c',croc:'#5f7a3c',crocL:'#87a356',crocD:'#3f5328',belly:'#d8cf94',gold:'#f0bf3e',blue:'#2f6f9f'};
 const TRUNK='M-17-20C-15-28-6-29-1-25C3-27 9-29 13-24C17-19 17-12 12-9C8-6 4-8 1-8C-3-5-12-5-16-9C-19-12-19-16-17-20Z';
 const MANE='M2-22C3-31 9-35 15-33C18-36 22-33 22-29C26-28 25-23 23-21C26-17 22-13 19-13C19-8 14-6 12-10C8-8 4-11 6-15C2-16 1-19 2-22Z';
 const UP='M-3-6C1-9 4-10 6-9C7-11 10-11 11-8C16-7 22-6 27-5.5C30-5.6 31-3.4 30-1.6C29-.4 27-.6 26-1L8 .6C3 2-2 2-4-1Z';
 const LOW='M-2 .6L8 1.6L26 1.2C28 1.2 29 2.6 27.6 3.8C22 6.4 14 7.4 7 7C2 7-2 5-3 2.6Z';
 // pose: {walk:fase|null, jaw:0..1 (boca), head:inclinação, swallow:bool}
 const ammit=(sx,sy,scale,face,o={})=>{const g=X();g.save();g.translate(sx,sy);g.scale(scale*face,scale);
  el(0,0,21,4.6,'rgba(40,25,5,.30)');
  const walk=o.walk!=null,t=walk?o.walk:0,bob=walk?-Math.abs(Math.sin(t*TAU))*.7:0;
  const HIND={x:-11,y:-13,up:6,low:6.4,w0:4.4,w1:2.9,w2:2.5,toe:1.6,foot:0},FORE={x:8,y:-14,up:7,low:7.4,w0:3.8,w1:2.4,w2:2,toe:2.4,foot:1,pad:true};
  const legs=far=>{[[HIND,far?.5:0],[FORE,far?.75:.25]].forEach(([L,ph],i)=>{const[fx,fy]=walk?paw(t+ph,3.4,2.6,.62):[(far?[.9,-.6]:[-.6,.5])[i],0];const off=far?2.6:0,y=fy-(far?1.4:0),h=i===0;
     const col=h?(far?C.hipF:C.hip):(far?C.lionF:C.lion),foot=h?(far?C.hipF:C.hipL):C.mane;
     leg(L.x+off,L.y+bob,L.x+off+L.foot+fx,y,h?1:-1,L,col,foot,C.line);leg(L.x+off,L.y+bob,L.x+off+L.foot+fx,y,h?1:-1,L,col,foot);
     if(h){for(let k=0;k<3;k++)el(L.x+off+fx-1.6+k*1.9,y-.6,.75,.6,'#e9dcc4');}
     else for(let k=0;k<3;k++){const cx=L.x+off+L.foot+fx+1.6+k*1.1;line(`M${cx} ${y-1}l1.3 .9`,'#f4ead2',.55);}});};
  legs(true);
  g.save();g.translate(0,bob);
  line('M-17-19C-21-18-21-13-22-10',C.line,2.6);line('M-17-19C-21-18-21-13-22-10',C.hip,1.5);el(-22.2,-9,1.3,1.9,C.hipF);
  line(TRUNK,C.line,1.3);fill(TRUNK,C.lion);
  clipped(TRUNK,()=>{                    // traseira de hipopótamo, frente de leão
    fill('M-22-32L-1-32C-4-24 2-16-2-4L-22-4Z',C.hip);el(-11,-23.5,6.5,3,C.hipL);el(-10,-7,10,3.4,C.hipB);
    line('M-13-9C-17-13-16-20-10-22M-4-24C-1-19-1-12-4-8','rgba(50,35,45,.45)',.7);
    el(7,-24,7,2.4,C.lionL);el(8,-8,8,3,C.lionB);el(8,-15,3.2,5,'rgba(255,236,190,.22)');});
  g.restore();
  legs(false);
  g.save();g.translate(0,bob);
  line(MANE,C.line,1.4);fill(MANE,C.mane);
  line('M9-31C10-29 10-28 9-26M15-31C15-29 14-28 13-27M7-24C8-22 9-21 11-21M6-18C8-18 9-17 10-16',C.maneL,1.2);
  // colar egípcio
  line('M6-13C10-7 17-9 21-16',C.line,5);line('M6-13C10-7 17-9 21-16',C.gold,3.6);line('M7.4-12.2C11-8 16-9.6 19.6-15',C.blue,1.3);
  // cabeça de crocodilo
  g.translate(17,-23+(o.head||0)*4);g.rotate(o.head||0);
  const jaw=o.jaw||0;
  g.save();g.translate(-1,.8);g.rotate(jaw*.55);g.translate(1,-.8);
  line(LOW,C.line,1.2);fill(LOW,C.belly);clipped(LOW,()=>{fill('M-6 3L32 1.6L32 9L-6 9Z',C.crocD);el(9,3,12,1.8,C.belly);});
  if(jaw>.1){fill('M0 1.2L24 1.4C18 4 6 4.4 0 3Z','#8e2a27');for(let x=7;x<27;x+=3.1)fill(`M${x} 1.7l1.1-2.4 1.1 2.4z`,'#f6efda');}
  g.restore();
  if(jaw>.1){fill('M0 0L26-1.4L8 2.4Z','#5e1a1a');for(let x=8;x<28;x+=3.1)fill(`M${x} -.9l1.1 2.6 1.1-2.6z`,'#f6efda');}
  line(UP,C.line,1.2);fill(UP,C.croc);
  clipped(UP,()=>{el(8,-9,12,2.6,C.crocL);el(14,.6,20,1.4,C.belly);line('M12-6.4l2 1.2M16-5.8l2 1.2M20-5.4l2 1.2M24-5l2 1.2M2-5l2.4 1.6M0-2l2.4 1.4',C.crocD,.8);});
  el(28,-4,1,.7,C.crocD);
  if(!jaw)for(let x=10;x<27;x+=3.4)fill(`M${x} .2l.9 1.9 .9-2z`,'#f6efda');
  el(8.4,-8.4,2.7,2.2,C.line);el(8.4,-8.4,2.1,1.6,C.crocL);el(8.8,-8.4,1.25,1.15,'#ffc21f');el(9,-8.4,.42,1.1,'#160c04');
  line('M5.6-10.4C8-12 10.6-11.4 12-9.6',C.line,1);
  fill('M-4-8C-6-13-1-14 1-9Z',C.lion);line('M-4-8C-6-13-1-14 1-9',C.line,.8);
  g.restore();
  if(o.swallow){const k=(o.swallow);const x=17+Math.cos(o.head||0)*24,y=-23+(o.head||0)*4+Math.sin(o.head||0)*24;
    // soldado preso entre as mandíbulas: só as pernas de fora
    g.save();g.translate(x+1,y+2+bob);g.rotate(.5);line('M0 0L6 3L7 7M0 0L5-1.6L9 .4',C.line,3);line('M0 0L6 3L7 7M0 0L5-1.6L9 .4','#2f6fd6',1.8);el(7.2,7.4,1.8,1.1,'#3a2a18');el(9.4,.6,1.8,1.1,'#3a2a18');g.restore();}
  g.restore();};
 const S=(wx,wy)=>cm.worldToScreen(wx,wy);
 const view0=(z)=>{clear();cam.zoom=z;cam.x=0;cam.y=C0*32;G.time=1.3;re.render();};
 const c=document.createElement('canvas');c.width=1400;c.height=1330;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,c.width,c.height);
 const title=(t,x,y,s=24)=>{g.fillStyle='#fff';g.font=`bold ${s}px sans-serif`;g.fillText(t,x,y);};
 const grab=(x,y,w,h)=>{const d=dr.canvas.width/view.w,cx=view.w/2,cy=view.h/2;g.drawImage(dr.canvas,(cx-w/2)*d,(cy-h/2)*d,w*d,h*d,x,y,w,h);};
 const K=1.5;
 title('Ammit, a Devoradora: proposta de desenho (de perto)',16,32);
 view0(3);ammit(view.w/2-40,view.h/2+90,3*K,1,{head:.04,jaw:.55});grab(2,48,696,480);
 view0(3);ammit(view.w/2+40,view.h/2+90,3*K,-1,{});grab(702,48,696,480);
 title('Poses',16,566);
 [['Andando',{walk:.1}],['Andando',{walk:.6}],['Mordendo',{jaw:1,head:-.14}],['Engolindo',{jaw:.6,head:-.3,swallow:1}]].forEach(([n,o],i)=>{view0(2);ammit(view.w/2-18,view.h/2+62,2*K,1,o);grab(i*350+2,580,346,290);title(n,i*350+14,606,18);});
 title('Em tamanho de jogo, com Lanceiros, Arqueiros e um elefante de guerra para comparar',16,912);
 view0(1.4);const cx=C0,cy=C0;const mk=(t,x,y,f)=>{const u=en.addUnit(t,cx+x,cy+y,0);Object.assign(u,{face:f,stance:'none'});return u;};
 G.units.length=0;const us=[mk('soldier',.6,-3.2,-1),mk('soldier',1.8,-2.4,-1),mk('soldier',3,-1.6,-1),mk('archer',2.4,-4.4,-1),mk('archer',4.2,-2.8,-1),mk('warelephant',-4.4,2.6,1)];G.units.length=0;
 G.age=[4,4];const d0=S(cx-.6,cy+.6);ammit(d0[0],d0[1],1.4*2.4,1,{head:.05,jaw:.4});us.forEach(u=>sp.drawUnit(u));grab(2,926,1396,400);
 return c.toDataURL('image/png');});
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
