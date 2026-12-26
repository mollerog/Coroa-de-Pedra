// Construções da expansão egípcia (só no "Debug expansão"): templo, pirâmides, obelisco, casa de embalsamar
// e Colosso, com o kit de construções do jogo. Desenhos aprovados pelo Gabriel (25/12/2026), em cache.
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { drawCached } from './cache.js';
import { worldToScreen } from '../camera.js';
import { TEAM_COLORS, TEAM_COLORS_DARK } from '../config.js';

const { OUT: INK, EDGE_PX, scene, P: Q, shape, pen, beam, oval: ov, flat, tone, stones, under, lit, soil, pad, pennant, campfire, trace, lathe, lid, lerp: lp, cloth, gateAt, windowAt } = K;
const BLUE = TEAM_COLORS[0], BLUE_D = TEAM_COLORS_DARK[0];
const g = () => dr.ctx;

const temple = (() => {
 const S='#e3c58c',S2='#f0dbab',TEAL='#2f7f9a',RED='#b5492f',GOLD='#e9b93a',SKIN='#a85a34',DARK='#4a2c1a';
 const temple=b=>scene(b,()=>{
   const grad=(pts,m,c)=>{const ys=pts.map(p=>p[1]);return flat(c,m,Math.min(...ys),Math.max(...ys));};
  const poly_=(pts,c,w=1.4,paint)=>shape(pts,c,paint,w);
  // caixa de faces retas: frente (+y) e lado (+x) com a mesma luz em todo o prédio
  const box=(x0,x1,y0,y1,h0,h1,c=S,o={})=>{const L=[Q(x0,y1,h0),Q(x1,y1,h0),Q(x1,y1,h1),Q(x0,y1,h1)],R=[Q(x1,y1,h0),Q(x1,y0,h0),Q(x1,y0,h1),Q(x1,y1,h1)];
   shape(L,grad(L,lit('L')*1.04,c),o.stone?()=>{const M=(s,h)=>Q(x0+s/EDGE_PX,y1,h),len=(x1-x0)*EDGE_PX;stones(M,0,len,h0,h1);under(M,0,len,h1-7,5,.3);}:null,o.w??1.6);
   shape(R,grad(R,lit('R')*1.0,c),o.stone?()=>{const M=(s,h)=>Q(x1,y1-s/EDGE_PX,h),len=(y1-y0)*EDGE_PX;stones(M,0,len,h0,h1);under(M,0,len,h1-7,5,.3);}:null,o.w??1.6);
   if(o.top!==false)shape([Q(x0,y1,h1),Q(x1,y1,h1),Q(x1,y0,h1),Q(x0,y0,h1)],tone(o.tc||S2,1.04),null,o.w??1.6);};
  // coroamento: friso pintado e beiral saliente, igual nos três andares
  const crownT=(x0,x1,y0,y1,h)=>{const o=.06;
   box(x0,x1,y0,y1,h-7,h-3,TEAL,{top:false,w:1});
   const n=Math.round((x1-x0)*EDGE_PX/6);for(let i=1;i<n;i++){const x=lp(x0,x1,i/n);pen([Q(x,y1,h-6.5),Q(x,y1,h-3.5)],i%2?GOLD:RED,2);}
   const m=Math.round((y1-y0)*EDGE_PX/6);for(let i=1;i<m;i++){const y=lp(y0,y1,i/m);pen([Q(x1,y,h-6.5),Q(x1,y,h-3.5)],i%2?'#b98f2c':'#8f3a26',2);}
   box(x0-o,x1+o,y0-o,y1+o,h-3,h+3,S2,{tc:S2});
   beam([Q(x0-o,y1+o,h-3),Q(x1+o,y1+o,h-3),Q(x1+o,y0-o,h-3)],2.2,GOLD);
   // piso rebaixado dentro da mureta
   shape([Q(x0+.08,y1-.08,h+3),Q(x1-.08,y1-.08,h+3),Q(x1-.08,y0+.08,h+3),Q(x0+.08,y0+.08,h+3)],'#d9bd83',null,1);
   pen([Q(x0+.08,y1-.08,h+1),Q(x0+.08,y0+.08,h+1),Q(x1-.08,y0+.08,h+1)],'rgba(90,60,25,.5)',1.6);};
  // galeria de pilares na frente: fundo escuro pintado e pilares com duas faces
  const gallery=(x0,x1,y,h0,h1,n)=>{const F=(x,h)=>Q(x,y,h),hole=[F(x0,h0+1),F(x1,h0+1),F(x1,h1),F(x0,h1)];
   shape(hole,DARK,()=>{g().fillStyle='rgba(20,8,4,.45)';trace([F(x0,h1),F(x1,h1),F(x1,h1-6),F(x0,h1-6)]);g().fill();for(const [h,c] of [[h0+8,'#8a3f2a'],[h0+11,'#b98f2c']])pen([F(x0,h),F(x1,h)],c,2);},1.6);
   const w=.085,step=(x1-x0)/n;
   for(let i=0;i<=n;i++){const x=Math.min(x1-.05,Math.max(x0+.05,x0+i*step));
    lathe(x,y-.02,[[h0,.068],[h0+2.5,.048],[(h0+h1)/2,.052],[h1-4,.04],[h1,.072]],S2,M=>{for(const [h,c] of [[h1-5,TEAL],[h1-8,GOLD],[h0+4,RED]])pen([-5,-2,0,2,5].map(t=>M(t,h)),c,1.8);},1.3);}
   box(x0-.02,x1+.02,y-.08,y+.015,h1,h1+2.5,S2,{w:1});};
  // parede lateral: pilastras rasas e um registro de figuras pintadas entre elas
  const torus=(x0,x1,y0,y1,h0,h1)=>{for(const [x,y] of[[x0,y1],[x1,y1],[x1,y0]]){const a=Q(x,y,h0),c=Q(x,y,h1);beam([a,c],3.6,S2);pen([[a[0]-1,a[1]],[c[0]-1,c[1]]],'rgba(255,248,226,.65)',1);}};
  const flank=(x,y0,y1,h0,h1,n)=>{const R=(y,h)=>Q(x,y,h),step=(y1-y0)/n;
   for(let i=0;i<n;i++){const a=y1-i*step-.07,c=y1-(i+1)*step+.07,m=(a+c)/2,hb=h0+4,ht=h1-9;
    shape([R(a,hb),R(c,hb),R(c,ht),R(a,ht)],tone(S,.9),null,1);
    const H=ht-hb,P_=(dy,k)=>R(m-dy,hb+H*k),fig=(dy,col)=>{shape([P_(dy-.035,.08),P_(dy+.035,.08),P_(dy+.022,.42),P_(dy-.022,.42)],'#f6ecd2',null,.7);shape([P_(dy-.028,.42),P_(dy+.028,.42),P_(dy+.042,.68),P_(dy-.042,.68)],col,null,.7);ov(...P_(dy,.8),2,2.2,SKIN,.7);pen([P_(dy-.05,.6),P_(dy-.085,.82)],col,1.6);};
    fig(-.06,SKIN);fig(.08,i%2?TEAL:RED);
    pen([R(a,ht+2),R(c,ht+2)],GOLD,1.4);}};
  // rampa central com corrimãos baixos
  const ramp=(hw,yb,yt,h0,h1)=>{const at=(x,t,d=0)=>Q(x,lp(yb,yt,t),lp(h0,h1,t)+d);
   const side=[Q(hw,yb,h0),Q(hw,yt,h0),at(hw,1)];shape(side,grad(side,lit('R'),S),null,1.6);
   const deck=[at(-hw,0),at(hw,0),at(hw,1),at(-hw,1)];shape(deck,grad(deck,1.06,'#d8bb80'),null,1.8);
   for(let i=1;i<10;i++)pen([at(-hw+.07,i/10),at(hw-.07,i/10)],'rgba(95,62,25,.45)',1.1);
   for(const [a,c] of [[-hw,-hw+.08],[hw-.08,hw]]){const face_=[at(c,0),at(c,1),at(c,1,5),at(c,0,5)];shape(face_,tone(S,.82),null,1.2);
    shape([at(a,0,5),at(c,0,5),at(c,1,5),at(a,1,5)],tone(S2,1.06),null,1.4);
    shape([at(a,0),at(c,0),at(c,0,5),at(a,0,5)],tone(S2,.96),null,1.2);
    ov(...at((a+c)/2,.02,8),3.2,3.2,GOLD,1.3);}};
  // estátua de Osíris encostada no pilar
  const osiris=(x,y,h0)=>{const c=Q(x,y,h0),p=(dx,dh)=>[c[0]+dx,c[1]-dh*.78];
   box(x-.075,x+.075,y-.12,y-.02,h0,h0+22,S2,{w:1.1});
   shape([p(-3.4,0),p(3.4,0),p(2.8,8),p(4.4,15),p(2,18),p(-2,18),p(-4.4,15),p(-2.8,8)],'#f7efda',null,1.3);
   pen([p(-4,13),p(3,17)],SKIN,2);pen([p(4,13),p(-3,17)],SKIN,2);
   ov(...p(0,20.5),2.6,2.8,'#4f8a5c',1.2);
   shape([p(-2.6,22.5),p(2.6,22.5),p(1.6,27),p(0,30),p(-1.6,27)],'#f7efda',null,1.1);ov(...p(0,30.4),1.3,1.3,GOLD,.8);
   pen([p(0,18),p(0,15.5)],'#2a1a10',1.6);};
  // ---- chão ----
  soil(2.3,{c:'#9a7440',k:.5});
  trace([Q(1.95,-1.95,0),Q(2.7,-1.55,0),Q(2.7,1.95,0),Q(1.95,1.95,0)]);g().fillStyle='rgba(45,28,8,.22)';g().fill();
  pad(1.99,'#c9a86b',.42,2);pad(1.9,'#d9bd83',.38);
  for(let i=2;i<9;i++){const t=-1.96+i*.392;pen([Q(t,1.0,0),Q(t,1.96,0)],'rgba(110,78,35,.25)',.8);}
  for(const y of[1.3,1.64])pen([Q(-1.96,y,0),Q(1.96,y,0)],'rgba(110,78,35,.25)',.8);
  // espelhos d'água rentes ao chão
  for(const [a,c] of [[-1.7,-.7],[.7,1.7]]){const r=(x,y)=>Q(x,y,0);shape([r(a,1.2),r(c,1.2),r(c,1.78),r(a,1.78)],S2,null,1.6);
   shape([r(a+.08,1.28),r(c-.08,1.28),r(c-.08,1.7),r(a+.08,1.7)],'#3f93ad',null,1.2);pen([r(a+.16,1.36),r(c-.4,1.36)],'rgba(220,245,250,.75)',1.4);
   for(const [u,v] of [[.3,1.55],[.62,1.45],[.75,1.6]]){const p=r(lp(a,c,u),v);ov(p[0],p[1],4,2.2,'#4f8a46',.9);ov(p[0]+1,p[1]-1.6,1.7,1.5,'#f4dbe4',.7);}}
  // ---- três andares ----
  box(-1.75,1.75,-1.75,.9,0,30,S,{stone:true,top:false});
  gallery(-1.66,-.44,.9,2,20,4);gallery(.44,1.66,.9,2,20,4);
  flank(1.75,-1.6,.78,1,30,6);
  torus(-1.75,1.75,-1.75,.9,0,23);
  crownT(-1.75,1.75,-1.75,.9,30);
  box(-1.38,1.38,-1.75,-.1,33,60,S,{stone:true,top:false});
  gallery(-1.3,-.42,-.1,34,50,3);gallery(.42,1.3,-.1,34,50,3);
  flank(1.38,-1.65,-.2,33,60,4);
  torus(-1.38,1.38,-1.75,-.1,33,53);
  crownT(-1.38,1.38,-1.75,-.1,60);
  // santuário
  box(-.95,.95,-1.75,-1.05,63,96,S,{stone:true,top:false});
  flank(.95,-1.7,-1.1,64,96,2);
  { const F=(x,h)=>Q(x,-1.05,h);
    shape([F(-.2,63),F(.2,63),F(.2,80),F(-.2,80)],GOLD,null,1.6);shape([F(-.14,63),F(.14,63),F(.14,76),F(-.14,76)],'#241207',null,1.2);
    const c=F(0,85);for(const sg of[-1,1])shape([c,F(sg*.36,88),F(sg*.31,83),F(sg*.17,81)],TEAL,null,1);ov(c[0],c[1],4,4,'#d9542f',1.3); }
  torus(-.95,.95,-1.75,-1.05,63,89);
  for(const x of[-.72,-.42,.42,.72])osiris(x,-.95,63);
  crownT(-.95,.95,-1.75,-1.05,96);
  { const t=Q(0,-1.4,130),a=Q(-.34,-1.06,99),c=Q(.34,-1.06,99),d=Q(.34,-1.74,99);
    shape([a,c,t],tone('#f6c945',lit('L')),null,1.8);shape([c,d,t],tone('#f6c945',lit('R')),null,1.8);pen([c,t],'#fff0a8',1.6); }
  for(const x of[-.86,.86])pennant(Q(x,-1.2,99),24,19,BLUE,BLUE_D,true,x>0?1.6:0);
  // rampas por último, de trás para a frente
  ramp(.34,.62,-.1,33,63);
  ramp(.38,1.86,.9,0,33);
 });
 return temple;
})();

const pyramid = (() => {
 const ADJ=true;
 const S2='#f0dbab',TEAL='#2f7f9a',RED='#b5492f',GOLD='#e9b93a';
 const pyramid=b=>scene(b,()=>{
  const g=()=>dr.ctx,big=b.size===5,m=b.size/2,a=m-.34,H=big?180:108,hc=H*.82;
  const A=h=>a*(1-h/H);
  const grad=(pts,k,c)=>{const ys=pts.map(p=>p[1]);return flat(c,k,Math.min(...ys),Math.max(...ys));};
  soil(b.size*.6,{c:'#9a7440',k:.5});
  trace([Q(a,-a,0),Q(a+(big?1.5:.9),-a+(big?.8:.5),0),Q(a+(big?1.5:.9),a*.8,0),Q(a,a,0)]);g().fillStyle='rgba(45,28,8,.24)';g().fill();
  pad(m-.02,'#c9a86b',.4,2);pad(m-.11,'#dcc08a',.36);
  const FL=(s,h)=>Q(-a+s/EDGE_PX,A(h),h),FR=(s,h)=>Q(A(h),a-s/EDGE_PX,h),len=2*a*EDGE_PX;
  const face=(pts,M,k,c)=>shape(pts,grad(pts,k,c),()=>{stones(M,0,len,0,H,{row:8,block:15,ink:.22,all:.5});
    for(const [h,col,d] of [[7,RED,4],[13,TEAL,3]])shape([M(0,h),M(len,h),M(len,h+d),M(0,h+d)],col,null,.8);},2);
  face([Q(-a,a,0),Q(a,a,0),Q(0,0,H)],FL,lit('L')*1.06,'#ead29a');
  face([Q(a,a,0),Q(a,-a,0),Q(0,0,H)],FR,lit('R')*1.02,'#e0c58c');
  // ponta dourada
  const c=A(hc),cl=[Q(-c,c,hc),Q(c,c,hc),Q(0,0,H)],cr=[Q(c,c,hc),Q(c,-c,hc),Q(0,0,H)];
  shape(cl,grad(cl,1.08,'#f6c945'),null,1.8);shape(cr,grad(cr,.82,'#f6c945'),null,1.8);
  beam([Q(-c,c,hc),Q(c,c,hc),Q(c,-c,hc)],2.4,'#b98a22');
  // bordão nas três arestas
  for(const [x,y,h] of[[-a,a,hc],[a,a,hc],[a,-a,hc]]){const k=1-h/H,p=Q(x,y,0),q=Q(x*k,y*k,h);beam([p,q],big?3.6:3,S2);pen([[p[0]-1,p[1]],[q[0]-1,q[1]]],'rgba(255,248,226,.65)',1);}
  pen([Q(c,c,hc),Q(0,0,H)],'#fff0a8',1.8);
  // portal saliente na face da esquerda
  const w=big?.62:.44,hp=big?46:33,y1=a+.2;
  const side=[Q(w,y1,0),Q(w,A(0),0),Q(w,A(hp),hp),Q(w,y1,hp)];shape(side,grad(side,lit('R'),'#d9bd83'),null,1.8);
  const front=[Q(-w,y1,0),Q(w,y1,0),Q(w,y1,hp),Q(-w,y1,hp)];const F=(s,h)=>Q(s/EDGE_PX,y1,h);
  shape(front,grad(front,lit('L')*1.04,S2),()=>{stones((s,h)=>Q(-w+s/EDGE_PX,y1,h),0,2*w*EDGE_PX,0,hp,{row:7,block:12,ink:.18,all:.4});under((s,h)=>Q(-w+s/EDGE_PX,y1,h),0,2*w*EDGE_PX,hp,5,.3);},1.8);
  if(!ADJ)gateAt(F,0,big?19:14,hp-(big?15:12),{stone:'#c79a55',wood:'#7a4a24',trim:TEAL});
  else{ const v=(big?19:14)/2,d=hp-(big?15:12),T=(a,b,c,e,h0,h1,col,w)=>shape([F(-a,h0),F(a,h0),F(b,h1),F(-b,h1)],col,null,w);
    T(v+5,v+3,0,0,0,d+2,'#c79a55',1.6);T(v+1.6,v-.2,0,0,0,d,TEAL,1);T(v,v-1.8,0,0,0,d-1.6,'#7a4a24',1.2);
    for(let i=-2;i<=2;i++)pen([F(i*v/3,0),F(i*v*.8/3,d-1.6)],'rgba(36,20,12,.55)',.7);pen([F(0,0),F(0,d-1.6)],'#24140c',1);
    for(const q of[.3,.68])pen([F(-v+1,d*q),F(v-1,d*q)],'#3c3a42',1.3);for(const sg of[-1,1])pen([F(sg*2.2,d*.46),F(sg*2.6,d*.46)],GOLD,1.8);
    // verga reta com cornija em gola
    T(v+3,v+3,0,0,d+2,d+5,S2,1.4);T(v+3,v+6,0,0,d+5,d+9,'#c79a55',1.4);for(let i=-3;i<=3;i++)pen([F(i*v/3.4,d+5.4),F(i*(v+3)/3.4,d+8.6)],[TEAL,RED][(i+3)%2],1.6);
  }
  const top=[Q(-w,y1,hp),Q(w,y1,hp),Q(w,A(hp),hp),Q(-w,A(hp),hp)];shape(top,tone(S2,1.08),null,1.8);
  // coroamento pintado e beiral do portal
  { const o=.07,L=[Q(-w-o,y1+o,hp),Q(w+o,y1+o,hp),Q(w+o,y1+o,hp+6),Q(-w-o,y1+o,hp+6)],R=[Q(w+o,y1+o,hp),Q(w+o,A(hp+6),hp),Q(w+o,A(hp+6),hp+6),Q(w+o,y1+o,hp+6)];
    shape(L,grad(L,1.05,S2),null,1.6);shape(R,grad(R,.8,S2),null,1.6);
    shape([Q(-w-o,y1+o,hp+6),Q(w+o,y1+o,hp+6),Q(w+o,A(hp+6),hp+6),Q(-w-o,A(hp+6),hp+6)],tone(S2,1.1),null,1.6);
    const n=big?11:8;for(let i=1;i<n;i++){const x=-w-o+2*(w+o)*i/n;pen([Q(x,y1+o,hp+1),Q(x,y1+o,hp+5)],[TEAL,GOLD,RED,GOLD][i%4],2.4);}
    beam([Q(-w-o,y1+o,hp),Q(w+o,y1+o,hp),Q(w+o,A(hp),hp)],2,GOLD); }
  { const h=hp-(big?7:6),c0=F(0,h),k=big?1:.75;for(const sg of[-1,1])shape([c0,F(sg*20*k,h+4*k),F(sg*17*k,h-1),F(sg*9*k,h-3*k)],TEAL,null,1);ov(c0[0],c0[1],3.6*k,3.6*k,'#d9542f',1.2); }
  // degraus
  for(let i=0;i<2;i++){const d=y1+.26-i*.12,h0=i*2.5,h1=h0+2.5,e=w*.75;
    shape([Q(e,d,h0),Q(e,y1,h0),Q(e,y1,h1),Q(e,d,h1)],tone(S2,.78),null,1.3);
    shape([Q(-e,d,h0),Q(e,d,h0),Q(e,d,h1),Q(-e,d,h1)],tone(S2,.98),null,1.3);
    shape([Q(-e,d,h1),Q(e,d,h1),Q(e,y1,h1),Q(-e,y1,h1)],tone(S2,1.1),null,1.3);}
  for(const [x,cl_] of[[-w-(big?.95:.62),0],[w+(big?.75:.52),1.6]])pennant(Q(x,a+.16,0),big?48:36,big?20:16,BLUE,BLUE_D,true,cl_);
 });
 return pyramid;
})();

const obelisk = (() => {
 const S='#e3c58c',S2='#f0dbab',TEAL='#2f7f9a',RED='#b5492f',GOLD='#e9b93a';
 const obelisk=b=>scene(b,()=>{
  const g=()=>dr.ctx;
  const grad=(pts,k,c)=>{const ys=pts.map(p=>p[1]);return flat(c,k,Math.min(...ys),Math.max(...ys));};
  // tronco com o mesmo talude nas quatro faces
  const frustum=(a0,a1,h0,h1,c,o={})=>{const L=[Q(-a0,a0,h0),Q(a0,a0,h0),Q(a1,a1,h1),Q(-a1,a1,h1)],R=[Q(a0,a0,h0),Q(a0,-a0,h0),Q(a1,-a1,h1),Q(a1,a1,h1)];
   const A=h=>lp(a0,a1,(h-h0)/(h1-h0)),FL=(u,h)=>Q(u*A(h),A(h),h),FR=(u,h)=>Q(A(h),-u*A(h),h);
   for(const [pts,F,k] of [[L,FL,lit('L')*1.06],[R,FR,lit('R')*1.02]])shape(pts,grad(pts,k,c),()=>{if(o.stone){const len=2*a0*EDGE_PX,M=(s,h)=>Q(-a0+s/EDGE_PX,A(h),h);
      stones(F===FL?M:(s,h)=>Q(A(h),a0-s/EDGE_PX,h),0,len,h0,h1,{row:6.4,block:11,ink:.2,all:.5});}o.paint&&o.paint(F);},1.8);
   if(o.top!==false)shape([Q(-a1,a1,h1),Q(a1,a1,h1),Q(a1,-a1,h1),Q(-a1,-a1,h1)],tone(o.tc||c,1.14),null,1.6);};
  const edges=(a0,a1,h0,h1,w=3)=>{for(const [x,y] of[[-1,1],[1,1],[1,-1]]){const p=Q(x*a0,y*a0,h0),q=Q(x*a1,y*a1,h1);beam([p,q],w,S2);pen([[p[0]-1,p[1]],[q[0]-1,q[1]]],'rgba(255,248,226,.65)',.9);}};
  soil(1.25,{c:'#9a7440',k:.5});
  trace([Q(.6,-.6,0),Q(2.1,.0,0),Q(2.1,.5,0),Q(.6,.6,0)]);g().fillStyle='rgba(45,28,8,.24)';g().fill();
  pad(.98,'#c9a86b',.3,2);pad(.9,'#dcc08a',.27);
  // degraus e pedestal
  frustum(.68,.68,0,5,S,{tc:S2});frustum(.56,.56,5,10,S,{tc:S2});
  frustum(.44,.41,10,37,S,{stone:true,top:false});
  frustum(.47,.47,37,42,S2,{tc:S2});
  beam([Q(-.47,.47,37),Q(.47,.47,37),Q(.47,-.47,37)],2.2,GOLD);
  edges(.44,.41,10,37,2.6);
  // faixa pintada e estandarte do time no pedestal
  for(const [F] of [[(u,h)=>Q(u*.425,.425,h)],[(u,h)=>Q(.425,-u*.425,h)]]){for(const [h,c,d] of [[13,RED,3],[30,TEAL,3.5]])shape([F(-.92,h),F(.92,h),F(.92,h+d),F(-.92,h+d)],c,null,.9);
    for(let i=0;i<7;i++){const u=-.75+i*.25,p=F(u,22);if(i%3===0)ov(p[0],p[1],2,2.4,TEAL,.8);else if(i%3===1)shape([[p[0]-2.4,p[1]+2.4],[p[0],p[1]-2.8],[p[0]+2.4,p[1]+2.4]],RED,null,.8);else pen([[p[0]-2.4,p[1]-2],[p[0]+2.4,p[1]+2]],'#7a4f26',1.6);}}
  cloth((s,h)=>Q(s/EDGE_PX,.445,h),0,35,12,22,BLUE,BLUE_D,true);
  // fuste
  const a0=.27,a1=.17,h0=42,h1=166;
  frustum(a0,a1,h0,h1,'#ecd29a',{top:false,paint:F=>{
    shape([F(-.42,h0+8),F(.42,h0+8),F(.42,h1-10),F(-.42,h1-10)],'rgba(150,105,45,.2)',null,.9);
    for(let i=0,h=h0+16;h<h1-16;h+=11,i++){const p=F(0,h),x=p[0],y=p[1],k=i%5;
      if(k===0)ov(x,y,2.3,2.8,RED,.9);
      else if(k===1){pen([[x-3,y+1],[x,y-3],[x+3,y+1]],'#6d4420',1.6);ov(x,y+2.5,1.2,1.2,'#6d4420');}
      else if(k===2)shape([[x-3,y+2.5],[x,y-3],[x+3,y+2.5]],TEAL,null,.9);
      else if(k===3){pen([[x-3,y-2],[x+3,y-2]],'#6d4420',1.7);pen([[x-3,y+2],[x+3,y+2]],'#6d4420',1.7);}
      else{ov(x,y-1,2.6,1.6,'#6d4420');pen([[x,y],[x,y+4]],'#6d4420',1.4);}}
    for(const h of[h0+3,h1-6])shape([F(-1,h),F(1,h),F(1,h+2.5),F(-1,h+2.5)],TEAL,null,.8);}});
  edges(a0,a1,h0,h1,2.4);
  // ponta dourada
  { const tip=Q(0,0,h1+24),L=[Q(-a1,a1,h1),Q(a1,a1,h1),tip],R=[Q(a1,a1,h1),Q(a1,-a1,h1),tip];
    shape(L,grad(L,1.1,'#f6c945'),null,1.8);shape(R,grad(R,.82,'#f6c945'),null,1.8);beam([Q(-a1,a1,h1),Q(a1,a1,h1),Q(a1,-a1,h1)],2,'#b98a22');pen([Q(a1,a1,h1),tip],'#fff0a8',1.6);}
  // braseiros nos cantos da esquerda e da direita: não cobrem o obelisco
  for(const [x,y] of[[-.72,.72],[.72,-.72]]){lathe(x,y,[[0,.11],[3,.055],[12,.055],[17,.15],[19,.15]],'#b9833a',M=>pen([-6,-3,0,3,6].map(s=>M(s,14)),TEAL,2.4));lid(x,y,.13,19,'#3a2412',1.2);campfire(Q(x,y,19),.6);}
 });
 return obelisk;
})();

const nile = (() => {
 const ADJ=true;
 const S='#e3c58c',S2='#f0dbab',MUD='#c99a62',TEAL='#2f7f9a',RED='#b5492f',GOLD='#e9b93a',LINEN='#f4ecd8',BLACK='#2b2228';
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
  const rslab=(x0,x1,y0,y1,h0,h1,r,c,band)=>{const G_=g(),lo=ring(x0,x1,y0,y1,r,0),n=lo.length,low=lo.map(p=>Q(p[0],p[1],h0)),up=lo.map(p=>{const bt=(ADJ&&c===MUD&&h0===0)?.11:0;return Q(p[0]+(p[0]>(x0+x1)/2?-bt:bt),p[1]+(p[1]>(y0+y1)/2?-bt:bt),h1);});
    const xs=up.map(p=>p[0]),mn=Math.min(...xs),mx=Math.max(...xs);
    G_.lineJoin='round';G_.strokeStyle=INK;G_.lineWidth=2.1;for(const p of[low,up]){poly_(p);G_.stroke();}
    for(const i of[0,n-1]){}
    const side=G_.createLinearGradient(mn,0,mx,0);side.addColorStop(0,tone(c,1.02));side.addColorStop(.5,tone(c,.94));side.addColorStop(1,tone(c,.66));
    const ext=xs.indexOf(mn),ex2=xs.indexOf(mx);pen([low[ext],up[ext]],INK,1.8);pen([low[ex2],up[ex2]],INK,1.8);
    G_.fillStyle=side;poly_(low);G_.fill();for(let i=0;i<n;i++){const j=(i+1)%n;poly_([low[i],low[j],up[j],up[i]]);G_.fill();G_.strokeStyle=side;G_.lineWidth=.8;G_.stroke();}
    if(band){for(let i=0;i<n;i++){const j=(i+1)%n,p=lo[i],q=lo[j];if((q[1]-p[1])+(p[0]-q[0])>0)pen([Q(p[0],p[1],band[0]),Q(q[0],q[1],band[0])],band[1],3);}}
    const top=G_.createLinearGradient(mn,0,mx,0);top.addColorStop(0,tone(c,1.2));top.addColorStop(1,tone(c,1.04));poly_(up);G_.fillStyle=top;G_.fill();G_.strokeStyle=INK;G_.lineWidth=1.4;G_.stroke();};
 // cada parte: [p0,r0,p1,r1]; p=[x,y,h] no mundo
 const blob=(parts,grow,dx,dy,k,color)=>{const G_=g();G_.fillStyle=color;G_.beginPath();for(const [a,ra,b_,rb] of parts){const A=Q(...a),B=Q(...b_),n=Math.max(2,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/.6));
   for(let i=0;i<=n;i++){const t=i/n,r=lp(ra,rb,t)*k+grow,x=lp(A[0],B[0],t)+dx*lp(ra,rb,t),y=lp(A[1],B[1],t)+dy*lp(ra,rb,t);G_.moveTo(x+r,y);G_.arc(x,y,Math.max(.3,r),0,7);}}G_.fill();};
 // cut = quanto da ponta presa ao corpo fica sem contorno, para a junção sumir
 const solid=(parts,cols,cut=0,line=INK,w=1.3)=>{if(ADJ){line=INK;w=1;}const edge=parts.map((p,i)=>{if(i||!cut)return p;const [a,ra,b_,rb]=p;return[a.map((v,j)=>lp(v,b_[j],cut)),lp(ra,rb,cut),b_,rb];});
   blob(edge,w,0,0,1,line);blob(parts,0,0,0,1,cols[0]);blob(parts,0,-.14,-.14,.8,cols[1]);blob(parts,0,-.3,-.32,.42,cols[2]);};
 const house=b=>scene(b,()=>{
  ground(1.5);
  // salão de cantos redondos
  rslab(-1.27,1.27,-1.32,-.35,0,54,.2,MUD);
  { const M=(t,h)=>Q(-1.07+t/EDGE_PX,-.35-(ADJ?.11*h/54:0),h);stones(M,0,2.14*EDGE_PX,2,52);under(M,0,2.14*EDGE_PX,54,6,.25);
    const R=(t,h)=>Q(1.27-(ADJ?.11*h/54:0),-.55-t/EDGE_PX,h);stones(R,0,.57*EDGE_PX,2,52); }
  { const F=(x,h)=>Q(x,-.35-(ADJ?.11*h/54:0),h),G_=g();
    const arch=(w,h0,hs,ht,fill)=>{G_.beginPath();G_.moveTo(...F(-w,h0));G_.lineTo(...F(-w,hs));G_.quadraticCurveTo(...F(-w,ht),...F(0,ht));G_.quadraticCurveTo(...F(w,ht),...F(w,hs));G_.lineTo(...F(w,h0));G_.closePath();G_.fillStyle=fill;G_.fill();G_.strokeStyle=INK;G_.lineWidth=1.5;G_.stroke();};
    const dx=ADJ?0:-.28,arch2=(w,h0,hs,ht,fill)=>{G_.beginPath();G_.moveTo(...F(dx-w,h0));G_.lineTo(...F(dx-w,hs));G_.quadraticCurveTo(...F(dx-w,ht),...F(dx,ht));G_.quadraticCurveTo(...F(dx+w,ht),...F(dx+w,hs));G_.lineTo(...F(dx+w,h0));G_.closePath();G_.fillStyle=fill;G_.fill();G_.strokeStyle=INK;G_.lineWidth=1.5;G_.stroke();};arch2(.3,0,24,33,S2);arch2(.2,0,20,27,'#2a170a');
    for(const x of(ADJ?[]:[-.92])){const c=F(x,29);ov(c[0],c[1],7,9,S2,1.5);ov(c[0],c[1],4,6,'#2a170a',1.1);pen([F(x,23),F(x,35)],'#8a6236',1.3);}
    // olho de Hórus inteiro, com folga até a cornija
    const c=F(ADJ?0:-.28,42);pen([[c[0]-9,c[1]-4],[c[0],c[1]-7],[c[0]+10,c[1]+1]],TEAL,2);ov(c[0],c[1],6,3.2,LINEN,1.1);ov(c[0],c[1],2,2.2,BLACK);pen([[c[0]-1,c[1]+3],[c[0]-3,c[1]+7]],TEAL,1.5); }
  rslab(-1.34,1.34,-1.39,-.28,54,61,.24,S2);
  { const n=16;for(let i=2;i<n-1;i++){const x=lp(-1.34,1.34,i/n);pen([Q(x,-.28,56),Q(x,-.28,59)],[TEAL,GOLD,RED,GOLD][i%4],2.4);} }
  rslab(-.98,-.3,-1.15,-.62,61,67,.2,MUD);rslab(.42,.98,-1.1,-.66,61,66,.18,MUD);
  for(const x of[-1.14,1.14])pennant(Q(x,-.5,61),22,18,BLUE,BLUE_D,true,x>0?1.6:0);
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
  // Anúbis deitado, virado para a frente (eixo y), sobre cofre baixo dentro do chão
  { const cx_=1.19,y0=.3,y1=1.3,top=12,hw=.18,U=.62;
    box(cx_-hw,cx_+hw,y0-.02,y1,0,top,S,{stone:true,tc:S2});
    pen([Q(cx_-hw,y1,top-3),Q(cx_+hw,y1,top-3),Q(cx_+hw,y0,top-3)],GOLD,2.2);
    const G_=g(),A=(dx)=>(u,v)=>Q(cx_+dx,y0+.02+u*U/35.8,top+v*U);
    const draw=(dx,cmds)=>{const F=A(dx);G_.beginPath();for(const [k,...p] of cmds){if(k==='M')G_.moveTo(...F(p[0],p[1]));else if(k==='L')G_.lineTo(...F(p[0],p[1]));else G_.quadraticCurveTo(...F(p[0],p[1]),...F(p[2],p[3]));}G_.closePath();};
    const body=[['M',5,1],['C',-2,8,3,18,13,18],['C',21,18,25,13,29,16],['C',31,22,31,30,30,39],['C',31,44,37,45,41,42],['C',44,40,45,38,48,37.5],['L',56,35.5],['C',59,34,58,31,55,31],['L',45,30.5],['C',41,29,40,26,40,23],['C',42,17,42,11,39,7],['L',52,6],['C',58,6,58,0,52,0],['L',9,0],['C',7,0,6,0,5,1]];
    const nearEar=[['M',34,41],['C',34,50,35,57,37,62],['C',41,56,43,49,42,41]],farEar=[['M',25,39],['C',21,47,20,54,20,60],['C',27,55,32,49,34,43]];
    const farPaw=[['M',34,9],['L',50,8],['C',55,8,55,2,50,2],['L',34,2]];
    G_.lineJoin=G_.lineCap='round';
    const solid3=(cmds,d0,d1,side,face)=>{const n=10;for(let i=0;i<=n;i++){draw(d0+(d1-d0)*i/n,cmds);G_.strokeStyle=INK;G_.lineWidth=2.4;G_.stroke();}
      for(let i=0;i<=n;i++){draw(d0+(d1-d0)*i/n,cmds);G_.fillStyle=side;G_.fill();}
      draw(d1,cmds);G_.fillStyle=face;G_.fill();};
    solid3(farEar,-.09,-.05,'#1b1520','#2a2230');
    solid3(farPaw,-.14,-.08,'#1b1520','#2a2230');
    solid3(body,-.07,.07,'#4a3d55','#2b2332');
    solid3(nearEar,.03,.08,'#4a3d55','#2b2332');
    const L=A(.07),line=(pts,c,w)=>pen(pts.map(p=>L(...p)),c,w);
    shape([L(36,45),L(37,56),L(40,45)],GOLD,null,.7);
    line([[6,9],[8,14],[13,15.5],[20,13]],'#83709a',1.6);
    line([[9,2],[7,8],[11,12],[18,11],[22,5],[29,3]],INK,1.4);
    line([[39,6.5],[31,5]],INK,1.2);
    line([[30.5,29],[35,24.5],[40,26]],GOLD,3.2);line([[31,26],[36,21],[41,23]],'#2f7f9a',1.8);
    const e=L(43,37);ov(e[0],e[1],2.2,1.5,GOLD,.7);ov(e[0],e[1],.9,.9,'#000',0);
    const n=L(56,33.5);ov(n[0],n[1],1.4,1.2,'#000',0);
    for(const u of[52,54])line([[u,3.6],[u+1,.8]],GOLD,.9);
    // cauda enrolada no tampo, junto do corpo
    const t=[Q(cx_+.1,y0+.1,top+5),Q(cx_+.15,y0+.2,top+1.5),Q(cx_+.15,y0+.42,top+1.5),Q(cx_+.13,y0+.52,top+2)];
    pen(t,INK,5.6);pen(t,'#372c41',3.6); }
  // vasos canópicos no chão, na frente
  [['#f0dbab',0,-1.0],['#4f8a5c',1,-.68],[BLACK,0,-.36],['#a85a34',2,-.04]].forEach(([c,k,x],i)=>jar(x+.3,1.22,0,c,k));
 });
 // ---------- Colosso sentado (2x2) ----------
 const colossus=b=>scene(b,()=>{
  ground(1.08);
  // base quadrada, como na primeira versão
  box(-.66,.66,-.84,.74,0,9,S,{stone:true,tc:S2});
  // encosto de topo redondo
  { const G_=g(),arch=[[-.62,11],[.62,11]];for(let i=0;i<=24;i++){const t=i/24*Math.PI;arch.push([Math.cos(t)*.62,84+Math.sin(t)*36]);}
    const bk=arch.map(p=>Q(p[0],-.8,p[1])),fr=arch.map(p=>Q(p[0],-.6,p[1])),P2=pts=>{G_.beginPath();pts.forEach((p,i)=>i?G_.lineTo(...p):G_.moveTo(...p));G_.closePath();};
    G_.lineJoin='round';for(const p of[bk,fr]){P2(p);G_.strokeStyle=INK;G_.lineWidth=ADJ?2:2.6;G_.stroke();}
    G_.fillStyle=tone('#c9a56e',.74);P2(bk);G_.fill();for(let i=0;i<arch.length;i++){const j=(i+1)%arch.length;P2([bk[i],bk[j],fr[j],fr[i]]);G_.fill();}
    P2(fr);G_.fillStyle='#d6b47d';G_.fill();G_.strokeStyle=INK;G_.lineWidth=1.3;G_.stroke();
    for(const [r,col] of[[.53,TEAL],[.46,GOLD]]){const l=[Q(-r,-.6,20)];for(let i=24;i>=0;i--){const t=i/24*Math.PI;l.push(Q(Math.cos(t)*r,-.6,84+Math.sin(t)*36*r/.62));}l.push(Q(r,-.6,20));pen(l,col,2.6);} }
  // assento quadrado
  box(-.6,.6,-.62,.1,11,44,'#d4b27c',{stone:true,tc:S2});
  cloth((s,h)=>Q(.61,-.14-s/EDGE_PX,h),0,36,11,19,BLUE,BLUE_D,true);
  const ST=['#b8955e','#dcbd85','#f2dcaa'],SF=['#a98752','#cfae77','#e8d09b'],LN=['#c9bc9c','#ece3cc','#fffaea'],SOFT='rgba(70,44,16,.9)';
  const arm=s=>{const c=s<0?ST:SF;return[[[s*.38,-.38,91],9.5,[s*.52,-.34,66],6.6],[[s*.52,-.34,66],6.6,[s*.34,.06,66],5]];};
  const hand=s=>[[[s*.34,.06,66],4.8,[s*.25,.24,64.5],4.6],[[s*.25,.24,64.5],4.6,[s*.22,.34,63],3]];
  const fingers=s=>{for(const k of[-.035,.025])pen([Q(s*.24+k,.24,69),Q(s*.22+k,.35,65)],'rgba(80,52,20,.6)',.9);};
  const leg=s=>[[[s*.2,-.3,54],11,[s*.24,.3,55],8.6],[[s*.24,.3,55],8.4,[s*.24,.33,40],7.4],[[s*.24,.33,40],7.4,[s*.24,.38,17],4.8],[[s*.24,.38,17],5,[s*.24,.62,15],4.4]];
  // quadril e tronco: cintura fina e peito largo
  solid([[[-.17,-.34,54],12,[.17,-.34,54],12],[[0,-.36,56],13,[0,-.38,68],11],[[0,-.38,68],11,[0,-.37,84],15],[[-.24,-.37,88],11,[.24,-.37,88],11],[[0,-.36,90],9,[0,-.34,104],6.4]],ST);
  { pen([Q(-.33,-.2,84),Q(-.16,-.14,80),Q(0,-.14,83),Q(.16,-.14,80),Q(.33,-.2,84)],'rgba(90,60,25,.45)',1.4);pen([Q(0,-.14,79),Q(0,-.12,66)],'rgba(90,60,25,.3)',1.1); }
  const limb=(s,isArm)=>{if(isArm){solid(arm(s),s<0?ST:SF,.22,SOFT,1.1);solid(hand(s),s<0?ST:SF,.3,SOFT,1.1);fingers(s);
      pen([Q(s*.33-.08,.09,69),Q(s*.33,.1,70.5),Q(s*.33+.08,.09,68)],GOLD,2.6);}
    else{solid(leg(s),s<0?ST:SF,.12,SOFT,1.3);
      pen([Q(s*.24-.1,.42,24),Q(s*.24+.1,.42,23)],GOLD,2.2);pen([Q(s*.24,.63,19),Q(s*.24,.68,12)],'rgba(80,52,20,.6)',1);}};
  limb(-1,false);limb(1,false);
  { const kilt=[[[-.2,-.3,55],11.4,[-.236,.17,55.6],9.4],[[.2,-.3,55],11.4,[.236,.17,55.6],9.4],[[-.14,-.26,56],10,[.14,-.26,56],10],[[-.12,0,56],8,[.12,0,56],8]];
    blob(kilt,ADJ?1:1.3,0,0,1,ADJ?INK:SOFT);blob(kilt,0,0,0,1,'#cbbd9c');blob(kilt,0,-.12,-.12,.84,'#e9dfc6');
    for(const s of[-1,1]){pen([Q(s*.236-.16,.17,58),Q(s*.236,.19,65),Q(s*.236+.16,.17,56)],GOLD,2.6);for(const k of[-.06,.06])pen([Q(s*.21+k,-.2,66),Q(s*.232+k,.1,64.5)],'rgba(130,105,70,.4)',1);}
    pen([Q(-.36,-.3,62),Q(-.16,-.2,68),Q(0,-.18,66),Q(.16,-.2,68),Q(.36,-.3,60)],GOLD,3); }
  // pala do saiote entre os joelhos
  shape([Q(-.08,.14,64),Q(.08,.14,64),Q(.12,.42,30),Q(-.12,.42,30)],GOLD,null,1.3);for(const h of[37,45,53])pen([Q(-.1,.38,h),Q(.1,.38,h)],TEAL,2.2);
  limb(-1,true);limb(1,true);
  // acabamento: braceletes, joelho, canela e fivela
  for(const k of[-1,1]){pen([Q(k*.45-.09,-.3,79),Q(k*.46,-.24,77),Q(k*.45+.09,-.3,77)],GOLD,3);pen([Q(k*.45-.09,-.3,75),Q(k*.46,-.24,73),Q(k*.45+.09,-.3,73)],TEAL,1.6);
    pen([Q(k*.24-.05,.42,52),Q(k*.24,.45,49),Q(k*.24+.06,.42,51)],'rgba(90,60,25,.55)',1.2);pen([Q(k*.24,.42,44),Q(k*.24,.45,30)],'rgba(255,248,226,.7)',1.6);
    for(const d of[-.04,.02])pen([Q(k*.24+d,.64,17),Q(k*.24+d,.7,12.5)],'rgba(80,52,20,.65)',.9);}
  { const f=Q(0,-.15,66);ov(f[0],f[1],4.2,3.2,GOLD,1.1);ov(f[0],f[1],1.6,1.4,TEAL); }
  // toucado atrás da cabeça
  const path=(F,cmds)=>{const G_=g();G_.beginPath();for(const [k,...p] of cmds){if(k==='M')G_.moveTo(...F(p[0],p[1]));else if(k==='L')G_.lineTo(...F(p[0],p[1]));else G_.quadraticCurveTo(...F(p[0],p[1]),...F(p[2],p[3]));}G_.closePath();};
  const fig=(F,cmds,fill,paint,w=1.6)=>{const G_=g();path(F,cmds);G_.lineJoin='round';G_.strokeStyle=INK;G_.lineWidth=w;G_.stroke();G_.fillStyle=fill;G_.fill();if(paint){G_.save();path(F,cmds);G_.clip();paint();G_.restore();}};
  const H=(x,h)=>Q(x,-.22,h);
  const nemes=[['M',-.4,87],['L',-.21,88],['C',-.17,98,-.19,106],['L',.19,106],['C',.17,98,.21,88],['L',.4,87],['C',.4,104,.29,114],['C',.31,134,0,135],['C',-.31,134,-.29,114],['C',-.4,104,-.4,87]];
  { const G_=g(),depth=(y)=>(x,h)=>Q(x,y,h),ys=[];for(let i=0;i<=12;i++)ys.push(-.48+i*.022);
    G_.lineJoin='round';for(const y of ys){path(depth(y),nemes);G_.strokeStyle=INK;G_.lineWidth=2.8;G_.stroke();}
    for(const y of ys){const D=depth(y);path(D,nemes);G_.fillStyle='#b08a30';G_.fill();} for(const [h,x] of[[92,.405],[103,.355],[114,.29],[125,.2]])pen([Q(x,-.26,h),Q(x,-.475,h)],'#2a6d83',3.4); }
  fig(H,nemes,GOLD,()=>{for(let h=84;h<142;h+=5.5)pen([H(-.5,h),H(0,h+4),H(.5,h)],TEAL,2.3);pen([H(-.27,112),H(-.22,128),H(0,132)],'rgba(255,240,190,.6)',2);},1.2);
  // faixa na testa
  pen([H(-.22,117.5),H(0,123),H(.22,117.5)],INK,5);pen([H(-.22,117.5),H(0,123),H(.22,117.5)],GOLD,3.2);
  // rosto redondo com volume
  const face_=[['M',-.2,118],['C',0,126,.2,118],['C',.22,102,.08,98],['C',0,95,-.08,98],['C',-.22,102,-.2,118]];
  fig(H,face_,'#e2c48d',()=>{const G_=g(),c=H(-.04,112),gr=G_.createRadialGradient(c[0]-2,c[1]-3,2,c[0],c[1],17);gr.addColorStop(0,'#f6e3b4');gr.addColorStop(.6,'#e2c48d');gr.addColorStop(1,'#b4905a');G_.fillStyle=gr;G_.fillRect(c[0]-25,c[1]-25,50,50);});
  for(const s of[-1,1]){const e=H(s*.085,111);ov(e[0],e[1],2.8,1.5,'#fff',.9);ov(e[0],e[1],1.1,1.2,BLACK);pen([H(s*.02,114),H(s*.085,115.5),H(s*.16,113.5)],BLACK,1.3);pen([H(s*.13,111),H(s*.18,110.5)],BLACK,1.1);}
  pen([H(0,111),H(-.02,105),H(.025,104.5)],'rgba(110,70,30,.85)',1.2);pen([H(-.05,101),H(0,100.4),H(.05,101)],'#8a4a2a',1.8);
  fig(H,[['M',-.035,97],['L',.035,97],['C',.06,88,.045,84],['C',0,81,-.045,84],['C',-.06,88,-.035,97]],TEAL,()=>{for(const h of[86,90,94])pen([H(-.07,h),H(.07,h)],GOLD,1.3);},1.3);
  fig(H,[['M',-.03,121],['L',.03,121],['C',.03,128,.06,131],['C',.02,139,-.035,134],['C',-.03,128,-.03,121]],GOLD,null,1.3);
  // colar largo sobre os ombros
  { const c=[Q(-.34,-.2,95),Q(-.2,-.12,87),Q(0,-.1,83),Q(.2,-.12,87),Q(.34,-.2,95)];pen(c,INK,5.6);pen(c,TEAL,3.6);pen(c.map(p=>[p[0],p[1]-2]),GOLD,1.6); }
 });
 return { house, colossus };
})();

const ART = { temple, pyramid, obelisk, house: nile.house, colossus: nile.colossus };

export function drawEgyptProp(p) {
  const s = p.size;
  if (!dr.style.cache) return ART[p.art](p);   // trava de arte: direto, sem a imagem guardada
  drawCached(p, p.kind + p.art, worldToScreen(p.x + s / 2, p.y + s / 2), [s * 32 + 60, p.h + 50, s * 32 + 90, s * 16 + 40], () => ART[p.art](p));
}
