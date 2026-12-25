// Expansão egípcia (só no modo "Debug expansão", js/egito.js): desenho das 5 tropas, dos 2 chefões e das pirâmides.
// Cada pose vira um quadro em cache (o contorno único dos chefões é caro demais para montar a cada quadro).
import { G, cam, view } from '../state.js';
import * as dr from './draw.js';
import { fill, line, clipped, at, leg, paw, dot, TAU } from './fauna-art.js';
import { part, stick, TORSO, humanLeg, stride, arm, face, slash, bow, OUT as INK, SKIN, GOLD as OURO, setNear } from './units-art.js';
import { worldToScreen } from '../camera.js';

const art_ammit = (() => {
 const X=()=>dr.ctx;const el=(x,y,rx,ry,c,rot=0)=>{const g=X();g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fillStyle=c;g.fill();};
 const C={line:'#2a1f16',hip:'#8b7684',hipL:'#a99aa6',hipB:'#c4a7a6',hipF:'#5d4e59',lion:'#cf9f58',lionL:'#e6c283',lionB:'#f0dcb2',lionF:'#86612f',mane:'#6a3f1c',maneL:'#96622c',croc:'#5f7a3c',crocL:'#87a356',crocD:'#3f5328',belly:'#d8cf94',gold:'#f0bf3e',blue:'#2f6f9f'};
 const TRUNK='M-17-20C-15-28-6-29-1-25C3-27 9-29 13-24C17-19 17-12 12-9C8-6 4-8 1-8C-3-5-12-5-16-9C-19-12-19-16-17-20Z';
 const MANE='M2-22C3-31 9-35 15-33C18-36 22-33 22-29C26-28 25-23 23-21C26-17 22-13 19-13C19-8 14-6 12-10C8-8 4-11 6-15C2-16 1-19 2-22Z';
 const UP='M-3-6C1-9 4-10 6-9C7-11 10-11 11-8C16-7 22-6 27-5.5C30-5.6 31-3.4 30-1.6C29-.4 27-.6 26-1L8 .6C3 2-2 2-4-1Z';
 const LOW='M-2 .6L8 1.6L26 1.2C28 1.2 29 2.6 27.6 3.8C22 6.4 14 7.4 7 7C2 7-2 5-3 2.6Z';
 // pose: {walk:fase|null, jaw:0..1 (boca), head:inclinação, swallow:bool}
 const layers=[];
 const layer=fn=>{const main=dr.ctx,cv=document.createElement('canvas');cv.width=main.canvas.width;cv.height=main.canvas.height;const c2=cv.getContext('2d');c2.setTransform(main.getTransform());dr.setContext(c2);fn();dr.setContext(main);return cv;};
 const stamp=(cv,color)=>{const main=dr.ctx,M=main.getTransform(),px=Math.max(1,Math.hypot(M.a,M.b)*.65);const t=document.createElement('canvas');t.width=cv.width;t.height=cv.height;const x=t.getContext('2d');x.drawImage(cv,0,0);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,t.width,t.height);
   main.save();main.setTransform(1,0,0,1,0,0);for(let k=0;k<24;k++)main.drawImage(t,Math.cos(k/24*Math.PI*2)*px,Math.sin(k/24*Math.PI*2)*px);main.drawImage(cv,0,0);main.restore();};
 const atop=fn=>{const g=dr.ctx;g.save();g.globalCompositeOperation='source-atop';fn();g.restore();};
 const ammit=(sx,sy,scale,face,o={})=>{let g=X();g.save();g.translate(sx,sy);g.scale(scale*face,scale);
  el(0,0,21,4.6,'rgba(40,25,5,.30)');
  const walk=o.walk!=null,t=walk?o.walk:0,bob=walk?-Math.abs(Math.sin(t*TAU))*.7:0;
  const HIND={x:-11,y:-13,up:6,low:6.4,w0:4.4,w1:2.9,w2:2.5,toe:1.6,foot:0},FORE={x:8,y:-14,up:7,low:7.4,w0:3.8,w1:2.4,w2:2,toe:2.4,foot:1,pad:true};
  const legs=far=>{[[HIND,far?.5:0],[FORE,far?.75:.25]].forEach(([L,ph],i)=>{const[fx,fy]=walk?paw(t+ph,3.4,2.6,.62):[(far?[.9,-.6]:[-.6,.5])[i],0];const off=far?2.6:0,y=fy-(far?1.4:0),h=i===0;
     const col=h?(far?C.hipF:C.hip):(far?C.lionF:C.lion),foot=h?(far?C.hipF:C.hipL):C.mane;
     leg(L.x+off,L.y+bob,L.x+off+L.foot+fx,y,h?1:-1,L,col,h?foot:col);});};
  const toes=far=>{[[HIND,far?.5:0],[FORE,far?.75:.25]].forEach(([L,ph],i)=>{const[fx,fy]=walk?paw(t+ph,3.4,2.6,.62):[(far?[.9,-.6]:[-.6,.5])[i],0];const off=far?2.6:0,y=fy-(far?1.4:0);
     if(i===0)for(let k=0;k<3;k++)el(L.x+off+fx-1.6+k*1.9,y-.6,.75,.6,'#e9dcc4');else for(let k=0;k<3;k++){const cx=L.x+off+L.foot+fx+1.6+k*1.1;line(`M${cx} ${y-1}l1.3 .9`,'#f4ead2',.55);}});};
  stamp(layer(()=>legs(true)),C.line);toes(true);
  const jaw=o.jaw||0;
  const head=fn=>{const c=X();c.save();c.translate(0,bob);c.translate(17,-23+(o.head||0)*4);c.rotate(o.head||0);fn(c);c.restore();};
  const low=(c,fn)=>{c.save();c.translate(-1,.8);c.rotate(jaw*.55);c.translate(1,-.8);fn();c.restore();};
  stamp(layer(()=>{
   const on=fn=>{const c=X();c.save();c.translate(0,bob);fn();c.restore();};
   on(()=>{line('M-16-19C-21-18-21-13-22-10',C.hip,2.4);el(-22.2,-9,1.7,2.3,C.hipF);fill(TRUNK,C.lion);
     clipped(TRUNK,()=>{const c=X(),gr=c.createLinearGradient(-9,0,4,0);gr.addColorStop(0,C.hip);gr.addColorStop(1,C.lion);c.fillStyle=gr;c.fillRect(-24,-32,32,30);
       el(-11,-23.5,6.5,3,C.hipL);el(-10,-7,10,3.4,C.hipB);el(7,-24,7,2.4,C.lionL);el(8,-8,8,3,C.lionB);});});
   legs(false);
   on(()=>{atop(()=>{line('M-7-19C-4-16-4-12-7-9','rgba(50,35,45,.25)',.8);line('M4-10C3-14 5-19 9-20','rgba(70,45,20,.32)',.8);});
     fill(MANE,C.mane);
     line('M9-31C10-29 10-28 9-26M15-31C15-29 14-28 13-27M7-24C8-22 9-21 11-21M6-18C8-18 9-17 10-16',C.maneL,1.2);
     atop(()=>{line('M5-14C10-7 17-9 22-17',C.gold,3.6);line('M7.4-12.2C11-8 16-9.6 19.6-15',C.blue,1.3);});});
   head(c=>{low(c,()=>{fill(LOW,C.belly);clipped(LOW,()=>{fill('M-6 3L32 1.6L32 9L-6 9Z',C.crocD);el(9,3,12,1.8,C.belly);});if(jaw>.1)fill('M0 1.2L24 1.4C18 4 6 4.4 0 3Z','#8e2a27');});
     if(jaw>.1)fill('M0 0L26-1.4L8 2.4Z','#5e1a1a');fill(UP,C.croc);
     clipped(UP,()=>{el(8,-9,12,2.6,C.crocL);el(14,.6,20,1.4,C.belly);});
     fill('M-4-8C-6-13-1-14 1-9Z',C.lion);});
  }),C.line);
  toes(false);
  head(c=>{low(c,()=>{if(jaw>.1){line('M0 1.2L24 1.4',C.line,.6);for(let x=7;x<27;x+=3.1)fill(`M${x} 1.7l1.1-2.4 1.1 2.4z`,'#f6efda');}});
   if(jaw>.1){line('M1 0L26-1.2',C.line,.7);for(let x=8;x<28;x+=3.1)fill(`M${x} -.9l1.1 2.6 1.1-2.6z`,'#f6efda');}else line('M0 .5L27-.9',C.line,.8);
   line('M12-6.4l2 1.2M16-5.8l2 1.2M20-5.4l2 1.2M24-5l2 1.2M2-5l2.4 1.6M0-2l2.4 1.4',C.crocD,.8);
   el(28,-4,1,.7,C.crocD);
   if(!jaw)for(let x=10;x<27;x+=3.4)fill(`M${x} .2l.9 1.9 .9-2z`,'#f6efda');
   el(8.4,-8.4,2.7,2.2,C.line);el(8.4,-8.4,2.1,1.6,C.crocL);el(8.8,-8.4,1.25,1.15,'#ffc21f');el(9,-8.4,.42,1.1,'#160c04');
   line('M5.6-10.4C8-12 10.6-11.4 12-9.6',C.line,1);line('M-3-9.6C-4-11.6-2-12.6-.4-10.6',C.line,.6);});
  if(o.swallow){const k=(o.swallow);const x=17+Math.cos(o.head||0)*24,y=-23+(o.head||0)*4+Math.sin(o.head||0)*24;
    // soldado preso entre as mandíbulas: só as pernas de fora
    g.save();g.translate(x+1,y+2+bob);g.rotate(.5);line('M0 0L6 3L7 7M0 0L5-1.6L9 .4',C.line,3);line('M0 0L6 3L7 7M0 0L5-1.6L9 .4','#2f6fd6',1.8);el(7.2,7.4,1.8,1.1,'#3a2a18');el(9.4,.6,1.8,1.1,'#3a2a18');g.restore();}
  g.restore();};
 return ammit;
})();

const art_guarda = (() => {
 const OUT=INK,GOLD=OURO;
 const TAN='#c98e5f',TAN_D='#a26d44',LINEN='#f2ead6',LINEN_D='#cbbd9a',BRONZE='#d9a344',BRONZE_L='#f6d489';
 const TEAM=['#2f6fd6','#c23b32'];
 const E=(x,y,rx,ry,c)=>{const g=dr.ctx;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=c;g.fill();};
 // khopesh: origem = punho; a lâmina sobe e curva em foice
 const khopesh=()=>{stick(0,2.2,0,-1,1.1,'#6e4a2c');stick(-1.3,-1,1.3,-1,.9,GOLD);
   part('M-.8-1.4L-.9-5.6C-.8-8.4 1-11.4 4.4-12.2C6.4-12.6 7.6-11.4 7.4-9.6C6.4-10.6 4.8-10.6 3.6-9.8C1.8-8.6 1-7 .9-5.2L.9-1.4Z',BRONZE,()=>line('M-.3-2L-.4-5.6C-.2-8 1.4-10.6 4.4-11.5',BRONZE_L,.6),.8);};
 const shield=c=>{const d='M-4.4 6L-4.4-4C-4.4-8.6-2.4-10.6 0-10.6C2.4-10.6 4.4-8.6 4.4-4L4.4 6Z';part(d,c,()=>{fill('M0-11L5-11L5 7L0 7Z','rgba(0,0,0,.2)');line('M-4.4-3.6L4.4-3.6M-4.4 3L4.4 3',LINEN,1);E(0,-.3,1.7,1.7,GOLD);E(-.4,-.7,.6,.6,BRONZE_L);},1.1);};
 const nemes=c=>{part('M-2-3.8C-.6-5.4 2.4-5.2 3.6-2.6L3-1.8C1.6-2.6.4-2.4-.4-1.4C-1 0-.6 2.4.4 4.6C-1.4 5.6-3.8 5.2-5 3.8C-3.6 2.4-4.4-.2-3.8-1.8C-3.4-2.8-2.8-3.4-2-3.8Z',LINEN,()=>{line('M-6-2L2-6M-6.4.6L3.6-4.4M-6 3L0-.2M-5 5.4L1 2.4',c,1.1);},.95);
   line('M-2.6-3.1C-.4-4.2 2-3.8 3.5-2.4',GOLD,.9);dot(3.4,-3,.7,GOLD);};
 const guard=(o,color)=>{const u={id:0,walking:!!o.walk};const g0=G.time;if(o.walk!=null)G.time=o.walk/2.07;else G.time=1.2;const g=stride(u);G.time=g0;
   const v=o.blow||0,lunge=Math.max(0,v)*2.2;if(v){g.f=[1.5+lunge*1.1,0];g.n=[-1.1-Math.abs(v)*1.6,0];g.y+=Math.max(0,v)*.7;}
   E(0,.3,6.5,1.9,'rgba(40,25,5,.3)');
   humanLeg(true,g,TAN_D,'#6e4a2c');humanLeg(false,g,TAN,'#8a5e38');
   at(lunge,g.y,(o.walk!=null?.05:0)+v*.13,()=>{
     const pull=o.pull||0,sx=pull?11.8:8-Math.max(0,v)*.6,sy=pull?-6:-2.6;
     arm(3.4,-7.8,sx-1,sy,1,TAN_D,TAN_D);
     part(TORSO,TAN,()=>{E(2.4,-5.4,2,3.4,'rgba(120,70,40,.28)');line('M.6-6.2C1.8-5.4 3-5.4 4-6',TAN_D,.55);line('M1-4.6L1-2',TAN_D,.5);});
     part('M-3.8-2L4-2.2C4.8 0 5.4 2 5.8 4.2C2.6 5.2-2 5.2-5 4.2C-4.8 2-4.4 0-3.8-2Z',LINEN,()=>{line('M-2.6-1L-3.6 5M-.6-1L-1 5.4M3-1L4.2 5',LINEN_D,.6);});
     part('M.4-1.6L3.2-1.6L4 5.4L.2 5.6Z',color,()=>line('M.4 4.4L4 4.2',GOLD,1),.8);
     line('M-3.8-1.8L4.1-2',OUT,2.2);line('M-3.8-1.8L4.1-2',GOLD,1.3);
     part('M-3.2-8.8C-1.6-6.2 2.2-5.8 4.2-8.6C3.4-9.6 2.2-10 .4-10C-1.4-10-2.6-9.6-3.2-8.8Z',GOLD,()=>line('M-2.6-8.2C-1-6.8 2-6.6 3.6-8.2',color,.9),.8);
     at(.9,-13,v*-.06,()=>{face();nemes(color);});
     at(sx,sy,pull?.5:.04,()=>{dr.ctx.scale(.72,.72);shield(color);});
     const ang=v>0?-.5+2.25*v:v<0?-.22+.75*v:(pull?-1.05:-.85),hx=v>0?-3.4+8*v:v<0?-5-.4*-v:-5,hy=v>0?-13+6.4*v:v<0?-3+9.4*v:-3;
     if(v>0)at(-.6,-7.4,0,()=>slash(.25,20,-1.75,.2));
     at(hx,hy,ang,khopesh);arm(-2.6,-7.6,hx,hy,1,TAN,TAN);
   });};
 const fig=(sx,sy,z,face_,o,color)=>{const g=dr.ctx;g.save();g.translate(sx,sy);g.scale(z*face_,z);guard(o,color);g.restore();};
 return fig;
})();

const art_medjai = (() => {
 const OUT=INK,GOLD=OURO;
 const TAN='#c98e5f',TAN_D='#a26d44',LINEN='#f2ead6',LINEN_D='#cbbd9a',BRONZE='#d9a344',BRONZE_L='#f6d489';
 const TEAM=['#2f6fd6','#c23b32'];
 const E=(x,y,rx,ry,c)=>{const g=dr.ctx;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=c;g.fill();};
  const SK='#8d5a3b',SK_D='#6b4129',HIDE='#b07a42',HIDE_D='#7d5128';
 const quiver=c=>{at(-4.6,-8,-.45,()=>{for(const x of[-1.1,.2,1.4]){stick(x,-3,x,-7,.5,'#e8d2a0');part(`M${x-.9}-6L${x}-8.6L${x+.9}-6Z`,c,null,.5);}part('M-2-3.6L2-3.6L1.4 7L-1.4 7Z',HIDE_D,()=>{line('M-2-1.6L2-1.6M-1.6 4L1.6 4',GOLD,.8);});});};
 const head=c=>{part('M-2.7-.8C-2.6-3-.8-3.9.8-3.8C2.5-3.6 3.3-2.2 3.2-.8L4 .5C4 .9 3.6 1.1 3.2 1.1C3.2 2.5 2.2 3.4 1 3.3C-1.2 3.2-2.8 1.5-2.7-.8Z',SK,()=>E(-1.6,1.4,1.9,2.6,'rgba(60,30,15,.35)'));E(2,-.6,.85,.65,'#f4eee0');dot(2.2,-.6,.5,'#160c04');line('M1.2-1.7C1.8-2 2.4-2 2.9-1.7','#160c04',.55);part('M-2.9-.6C-4-3.6-1.6-5.6 1-5.2C3-4.9 3.8-3.4 3.6-2.2L1.6-2C.6-2.6-.4-1.6-.8-.2C-1 1.4-.2 2.4-.6 3.2C-2 3.4-3.4 2.4-2.9-.6Z','#1d130d');
   line('M-3-2.6C-1-3.8 1.8-3.8 3.6-2.6',c,1.5);dot(-3,-2.5,.9,GOLD);
   part('M-2.2-4C-4.6-6.6-5-9.4-3.6-11C-2-9.2-1.2-6.6-1-4.4Z','#f4eee0',()=>line('M-3.6-10.4L-1.6-4.6','#b9ae95',.6),.7);
   dot(.2,1.6,.9,GOLD);dot(.2,1.6,.4,SK);};
 const guard=(o,color)=>{const u={id:0,walking:!!o.walk};const g0=G.time;if(o.walk!=null)G.time=o.walk/2.07;else G.time=1.2;const g=stride(u);G.time=g0;
   const aim=o.pull!=null,p=o.pull||0;if(aim){g.f=[2.6,0];g.n=[-2.6,0];}
   E(0,.3,6.5,1.9,'rgba(40,25,5,.3)');
   humanLeg(true,g,SK_D,'#5a3b24');humanLeg(false,g,SK,'#6e4a2c');
   at(0,g.y,o.walk!=null?.05:0,()=>{
     quiver(color);
     const bx=aim?9.2:6.2,by=aim?-9.4:-3.6+g.sw*.4,hx=aim?bx-1.6-p*6.6:-4.6+g.sw*1.4,hy=aim?-9.4:-1.4;
     if(!aim)arm(3.4,-7.8,bx-.6,by,1,SK_D,SK_D);
     part(TORSO,SK,()=>{E(2.4,-5.4,2,3.4,'rgba(60,30,15,.3)');});
     line('M-3.6-8.6L3.6-2.4',OUT,2.6);line('M-3.6-8.6L3.6-2.4',color,1.7);
     part('M-3.8-2L4-2.2C4.6-.4 5 1.4 5.2 3L2.2 2.4L.6 4.6L-1.6 2.6L-4.8 3.4C-4.6 1.6-4.2 0-3.8-2Z',HIDE,()=>{for(const[x,y]of[[-2.6,.4],[0,1],[2.6,0],[1.4,2]])E(x,y,.9,.7,HIDE_D);},.95);
     line('M-3.8-1.8L4.1-2',OUT,2.2);line('M-3.8-1.8L4.1-2',color,1.3);
     part('M-3-8.8C-1.6-6.8 2.2-6.4 4-8.6C3-9.6 2-10 .4-10C-1.4-10-2.4-9.6-3-8.8Z',GOLD,null,.8);
     at(.9,-13,0,()=>head(color));
     if(aim){at(bx,by,0,()=>{bow(8.2,p,p>0);if(p>0){stick(-1.6-p*6.6+1.6,0,6-p*3,0,.5,'#e8d2a0');part(`M${6-p*3} -1.1L${8.6-p*3} 0L${6-p*3} 1.1Z`,'#c6ccd3',null,.5);}});arm(3.4,-7.8,bx+.4,by,1,SK_D,SK_D);arm(-2.6,-7.6,hx,hy,1,SK,SK);}
     else{at(bx,by,.12,()=>bow(8.2,0,false));dot(bx,by,1.5,OUT);dot(bx,by,1.15,SK_D);arm(-2.6,-7.6,hx,hy,1,SK,SK);}
   });};
 const fig=(sx,sy,z,face_,o,color)=>{const g=dr.ctx;g.save();g.translate(sx,sy);g.scale(z*face_,z);guard(o,color);g.restore();};
 return fig;
})();

const art_enfaixado = (() => {
 const OUT=INK,GOLD=OURO;
 const TAN='#c98e5f',TAN_D='#a26d44',LINEN='#f2ead6',LINEN_D='#cbbd9a',BRONZE='#d9a344',BRONZE_L='#f6d489';
 const TEAM=['#2f6fd6','#c23b32'];
 const E=(x,y,rx,ry,c)=>{const g=dr.ctx;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=c;g.fill();};
 const W0='#e6dcc0',W1='#c3b28c',W2='#8f7d5c';
 const wraps=(n,y0,y1,x0=-6,x1=7)=>{for(let i=0;i<n;i++){const y=y0+(y1-y0)*i/n;line(`M${x0} ${y+(i%2?1.4:-.2)}L${x1} ${y+(i%2?-.4:1.2)}`,i%3===2?W2:W1,.55);}};
 const strip=(x,y,sw,len,c=W0)=>{const d=`M${x} ${y}C${x-2-sw} ${y+1}${' '}${x-3-sw*2} ${y+len*.6} ${x-4-sw*3} ${y+len}`;line(d,OUT,2);line(d,c,1.1);};
 const limbW=(x0,y0,x1,y1,w)=>{stick(x0,y0,x1,y1,w,W0);const n=4;for(let i=1;i<n;i++){const k=i/n,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k;line(`M${x-w/2} ${y-.3}L${x+w/2} ${y+.5}`,W2,.5);}};
 const mask=c=>{const d='M-3.4-1.6C-3.6-5 -.8-6 1.2-5.4C3.4-4.8 4-2.6 3.8-.6C3.6 1.8 2.6 3.4 1 3.6C-.2 3.6-1 3-1.4 2L-3.8 4.2L-4.8 3.4C-4 2-3.6.4-3.4-1.6Z';
   part(d,GOLD,()=>{for(const y of[-4.2,-2.2,-.2,1.8])line(`M-5 ${y+1.4}L-.6 ${y}`,c,1.1);E(2.6,.8,1.6,2.4,'rgba(130,80,20,.25)');},1);
   line('M-.6-5.6C-.8-3-.6-.4-1.4 2',OUT,.5);
   E(1.9,-1.4,1.25,.85,'#160c04');dot(2.1,-1.4,.5,'#7ff0c8');line('M.4-2.8L3.6-2.6','#2f6f9f',.7);line('M3-1.2L4-.2','#160c04',.55);line('M1.4 1.6L3 1.5','#7a4a18',.55);};
 const blade=()=>{stick(0,1.8,0,-1,1.1,'#6e4a2c');part('M-1-1L-1.1-6L0-8.6L1.1-6L1-1Z','#d9a344',()=>line('M0-7.6L0-1.6','#f6d489',.5),.8);};
 const guard=(o,color)=>{const u={id:0,walking:!!o.walk};const g0=G.time;if(o.walk!=null)G.time=o.walk/2.07;else G.time=1.2;const g=stride(u);G.time=g0;
   if(o.walk!=null){g.n=[g.n[0]*.6,g.n[1]*.4];g.f=[g.f[0]*.6,g.f[1]*.4];}   // arrasta os pés
   const v=o.blow||0,sink=o.rise!=null?(1-o.rise)*17:0;
   E(0,.3,6.5,1.9,'rgba(40,25,5,.3)');
   dr.ctx.save();if(o.rise!=null){dr.ctx.beginPath();dr.ctx.rect(-40,-60,80,60.2);dr.ctx.clip();dr.ctx.translate(0,sink);}
   humanLeg(true,g,W1,W2);humanLeg(false,g,W0,W1);
   for(const[fx,fy,c]of[[g.f[0]+1.2,g.f[1],W2],[g.n[0]-.6,g.n[1],W1]])for(const k of[.25,.55])line(`M${fx*k-1.6} ${g.y+(fy-g.y)*k}l3.2 .9`,c,.6);
   at(0,g.y,.13+v*.16,()=>{
     const sw=o.walk!=null?g.sw*.6:.2,hx=v>0?8.6:v<0?-4:8.4,hy=v>0?-5.4:v<0?-12.6:-6.2+sw;
     strip(-2,-9,sw,9,W1);
     limbW(3.4,-7.8,9+Math.max(0,v),-7.4-sw,2.4);dot(9.4+Math.max(0,v),-7.4-sw,1.4,OUT);dot(9.4+Math.max(0,v),-7.4-sw,1,W1);
     part(TORSO,W0,()=>{E(2.6,-5,2.2,4,'rgba(90,70,40,.25)');wraps(8,-10,-1);E(1.6,-4.4,1,1.6,'#4a3a26');});
     part('M-3.8-2L4-2.2L4.6 2.6L2.6 1.8L1.8 4.4L-.4 2.4L-2.6 4L-4.4 2Z',W0,()=>wraps(4,-2,4),.95);
     line('M-3.8-1.8L4.1-2',OUT,2.2);line('M-3.8-1.8L4.1-2',color,1.3);dot(1.4,-1.9,1.1,GOLD);
     strip(-3.4,-1.6,sw,7,color);
     part('M-3-8.8C-1.6-6.4 2.2-6 4-8.6C3-9.6 2-10 .4-10C-1.4-10-2.4-9.6-3-8.8Z',color,()=>line('M-2.4-8.4C-1-7.2 2-7 3.4-8.4',GOLD,.8),.8);
     at(.9,-13,.08-v*.08,()=>{strip(-3,-1,sw,8);mask(color);});
     if(v>0)at(-.6,-7.4,0,()=>slash(.25,18,-1.2,.5));
     at(hx,hy,v>0?1.7:v<0?-.7:1.0,blade);limbW(-2.6,-7.6,hx,hy,2.6);dot(hx,hy,1.55,OUT);dot(hx,hy,1.15,W0);
   });
   dr.ctx.restore();
   if(o.rise!=null){const n=[[-7,.2,2.6],[-3,1.2,3.2],[2,1.4,3.4],[6,.4,2.8],[0,-.2,4.4]];for(const[x,y,r]of n)E(x,y,r,r*.45,'#b8894f');for(const[x,y]of[[-9,-3],[8,-4],[5,-8],[-6,-7]])dot(x,y,.7,'#b8894f');E(0,.6,4,1.1,'#d9ae70');}
 };
 const fig=(sx,sy,z,face_,o,color)=>{const g=dr.ctx;g.save();g.translate(sx,sy);g.scale(z*face_,z);guard(o,color);g.restore();};
 return fig;
})();

const art_serpopardo = (() => {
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
 const layers=[];
 const layer=fn=>{const main=dr.ctx,cv=document.createElement('canvas');cv.width=main.canvas.width;cv.height=main.canvas.height;const c2=cv.getContext('2d');c2.setTransform(main.getTransform());dr.setContext(c2);fn();dr.setContext(main);return cv;};
 const stamp=(cv,color)=>{const main=dr.ctx,M=main.getTransform(),px=Math.max(1,Math.hypot(M.a,M.b)*.65);const t=document.createElement('canvas');t.width=cv.width;t.height=cv.height;const x=t.getContext('2d');x.drawImage(cv,0,0);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,t.width,t.height);
   main.save();main.setTransform(1,0,0,1,0,0);for(let k=0;k<24;k++)main.drawImage(t,Math.cos(k/24*Math.PI*2)*px,Math.sin(k/24*Math.PI*2)*px);main.drawImage(cv,0,0);main.restore();};
 const atop=fn=>{const g=dr.ctx;g.save();g.globalCompositeOperation='source-atop';fn();g.restore();};
 const serp=(sx,sy,z,face,o,color)=>{const g=dr.ctx;g.save();g.translate(sx,sy);g.scale(z*face,z);
  E(0,.3,13,3,'rgba(40,25,5,.3)');
  const walk=o.walk!=null,t=walk?o.walk:0,bob=walk?-Math.abs(Math.sin(t*TAU))*.6:0;
  const HIND={x:-8,y:-12,up:5.6,low:6,w0:2.9,w1:1.6,w2:1.3,toe:1.8,foot:0},FORE={x:7,y:-12.4,up:6,low:6.2,w0:2.5,w1:1.6,w2:1.35,toe:1.9,foot:.6,pad:true};
  const legs=far=>{[[HIND,far?.5:0],[FORE,far?.75:.25]].forEach(([L,ph],i)=>{const[fx,fy]=walk?paw(t+ph,3.6,2.4,.62):[(far?[1,-.6]:[-.6,.8])[i],0];const off=far?1.8:0,y=fy-(far?1.2:0),b=i===0?1:-1;
     leg(L.x+off,L.y+bob,L.x+off+L.foot+fx,y,b,L,far?C.far:C.body,L.pad?C.spot:'#6b4a24');});};
  stamp(layer(()=>legs(true)),C.line);
  const on=fn=>{const c=dr.ctx;c.save();c.translate(0,bob);fn();c.restore();};
  const P={idle:[[16,-20],[2,-27],[10,-33],.12],coil:[[18,-18],[-8,-30],[4,-29],.25],strike:[[13,-30],[18,-38],[28,-27],.5],walk:[[16,-19],[3,-26],[11,-31],.15]}[o.pose||(walk?'walk':'idle')];
  const sway=walk?Math.sin(t*TAU)*.7:0,end=[P[2][0]+sway,P[2][1]];
  let nk;const jaw=o.pose==='strike'?.55:o.pose==='coil'?.3:0;
  const HEAD='M-3-1C-3-4 0-5.2 2.4-4.4C4.6-3.6 6.4-2.6 7.6-1C8.4.4 7.4 1.6 5.6 1.6L-.6 2.2C-2.4 1.8-3 .6-3-1Z',J='M-1 0L6.4.4C6 2.4 3 3 -.4 2.4Z';
  const ear=(x,col)=>fill(`M${x}-2.6L${x-1}-7L${x+2.6}-3.6Z`,col);
  const head=fn=>on(()=>{const c=dr.ctx;c.translate(end[0],end[1]);c.rotate(P[3]);fn(c);});
  stamp(layer(()=>{
    on(()=>{const tail='M-10-14C-17-14-19-9-18-4C-17.4-1.6-20-.6-21-2.6';line(tail,C.body,2.2);dot(-21,-2.8,1.6,C.spot);
      fill(TRUNK,C.body);clipped(TRUNK,()=>{E(0,-8,13,2.6,C.belly);E(-4,-17.6,7,1.8,C.light);});});
    legs(false);
    on(()=>{atop(()=>{[[-8,-14],[-5,-11.6],[-3,-15.4],[0,-12.6],[3,-15.6],[5.6,-12],[-10,-11],[-8.6,-8],[7.6,-9]].forEach(p=>spot(...p,1));
        line('M-12-9C-13-13-10-17-6-15.6','rgba(74,42,16,.35)',.7);});
      nk=neck([[6.4,-12.4],P[0],P[1],end],5,1.9);nk.path();dr.ctx.fillStyle=C.body;dr.ctx.fill();
      const c=dr.ctx;c.save();nk.path();c.clip();
      nk.M.forEach(([x,y,w,a],i)=>{if(i>1&&i%2===0)spot(x+Math.cos(a+1.57)*w*(i%4?-.35:.35),y+Math.sin(a+1.57)*w*(i%4?-.35:.35),.85);});
      c.strokeStyle='rgba(246,230,192,.85)';c.lineWidth=1.3;c.beginPath();nk.M.forEach(([x,y,w,a],i)=>{if(i<4)return;const px=x+Math.cos(a+1.57)*w*.75,py=y+Math.sin(a+1.57)*w*.75;i>4?c.lineTo(px,py):c.moveTo(px,py);});c.stroke();c.restore();
      atop(()=>{for(const i of [4,6]){const[x,y,w,a]=nk.M[i];const nx=-Math.sin(a)*(w+1.4),ny=Math.cos(a)*(w+1.4);const g2=dr.ctx;g2.lineCap='butt';g2.strokeStyle=i===4?C.gold:color;g2.lineWidth=1.7;g2.beginPath();g2.moveTo(x+nx,y+ny);g2.lineTo(x-nx,y-ny);g2.stroke();}});});
    head(c=>{ear(-.6,C.far);c.save();c.translate(0,1.2);c.rotate(jaw);fill(J,C.belly);c.restore();if(jaw)fill('M0 1L6 1.2L2 3.4Z','#8e2a27');
      fill(HEAD,C.body);clipped(HEAD,()=>{E(5.6,1.2,3,1.4,C.belly);E(0,-4.2,3,1.2,C.light);spot(-1,-2.4,.55);spot(.4,-3.4,.5);});ear(1,C.body);});
  }),C.line);
  head(c=>{c.save();c.translate(0,1.2);c.rotate(jaw);if(jaw)fill('M3.4.3l.7-1.6.7 1.6z','#fff');c.restore();
    if(jaw){fill('M4.4 1.2l.6 2 .8-2z','#fff');fill('M2 1.2l.5 1.4.6-1.4z','#fff');const lick='M5 2.4C8 3.4 9 2 11 3M9.2 2.7L10.8 1.4';line(lick,'#c0392b',.6);line('M0 1.1L6.6 1.4',C.line,.6);}
    else line('M.4 1.9L6.4 1.6',C.line,.6);
    dot(7.4,-.5,.75,'#5a2a20');E(2.8,-1.8,1.15,.75,'#160c04');dot(2.9,-1.8,.55,'#9fe04a');line('M1.2-3.2L4.2-2.6',C.line,.7);line('M1-3.6L2.2-6',C.line,.5);});
  dr.ctx.restore();};
 return serp;
})();

const art_naja = (() => {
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
 return serp;
})();

const art_leoa = (() => {
 const E=(x,y,rx,ry,c,rot=0)=>{const g=dr.ctx;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fillStyle=c;g.fill();};
 const GOLD='#f0bf3e',RED='#d8321f',BLUE='#2f6f9f',OUT='#3a1608';
 const K={line:'#2e0f06',body:'#b8421f',light:'#e0682c',dark:'#7c2412',belly:'#f0b868',far:'#6e2410',claw:'#f8efd8'};
 const flame=(x,y,ang,len,w,ph)=>{const g=dr.ctx;g.save();g.translate(x,y);g.rotate(ang);const s=Math.sin(ph)*1.1;
   const d=`M0 ${-w}C${len*.45} ${-w*1.1} ${len*.6} ${-w*.2+s} ${len} ${s*1.6}C${len*.55} ${w*.25+s} ${len*.4} ${w*1.2} 0 ${w}Z`;const p=new Path2D(d);
   g.strokeStyle=K.line;g.lineWidth=1.1;g.lineJoin='round';g.stroke(p);const gr=g.createLinearGradient(0,0,len,0);gr.addColorStop(0,'#9c1f10');gr.addColorStop(.55,'#ee5a18');gr.addColorStop(1,'#ffd23a');g.fillStyle=gr;g.fill(p);g.restore();};
 const claws=(x,y)=>{for(let k=0;k<3;k++){const cx=x+k*1.5;const d=`M${cx} ${y-1.9}C${cx+1.6} ${y-1.8} ${cx+2.2} ${y-.6} ${cx+2} ${y+.5}C${cx+1.2} ${y-.6} ${cx+.6} ${y-.7} ${cx-.1} ${y-.7}Z`;line(d,K.line,.7);fill(d,K.claw);}};
 // camada: desenha num canvas à parte, na mesma transformação, para contornar a UNIÃO das peças de uma vez
 const layers=[];let depth=0;
 const layer=fn=>{const main=dr.ctx,cv=layers[depth]||(layers[depth]=document.createElement('canvas'));depth++;cv.width=main.canvas.width;cv.height=main.canvas.height;const c2=cv.getContext('2d');c2.setTransform(main.getTransform());dr.setContext(c2);fn();dr.setContext(main);depth--;return cv;};
 const stamp=(cv,px,color)=>{const main=dr.ctx;const t=document.createElement('canvas');t.width=cv.width;t.height=cv.height;const x=t.getContext('2d');x.drawImage(cv,0,0);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,t.width,t.height);
   main.save();main.setTransform(1,0,0,1,0,0);for(let k=0;k<24;k++)main.drawImage(t,Math.cos(k/24*TAU)*px,Math.sin(k/24*TAU)*px);main.drawImage(cv,0,0);main.restore();};
 const atop=fn=>{const g=dr.ctx;g.save();g.globalCompositeOperation='source-atop';fn();g.restore();};
 const nova=(sx,sy,z,face,o={})=>{const g=dr.ctx;g.save();g.translate(sx,sy);g.scale(z*face,z);
  const t=o.t??.3,walk=o.walk!=null,run=!!o.run,sleep=!!o.sleep,bite=!!o.bite,ph=t*TAU;
  const M=g.getTransform(),sc=Math.hypot(M.a,M.b),OL=Math.max(1,sc*.75);
  E(1,.3,19,4,'rgba(40,25,5,.32)');
  const drop=sleep?7:run?1:0,bob=walk?-Math.abs(Math.sin(ph))*.8:run?-1.5:0,up=bob+drop;
  const HIND={x:-11,y:-13.5,up:6.6,low:7,w0:4.8,w1:2.4,w2:2,toe:2.4,foot:0,pad:true},FORE={x:8.5,y:-15,up:7.6,low:7.8,w0:4.8,w1:2.9,w2:2.5,toe:2.8,foot:.6,pad:true};
  const feet=far=>[[HIND,far?.5:0],[FORE,far?.75:.25]].map(([L,p],i)=>{let fx=(far?[2,-2]:[-1,1.6])[i],fy=0;
     if(walk)[fx,fy]=paw(t+p,4,2.8,.62);if(run)[fx,fy]=paw(t+p*.4+(i?.5:0),8,5,.45);if(bite&&i===1&&!far){fx=9;fy=-8;}if(sleep){fx=i===0?5:6;fy=0;}
     const off=far?3:0,X=L.x+off+L.foot+fx,Y=fy-(far?1.6:0);return{L,i,x0:L.x+off,y0:L.y+up,X,Y};});
  const drawLegs=(far,col)=>{for(const f of feet(far))leg(f.x0,f.y0,f.X,f.Y,f.i===0?1:-1,f.L,col,col);};
  // 1. patas de trás (lado de lá), uma peça só
  stamp(layer(()=>drawLegs(true,K.far)),OL,K.line);
  // 2. juba e fogo da cauda: atrás do corpo, com a raiz escondida dentro dele
  const inB=fn=>{dr.ctx.save();dr.ctx.translate(0,up);fn();dr.ctx.restore();};
  const HX=17+(run?2:0),HY=-26+(run?2:sleep?6:0);
  // 3. corpo inteiro (cauda, patas, tronco, pescoço, cabeça, mandíbula, orelha) como UMA silhueta
  const jaw=bite?.75:sleep?0:run?.5:.28,tilt=bite?-.18:sleep?.22:run?.08:0;
  const head=fn=>{dr.ctx.save();dr.ctx.translate(HX,HY+up);dr.ctx.rotate(tilt);fn();dr.ctx.restore();};
  const TR='M-16-19C-15-24-9-24-5-21C-1-20 2-23 6-27C12-30 18-25 17-18C16-11 12-7.6 6-8C2-9 0-12-4-12C-7-11-9-7.6-13-8.4C-17.4-10-17.4-15-16-19Z';
  const tl=sleep?'M-14-13C-21-8-25-6-20-3':'M-14-19C-23-17-28-22-25.6-27';
  const H='M-6-1C-6.4-6-2.4-8.4 2-7.8C5-7.4 6.4-6 7.6-4.4C10-4.2 11.8-2.6 12 0C12 1.8 10.6 2.8 8.4 2.8C6 3.6 2 3.6-1 4.2C-4 3.8-5.8 2-6-1Z';
  const J='M-4 .4L10 .8C10 3.6 7 5.4 3 5.2C-1 5-4 3.4-4 .4Z',EAR='M-.6-5C-1.8-8-.8-10.6 1.2-10.8C2.8-10 3.8-8 3.6-5.6Z';
  const fire=(x,y,r0,r1,d)=>{const c=dr.ctx,gr=c.createRadialGradient(x,y,r0,x,y,r1);gr.addColorStop(0,K.body);gr.addColorStop(.35,'#e2561f');gr.addColorStop(.7,'#f7861f');gr.addColorStop(1,'#ffc53a');fill(d,gr);};
  const w=k=>Math.sin(ph*2+k)*.7;
  const MANE=`M1-7.6C-2-10-5-13 ${-5+w(0)}-17.6C-7-14-8.4-12.6-10-11.6C-13-13-16-13.4 ${-19+w(1)}-13C-16-10.6-14.6-8.6-14.2-6.4C-17-6.4-20-5.4 ${-22+w(2)}-2.6C-18.6-2.4-16-1.4-14.6 .8C-16.4 2.6-17.6 5 ${-18+w(3)} 8.4C-15 6.6-12 6.2-10 7C-10.6 9-10.4 11.4 ${-9+w(4)} 13.6C-7 10.4-4 8.6 1 7C3 2 3-4 1-7.6Z`;
  const body=layer(()=>{
    dr.ctx.save();dr.ctx.translate(HX-1,HY+up+(sleep?1:0));if(sleep)dr.ctx.scale(.72,.62);fire(0,0,6,21,MANE);dr.ctx.restore();
    inB(()=>{if(!sleep)fire(-25.6,-26,1.5,13,`M-27.4-25.6C-31-29-31-33 ${-28+w(5)}-38C-28-34-26.6-32.6-25-32C-25.6-35-24.4-38 ${-21+w(1)}-41C-21.6-36-20.6-33-22-29.6C-22.6-28-23-26.6-23.8-25.4Z`);
      else fire(-20,-3,1,9,'M-20.6-4.8C-18-6.4-15-7 -12-5.6C-14.4-5-15-4-13.6-2C-16-1-18.6-.8-20.6-1.4Z');});
    inB(()=>line(tl,K.body,3.4));drawLegs(false,K.body);
    inB(()=>fill(TR,K.body));
    // pescoço: liga o ombro à cabeça sem degrau
    g.save();const c=dr.ctx;c.beginPath();c.moveTo(4,-26.6+up);c.quadraticCurveTo(HX-7,HY-7+up,HX-1,HY-7.4+up);c.lineTo(HX+2,HY+3+up);c.quadraticCurveTo(HX-3,HY+9+up,11,-10+up);c.closePath();c.fillStyle=K.body;c.fill();g.restore();
    head(()=>{if(jaw>.1){fill('M0 1L10 1.6L'+(10*Math.cos(jaw)-1)+' '+(3+10*Math.sin(jaw))+'L-1 5Z','#6a0f0a');}
      dr.ctx.save();dr.ctx.translate(1,2);dr.ctx.rotate(jaw);fill(J,K.belly);dr.ctx.restore();fill(H,K.body);fill(EAR,K.body);});
    // pintura só por cima da silhueta: nada cria borda nova
    atop(()=>{
      const soft=(x,y,rx,ry,col)=>{const c=dr.ctx;c.save();c.translate(x,y);c.scale(rx,ry);const gr=c.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,col);gr.addColorStop(.45,col);gr.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));c.fillStyle=gr;c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore();};
      inB(()=>{soft(6,-8,15,5,'rgba(240,184,104,1)');soft(-9,-23,11,3.6,'rgba(224,104,44,.9)');soft(9,-27,9,4,'rgba(224,104,44,.9)');soft(-11,-15,7,8,'rgba(232,130,66,.55)');soft(9,-17,7,9,'rgba(232,130,66,.55)');
        line('M-15.4-14C-13-10-8-10.6-6-15',"rgba(70,16,6,.35)",.8);line('M3-13C1.6-17 3-22 7-25',"rgba(70,16,6,.35)",.8);
        line('M-9-25L-7-19M-4.6-24L-3-18M-.4-24L.8-19.4','#5a140a',1.4);});
      head(()=>{soft(8.6,2.6,6,3,'rgba(240,184,104,1)');soft(1,4,7,2.4,'rgba(240,184,104,1)');soft(0,-7,7,2.6,'rgba(224,104,44,.9)');fill('M.4-6.2C.2-8.4 1-9.4 1.8-9.4C2.6-8.6 2.8-7.4 2.6-6.4Z','#5a140a');});
      // colar abraça o pescoço (cortado pela própria silhueta)
      head(()=>{const d='M-6.4-9C-9-1-6 6 0 9';line(d,GOLD,3.4);line(d,BLUE,1.2);line('M-4.6-6.8C-1-9 3-8.6 6.6-5.4',GOLD,1.7);});
      // braceletes abraçam as patas
      for(const f of feet(false))if(f.i===1&&!sleep){const dx=f.X-f.x0,dy=f.Y-f.y0,n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,bx=f.X-ux*4.4-.6,by=f.Y-uy*4.4;line(`M${bx-uy*3.6} ${by+ux*3.6}L${bx+uy*3.6} ${by-ux*3.6}`,GOLD,2.2);}
    });
  });
  stamp(body,OL,K.line);
  // 4. rosto e detalhes por cima
  head(()=>{
    dr.ctx.save();dr.ctx.translate(1,2);dr.ctx.rotate(jaw);if(jaw>.1)for(const x of[8.2,5.6])fill(`M${x-.9} .9l.9-2.6 .9 2.6z`,'#fff');dr.ctx.restore();
    if(jaw>.1){fill('M1 3C3 2.6 5.4 3 6.4 3.8C5 4.6 2.4 4.6 1 3Z','#d8564a');for(const x of[9.2,6.6]){const d=`M${x-1} 2l1 3.4 1-3.6z`;line(d,K.line,.45);fill(d,'#fff');}}
    line('M11.6 1.2C9 2.6 6.6 2.4 4.4 1.2',K.line,.75);
    fill('M9.6-3.4C10.8-3.6 12-2.8 11.8-1.8C11-1.2 10-1.6 9.6-2.4Z','#3a0e06');line('M10.6-1.6L10.2 1',K.line,.6);
    for(const[x,y]of[[8.2,-.4],[9.6,.2],[7.4,.6]])dot(x,y,.28,K.dark);
    if(sleep)line('M1-2.6C2-1.8 3.6-1.8 4.6-2.6',K.line,.9);else{fill('M.6-3.6C2-4.6 4.4-4 5.2-2.2C3.6-1.4 1.6-1.8.6-3.6Z','#160500');dot(3.1,-2.8,.95,'#ffd21f');dot(3.1,-2.8,2.1,'rgba(255,190,40,.4)');E(3.2,-2.8,.22,.8,'#160500');}
    line('M-.6-5.4C1.6-5.2 3.8-4.4 6-2.8',K.line,1.3);
    line('M.6-6C.6-7.8 1.2-8.6 1.8-8.6',K.line,.6);
    // coroa: os chifres nascem da testa e seguram o disco, a cobra enrosca no chifre
    const horns=()=>{line('M-1.4-7.6C-6.4-9.4-6.6-16.4-2.6-18.6M.8-7.6C5.8-9.4 5.8-16.4 1.6-18.6',GOLD,1.6);line('M-3-7.4C-1-8.8 1-8.8 3-7',GOLD,2);dot(-.4,-12.8,3.7,RED);dot(-1.6,-14,1.1,'#ff9a5a');
      line('M2.8-7.6C5.6-7.8 6.4-10 4.8-11.2',GOLD,1.3);dot(4.6,-11.6,1,GOLD);};
    stamp(layer(horns),OL*.8,K.line);
  });
  // 5. garras saem de dentro das patas
  if(!sleep)for(const f of feet(false))claws(f.X+1.2,f.Y);
  if(sleep){for(const[x,y,k]of[[26,-26,1],[30,-32,1.4]])line(`M${x} ${y}h${2.6*k}l${-2.6*k} ${2.6*k}h${2.6*k}`,'#fff',.9);}
  g.restore();};
 return nova;
})();

// pirâmide lisa (3º estágio, aprovado), no tamanho S (5 ou 3)
const pyramid = S => {
 const W=worldToScreen,{poly}=dr,HK=S<5?.6:1;
 const P=(x,y,h)=>{const s=W(x,y);return[s[0],s[1]-h*cam.zoom*HK];};
 const line=(a,c,col,w)=>{const g=dr.ctx;g.strokeStyle=col;g.lineWidth=w*cam.zoom;g.beginPath();g.moveTo(...a);g.lineTo(...c);g.stroke();};
 const lerp=(a,c,t)=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t];
 // tronco de pirâmide: base s0 (lado) em h0, topo s1 em h1, centrado em (cx,cy)
 const frustum=(cx,cy,s0,s1,h0,h1,L,Rr,top,courses,joint)=>{const q=(s,h)=>({w:P(cx-s/2,cy+s/2,h),s:P(cx+s/2,cy+s/2,h),e:P(cx+s/2,cy-s/2,h),n:P(cx-s/2,cy-s/2,h)});
  const a=q(s0,h0),t=q(s1,h1);poly([a.w,a.s,t.s,t.w],L);poly([a.s,a.e,t.e,t.s],Rr);if(s1>0.01)poly([t.n,t.e,t.s,t.w],top);
  for(let i=1;i<courses;i++){const k=i/courses;const l=lerp(a.w,t.w,k),m=lerp(a.s,t.s,k),r=lerp(a.e,t.e,k);line(l,m,joint,.8);line(m,r,joint,.8);
   const n=Math.max(2,Math.round((s0+(s1-s0)*k)*2.4)),k2=(i-1)/courses;
   for(const [u,v] of [['w','s'],['s','e']])for(let j=1;j<n;j++){const f=(j+(i%2)*.5)/n;if(f>=1)continue;line(lerp(lerp(a[u],t[u],k2),lerp(a[v],t[v],k2),f),lerp(lerp(a[u],t[u],k),lerp(a[v],t[v],k),f),joint,.6);}}
  line(a.s,t.s,'#f3dfae',1.2);line(a.w,a.s,'rgba(60,40,15,.45)',1.5);line(a.s,a.e,'rgba(60,40,15,.45)',1.5);};
 const L='#dcbc7c',Rc='#b39156',TOP='#ecd59c',J='rgba(120,88,40,.38)';
 const shadow=(cx,cy,h)=>{const d=h/90;poly([P(cx+S/2,cy-S/2,0),P(cx+S/2+d*1.6,cy-S/2+d*.5,0),P(cx+S/2+d*1.6,cy+S/2+d*.5,0),P(cx+S/2,cy+S/2,0)],'rgba(40,25,5,.24)');};
 const base=(cx,cy)=>{frustum(cx,cy,S+.5,S+.4,0,6,'#c7a768','#a1824b','#dcc287',1,J);};
 // porta na face esquerda (virada para o sul)
 const door=(cx,cy,sb,st_,h1,t)=>{const y=(h)=>cy+(sb+(st_-sb)*(h-6)/(h1-6))/2;const q=(dx,h)=>P(cx+dx,y(h),h);
  poly([q(-.62,6),q(.62,6),q(.5,40),q(-.5,40)],'#8d6c38');poly([q(-.42,6),q(.42,6),q(.34,34),q(-.34,34)],'#2a1a0a');
  poly([q(-.62,40),q(.62,40),q(.62,46),q(-.62,46)],'#e8cf92');poly([q(-.54,42),q(.54,42),q(.54,44.5),q(-.54,44.5)],'#2f6f8f');
  for(const sx of[-.95,.95]){const a=P(cx+sx,cy+sb/2+.35,0);dr.flag([a[0],a[1]],46*cam.zoom,'#2f6fd6',t);}
 };
 const ramp=(cx,cy)=>{poly([P(cx-.5,cy+S/2+.25,6),P(cx+.5,cy+S/2+.25,6),P(cx+.5,cy+S/2+1.1,0),P(cx-.5,cy+S/2+1.1,0)],'#e6cd92');poly([P(cx+.5,cy+S/2+.25,6),P(cx+.5,cy+S/2+1.1,0),P(cx+.5,cy+S/2+.25,0)],'#a1824b');};
 const stage=[
  (cx,cy,t)=>{shadow(cx,cy,56);base(cx,cy);frustum(cx,cy,S,S-1.1,6,56,L,Rc,TOP,5,J);frustum(cx,cy,S-1.7,S-1.8,56,61,'#d3b272','#ab8a50','#e2c68a',1,J);ramp(cx,cy);door(cx,cy,S,S-1.1,56,t);},
  (cx,cy,t)=>{shadow(cx,cy,120);base(cx,cy);let s=S,h=6;const tiers=[[50,.55],[36,.45],[30,.4],[26,.35]];for(let i=0;i<4;i++){const [dh,dn]=tiers[i];frustum(cx,cy,s,s-dn,h,h+dh,L,Rc,TOP,Math.round(dh/10),J);if(i===0){ramp(cx,cy);door(cx,cy,s,s-dn,h+dh,t);}h+=dh;s=s-dn-.65;}},
  (cx,cy,t)=>{shadow(cx,cy,190);base(cx,cy);const H=190,hc=H*.84,sc=S*(1-(hc-6)/(H-6));
   frustum(cx,cy,S,sc,6,hc,'#efdcae','#c6a86d',TOP,17,'rgba(140,105,50,.22)');
   frustum(cx,cy,sc,0,hc,H,'#f6c945','#c2901f',TOP,1,J);line(P(cx,cy,H),P(cx+sc/2,cy+sc/2,hc),'#fff0a8',1.6);
   ramp(cx,cy);door(cx,cy,S,sc,hc,t);}
 ];
 return stage[2];
};

// ---------- quadros em cache ----------
// escala do desenho e caixa [metade da largura, topo, base], em px do zoom 1 antes da escala
const ART = {
  eg_guard: { s: 1, box: [30, 38, 7], fn: (o, x, y, s, f, color) => art_guarda(x, y, s, f, o, color) },
  eg_medjai: { s: 1, box: [30, 38, 7], fn: (o, x, y, s, f, color) => art_medjai(x, y, s, f, o, color) },
  eg_mummy: { s: 1, box: [30, 38, 7], fn: (o, x, y, s, f, color) => art_enfaixado(x, y, s, f, o, color) },
  eg_serpopard: { s: 1, box: [40, 46, 7], fn: (o, x, y, s, f, color) => art_serpopardo(x, y, s, f, o, color) },
  eg_cobra: { s: 1, box: [36, 38, 7], fn: (o, x, y, s, f, color) => art_naja(x, y, s, f, o, color) },
  eg_ammit: { s: 2.95, box: [52, 54, 9], fn: (o, x, y, s, f) => art_ammit(x, y, s, f, o) },
  eg_sekhmet: { s: 3.2, box: [38, 54, 8], fn: (o, x, y, s, f) => art_leoa(x, y, s, f, o) },
};
const TEAM = ['#2f6fd6', '#c23b32'];
const frames = new Map(), last = new WeakMap();

// pose da unidade agora: andando (8 quadros), armando o golpe, batendo ou parada
function poseOf(u, cd) {
  let m = last.get(u);
  if (!m) last.set(u, m = { x: u.x, y: u.y, at: G.time, born: G.time });
  if (Math.hypot(u.x - m.x, u.y - m.y) > 0.004) { m.x = u.x; m.y = u.y; m.at = G.time; }
  const walk = G.time - m.at < 0.12, k = Math.floor((G.time * (u.type === 'eg_ammit' ? 0.9 : 1.6) + u.id * 0.17) % 1 * 8) / 8;
  const hit = u.attackAnim > 0, ready = !hit && u.state === 'attack' && u.cooldown < 0.3 && !walk;
  const mode = walk ? 'w' : hit ? 'h' : ready ? 'r' : 'i';
  // o Enfaixado sai da areia quando a arena começa
  const rise = u.type === 'eg_mummy' && G.time - m.born < 1.2 ? Math.floor((G.time - m.born) * 8) / 10 : null;
  return { mode: rise !== null ? 'e' + rise : mode === 'w' ? 'w' + k : mode, m: mode, k, rise };
}

function optsOf(type, p) {
  const { m, k, rise } = p, walk = m === 'w', hit = m === 'h', ready = m === 'r';
  if (rise !== null) return { rise };
  if (type === 'eg_guard' || type === 'eg_mummy') return walk ? { walk: k } : hit ? { blow: 1 } : ready ? { blow: -1 } : {};
  if (type === 'eg_medjai') return walk ? { walk: k } : hit ? { pull: 0 } : ready ? { pull: 1 } : {};
  if (type === 'eg_serpopard') return walk ? { walk: k } : hit ? { pose: 'strike' } : ready ? { pose: 'coil' } : {};
  if (type === 'eg_cobra') return walk ? { walk: k } : hit ? { pose: 'spit' } : ready ? { pose: 'coil' } : {};
  if (type === 'eg_ammit') return walk ? { walk: k, jaw: 0.15 } : ready ? { jaw: 1, head: -0.14 } : hit ? { jaw: 0.1, head: 0.08 } : { jaw: 0.45, head: 0.05 };
  return walk ? { run: 1, t: k } : hit || ready ? { bite: 1, t: 0.6 } : { t: 0.3 };
}

function frame(type, team, face, p, z) {
  const s = Math.max(0.5, Math.round(z * view.dpr * 4) / 4), key = [type, team, face, p.mode, s].join('|');
  let f = frames.get(key);
  if (f) return f;
  if (frames.size > 500) frames.clear();
  const A = ART[type], [hw, top, bottom] = A.box, k = A.s * s;
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(2 * hw * k); cv.height = Math.ceil((top + bottom) * k);
  const c = cv.getContext('2d'), main = dr.ctx, t = G.time;
  c.setTransform(s, 0, 0, s, 0, 0);
  dr.setContext(c);
  try { G.time = 1.2; setNear(true); A.fn(optsOf(type, p), hw * A.s, top * A.s, A.s, face, TEAM[team]); }
  finally { G.time = t; dr.setContext(main); }
  f = { cv, x: hw * A.s, y: top * A.s, w: cv.width / s, h: cv.height / s };
  frames.set(key, f);
  return f;
}

export const isEgyptArt = type => !!ART[type];

export function drawEgypt(u, sx, sy) {
  const z = cam.zoom, f = frame(u.type, u.team, u.face < 0 ? -1 : 1, poseOf(u), z), c = dr.ctx;
  const put = () => c.drawImage(f.cv, sx - f.x * z, sy - f.y * z, f.w * z, f.h * z);
  put();
  if (u.hitFlash > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.45; put(); c.restore(); }
}

export function drawEgyptProp(p) { pyramid(p.size)(p.x + p.size / 2, p.y + p.size / 2, G.time); }

// imagem de cada tropa para o painel
export function egyptIcon(type) {
  const f = frame(type, 0, 1, { mode: 'i', m: 'i', k: 0, rise: null }, 2);
  const out = document.createElement('canvas'), c = out.getContext('2d');
  out.width = out.height = 128;
  const s = Math.min(128 / f.cv.width, 128 / f.cv.height);
  c.drawImage(f.cv, (128 - f.cv.width * s) / 2, 128 - f.cv.height * s, f.cv.width * s, f.cv.height * s);
  return out.toDataURL();
}
