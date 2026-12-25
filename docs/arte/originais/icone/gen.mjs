import fs from 'fs';
const BG = `<defs>
<radialGradient id="bg" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#24452a"/><stop offset="1" stop-color="#0b150d"/></radialGradient>
<linearGradient id="st" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#c9c4b6"/><stop offset=".55" stop-color="#8f8a7e"/><stop offset="1" stop-color="#5b574f"/></linearGradient>
<linearGradient id="stD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a857a"/><stop offset="1" stop-color="#46433d"/></linearGradient>
<linearGradient id="au" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6cf55"/><stop offset="1" stop-color="#a8740f"/></linearGradient>
<radialGradient id="ball" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ddd8cb"/><stop offset="1" stop-color="#5f5b53"/></radialGradient>
<radialGradient id="gem" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ff8a6e"/><stop offset=".5" stop-color="#c8372d"/><stop offset="1" stop-color="#5e1210"/></radialGradient>
</defs>`;
const tile = (inner, k=1.12) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${BG}${'<rect width="512" height="512" rx="96" fill="url(#bg)"/><rect x="10" y="10" width="492" height="492" rx="88" fill="none" stroke="#e9b83a" stroke-opacity=".18" stroke-width="6"/>'}<g transform="translate(256 280) scale(${k}) translate(-256 -280)">${inner}</g></svg>`;
const shadow = `<ellipse cx="256" cy="420" rx="170" ry="20" fill="#000" opacity=".35"/>`;
const ink = 'stroke="#2a2723" stroke-width="10" stroke-linejoin="round"';
// A: coroa clássica esculpida em pedra bruta
const A = shadow + `
<path d="M112 404 L104 196 L178 276 L256 140 L334 276 L408 196 L400 404 Z" fill="url(#st)" ${ink}/>
<path d="M256 140 L334 276 L408 196 L400 404 L256 404 Z" fill="#000" opacity=".16"/>
<g stroke="#3d3a34" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8">
<path d="M150 250 L166 300"/><path d="M256 190 L250 232 L262 256"/><path d="M360 252 L350 290"/>
</g>
<path d="M98 322 H414 V408 Q256 428 98 408 Z" fill="url(#stD)" ${ink}/>
<g stroke="#2a2723" stroke-width="5" opacity=".7"><path d="M98 364 H414"/><path d="M170 322 V364 M256 322 V364 M342 322 V364 M210 364 V414 M300 364 V414"/></g>
<path d="M104 330 H408" stroke="#d8d2c2" stroke-width="5" opacity=".6"/>
${[[104,196],[256,140],[408,196]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="26" fill="url(#ball)" ${ink}/>`).join('')}`;
// B: coroa mural (ameias e torres)
const blocks = (x0,x1,y0,y1,h) => { let s=''; for(let y=y0+h, r=0; y<y1; y+=h, r++) s+=`<path d="M${x0} ${y} H${x1}"/>`; for(let y=y0, r=0; y<y1; y+=h, r++) for(let x=x0+(r%2?28:56); x<x1; x+=56) s+=`<path d="M${x} ${y} V${Math.min(y+h,y1)}"/>`; return s; };
const curve = x => 18*((x-256)/160)**2;
let mer=''; for (const x of [96,152,360,416-30]) { mer += `<rect x="${x}" y="${232+curve(x+15)}" width="30" height="40"/>`; }
const B = shadow + `
<path d="M96 ${270+curve(96)} Q256 ${270-18} 416 ${270+curve(416)} V408 Q256 432 96 408 Z" fill="url(#st)" ${ink}/>
<g fill="url(#st)" ${ink}>${mer}<path d="M206 272 V188 H222 V168 H244 V188 H268 V168 H290 V188 H306 V272 Z"/></g>
<path d="M96 ${270+curve(96)} Q256 ${270-18} 416 ${270+curve(416)}" fill="none" stroke="#2a2723" stroke-width="10"/>
<path d="M256 168 H290 V188 H306 V272 H256 Z M256 262 L416 280 V408 Q336 422 256 424 Z" fill="#000" opacity=".15"/>
<g stroke="#3d3a34" stroke-width="5" opacity=".55" clip-path="url(#cB)">${blocks(96,416,300,420,44)}</g>
<clipPath id="cB"><path d="M96 296 H416 V408 Q256 432 96 408 Z"/></clipPath>
<path d="M96 300 Q256 284 416 300" fill="none" stroke="#2a2723" stroke-width="8"/>
<path d="M248 206 h16 v34 h-16 Z" fill="#1c1a17"/>
<path d="M224 420 V356 a32 32 0 0 1 64 0 V420 Z" fill="#1c1a17" stroke="#2a2723" stroke-width="6"/>`;
// C: pedra com aro e gema de ouro (ponte com a coroa atual)
const C = shadow + `
<path d="M112 404 L104 196 L178 276 L256 140 L334 276 L408 196 L400 404 Z" fill="url(#st)" ${ink}/>
<path d="M256 140 L334 276 L408 196 L400 404 L256 404 Z" fill="#000" opacity=".16"/>
<g stroke="#3d3a34" stroke-width="5" opacity=".6"><path d="M108 250 L190 300 M330 280 L404 252"/></g>
<path d="M98 322 H414 V408 Q256 428 98 408 Z" fill="url(#stD)" ${ink}/>
<path d="M98 332 H414 M98 398 Q256 418 414 398" stroke="url(#au)" stroke-width="12" fill="none"/>
<path d="M256 330 l26 36 l-26 36 l-26 -36 Z" fill="url(#gem)" stroke="#6b4a0a" stroke-width="8" stroke-linejoin="round"/>
${[[104,196],[256,140],[408,196]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="24" fill="url(#au)" ${ink}/>`).join('')}`;
for (const [k,v] of Object.entries({A,B,C})) { fs.writeFileSync(k+'.svg', tile(v)); fs.writeFileSync(k+'-mask.svg', tile(v, .86)); }
