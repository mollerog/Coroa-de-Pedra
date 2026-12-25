import { sheet } from '/s/lib.js';
import { drawRelic, RELIC_ART } from '/js/render/relic-art.js';
import { setNear } from '/js/render/units-art.js';
const N={wheat:['Espiga dourada','comida'],axe:['Machado antigo','madeira'],chalice:['Cálice','cura'],map:['Mapa antigo','visão'],hammer:['Martelo do mestre','obra e conserto'],sword:['Espada','dano das tropas'],shield:['Escudo','defesa dos prédios'],crown:['Coroa','pesquisas'],banner:['Estandarte','treino das tropas'],scales:['Balança','ouro e pedra']};
export default()=>{setNear(true);const cell=(id,i)=>({t:`${i+1}. ${N[id][0]}`,s:N[id][1],draw:(cx,cy,x)=>{x.translate(cx,cy);x.scale(9,9);drawRelic(id)}});
 const sm=ids=>ids.map(id=>({s:'no jogo',draw:(cx,cy,x)=>{x.translate(cx,cy);x.scale(1.6,1.6);drawRelic(id)}}));
 const a=RELIC_ART.slice(0,5),b=RELIC_ART.slice(5);
 return sheet('Relíquias: 5 comuns (em cima) e 5 raras (embaixo)',[{h:310,base:84,cells:a.map(cell)},{h:90,base:38,cells:sm(a)},{h:310,base:84,cells:b.map((id,i)=>cell(id,i+5))},{h:90,base:38,cells:sm(b)}],1400)};
