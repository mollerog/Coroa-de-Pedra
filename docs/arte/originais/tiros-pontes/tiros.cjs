// folha: cada linha um tiro, colunas = momentos; quadro com atirador e alvo de verdade
require('./base.cjs')(async(which)=>{const I=m=>import('/js/'+m);const [st,re,dr,gr,sc,en,cb]=await Promise.all(['state.js','render/renderer.js','render/draw.js','render/ground.js','showcase.js','entities.js','combat.js'].map(I));
const {app,cam,view}=st,out={};window.game.startGame('showcase');sc.montarVitrine(5,false,'unidades');app.running=false;app.paused=true;const C=96,raf=()=>new Promise(r=>requestAnimationFrame(r));
const G=()=>st.G;
const scene=(o)=>{const g=G();g.units.length=0;g.buildings.length=0;g.effects.length=0;g.showcaseLabels=[];g.objectAt.fill(null);g.age=[o.era||4,o.era||4];
 const dx=o.dx??1.8,dy=o.dy??-1.8;let a,t;
 if(o.b){a=en.addBuilding(o.b,C-Math.round(dx),C-Math.round(dy),0,1);}else{a=en.addUnit(o.u,C-dx,C-dy,0);a.face=dx-dy>=0?1:-1;if(o.tier!==undefined)a.tier=o.tier;a.stance='none';a.pose=1;a.state='attack';}
 if(o.tb){t=en.addBuilding(o.tb,C+Math.round(dx),C+Math.round(dy),1,1);}else{t=en.addUnit('swordsman',C+dx,C+dy,1);t.face=-a.face||-1;t.pose=1;t.stance='none';}
 a.target=t;const tx=t.x+(t.size||0)/2,ty=t.y+(t.size||0)/2;const n=G().effects.length;
 if(o.b)cb.shootArrow(a.x+a.size/2,a.y+a.size/2,tx,ty,a);else if(o.gun){a.type='arquebus';const G0=G();cb.updateAttack;a.cooldown=0;a.attackAnim=.3;const tt=t;const hp=t.hp;t.hp=1e9;a.x=a.x;cb.updateAttack(a,0.01);t.hp=hp;}
 else if(o.siege)cb.shootSiege(a,tx,ty,t.size);else cb.shootArrow(a.x,a.y,tx,ty,a);
 a.attackAnim=.28;};
const S=[['Arqueiro',{u:'archer'},[.02,.1,.18,.28]],['Arqueiro (diagonal)',{u:'archer',dx:0,dy:2.4},[.02,.1,.18,.28]],['Besteiro',{u:'crossbow'},[.02,.1,.18,.28]],['Torre',{b:'tower',dx:2,dy:-1},[.02,.1,.18,.28]],['Balista',{b:'stonetower',dx:2,dy:-1},[.02,.1,.18,.28]],
 ['Catapulta',{u:'catapult',siege:1,dx:2,dy:-2},[.08,.35,.6,.9,1.05,1.2]],['Catapulta em prédio',{u:'catapult',siege:1,tb:'house',dx:2,dy:-2},[.08,.35,.6,.9,1.05,1.2]],['Bombarda',{u:'bombard',siege:1,era:5,dx:2,dy:-2},[.03,.1,.2,.4,.55,.8]],['Arcabuzeiro',{u:'arquebus',gun:1,era:5,dx:1.8,dy:-1.8},[.02,.05,.09,.2,.4,.6]]];
const W=520,H=250,Z=1.6;for(const old of which.old?[0,1]:[0]){const c=document.createElement('canvas');c.width=6*W/1.3;c.height=S.length*H;const g=c.getContext('2d');let j=0;
for(const [n,o,ts] of S){scene(o);if(old)G().effects.forEach(f=>f.look='antigo');const t0=G().effects.map(f=>f.t);cam.zoom=Z;cam.x=0;cam.y=C*32-14;if(o.dx===0)cam.y-=0;for(let k=0;k<6;k++){re.render();await raf();}
 for(let i=0;i<ts.length;i++){const all=G().effects.slice();G().effects.forEach((f,q)=>f.t=t0[q]+ts[i]);G().effects=G().effects.filter(f=>f.t<f.duration);re.render();const d=dr.canvas.width/view.w,w=W/1.3;g.drawImage(dr.canvas,(view.w/2-w*.62)*d,(view.h/2-H*.62)*d,w*1.24*d,H*1.24*d,i*w+1,j*H+1,w-2,H-2);G().effects=all;}
 g.fillStyle='#fff';g.font='bold 16px sans-serif';g.fillText(n,8,j*H+20);j++;}
out[old?'tirosvelho':'tiros']=c.toDataURL('image/png');}return out;},{old:process.argv[2]==='old'});
