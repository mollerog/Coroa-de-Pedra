// Protótipo de desenho da Pirâmide (3 estágios). Não entra no jogo. Uso: node piramide.cjs <repo> <saida.png>
const R=require('path').resolve(process.argv[2])+'/';const OUT=process.argv[3];const {chromium}=require(R+'node_modules/@playwright/test');const fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const p=await b.newPage({viewport:{width:1400,height:900}});p.on('pageerror',e=>console.log('ERR',e.stack));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='jogo.local')return r.fulfill({status:200,body:''});const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);fs.existsSync(f)?r.fulfill({contentType:T[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
await p.addInitScript(()=>localStorage.setItem('cp_type','desert'));
await p.goto('http://jogo.local/');await p.waitForFunction(()=>window.game&&!document.getElementById('boot'));
const url=await p.evaluate(async()=>{
 const I=m=>import('/js/'+m);const [st,re,en,dr,cm,sp]=await Promise.all(['state.js','render/renderer.js','entities.js','render/draw.js','camera.js','render/sprites.js'].map(I));
 window.game.startGame('normal');const {cam,view,app}=st;app.running=false;app.paused=true;const G=st.G;G.spectate=true;if(G.fog)G.fog.on=false;for(const k of Object.keys(G)){if(/^(vis|seen|explored|visible)/i.test(k)&&G[k]?.fill)G[k].fill(1);}for(const k of ["villages","aldeias","animals","fauna","relics","chests"])if(Array.isArray(G[k]))G[k].length=0;
 const N=Math.round(Math.sqrt(G.tile.length)),C=N/2|0;
 G.units.length=0;G.buildings.length=0;G.resources.length=0;G.effects.length=0;G.objectAt.fill(null);G.tile.fill(2);
 if(G.lift)G.lift.fill(0);G.desertGround=new Set([...G.tile.keys()]);(await I('render/ground.js')).buildGround();
 const W=cm.worldToScreen,{poly}=dr;let HK=1;
 const P=(x,y,h)=>{const s=W(x,y);return[s[0],s[1]-h*cam.zoom*HK];};
 const line=(a,c,col,w)=>{const g=dr.ctx;g.strokeStyle=col;g.lineWidth=w*cam.zoom;g.beginPath();g.moveTo(...a);g.lineTo(...c);g.stroke();};
 const lerp=(a,c,t)=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t];
 // tronco de pirâmide: base s0 (lado) em h0, topo s1 em h1, centrado em (cx,cy)
 const frustum=(cx,cy,s0,s1,h0,h1,L,Rr,top,courses,joint)=>{const q=(s,h)=>({w:P(cx-s/2,cy+s/2,h),s:P(cx+s/2,cy+s/2,h),e:P(cx+s/2,cy-s/2,h),n:P(cx-s/2,cy-s/2,h)});
  const a=q(s0,h0),t=q(s1,h1);poly([a.w,a.s,t.s,t.w],L);poly([a.s,a.e,t.e,t.s],Rr);if(s1>0.01)poly([t.n,t.e,t.s,t.w],top);
  for(let i=1;i<courses;i++){const k=i/courses;const l=lerp(a.w,t.w,k),m=lerp(a.s,t.s,k),r=lerp(a.e,t.e,k);line(l,m,joint,.8);line(m,r,joint,.8);
   const n=Math.max(2,Math.round((s0+(s1-s0)*k)*2.4)),k2=(i-1)/courses;
   for(const [u,v] of [['w','s'],['s','e']])for(let j=1;j<n;j++){const f=(j+(i%2)*.5)/n;if(f>=1)continue;line(lerp(lerp(a[u],t[u],k2),lerp(a[v],t[v],k2),f),lerp(lerp(a[u],t[u],k),lerp(a[v],t[v],k),f),joint,.6);}}
  line(a.s,t.s,'#f3dfae',1.2);line(a.w,a.s,'rgba(60,40,15,.45)',1.5);line(a.s,a.e,'rgba(60,40,15,.45)',1.5);};
 const L='#dcbc7c',Rc='#b39156',TOP='#ecd59c',J='rgba(120,88,40,.38)';
 let S=5,K=1;
 const shadow=(cx,cy,h)=>{const d=h/90;poly([P(cx+S/2,cy-S/2,0),P(cx+S/2+d*1.6,cy-S/2+d*.5,0),P(cx+S/2+d*1.6,cy+S/2+d*.5,0),P(cx+S/2,cy+S/2,0)],'rgba(40,25,5,.24)');};
 const base=(cx,cy)=>{frustum(cx,cy,S+.5,S+.4,0,6,'#c7a768','#a1824b','#dcc287',1,J);};
 // porta na face esquerda (virada para o sul)
 const door=(cx,cy,sb,st_,h1,t)=>{const y=(h)=>cy+(sb+(st_-sb)*(h-6)/(h1-6))/2;const q=(dx,h)=>P(cx+dx,y(h),h);
  poly([q(-.62,6),q(.62,6),q(.5,40),q(-.5,40)],'#8d6c38');poly([q(-.42,6),q(.42,6),q(.34,34),q(-.34,34)],'#2a1a0a');
  poly([q(-.62,40),q(.62,40),q(.62,46),q(-.62,46)],'#e8cf92');poly([q(-.54,42),q(.54,42),q(.54,44.5),q(-.54,44.5)],'#2f6f8f');
  for(const sx of[-.95,.95]){const a=P(cx+sx,cy+sb/2+.35,0);dr.flag([a[0],a[1]],46*cam.zoom,st.TEAM_COLOR?.[0]||'#2f6fd6',t);}
 };
 const ramp=(cx,cy)=>{poly([P(cx-.5,cy+S/2+.25,6),P(cx+.5,cy+S/2+.25,6),P(cx+.5,cy+S/2+1.1,0),P(cx-.5,cy+S/2+1.1,0)],'#e6cd92');poly([P(cx+.5,cy+S/2+.25,6),P(cx+.5,cy+S/2+1.1,0),P(cx+.5,cy+S/2+.25,0)],'#a1824b');};
 const stage=[
  (cx,cy,t)=>{shadow(cx,cy,56);base(cx,cy);frustum(cx,cy,S,S-1.1,6,56,L,Rc,TOP,5,J);frustum(cx,cy,S-1.7,S-1.8,56,61,'#d3b272','#ab8a50','#e2c68a',1,J);ramp(cx,cy);door(cx,cy,S,S-1.1,56,t);},
  (cx,cy,t)=>{shadow(cx,cy,120);base(cx,cy);let s=S,h=6;const tiers=[[50,.55],[36,.45],[30,.4],[26,.35]];for(let i=0;i<4;i++){const [dh,dn]=tiers[i];frustum(cx,cy,s,s-dn*S/5,h,h+dh,L,Rc,TOP,Math.round(dh/10),J);if(i===0){ramp(cx,cy);door(cx,cy,s,s-dn*S/5,h+dh,t);}h+=dh;s=s-(dn+.65)*S/5;}},
  (cx,cy,t)=>{shadow(cx,cy,190);base(cx,cy);const H=190,hc=H*.84,sc=S*(1-(hc-6)/(H-6));
   frustum(cx,cy,S,sc,6,hc,'#efdcae','#c6a86d',TOP,17,'rgba(140,105,50,.22)');
   frustum(cx,cy,sc,0,hc,H,'#f6c945','#c2901f',TOP,1,J);line(P(cx,cy,H),P(cx+sc/2,cy+sc/2,hc),'#fff0a8',1.6);
   ramp(cx,cy);door(cx,cy,S,sc,hc,t);}
 ];
 const unit=(type,x,y,face=1)=>{const u=en.addUnit(type,x,y,0);Object.assign(u,{face,stance:'none'});return u;};
 const drawU=u=>sp.drawUnit(u);
 const scene=(i,z,w,h)=>{G.units.length=0;G.age=[4,4];const cx=C,cy=C;const us=[unit('villager',cx-1.4,cy+4.2),unit('soldier',cx+1.5,cy+3.9,-1),unit('archer',cx+4.1,cy+1.2,-1)];G.units.length=0;
   cam.zoom=z;cam.x=(cx-cy)*32;cam.y=(cx+cy)*16-55*(z>1?1:1);G.time=1.3;G.guards=[];G.fauna=[];G.villages=[];G.relics=null;re.render();stage[i](cx,cy,G.time);us.forEach(drawU);
   const d=dr.canvas.width/view.w;return{d,sx:(view.w/2-w/2)*d,sy:(view.h/2-h/2)*d,sw:w*d,sh:h*d};};
 const big=(x,y,t)=>{S=5;HK=1;stage[2](x,y,t);},small=(x,y,t)=>{S=3;HK=.6;stage[2](x,y,t);},smallStep=(x,y,t)=>{S=3;HK=.6;stage[1](x,y,t);};
 const comp=(z,items,w,h,ox,oy)=>{G.units.length=0;G.age=[4,4];const us=[unit('soldier',C-1.5,C+3.6,-1),unit('archer',C-.8,C+4.8,-1),unit('villager',C-3,C+3)];G.units.length=0;
   cam.zoom=z;cam.x=ox;cam.y=C*32+oy;G.time=1.3;G.guards=[];G.fauna=[];G.villages=[];G.relics=null;re.render();for(const [f,x,y] of items.slice().sort((p,q)=>p[1]+p[2]-q[1]-q[2]))f(C+x,C+y,G.time);HK=1;us.forEach(drawU);
   const d=dr.canvas.width/view.w;return[dr.canvas,(view.w/2-w/2)*d,(view.h/2-h/2)*d,w*d,h*d];};
 const c=document.createElement('canvas');c.width=1400;c.height=1180;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,c.width,c.height);
 const title=(t,x,y)=>{g.fillStyle='#fff';g.font='bold 24px sans-serif';g.fillText(t,x,y);};
 title('As duas lado a lado: 5x5 e 3x3',16,32);
 const A=[[big,-2,-1],[small,3.5,-1.5]];comp(1.2,A,1,1,0,-60);g.drawImage(...comp(1.2,A,1396,480,0,-60),2,48,1396,480);
 title('Composição: uma grande e três pequenas em fila (como em Gizé)',16,568);
 const B=[[big,-2,-3],[small,3.5,-3.5],[smallStep,3.5,.5],[small,3.5,4.5]];comp(1,B,1,1,0,-20);g.drawImage(...comp(1,B,1396,590,0,-20),2,584,1396,590);
 return c.toDataURL('image/png');});
fs.writeFileSync(OUT,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
