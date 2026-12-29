// Parte 20 do docs/jogo/16: os 3 Monumentos egípcios no lote 6x6 (Era V).
// Pirâmide (Saber), Obelisco (Abundância) e Colosso (Guerra) são as artes aprovadas na arena (25/12/2026,
// egypt-buildings.js), ampliadas na planta e na altura sem engrossar o traço. Aprovados pelo Gabriel (28/12/2026).
// Obra e ruína em site-art.js (EG_PLAN.mon_*).
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, frustum, cornice, hang, royalTiles, enclosure, mast } from './egypt-homes.js';

const { OUT: INK, EDGE_PX, scene, P: Q0, shape, pen: pen0, beam: beam0, oval: ov0, flat, tone, stones, under, lit, soil, pad, campfire, trace, lathe: lathe0, lid: lid0, lerp: lp, gateAt } = K;
const g = () => dr.ctx;

// braseiro do obelisco aprovado, sobre um plinto baixo
function brazier(x, y) {
  lathe0(x, y, [[0, 0.21], [5, 0.2]], '#e6cd98', null, 1.5); lid0(x, y, 0.2, 5, '#f4e6c2', 1.2);
  lathe0(x, y, [[5, 0.13], [9, 0.065], [20, 0.065], [27, 0.18], [30, 0.18]], '#b9833a', M => pen0([-7, -3.5, 0, 3.5, 7].map(s => M(s, 23)), '#2f7f9a', 2.6));
  lid0(x, y, 0.155, 30, '#3a2412', 1.2); campfire(Q0(x, y, 30), 0.75);
}
function pool(x0, x1, y0, y1) {
  const r = (x, y) => Q0(x, y, 0), a = 0.09;
  shape([r(x0, y0), r(x1, y0), r(x1, y1), r(x0, y1)], '#f0dbab', null, 1.6);
  shape([r(x0 + a, y0 + a), r(x1 - a, y0 + a), r(x1 - a, y1 - a), r(x0 + a, y1 - a)], '#3f93ad', null, 1.2);
  pen0([r(x0 + 0.18, y0 + 0.2), r(x0 + 0.18, y1 - 0.35)], 'rgba(220,245,250,.75)', 1.4);
  for (const [u, v] of [[0.55, 0.3], [0.4, 0.66], [0.66, 0.78]]) { const p = r(lp(x0, x1, u), lp(y0, y1, v)); ov0(p[0], p[1], 4.4, 2.4, '#4f8a46', 0.9); ov0(p[0] + 1, p[1] - 1.8, 1.8, 1.6, '#f4dbe4', 0.7); }
}
// Recinto do Obelisco e do Colosso: piso quadriculado, muro baixo em peça única e portão com duas torrinhas
const R = 2.86, WALL = 15, G0 = 0.95;
function court(team, inside) {
  const m = mats(5);
  soil(3.05, { c: '#9a7440', k: 0.55 });
  pad(2.96, m.floor, 0.1, 1.6); royalTiles(2.96, 0.1, m.floor);
  const wall = enclosure(-R, R, -R, R, WALL, m, { closed: true, gap: [-G0 - 0.45, G0 + 0.45] });
  wall.back();
  inside(m);
  wall.front(() => {
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -G0 - 0.5 : G0 - 0.05, x1 = x0 + 0.55, y0 = R - 0.42, y1 = R + 0.06, H = 40;
      const F = frustum(x0, x1, y0, y1, 0, H, 0.05, m.wall, { courses: true, top: false });
      cornice(x0 + 0.05, x1 - 0.05, y0 + 0.05, y1 - 0.05, H, m, { d: 5, gold: true, ring: true });
      hang(F.L, 0.55 * EDGE_PX / 2, H - 4, 11, 24, team, true);
    }
  });
}

// ---------- Saber: a Pirâmide ----------
function pyramidArt(team) {
  const S2='#f0dbab',TEAL='#2f7f9a',RED='#b5492f',GOLD='#e9b93a',ADJ=true,mt=mats(5),Q=Q0,pen=pen0,beam=beam0,ov=ov0,b={};

  const g=()=>dr.ctx,big=true,m=3,a=2.5,H=188,hc=H*.82;
  const A=h=>a*(1-h/H);
  const grad=(pts,k,c)=>{const ys=pts.map(p=>p[1]);return flat(c,k,Math.min(...ys),Math.max(...ys));};
  soil(3.05,{c:'#9a7440',k:.5});
  trace([Q(a,-a,0),Q(a+(big?1.5:.9),-a+(big?.8:.5),0),Q(a+(big?1.5:.9),a*.8,0),Q(a,a,0)]);g().fillStyle='rgba(45,28,8,.24)';g().fill();
  pad(m-.02,mt.floor,.1,1.6);royalTiles(m-.02,.1,mt.floor);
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
  const w=.78,hp=56,y1=a+.2;
  const side=[Q(w,y1,0),Q(w,A(0),0),Q(w,A(hp),hp),Q(w,y1,hp)];shape(side,grad(side,lit('R'),'#d9bd83'),null,1.8);
  const front=[Q(-w,y1,0),Q(w,y1,0),Q(w,y1,hp),Q(-w,y1,hp)];const F=(s,h)=>Q(s/EDGE_PX,y1,h);
  shape(front,grad(front,lit('L')*1.04,S2),()=>{stones((s,h)=>Q(-w+s/EDGE_PX,y1,h),0,2*w*EDGE_PX,0,hp,{row:7,block:12,ink:.18,all:.4});under((s,h)=>Q(-w+s/EDGE_PX,y1,h),0,2*w*EDGE_PX,hp,5,.3);},1.8);
  if(!ADJ)gateAt(F,0,24,hp-(big?15:12),{stone:'#c79a55',wood:'#7a4a24',trim:TEAL});
  else{ const v=12,d=hp-18,T=(a,b,c,e,h0,h1,col,w)=>shape([F(-a,h0),F(a,h0),F(b,h1),F(-b,h1)],col,null,w);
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
  for(const [x,cl_] of[[-1.75,0],[1.75,1.6]])mast(x,2.82,56,team,true,cl_);
}

// ---------- Abundância: o Obelisco no pátio ----------
function obeliskShaft(team) {
  const S='#e3c58c',S2='#f0dbab',TEAL='#2f7f9a',RED='#b5492f',GOLD='#e9b93a';
  const KP=1.85,KH=1.12;
  const Q=(x,y,h=0)=>Q0(x*KP,y*KP,h*KH);
  const ov=(x,y,rx,ry,c,w)=>ov0(x,y,rx*KP,ry*KP,c,w);
  const k_=w=>w>=1.8?w*(1+(KP-1)*.6):w;
  const pen=(p,c,w)=>pen0(p,c,k_(w));
  const beam=(p,w,c)=>beam0(p,k_(w),c);
  const grad=(pts,k,c)=>{const ys=pts.map(p=>p[1]);return flat(c,k,Math.min(...ys),Math.max(...ys));};
  // tronco com o mesmo talude nas quatro faces
  const frustum=(a0,a1,h0,h1,c,o={})=>{const L=[Q(-a0,a0,h0),Q(a0,a0,h0),Q(a1,a1,h1),Q(-a1,a1,h1)],R=[Q(a0,a0,h0),Q(a0,-a0,h0),Q(a1,-a1,h1),Q(a1,a1,h1)];
   const A=h=>lp(a0,a1,(h-h0)/(h1-h0)),FL=(u,h)=>Q(u*A(h),A(h),h),FR=(u,h)=>Q(A(h),-u*A(h),h);
   for(const [pts,F,k] of [[L,FL,lit('L')*1.06],[R,FR,lit('R')*1.02]])shape(pts,grad(pts,k,c),()=>{if(o.stone){const len=2*a0*KP*EDGE_PX,M=(s,h)=>Q(-a0+s/EDGE_PX/KP,A(h/KH),h/KH);
      stones(F===FL?M:(s,h)=>Q(A(h/KH),a0-s/EDGE_PX/KP,h/KH),0,len,h0*KH,h1*KH,{row:6.4,block:11,ink:.2,all:.5});}o.paint&&o.paint(F);},1.8);
   if(o.top!==false)shape([Q(-a1,a1,h1),Q(a1,a1,h1),Q(a1,-a1,h1),Q(-a1,-a1,h1)],tone(o.tc||c,1.14),null,1.6);};
  const edges=(a0,a1,h0,h1,w=3)=>{for(const [x,y] of[[-1,1],[1,1],[1,-1]]){const p=Q(x*a0,y*a0,h0),q=Q(x*a1,y*a1,h1);beam([p,q],w,S2);pen([[p[0]-1,p[1]],[q[0]-1,q[1]]],'rgba(255,248,226,.65)',.9);}};
  // degraus e pedestal
  frustum(.68,.68,0,5,S,{tc:S2});frustum(.56,.56,5,10,S,{tc:S2});
  frustum(.44,.41,10,37,S,{stone:true,top:false});
  frustum(.47,.47,37,42,S2,{tc:S2});
  beam([Q(-.47,.47,37),Q(.47,.47,37),Q(.47,-.47,37)],2.2,GOLD);
  edges(.44,.41,10,37,2.6);
  // faixa pintada e estandarte do time no pedestal
  for(const [F] of [[(u,h)=>Q(u*.425,.425,h)],[(u,h)=>Q(.425,-u*.425,h)]]){for(const [h,c,d] of [[13,RED,3],[30,TEAL,3.5]])shape([F(-.92,h),F(.92,h),F(.92,h+d),F(-.92,h+d)],c,null,.9);
    for(let i=0;i<7;i++){const u=-.75+i*.25,p=F(u,22);if(i%3===0)ov(p[0],p[1],2,2.4,TEAL,.8);else if(i%3===1)shape([[p[0]-2.4,p[1]+2.4],[p[0],p[1]-2.8],[p[0]+2.4,p[1]+2.4]],RED,null,.8);else pen([[p[0]-2.4,p[1]-2],[p[0]+2.4,p[1]+2]],'#7a4f26',1.6);}}
  K.cloth((s,h)=>Q(s/EDGE_PX/KP,.445,h/KH),0,35*KH,19,32,team.c,team.d,true);
  // fuste
  const a0=.27,a1=.17,h0=42,h1=166;
  frustum(a0,a1,h0,h1,'#ecd29a',{top:false,paint:F=>{
    shape([F(-.42,h0+8),F(.42,h0+8),F(.42,h1-10),F(-.42,h1-10)],'rgba(150,105,45,.2)',null,.9);
    for(let i=0,h=h0+14;h<h1-14;h+=10,i++){const p=F(0,h),x=p[0],y=p[1],k=i%5;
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
}
function obeliskArt(team) {
  court(team, () => {
    brazier(-2.32, 0.1); brazier(0.1, -2.32);
    pool(-1.95, -1.45, 0.1, 1.7); pool(1.45, 1.95, 0.1, 1.7);
    obeliskShaft(team);
  });
}

// ---------- Guerra: o Colosso no pátio ----------
function colossusStatue(team) {
  const ADJ=true,S='#e3c58c',S2='#f0dbab',TEAL='#2f7f9a',RED='#b5492f',GOLD='#e9b93a',BLACK='#2b2228';
  const KP=1.55,KH=1.45;
  const Q=(x,y,h=0)=>Q0(x*KP,y*KP,h*KH);
  const ov=(x,y,rx,ry,c,w)=>ov0(x,y,rx*KP,ry*KP,c,w);
  const k_=w=>w>=1.8?w*(1+(KP-1)*.6):w;
  const pen=(p,c,w)=>pen0(p,c,k_(w));
  const beam=(p,w,c)=>beam0(p,k_(w),c);
  const grad=(pts,k,c)=>{const ys=pts.map(p=>p[1]);return flat(c,k,Math.min(...ys),Math.max(...ys));};
 const box=(x0,x1,y0,y1,h0,h1,c=S,o={})=>{const L=[Q(x0,y1,h0),Q(x1,y1,h0),Q(x1,y1,h1),Q(x0,y1,h1)],R=[Q(x1,y1,h0),Q(x1,y0,h0),Q(x1,y0,h1),Q(x1,y1,h1)],w=o.w??1.6;
  shape(L,grad(L,lit('L')*1.04,c),o.stone?()=>{const M=(s,h)=>Q(x0+s/EDGE_PX/KP,y1,h/KH),n=(x1-x0)*KP*EDGE_PX;stones(M,0,n,h0*KH,h1*KH);under(M,0,n,h1*KH,5,.25);}:null,w);
  shape(R,grad(R,lit('R'),c),o.stone?()=>{const M=(s,h)=>Q(x1,y1-s/EDGE_PX/KP,h/KH),n=(y1-y0)*KP*EDGE_PX;stones(M,0,n,h0*KH,h1*KH);under(M,0,n,h1*KH,5,.25);}:null,w);
  if(o.top!==false)shape([Q(x0,y1,h1),Q(x1,y1,h1),Q(x1,y0,h1),Q(x0,y0,h1)],tone(o.tc||c,1.14),null,w);};
 // cada parte: [p0,r0,p1,r1]; p=[x,y,h] no mundo
 const blob=(parts,grow,dx,dy,k,color)=>{const G_=g();G_.fillStyle=color;G_.beginPath();for(const [a,ra,b_,rb] of parts){const A=Q(...a),B=Q(...b_),n=Math.max(2,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/.6));
   for(let i=0;i<=n;i++){const t=i/n,r=lp(ra,rb,t)*KP*k+grow,x=lp(A[0],B[0],t)+dx*KP*lp(ra,rb,t),y=lp(A[1],B[1],t)+dy*KP*lp(ra,rb,t);G_.moveTo(x+r,y);G_.arc(x,y,Math.max(.3,r),0,7);}}G_.fill();};
 // cut = quanto da ponta presa ao corpo fica sem contorno, para a junção sumir
 const solid=(parts,cols,cut=0,line=INK,w=1.3)=>{if(ADJ){line=INK;w=1;}const edge=parts.map((p,i)=>{if(i||!cut)return p;const [a,ra,b_,rb]=p;return[a.map((v,j)=>lp(v,b_[j],cut)),lp(ra,rb,cut),b_,rb];});
   blob(edge,w,0,0,1,line);blob(parts,0,0,0,1,cols[0]);blob(parts,0,-.14,-.14,.8,cols[1]);blob(parts,0,-.3,-.32,.42,cols[2]);};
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
  K.cloth((s,h)=>Q(.61,-.14-s/EDGE_PX/KP,h/KH),0,36*KH,16,27,team.c,team.d,true);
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
 }
function colossusArt(team) {
  court(team, () => {
    brazier(0.35, -2.25);
    colossusStatue(team);
    brazier(-2.25, 0.35);
  });
}

const ART = { mon_abund: obeliskArt, mon_guerra: colossusArt, mon_saber: pyramidArt };
// Onde as rachaduras do dano nascem (casas a partir do meio do lote): [x, y, largura, fundo, altura, base]
const FRONT = { mon_abund: [-0.82, -0.82, 1.64, 1.64, 42, 12], mon_guerra: [-1.02, -1.3, 2.04, 2.45, 14, 0], mon_saber: [-2.3, -2.3, 4.6, 4.7, 44, 0] };
export const drawEgyptMonumentArt = (b, team) => scene(b, () => {
  const f = FRONT[b.type];
  if (dr.track.boxes) dr.track.boxes.push([b.x + 3 + f[0], b.y + 3 + f[1], ...f.slice(2)]);
  ART[b.type](team);
});
