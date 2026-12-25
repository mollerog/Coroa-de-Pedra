import { sheet, cam, G } from '/s/lib.js';
import { drawBandit, BANDITS } from '/js/render/bandits-art.js';
import { drawFigure } from '/js/render/units-art.js';
const sub = { raider:'machado de duas mãos', sneak:'dois punhais', woodsman:'arco', brute:'clava, o mais forte', deserter:'lança e escudo', masked:'besta' };
const sh=(x,cx,cy,z)=>{x.fillStyle='rgba(12,20,8,.28)';x.beginPath();x.ellipse(cx+2*z,cy,8*z,3*z,0,0,7);x.fill()};
export default () => { const ids = Object.keys(BANDITS); G.time = 0.3;
 const d=(id,o,z)=>(cx,cy,x)=>{cam.zoom=z;sh(x,cx,cy,z*(BANDITS[id].big||1));drawBandit({type:id,id:0,face:1,state:'idle',...o},cx,cy)};
 return sheet('Bandidos: 6 versões', [
  {h:330,base:86,cells:ids.map((id,i)=>({t:`${i+1}. ${BANDITS[id].name}`,s:sub[id],draw:d(id,{},6)}))},
  {h:215,base:44,cells:ids.map(id=>({s:'andando',draw:(cx,cy,x)=>{G.time=0.15;d(id,{walking:true},3.6)(cx,cy,x);G.time=.3}}))},
  {h:215,base:44,cells:ids.map(id=>({s:'atacando',draw:d(id,BANDITS[id].rng?{state:'attack',cooldown:0.05}:{state:'attack',attackAnim:.28},3.6)}))},
  {h:150,base:50,cells:[...ids.map(id=>({s:'no jogo',draw:(cx,cy,x)=>{d(id,{},1.6)(cx-24,cy,x);d(id,{face:-1},1.6)(cx+24,cy,x)}})),{s:'suas tropas',draw:(cx,cy,x)=>{cam.zoom=1.6;['soldier','archer'].forEach((t,i)=>{sh(x,cx-24+48*i,cy,1.6);drawFigure({type:t,team:0,id:0,face:1,state:'idle',cooldown:9},'#2f6fd6',3,cx-24+48*i,cy)})}}]},
 ],1500); };
