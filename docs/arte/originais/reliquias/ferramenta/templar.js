import { sheet, cam, G } from '/s/lib.js';
import { drawFigure } from '/js/render/units-art.js';
const C=['#2f6fd6','#c8372d'];
export default()=>{const d=(o,z,e=4)=>(cx,cy,x)=>{cam.zoom=z;G.time=o.walking?.15:.3;x.fillStyle='rgba(12,20,8,.28)';x.beginPath();x.ellipse(cx+2*z,cy,9*z,3*z,0,0,7);x.fill();drawFigure({type:'templar',id:0,face:1,state:'idle',cooldown:9,team:0,...o},C[o.team||0],e,cx,cy)};
const L=[{t:'Era III',draw:d({},7,3)},{t:'Era IV, andando',draw:d({walking:true},7,4)},{t:'Era V',draw:d({},7,5)},{t:'Golpe, time vermelho',draw:d({team:1,face:-1,state:'attack',cooldown:0,attackAnim:.27},7,4)},{t:'Escolta',s:'com o Monge',draw:(cx,cy,x)=>{d({type:'healer',relic:'crown'},4.2)(cx+20,cy-14,x);d({face:1},4.2)(cx-58,cy+8,x)}}];
const S=[['templar','Templário'],['swordsman','Espadachim'],['soldier','Lanceiro'],['champion','Campeão'],['healer','Monge']].map(([type,s])=>({s,draw:(cx,cy,x)=>{d({type},1.6)(cx-24,cy,x);d({type,team:1,face:-1},1.6)(cx+24,cy,x)}}));
return sheet('Templário: escolta do Monge, treinado na Capela',[{h:400,base:80,cells:L},{h:130,base:44,cells:S}],1500)}
