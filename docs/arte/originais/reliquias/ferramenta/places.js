import { sheet, lookAt, cam, G } from '/s/lib.js';
import { drawCampArt, drawDenArt } from '/js/render/relic-art.js';
import { drawChapelArt } from '/js/render/faith-art.js';
import { drawBandit } from '/js/render/bandits-art.js';
import { drawFigure } from '/js/render/units-art.js';
import { worldToScreen } from '/js/camera.js';
import { style } from '/js/render/draw.js';
const B=(size,o={})=>({x:20,y:20,size,id:3,team:0,type:'chapel',progress:1,...o});
const put=(b,z,dy,fn)=>(cx,cy)=>{style.seed=77;lookAt(b.x+b.size/2,b.y+b.size/2,cx,cy-dy,z);fn(b)};
export default(which)=>{G.time=1.3;
 if(which==='chest'){const z=5.5;return sheet('Baú: fechado e aberto',[
  {h:420,base:150,cells:[{t:'Baú comum fechado',s:'guardado por animais',draw:put(B(3),z,30,b=>drawDenArt(b))},{t:'Aberto',s:'só depois de vencer',draw:put(B(3),z,30,b=>drawDenArt(b,{open:true,relic:'chalice'}))}]}],1400)}
 if(which==='treasure'){const z=5,c=(t,s,f,o)=>({t,s,draw:put(B(f===drawCampArt?4:3),f===drawCampArt?3.4:z,20,b=>f(b,o))});return sheet('Baú sem relíquia: ouro ou comida',[{h:440,base:170,cells:[c('Baú comum com ouro','guardado por animais',drawDenArt,{open:true,relic:'gold'}),c('Baú comum com comida','guardado por animais',drawDenArt,{open:true,relic:'food'})]},{h:500,base:230,cells:[c('Baú raro com ouro','guardado por bandidos',drawCampArt,{open:true,relic:'gold'}),c('Baú raro com comida','guardado por bandidos',drawCampArt,{open:true,relic:'food'})]}],1400)}
 if(which==='models'){const c=(t,s,f,o,z)=>({t,s,draw:put(B(f===drawCampArt?4:3),z,20,b=>f(b,o))});return sheet('Dois modelos de cada local',[{h:560,base:180,cells:[c('Animais, modelo 1','toca entre pedras (já aprovada)',drawDenArt,{},4.6),c('Animais, modelo 2','baú entre as raízes da árvore oca',drawDenArt,{model:1},4.6),c('Modelo 2 aberto','',drawDenArt,{model:1,open:true,relic:'chalice'},4.6)]},{h:520,base:230,cells:[c('Bandidos, modelo 1','duas tendas (já aprovado)',drawCampArt,{},3.3),c('Bandidos, modelo 2','carroça roubada e toldo',drawCampArt,{model:1},3.3),c('Modelo 2 aberto','',drawCampArt,{model:1,open:true,relic:'crown'},3.3)]}],1950)}
 if(which==='camp'){const z=3.4,gang=(l)=>b=>{const [c,d]=[b.x+2,b.y+2];drawCampArt(b,l.o);for(const [t,x,y,f,s] of l.g){const [px,py]=worldToScreen(c+x,d+y);drawBandit({type:t,id:1,face:f,state:s||'idle',cooldown:9},px,py)}};
  return sheet('Acampamento dos bandidos',[{h:520,base:230,cells:[{t:'Acampamento com baú raro fechado',s:'dois tipos de bandido em cada lugar',draw:put(B(4),z,0,gang({o:{},g:[['brute',1.55,-.05,-1],['woodsman',-.75,1.0,1],['woodsman',1.6,1.0,-1]]}))},{t:'Baú raro aberto',s:'bandidos vencidos',draw:put(B(4),z,0,gang({o:{open:true,relic:'crown'},g:[]}))}]}],1500)}
 const z=4,era=['III','IV','V'];
 return sheet('Capela: o pedestal só aparece com a relíquia',[
  {h:560,base:170,cells:[3,4,5].map(e=>({t:`Era ${era[e-3]}, sem relíquia`,draw:put(B(2),z,10,b=>drawChapelArt(b,e))}))},
  {h:560,base:170,cells:[3,4,5].map((e,i)=>({t:`Era ${era[e-3]}, com 1 relíquia`,draw:put(B(2,{relics:[['axe'],['map'],['scales']][i]}),z,10,b=>drawChapelArt(b,e))}))},
  {h:560,base:170,cells:[3,4,5].map((e,i)=>({t:`Era ${era[e-3]}, com 2 relíquias`,draw:put(B(2,{relics:[['wheat','sword'],['chalice','crown'],['shield','banner']][i]}),z,10,b=>drawChapelArt(b,e))}))},
  {h:510,base:160,cells:[3,4,5].map((e,i)=>({t:`Era ${era[e-3]}, espelhada`,draw:put(B(2,{team:1,relics:['hammer','scales']}),z*.9,10,b=>{style.flip=true;drawChapelArt(b,e);style.flip=false})}))}],1500)};
