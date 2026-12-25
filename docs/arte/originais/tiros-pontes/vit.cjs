require('./base.cjs')(async()=>{const I=m=>import('/js/'+m);const [st,re,dr]=await Promise.all(['state.js','render/renderer.js','render/draw.js'].map(I));const raf=()=>new Promise(r=>requestAnimationFrame(r)),out={};
window.game.startGame('showcase');document.querySelector('[data-era="4"]').click();document.querySelector('[data-sec="tiros"]').click();st.app.running=false;
for(let k=0;k<9;k++)window.game.updateGame(.02);for(let k=0;k<9;k++)window.game.updateGame(.05);for(let k=0;k<25;k++){re.render();await raf();}out.vit=dr.canvas.toDataURL('image/png');
st.cam.y=(96+23)*32;for(let k=0;k<25;k++){re.render();await raf();}out.vitp=dr.canvas.toDataURL('image/png');return out;},0,{width:1400,height:1300});
