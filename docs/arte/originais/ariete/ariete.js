import { sheet, cam, G } from '/s/lib.js';
import { drawFigure } from '/js/render/units-art.js';
const C=['#2f6fd6','#c8372d'];
export default()=>{const d=(o,z,e=4)=>(cx,cy)=>{cam.zoom=z;G.time=o.walking?.15:.3;drawFigure({type:'ram',id:0,face:1,state:'idle',cooldown:9,team:0,...o},C[o.team||0],e,cx,cy)};
return sheet('Aríete (Oficina de cerco)',[
 {h:330,base:80,cells:[['Era III','telhado de couro',3],['Era IV','tábuas e cintas de ferro',4],['Era V','chapas e cabeça de carneiro',5]].map(([t,s,e])=>({t,s,draw:d({},5.6,e)}))},
 {h:240,base:70,cells:[{t:'Andando',draw:d({walking:true},3.6)},{t:'Tomando impulso',draw:d({state:'attack',cooldown:0},3.6)},{t:'Batendo',draw:d({state:'attack',attackAnim:.17},3.6)},{t:'Time vermelho',draw:d({team:1,face:-1},3.6)}]},
 {h:150,base:46,cells:[['ram','Aríete'],['catapult','Catapulta'],['bombard','Bombarda'],['soldier','Lanceiro'],['cavalry','Cavaleiro']].map(([type,s])=>({s:s+' (tamanho no jogo)',draw:d({type},1.6,4)}))},
],1400)}
