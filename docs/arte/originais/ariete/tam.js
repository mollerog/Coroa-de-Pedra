import { sheet, cam, G } from '/s/lib.js';
import { drawFigure } from '/js/render/units-art.js';
export default()=>{const f=(type,z,e,cx,cy)=>{cam.zoom=z;G.time=.3;drawFigure({type,id:0,face:1,state:'idle',cooldown:9,team:0},'#2f6fd6',e,cx,cy)};
const seis=(cx,cy)=>{for(let i=0;i<4;i++)f('swordsman',2.6,4,cx-70+(i%2)*62+(i>1?18:0)+40,cy-22+(i>1?22:0))};
return sheet('Aríete maior: tamanho no jogo, na mesma escala',[
 {h:290,base:80,cells:[{t:'Antes',draw:(x,y,c)=>{c.save();c.translate(x,y);c.scale(1.2/1.5,1.2/1.5);c.translate(-x,-y);f('ram',2.6,4,x,y);c.restore()}},{t:'Agora',s:'25% maior',draw:(x,y)=>f('ram',2.6,4,x-6,y)},{t:'4 Espadachins',draw:seis}]},
 {h:320,base:60,cells:[['catapult','Catapulta'],['bombard','Bombarda'],['warelephant','Elefante de guerra'],['oxcart','Carro de bois']].map(([t,s])=>({s,draw:(x,y)=>f(t,2.6,4,x,y)}))}],1300)}
