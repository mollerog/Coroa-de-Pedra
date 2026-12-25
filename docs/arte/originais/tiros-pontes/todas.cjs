require('./base.cjs')(async()=>{const I=m=>import('/js/'+m);const [st,re,dr,mp,gr,cf,br,fog]=await Promise.all(['state.js','render/renderer.js','render/draw.js','map.js','render/ground.js','config.js','render/bridge-art.js','fog.js'].map(I));
const {app,cam}=st;const raf=()=>new Promise(r=>requestAnimationFrame(r)),out={};window.game.startGame('normal');app.running=false;app.paused=true;
const c=document.createElement('canvas');c.width=1600;c.height=1500;const g=c.getContext('2d');let q=0;const st_=[];
for(const [N,seeds,fair] of [[48,[2,3,5,6,8,11],true],[96,[1,2,3],true],[192,[1,2,3,4],false]])for(const seed of seeds){cf.setMapSize(N);const ok=mp.generateMap(seed,'normal',fair,'river');const G=st.G;G.showcase=true;G.spectate=true;G.showcaseLabels=[];G.units=[];fog.initFog(false);const t0=performance.now();gr.buildGround();
 const L=br.findBridges(G.tile,N);st_.push([N,seed,ok,Math.round(performance.now()-t0),L.map(b=>[b.cells,+(b.L*2).toFixed(1),+(b.B*2).toFixed(1),+(4*b.L*b.B/b.cells).toFixed(1)].join('/')).join(' ')]);
 for(const b of (N>100?L.slice(0,6):L.slice(0,2))){if(q>=20)break;cam.zoom=N>100?.8:1.1;cam.x=(b.x-b.y)*32;cam.y=(b.x+b.y)*16;for(let k=0;k<25;k++){re.render();await raf();}
 const d=dr.canvas.width/st.view.w;g.drawImage(dr.canvas,(st.view.w/2-200)*d,(st.view.h/2-150)*d,400*d,300*d,(q%4)*400,(q>>2)*300,398,298);g.fillStyle='#fff';g.font='16px sans-serif';g.fillText(N+' s'+seed,(q%4)*400+8,(q>>2)*300+20);q++;}}
out.todas=c.toDataURL('image/png');out.stats='\n'+st_.map(x=>x.join(' ')).join('\n');return out;},0);
