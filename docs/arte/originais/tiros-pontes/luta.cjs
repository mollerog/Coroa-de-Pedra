require('./base.cjs')(async()=>{const I=m=>import('/js/'+m);const [st,re,dr,mp,gr,br,fog,en,cb,cf]=await Promise.all(['state.js','render/renderer.js','render/draw.js','map.js','render/ground.js','render/bridge-art.js','fog.js','entities.js','combat.js','config.js'].map(I));
const {app,cam}=st;const raf=()=>new Promise(r=>requestAnimationFrame(r)),out={};window.game.startGame('normal');app.running=false;app.paused=true;mp.generateMap(5,'normal',true,'river');const G=st.G;G.showcase=true;G.spectate=true;G.showcaseLabels=[];G.units=[];G.age=[5,5];fog.initFog(false);gr.buildGround();
const b=br.findBridges(G.tile,48)[0],P=(u,v)=>[b.x+b.u[0]*u+b.v[0]*v,b.y+b.u[1]*u+b.v[1]*v];
const pl=(t,u,v,team,o)=>{const e=en.addUnit(t,...P(u,v),team);Object.assign(e,{face:team?-1:1,stance:'none',state:'attack',pose:1},o);return e;};
for(const r of G.resources.slice())if(Math.hypot(r.x-b.x,r.y-b.y)<5&&r.type==='tree')0;
const A=[pl('archer',-1.6,-.4,0),pl('archer',-1.7,.35,0),pl('crossbow',-2.6,0,0),pl('swordsman',-.6,-.35,0),pl('swordsman',-.5,.35,0)],B=[pl('archer',2,-.4,1),pl('archer',2.1,.4,1),pl('soldier',.6,-.3,1),pl('soldier',.7,.4,1)];
const S=(x,y)=>[(x+y)/2,(y-x)/2];const c1=[b.x,b.y];const off=(m,d)=>[c1[0]+m+d,c1[1]-m+d];
const cat=en.addUnit('catapult',...off(-4.2,1.6),0),bom=en.addUnit('bombard',...off(-3.8,2.6),0);[cat,bom].forEach(e=>Object.assign(e,{face:1,stance:'none',state:'attack',pose:1,attackAnim:.2}));
const tw=en.addBuilding('stonetower',...off(4.2,-1.2).map(Math.round),1,1);
const F=(f,t)=>{const n=G.effects.length;f();G.effects.slice(n).forEach(e=>e.t+=t);};
F(()=>cb.shootArrow(A[0].x,A[0].y,B[0].x,B[0].y,A[0]),.1);F(()=>cb.shootArrow(A[1].x,A[1].y,B[1].x,B[1].y,A[1]),.2);F(()=>cb.shootArrow(B[0].x,B[0].y,A[0].x,A[0].y,B[0]),.12);F(()=>cb.shootArrow(tw.x+.5,tw.y+.5,A[3].x,A[3].y,tw),.13);
F(()=>cb.shootSiege(cat,tw.x+.5,tw.y+.5,1),.5);F(()=>cb.shootSiege(bom,B[3].x,B[3].y),.3);F(()=>cb.shootSiege(cat,...off(2.2,1.2)),1.1);
G.effects=G.effects.filter(f=>f.t<f.duration);
for(const old of [0,1]){G.effects.forEach(f=>f.look=old?'antigo':undefined);if(old){G.oldBridges=new Set();G.tile.forEach((t,i)=>t===4&&G.oldBridges.add(i));gr.buildGround();}cam.zoom=1.8;cam.x=(b.x-b.y)*32;cam.y=(b.x+b.y)*16+10;for(let k=0;k<40;k++){re.render();await raf();}out[old?'lutavelha':'lutanova']=dr.canvas.toDataURL('image/png');}
return out;},0,{width:1200,height:800});
