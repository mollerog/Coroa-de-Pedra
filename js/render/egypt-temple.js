// Parte 18 do docs/jogo/16: Templo em terraços no lote 3x3 do jogo (Eras IV e V).
// Parte do templo aprovado na arena (25/12/2026, egypt-buildings.js), encolhido nas plantas sem afinar o traço.
// IV: dois andares, santuário de teto plano e estandarte na parede. V: três andares, pirâmide dourada, piso quadriculado e estandartes com barra dourada.
// Aprovado pelo Gabriel (28/12/2026). Os andares de cima ficam um pouco à frente, fora da borda da laje de baixo.
// Obra e ruína em site-art.js (EG_PLAN.temple).
import * as K from './build-kit.js';
import * as dr from './draw.js';
import { mats, hang, royalTiles } from './egypt-homes.js';

const { EDGE_PX, scene, shape, pen, beam, oval: ov, flat, tone, stones, under, lit, soil, pad, trace, lerp: lp } = K;
const XY = 0.78, HK = 0.85;   // planta e altura em relação ao templo da arena (4x4)
const g = () => dr.ctx;
// as peças abaixo usam as medidas do templo da arena; só aqui elas viram as do lote 3x3
let dy = 0;   // os andares de cima vêm um pouco para a frente, para não pisar na borda da laje de baixo
const Q = (x, y, h = 0) => K.P(x * XY, (y + dy) * XY, h * HK);
const lathe = (x, y, pts, c, deco, w) => K.lathe(x * XY, y * XY, pts.map(([h, r]) => [h * HK, r * XY]), c, deco && (M => deco((t, h) => M(t * XY, h * HK))), w);
const S = '#e3c58c', S2 = '#f0dbab', TEAL = '#2f7f9a', RED = '#b5492f', GOLD = '#e9b93a', SKIN = '#a85a34', DARK = '#4a2c1a';

function temple(b, era, team) {
  const v = era === 5, m = mats(era);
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
  soil(1.56, { c: '#9c7747', k: 0.7 });
  pad(1.48, m.floor, 0.1, 1.6);
  if (v) royalTiles(1.48, 0.1, m.floor);
  else for (let i = -5; i <= 5; i++) { pen([K.P(i * 0.26, -1.42, 0.3), K.P(i * 0.26, 1.42, 0.3)], 'rgba(110,80,40,.16)', 0.9); pen([K.P(-1.42, i * 0.26, 0.3), K.P(1.42, i * 0.26, 0.3)], 'rgba(110,80,40,.16)', 0.9); }
  if (dr.track.boxes) dr.track.boxes.push([b.x + 1.5 - 1.37, b.y + 1.5 - 1.37, 2.74, 2.1, (v ? 96 : 66) * HK, 0]);
  // espelhos d'água rentes ao chão
  for (const [a, c] of [[-1.7, -.7], [.7, 1.7]]) { const r = (x, y) => Q(x, y, 0); shape([r(a, 1.2), r(c, 1.2), r(c, 1.78), r(a, 1.78)], S2, null, 1.6);
    shape([r(a + .08, 1.28), r(c - .08, 1.28), r(c - .08, 1.7), r(a + .08, 1.7)], '#3f93ad', null, 1.2); pen([r(a + .16, 1.36), r(c - .4, 1.36)], 'rgba(220,245,250,.75)', 1.4);
    for (const [u, w] of [[.3, 1.55], [.62, 1.45], [.75, 1.6]]) { const p = r(lp(a, c, u), w); ov(p[0], p[1], 4, 2.2, '#4f8a46', .9); ov(p[0] + 1, p[1] - 1.6, 1.7, 1.5, '#f4dbe4', .7); } }
  // ---- primeiro andar (igual nas duas eras) ----
  box(-1.75, 1.75, -1.75, .9, 0, 30, S, { stone: true, top: false });
  gallery(-1.66, -.44, .9, 2, 20, v ? 4 : 3); gallery(.44, 1.66, .9, 2, 20, v ? 4 : 3);
  flank(1.75, -1.6, .78, 1, 30, v ? 6 : 4);
  torus(-1.75, 1.75, -1.75, .9, 0, 23);
  crownT(-1.75, 1.75, -1.75, .9, 30);
  // porta do santuário, com o disco alado
  const portal = (y, h0) => { const F = (x, h) => Q(x, y, h);
    shape([F(-.2, h0), F(.2, h0), F(.2, h0 + 17), F(-.2, h0 + 17)], GOLD, null, 1.6); shape([F(-.14, h0), F(.14, h0), F(.14, h0 + 13), F(-.14, h0 + 13)], '#241207', null, 1.2);
    const c = F(0, h0 + 22); for (const sg of [-1, 1]) shape([c, F(sg * .36, h0 + 25), F(sg * .31, h0 + 20), F(sg * .17, h0 + 18)], TEAL, null, 1); ov(c[0], c[1], 4, 4, '#d9542f', 1.3); };
  // estandarte na parede da direita (x, do fundo y0 à frente y1), u = posição ao longo dela, h = alto do pano
  const banner = (x, y0, y1, u, h, w, len) => { const M = (s, z) => K.P(x * XY, (lp(y1, y0, u) + dy) * XY - s / EDGE_PX, z); M.side = 'R'; hang(M, 0, h * HK, w, len, team, v); };
  if (!v) {
    // IV: o santuário já é o segundo andar, largo e de teto plano
    dy = .25;
    box(-1.1, 1.1, -1.75, -.45, 33, 66, S, { stone: true, top: false });
    flank(1.1, -1.7, -.5, 34, 66, 1);
    banner(1.1, -1.7, -.5, .5, 56, 13, 21);
    torus(-1.1, 1.1, -1.75, -.45, 33, 59);
    portal(-.45, 33);
    for (const x of [-.66, .66]) osiris(x, -.35, 33);
    crownT(-1.1, 1.1, -1.75, -.45, 66);
    dy = 0;
    ramp(.38, 1.86, .9, 0, 33);
  } else {
    for (const u of [1.5 / 6, 4.5 / 6]) banner(1.75, -1.6, .78, u, 21, 9, 15);
    dy = .25;
    box(-1.38, 1.38, -1.75, -.1, 33, 60, S, { stone: true, top: false });
    gallery(-1.3, -.42, -.1, 34, 50, 3); gallery(.42, 1.3, -.1, 34, 50, 3);
    flank(1.38, -1.65, -.2, 33, 60, 4);
    torus(-1.38, 1.38, -1.75, -.1, 33, 53);
    crownT(-1.38, 1.38, -1.75, -.1, 60);
    dy = .5;
    box(-.95, .95, -1.75, -1.05, 63, 96, S, { stone: true, top: false });
    flank(.95, -1.7, -1.1, 64, 96, 1);
    banner(.95, -1.7, -1.1, .5, 87, 10, 19);
    portal(-1.05, 63);
    torus(-.95, .95, -1.75, -1.05, 63, 89);
    for (const x of [-.72, -.42, .42, .72]) osiris(x, -.95, 63);
    crownT(-.95, .95, -1.75, -1.05, 96);
    const t = Q(0, -1.4, 130), a = Q(-.34, -1.06, 99), c = Q(.34, -1.06, 99), d = Q(.34, -1.74, 99);
    shape([a, c, t], tone('#f6c945', lit('L')), null, 1.8); shape([c, d, t], tone('#f6c945', lit('R')), null, 1.8); pen([c, t], '#fff0a8', 1.6);
    // rampas por último, de trás para a frente
    dy = 0;
    ramp(.34, .66, .15, 33, 63);   // o pé fica onde estava, para sobrar o patamar entre as duas rampas
    ramp(.38, 1.86, .9, 0, 33);
  }
}

export const drawEgyptTempleArt = (b, era, team) => scene(b, () => temple(b, Math.max(4, era), team));
