require('./base.cjs')(async()=>{const I=m=>import('/js/'+m);const [st,re,dr,mp]=await Promise.all([I('state.js'),I('render/renderer.js'),I('render/draw.js'),I('map.js')]);
const {app,cam}=st;const gr0=await I('render/ground.js');const raf=()=>new Promise(r=>requestAnimationFrame(r));const out={};let n=0;
for(const [seed,z] of [[1,1.5],[4,1.5],[9,1.5]]){app.mapType='river';const pr=st.prefs||app.prefs;window.game.startGame('normal');
 app.running=false;app.paused=true;mp.generateMap(seed,'normal',true,'river');const G=st.G;
 (await I('render/ground.js')).buildGround();G.fog&&0;const N=G.tile.length**.5;const br=[];G.tile.forEach((t,i)=>t===4&&br.push([i%N,i/N|0]));out['info'+seed]=JSON.stringify({N,type:G.map.type,n:br.length,br:br.slice(0,30)});
 if(!br.length)continue;const q=br.filter(b=>Math.hypot(b[0]-br[0][0],b[1]-br[0][1])<14);const cx=q.reduce((a,b)=>a+b[0]+.5,0)/q.length,cy=q.reduce((a,b)=>a+b[1]+.5,0)/q.length;
 G.showcase=true;G.spectate=true;(await I('fog.js')).initFog(false);
 cam.zoom=z;cam.x=(cx-cy)*32;cam.y=(cx+cy)*16;for(let k=0;k<30;k++){re.render();await raf();}out['ponte'+seed]=dr.canvas.toDataURL('image/png');}
return out;},0,undefined,process.argv[2]||'');
