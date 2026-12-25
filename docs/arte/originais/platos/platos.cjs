// uso: node platos.cjs <prefixo> [seed]
const pre=process.argv[2]||'pl';
require('./base.cjs')(async(seed)=>{const I=m=>import('/js/'+m);const [st,re,dr,mp,gr,fog,en]=await Promise.all(['state.js','render/renderer.js','render/draw.js','map.js','render/ground.js','fog.js','entities.js'].map(I));
const {app,cam}=st;const raf=()=>new Promise(r=>requestAnimationFrame(r)),out={};window.game.startGame('normal');app.running=false;app.paused=true;for(;seed<90;seed++){if(mp.generateMap(seed,'normal',true,'hills')&&st.G.rel.some(v=>v>=9))break;}const G=st.G;out.seed=String(seed);G.showcase=true;G.spectate=true;G.showcaseLabels=[];G.units=[];G.age=[4,4];fog.initFog(false);gr.buildGround();
const N=48,R=G.rel;const cen=f=>{let s=[];for(let i=0;i<N*N;i++)if(f(R[i]))s.push([i%N+.5,(i/N|0)+.5]);return s;};
const ramps=cen(r=>r>=4&&r<=7),r2=cen(r=>r>=9),top2=cen(r=>r===3);
const see=async(n,p,z)=>{cam.zoom=z;cam.x=(p[0]-p[1])*32;cam.y=(p[0]+p[1])*16-20;for(let k=0;k<40;k++){re.render();await raf();}out[n]=dr.canvas.toDataURL('image/png');};
const add=(t,p,team)=>Object.assign(en.addUnit(t,p[0],p[1],team),{stance:'none'});
if(ramps[1]){add('cavalry',ramps[1],0);add('soldier',[ramps[1][0]+1.5,ramps[1][1]+1.2],0);}
out.info=[ramps.length,r2.length,top2.length].join();
await see('longe',[24,24],.62);await see('perto',ramps[1]||[24,24],1.5);await see('alto',r2[1]||top2[0]||[20,20],1.2);
return out;},+(process.argv[3]||3),{width:1200,height:800},pre+'_');
