// Gera os ícones do jogo (coroa de pedra) a partir de um único desenho em SVG.
// Uso: node tools/icones/gerar.cjs   (precisa do Playwright, como tools/arte)
// Saída em icons/: coroa.svg (só a coroa, para o logo e a tela de carregamento),
// favicon.svg, favicon-32.png, icon-192.png, icon-512.png, icon-maskable-512.png e apple-touch-icon.png.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const OUT = path.join(__dirname, '..', '..', 'icons');

const DEFS = `<defs>
<radialGradient id="bg" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#24452a"/><stop offset="1" stop-color="#0b150d"/></radialGradient>
<linearGradient id="st" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#c9c4b6"/><stop offset=".55" stop-color="#8f8a7e"/><stop offset="1" stop-color="#5b574f"/></linearGradient>
<linearGradient id="stD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a857a"/><stop offset="1" stop-color="#46433d"/></linearGradient>
<radialGradient id="ball" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ddd8cb"/><stop offset="1" stop-color="#5f5b53"/></radialGradient>
</defs>`;
const ink = 'stroke="#2a2723" stroke-width="10" stroke-linejoin="round"';
// Coroa clássica esculpida em pedra: pontas com rachaduras, aro de blocos, esferas de pedra
const CROWN = `
<path d="M112 404 L104 196 L178 276 L256 140 L334 276 L408 196 L400 404 Z" fill="url(#st)" ${ink}/>
<path d="M256 140 L334 276 L408 196 L400 404 L256 404 Z" fill="#000" opacity=".16"/>
<g stroke="#3d3a34" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"><path d="M150 250 L166 300"/><path d="M256 190 L250 232 L262 256"/><path d="M360 252 L350 290"/></g>
<path d="M98 322 H414 V408 Q256 428 98 408 Z" fill="url(#stD)" ${ink}/>
<g stroke="#2a2723" stroke-width="5" opacity=".7"><path d="M98 364 H414"/><path d="M170 322 V364 M256 322 V364 M342 322 V364 M210 364 V414 M300 364 V414"/></g>
<path d="M104 330 H408" stroke="#d8d2c2" stroke-width="5" opacity=".6"/>
${[[104, 196], [256, 140], [408, 196]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="url(#ball)" ${ink}/>`).join('')}`;
const SHADOW = '<ellipse cx="256" cy="420" rx="170" ry="20" fill="#000" opacity=".35"/>';
const svg = (box, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${DEFS}${body}</svg>\n`;
const scaled = (k, body) => `<g transform="translate(256 280) scale(${k}) translate(-256 -280)">${body}</g>`;
// Ícone comum: placa arredondada (fundo transparente nos cantos)
const tile = svg('0 0 512 512', '<rect width="512" height="512" rx="96" fill="url(#bg)"/><rect x="10" y="10" width="492" height="492" rx="88" fill="none" stroke="#e9b83a" stroke-opacity=".18" stroke-width="6"/>' + scaled(1.12, SHADOW + CROWN));
// Maskable e Apple: fundo até a borda (o sistema recorta); a coroa cabe no círculo seguro de 80%
const full = k => svg('0 0 512 512', '<rect width="512" height="512" fill="url(#bg)"/>' + scaled(k, SHADOW + CROWN));
const crown = svg('84 116 344 316', CROWN);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'coroa.svg'), crown);
  fs.writeFileSync(path.join(OUT, 'favicon.svg'), tile);
  const pngs = [['favicon-32.png', tile, 32], ['icon-192.png', tile, 192], ['icon-512.png', tile, 512],
    ['icon-maskable-512.png', full(0.86), 512], ['apple-touch-icon.png', full(1.0), 180]];
  const browser = await chromium.launch();
  for (const [name, src, size] of pngs) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<body style="margin:0;background:transparent"><img style="display:block" width="${size}" height="${size}" src="data:image/svg+xml;base64,${Buffer.from(src).toString('base64')}">`);
    await page.screenshot({ path: path.join(OUT, name), omitBackground: true });
    await page.close();
    // Reduz para 256 cores (512 px cai de ~250 KB para ~30 KB). Sem ImageMagick, fica o PNG cheio.
    try { const f = path.join(OUT, name); execFileSync('convert', [f, '-strip', '-colors', '256', '-define', 'png:compression-level=9', 'PNG8:' + f]); } catch { }
  }
  await browser.close();
  console.log('ícones gerados em', OUT);
})();
