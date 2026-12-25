const R='/tmp/teste/jogo/';const {chromium}=require('/opt/node-tools/node_modules/playwright'.replace('/opt/node-tools',process.env.NT));const fs=require('fs'),path=require('path');
let s=fs.readFileSync('/home/user/mollerog/coroa-de-pedra/js/render/bandits-art.js','utf8');
const rep=(a,b,n=1)=>{const k=s.split(a).length-1;if(k!==n)throw Error(a+' x'+k);s=s.split(a).join(b);};
rep("const TAN =","let TC=null; export const setTC=c=>{TC=c;}; const T=(d,k=1)=>TC?tint(TC,k):d;\nconst TAN =");
// salteador: lenço
rep("-3.2-.2C-2.8-1.4-1.6-2.2 3.3-1.9Z', '#c9973c'","-3.2-.2C-2.8-1.4-1.6-2.2 3.3-1.9Z', T('#c9973c')");rep("0.9, '#e6bd66'","0.9, T('#e6bd66',1.3)");rep("-3-.2Z', '#c9973c'","-3-.2Z', T('#c9973c')");
rep("dot(x, y, 0.4, '#7c5418')","dot(x, y, 0.4, T('#7c5418',1.7))");
rep("-1.8 2.2-1.6.4Z', '#2f2a35'","-1.8 2.2-1.6.4Z', T('#2f2a35')");
rep("L-1.6-6L-3.2-4.6Z', CLOAK, () => { ellipse(-1.8, -9, 3, 1.3, CLOAK_HI); ellipse(5, -6.4, 1.4, 3, CLOAK_LO); }","L-1.6-6L-3.2-4.6Z', T(CLOAK), () => { ellipse(-1.8, -9, 3, 1.3, T(CLOAK_HI,1.28)); ellipse(5, -6.4, 1.4, 3, T(CLOAK_LO,.7)); }");
rep("line('M-4.2-8.8L5.6-2', OUT, 2.2); line('M-4.2-8.8L5.6-2', '#4d331f', 1.4)","line('M-4.2-8.8L5.6-2', OUT, TC?3.2:2.2); line('M-4.2-8.8L5.6-2', T('#4d331f'), TC?2.4:1.4)");
rep("L1.8-12.8L1-11.4Z', '#c9b48a'","L1.8-12.8L1-11.4Z', T('#c9b48a')");
rep("-2.4 2.6-2.4.1Z', '#d9c9a0', () => { ellipse(-1, 1, 1.4, 0.8, '#f2e7c8')","-2.4 2.6-2.4.1Z', T('#d9c9a0'), () => { ellipse(-1, 1, 1.4, 0.8, T('#f2e7c8',1.3))");rep("-2.2 1.4Z', '#d9c9a0'","-2.2 1.4Z', T('#d9c9a0')");

const BIG=(a,b)=>rep(a,b);
rep("C-.8-.4.4-2 3.3-2.4Z', coat, () => { ellipse(-1.2, -4.6, 3, 1.1, '#7b6f8a'); ellipse(-4, 2.4, 1.5, 3, '#3f3848'); }","C-.8-.4.4-2 3.3-2.4Z', T(coat), () => { ellipse(-1.2, -4.6, 3, 1.1, T('#7b6f8a',1.28)); ellipse(-4, 2.4, 1.5, 3, T('#3f3848',.7)); }");
rep("-5-1.4-4.2-.4Z', coat","-5-1.4-4.2-.4Z', T(coat)");
rep("C-.3-.3.5-2.1 3.2-2.5Z', CLOAK, () => { ellipse(-1.2, -4.6, 3, 1.1, CLOAK_HI); ellipse(-3.8, 2.6, 1.5, 3, CLOAK_LO); }","C-.3-.3.5-2.1 3.2-2.5Z', T(CLOAK), () => { ellipse(-1.2, -4.6, 3, 1.1, T(CLOAK_HI,1.28)); ellipse(-3.8, 2.6, 1.5, 3, T(CLOAK_LO,.7)); }");
rep("fill('M-4-5L-2-6L-2 7L-4.4 5Z', '#c0935f'); fill('M2-6L5-4L5 5L2 7Z', '#83592f');","if(TC)fill('M-6-7L6-7L6 8L-6 8Z',TC); fill('M-4-5L-2-6L-2 7L-4.4 5Z', T('#c0935f',1.25)); fill('M2-6L5-4L5 5L2 7Z', T('#83592f',.72));");
rep("-1.8 2.2-1.6.4Z', T('#2f2a35')","-1.8 2.2-1.6.4Z', '#2f2a35'");
fs.writeFileSync(R+'js/render/bandits-art.js',s);
const MT={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:1400,height:900}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='jogo.local')return r.fulfill({status:200,body:''});const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);fs.existsSync(f)?r.fulfill({contentType:MT[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
await p.goto('http://jogo.local/');await p.waitForFunction(()=>window.game&&!document.getElementById('boot'));
const url=await p.evaluate(async()=>{
 const I=m=>import('/js/'+m);const [st,dr,ba,cf,ua]=await Promise.all([I('state.js'),I('render/draw.js'),I('render/bandits-art.js'),I('config.js'),I('render/units-art.js')]);
 window.game.startGame('showcase');st.app.running=false;st.app.paused=true;dr.style.cache=false;st.G.age=[4,4];st.G.time=0.3;const {cam}=st,W=1500,H=1189,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');const old=dr.ctx;dr.setContext(g);
 const types=['raider','sneak','woodsman','brute','deserter','masked'],names=['Salteador','Gatuno','Mateiro','Brutamontes','Desertor','Mascarado'],TC=cf.TEAM_COLORS;
 const txt=(t,x,y,f='bold 20px sans-serif',al='center')=>{g.font=f;g.textAlign=al;g.lineWidth=4;g.strokeStyle='#1d2a16';g.lineJoin='round';g.strokeText(t,x,y);g.fillStyle='#fff';g.fillText(t,x,y);};
 const man=(t,x,y,z,team,mode,sel,o={})=>{cam.zoom=z;const k=t==='brute'?1.26:1;g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x,y,9*z*k,4*z*k,0,0,7);g.fill();
  if(mode==='anel'){for(const [w,col] of [[3,'rgba(20,14,8,.7)'],[1.8,TC[team]]]){g.strokeStyle=col;g.lineWidth=w*z;g.beginPath();g.ellipse(x,y,12*k*z,6*k*z,0,0,7);g.stroke();}}
  if(sel){g.strokeStyle='#fff';g.lineWidth=1.5*z;g.beginPath();g.ellipse(x,y,10*z,5*z,0,0,7);g.stroke();}
  ba.setTC(mode==='cor'?TC[team]:null);ba.drawBandit({type:t,id:1,face:1,walking:false,state:'idle',attackAnim:0,cooldown:9,...o},x,y);ba.setTC(null);};
 g.fillStyle='#202724';g.fillRect(0,0,W,H);
 const row=(y,h,i,title)=>{g.fillStyle=i%2?'#567f35':'#5f8c3a';g.fillRect(0,y,W,h);txt(title,16,y+28,'bold 21px sans-serif','left');};
 const X=i=>150+i*240;
 g.fillStyle='#fff';txt('Bandido recrutado: detalhe na cor do time (teste 2)',18,36,'bold 26px sans-serif','left');
 let y=54;
 row(y,265,0,'HOJE (guardião, sem dono)');types.forEach((t,i)=>{man(t,X(i),y+225,4.2,0,'');txt(names[i],X(i),y+256,'bold 18px sans-serif');});y+=265;
 row(y,265,1,'SEU (azul)');types.forEach((t,i)=>man(t,X(i),y+232,4.2,0,'cor'));y+=265;
 row(y,265,0,'DO INIMIGO (vermelho)');types.forEach((t,i)=>man(t,X(i),y+232,4.2,1,'cor'));y+=265;
 row(y,170,1,'Tamanho de jogo');types.forEach((t,k)=>{[['',-72],['cor',0],['cor',72]].forEach(([m,dx],q)=>man(t,X(k)+dx,y+130,1.5,q===2?1:0,m));});y+=170;
 row(y,170,0,'Andando e atacando');types.forEach((t,k)=>{man(t,X(k)-45,y+135,2,0,'cor',false,{walking:true});man(t,X(k)+45,y+135,2,1,'cor',false,{state:'attack',attackAnim:.15});});y+=170;
 dr.setContext(old);return c.toDataURL('image/png');});
fs.mkdirSync('/mnt/project-files/bandidos-recrutados/',{recursive:true});fs.writeFileSync('/mnt/project-files/bandidos-recrutados/2-detalhe-na-roupa.png',Buffer.from(url.split(',')[1],'base64'));await b.close();})();
