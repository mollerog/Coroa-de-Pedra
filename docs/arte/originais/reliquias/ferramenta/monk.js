import { sheet, cam, G } from '/s/lib.js';
import { drawFigure } from '/js/render/units-art.js';
const C=['#2f6fd6','#c8372d'];
export default()=>{const d=(o,z)=>(cx,cy,x)=>{cam.zoom=z;G.time=o.walking?.15:.3;x.fillStyle='rgba(12,20,8,.28)';x.beginPath();x.ellipse(cx+2*z,cy,8*z,3*z,0,0,7);x.fill();drawFigure({type:'healer',id:0,face:1,state:'idle',cooldown:9,team:0,...o},C[o.team||0],4,cx,cy)};
 return sheet('Monge carregando a relíquia',[{h:360,base:80,cells:[{t:'Monge hoje',draw:d({},6)},{t:'Com relíquia rara',draw:d({relic:'crown'},6)},{t:'Andando',s:'relíquia comum',draw:d({relic:'chalice',walking:true},6)},{t:'Time vermelho',draw:d({relic:'sword',team:1,face:-1},6)}]},{h:120,base:44,cells:[{},{relic:'crown'},{relic:'chalice',walking:true},{relic:'sword',team:1,face:-1}].map(o=>({s:'no jogo',draw:d(o,1.6)}))}],1300)};
