// =====================================================================
// SPRITES DE UNIDADES E RECURSOS
// Tudo é desenhado com formas simples, em "pixels locais": a origem
// (0, 0) é o pé da unidade e a escala do zoom já está aplicada.
// Para trocar por imagens no futuro, é aqui que se mexe.
// =====================================================================
import { TEAM_COLORS, TEAM_COLORS_DARK } from '../config.js';
import { G, cam } from '../state.js';
import { worldToScreen } from '../camera.js';
import { ctx, ellipse, poly, style } from './draw.js';
import { drawCached } from './cache.js';

const SKIN = '#e3b98f';
const CARRY_COLORS = { wood: '#8a5a2b', gold: '#f0c23a', food: '#cc3b35' };

function circle(x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}
function line(x0, y0, x1, y1, color, width) {
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
}

// ---------------------------------------------------------------------
// RECURSOS
// ---------------------------------------------------------------------
export function drawResource(r) {
  const [sx, sy] = worldToScreen(r.x + 0.5, r.y + 0.5);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(cam.zoom, cam.zoom);
  if (r.type === 'tree') drawTree(r);
  if (r.type === 'gold') drawGoldMine();
  if (r.type === 'berry') drawBerryBush(r);
  ctx.restore();
}

// Com cache: todas as árvores do mesmo tipo usam a mesma imagem guardada
export function drawResourceCached(r) {
  if (!style.cache) return drawResource(r);
  const v = r.type === 'tree' ? (r.id % 3 === 0 ? 'pine' : 'round') : r.type === 'berry' ? Math.ceil(r.amount / 25) : '';
  drawCached('res|' + r.type + v, 'r', worldToScreen(r.x + 0.5, r.y + 0.5), [22, 44, 22, 12], () => drawResource(r));
}

function drawTree(r) {
  ellipse(1, 1, 6, 2.6, 'rgba(0,0,0,.28)');   // contato; a sombra projetada vem do passe de sombras
  ctx.fillStyle = '#5a3b22'; ctx.fillRect(-2, -14, 4, 14);
  if (r.id % 3 === 0) {
    // pinheiro
    [['#1d4a26', -12, 13], ['#24592d', -21, 11], ['#2e6a35', -29, 8]].forEach(([c, y, w]) => {
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-w, y); ctx.lineTo(w, y); ctx.lineTo(0, y - 15); ctx.fill();
    });
  } else {
    // árvore redonda
    ellipse(0, -21, 11, 10, '#1f5a2a'); ellipse(-4, -26, 8, 7, '#2b6f35'); ellipse(3, -30, 6, 5, '#3a8742');
  }
}

function drawGoldMine() {
  // Rocha marrom-quente com veios e pepitas grandes e brilhantes
  // (antes era cinza com pontinhos e parecia pedra comum)
  ellipse(0, 2, 15, 6, 'rgba(0,0,0,.25)');
  poly([[-14, 0], [-10, -11], [-2, -15], [6, -9], [13, 0], [0, 4]], '#7d6a4c');
  poly([[-2, -15], [6, -9], [13, 0], [3, -4]], '#5f5038');
  poly([[-9, -8], [-3, -12], [2, -7], [-4, -4]], '#c99a22');            // veio de ouro
  [[-7, -6, 2.8], [-1, -10, 2.4], [4, -3, 3], [8, -6, 2.3], [-3, -1, 2.6]].forEach(([x, y, r]) => {
    circle(x, y, r, '#f5c623');
    circle(x - r * 0.35, y - r * 0.35, r * 0.4, '#fff3b0');              // brilho
  });
}

function drawBerryBush(r) {
  ellipse(0, 2, 11, 5, 'rgba(0,0,0,.22)');
  ellipse(0, -6, 10, 7, '#2f6b32'); ellipse(-3, -9, 6, 5, '#3d8340');
  const berries = Math.ceil(r.amount / 25);   // menos frutinhas conforme acaba
  for (let i = 0; i < berries; i++) circle(-6 + (i * 5) % 12, -10 + (i * 7) % 9, 1.7, '#d8323a');
}

// ---------------------------------------------------------------------
// UNIDADES
// ---------------------------------------------------------------------
export function drawUnit(u) {
  const [sx, sy] = worldToScreen(u.x, u.y);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(cam.zoom, cam.zoom);

  if (G.selection.includes(u)) {
    ctx.strokeStyle = u.team ? '#ff7a6a' : '#fff'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 5, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ellipse(0, 0, 7, 3.5, 'rgba(0,0,0,.3)');
  if (u.face < 0) ctx.scale(-1, 1);   // vira para a esquerda

  const color = u.hitFlash > 0 ? '#fff' : TEAM_COLORS[u.team];
  if (u.type === 'cavalry') { drawCavalry(u, color); ctx.restore(); return; }
  if (u.type === 'catapult' || u.type === 'bombard') { drawSiege(u, color); ctx.restore(); return; }
  const legSwing = u.walking ? Math.sin(G.time * 13 + u.id) * 2.6 : 0;
  ctx.strokeStyle = '#3b2c20'; ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-2, -8); ctx.lineTo(-2 + legSwing, 0);
  ctx.moveTo(2, -8); ctx.lineTo(2 - legSwing, 0);
  ctx.stroke();

  if (u.type === 'villager') drawVillager(u, color);
  else if (u.type === 'soldier') drawSoldier(u, color);
  else if (u.type === 'healer') drawHealer(u, color);
  else if (u.type === 'arquebus') drawArquebus(u, color);
  else drawArcher(u, color);
  // Encarregado de obras: martelinho em cima da cabeça
  if (u.builder && u.team === 0) {
    line(-3, -33, 3, -27, '#8a5a2b', 1.6);
    ctx.fillStyle = '#c9ced4'; ctx.save(); ctx.translate(-3, -33); ctx.rotate(Math.PI / 4); ctx.fillRect(-4, -2, 8, 4); ctx.restore();
  }
  ctx.restore();
}

function drawVillager(u, color) {
  if (u.carry) { ctx.fillStyle = CARRY_COLORS[u.carryType]; ctx.fillRect(-8, -17, 4, 7); }  // trouxa nas costas
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(-4.5, -17, 9, 10, 2); ctx.fill();
  ctx.fillStyle = '#5a3b22'; ctx.fillRect(-4.5, -10.5, 9, 1.6);
  circle(0, -20.5, 3.6, SKIN);
  ellipse(0, -23.3, 5.5, 1.7, '#c9a85a'); ellipse(0, -24.5, 3, 1.8, '#c9a85a');   // chapéu de palha
  if (u.working) {
    // ferramenta balançando
    ctx.save(); ctx.translate(3, -13); ctx.rotate(Math.sin(G.time * 11) * 0.9 - 0.3);
    line(0, 0, 7, -5, '#6b4a2b', 1.6);
    ctx.fillStyle = '#9aa0a6'; ctx.fillRect(5, -8, 3, 4);
    ctx.restore();
  }
}

// Máquinas de cerco: rodas, chassi de madeira, pano do time
function wheel(x, y, r) {
  circle(x, y, r, '#4a3320'); circle(x, y, r * 0.45, '#8a6a42');
  ctx.strokeStyle = '#2f2014'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
}
function drawSiege(u, color) {
  ctx.scale(1.3, 1.3);   // máquina é maior que um soldado
  ellipse(0, 0, 14, 4.5, 'rgba(0,0,0,.25)');
  const roll = u.walking ? Math.sin(G.time * 8 + u.id) * 0.4 : 0;
  if (u.type === 'catapult') {
    ctx.fillStyle = '#8a5f36'; ctx.fillRect(-12, -9, 24, 4);                      // chassi
    ctx.fillStyle = color; ctx.fillRect(-12, -7, 24, 1.6);
    poly([[-3, -9], [1, -22], [5, -9]], '#7a5530');                             // cavalete
    const lift = u.attackAnim > 0 ? -1.9 : u.cooldown > 1 ? -0.25 : -0.55;      // braço: solta e volta
    ctx.save(); ctx.translate(1, -18); ctx.rotate(lift);
    line(-13, 0, 6, 0, '#6b4a2b', 2.4);
    ellipse(-13, -1.5, 3.2, 2, '#5a3b22');                                     // concha
    if (u.attackAnim <= 0) circle(-13, -3, 2, '#8d857a');                      // pedra pronta
    ctx.restore();
    ctx.fillStyle = '#5b4030'; ctx.fillRect(4, -13, 5, 4);                       // contrapeso
    wheel(-8, -3, 4 + roll * 0); wheel(8, -3, 4);
  } else {
    ctx.fillStyle = '#7a5530'; ctx.beginPath(); ctx.roundRect(-11, -11, 18, 5, 1.5); ctx.fill();   // carreta
    ctx.fillStyle = color; ctx.fillRect(-11, -8, 18, 1.6);
    const recoil = u.attackAnim > 0 ? -3 : 0;
    ctx.save(); ctx.translate(recoil, 0); ctx.rotate(-0.12);
    ctx.fillStyle = '#3a3d42'; ctx.beginPath(); ctx.roundRect(-9, -18, 24, 7.5, 3); ctx.fill();   // cano de ferro
    ctx.fillStyle = '#5c6168'; [-4, 3, 10].forEach(x => ctx.fillRect(x, -18.5, 2, 8.5));        // aros
    circle(15, -14.2, 3, '#16181a');                                                            // boca
    if (u.attackAnim > 0.15) circle(19, -14.5, 4, '#ffb347');                                   // clarão
    ctx.restore();
    wheel(-7, -3, 4.5); wheel(4, -3, 4.5);
  }
}

// Arcabuzeiro: chapéu de aba (morrião), colete, arcabuz longo e fumaça ao atirar
function drawArquebus(u, color) {
  ctx.fillStyle = '#5b4a3a'; ctx.beginPath(); ctx.roundRect(-4.5, -18, 9, 11, 2); ctx.fill();  // gibão
  ctx.fillStyle = color; ctx.fillRect(-4.5, -18, 9, 4);                                       // ombros na cor do time
  ctx.fillStyle = '#3b2c20'; ctx.fillRect(-4.5, -10.5, 9, 1.6);
  circle(0, -21, 3.4, SKIN);
  ctx.fillStyle = '#b9bec4'; ctx.beginPath(); ctx.ellipse(0, -23.2, 6, 1.6, 0, 0, Math.PI * 2); ctx.fill();   // aba
  ctx.beginPath(); ctx.arc(0, -23.5, 3.4, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#d7dbe0'; ctx.fillRect(-0.6, -28.5, 1.2, 3);                               // crista
  const aim = u.attackAnim > 0 || u.state === 'attack';
  ctx.save(); ctx.translate(-2, -13); ctx.rotate(aim ? -0.08 : -0.9);
  line(0, 0, 18, 0, '#6b4a2b', 2.2);                                                          // coronha
  line(6, -0.6, 20, -0.6, '#4b4f55', 1.3);                                                    // cano
  if (u.attackAnim > 0.2) circle(21, -0.6, 2.4, '#ffcf6a');
  ctx.restore();
}

// Curandeiro: túnica clara com a cor do time, capuz, cajado com luz verde
function drawHealer(u, color) {
  ctx.fillStyle = '#ece6d6'; ctx.beginPath(); ctx.roundRect(-5, -18, 10, 13, 2.5); ctx.fill();   // túnica comprida
  ctx.fillStyle = color; ctx.fillRect(-1.2, -18, 2.4, 13);                                    // faixa do time
  ctx.fillStyle = '#c9a24a'; ctx.fillRect(-5, -11, 10, 1.4);                                   // cordão
  circle(0, -21, 3.4, SKIN);
  ctx.fillStyle = '#ece6d6';                                                                   // capuz
  ctx.beginPath(); ctx.arc(0, -21.5, 4.3, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(3.8, -18); ctx.lineTo(-3.8, -18); ctx.fill();
  line(6, -2, 6, -29, '#7a5530', 1.6);                                                         // cajado
  const glow = u.working ? 3.2 + Math.sin(G.time * 10) * 0.8 : 2;
  circle(6, -30, glow + 1.5, 'rgba(120,255,140,.35)');
  circle(6, -30, glow, '#8dffa0');
}

function drawSoldier(u, color) {
  const thrust = u.attackAnim > 0 ? 4 : 0;
  line(-4 + thrust, -4, -1 + thrust, -32, '#6b4a2b', 1.6);                               // lança
  poly([[-1 + thrust, -32], [-3 + thrust, -28], [1 + thrust, -28]], '#c6cbd0');
  ctx.fillStyle = '#8c9196'; ctx.beginPath(); ctx.roundRect(-5, -18, 10, 11, 2); ctx.fill(); // cota de malha
  ctx.fillStyle = color; ctx.fillRect(-2.5, -18, 5, 11);                                   // tabardo
  circle(0, -21, 3.6, SKIN);
  ctx.fillStyle = '#a7adb3'; ctx.beginPath(); ctx.arc(0, -22, 4, Math.PI, 0); ctx.fill();   // elmo
  ctx.fillRect(0.6, -22, 1.2, 4);
  ctx.fillStyle = color; ctx.strokeStyle = '#e9e2cf'; ctx.lineWidth = 1.2;                 // escudo
  ctx.beginPath(); ctx.ellipse(5.5, -12, 3.6, 5.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

function drawArcher(u, color) {
  ctx.fillStyle = '#6b4a2b'; ctx.fillRect(-7, -19, 3, 9);                                  // aljava
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(-4.5, -17, 9, 10, 2); ctx.fill();
  ctx.fillStyle = '#4b3a26'; ctx.fillRect(-4.5, -10.5, 9, 1.6);
  circle(0, -20.5, 3.4, SKIN);
  ctx.fillStyle = TEAM_COLORS_DARK[u.team];                                                // capuz
  ctx.beginPath(); ctx.moveTo(-4.5, -19); ctx.lineTo(0, -27); ctx.lineTo(3.5, -21); ctx.lineTo(-1, -18); ctx.fill();
  ctx.strokeStyle = '#7a5530'; ctx.lineWidth = 1.6;                                        // arco
  ctx.beginPath(); ctx.arc(4, -14, 7, -1.25, 1.25); ctx.stroke();
  const bx = 4 + 7 * Math.cos(1.25), by = 7 * Math.sin(1.25);                              // corda
  ctx.strokeStyle = '#ddd'; ctx.lineWidth = 0.7;
  ctx.beginPath(); ctx.moveTo(bx, -14 - by); ctx.lineTo(u.attackAnim > 0 ? bx : bx - 3, -14); ctx.lineTo(bx, -14 + by); ctx.stroke();
}

// Cavaleiro: cavalo marrom com manta na cor do time, cavaleiro de elmo e espada
function drawCavalry(u, color) {
  const gallop = u.walking ? Math.sin(G.time * 16 + u.id) * 3 : 0;
  ellipse(0, 0, 12, 4, 'rgba(0,0,0,.22)');
  // pernas (as de trás mais escuras)
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#4e3420';
  ctx.beginPath(); ctx.moveTo(-6, -9); ctx.lineTo(-7 - gallop, 0); ctx.moveTo(6, -9); ctx.lineTo(7 + gallop, 0); ctx.stroke();
  ctx.strokeStyle = '#6b4728';
  ctx.beginPath(); ctx.moveTo(-4, -9); ctx.lineTo(-3 + gallop, 0); ctx.moveTo(8, -9); ctx.lineTo(9 - gallop, 0); ctx.stroke();
  // rabo
  line(-11, -14, -14, -6, '#3b2716', 2.5);
  // corpo, pescoço e cabeça
  ellipse(0, -12, 11.5, 5.2, '#8a5a32');
  poly([[6, -15], [9, -24], [13, -24], [11, -12]], '#8a5a32');
  ellipse(13.5, -23, 4.6, 2.6, '#8a5a32');
  poly([[7, -16], [9, -25], [11, -25], [9, -15]], '#3b2716');            // crina
  circle(14.5, -24, 0.8, '#1a1a1a');                                    // olho
  // manta na cor do time
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(-5, -17, 10, 7, 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(-5, -11.5, 10, 1.2);
  // cavaleiro
  ctx.fillStyle = '#8c9196'; ctx.beginPath(); ctx.roundRect(-3.8, -27, 7.6, 10, 2); ctx.fill();
  ctx.fillStyle = color; ctx.fillRect(-2, -27, 4, 10);
  circle(0, -30, 3.3, SKIN);
  ctx.fillStyle = '#a7adb3'; ctx.beginPath(); ctx.arc(0, -31, 3.8, Math.PI, 0); ctx.fill();
  ctx.fillStyle = color; ctx.fillRect(-0.8, -36.5, 1.6, 3);               // pluma
  // espada (desce quando ataca)
  ctx.save(); ctx.translate(3, -24); ctx.rotate(u.attackAnim > 0 ? 0.9 : -0.5);
  line(0, 0, 0, -11, '#dfe3e8', 2); line(-2.5, 0, 2.5, 0, '#c9a24a', 1.6);
  ctx.restore();
}
