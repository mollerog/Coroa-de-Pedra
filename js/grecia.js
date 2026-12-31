// =====================================================================
// DEBUG GRÉCIA: galeria dos desenhos gregos aprovados (31/12/2026), em
// cada era. Os desenhos ainda não entram na partida; aqui é só para olhar.
// =====================================================================
import { G, cam } from './state.js';
import { TEAM_COLORS, TEAM_COLORS_DARK } from './config.js';
import { ctx, setContext, style } from './render/draw.js';
import { worldToScreen } from './camera.js';
import { drawUnit } from './render/sprites.js';
import { addUnit } from './entities.js';
import { casa } from './render/greece-casa.js';
import { base3 } from './render/greece-base.js';
import { deposito } from './render/greece-store.js';
import { fazenda, moinho } from './render/greece-fields.js';
import { temple, hoplite } from './render/greece-temple.js';

const ROM = ['I', 'II', 'III', 'IV', 'V'], X = 40, Y = 40;
const lote = (size, desenha) => (era) => { const p = worldToScreen(X + size / 2, Y + size / 2); ctx.translate(-p[0], -p[1]); desenha({ x: X, y: Y, size }, era); };
function cidadao(fem) {
  return era => {
    const n = G.units.length, t = G.time, u = addUnit('villager', X + .5, Y + .5, 0);
    Object.assign(u, { id: 1, face: 1, stance: 'none', era, fem, civ: 'greek' }); G.time = .12;
    const p = worldToScreen(u.x, u.y); ctx.translate(-p[0], -p[1]); drawUnit(u); G.units.length = n; G.time = t;
  };
}
// w, h = área do desenho em pixels do mundo; chao = onde fica o centro do lote, a partir do topo
const ABAS = [
  { nome: 'Base', eras: [1, 2, 3, 4, 5], w: 270, h: 288, chao: 190, fn: lote(4, base3) },
  { nome: 'Casa', eras: [1, 2, 3, 4, 5], w: 140, h: 130, chao: 85, fn: lote(2, (b, e) => casa(b, e, TEAM_COLORS[0], TEAM_COLORS_DARK[0])) },
  { nome: 'Depósito', eras: [1, 2, 3, 4, 5], w: 150, h: 140, chao: 92, fn: lote(2, deposito) },
  { nome: 'Fazenda', eras: [1, 2, 3, 4, 5], w: 150, h: 130, chao: 82, fn: lote(2, fazenda) },
  { nome: 'Moinho', eras: [2, 3, 4, 5], w: 150, h: 196, chao: 146, fn: lote(2, moinho) },
  { nome: 'Templo', eras: [3], w: 210, h: 195, chao: 125, fn: lote(3, b => temple(b, TEAM_COLORS[0], TEAM_COLORS_DARK[0])) },
  { nome: 'Cidadãos', eras: [1, 2, 3, 4, 5], w: 44, h: 46, chao: 36, fn: null },
  { nome: 'Hoplita', eras: [3], w: 56, h: 64, chao: 54, fn: () => hoplite(TEAM_COLORS[0]) },
];

function quadro(aba, fn, era, largura) {
  const esc = largura / aba.w, dpr = Math.min(2, window.devicePixelRatio || 1);
  const cv = document.createElement('canvas');
  cv.width = Math.round(largura * dpr); cv.height = Math.round(aba.h * esc * dpr); cv.style.width = largura + 'px';
  const antes = { ctx, zoom: cam.zoom, age: G.age, cache: style.cache, seed: style.seed, time: G.time };
  const c = cv.getContext('2d');
  try {
    setContext(c); cam.zoom = esc; G.age = [era, era, era]; style.cache = false; style.seed = 11 + era;
    c.fillStyle = '#6f9444'; c.fillRect(0, 0, cv.width, cv.height);
    c.scale(dpr, dpr); c.translate(largura / 2, aba.chao * esc);
    // construções aplicam o zoom pelo próprio desenho; o hoplita é desenhado sem zoom
    if (aba.nome === 'Hoplita') c.scale(esc, esc);
    fn(era);
  } finally {
    setContext(antes.ctx); cam.zoom = antes.zoom; G.age = antes.age; style.cache = antes.cache; style.seed = antes.seed; G.time = antes.time;
  }
  return cv;
}

export function abrirGrecia() {
  document.getElementById('grecia')?.remove();
  const tela = document.createElement('div');
  tela.id = 'grecia';
  tela.style.cssText = 'position:fixed;inset:0;z-index:1000;overflow:auto;background:#2b2115;color:#f3e6c4;padding:10px;text-align:center';
  const barra = document.createElement('div'), grade = document.createElement('div');
  barra.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:10px';
  grade.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center';
  const botao = (texto, ao) => { const b = document.createElement('button'); b.textContent = texto; b.onclick = ao; barra.append(b); return b; };
  const mostrar = (aba, bt) => {
    for (const b of barra.children) b.classList.toggle('main', b === bt);
    grade.textContent = '';
    const unidade = aba.nome === 'Cidadãos' || aba.nome === 'Hoplita';
    const largura = Math.min(tela.clientWidth - 20, unidade ? 200 : aba.w > 200 ? 480 : 380);
    for (const era of aba.eras) for (const [rotulo, fn] of aba.fn ? [['', aba.fn]] : [['Cidadão, ', cidadao(false)], ['Cidadã, ', cidadao(true)]]) {
      const f = document.createElement('figure'), leg = document.createElement('figcaption');
      f.style.margin = '0'; leg.textContent = `${rotulo}Era ${ROM[era - 1]}`;
      f.append(quadro(aba, fn, era, largura), leg); grade.append(f);
    }
    tela.scrollTop = 0;
  };
  botao('Voltar', () => tela.remove());
  const abas = ABAS.map(a => { const bt = botao(a.nome, () => mostrar(a, bt)); return [a, bt]; });
  tela.append(barra, grade); document.body.append(tela);
  mostrar(...abas[0]);
}
