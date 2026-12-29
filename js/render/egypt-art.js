// Expansão egípcia (só no modo "Debug expansão", js/egito.js): desenho das 5 tropas e dos 4 chefões.
// Cada pose vira um quadro em cache (o contorno único dos chefões é caro demais para montar a cada quadro).
import { G, cam, view, troopTier } from '../state.js';
import { TEAM_COLORS, TEAM_COLORS_DARK, UNITS } from '../config.js';
import { TROOPS_A, scaleCorselet, eraManto, eraSaiote } from './egypt-troops-a.js';
import { TROOPS_B } from './egypt-troops-b.js';
import { CHARIOTS } from './egypt-chariot.js';
import { TROOPS_D } from './egypt-troops-d.js';
import { TROOPS_E } from './egypt-troops-e.js';
import { godAnubis, godSeth, godSekhmet, godSobek, godHorus, falcon, aura } from './egypt-gods.js';
import * as dr from './draw.js';
import { drawCached } from './cache.js';
import { drawRelic } from './relic-art.js';
import { fill, line, clipped, at, leg, paw, dot, TAU } from './fauna-art.js';
import { part, stick, TORSO, humanLeg, stride, arm, grip, sobreOmbro, face, slash, bow, OUT as INK, SKIN, GOLD as OURO, setNear, FIGURES } from './units-art.js';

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
   const era=o.era||3;   // III é a publicada; IV e V trocam manto, saiote, grevas e braçadeira
   humanLeg(true,g,TAN_D,era>=4?'#9c6f24':'#6e4a2c');humanLeg(false,g,TAN,era>=5?'#e7b84a':era===4?'#d9a344':'#8a5e38');
   at(lunge,g.y,(o.walk!=null?.05:0)+v*.13,()=>{
     eraManto(color,era);
     const pull=o.pull||0,sx=pull?11.8:8-Math.max(0,v)*.6,sy=pull?-6:-2.6;
     arm(3.4,-7.8,sx-1,sy,1,TAN_D,TAN_D);
     const tier=o.tier||0;   // 1 = Khopesh pesado: couraça de escamas, escudo e lâmina maiores
     part(TORSO,TAN,()=>{E(2.4,-5.4,2,3.4,'rgba(120,70,40,.28)');line('M.6-6.2C1.8-5.4 3-5.4 4-6',TAN_D,.55);line('M1-4.6L1-2',TAN_D,.5);});
     part('M-3.8-2L4-2.2C4.8 0 5.4 2 5.8 4.2C2.6 5.2-2 5.2-5 4.2C-4.8 2-4.4 0-3.8-2Z',LINEN,()=>{line('M-2.6-1L-3.6 5M-.6-1L-1 5.4M3-1L4.2 5',LINEN_D,.6);});
     part('M.4-1.6L3.2-1.6L4 5.4L.2 5.6Z',color,()=>line('M.4 4.4L4 4.2',GOLD,1),.8);
     line('M-3.8-1.8L4.1-2',OUT,2.2);line('M-3.8-1.8L4.1-2',GOLD,1.3);
     eraSaiote(color,era);
     if(tier)scaleCorselet(color);
     const colar=()=>part('M-3.2-8.8C-1.6-6.2 2.2-5.8 4.2-8.6C3.4-9.6 2.2-10 .4-10C-1.4-10-2.6-9.6-3.2-8.8Z',GOLD,()=>line('M-2.6-8.2C-1-6.8 2-6.6 3.6-8.2',color,.9),.8);
     const ombreira=()=>{if(tier)part('M-5-6.6C-5-9-3.4-10-1.8-9.7C-.4-9.4.2-8.2.2-6.8C-1.6-6-3.6-6-5-6.6Z',BRONZE,()=>{E(-2.8,-8.8,1.3,.8,BRONZE_L);line('M-4.8-7.2C-3.4-6.6-1.8-6.6-.1-7.4',color,.8);},.9);};
     const cabeca=()=>at(.9,-13,v*-.06,()=>{face();nemes(color);});colar();cabeca();
     at(sx,sy,pull?.5:.04,()=>{const k=tier?.92:.72;dr.ctx.scale(k,k);shield(color);if(tier){line('M-4.4 6L-4.4-4C-4.4-8.6-2.4-10.6 0-10.6C2.4-10.6 4.4-8.6 4.4-4L4.4 6Z',BRONZE,1.5);}});
     const ang=v>0?-.5+2.25*v:v<0?-.22+.75*v:(pull?-1.05:-.85),hx=v>0?-3.4+8*v:v<0?-5-.4*-v:-5,hy=v>0?-13+6.4*v:v<0?-3+9.4*v:-3;
     if(v>0)at(-.6,-7.4,0,()=>slash(.25,20,-1.75,.2));
     arm(-2.6,-7.6,hx,hy,1,TAN,TAN);sobreOmbro(-2.6,-7.6,()=>{if(v<=0)colar();cabeca();});ombreira();
     if(era>=4)line(`M${-2.6+(hx+2.6)*.5-1.4} ${-7.6+(hy+7.6)*.5-.4}l2.8 1`,era>=5?GOLD:BRONZE,2);at(hx,hy,ang,()=>{if(tier)dr.ctx.scale(1.3,1.3);khopesh();});grip(hx,hy,TAN);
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
   const era=o.era||3;   // III é a publicada; II, IV e V trocam manto, saiote, grevas e braçadeira
   humanLeg(true,g,SK_D,era===2?SK_D:era>=4?'#9c6f24':'#5a3b24');humanLeg(false,g,SK,era===2?SK:era>=5?'#e7b84a':era===4?'#d9a344':'#6e4a2c');
   at(0,g.y,o.walk!=null?.05:0,()=>{
     eraManto(color,era);
     const tier=o.tier||0,R=[8.2,9.8,14.8][tier];   // 1 = Medjai veterano · 2 = Arco longo (arco mais alto que a cabeça)
     quiver(color);
     const bx=aim?9.2:6.2,by=aim?-9.4:-3.6+g.sw*.4,hx=aim?bx-1.6-p*6.6:-4.6+g.sw*1.4,hy=aim?-9.4:-1.4;
     arm(3.4,-7.8,aim?bx+.4:bx-.6,by,1,SK_D,SK_D);
     part(TORSO,SK,()=>{E(2.4,-5.4,2,3.4,'rgba(60,30,15,.3)');});
     const alca=()=>{line('M-3.6-8.6L3.6-2.4',OUT,2.6);line('M-3.6-8.6L3.6-2.4',color,1.7);};alca();
     part('M-3.8-2L4-2.2C4.6-.4 5 1.4 5.2 3L2.2 2.4L.6 4.6L-1.6 2.6L-4.8 3.4C-4.6 1.6-4.2 0-3.8-2Z',era===2?LINEN:HIDE,()=>{if(era===2){line('M-1.6-1L-2 3M2-1L2.6 2.4',LINEN_D,.6);return;}for(const[x,y]of[[-2.6,.4],[0,1],[2.6,0],[1.4,2]])E(x,y,.9,.7,HIDE_D);},.95);
     line('M-3.8-1.8L4.1-2',OUT,2.2);line('M-3.8-1.8L4.1-2',color,1.3);
     eraSaiote(color,era);
     // veterano: colete de couro com rebites de bronze; arco longo: também a pele de leopardo num ombro
     const colete=()=>{if(!tier)return;part('M-3.9-8C-3.2-9.4-1.4-9.9.4-9.9C2.6-9.9 4-9 4.4-7.6C4.6-5 4.2-3 3.9-1.9L-3.7-1.7C-4-3.6-4.3-5.8-3.9-8Z','#8a5a30',()=>{E(-1.8,-8,2.4,1.5,'#b07c48');line('M-3.6-5L4.4-5.2',color,1);for(const y of[-6.8,-3.4])for(const x of[-2.4,.2,2.8])dot(x,y,.6,BRONZE_L);},.95);};
     const pele=()=>{if(tier<2)return;part('M-4.6-8.4C-3-10.6-.8-10.4.6-9C.2-6.6 1.2-4.6 1.8-2.6L.2-3.2L-.4-1.2L-1.8-3C-3-2.2-4.2-2.4-5.2-1.6C-5.4-4-5.6-6.6-4.6-8.4Z','#dfa646',()=>{for(const[x,y]of[[-3.4,-7],[-1.4,-8.4],[-2.6,-4.8],[-.6,-5.6],[-4,-3],[.2,-3.4]]){E(x,y,.85,.7,'#4a2a10');E(x+.15,y,.3,.25,'#b97c2a');}},.85);};
     colete();pele();
     const colar=()=>era>2&&part('M-3-8.8C-1.6-6.8 2.2-6.4 4-8.6C3-9.6 2-10 .4-10C-1.4-10-2.4-9.6-3-8.8Z',GOLD,era>=5?()=>line('M-2.4-8.4C-.8-7 2-6.8 3.4-8.2',color,1):null,.8);
     const cabeca=()=>at(.9,-13,0,()=>{if(tier)at(-1.6,.2,-.55,()=>part('M-2.2-4C-4.6-6.6-5-9.4-3.6-11C-2-9.2-1.2-6.6-1-4.4Z',color,null,.7));head(color);
       // penas: a II fica só com a branca; IV ganha uma segunda; V, três e faixa de ouro
       if(era>=4)for(const[a,c]of era>=5?[[.35,'#f4eee0'],[.8,color]]:[[.45,color]])at(-1.2,-3.6,a-.55,()=>part('M-1-.4C-3.4-3-3.8-5.8-2.4-7.4C-.8-5.6 0-3 .2-.8Z',c,null,.7));
       if(era>=5)line('M-3.2-2.4C-1.2-3.8 1.8-3.8 3.8-2.4',GOLD,1.6);});colar();cabeca();
     const sobre=()=>sobreOmbro(-2.6,-7.6,()=>{if(!aim){colete();alca();pele();colar();}cabeca();});
     if(era>=4&&!aim)line(`M${-2.6+(hx+2.6)*.5-1.4} ${-7.6+(hy+7.6)*.5-.4}l2.8 1`,era>=5?GOLD:BRONZE,2);
     const bracadeira=()=>{if(tier)at(bx-1.5,by+(aim?0:-.6),0,()=>part('M-1.3-1.4L.9-1.5L1 1.4L-1.2 1.5Z',BRONZE,null,.6));};
     if(aim){at(bx,by,0,()=>{bow(R,p,p>0);if(p>0){stick(-1.6-p*6.6+1.6,0,6-p*3,0,.5,'#e8d2a0');part(`M${6-p*3} -1.1L${8.6-p*3} 0L${6-p*3} 1.1Z`,'#c6ccd3',null,.5);}});bracadeira();grip(bx,by,SK_D);arm(-2.6,-7.6,hx,hy,1,SK,SK);sobre();}
     else{at(bx,by,.12,()=>bow(R,0,false));bracadeira();grip(bx,by,SK_D);arm(-2.6,-7.6,hx,hy,1,SK,SK);sobre();}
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
 // braço esticado do Enfaixado: o mesmo braço de todos, no comprimento que chega na mão, com as faixas por cima
 const reto=(sx,sy,hx,hy,cor,w)=>{const dx=hx-sx,dy=hy-sy;arm(sx,sy,hx,hy,1,cor,cor,w,(Math.hypot(dx,dy)+.05)/9.1);
   const l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;for(const t of[.4,.62,.82]){const x=sx+dx*t,y=sy+dy*t;line(`M${x+nx*1.2} ${y+ny*1.2}L${x-nx*1.2+.6} ${y-ny*1.2+.4}`,W2,.5);}};
 const strip=(x,y,sw,len,c=W0)=>{const d=`M${x} ${y}C${x-2-sw} ${y+1}${' '}${x-3-sw*2} ${y+len*.6} ${x-4-sw*3} ${y+len}`;line(d,OUT,2);line(d,c,1.1);};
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
     const sw=o.walk!=null?g.sw*.6:.2,hx=v>0?8.6:v<0?-4:8.4,hy=v>0?-4.4:v<0?-12.6:-4.8+sw;
     strip(-2,-9,sw,9,W1);
     reto(3.4,-7.8,9.6+Math.max(0,v),-7.4-sw,W1,1.3);
     part(TORSO,W0,()=>{E(2.6,-5,2.2,4,'rgba(90,70,40,.25)');wraps(8,-10,-1);E(1.6,-4.4,1,1.6,'#4a3a26');});
     part('M-3.8-2L4-2.2L4.6 2.6L2.6 1.8L1.8 4.4L-.4 2.4L-2.6 4L-4.4 2Z',W0,()=>wraps(4,-2,4),.95);
     line('M-3.8-1.8L4.1-2',OUT,2.2);line('M-3.8-1.8L4.1-2',color,1.3);dot(1.4,-1.9,1.1,GOLD);
     strip(-3.4,-1.6,sw,7,color);
     const colar=()=>part('M-3-8.8C-1.6-6.4 2.2-6 4-8.6C3-9.6 2-10 .4-10C-1.4-10-2.4-9.6-3-8.8Z',color,()=>line('M-2.4-8.4C-1-7.2 2-7 3.4-8.4',GOLD,.8),.8);
     const cabeca=()=>at(.9,-13,.08-v*.08,()=>{strip(-3,-1,sw,8);mask(color);});colar();cabeca();
     if(v>0)at(-.6,-7.4,0,()=>slash(.25,18,-1.2,.5));
     reto(-2.6,-6.2,hx,hy,W0,1.45);colar();cabeca();   /* o colar e a máscara cobrem o ombro inteiro, sem recorte */
     at(hx,hy,v>0?1.7:v<0?-.7:1.0,blade);grip(hx,hy,W0);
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

const art_bosses = (() => {
  const E=(x,y,rx,ry,c,rot=0)=>{const g=dr.ctx;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fillStyle=c;g.fill();};
 const tube=(p,wf)=>{const n=30,L=[],R=[],M=[];const seg=p.length;
   for(let k=0;k<seg;k++){const q=p[k];for(let i=(k?1:0);i<=n;i++){const t=i/n,u=1-t,f=j=>u*u*u*q[0][j]+3*u*u*t*q[1][j]+3*u*t*t*q[2][j]+t*t*t*q[3][j],d=j=>3*u*u*(q[1][j]-q[0][j])+6*u*t*(q[2][j]-q[1][j])+3*t*t*(q[3][j]-q[2][j]);
     const m=Math.hypot(d(0),d(1))||1,w=wf((k+t)/seg),nx=-d(1)/m*w,ny=d(0)/m*w;L.push([f(0)+nx,f(1)+ny]);R.push([f(0)-nx,f(1)-ny]);M.push([f(0),f(1),w,Math.atan2(d(1),d(0))]);}}
   const path=()=>{const g=dr.ctx;g.beginPath();[...L,...R.slice().reverse()].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();};return{path,M};};
 const layers=[];
 const layer=fn=>{const main=dr.ctx,cv=document.createElement('canvas');cv.width=main.canvas.width;cv.height=main.canvas.height;const c2=cv.getContext('2d');c2.setTransform(main.getTransform());dr.setContext(c2);fn();dr.setContext(main);return cv;};
 const stamp=(cv,color)=>{const main=dr.ctx,M=main.getTransform(),px=Math.max(1,Math.hypot(M.a,M.b)*.9);const t=document.createElement('canvas');t.width=cv.width;t.height=cv.height;const x=t.getContext('2d');x.drawImage(cv,0,0);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,t.width,t.height);
   main.save();main.setTransform(1,0,0,1,0,0);for(let k=0;k<24;k++)main.drawImage(t,Math.cos(k/24*Math.PI*2)*px,Math.sin(k/24*Math.PI*2)*px);main.drawImage(cv,0,0);main.restore();};
 const atop=fn=>{const g=dr.ctx;g.save();g.globalCompositeOperation='source-atop';fn();g.restore();};
 const INK='#2a1b13',GOLD='#e9b93a';
 let g=dr.ctx;
 const P=d=>new Path2D(d),F=(d,c)=>{g.fillStyle=c;g.fill(P(d));},S=(d,c,w=1,a=1)=>{g.save();g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(P(d));g.restore();};
 const CL=(d,fn)=>{g.save();g.clip(P(d));fn();g.restore();};
 const O=(x,y,rx,ry,c,rot=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fillStyle=c;g.fill();};
 const draw=(sx,sy,z,face,fn)=>{g=dr.ctx;g.save();g.translate(sx,sy);g.scale(z*face,z);fn();g.restore();};
 // uma silhueta: tudo que vai dentro de solid() ganha um contorno só
 const solid=fn=>{const main=dr.ctx,cv=layer(()=>{g=dr.ctx;fn();});g=main;stamp(cv,INK);};
 const mound=(x,y,rx)=>{O(x,y+.6,rx+2,rx*.34,'rgba(70,45,15,.28)');g.beginPath();g.ellipse(x,y,rx,rx*.3,0,0,Math.PI);g.fillStyle='#b98f55';g.fill();g.beginPath();g.moveTo(x-rx,y);g.quadraticCurveTo(x-rx*.5,y+rx*.05,x,y+rx*.18);g.quadraticCurveTo(x+rx*.5,y+rx*.05,x+rx,y);g.quadraticCurveTo(x+rx*.6,y+rx*.45,x,y+rx*.4);g.quadraticCurveTo(x-rx*.6,y+rx*.45,x-rx,y);g.fillStyle='#d9b77a';g.fill();g.strokeStyle='rgba(90,60,25,.6)';g.lineWidth=.6;g.stroke();
   for(let i=0;i<7;i++)O(x-rx+i*rx/3,y+rx*.42+(i%3),1.2,.8,'#a57f49');};
 // ---------- Apófis ----------
 const AP={body:'#8c2f28',dark:'#4a1712',belly:'#e6b659',hi:'#c1503f'};
 const serpent=(tb,bellySide=1)=>{tb.path();g.fillStyle=AP.body;g.fill();g.save();tb.path();g.clip();
   tb.M.forEach(([x,y,w,a],i)=>{const nx=Math.cos(a+1.571),ny=Math.sin(a+1.571);
     if(i%6===3){g.strokeStyle=AP.dark;g.lineWidth=2.4;g.beginPath();g.moveTo(x+nx*w,y+ny*w);g.lineTo(x+Math.cos(a)*3.5,y+Math.sin(a)*3.5);g.lineTo(x-nx*w,y-ny*w);g.stroke();}});
   // ventre claro e brilho no lombo, em faixas contínuas
   const band=(k,c,lw)=>{g.strokeStyle=c;g.lineWidth=lw;g.lineCap='round';g.beginPath();tb.M.forEach(([x,y,w,a],i)=>{const px=x+Math.cos(a+1.571)*w*k,py=y+Math.sin(a+1.571)*w*k;i?g.lineTo(px,py):g.moveTo(px,py);});g.stroke();};
   band(.74*bellySide,AP.belly,5);band(-.55*bellySide,AP.hi,2.2);g.restore();
   tb.M.forEach(([x,y,w,a],i)=>{if(i%5===2){const nx=Math.cos(a+1.571)*bellySide,ny=Math.sin(a+1.571)*bellySide;g.strokeStyle='rgba(90,50,15,.55)';g.lineWidth=.6;g.beginPath();g.moveTo(x+nx*w*.55,y+ny*w*.55);g.lineTo(x+nx*w,y+ny*w);g.stroke();}});};
 const head=(hx,hy,rot,open,col)=>{g.save();g.translate(hx,hy);g.rotate(rot);
   solid(()=>{g.save();
     // mandíbula de baixo
     g.save();g.translate(-2,3);g.rotate(open*.55);F('M-6 -2C2 0 12 1 24 0C23 5 16 8 6 8C0 8 -5 5 -6 -2Z',AP.belly);g.restore();
     if(open>.1)F('M-3 2L22 0L18 6C10 11 2 8 -3 2Z','#4d0d10');
     const H='M-11 2C-13 -9 -4 -15 6 -13C14 -11 22 -8 28 -4C30 -1 28 2 24 2L-2 5C-6 7 -10 6 -11 2Z';
     F(H,AP.body);CL(H,()=>{S('M-9 -5C-2 -13 10 -12 22 -6',AP.hi,3);S('M-12 6C0 2 14 2 28 0',AP.belly,3.5);S('M-6 -14L-2 -6M1 -15L4 -8',AP.dark,2.2);});
     // chifres curtos na nuca
     F('M-7 -10L-15 -19L-3 -13Z',AP.dark);F('M-1 -12.5L-6 -23L4 -13Z',AP.dark);
     g.restore();});
   // presas, língua e olho
   if(open>.1){g.fillStyle='#fff6de';for(const [x,y,h] of[[21,1.4,7],[15,2,4],[9,2.6,3]]){g.beginPath();g.moveTo(x-1.6,y);g.lineTo(x+1.6,y-.2);g.lineTo(x+.2,y+h*Math.min(1,open*1.3));g.fill();}
     g.save();g.translate(-2,3);g.rotate(open*.55);for(const x of[20,14])F(`M${x-1.4} 0L${x+1.4} 0L${x} -3.4Z`,'#fff6de');g.restore();
     S('M6 7C16 9 22 13 30 11M30 11L35 8M30 11L35 14','#e2553a',1.4);}
   else S('M24 1.6C14 3 4 4 -3 5',INK,.9);
   O(8,-6,4.2,3,INK);O(8.4,-6,3.2,2.2,'#ffcf3a');O(9,-6,.8,2,'#1a0804');S('M2 -10C6 -11 10 -10 13 -7.5',INK,1.6);O(24,-3.6,1,.8,INK);
   g.restore();};
 const collar=(tb,at,col)=>{const [x,y,w,a]=tb.M[Math.round(tb.M.length*at)];g.save();g.translate(x,y);g.rotate(a);
   const B=`M-4 ${-w-1.2}C0 ${-w*.5} 0 ${w*.5} -4 ${w+1.2}L4 ${w+1}C8 ${w*.5} 8 ${-w*.5} 4 ${-w-1}Z`;F(B,col);S(B,INK,1);S(`M-2.6 ${-w}C1.4 ${-w*.5} 1.4 ${w*.5} -2.6 ${w}M3 ${-w}C7 ${-w*.5} 7 ${w*.5} 3 ${w}`,GOLD,1.6);g.restore();};
 const apofis=(sx,sy,z,o,col,face=1)=>draw(sx,sy,z,face,()=>{
   if(o.hide){ // só o rastro na areia e os olhos
     for(const [x,r] of[[-38,11],[-20,15],[2,19]]){mound(x,0,r);S(`M${x-r*.7} -1C${x-r*.3} ${-r*.55} ${x+r*.3} ${-r*.55} ${x+r*.7} -1`,'#8a6a3a',1);F(`M${x-r*.7} 0C${x-r*.3} ${-r*.5} ${x+r*.3} ${-r*.5} ${x+r*.7} 0Z`,'#cfa968');}
     solid(()=>{F('M16 1C17 -10 28 -13 37 -8C43 -4 44 0 42 1Z',AP.body);});mound(30,2,17);
     for(const x of[27,36]){O(x,-6,2.6,2,INK);O(x+.3,-6,1.9,1.4,'#ffcf3a');O(x+.6,-6,.5,1.3,'#1a0804');}return;}
   O(4,3,52,11,'rgba(60,35,10,.25)');
   // corcovas que mergulham na areia (de trás para a frente)
   const hump=(x0,x1,h,w)=>{const tb=tube([[[x0,3],[x0,-h*1.3],[x1,-h*1.3],[x1,3]]],t=>w);solid(()=>serpent(tb,-1));mound(x0,1,w*1.6);mound(x1,1,w*1.6);};
   solid(()=>{const t=tube([[[-52,-22],[-58,-10],[-52,-2],[-46,2]]],t=>.8+t*4.4);serpent(t);});mound(-46,2,9);
   hump(-40,-18,17,6.4);hump(-14,12,26,8.6);
   const lunge=o.pose==='bite';
   const sway=o.walk!=null?Math.sin(o.walk*TAU)*4:0;
   const neck=lunge?tube([[[18,4],[10,-46],[34,-62],[50,-36]]],t=>12-t*4):tube([[[18,4],[-4-sway,-30],[40+sway,-42],[24+sway,-70]]],t=>12-t*4.4);
   solid(()=>serpent(neck));collar(neck,.74,col);mound(18,3,19);
   const [hx,hy]=neck.M[neck.M.length-1];head(hx+(lunge?1:3),hy+(lunge?3:-1),lunge?.55:.12,lunge?1:o.pose==='idle'?0:.65,col);
 });
 // ---------- Crocodilo de Sobek ----------
 const CR={body:'#4f7d45',dark:'#2c4d2c',belly:'#d9cf8b',hi:'#7ea862'};
 const cleg=(x,y,near,step)=>{g.save();g.translate(x,y);const c=near?CR.body:'#3c6237';
   const L=`M-8 -4C-12 6 -9 12 ${-3+step} 15L${-6+step} 19L${-9+step} 24L${-4+step} 23L${-1+step} 25L${2+step} 23L${7+step} 24L${8+step} 21C${7+step} 18 ${4+step} 17 ${3+step} 16C9 12 11 3 8 -5Z`;F(L,c);
   if(near){S(`M-8.6 5C-8.4 10-6 13 ${-2+step} 15`,INK,.9,.85);S(`M8.8 5C9 10 7 13 ${3+step} 16`,INK,.9,.85);F(`M${-4+step} 15C${-1+step} 17.4 ${2+step} 17.4 ${5+step} 15.4L${5+step} 18.6C${2+step} 20.4 ${-2+step} 20.4 ${-5+step} 18.6Z`,GOLD);}
   for(const dx of[-9,-1,7])F(`M${dx+step-1.4} 23L${dx+step+1.4} 23L${dx+step} 26.6Z`,'#f4ecd8');g.restore();};
 const croc=(sx,sy,z,o,col,face=1)=>draw(sx,sy,z,face,()=>{
   const open=o.pose==='bite'?1:o.pose==='walk'?0:.22,w=o.walk!=null?Math.sin(o.walk*TAU)*4:0;
   if(o.pose==='water'){ O(4,0,70,19,'#c9a86b');O(4,0,66,17,'#3f93ad');O(4,1,58,13,'#56a9c2');
     solid(()=>{F('M-46 1C-40 -5 -30 -3 -26 1Z',CR.body);F('M-18 1C-12 -10 8 -11 16 1Z',CR.body);for(const x of[-12,-5,2,9])F(`M${x-3} -5L${x} -11L${x+3} -5Z`,CR.dark);
       F('M26 1C26 -9 32 -13 38 -11C42 -8 48 -6 62 -5C68 -4 68 0 65 1Z',CR.body);});
     O(34,-8,3,2.4,INK);O(34.4,-8,2.2,1.7,'#ffcf3a');O(34.8,-8,.6,1.5,'#1a0804');O(62,-4,1,.8,INK);
     for(const [a,b,y] of[[-50,-22,3],[-22,20,4],[22,68,3]])S(`M${a} ${y}C${(a+b)/2} ${y+3} ${(a+b)/2} ${y+3} ${b} ${y}`,'#e4f5fa',1.3,.9);return; }
   O(2,1,64,12,'rgba(50,32,8,.28)');
   g.save();g.translate(0,-25);
   solid(()=>{
     cleg(-20,2,false,-w);cleg(22,0,false,w);
     // rabo, dorso, pescoço e cabeça de cima numa peça só
     const B='M-78 12C-70 18 -52 14 -36 9C-22 16 8 17 26 9C32 7 36 2 40 0L66 -4C72 -5 74 -12 68 -14C62 -16 58 -13 52 -14C48 -15 48 -20 42 -21C36 -22 30 -19 26 -18C10 -26 -16 -26 -30 -15C-48 -6 -58 4 -78 12Z';
     // boca: fundo vermelho do canto até as duas pontas e o queixo girando no canto, com a mesma pele do corpo
     const an=open*.4,ca=Math.cos(an),sa=Math.sin(an);
     if(open>.1)F(`M36 -1L66 -4L${34+31*ca+3.6*sa} ${31*sa-3.6*ca}Z`,'#7d2b2e');
     const J='M-10 -3L6 0L31 -3.6C35.4 -4 35.6 0 32 1.6C24 5.4 10 9 -10 8Z';
     g.save();g.translate(34,0);g.rotate(an);F(J,CR.body);CL(J,()=>F('M-12 4C4 5 20 2 36 -1.4L36 12L-12 12Z',CR.belly));g.restore();
     F(B,CR.body);CL(B,()=>{F('M-70 16C-40 6 -26 8 0 9C16 10 28 5 40 -1L70 -6L70 30L-70 30Z',CR.belly);
       for(let x=-28;x<30;x+=6)S(`M${x} 9C${x+1} 12 ${x+1} 15 ${x} 18`,'rgba(110,100,40,.6)',.8);
       S('M-52 3C-30 -16 0 -27 26 -18',CR.hi,4,.85);
       for(const [x,y] of[[-44,3],[-36,-3],[-28,-8],[-18,-12],[-8,-14],[2,-14],[12,-13],[-24,-1],[-14,-4],[-2,-5],[10,-4],[-34,4]])S(`M${x-2.6} ${y}Q${x} ${y-3.4} ${x+2.6} ${y}`,CR.dark,1.1,.9);});
     // placas do lombo ao rabo
     for(const [x,y,s] of[[-62,3.5,.7],[-52,-2.5,.85],[-42,-9,1],[-31,-16.5,1.1],[-20,-21,1.2],[-8,-23.5,1.25],[4,-23.5,1.2],[15,-21.5,1.05]])F(`M${x-5*s} ${y+2}L${x+1*s} ${y-7*s}L${x+5*s} ${y+1}Z`,CR.dark);
     cleg(-30,4,true,w);cleg(14,4,true,-w);
   });
   // dentes presos na beira de cima e na do queixo, olho, narina
   const tooth=(x,y,h)=>F(`M${x-1.5} ${y}L${x+1.5} ${y-.25}L${x+.2} ${y+h}Z`,'#fff6de');
   for(let x=45;x<=65;x+=5)tooth(x,-(x-40)*4/26,open>.1?3:2.2);
   if(open>.1){g.save();g.translate(34,0);g.rotate(open*.4);for(let x=13;x<=28;x+=5)tooth(x,-(x-6)*3.6/25,-2.8);g.restore();
     S('M36 -1L40 0L66 -4',INK,.7);}
   else S('M36 -1L40 0L66 -4',INK,.9);
   O(40,-15,4.4,3.6,INK);O(40.4,-15,3.4,2.7,'#ffcf3a');O(41,-15,.9,2.4,'#1a0804');S('M34 -20C38 -22 43 -21 46 -18',CR.dark,1.8);O(68,-11,1.6,1.1,INK);
   // colar largo na cor do time
   const K='M14 -22.5C24 -14 27 -2 22 10L32 6C38 -3 36 -14 27 -18.5Z';F(K,col);S(K,INK,1);S('M17 -21C26 -13 30 -3 25 8.6M24 -19.6C32 -13 34 -4 30 6',GOLD,1.8);
   for(const [x,y] of[[22,-9],[24,0]])O(x+3,y,1.5,1.5,GOLD);
   // coroa de Sobek: chifres, plumas e disco solar
   solid(()=>{g.save();g.translate(-9,3);
     F('M27 -31C24 -44 26 -55 31 -58C36 -55 36 -44 33 -31Z',GOLD);F('M35 -31C34 -44 37 -54 42 -56C46 -52 44 -42 40 -30Z',GOLD);
     S('M28 -36L32 -36M28 -42L33 -42M28.4 -48L33 -48M36 -36L41 -35M36.4 -42L42 -41M37.4 -48L43 -47','#2f7f9a',2);
     O(34,-29,6,6,'#e2553a');O(32,-31,1.8,1.6,'rgba(255,240,200,.8)');
     S('M22 -26C28 -22 40 -22 47 -26',GOLD,3.4);S('M22 -26C18 -28 17 -24 19 -22M47 -26C51 -29 52 -25 50 -22','#f4ecd8',2.4);
     S('M27 -19L30 -25M38 -20L37 -25',GOLD,3);g.restore();});
   g.restore();
 });
 return { apofis, croc };
})();

// ---------- quadros em cache ----------
// escala do desenho e caixa [metade da largura, topo, base], em px do zoom 1 antes da escala
const ART = {
  eg_guard: { s: 1, box: [30, 38, 7], fn: (o, x, y, s, f, color) => art_guarda(x, y, s, f, o, color) },
  eg_medjai: { s: 1, box: [30, 38, 7], fn: (o, x, y, s, f, color) => art_medjai(x, y, s, f, o, color) },
  eg_mummy: { s: 1, box: [30, 38, 7], fn: (o, x, y, s, f, color) => art_enfaixado(x, y, s, f, o, color) },
  eg_serpopard: { s: 1, box: [40, 46, 7], fn: (o, x, y, s, f, color) => art_serpopardo(x, y, s, f, o, color) },
  eg_cobra: { s: 1, box: [36, 38, 7], fn: (o, x, y, s, f, color) => art_naja(x, y, s, f, o, color) },
  eg_apophis: { s: .716, box: [95, 105, 18], fn: (o, x, y, s, f, color) => art_bosses.apofis(x, y, s, o, color, f) },
  eg_sobek: { s: .698, box: [95, 92, 18], fn: (o, x, y, s, f, color) => art_bosses.croc(x, y, s, o, color, f) },
  eg_ammit: { s: 2.95 * .514, box: [52, 54, 9], fn: (o, x, y, s, f) => art_ammit(x, y, s, f, o) },
  eg_sekhmet: { s: 3.2 * .464, box: [38, 54, 8], fn: (o, x, y, s, f) => art_leoa(x, y, s, f, o) },
  // chefes (deuses) e o Falcão: figura desenhada de pé; ao andar mudam as pernas, ao atacar avança (drawEgypt)
  eg_falcon: { s: 1.242 * 70 / 115, box: [56, 120, 8], still: falcon },
  eg_god_anubis: { s: 130 / 141, box: [76, 156, 9], still: godAnubis, glow: ['40,215,190', '20,150,130', '205,255,238'] },
  eg_god_seth: { s: 130 / 150, box: [80, 172, 9], still: godSeth, glow: ['175,80,225', '118,45,170', '232,190,255'] },
  eg_god_sekhmet: { s: 130 / 149, box: [76, 172, 9], still: godSekhmet, glow: ['255,150,40', '214,96,20', '255,222,150'] },
  eg_god_sobek: { s: 135 / 150, box: [80, 172, 9], still: godSobek, glow: ['150,215,40', '100,150,20', '235,255,170'] },
  eg_god_horus: { s: 135 / 152, box: [86, 172, 9], still: godHorus, glow: ['255,232,140', '214,168,40', '255,250,215'] },
};
// tropas com uma roupa por era: a era entra no quadro guardado. Sem era (Arena, ícones) vale a III
const BY_ERA = new Set(['eg_scout', 'eg_lancechariot', 'eg_lancechariot2', 'eg_harpoon', 'eg_blades', 'eg_chariot', 'eg_sem', 'eg_shield', 'eg_sherden', 'eg_composite', 'eg_composite2', 'eg_lancer', 'eg_guard', 'eg_medjai', 'eg_bugler', 'eg_priestess', 'eg_bearer', 'eg_reader', 'eg_runner', 'eg_climber']);
// camponês (parte 5): só o ícone usa este quadro; na partida ele é o aldeão de units-art.js com as peças do Egito
ART.eg_villager = { s: 1, box: [18, 36, 8], fn: (o, x, y, s, f, color) => {
  const c = dr.ctx; c.save(); c.translate(x, y); c.scale(s * f, s);
  FIGURES.villager({ type: 'villager', civ: 'egypt', team: color === TEAM[1] ? 1 : 0, id: 0, walking: false, state: 'idle', attackAnim: 0, cooldown: 9, hitFlash: 0, x: 0, y: 0 }, color, 3);
  c.restore();
} };
// figura desenhada nos protótipos a partir dos pés, olhando para a direita; só as pernas mudam ao andar
// (`step` = fase da caminhada; null = parado)
const STEPS = 10;
// golpe dos deuses e do Falcão: armar (r), bater (h) e voltar (f); no ar (a) o Falcão mergulha de bico
const D = Math.PI / 180, pose = (a, tilt = 0, dx = 0, g) => ({ a: a * D, tilt: tilt * D, dx, g });
const flap = (a, wing, dx = 0) => ({ ...pose(a, 0, dx), wing: wing * D });
const HITS = {   // braço, arma na mão, avanço e altura da haste onde a mão pega
  eg_god_anubis: { r: pose(-36, 24, -4), h: pose(28, -8, 9), f: pose(12, 0, 4) },          // ergue a balança e a abate
  eg_god_seth: { r: pose(4, 82, -16, -72), h: pose(-6, 86, 14, -62), f: pose(-2, 52, 6, -70) },   // recolhe e estoca
  eg_god_sekhmet: { r: pose(-48, 30, -4, -55), h: pose(20, 48, 8, -48), f: pose(12, 30, 4, -60) },  // golpe de cima
  eg_god_sobek: { r: pose(-46, 28, -4, -52), h: pose(20, 46, 8, -46), f: pose(12, 28, 4, -58) },
  eg_god_horus: { r: pose(8, 76, -16, -58), h: pose(-8, 80, 10, -50), f: pose(-4, 45, 4, -66) },  // recolhe e aponta
  eg_falcon: { r: flap(-5, 22, -5), h: flap(24, -68, 10), f: flap(10, -30, 4), a0: flap(34, 20), a1: flap(34, -22), a2: flap(34, -66), a3: flap(34, -22) },
};
function stillArt(A, x, y, f, team, step = null, hit = null) {
  const c = dr.ctx;
  c.save(); c.translate(x, y); c.scale(A.s * f, A.s);
  A.still(c, dr, TEAM_COLORS[team], TEAM_COLORS_DARK[team], step, hit);
  c.restore();
}
const TEAM = ['#2f6fd6', '#c23b32'];
const frames = new Map(), last = new WeakMap();
// Teto em pixels (4 bytes cada: 20 milhões = 76 MB). Passou, sai o quadro usado há mais tempo, um a um:
// apagar tudo de uma vez (como era, ao passar de 900 quadros) remontava a batalha inteira e travava o celular.
let framePx = 0, frameDrops = 0;   // pixels guardados e quadros descartados (medidor)

// pose da unidade agora: andando (8 quadros), armando o golpe, batendo ou parada
function poseOf(u, type) {
  let m = last.get(u);
  if (!m) last.set(u, m = { x: u.x, y: u.y, at: G.time, born: G.time });
  if (Math.hypot(u.x - m.x, u.y - m.y) > 0.004) { m.x = u.x; m.y = u.y; m.at = G.time; }
  const walk = G.time - m.at < 0.12;
  const hit = u.attackAnim > 0, ready = !hit && u.state === 'attack' && u.cooldown < 0.35 && !walk;
  if (ART[type].still) {   // passo no ritmo da velocidade da figura
    const act = u.act && ART[type].still === falcon ? 'a' + Math.floor(G.time * 14 % 4) : hit ? (u.attackAnim > 0.15 ? 'h' : 'f') : ready && !u.act ? 'r' : null;
    if (act) return { mode: act, m: act, k: null, rise: null, walk: false };
    const k = walk ? Math.floor((G.time * UNITS[type].spd * 0.85 + u.id * 0.17) % 1 * STEPS) : null;
    return { mode: walk ? 'w' + k : 'i', m: walk ? 'w' : 'i', k: walk ? k / STEPS : null, rise: null, walk };
  }
  const k = Math.floor((G.time * (type === 'eg_ammit' ? 0.9 : type === 'eg_scout' ? 2.6 : 1.6) + u.id * 0.17) % 1 * 8) / 8;
  if (u.act) {   // salto da Leoa e investida do Apófis: uma pose própria enquanto dura
    const m = u.act.t < 0 ? 'r' : type === 'eg_apophis' ? 'h' : 'j';
    return { mode: 'x' + m, m, k: 0, rise: null };
  }
  const mode = walk ? 'w' : hit ? 'h' : ready ? 'r' : 'i';
  // o Enfaixado sai da areia quando a arena começa
  const rise = (type === 'eg_mummy' || type === 'eg_apophis') && G.time - m.born < 1.2 ? Math.floor((G.time - m.born) * 8) / 10 : null;
  return { mode: rise !== null ? 'e' + rise : mode === 'w' ? 'w' + k : mode, m: mode, k, rise };
}

function optsOf(type, p) {
  const { m, k, rise } = p, walk = m === 'w', hit = m === 'h', ready = m === 'r';
  if (type === 'eg_apophis') return rise !== null ? { hide: 1 } : walk ? { walk: k, pose: 'idle' } : hit ? { pose: 'bite' } : ready ? {} : { pose: 'idle' };
  if (rise !== null) return { rise };
  if (type === 'eg_sobek') return walk ? { walk: k, pose: 'walk' } : hit || ready ? { pose: 'bite' } : {};
  if (type === 'eg_chariot') return walk ? { walk: k } : hit ? { pull: 0 } : ready ? { pull: 1 } : {};
  if (type === 'eg_guard' || type === 'eg_mummy' || TROOPS_A[type] || TROOPS_B[type] || CHARIOTS[type] || TROOPS_D[type] || TROOPS_E[type] || type === 'eg_composite2') return walk ? { walk: k } : hit ? { blow: 1 } : ready ? { blow: -1 } : {};
  if (type === 'eg_medjai') return walk ? { walk: k } : hit ? { pull: 0 } : ready ? { pull: 1 } : {};
  if (type === 'eg_serpopard') return walk ? { walk: k } : hit ? { pose: 'strike' } : ready ? { pose: 'coil' } : {};
  if (type === 'eg_cobra') return walk ? { walk: k } : hit ? { pose: 'spit' } : ready ? { pose: 'coil' } : {};
  if (type === 'eg_ammit') return walk ? { walk: k, jaw: 0.15 } : ready ? { jaw: 1, head: -0.14 } : hit ? { jaw: 0.1, head: 0.08 } : { jaw: 0.45, head: 0.05 };
  if (m === 'j') return { run: 1, t: 0.5 };   // Leoa esticada no ar
  return walk ? { run: 1, t: k } : hit || ready ? { bite: 1, t: 0.6 } : { t: 0.3 };
}

function frame(type, team, face, p, z, v) {
  const s = Math.max(0.5, Math.round(z * view.dpr * 4) / 4), key = [type, team, face, p.mode, s, v?.tier].join('|');
  let f = frames.get(key);
  if (f) { frames.delete(key); frames.set(key, f); return f; }   // usado agora: vai para o fim da fila de descarte
  const A = ART[type], hit = A.still ? HITS[type]?.[p.m] ?? null : null;
  const [w0, t0, bottom] = A.reach && (p.m === 'h' || p.m === 'r') ? A.reach : A.box, hw = hit ? w0 * 1.9 : w0, top = hit ? t0 + 30 : t0, k = A.s * s;   // a arma esticada passa da caixa parada
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(2 * hw * k); cv.height = Math.ceil((top + bottom) * k);
  const c = cv.getContext('2d'), main = dr.ctx, t = G.time;
  c.setTransform(s, 0, 0, s, 0, 0);
  dr.setContext(c);
  try {
    G.time = 1.2; setNear(true);
    if (A.still) stillArt(A, hw * A.s, top * A.s, face, team, p.m === 'w' ? p.k : null, hit);
    else A.fn({ ...optsOf(type, p), ...v }, hw * A.s, top * A.s, A.s, face, TEAM[team]);
  }
  finally { G.time = t; dr.setContext(main); }
  f = { cv, x: hw * A.s, y: top * A.s, w: cv.width / s, h: cv.height / s };
  frames.set(key, f);
  framePx += cv.width * cv.height;
  for (const [k, old] of frames) {
    if (framePx <= egyptPerf.limit || old === f) break;
    frames.delete(k); framePx -= old.cv.width * old.cv.height; old.cv.width = 0; frameDrops++;
  }
  return f;
}

export const isEgyptArt = type => !!ART[type];

// chaves do teste completo do Debug desempenho; na partida ficam sempre assim
export const egyptPerf = { aura: true, limit: 20e6 };

// energia atrás dos chefes: 24 fases em cache, na escala do desenho
const AURA_BOX = [72, 180, 24], AURA_N = 24, auras = new Map();
function auraFrame(type, phase, z) {
  const s = Math.max(0.5, Math.round(z * view.dpr * 2) / 2), key = [type, phase, s].join('|');
  let f = auras.get(key);
  if (f) return f;
  if (auras.size > 300) auras.clear();
  const A = ART[type], [hw, top, bottom] = AURA_BOX, k = A.s * s, cv = document.createElement('canvas');
  cv.width = Math.ceil(2 * hw * k); cv.height = Math.ceil((top + bottom) * k);
  const c = cv.getContext('2d');
  c.setTransform(k, 0, 0, k, 0, 0); c.translate(hw, top);
  aura(c, phase / AURA_N, A.glow);
  f = { cv, x: hw * A.s, y: top * A.s, w: cv.width / s, h: cv.height / s };
  auras.set(key, f);
  return f;
}

// para o medidor de desempenho e a cena de estresse
const pxOf = m => { let n = 0; for (const f of m.values()) n += f.cv.width * f.cv.height; return n; };
export const egyptCacheStats = () => ({ frames: frames.size, px: framePx, drops: frameDrops, auras: auras.size, auraPx: pxOf(auras) });
export function clearEgyptCache() { frames.clear(); framePx = 0; auras.clear(); }

// Tropa egípcia na partida (papel do jogo com o desenho do Egito): vai para as mesmas páginas de figuras do
// medieval (cache.js), sem o cache solto da Arena. Só figuras pequenas, sem aura nem ondulação.
function drawTroop(u, sx, sy, type, face, p, v) {
  const c = dr.ctx, z = cam.zoom, A = ART[type];
  const era = BY_ERA.has(type) ? u.era || (G.age ? G.age[u.team] : 1) : 0;
  // Biga arqueira das Eras IV e V é maior; a caixa de base fica como estava, para o ícone e a Arena não mudarem
  const [w, top, bottom] = type === 'eg_chariot' && era > 3 ? [44, 62, 8] : A.reach && (p.m === 'h' || p.m === 'r') ? A.reach : A.box;
  const figure = () => {
    const now = G.time;
    G.time = 1.2; setNear(z >= 0.7);
    A.fn({ ...optsOf(type, p), era: era || undefined, ...v }, sx, sy, A.s * z, face, TEAM[u.team]);
    G.time = now;
  };
  const put = () => {
    if (dr.style.cache && c.canvas === dr.canvas) drawCached(['eg', type, u.team, face, p.mode, era, v?.tier, z >= 0.7 ? 1 : 0].join('|'), '', [sx, sy], [w, top, w, bottom].map(v => v * A.s), figure, undefined, false, true);
    else figure();
  };
  put();
  if (u.hitFlash > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= 0.45; put(); c.restore(); }
  if (u.relic) { c.save(); c.translate(sx, sy - 44 * z); c.scale(z, z); drawRelic(u.relic); c.restore(); }   // o Sem leva a relíquia acima da cabeça
}

export function drawEgypt(u, sx, sy, type = u.type) {
  // Biga de lanceiro: com o Cavaleiro pesado pesquisado, a parelha ganha a barda de bronze
  if (type === 'eg_lancechariot' && (u.tier ?? troopTier(u.team, 'cavalry')) > 0) type = 'eg_lancechariot2';
  if (type === 'eg_composite' && (u.tier ?? troopTier(u.team, 'crossbow')) > 0) type = 'eg_composite2';
  // Lanceiro, Khopesh e Medjai na partida: o desenho segue o nível pesquisado (na Arena o tipo é eg_ e fica no básico)
  const role = TIERED[type];
  const v = role && u.type === role ? { tier: u.tier ?? troopTier(u.team, role) } : null;
  const z = cam.zoom, c = dr.ctx, face = u.face < 0 ? -1 : 1, A = ART[type], p = poseOf(u, type);
  if (type !== u.type) return drawTroop(u, sx, sy, type, face, p, v);
  if (A.glow && egyptPerf.aura) {
    const g = auraFrame(type, Math.floor((G.time / 1.6 + u.id * 0.17) % 1 * AURA_N), z);
    c.drawImage(g.cv, sx - g.x * z, sy - g.y * z, g.w * z, g.h * z);
  }
  let dx = 0, dy = 0;
  if (A.still) {
    if (u.attackAnim > 0 && !u.act) dx = face * Math.sin(u.attackAnim / 0.3 * Math.PI) * 9 * z;
    else if (p.walk) dy = -Math.abs(Math.sin(p.k * Math.PI * 2)) * 1.8 * z;   // o corpo sobe no meio do passo
  }
  const f = frame(type, u.team, face, p, z);
  // Apófis não tem pernas: andando ou investindo, o corpo ondula em fatias
  const wave = type === 'eg_apophis' && (p.walk || p.m === 'w' || u.act?.t > 0);
  const put = !wave ? () => c.drawImage(f.cv, sx + dx - f.x * z, sy + dy - f.y * z, f.w * z, f.h * z) : () => {
    const N = 24, sw = f.cv.width / N, dw = f.w * z / N;
    for (let i = 0; i < N; i++) c.drawImage(f.cv, i * sw, 0, sw, f.cv.height, sx - f.x * z + i * dw, sy - f.y * z + Math.sin(G.time * 9 - i * 0.55 * face) * 2.6 * z, dw + 0.6, f.h * z);
  };
  put();
  if (u.hitFlash > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.45; put(); c.restore(); }
}

// a tropa parada, olhando para a direita (a base dos ícones)
// `eg_lancer2` = o desenho do nível 1 (ícones dos botões e das pesquisas)
export const egyptStill = (type, scale) => { const m = /^(eg_(?:lancer|guard|medjai))([23])$/.exec(type); return frame(m ? m[1] : type, 0, 1, { mode: 'i', m: 'i', k: 0, rise: null }, scale, m ? { tier: +m[2] - 1 } : undefined).cv; };
// imagem de cada tropa para o painel
export function egyptIcon(type) {
  const f = { cv: egyptStill(type, 2) };
  const out = document.createElement('canvas'), c = out.getContext('2d');
  out.width = out.height = 128;
  const s = Math.min(128 / f.cv.width, 128 / f.cv.height);
  c.drawImage(f.cv, (128 - f.cv.width * s) / 2, 128 - f.cv.height * s, f.cv.width * s, f.cv.height * s);
  return out.toDataURL();
}
// tropas dos lotes 1 e 2: desenhadas a partir dos pés, olhando para a direita. `reach` = caixa do golpe
const composite2 = (o, color) => TROOPS_D.eg_composite({ ...o, heavy: true }, color);
const TIERED = { eg_lancer: 'soldier', eg_guard: 'swordsman', eg_medjai: 'archer' };
for (const [type, draw] of Object.entries({ ...TROOPS_A, ...TROOPS_B, ...CHARIOTS, ...TROOPS_D, ...TROOPS_E, eg_composite2: composite2 })) ART[type] = {
  s: 1, box: CHARIOTS[type] ? [44, 66, 8] : type === 'eg_chariot' ? [40, 52, 8] : [30, 52, 8], reach: CHARIOTS[type] ? [52, 66, 8] : type === 'eg_chariot' ? [40, 52, 8] : [46, 58, 14],
  fn: (o, x, y, s, f, color) => { const c = dr.ctx; c.save(); c.translate(x, y); c.scale(s * f, s); draw(o, color); c.restore(); },
};
