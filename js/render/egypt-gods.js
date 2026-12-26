// Deuses egípcios e Falcão de Hórus (Debug expansão): desenhos aprovados pelo Gabriel em 26/12, copiados dos protótipos sem mudança.
// Pés em 0,0; olham para a direita. `dr.ctx` é o contexto em uso; `aura(x, t, C)` é a energia atrás dos chefes (t = 0..1).

// Caminhada: `step` = fase 0..1 (null = parado, o desenho aprovado). O quadril fica; o pé volta apoiado no chão e
// avança no ar. Devolve a perna [quadril, joelho, panturrilha, tornozelo] e a altura do pé.
const STRIDE = 13, LIFT = 9;
function stride(pts, phase) {
  const [hip, knee, calf, ankle] = pts, f = ((phase % 1) + 1) % 1, stance = f < 0.5;
  const t = stance ? f * 2 : (f - 0.5) * 2, lift = stance ? 0 : Math.sin(t * Math.PI) * LIFT;
  const ax = hip[0] + (stance ? STRIDE * (1 - 2 * t) : -STRIDE * Math.cos(t * Math.PI)), ay = -4 - lift;
  const kx = hip[0] + (ax - hip[0]) * 0.48 + 2.5 + lift * 0.6, ky = hip[1] + (ay - hip[1]) * 0.45 - lift * 0.25;
  return { pts: [hip, [kx, ky, knee[2]], [kx + (ax - kx) * 0.45 - 1.4, ky + (ay - ky) * 0.45, calf[2]], [ax, ay, ankle[2]]], x: ax, y: -lift };
}

// Golpe: `hit` = { a: giro do braço no ombro, tilt: giro da arma na mão, dx: avanço da mão } (null = parado, o desenho
// aprovado). A arma acompanha a mão e fica sempre na frente do braço e do ombro.
function swing(dr, hit, NEAR, H) {
  const plain = fn => fn();
  if (!hit) return { near: NEAR, turn: plain, fist: plain, hold: plain };
  const [sx, sy] = NEAR[0], cos = Math.cos(hit.a), sin = Math.sin(hit.a);
  const move = (x, y, k) => [sx + (x - sx) * cos - (y - sy) * sin + hit.dx * k, sy + (x - sx) * sin + (y - sy) * cos];
  const near = NEAR.map((p, i) => i ? [...move(p[0], p[1], i > 1 ? 1 : 0.4), p[2]] : p);
  const at = (from, to, a, fn) => { const c = dr.ctx; c.save(); c.translate(...to); c.rotate(a); c.translate(-from[0], -from[1]); fn(); c.restore(); };
  // turn: peças do ombro · fist: punho e pulseira, na ponta do braço · hold: a arma, presa na altura g da haste
  return {
    near, turn: fn => at([sx, sy], [sx, sy], hit.a, fn), fist: fn => at(H, move(H[0], H[1], 1), hit.a, fn),
    hold: fn => at([H[0], hit.g ?? H[1]], move(H[0], H[1], 1), hit.a + hit.tilt, fn),
  };
}

export function godAnubis(X,dr,TEAM,TEAMD,step=null,hit=null){
 const TAU=Math.PI*2, LINE='#2a1b13';
 const SK='#a8673f',SKL='#c4825a',SKD='#7c4527', BK='#2b2730',BKL='#55506a',BKD='#19161e';
 const GOLD='#e8b53c',GOLDL='#fbe08a',GOLDD='#9c6f1d',LINEN='#f3ebd5',LINEND='#c9b990',BLUE='#27517e',TURQ='#3aa39a';
 const P=d=>new Path2D(d);
 const g=()=>dr.ctx;
 const fill=(d,c)=>{const x=g();x.fillStyle=c;x.fill(P(d));};
 const line=(d,c,w)=>{const x=g();x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.stroke(P(d));};
 const el=(a,b,rx,ry,c,r=0)=>{const x=g();x.beginPath();x.ellipse(a,b,rx,ry,r,0,TAU);x.fillStyle=c;x.fill();};
 const clip=(d,fn)=>{const x=g();x.save();x.clip(P(d));fn();x.restore();};
 // peça com contorno fino por baixo
 const part=(d,c,inner,w=1.7)=>{line(d,LINE,w);fill(d,c);if(inner)clip(d,inner);};
 // membro: cadeia de juntas [x,y,raio]; contorno único, sem emendas
 const limb=(pts,c,hi,sh,mode)=>{const x=g();const seg=(grow,col)=>{x.fillStyle=col;for(let i=0;i<pts.length-1;i++){const [ax,ay,ar]=pts[i],[bx,by,br]=pts[i+1];
      const a=Math.atan2(by-ay,bx-ax),d=Math.hypot(bx-ax,by-ay),o=Math.acos(Math.max(-1,Math.min(1,(ar-br)/d)));
      x.beginPath();x.arc(ax,ay,ar+grow,a+o,a-o+TAU);x.arc(bx,by,br+grow,a-o,a+o);x.closePath();x.fill();}};
   if(mode!=='fill')seg(.85,LINE);if(mode==='line')return;seg(0,c);
   // luz e sombra num traço só por membro (sem bolinhas nas juntas)
   const risco=(col,k,wk)=>{x.strokeStyle=col;x.lineWidth=Math.min(...pts.slice(0,3).map(q=>q[2]))*wk;x.lineCap='round';x.lineJoin='round';x.beginPath();pts.forEach(([a,b2,r],i)=>i?x.lineTo(a+k*r,b2):x.moveTo(a+k*r,b2));x.stroke();};
   if(hi)risco(hi,-.42,.55);if(sh)risco(sh,.46,.6);};
 const footPath=(x,y)=>`M${x-4} ${y-4}C${x-5} ${y-1} ${x-5} ${y} ${x-3} ${y}L${x+10} ${y}C${x+12} ${y} ${x+11} ${y-2.6} ${x+8} ${y-3}C${x+5} ${y-3.6} ${x+3} ${y-5} ${x+2} ${y-7}Z`;
 const leg=(pts,fx,c,hi,sh,phase=0)=>{let fy=0;if(step!==null){const w=stride(pts,step+phase);pts=w.pts;fx=w.x;fy=w.y;}line(footPath(fx,fy),LINE,1.7);limb(pts,c,null,null,'line');fill(footPath(fx,fy),c);limb(pts,c,hi,sh,'fill');return pts[3];};
 const band=(x,y,rx,a,c)=>{const q=g();q.save();q.translate(x,y);q.rotate(a);part(`M${-rx} -1.8Q0 ${-.2} ${rx} -1.8L${rx} 1.8Q0 3.4 ${-rx} 1.8Z`,c,()=>line(`M${-rx} 0Q0 1.6 ${rx} 0`,GOLD,1.1),1.3);q.restore();};

 el(-1,0,27,6,'rgba(40,25,5,.30)');
 // --- perna e braço de trás ---
 leg([[-6,-58,6.4],[-11,-33,4.4],[-14,-20,4.6],[-18,-4,2.6]],-18,SKD,null,'rgba(40,18,8,.35)',.5);
 const TORSO='M-4-98C-7-93-13-92-15-86C-15-80-10-76-8.6-70C-8-66-9-63-9-61L8-61C7.6-64 7.4-67 8.4-71C10-76 15-79 15-86C13-92 7-93 4-98Z';
 const FAR=[[-9,-88,5.6],[-20,-74,3.6],[-22,-60,2.6],[-22,-55,2.9]];
 const W=swing(dr,hit,[[9.6,-87,6],[21,-73,4.2],[39,-81,3],[43,-83,3.2]],[43,-83]),NEAR=W.near;
 // pano da cabeça, ponta de trás (atrás do ombro)
 part('M-4-108C-13-106-15-94-13-80L-5-80C-6-90-4-98 2-102Z',BLUE,()=>{for(let y=-104;y<-78;y+=4.4)line(`M-18 ${y}L4 ${y+1.6}`,GOLD,1.7);});
 // --- perna da frente ---
 const ankle=leg([[3,-58,7],[8,-34,4.6],[9,-21,4.9],[11,-4,2.7]],11,SK,'rgba(255,214,170,.45)','rgba(70,30,12,.30)');
 band(ankle[0]-.4,ankle[1]-5,3.6,0,TEAM);
 // --- tronco e braços: um contorno só, sem emenda no ombro ---
 line(TORSO,LINE,1.7);limb(FAR,SKD,null,null,'line');limb(NEAR,SK,null,null,'line');
 limb(FAR,SKD,'rgba(255,200,150,.22)','rgba(40,18,8,.35)','fill');band(-15,-80,3.9,.66,TEAMD);
 fill(TORSO,SK);clip(TORSO,()=>{el(-8,-82,6,13,'rgba(255,214,170,.30)');el(11,-80,5,14,'rgba(70,30,12,.28)');
   line('M-7-80C-3-77 1-77 3-80C5-77 9-77 12-80',SKD,1);line('M2-79L1.6-67',SKD,.9);line('M-2-73L5-73M-2-69L5-69',SKD,.7);});
 limb(NEAR,SK,'rgba(255,214,170,.5)','rgba(70,30,12,.2)','fill');
 W.turn(()=>line('M10.6-82Q14-75 19.6-70',SKD,.9));
 // ankh na mão de trás, pendurado pela argola
 const ANKH='M-22-56C-29-52-28-44-22-44C-16-44-15-52-22-56M-22-44L-22-29M-27-39L-17-39';
 line(ANKH,LINE,4.6);line(ANKH,GOLD,2.4);el(-22,-55.6,3,2.8,SKD);line('M-24.4-55.4L-19.8-55.4',BKD,.5);
 // --- saiote plissado e avental na cor do time ---
 const KILT='M-9.4-63C-12-55-15-47-16-39C-8-36-2-38 1-41C5-38 11-37 17-40C15-48 11-56 8.6-63Z';
 part(KILT,LINEN,()=>{for(let i=-3;i<=3;i++)line(`M${i*2.4} -62L${i*5.2} -35`,LINEND,.8);el(13,-46,6,16,'rgba(90,60,20,.18)');});
 part('M-3.6-61L5.4-61L8.6-35C4.6-32.6-1.6-32.6-5.2-35Z',TEAM,()=>{fill('M3-62L9-62L10-32L4.6-32Z',TEAMD);line('M-5.6-39C-2-37 5-37 9-39',GOLD,2);line('M1-59L1.4-40',GOLD,.8);});
 part('M-10-65C-4-62.6 4-62.6 9.4-65L9.6-59.6C4-57.4-4-57.4-10.2-59.6Z',GOLD,()=>{line('M-12-62C-4-59.6 4-59.6 11-62',BLUE,1.6);el(-6,-64,4,1.4,GOLDL);});
 el(.6,-61,2.6,2.6,LINE);el(.6,-61,1.9,1.9,TEAM);
 // --- colar usekh ---
 const COL='M-9-95C-13-91-12-85-7-82C-2-79 5-79 9-82C13-86 13-91 8-95C5-92-5-92-9-95Z';
 part(COL,GOLD,()=>{line('M-12-90C-7-84 7-84 12-90',BLUE,2.2);line('M-10-87C-6-81 7-81 11-87',TURQ,1.6);line('M-9-93.6C-5-89 5-89 9-93.6',TURQ,1.3);for(let x=-7;x<=8;x+=3)el(x,-80.8+Math.abs(x)*-.22,1,1,GOLDL);});
 // --- pescoço e cabeça de chacal (um contorno só) ---
 const HEAD='M-5-94C-6-99-7-102-8-106C-10-113-8-117-6-119C-9-126-9-134-6-141C-2-136 0-129 1-122C2-122 3-122 4-122C5-129 8-136 12-140C13-133 12-126 11-120C15-118 18-116 22-113C28-111.6 34-110.6 38-108.6C40.6-107.4 40.4-104.6 38-104C32-103 26-103.4 21-102C17-101 13-101.6 10-100C7-98 6-96 5-94C2-92.6-2-92.6-5-94Z';
 part(HEAD,BK,()=>{el(-4,-108,4,9,'rgba(120,112,150,.35)');line('M11-117C18-113 28-111 37-108',BKL,1.5);el(4,-99,9,3.4,BKD);
   fill('M-6-124C-7-129-7-134-5.6-137C-3-133-1.6-129-.8-124Z',GOLDD);fill('M5-124C6-129 8.4-133.6 11-136.6C11.6-131 10.8-127 9.6-123Z',GOLD);
   line('M-6-137C-4-132-2.4-128-1.6-124',BKL,.9);});
 el(38.4,-106.8,2,1.8,BKD);line('M36-105.4C30-104.6 24-105 17-103.6',BKD,.9);
 // olho delineado
 fill('M8.4-113.4C11-116 14.6-115.6 16.6-112.8C13.6-111.2 10.6-111.4 8.4-113.4Z',GOLDL);el(12.8,-113.3,1.2,1.5,'#160c04');
 line('M8.4-113.4C11-116.4 14.6-116 16.6-112.8M16.4-113C18-112 19.6-112 21-112.6M13-111.6L12-108.6',GOLD,.9);
 // --- pano listrado: coroa a testa e cai na frente do ombro ---
 const WIG='M-7-118C-2-123 7-123 10-118C8-116 6-113 5-109C3-104 4-97 6-84L-1.6-83C-3-93-4-100-8-103C-10-109-10-114-7-118Z';
 part(WIG,BLUE,()=>{for(let k=0;k<11;k++){const y=-119+k*3.8;line(`M-13 ${y+2}C-4 ${y-1} 3 ${y} 11 ${y+2.4}`,GOLD,1.6);}fill('M3-108L12-108L10-80L4-80Z','rgba(0,0,0,.18)');});
 line('M-7-118C-2-122.6 7-122.6 10-118',LINE,3.2);line('M-7-118C-2-122.6 7-122.6 10-118',GOLD,1.9);
 el(9.6,-119.4,1.7,2.2,LINE);el(9.6,-119.4,1.1,1.6,TEAM);
 // --- balança e antebraço ---
 limb(NEAR.slice(1),SK,null,null,'line');limb([[NEAR[1][0]-4,NEAR[1][1]-5,4.6],NEAR[1]],SK,null,null,'fill');limb(NEAR.slice(1),SK,'rgba(255,214,170,.5)','rgba(70,30,12,.28)','fill');
 W.turn(()=>{band(15.2,-81.4,4.8,-.6,TEAM);});
 W.fist(()=>{band(35.6,-79.6,3.4,1.15,GOLD);});
 W.hold(()=>{
 // balança
 const bar=(d,w)=>{line(d,LINE,w+2);line(d,GOLD,w);};
 bar('M46-97L46-80',1.8);el(46,-98.6,2.8,2.8,LINE);el(46,-98.6,2,2,GOLD);
 bar('M31-94Q46-97.4 61-94',1.8);
 for(const x of[32,60]){line(`M${x} -93.6L${x-6} -71M${x} -93.6L${x+6} -71`,GOLDD,.8);part(`M${x-7.4}-71L${x+7.4}-71C${x+6}-65.4 ${x-6}-65.4 ${x-7.4}-71Z`,GOLD,()=>line(`M${x-7}-70L${x+7}-70`,GOLDL,1),1.5);}
 part('M32-71C28-74 27.6-78 30-78.6C31-78.8 31.8-78 32-77C32.2-78 33-78.8 34-78.6C36.4-78 36-74 32-71Z','#a8323a',()=>el(30.6,-77,1,1,'#d9707a'),1.3);
 part('M56-71C57-77 60-83 65-84C65-79 63-73 58-71Z','#f4f1e6',()=>line('M56.6-71.6L64-82.6','#b9ae95',.8),1.3);
 // polegar por cima da haste
 el(45,-83.6,3,2.6,LINE);el(45,-83.6,2.2,1.8,SKL);
 });
}

export function godSeth(X,dr,TEAM,TEAMD,step=null,hit=null){
 const TAU=Math.PI*2, LINE='#2a1b13';
 const SK='#b4603a',SKL='#d07f55',SKD='#833d22', BK='#8e2f24',BKL='#c2583f',BKD='#3d100c', CLOTH='#5b3a78', DARK='#4a2f3f',DARKD='#2e1c28';
 const GOLD='#e8b53c',GOLDL='#fbe08a',GOLDD='#9c6f1d',LINEN='#f3ebd5',LINEND='#c9b990',BLUE='#27517e',TURQ='#3aa39a';
 const P=d=>new Path2D(d);
 const g=()=>dr.ctx;
 const fill=(d,c)=>{const x=g();x.fillStyle=c;x.fill(P(d));};
 const line=(d,c,w)=>{const x=g();x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.stroke(P(d));};
 const el=(a,b,rx,ry,c,r=0)=>{const x=g();x.beginPath();x.ellipse(a,b,rx,ry,r,0,TAU);x.fillStyle=c;x.fill();};
 const clip=(d,fn)=>{const x=g();x.save();x.clip(P(d));fn();x.restore();};
 // peça com contorno fino por baixo
 const part=(d,c,inner,w=1.7)=>{line(d,LINE,w);fill(d,c);if(inner)clip(d,inner);};
 // membro: cadeia de juntas [x,y,raio]; contorno único, sem emendas
 const limb=(pts,c,hi,sh,mode)=>{const x=g();const seg=(grow,col)=>{x.fillStyle=col;for(let i=0;i<pts.length-1;i++){const [ax,ay,ar]=pts[i],[bx,by,br]=pts[i+1];
      const a=Math.atan2(by-ay,bx-ax),d=Math.hypot(bx-ax,by-ay),o=Math.acos(Math.max(-1,Math.min(1,(ar-br)/d)));
      x.beginPath();x.arc(ax,ay,ar+grow,a+o,a-o+TAU);x.arc(bx,by,br+grow,a-o,a+o);x.closePath();x.fill();}};
   if(mode!=='fill')seg(.85,LINE);if(mode==='line')return;seg(0,c);
   // luz e sombra num traço só por membro (sem bolinhas nas juntas)
   const risco=(col,k,wk)=>{x.strokeStyle=col;x.lineWidth=Math.min(...pts.slice(0,3).map(q=>q[2]))*wk;x.lineCap='round';x.lineJoin='round';x.beginPath();pts.forEach(([a,b2,r],i)=>i?x.lineTo(a+k*r,b2):x.moveTo(a+k*r,b2));x.stroke();};
   if(hi)risco(hi,-.42,.55);if(sh)risco(sh,.46,.6);};
 const footPath=(x,y)=>`M${x-4} ${y-4}C${x-5} ${y-1} ${x-5} ${y} ${x-3} ${y}L${x+10} ${y}C${x+12} ${y} ${x+11} ${y-2.6} ${x+8} ${y-3}C${x+5} ${y-3.6} ${x+3} ${y-5} ${x+2} ${y-7}Z`;
 const leg=(pts,fx,c,hi,sh,phase=0)=>{let fy=0;if(step!==null){const w=stride(pts,step+phase);pts=w.pts;fx=w.x;fy=w.y;}line(footPath(fx,fy),LINE,1.7);limb(pts,c,null,null,'line');fill(footPath(fx,fy),c);limb(pts,c,hi,sh,'fill');return pts[3];};
 const band=(x,y,rx,a,c)=>{const q=g();q.save();q.translate(x,y);q.rotate(a);part(`M${-rx} -1.8Q0 ${-.2} ${rx} -1.8L${rx} 1.8Q0 3.4 ${-rx} 1.8Z`,c,()=>line(`M${-rx} 0Q0 1.6 ${rx} 0`,GOLD,1.1),1.3);q.restore();};

 el(-1,0,28,6,'rgba(40,25,5,.30)');
 const TAIL='M-9-60C-20-56-26-46-31-38L-42-22';line(TAIL,LINE,5);line(TAIL,BK,3.2);
 line('M-42-22L-50-19M-42-22L-43-13',LINE,4.6);line('M-42-22L-50-19M-42-22L-43-13',BK,2.8);
 leg([[-6,-58,6.6],[-12,-33,4.6],[-16,-20,4.8],[-21,-4,2.7]],-21,SKD,null,'rgba(20,5,0,.3)',.5);
 part('M-4-108C-13-106-15-94-13-80L-5-80C-6-90-4-98 2-102Z',CLOTH,()=>{for(let y=-104;y<-78;y+=4.4)line(`M-18 ${y}L4 ${y+1.6}`,GOLD,1.7);});
 const ankle=leg([[3,-58,7.2],[9,-34,4.8],[11,-21,5],[15,-4,2.8]],15,SK,'rgba(255,214,170,.45)','rgba(70,30,12,.28)');
 band(ankle[0]-.4,ankle[1]-5,3.8,0,TEAM);
 const TORSO='M-4-98C-7-93-13-92-15-86C-15-80-10-76-8.6-70C-8-66-9-63-9-61L8-61C7.6-64 7.4-67 8.4-71C10-76 15-79 15-86C13-92 7-93 4-98Z';
 const FAR=[[-9,-88,5.6],[-20,-74,3.6],[-22,-60,2.6],[-22,-55,2.9]];
 const W=swing(dr,hit,[[9.6,-87,6],[27,-73,4.2],[49,-77,3],[53,-79,3.2]],[53,-79]),NEAR=W.near;
 line(TORSO,LINE,1.7);limb(FAR,SKD,null,null,'line');limb(NEAR,SK,null,null,'line');
 limb(FAR,SKD,'rgba(255,200,150,.22)','rgba(40,18,8,.35)','fill');band(-15,-80,3.9,.66,TEAMD);
 fill(TORSO,SK);clip(TORSO,()=>{el(-8,-82,6,13,'rgba(255,214,170,.45)');el(11,-80,5,14,'rgba(70,30,12,.28)');line('M-7-80C-3-77 1-77 3-80C5-77 9-77 12-80',SKD,1);line('M2-79L1.6-67',SKD,.9);line('M-2-73L5-73M-2-69L5-69',SKD,.7);});
 limb(NEAR,SK,'rgba(255,214,170,.45)','rgba(70,30,12,.2)','fill');W.turn(()=>line('M10.6-82Q14-75 19.6-70',SKD,.9));
 const ANKH='M-22-56C-29-52-28-44-22-44C-16-44-15-52-22-56M-22-44L-22-29M-27-39L-17-39';
 line(ANKH,LINE,4.6);line(ANKH,GOLD,2.4);el(-22,-55.6,3,2.8,SKD);line('M-24.4-55.4L-19.8-55.4',BKD,.5);
 const KILT='M-9.4-63C-12-55-15-47-16-39C-8-36-2-38 1-41C5-38 11-37 17-40C15-48 11-56 8.6-63Z';
 part(KILT,DARK,()=>{for(let i=-3;i<=3;i++)line(`M${i*2.4} -62L${i*5.2} -35`,DARKD,.8);el(13,-46,6,16,'rgba(40,20,10,.2)');line('M-16-41.6C-6-39 6-40 17-42.6',GOLD,1.6);});
 part('M-3.6-61L5.4-61L8.6-35C4.6-32.6-1.6-32.6-5.2-35Z',TEAM,()=>{fill('M3-62L9-62L10-32L4.6-32Z',TEAMD);line('M-5.6-39C-2-37 5-37 9-39',GOLD,2);line('M1-59L1.4-40',GOLD,.8);});
 part('M-10-65C-4-62.6 4-62.6 9.4-65L9.6-59.6C4-57.4-4-57.4-10.2-59.6Z',GOLD,()=>{line('M-12-62C-4-59.6 4-59.6 11-62',CLOTH,1.6);el(-6,-64,4,1.4,GOLDL);});
 el(.6,-61,2.6,2.6,LINE);el(.6,-61,1.9,1.9,TEAM);
 const COL='M-9-95C-13-91-12-85-7-82C-2-79 5-79 9-82C13-86 13-91 8-95C5-92-5-92-9-95Z';
 part(COL,GOLD,()=>{line('M-12-90C-7-84 7-84 12-90',CLOTH,2.2);line('M-10-87C-6-81 7-81 11-87',TURQ,1.6);line('M-9-93.6C-5-89 5-89 9-93.6',TURQ,1.3);for(let x=-7;x<=8;x+=3)el(x,-80.8+Math.abs(x)*-.22,1,1,GOLDL);});
 // ---- cabeça do animal de Seth: focinho longo curvado para baixo, orelhas altas de topo reto ----
 const HEAD='M-5-94C-6-99-7-102-8-106C-10-113-8-117-5-119L-12-140L-1-142L3-122C4-122 5-122 6-122L11-142L22-139L13-120C17-119 21-117 26-115.6C34-114 41-110 45-102C46.6-98 45-94.6 42-95C40-96 40-99 38-101.6C34-105.6 27-104.6 21-103C17-102 13-102.6 10-101C7-99 6-96 5-94C2-92.6-2-92.6-5-94Z';
 part(HEAD,BK,()=>{el(-4,-108,4,9,'rgba(255,150,120,.3)');line('M13-117C22-115 34-113 42-103',BKL,1.8);el(4,-99,9,3.4,BKD);
   fill('M-10-139L-3-140L0-124L-3-122Z',BKD);fill('M13-139L19.4-137.4L12-123L9-122Z','#e2a06a');});
 el(43.4,-97,1.8,2,BKD);line('M40-101.6C33-107 26-106 17-105',BKD,1);
 fill('M8.4-113.4C11-116 14.6-115.6 17-112C13.6-111 10.6-111.4 8.4-113.4Z','#ffd23a');el(13,-113,.8,1.6,'#160c04');
 line('M7-118L18.6-113',BKD,2);line('M8.4-113.4L3-111.6',GOLD,1);
 part('M-7-118C-2-123 7-123 10-118C8-116 6-113 5-109C3-104 4-97 6-84L-1.6-83C-3-93-4-100-8-103C-10-109-10-114-7-118Z',CLOTH,()=>{for(let k=0;k<11;k++){const y=-119+k*3.8;line(`M-13 ${y+2}C-4 ${y-1} 3 ${y} 11 ${y+2.4}`,GOLD,1.6);}fill('M3-108L12-108L10-80L4-80Z','rgba(0,0,0,.18)');});
 line('M-7-118C-2-122.6 7-122.6 10-118',LINE,3.2);line('M-7-118C-2-122.6 7-122.6 10-118',GOLD,1.9);
 el(9.6,-119.4,1.7,2.2,LINE);el(9.6,-119.4,1.1,1.6,TEAM);
 if(hit){const s=NEAR.slice(1);limb(s,SK,null,null,'line');limb([[s[0][0]+(NEAR[0][0]-s[0][0])*.3,s[0][1]+(NEAR[0][1]-s[0][1])*.3,s[0][2]],s[0]],SK,null,null,'fill');limb(s,SK,'rgba(255,220,175,.4)','rgba(40,20,8,.25)','fill');}
 W.hold(()=>{
 // ---- lança na frente, presa no punho ----
 line('M54-118L54-1',LINE,4.8);line('M54-118L54-1','#7a4a26',2.8);
 part('M54-142C58.6-134 60-126 57-118L51-118C48-126 49.4-134 54-142Z','#cfd6dd',()=>{line('M54-139L54-120','#8d98a4',1);el(52,-128,1.2,5,'#f4f7fa');},1.8);
 part('M50-119.4L58-119.4L57-115.4L51-115.4Z',GOLD,null,1.6);part('M51.6-115C48-110 49-105 52-103L54-112L56-103C59-105 60-110 56.4-115Z',TEAM,null,1.5);
 });
 W.turn(()=>{band(14.4,-81,4.8,-.6,TEAM);});
 W.fist(()=>{
 el(53,-78.6,4,3.7,LINE);el(53,-78.6,3.2,3,SK);line('M50.6-79.8L55.8-79.8M50.6-77.4L55.8-77.4',SKD,.6);
 band(44.6,-75.8,3.6,1.25,GOLD);
 });
}

export function godSekhmet(X,dr,TEAM,TEAMD,step=null,hit=null){
 const TAU=Math.PI*2, LINE='#2a1b13';
 const SK='#cf9a5c',SKL='#e8bd7c',SKD='#9a6a38', BK='#d6a34f',BKL='#efcc85',BKD='#4a2c14', MUZ='#f3e3bd', DR='#e0792a',DRD='#a9521a',DRL='#f6a04a';
 const GOLD='#e8b53c',GOLDL='#fbe08a',GOLDD='#9c6f1d',LINEN='#f3ebd5',LINEND='#c9b990',BLUE='#27517e',TURQ='#3aa39a';
 const P=d=>new Path2D(d);
 const g=()=>dr.ctx;
 const fill=(d,c)=>{const x=g();x.fillStyle=c;x.fill(P(d));};
 const line=(d,c,w)=>{const x=g();x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.stroke(P(d));};
 const el=(a,b,rx,ry,c,r=0)=>{const x=g();x.beginPath();x.ellipse(a,b,rx,ry,r,0,TAU);x.fillStyle=c;x.fill();};
 const clip=(d,fn)=>{const x=g();x.save();x.clip(P(d));fn();x.restore();};
 // peça com contorno fino por baixo
 const part=(d,c,inner,w=1.7)=>{line(d,LINE,w);fill(d,c);if(inner)clip(d,inner);};
 // membro: cadeia de juntas [x,y,raio]; contorno único, sem emendas
 const limb=(pts,c,hi,sh,mode)=>{const x=g();const seg=(grow,col)=>{x.fillStyle=col;for(let i=0;i<pts.length-1;i++){const [ax,ay,ar]=pts[i],[bx,by,br]=pts[i+1];
      const a=Math.atan2(by-ay,bx-ax),d=Math.hypot(bx-ax,by-ay),o=Math.acos(Math.max(-1,Math.min(1,(ar-br)/d)));
      x.beginPath();x.arc(ax,ay,ar+grow,a+o,a-o+TAU);x.arc(bx,by,br+grow,a-o,a+o);x.closePath();x.fill();}};
   if(mode!=='fill')seg(.85,LINE);if(mode==='line')return;seg(0,c);
   // luz e sombra num traço só por membro (sem bolinhas nas juntas)
   const risco=(col,k,wk)=>{x.strokeStyle=col;x.lineWidth=Math.min(...pts.slice(0,3).map(q=>q[2]))*wk;x.lineCap='round';x.lineJoin='round';x.beginPath();pts.forEach(([a,b2,r],i)=>i?x.lineTo(a+k*r,b2):x.moveTo(a+k*r,b2));x.stroke();};
   if(hi)risco(hi,-.42,.55);if(sh)risco(sh,.46,.6);};
 const footPath=(x,y)=>`M${x-4} ${y-4}C${x-5} ${y-1} ${x-5} ${y} ${x-3} ${y}L${x+10} ${y}C${x+12} ${y} ${x+11} ${y-2.6} ${x+8} ${y-3}C${x+5} ${y-3.6} ${x+3} ${y-5} ${x+2} ${y-7}Z`;
 const leg=(pts,fx,c,hi,sh,phase=0)=>{let fy=0;if(step!==null){const w=stride(pts,step+phase);pts=w.pts;fx=w.x;fy=w.y;}line(footPath(fx,fy),LINE,1.7);limb(pts,c,null,null,'line');fill(footPath(fx,fy),c);limb(pts,c,hi,sh,'fill');return pts[3];};
 const band=(x,y,rx,a,c)=>{const q=g();q.save();q.translate(x,y);q.rotate(a);part(`M${-rx} -1.8Q0 ${-.2} ${rx} -1.8L${rx} 1.8Q0 3.4 ${-rx} 1.8Z`,c,()=>line(`M${-rx} 0Q0 1.6 ${rx} 0`,GOLD,1.1),1.3);q.restore();};

 el(-1,0,27,6,'rgba(40,25,5,.30)');
 const HI='rgba(255,230,190,.45)',SH='rgba(90,45,10,.28)';
 // cauda de leoa, atrás do vestido
 const TAIL='M-9-58C-24-56-30-40-26-28C-24-20-28-14-34-13';line(TAIL,LINE,4.6);line(TAIL,SK,2.9);el(-35,-12.6,4.4,3,LINE,-.4);el(-35,-12.6,3.6,2.3,BKD,-.4);
 leg([[-6,-58,5.6],[-12,-33,3.8],[-16,-20,3.9],[-21,-4,2.3]],-21,SKD,null,'rgba(90,45,10,.3)',.5);
 // pano da cabeça, ponta de trás
 part('M-4-108C-14-106-18-92-16-76L-6-76C-7-89-4-98 2-102Z',BLUE,()=>{for(let y=-104;y<-74;y+=4.4)line(`M-20 ${y}L4 ${y+1.6}`,GOLD,1.7);});
 const ankle=leg([[4,-58,6.2],[11,-34,4],[13,-21,4.2],[16,-4,2.4]],16,SK,HI,SH);
 band(ankle[0]-.4,ankle[1]-5,3.2,0,GOLD);
 const TORSO='M-4-98C-6-94-11-92-12.6-87C-13-82-7-76-6-70C-5.6-67-7-63-8.6-60L9-60C7.6-64 5.6-67 6-71C7-75 12-76 12.6-80C14-83 12-86 12.6-87C11-92 6-94 4-98Z';
 const FAR=[[-8,-88,4.6],[-19,-75,3],[-22,-61,2.2],[-22,-56,2.6]];
 const W=swing(dr,hit,[[9,-87,5],[21,-74,3.6],[37,-80,2.7],[41,-82,3]],[41.8,-81]),NEAR=W.near;
 line(TORSO,LINE,1.7);limb(FAR,SKD,null,null,'line');limb(NEAR,SK,null,null,'line');
 limb(FAR,SKD,'rgba(255,220,170,.22)','rgba(90,45,10,.3)','fill');band(-14,-81,3.4,.7,TEAMD);
 fill(TORSO,SK);clip(TORSO,()=>{el(-7,-84,5,10,HI);el(9,-82,4,12,SH);});
 limb(NEAR,SK,HI,'rgba(90,45,10,.22)','fill');
 W.turn(()=>line('M10-82Q13-75 19.6-71',SKD,.9));
 const ANKH='M-22-57C-29-53-28-45-22-45C-16-45-15-53-22-57M-22-45L-22-30M-27-40L-17-40';
 line(ANKH,LINE,4.6);line(ANKH,GOLD,2.4);el(-22,-56.6,3,2.8,SKD);line('M-24.4-56.4L-19.8-56.4',BKD,.5);
 // vestido longo com fenda na perna da frente
 const DRESS='M-11.6-85C-7-81 7-81 11.6-85C13.6-80 10-76 8-72C5.6-67 8-63 10.6-59C14-52 12-44 8-38C5-30 4-22 5-13C-4-9-12-10-19-13C-15-24-13-34-14-44C-15-52-11-58-9-62C-6.6-66-5.6-69-6.6-72C-9-77-13.6-80-11.6-85Z';
 part(DRESS,DR,()=>{fill('M4-86L16-86L16-8L-2-8C4-28 2-48 6-60C4-68 2-74 4-86Z','rgba(90,30,0,.20)');for(const d of['M-7-60C-10-44-9-28-13-12','M-2-60C-3-44-1-28-4-10','M-6-79C-4-72-3-68-4-62'])line(d,DRD,1);line('M-9-80C-8-76-6-73-5-71',DRL,1.4);
   for(const[a,b]of[[-9,-20],[-2,-17],[3.6,-20]])el(a,b,1.7,1.7,GOLD);line('M-22-14.6C-12-11 0-11 8-15',GOLD,2.6);});
 // faixa na cor do time
 part('M-7.6-66C-2-63.6 4-63.6 8.4-66L9-60.4C4-58-3-58-8.6-60.4Z',TEAM,()=>line('M-10-63.4C-3-61 4-61 11-63.4',GOLD,1.3));
 part('M-.6-60.6L5.6-60.6L8-34C5.6-32.4 2.4-32.4.4-34Z',TEAM,()=>{fill('M4-62L9-62L10-32L5.6-32Z',TEAMD);line('M0-38Q4-36.4 8.6-38',GOLD,1.8);},1.5);
 el(1.4,-62.4,2.7,2.7,LINE);el(1.4,-62.4,2,2,GOLD);
 // colar usekh
 const COL='M-9-95C-13-91-12-85-7-82C-2-79 5-79 9-82C13-86 13-91 8-95C5-92-5-92-9-95Z';
 part(COL,GOLD,()=>{line('M-12-90C-7-84 7-84 12-90',DRD,2.2);line('M-10-87C-6-81 7-81 11-87',TURQ,1.6);line('M-9-93.6C-5-89 5-89 9-93.6',TURQ,1.3);for(let x=-7;x<=8;x+=3)el(x,-80.8+Math.abs(x)*-.22,1,1,GOLDL);});
 // ---- cabeça de leoa: um contorno só (orelhas redondas, focinho curto) ----
 const HEAD='M-6-93C-11-98-12-106-11-111C-13-117-12-124-7-124.6C-2-125-.4-121 0-119.6C4-121 8-121 11-119C12-124 17-127 20.6-123.6C23-120 21.6-116 19-113.6C21-111 23-110 26-109.4C30-108.6 32-106 31.4-103C31-100 28-99 26-99C28-96 25-93.6 21-94C17-93 13-94 10-95C7-92 4-91 1-91.6C-2-91-4-92-6-93Z';
 part(HEAD,BK,()=>{el(-4,-109,6,9,'rgba(255,230,180,.3)');
   fill('M16-107C22-108.6 30-107 33-103C33-98 28-98 25-98.6C27-95 22-92 16-94C12-97 12-104 16-107Z',MUZ);
   fill('M-9-116C-10-121-8-122.6-6-122C-3.6-121-3-119-3.6-117Z',SKD);fill('M14-117.4C14.6-121.6 17-124 19-122.6C20-120 19-117.6 17.4-116Z',SKD);
   line('M19-110C21-108 24-107.6 27-108',SKD,1);});
 // focinho, boca e olho
 fill('M27.6-109C31.6-108.6 33.4-106 31.8-104.6C29.6-104.4 27.8-106 27.6-109Z',BKD);
 line('M30-104.6L29-101M29-101C26-98.6 22-98.4 18-100',BKD,1.2);fill('M22.6-99.4L23.6-96.4L25-99.6Z','#fffaf0');
 for(const[a,b]of[[22,-102.6],[25,-103.4],[22.6,-104.8]])el(a,b,.6,.6,BKD);
 fill('M9-111.6C11.6-115 16-115 18.4-110.6C15-108.6 11-109 9-111.6Z','#ffcf33');el(14,-111.4,.9,2,'#160c04');
 line('M7.6-112.6C11-115 16-114 19-110.4M9-111.6L4-110',BKD,1.4);line('M7-118.4L20-112.6',BKD,2);
 // pano listrado
 const WIG='M-13-119C-11-127 5-126 9-119C7-116 4-113 3-108C1-101 3-93 5-81L-3-80C-4-90-5-98-10-102C-15-108-15-114-13-119Z';
 part(WIG,BLUE,()=>{for(let k=0;k<12;k++){const y=-124+k*3.8;line(`M-15 ${y+2}C-6 ${y-1} 2 ${y} 10 ${y+2.4}`,GOLD,1.6);}fill('M1-108L12-108L10-78L2-78Z','rgba(0,0,0,.16)');});
 // coroa: disco solar com a serpente abraçando
 el(2,-134,13.4,13.4,LINE);el(2,-134,12.4,12.4,GOLD);el(2,-134,9.4,9.4,'#e8641f');el(-1.6,-137.6,3.4,3.4,'#ffb45c');
 part('M7-122.6C5-129 8-136 13-138C17-139 18-134 15-132.6C12.6-131.6 13.6-127 13-122Z',GOLD,()=>{el(14.6,-135.4,.8,.8,BKD);line('M9.4-124C9-128 10-131 12-133',TURQ,1.1);},1.8);
 part('M-9-121.6C-3-124.6 9-124.6 16-120.6L14.6-117.4C8-121-2-121-8-118.4Z',GOLD,()=>line('M-8-121C-2-123.4 8-123.4 15-119.6',GOLDL,.9),1.6);
 if(hit){const s=NEAR.slice(1);limb(s,SK,null,null,'line');limb([[s[0][0]+(NEAR[0][0]-s[0][0])*.3,s[0][1]+(NEAR[0][1]-s[0][1])*.3,s[0][2]],s[0]],SK,null,null,'fill');limb(s,SK,'rgba(255,220,175,.4)','rgba(40,20,8,.25)','fill');}
 W.hold(()=>{
 // ---- cetro de papiro na frente, preso no punho ----
 const ST='M42-98L42-3';line(ST,LINE,4.6);line(ST,'#3f9a5a',2.4);
 part('M42-97C40-101 34-106 33-112C38-113 40-110 42-107C44-110 46-113 51-112C50-106 44-101 42-97Z','#4fb06c',()=>{line('M42-100L36-110M42-100L42-108M42-100L48-110','#2f7d47',.9);},1.8);
 part('M38.6-98.6L45.4-98.6L44.4-95L39.6-95Z',GOLD,null,1.6);el(42,-3,2.6,2.2,LINE);el(42,-3,1.8,1.5,GOLD);
 });
 W.turn(()=>{band(14,-81,4.4,-.7,TEAM);});
 W.fist(()=>{
 el(41.8,-81.4,3.8,3.5,LINE);el(41.8,-81.4,3,2.8,SK);line('M39.4-82.4L44.4-82.4M39.4-80.2L44.4-80.2',SKD,.6);
 band(33.6,-78.8,3.2,1.2,GOLD);
 });
}

export function godSobek(X,dr,TEAM,TEAMD,step=null,hit=null){
 const TAU=Math.PI*2, LINE='#2a1b13';
 const SK='#5f8a45',SKL='#8fb461',SKD='#3f602f', BK='#5f8a45',BKL='#8fb461',BKD='#29421f', BELLY='#d9cd8c';
 const GOLD='#e8b53c',GOLDL='#fbe08a',GOLDD='#9c6f1d',LINEN='#f3ebd5',LINEND='#c9b990',BLUE='#27517e',TURQ='#3aa39a';
 const P=d=>new Path2D(d);
 const g=()=>dr.ctx;
 const fill=(d,c)=>{const x=g();x.fillStyle=c;x.fill(P(d));};
 const line=(d,c,w)=>{const x=g();x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.stroke(P(d));};
 const el=(a,b,rx,ry,c,r=0)=>{const x=g();x.beginPath();x.ellipse(a,b,rx,ry,r,0,TAU);x.fillStyle=c;x.fill();};
 const clip=(d,fn)=>{const x=g();x.save();x.clip(P(d));fn();x.restore();};
 // peça com contorno fino por baixo
 const part=(d,c,inner,w=1.7)=>{line(d,LINE,w);fill(d,c);if(inner)clip(d,inner);};
 // membro: cadeia de juntas [x,y,raio]; contorno único, sem emendas
 const limb=(pts,c,hi,sh,mode)=>{const x=g();const seg=(grow,col)=>{x.fillStyle=col;for(let i=0;i<pts.length-1;i++){const [ax,ay,ar]=pts[i],[bx,by,br]=pts[i+1];
      const a=Math.atan2(by-ay,bx-ax),d=Math.hypot(bx-ax,by-ay),o=Math.acos(Math.max(-1,Math.min(1,(ar-br)/d)));
      x.beginPath();x.arc(ax,ay,ar+grow,a+o,a-o+TAU);x.arc(bx,by,br+grow,a-o,a+o);x.closePath();x.fill();}};
   if(mode!=='fill')seg(.85,LINE);if(mode==='line')return;seg(0,c);
   // luz e sombra num traço só por membro (sem bolinhas nas juntas)
   const risco=(col,k,wk)=>{x.strokeStyle=col;x.lineWidth=Math.min(...pts.slice(0,3).map(q=>q[2]))*wk;x.lineCap='round';x.lineJoin='round';x.beginPath();pts.forEach(([a,b2,r],i)=>i?x.lineTo(a+k*r,b2):x.moveTo(a+k*r,b2));x.stroke();};
   if(hi)risco(hi,-.42,.55);if(sh)risco(sh,.46,.6);};
 const footPath=(x,y)=>`M${x-4} ${y-4}C${x-5} ${y-1} ${x-5} ${y} ${x-3} ${y}L${x+10} ${y}C${x+12} ${y} ${x+11} ${y-2.6} ${x+8} ${y-3}C${x+5} ${y-3.6} ${x+3} ${y-5} ${x+2} ${y-7}Z`;
 const leg=(pts,fx,c,hi,sh,phase=0)=>{let fy=0;if(step!==null){const w=stride(pts,step+phase);pts=w.pts;fx=w.x;fy=w.y;}line(footPath(fx,fy),LINE,1.7);limb(pts,c,null,null,'line');fill(footPath(fx,fy),c);limb(pts,c,hi,sh,'fill');return pts[3];};
 const band=(x,y,rx,a,c)=>{const q=g();q.save();q.translate(x,y);q.rotate(a);part(`M${-rx} -1.8Q0 ${-.2} ${rx} -1.8L${rx} 1.8Q0 3.4 ${-rx} 1.8Z`,c,()=>line(`M${-rx} 0Q0 1.6 ${rx} 0`,GOLD,1.1),1.3);q.restore();};

 el(-1,0,30,6.5,'rgba(40,25,5,.30)');
 const HI='rgba(230,255,170,.38)',SH='rgba(10,30,5,.30)';
 leg([[-6,-58,7.6],[-11,-33,5.4],[-14,-20,5.6],[-18,-4,3.4]],-18,SKD,null,'rgba(10,30,5,.35)',.5);
 // pano da cabeça, ponta de trás
 part('M-4-108C-13-106-16-94-14-78L-5-78C-6-90-4-98 2-102Z',TURQ,()=>{for(let y=-104;y<-76;y+=4.4)line(`M-18 ${y}L4 ${y+1.6}`,GOLD,1.7);});
 const ankle=leg([[3,-58,8.4],[8,-34,5.6],[9,-21,6],[11,-4,3.6]],11,SK,HI,SH);
 band(ankle[0]-.4,ankle[1]-5,4.4,0,TEAM);
 const TORSO='M-5-99C-9-93-17-93-19-85C-19-78-13-74-11-69C-10-66-11-63-11-61L10-61C9.6-64 9.4-67 10.6-71C13-76 19-78 19-85C17-93 9-93 5-99Z';
 const FAR=[[-12,-88,7],[-23,-74,4.6],[-25,-60,3.4],[-25,-55,3.6]];
 const W=swing(dr,hit,[[12.6,-87,7.4],[25,-72,5.4],[38,-77,4],[42,-79,4.2]],[42.6,-79]),NEAR=W.near;
 line(TORSO,LINE,1.7);limb(FAR,SKD,null,null,'line');limb(NEAR,SK,null,null,'line');
 limb(FAR,SKD,'rgba(220,255,160,.2)','rgba(10,30,5,.35)','fill');band(-18.4,-80,5,.66,TEAMD);
 fill(TORSO,SK);clip(TORSO,()=>{el(-10,-82,7,14,'rgba(230,255,170,.26)');el(14,-80,6,15,'rgba(10,30,5,.26)');
   fill('M-6-92C-8-82-6-70-5-61L5-61C6-70 8-82 6-92Z',BELLY);for(let y=-78;y<=-64;y+=4.6)line(`M-6 ${y}Q0 ${y+1.8} 6 ${y}`,'#b3a262',.9);
   for(const[a,b]of[[-13,-83],[-11,-77],[13,-83],[11,-76],[-9,-70],[9,-69]])line(`M${a-2} ${b}q2 2 4 0`,SKD,.9);});
 limb(NEAR,SK,HI,'rgba(10,30,5,.22)','fill');
 W.turn(()=>line('M13.6-82Q17-74 23.6-69',SKD,.9));
 if(!hit)for(const[a,b]of[[19,-78],[24,-73.6],[31,-75]])line(`M${a-1.8} ${b}q1.8 1.8 3.6 0`,SKD,.8);   // escamas do braço parado; no golpe o braço sai do lugar
 
 // ankh na mão de trás, pendurado pela argola
 const ANKH='M-25-56C-32-52-31-44-25-44C-19-44-18-52-25-56M-25-44L-25-29M-30-39L-20-39';
 line(ANKH,LINE,4.6);line(ANKH,GOLD,2.4);el(-25,-55.6,3.8,3.4,SKD);line('M-28-55.4L-22-55.4',BKD,.6);
 // saiote plissado e avental na cor do time
 const KILT='M-11.4-63C-14-55-17-47-18-39C-9-36-2-38 1-41C6-38 13-37 19-40C17-48 13-56 10.6-63Z';
 part(KILT,LINEN,()=>{for(let i=-3;i<=3;i++)line(`M${i*2.8} -62L${i*5.8} -35`,LINEND,.8);el(15,-46,7,16,'rgba(90,60,20,.18)');});
 part('M-4.4-61L6.2-61L9.6-35C5-32.4-2-32.4-6-35Z',TEAM,()=>{fill('M3.4-62L10-62L11-32L5-32Z',TEAMD);line('M-6.6-39C-2-37 6-37 10-39',GOLD,2);line('M1-59L1.4-40',GOLD,.8);});
 part('M-12-65C-4-62.4 4-62.4 11.4-65L11.6-59.4C4-57.2-4-57.2-12.2-59.4Z',GOLD,()=>{line('M-14-62C-4-59.4 4-59.4 13-62',TURQ,1.6);el(-7,-64,4.6,1.4,GOLDL);});
 el(.6,-61,2.8,2.8,LINE);el(.6,-61,2.1,2.1,TEAM);
 // colar usekh
 const COL='M-11-96C-16-91-14-84-8-81C-2-78 5-78 10-81C16-85 16-91 10-96C6-93-6-93-11-96Z';
 part(COL,GOLD,()=>{line('M-15-90C-8-83 8-83 15-90',TURQ,2.4);line('M-12-87C-7-80 8-80 13-87',BLUE,1.6);for(let x=-8;x<=9;x+=3.4)el(x,-79.8+Math.abs(x)*-.22,1.1,1.1,GOLDL);});
 // ---- cabeça de crocodilo: um contorno só ----
 const HEAD='M-7-93C-9-100-11-108-10-114C-9-121-3-125 3-123C5-127 11-128 14-123C16-120 18-118 22-117.6C28-117 34-115 40-114.6C42-117 46-117.6 48.6-115C51-112 50-108.6 47-108.4C45-105 40-104.6 34-104C28-101 20-99.6 14-99C11-96 8-93 6-91C1-89.6-3-90-7-93Z';
 part(HEAD,SK,()=>{fill('M-10-103C4-103 18-104.6 34-106.6C42-107.6 48-109 52-110L52-90L-12-88Z',BELLY);el(-2,-110,6,9,'rgba(230,255,170,.28)');line('M15-118C24-115.6 32-113.4 40-112.8',SKL,1.6);el(6,-97,11,3.4,'rgba(60,50,10,.20)');});
 // boca e dentes
 line('M12-105.4C20-106 30-107.6 47-110',BKD,1.3);
 for(const[a,b]of[[19,-106],[24,-106.6],[29,-107.4],[34,-108.2],[39,-108.8],[44,-109.6]])fill(`M${a-1.3} ${b}L${a} ${b+3}L${a+1.3} ${b-.2}Z`,'#f6efda');
 for(const[a,b]of[[21.6,-106.3],[31.6,-107.8],[41.6,-109.2]])fill(`M${a-1.1} ${b}L${a} ${b-2.6}L${a+1.1} ${b-.2}Z`,'#f6efda');
 el(46.4,-113.6,1.5,1.1,BKD);for(const[a,b]of[[24,-114.6],[29,-113.4],[34,-112.4]])line(`M${a} ${b}l2.4-.8`,BKD,.9);
 // olho no alto, com pálpebra
 el(9,-119.4,3.6,3,LINE);el(9,-119.4,2.9,2.3,'#f4c531');el(9.6,-119.4,.8,2,'#160c04');line('M4.6-122.4C8-125.4 12.6-124 14.4-120.6',BKD,1.6);
 // pano listrado
 const WIG='M-9-117C-6-124 0-126 5-124C3-119 4-114 3-108C1-102 4-95 6-83L-3-82C-4-92-5-99-10-102C-12-108-12-113-9-117Z';
 part(WIG,TURQ,()=>{for(let k=0;k<12;k++){const y=-124+k*3.8;line(`M-15 ${y+2}C-6 ${y-1} 2 ${y} 9 ${y+2.4}`,GOLD,1.6);}fill('M1-108L12-108L10-80L2-80Z','rgba(0,0,0,.16)');});
 // coroa: chifres de carneiro, duas plumas e disco solar, numa peça
 const horn='M-20-121.6C-24-123-22-127.6-18-126.6C-14-129.6-8-129.4-2-129C4-129.4 10-129.6 14-126.6C18-127.6 20-123 16-121.6C16.6-124.4 14-124.6 12-123.6C8-122.6 4-125.4-2-125.4C-8-125.4-12-122.6-16-123.6C-18-124.6-20.6-124.4-20-121.6Z';
 part('M-7-128C-10-138-9-148-3-150C0-148 .4-138-1.4-128Z',LINEN,()=>{for(let y=-146;y<-128;y+=4)line(`M-10 ${y}L2 ${y+1.6}`,TURQ,1.5);},1.8);
 part('M-.6-128C-2.4-138-2-148 1-150C7-148 8-138 5-128Z',LINEN,()=>{for(let y=-146;y<-128;y+=4)line(`M-3 ${y}L9 ${y+1.6}`,TURQ,1.5);},1.8);
 part(horn,GOLD,()=>line('M-18-125.6C-12-128.4-6-127.6-2-127.4C4-127.6 8-128.4 14-125.6',GOLDL,1),1.8);
 el(-1.6,-134,6.2,6.2,LINE);el(-1.6,-134,5.3,5.3,'#d8452f');el(-3.6,-136,2,2,'#f59a5c');
 part('M3.6-128.4C3.4-132 5-136 8.4-137C11.6-137.6 12-134 9.4-133C7.6-132 8-130 8-128.4Z',GOLD,()=>el(9.4,-135.4,.7,.7,BKD),1.6);
 if(hit){const s=NEAR.slice(1);limb(s,SK,null,null,'line');limb([[s[0][0]+(NEAR[0][0]-s[0][0])*.3,s[0][1]+(NEAR[0][1]-s[0][1])*.3,s[0][2]],s[0]],SK,null,null,'fill');limb(s,SK,'rgba(255,220,175,.4)','rgba(40,20,8,.25)','fill');}
 W.hold(()=>{
 // ---- cetro was na frente, preso no punho ----
 const WAS='M43-94L43-6M43-6L39.4 1M43-6L46.6 1M43-94C43-99 47-100.6 52-98.4L53-95M43-94L39-91.6';
 line(WAS,LINE,4.8);line(WAS,GOLD,2.5);line('M43-90L43-30',GOLDL,.7);
 });
 W.turn(()=>{band(17.4,-81.4,6,-.62,TEAM);});
 W.fist(()=>{
 el(42.6,-78.6,4.6,4.2,LINE);el(42.6,-78.6,3.8,3.4,SK);line('M39.4-80L46-80M39.4-77.4L46-77.4',SKD,.7);
 band(34.6,-76,4.8,1.3,GOLD);
 });
}

export function godHorus(X,dr,TEAM,TEAMD,step=null,hit=null){
 const TAU=Math.PI*2, LINE='#2a1b13';
 const SK='#b9774a',SKL='#d89a68',SKD='#8a5230', BK='#f2ead8',BKL='#ffffff',BKD='#2a2018', CLOTH='#1f7a72', WA='#8a5a2e',WB='#c98f45',WC='#efd9a6';
 const GOLD='#e8b53c',GOLDL='#fbe08a',GOLDD='#9c6f1d',LINEN='#f3ebd5',LINEND='#c9b990',BLUE='#27517e',TURQ='#3aa39a';
 const P=d=>new Path2D(d);
 const g=()=>dr.ctx;
 const fill=(d,c)=>{const x=g();x.fillStyle=c;x.fill(P(d));};
 const line=(d,c,w)=>{const x=g();x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.stroke(P(d));};
 const el=(a,b,rx,ry,c,r=0)=>{const x=g();x.beginPath();x.ellipse(a,b,rx,ry,r,0,TAU);x.fillStyle=c;x.fill();};
 const clip=(d,fn)=>{const x=g();x.save();x.clip(P(d));fn();x.restore();};
 // peça com contorno fino por baixo
 const part=(d,c,inner,w=1.7)=>{line(d,LINE,w);fill(d,c);if(inner)clip(d,inner);};
 // membro: cadeia de juntas [x,y,raio]; contorno único, sem emendas
 const limb=(pts,c,hi,sh,mode)=>{const x=g();const seg=(grow,col)=>{x.fillStyle=col;for(let i=0;i<pts.length-1;i++){const [ax,ay,ar]=pts[i],[bx,by,br]=pts[i+1];
      const a=Math.atan2(by-ay,bx-ax),d=Math.hypot(bx-ax,by-ay),o=Math.acos(Math.max(-1,Math.min(1,(ar-br)/d)));
      x.beginPath();x.arc(ax,ay,ar+grow,a+o,a-o+TAU);x.arc(bx,by,br+grow,a-o,a+o);x.closePath();x.fill();}};
   if(mode!=='fill')seg(.85,LINE);if(mode==='line')return;seg(0,c);
   // luz e sombra num traço só por membro (sem bolinhas nas juntas)
   const risco=(col,k,wk)=>{x.strokeStyle=col;x.lineWidth=Math.min(...pts.slice(0,3).map(q=>q[2]))*wk;x.lineCap='round';x.lineJoin='round';x.beginPath();pts.forEach(([a,b2,r],i)=>i?x.lineTo(a+k*r,b2):x.moveTo(a+k*r,b2));x.stroke();};
   if(hi)risco(hi,-.42,.55);if(sh)risco(sh,.46,.6);};
 const footPath=(x,y)=>`M${x-4} ${y-4}C${x-5} ${y-1} ${x-5} ${y} ${x-3} ${y}L${x+10} ${y}C${x+12} ${y} ${x+11} ${y-2.6} ${x+8} ${y-3}C${x+5} ${y-3.6} ${x+3} ${y-5} ${x+2} ${y-7}Z`;
 const leg=(pts,fx,c,hi,sh,phase=0)=>{let fy=0;if(step!==null){const w=stride(pts,step+phase);pts=w.pts;fx=w.x;fy=w.y;}line(footPath(fx,fy),LINE,1.7);limb(pts,c,null,null,'line');fill(footPath(fx,fy),c);limb(pts,c,hi,sh,'fill');return pts[3];};
 const band=(x,y,rx,a,c)=>{const q=g();q.save();q.translate(x,y);q.rotate(a);part(`M${-rx} -1.8Q0 ${-.2} ${rx} -1.8L${rx} 1.8Q0 3.4 ${-rx} 1.8Z`,c,()=>line(`M${-rx} 0Q0 1.6 ${rx} 0`,GOLD,1.1),1.3);q.restore();};

 el(-3,0,32,6.5,'rgba(40,25,5,.30)');
 // ---- asa aberta, atrás do corpo ----
 const WING='M-6-93C-18-108-36-124-58-132C-64-134-67-130-63-127C-70-126-71-121-65-119C-72-116-71-111-65-110C-71-106-69-101-62-101C-67-96-63-92-57-93C-60-87-55-83-49-86C-50-79-44-76-39-80C-38-73-31-72-28-77C-26-71-19-70-16-76C-12-75-9-76-7-79Z';
 part(WING,WB,()=>{fill('M-6-93C-18-108-36-124-58-132L-66-128C-44-116-30-102-20-88C-16-84-10-84-6-86Z',WA);
   for(const d of['M-20-102L-64-121','M-22-97L-66-111','M-22-93L-62-101','M-21-89L-55-92','M-19-86L-47-85','M-17-84L-37-79','M-14-83L-26-76'])line(d,'#6d431f',1.2);
   line('M-12-96C-26-108-40-118-58-127',WC,3);for(const[a,b]of[[-58,-119],[-57,-108],[-51,-98],[-43,-91],[-34,-85]])el(a,b,2.6,1.3,WC,.5);},2);
 leg([[-6,-58,6.6],[-12,-33,4.6],[-16,-20,4.8],[-21,-4,2.7]],-21,SKD,null,'rgba(20,5,0,.3)',.5);
 part('M-4-108C-13-106-15-94-13-80L-5-80C-6-90-4-98 2-102Z',CLOTH,()=>{for(let y=-104;y<-78;y+=4.4)line(`M-18 ${y}L4 ${y+1.6}`,GOLD,1.7);});
 const ankle=leg([[3,-58,7.2],[9,-34,4.8],[11,-21,5],[15,-4,2.8]],15,SK,'rgba(255,220,175,.45)','rgba(70,30,12,.28)');
 band(ankle[0]-.4,ankle[1]-5,3.8,0,TEAM);
 const TORSO='M-4-98C-7-93-13-92-15-86C-15-80-10-76-8.6-70C-8-66-9-63-9-61L8-61C7.6-64 7.4-67 8.4-71C10-76 15-79 15-86C13-92 7-93 4-98Z';
 const FAR=[[-9,-88,5.6],[-20,-74,3.6],[-22,-60,2.6],[-22,-55,2.9]];
 const W=swing(dr,hit,[[9.6,-87,6],[21,-73,4.2],[38,-77,3],[42,-79,3.2]],[42,-79]),NEAR=W.near;
 line(TORSO,LINE,1.7);limb(FAR,SKD,null,null,'line');limb(NEAR,SK,null,null,'line');
 limb(FAR,SKD,'rgba(255,200,150,.22)','rgba(40,18,8,.35)','fill');band(-15,-80,3.9,.66,TEAMD);
 fill(TORSO,SK);clip(TORSO,()=>{el(-8,-82,6,13,'rgba(255,220,175,.45)');el(11,-80,5,14,'rgba(70,30,12,.28)');line('M-7-80C-3-77 1-77 3-80C5-77 9-77 12-80',SKD,1);line('M2-79L1.6-67',SKD,.9);line('M-2-73L5-73M-2-69L5-69',SKD,.7);});
 limb(NEAR,SK,'rgba(255,220,175,.45)','rgba(70,30,12,.2)','fill');W.turn(()=>line('M10.6-82Q14-75 19.6-70',SKD,.9));
 const ANKH='M-22-56C-29-52-28-44-22-44C-16-44-15-52-22-56M-22-44L-22-29M-27-39L-17-39';
 line(ANKH,LINE,4.6);line(ANKH,GOLD,2.4);el(-22,-55.6,3,2.8,SKD);line('M-24.4-55.4L-19.8-55.4',BKD,.5);
 const KILT='M-9.4-63C-12-55-15-47-16-39C-8-36-2-38 1-41C5-38 11-37 17-40C15-48 11-56 8.6-63Z';
 part(KILT,LINEN,()=>{for(let i=-3;i<=3;i++)line(`M${i*2.4} -62L${i*5.2} -35`,LINEND,.8);el(13,-46,6,16,'rgba(40,20,10,.2)');line('M-16-41.6C-6-39 6-40 17-42.6',GOLD,1.6);});
 part('M-3.6-61L5.4-61L8.6-35C4.6-32.6-1.6-32.6-5.2-35Z',TEAM,()=>{fill('M3-62L9-62L10-32L4.6-32Z',TEAMD);line('M-5.6-39C-2-37 5-37 9-39',GOLD,2);line('M1-59L1.4-40',GOLD,.8);});
 part('M-10-65C-4-62.6 4-62.6 9.4-65L9.6-59.6C4-57.4-4-57.4-10.2-59.6Z',GOLD,()=>{line('M-12-62C-4-59.6 4-59.6 11-62',CLOTH,1.6);el(-6,-64,4,1.4,GOLDL);});
 el(.6,-61,2.6,2.6,LINE);el(.6,-61,1.9,1.9,TEAM);
 const COL='M-9-95C-13-91-12-85-7-82C-2-79 5-79 9-82C13-86 13-91 8-95C5-92-5-92-9-95Z';
 part(COL,GOLD,()=>{line('M-12-90C-7-84 7-84 12-90',CLOTH,2.2);line('M-10-87C-6-81 7-81 11-87',TURQ,1.6);line('M-9-93.6C-5-89 5-89 9-93.6',TURQ,1.3);for(let x=-7;x<=8;x+=3)el(x,-80.8+Math.abs(x)*-.22,1,1,GOLDL);});
 // ---- cabeça de falcão: bico curvo, um contorno só ----
 const HEAD='M-6-93C-9-99-11-105-11-111C-12-121-5-126 3-126C10-126 16-123 18-118C24-118 30-115.6 32-110C33-106 31.6-102 29-100C28.6-103 27-105 24-105.6C22-103 19-102 15-102C13-99 9-96 6-93C2-91.6-3-91.6-6-93Z';
 part(HEAD,BK,()=>{fill('M-14-112C-13-130 12-132 18-118C10-119 2-116-2-108C-5-102-9-102-14-104Z','#7a4a26');el(3,-97,8,4,'rgba(150,110,70,.35)');});
 part('M17-117.6C24-118 30-115.6 32-110C33-106 31.6-102 29-100C28.6-103 27-105 24-105.6C21-107 18-110 17-117.6Z','#e8a92e',()=>{fill('M27.6-112C31-110 33-105 29-99L27-106Z','#3a2a18');line('M18-108L27-107.4','#7a5410',.9);},1.4);
 // olho de Hórus
 el(10,-113.4,3.6,3,LINE);el(10,-113.4,2.8,2.3,'#f4a52c');el(10.6,-113.4,1.3,1.5,'#160c04');
 line('M4.6-117C9-119.4 14-118.6 17-115.4',BKD,1.6);line('M13.6-111L19-110.4M9-110.4L8-102M9-110.4C7-105 3-103 1-105.6',BKD,1.4);
 part('M-7-118C-2-123 7-123 10-118C8-116 6-113 5-109C3-104 4-97 6-84L-1.6-83C-3-93-4-100-8-103C-10-109-10-114-7-118Z',CLOTH,()=>{for(let k=0;k<11;k++){const y=-119+k*3.8;line(`M-13 ${y+2}C-4 ${y-1} 3 ${y} 11 ${y+2.4}`,GOLD,1.6);}fill('M3-108L12-108L10-80L4-80Z','rgba(0,0,0,.18)');});
 // ---- coroa dupla: branca por dentro, vermelha em volta, numa peça ----
 part('M-6-122C-7-132-4-142 0-147C2-150 6-149.6 6.4-147C10-143 10-132 9-124Z','#f6f1e2',()=>{el(-2,-134,2,9,'#ffffff');},1.8);
 part('M-9-119C-10-126-11-134-10-141L-5-141.6C-4-134-1-130 4-129C9-128.6 12-126 12-120C5-123-3-122-9-119Z','#b9572f',()=>{el(-7,-132,1.4,7,'#d97a48');},1.8);
 line('M1-129C4-136 10-139 15-136',LINE,2.8);line('M1-129C4-136 10-139 15-136',GOLD,1.4);
 line('M-9-120C-3-123.6 6-123.6 12-120',LINE,3.4);line('M-9-120C-3-123.6 6-123.6 12-120',GOLD,2);
 el(11,-121.6,1.7,2.2,LINE);el(11,-121.6,1.1,1.6,TEAM);
 if(hit){const s=NEAR.slice(1);limb(s,SK,null,null,'line');limb([[s[0][0]+(NEAR[0][0]-s[0][0])*.3,s[0][1]+(NEAR[0][1]-s[0][1])*.3,s[0][2]],s[0]],SK,null,null,'fill');limb(s,SK,'rgba(255,220,175,.4)','rgba(40,20,8,.25)','fill');}
 W.hold(()=>{
 // ---- cetro was na frente ----
 const WAS='M43-108L43-6M43-6L39.4 1M43-6L46.6 1M43-108C43-113 47-114.6 52-112.4L53-109M43-108L39-105.6';
 line(WAS,LINE,4.8);line(WAS,GOLD,2.5);line('M43-104L43-30',GOLDL,.7);
 });
 W.turn(()=>{band(14.4,-81,4.8,-.6,TEAM);});
 W.fist(()=>{
 el(42,-78.6,4,3.7,LINE);el(42,-78.6,3.2,3,SK);line('M39.6-79.8L44.8-79.8M39.6-77.4L44.8-77.4',SKD,.6);
 band(33.8,-75.8,3.6,1.25,GOLD);
 });
}

export function falcon(X,dr,TEAM,TEAMD,step=null,hit=null){
 const LINE='#2a1b13',GOLD='#e8b53c',GOLDL='#fbe08a',BR='#8a5a2e',BRD='#5f3b1a',MD='#c98f45',CR='#f2ead8',TAU=6.28318;
 const g=()=>dr.ctx,P=d=>new Path2D(d);
 const fill=(d,c)=>{g().fillStyle=c;g().fill(P(d));};
 const line=(d,c,w)=>{const x=g();x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.stroke(P(d));};
 const el=(a,b,rx,ry,c,r=0)=>{const x=g();x.beginPath();x.ellipse(a,b,rx,ry,r,0,TAU);x.fillStyle=c;x.fill();};
 const clip=(d,fn)=>{const x=g();x.save();x.clip(P(d));fn();x.restore();};
 const part=(d,c,inner,w=2.2)=>{line(d,LINE,w);fill(d,c);if(inner)clip(d,inner);};
 el(-4,0,36,7,'rgba(40,25,5,.30)');
 if(hit){const c=g();c.translate(hit.dx,-55);c.rotate(hit.a);c.translate(0,55);}   // quem chama guarda o contexto
 // asa de trás, erguida
 const WING='M4-60C-4-78-14-96-30-108C-36-113-42-111-39-105C-47-108-51-103-45-98C-53-99-55-93-48-89C-54-88-54-82-46-79C-50-76-48-70-41-70C-42-65-36-61-30-62C-22-52-12-46-4-46Z';
 // no golpe e no mergulho as asas batem: giram no ombro (hit.wing, em radianos)
 const wing=(c,veio,risco,turn)=>{const x=g();x.save();x.translate(-6,-56);x.rotate(turn);x.translate(6,56);
   part(WING,c,()=>{for(const d of['M-6-58L-42-103','M-10-54L-47-95','M-12-51L-48-87','M-14-49L-44-77','M-12-48L-36-66'])line(d,risco,1.3);line('M2-60C-6-78-16-94-30-105',veio,3.4);});x.restore();};
 wing(BR,MD,BRD,hit?.wing??0);
 // pernas e garras (atrás do corpo, para nascerem dele)
 for(const[x,c,ph]of[[-6,'#b98220',.5],[9,'#e8a92e',0]]){const t=step===null?0:(step+ph)%1,sw=step===null?0:t<.5?8*(1-4*t):-8*Math.cos((t-.5)*2*Math.PI),up=t<.5?0:Math.sin((t-.5)*2*Math.PI)*7,fx=x+sw;
   const D=`M${x} -30L${x+1+sw*.5} ${-7-up}L${fx-7} ${-up}M${x+1+sw*.5} ${-7-up}L${fx+2} ${1-up}M${x+1+sw*.5} ${-7-up}L${fx+11} ${-up}`;line(D,LINE,7);line(D,c,4.2);for(const[cx,cy]of[[fx-7,-up],[fx+2,1-up],[fx+11,-up]])line(`M${cx} ${cy}l1.6 2.4`,LINE,1.8);
   {const b=x+sw*.3,y=up*.5;part(`M${b-2} ${-15-y}L${b+4.6} ${-15-y}L${b+4.8} ${-10.6-y}L${b-1.8} ${-10.6-y}Z`,TEAM,null,1.6);}}
 // corpo, cabeça e cauda: um contorno só
 const BODY='M-48-5C-38-18-30-34-23-46C-17-58-7-64-3-70C-5-84 4-94 16-93C26-92 32-86 32-78C32-71 28-68 23-66C30-58 32-46 27-35C22-24 12-19 1-19C-6-19-12-17-18-12L-40 2C-45 5-52 1-48-5Z';
 part(BODY,BR,()=>{fill('M14-80C30-76 36-48 24-30C14-18 2-20-2-24C10-34 14-52 8-66Z',CR);
   fill('M8-78C14-84 24-82 30-74C28-66 18-64 12-68Z',CR);
   for(const[a,b]of[[18,-56],[23,-49],[15,-46],[21,-39],[13,-35],[18,-29],[9,-27]])line(`M${a-2.4} ${b}q2.4 2.6 4.8 0`,'#9a6b3a',1.4);
   // asa da frente dobrada: só cor e penas, sem contorno por cima do corpo
   fill('M-2-62C12-56 10-40-2-30C-14-22-30-12-48-4C-40-22-26-46-14-58C-10-62-6-63-2-62Z',MD);
   for(const d of['M-6-50Q-18-34-40-9','M0-46Q-10-32-34-8','M-10-56Q-22-40-36-22'])line(d,BRD,1.4);
   line('M-2-62C12-56 10-40-2-30C-14-22-30-12-48-4',BRD,2);
   el(10,-88,14,7,'rgba(255,220,170,.22)');for(const d of['M-40 3L-30-12','M-33-1L-24-13'])line(d,BRD,1.6);});
 if(hit?.wing!==undefined)wing(MD,'#e2b46a',BRD,hit.wing*1.15-.22);   // a asa de perto se abre junto
 // bico curvo
 part('M27-85C35-84 42-80 41-72C40-68 38-66 36-67C36.6-70 35-72 32-72C30-70 28-70 26-71C28-75 29-80 27-85Z','#e8a92e',()=>{fill('M36-78C41-76 42-70 37-66L35-72Z','#3a2a18');line('M28-75L37-74','#7a5410',1);},1.6);
 // olho com a marca de Hórus
 el(19,-80,4.6,4,LINE);el(19,-80,3.7,3.1,'#f4a52c');el(19.8,-80,1.7,2,'#160c04');el(18.6,-81.4,.8,.8,'#fff');
 line('M12-84.6C18-88 24-87 27-83.6',LINE,2.2);line('M18-76L17-68M18-76C15-70 11-69 9-71',LINE,1.8);
 // colar usekh
 const COL='M-4-70C2-62 14-60 24-65L27-58C16-51 1-53-8-63Z';
 part(COL,GOLD,()=>{line('M-6-66C3-57 15-56 26-62',TEAM,3);line('M-5-69C3-61 14-59 25-64',GOLDL,1);},1.8);
 // disco solar com a serpente, preso por um aro
 el(9,-103,10.6,10.6,LINE);el(9,-103,9.6,9.6,GOLD);el(9,-103,7,7,'#e8641f');el(6.4,-106,2.4,2.4,'#ffb45c');
 line('M2-93C7-95 13-95 18-92',LINE,4.4);line('M2-93C7-95 13-95 18-92',GOLD,2.6);
 line('M15-97C18-99 16-105 20-107',LINE,3.4);line('M15-97C18-99 16-105 20-107',GOLD,1.8);
}

export function aura(x,t,C){ // energia forte em volta, atrás da figura; t = 0..1 (ciclo que se repete)
 const TAU=6.28318;x.save();
 const glow=(cx,cy,rx,ry,a)=>{x.save();x.translate(cx,cy);x.scale(1,ry/rx);const g=x.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,`rgba(${C[0]},${a})`);g.addColorStop(.6,`rgba(${C[0]},${a*.55})`);g.addColorStop(1,`rgba(${C[0]},0)`);x.fillStyle=g;x.beginPath();x.arc(0,0,rx,0,TAU);x.fill();x.restore();};
 const pulso=Math.sin(t*TAU);
 glow(2,-1,44+pulso*3,15+pulso,.75);glow(0,-72,52+pulso*4,84+pulso*5,.45+.1*pulso);
 x.strokeStyle=`rgba(${C[1]},.8)`;x.lineWidth=1.3;x.beginPath();x.ellipse(1,0,36,10,0,0,TAU);x.stroke();
 const e=(t*1.0)%1;x.strokeStyle=`rgba(${C[2]},${.8*(1-e)})`;x.lineWidth=1.6;x.beginPath();x.ellipse(1,0,20+e*30,6+e*8,0,0,TAU);x.stroke();
 // línguas de energia: sobem, ondulam e somem, cada uma numa fase
 x.lineCap='round';const W=[[-31,-4,48],[30,-2,44],[-24,-34,40],[25,-24,38],[-29,-70,32],[33,-86,28],[-16,-104,24],[-36,-20,30],[20,-60,30]];
 for(const[i,[px,py,h]]of W.entries()){const f=(t+i*.37)%1,op=Math.sin(f*Math.PI),y=py-f*30,s=i%2?1:-1,w=7*Math.sin((f*2+i*.3)*TAU)*s,hh=h*(.6+.4*op);
  for(const[lw,c]of[[3.4,`rgba(${C[1]},${.7*op})`],[1.3,`rgba(${C[2]},${.95*op})`]]){x.strokeStyle=c;x.lineWidth=lw;x.beginPath();x.moveTo(px,y);x.bezierCurveTo(px+w,y-hh*.3,px-w,y-hh*.65,px+w*.4,y-hh);x.stroke();}}
 // fagulhas
 for(let i=0;i<14;i++){const f=(t+i*.173)%1,px=-34+((i*29)%70)+4*Math.sin((f+i)*TAU),y=-4-((i*17)%60)-f*55;x.fillStyle=`rgba(${C[2]},${Math.sin(f*Math.PI)})`;x.beginPath();x.arc(px,y,1.2,0,TAU);x.fill();}
 x.restore();}
