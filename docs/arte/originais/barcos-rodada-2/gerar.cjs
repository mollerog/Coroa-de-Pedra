const R='/home/user/coroa-de-pedra/';const {chromium}=require(R+'node_modules/@playwright/test');const fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'}).catch(()=>chromium.launch());
const p=await b.newPage({viewport:{width:1400,height:900}});p.on('pageerror',e=>console.log('ERR',e.stack));p.on('console',m=>(m.type()==='error')&&console.log('C',m.text()));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='jogo.local')return r.fulfill({status:200,body:''});const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);fs.existsSync(f)?r.fulfill({contentType:T[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
await p.goto('http://jogo.local/');await p.waitForFunction(()=>window.game&&!document.getElementById('boot'));
const out=await p.evaluate(async(which)=>{
 const I=m=>import('/js/'+m);const [sc,st,re,en,dr]=await Promise.all([I('showcase.js'),I('state.js'),I('render/renderer.js'),I('entities.js'),I('render/draw.js')]);
 window.game.startGame('showcase');const {cam,view,app}=st;const G=()=>st.G;const Z=3.2,CW=330,out={},C=96;
 sc.montarVitrine(5,false,'navios');app.running=false;app.paused=true;dr.style.cache=false;
 const clear=()=>{G().units.length=0;G().showcaseLabels=[];};
 const shot=o=>{clear();const era=o.era||4;G().age=[era,era];G().cityTech=[{...(o.tec||{})},{...(o.tec||{})}];const u=en.addUnit(o.tipo,C,C,o.team||0);Object.assign(u,{tier:o.tier,face:1,dir:o.dir??1,stance:'none',id:0},o.c||{});u.pose=o.pose??0.6;cam.zoom=Z;cam.x=0;cam.y=C*32-40;re.render();};
 const sheet=(tit,cols,rows,CH=300)=>{const L=190,H=84,c=document.createElement('canvas');c.width=L+cols.length*CW;c.height=H+rows.length*CH;const g=c.getContext('2d');g.fillStyle='#1c2430';g.fillRect(0,0,c.width,c.height);g.fillStyle='#fff';g.font='bold 26px sans-serif';g.fillText(tit,16,34);g.font='bold 18px sans-serif';g.textAlign='center';cols.forEach((t,i)=>g.fillText(t,L+(i+.5)*CW,70));g.textAlign='left';
  rows.forEach((r,j)=>{const y=H+j*CH;g.fillStyle='#fff';r.n.forEach((t,k)=>{g.font=(k?'':'bold ')+'17px sans-serif';g.fillText(t,14,y+CH/2-10+k*24)});r.s.forEach((o,i)=>{if(!o)return;shot(o);const d=dr.canvas.width/view.w,cx=view.w/2,cy=view.h/2+40*Z-(o.dy??75);g.drawImage(dr.canvas,(cx-CW/2)*d,(cy-CH/2)*d,CW*d,CH*d,L+i*CW+2,y+2,CW-4,CH-4);});});return c.toDataURL('image/png');};
 const w={walking:true},A={nets:1},B={nets:1,hull:1,sails:1},D={...B,trawl:1};
 const views=[1,3,4,15,13,12],vn=['Para cá, de lado','Descendo','De frente','Para lá, de lado','Subindo','De costas'];
 const fb=(n,era,tec,m)=>({n,s:views.map(dir=>({tipo:'fishboat',era,tec,dir,c:m,dy:40}))});
 const gl=(n,tier,m,pose)=>({n,s:views.map(dir=>({tipo:'galley',tier,dir,c:m,pose}))});
 const est=(n,era,tec)=>({n,s:[{},{walking:true},{carry:20,carryType:'food'},{bs:'fish',carry:8,carryType:'food'}].map((c,i)=>({tipo:'fishboat',era,tec,c,dir:i===1?0:1,dy:40})).concat({tipo:'fishboat',era,tec,dir:7,team:1,dy:40})});
 const E={pesca:()=>sheet('Barco de pesca novo: as direções',vn,[fb(['Era II'],2,{}),fb(['Era III e IV'],3,{}),fb(['Era V','todas as pesquisas'],5,D)],240),
 pesca2:()=>sheet('Barco de pesca novo: eras, pesquisas e estados',['Parado','Navegando','Com peixe','Pescando','Virado / Vermelho'],[est(['Era II','sem pesquisa'],2,{}),est(['Era II','com Redes'],2,A),est(['Era III e IV','sem pesquisa'],3,{}),est(['Era III e IV','com Redes, Casco','e Velas'],4,B),est(['Era V','sem pesquisa'],5,{}),est(['Era V','todas as pesquisas'],5,D)],240),
 gale:()=>sheet('Galé nova: as direções',vn,[gl(['Galé','nível 1'],0),gl(['Galé de guerra','nível 2'],1),gl(['Galeaça','nível 3'],2)]),
 gale2:()=>sheet('Galé nova: estados',['Parada','Navegando','Atirando','Virada / Vermelho'],[0,1,2].map(tier=>({n:[['Galé','Galé de guerra','Galeaça'][tier],'nível '+(tier+1)],s:[{},{walking:true},{attackAnim:.2,cooldown:1.8},{}].map((c,i)=>({tipo:'galley',tier,c,dir:i===3?7:i===1?0:1,team:+(i===3)}))})))};

 const gr=await I('render/ground.js'),nv=await I('navio.js');
 const DX=93,DY=97;
 const cena=(era,nome,lista,zoom=1.8)=>{clear();G().buildings.length=0;G().objectAt.fill(null);G().age=[era,era];G().cityTech=[{nets:1,hull:1,sails:era>3?1:0,trawl:era>4?1:0},{}];
  G().tile.fill(1);for(let y=70;y<130;y++)for(let x=70;x<130;x++)if(x-y<-3+Math.round(Math.sin((x+y)*.45)))G().tile[st.tileIndex(x,y)]=0;
  const d=en.addBuilding('dock',DX,DY,0,true);d.progress=1;d.era=era;
  lista.forEach(([tipo,tier,a,b,dir,c])=>{const u=en.addUnit(tipo,C+a+b,C-a+b,0);Object.assign(u,{tier,face:1,dir,stance:'none'},c||{});if(c&&c.n)u.cargo=Array.from({length:c.n},()=>({type:'soldier',hp:1,dead:true}));u.pose=12.3+a;});
  gr.buildGround();cam.zoom=zoom;cam.x=zoom<1?0:100;cam.y=C*32;for(let k=0;k<3;k++)re.render();
  const D=dr.canvas,c=document.createElement('canvas');c.width=D.width;c.height=D.height;const g=c.getContext('2d');g.drawImage(D,0,0);g.fillStyle='rgba(20,28,40,.8)';g.fillRect(0,0,c.width,40);g.fillStyle='#fff';g.font='bold 22px sans-serif';g.fillText(nome,14,28);return c.toDataURL('image/png');};
 const W={walking:true};
 E.j3=()=>cena(3,'Era III, no jogo, ao lado da Doca',[['fishboat',undefined,.6,3.4,13,W],['fishboat',undefined,2.2,-1,1,{bs:'fish',carry:12}],['fishboat',undefined,3.2,4,9,W],['galley',0,3.6,-3.6,3,W],['galley',0,5.2,-2.2,3,W],['galley',0,4.4,1.6,1]]);
 E.j5=()=>cena(5,'Era V, no jogo, ao lado da Doca',[['fishboat',undefined,.9,3.8,1,{bs:'fish',carry:12}],['fishboat',undefined,2.2,-2.8,7,W],['galley',2,4.6,-3.2,15,W],['galley',2,3.1,.6,4,W],['galley',1,5.6,.8,8,W],['galley',2,3.2,4.4,1],['galley',1,5.2,4.4,12,W]]);
 E.longe=()=>cena(5,'De longe',[['fishboat',undefined,.9,3.8,1],['galley',0,2,-5,3,W],['galley',2,4.6,-3.2,15,W],['galley',2,3.1,.6,4,W],['galley',1,5.6,.8,8,W],['galley',2,3.2,4.4,1],['galley',1,5.2,4.4,12,W]],.38);
 E.vit=()=>{sc.montarVitrine(5,false,'navios');for(let k=0;k<40;k++)re.render();return dr.canvas.toDataURL('image/png');};
 E.perf=async()=>{const sp=await I('render/sprites.js'),cs=await I('render/cache.js');sc.montarVitrine(5,false,'navios');const o=[];
  for(const [tipo,z] of [['galley',1],['galley',1.8],['fishboat',1],['siegeship',1]]){dr.style.cache=false;clear();const u=en.addUnit(tipo,C,C,0);u.tier=tipo==='galley'?2:0;cam.zoom=z;cam.x=0;cam.y=C*32;const g=dr.ctx;let t=performance.now();for(let i=0;i<200;i++){u.dir=i%16;sp.drawUnit(u);}g.getImageData(0,0,1,1);o.push(tipo+' z'+z+' direto '+((performance.now()-t)/200).toFixed(2));
   dr.style.cache=true;u.dir=1;u.pose=0;await new Promise(r=>setTimeout(r,250));cs.beginFrame();await new Promise(r=>setTimeout(r,250));cs.beginFrame();sp.drawUnit(u);t=performance.now();for(let i=0;i<2000;i++)sp.drawUnit(u);g.getImageData(0,0,1,1);o.push('cache '+((performance.now()-t)/2000).toFixed(3));}
  console.error(o.join(' | '));return 'data:,AA==';};
 E.pico=async()=>{sc.montarVitrine(5,false,'navios');dr.style.cache=true;clear();const us=[];for(let i=0;i<20;i++){const u=en.addUnit('galley',C-5+i%5*2,C-5+Math.floor(i/5)*2,0);Object.assign(u,{tier:2,dir:i%16,walking:true});us.push(u);}cam.zoom=1;cam.x=0;cam.y=C*32;await new Promise(r=>setTimeout(r,250));let mx=0,sum=0;const T=[],big=[];for(let k=0;k<240;k++){if(k%8===0)us.forEach(u=>u.dir=(u.dir+1)%16);G().time+=1/60;const t=performance.now();re.render();const q=performance.now()-t;T.push(q);if(q>16)big.push(k+':'+q.toFixed(0));await new Promise(requestAnimationFrame);}console.error('quadros >16ms',big.join(' '));T.sort((a,b)=>a-b);console.error('pico 20 galeacas virando: mediana',T[120].toFixed(1),'p95',T[228].toFixed(1),'max',T[239].toFixed(1));return 'data:,AA==';};
 const nv2=(tipo,n,tier,m)=>({n,s:views.map(dir=>({tipo,tier,dir,c:m,dy:85}))});
 const tropa=n=>({cargo:Array.from({length:n},()=>({type:'soldier',hp:1,dead:true}))});
 E.cerco=()=>sheet('Navio de cerco novo: as direções',vn,[nv2('siegeship',['Catapulta naval','nível 1'],0),nv2('siegeship',['Navio-canhão','nível 2'],1)],310);
 E.cerco2=()=>sheet('Navio de cerco novo: estados',['Parado','Navegando','Atirando','Recarregando','Virado / Vermelho'],[0,1].map(tier=>({n:[['Catapulta naval','Navio-canhão'][tier],'nível '+(tier+1)],s:[{},{walking:true},{attackAnim:.2,cooldown:4},{cooldown:3},{}].map((c,i)=>({tipo:'siegeship',tier,c,dir:i===4?7:i===1?0:1,team:+(i===4),dy:85}))})),310);
 const TN=['Transporte','Transporte grande','Nau de transporte'],CP=[10,20,30];
 E.transp=()=>sheet('Transporte novo: as direções, com tropa',vn,[0,1,2].map(t=>nv2('transport',[TN[t],'nível '+(t+1)],t,tropa(CP[t]))),330);
 E.transp2=()=>sheet('Transporte novo: estados',['Vazio','Meia carga','Cheio','Navegando','Virado / Vermelho'],[0,1,2].map(tier=>({n:[TN[tier],'nível '+(tier+1)],s:[{},tropa(CP[tier]/2),tropa(CP[tier]),{walking:true,...tropa(CP[tier])},tropa(CP[tier])].map((c,i)=>({tipo:'transport',tier,c,dir:i===4?7:i===3?0:1,team:+(i===4),dy:85}))})),330);
 E.frota=()=>{const r=cena(5,'Era V, no jogo: navios de cerco e Transportes',[['transport',0,2.4,-3.4,15,tropa(10)],['transport',1,3.9,-1.1,1,{...W,...tropa(20)}],['transport',2,1.9,2.6,3,{...W,...tropa(30)}],['siegeship',0,6.4,-3,5,{}],['siegeship',1,6.6,.6,1,{attackAnim:.2,cooldown:5}],['galley',1,4.9,2.9,14,W]],1.6);return r;};
 E.barra2=()=>cena(5,'barras',[0,1,2].flatMap((t,i)=>[1,4,12].map((dir,j)=>['transport',t,(j-1)*3+2,(i-1)*3.4,dir,{hp:40}])).concat([0,1].flatMap((t,i)=>[3,13].map((dir,j)=>['siegeship',t,j*2.6-5,(i-.5)*3.4,dir,{hp:40}]))),1.4);
 E.barra=()=>{const l=[];[[1,.0],[4,1.0],[12,2],[15,3]].forEach(([dir],i)=>{[0,1,2].forEach(t=>l.push(['galley',t,(i-1.5)*2.6,(t-1)*2.7,dir,{hp:40}]));});return cena(5,'barras',l.concat([['fishboat',undefined,-6,2,1,{hp:20}]]),1.6);};
 E.icones=async()=>{const ic=await I('render/icons.js');const c=document.createElement('canvas');c.width=760;c.height=140;const g=c.getContext('2d');g.fillStyle='#345';g.fillRect(0,0,760,140);let i=0;for(const k of ['fishboat','galley','wargalley','galleass','siegeship','transport','soldier']){const m=new Image();m.src=ic.ICONS[k];await m.decode();g.drawImage(m,10+i++*106,20,100,100);}return c.toDataURL('image/png');};
 E.gira=()=>{sc.montarVitrine(5,false,'navios');clear();G().spectate=true;const sh=[0,1,2].map(i=>{const u=en.addUnit('galley',C-4+i*1.6,C-2,0);u.tier=i;return u;}),out=[];
  const c=document.createElement('canvas');c.width=1400;c.height=1020;const g=c.getContext('2d');let n=0;
  nv.moveShips(sh,C+5,C-5);for(let k=0;k<600;k++){if(k===130)nv.moveShips(sh,C+3,C+5);if(k===300)nv.moveShips(sh,C-6,C+1);for(const u of sh){nv.updateShip(u,1/20);u.walking=!!(u.wpath&&u.wpath.length);}G().time+=1/20;cam.zoom=1.1;cam.x=0;cam.y=C*32;re.render();if(k%50===20&&n<9){g.drawImage(dr.canvas,300,80,800,580,(n%3)*467,Math.floor(n/3)*340,463,336);n++;}}return c.toDataURL('image/png');};
 for(const k of which)out[k]=await E[k]();return out;},process.argv.slice(2));
for(const k in out)fs.writeFileSync('/home/user/prev/n-'+k+'.png',Buffer.from(out[k].split(',')[1],'base64'));await b.close();})();
