import { sheet } from '/s/lib.js';
import { ICONS } from '/js/render/icons.js';
export default async()=>{const L=[['relic','Coletar relíquia','novo, no Monge'],['escort','Função: Escolta','novo, no exército'],['attack','Atacar','já existe'],['hunter','Caçador','já existe']];
 const im=await Promise.all(L.map(async([n])=>{const i=new Image();i.src=ICONS[n];await i.decode();return i}));
 return sheet('Botões',[{h:250,base:60,cells:L.map(([n,t,s],k)=>({t,s,draw:(cx,cy,x)=>{x.imageSmoothingQuality='high';for(const [z,dx,dy] of [[140,-30,0],[44,76,0]]){x.fillStyle='#7b5232';x.strokeStyle='#2a1b13';x.lineWidth=4;x.beginPath();x.roundRect(cx+dx-z/2,cy-z-12,z,z,z*.12);x.fill();x.stroke();x.drawImage(im[k],cx+dx-z*.43,cy-z-12+z*.07,z*.86,z*.86)}}}))}],1200)};
