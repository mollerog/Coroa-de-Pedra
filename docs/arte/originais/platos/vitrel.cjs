require('./base.cjs')(async()=>{const I=m=>import('/js/'+m);const [st,re,dr]=await Promise.all(['state.js','render/renderer.js','render/draw.js'].map(I));const raf=()=>new Promise(r=>requestAnimationFrame(r)),out={};
window.game.startGame('showcase');document.querySelector('[data-era="4"]').click();document.querySelector('[data-sec="relevo"]').click();st.app.running=false;
for(let k=0;k<30;k++){re.render();await raf();}out.vitrel=dr.canvas.toDataURL('image/png');return out;},0,{width:1500,height:1000});
