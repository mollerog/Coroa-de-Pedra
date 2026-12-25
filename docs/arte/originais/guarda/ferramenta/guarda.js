import { sheet, cam, G } from '/s/lib.js';
import { drawFigure } from '/js/render/units-art.js';
const C=['#2f6fd6','#c8372d'];
export default()=>{const d=(o,z,e=4)=>(cx,cy,x)=>{cam.zoom=z;G.time=o.walking?.15:.3;x.fillStyle='rgba(12,20,8,.28)';x.beginPath();x.ellipse(cx+2*z,cy,9*z,3*z,0,0,7);x.fill();drawFigure({type:'warden',id:0,face:1,state:'idle',cooldown:9,team:0,...o},C[o.team||0],e,cx,cy)};
const N=['II','III','IV','V'];
const vil=(o,e,z)=>d({type:'villager',...o},z,e);
return sheet('Guarda: escolta dos aldeões, treinado na Base',[
 {h:360,base:80,cells:[2,3,4,5].map((e,i)=>({t:'Era '+N[i],draw:d({},7,e)}))},
 {h:330,base:70,cells:[{t:'Andando',draw:d({walking:true},5.4,3)},{t:'Golpe',draw:d({state:'attack',cooldown:0,attackAnim:.27},5.4,3)},{t:'Time vermelho',draw:d({team:1,face:-1},5.4,3)},{t:'Escoltando',s:'',draw:(cx,cy,x)=>{vil({gatherType:'wood',working:true,state:'gather',phase:'work'},3,3.6)(cx,cy-26,x);d({face:-1},3.6,3)(cx-74,cy-4,x);d({face:1},3.6,3)(cx+70,cy-4,x)}}]},
 {h:140,base:46,cells:[['warden','Guarda'],['villager','Aldeão'],['soldier','Lanceiro'],['swordsman','Espadachim'],['templar','Templário'],['archer','Arqueiro']].map(([type,s])=>({s:s,draw:(cx,cy,x)=>{d({type},1.6,3)(cx-24,cy,x);d({type,team:1,face:-1},1.6,3)(cx+24,cy,x)}}))},
],1400)}
