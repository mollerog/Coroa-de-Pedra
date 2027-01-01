// Construções gregas aprovadas, ainda fora do jogo: só o Debug civilizações as usa (`b.greek`).
// Obra, dano e ruína na Casa, no Templo IV–V, no Estábulo e na Oficina de cerco. Templo antes da IV usa o desenho da III; Estábulo e Oficina começam na III; Fora casa, depósito, fazenda, base e templo, o desenho começa na II.
import { TEAM_COLORS, TEAM_COLORS_DARK } from '../config.js';
import { G, cam } from '../state.js';
import { worldToScreen } from '../camera.js';
import { damageLevel, flamesAt, smokeAt, mirrored } from './buildings.js';
import { temploEra } from './greece-temple-late.js';
import { obraCidade, danoCidade, ruinaCidade, telhadosDeposito, telhadosPritaneu } from './greece-city-site.js';
import { obraRoca, danoRoca, ruinaRoca, telhadosMoinho } from './greece-farm-site.js';
import { obraOficina, danoOficina, ruinaOficina, telhadosCarpintaria } from './greece-works-site.js';
import { obraPatio, danoPatio, ruinaPatio, telhadosPatio } from './greece-yard-site.js';
import { obraCasa, danoCasa, ruinaCasa } from './greece-house-site.js';
import { obraTemplo, danoTemplo, ruinaTemplo } from './greece-temple-site.js';
import { casa } from './greece-casa.js';
import { base3 } from './greece-base.js';
import { deposito } from './greece-store.js';
import { fazenda, moinho } from './greece-fields.js';
import { temple } from './greece-temple.js';
import { mina, serraria } from './greece-mining.js';
import { mercadoGrego, postoGrego } from './greece-market.js';
import { quartelGrego, campoGrego } from './greece-military.js';
import { estabuloGrego, oficinaGrega } from './greece-stables.js';
import { torreGrega, vigiaGrega } from './greece-towers.js';
import { obraTorre, danoTorre, ruinaTorre, altoTorre } from './greece-towers-site.js';
import { forjaGrega, santuarioGrego } from './greece-craft.js';
import { obraOficio, danoOficio, ruinaOficio, telhadosOficio } from './greece-craft-site.js';
import { obraGrega, danoGrego, ruinaGrega, telhados } from './greece-stables-site.js';
import { bibliotecaGrega, tavernaGrega } from './greece-library.js';
import { obraEstudo, danoEstudo, ruinaEstudo, telhadosEstudo } from './greece-library-site.js';
import { marmorariaGrega, portoGrego } from './greece-harbor.js';
import { obraPortuaria, danoPortuario, ruinaPortuaria, telhadosPortuarios } from './greece-harbor-site.js';

const eraDe = b => b.era || (G.age ? G.age[b.team] : 1);
// Casa, Templo IV–V, Estábulo, Oficina de cerco (III–V), Torres, Forja, Santuário, Biblioteca, Taverna, Marmoraria e Porto têm obra, dano e ruína desenhados
const OFICIO = { blacksmith: 2, chapel: 3 };   // primeira era com desenho
const ALA = { stable: 'est', siege: 'cer' };
const ESTUDO = { library: 3, tavern: 2 };   // primeira era com desenho
const CAIS = { masonry: 3, dock: 2 };
const TORRES = { tower: torreGrega, watch: vigiaGrega };
const CIDADE = { keep: telhadosPritaneu, store: telhadosDeposito };
const PATIO = { market: 1, outpost: 1, barracks: 1, archery: 1 };
export const temSitio = (type, era) => type === 'house' || !!CIDADE[type] || type === 'farm' || ((type === 'mill' || type === 'mine' || type === 'sawmill' || !!PATIO[type]) && era >= 2) || (!!TORRES[type] && era >= 2) || (type === 'temple' && era >= 4) || (!!ALA[type] && era >= 3) || (!!OFICIO[type] && era >= OFICIO[type]) || (!!ESTUDO[type] && era >= ESTUDO[type]) || (!!CAIS[type] && era >= CAIS[type]);
// telhados da Casa (x, y a partir do centro, altura) onde nasce o fogo/fumaça do dano grave
const ROOFS = { 1: [[-.3, -.29, 30]], 2: [[-.35, -.47, 31]], 3: [[-.4, -.63, 36], [-.62, .2, 24]], 4: [[.6, -.6, 62], [-.62, .2, 24]], 5: [[-.3, -.7, 64], [.6, -.7, 62]] };
function fogo(b, era) {
  const [px, py] = worldToScreen(b.x + b.size / 2, b.y + b.size / 2), z = cam.zoom, s = mirrored(b) ? -1 : 1;
  const no = ([x, y, h]) => [px + s * (x - y) * 32 * z, py + (x + y) * 16 * z - h * z];
  if (PATIO[b.type]) return (era >= 4 ? smokeAt : flamesAt)(telhadosPatio(b.type, era).map(no), 1.3);
  if (b.type === 'mine') return (era >= 4 ? smokeAt : flamesAt)([no([-.03, .18, 10])], 1);
  if (b.type === 'sawmill') return (era >= 4 ? smokeAt : flamesAt)(telhadosCarpintaria(era).map(no), 1.2);
  if (b.type === 'mill') return (era >= 4 ? smokeAt : flamesAt)(telhadosMoinho(era).map(no), 1.2);
  if (CIDADE[b.type]) return (era >= 4 ? smokeAt : flamesAt)(CIDADE[b.type](era).map(no), b.type === 'keep' ? 1.6 : 1.2);
  if (ALA[b.type]) return (era >= 4 ? smokeAt : flamesAt)(telhados(ALA[b.type], era).map(([x, y, h]) => [px + s * (x - y) * 32 * z, py + (x + y) * 16 * z - h * z]), 1.2);
  if (OFICIO[b.type]) return (era >= 4 ? smokeAt : flamesAt)(telhadosOficio(b.type, era).map(([x, y, h]) => [px + s * (x - y) * 32 * z, py + (x + y) * 16 * z - h * z]), 1.2);
  if (ESTUDO[b.type]) return (era >= 4 ? smokeAt : flamesAt)(telhadosEstudo(b.type, era).map(([x, y, h]) => [px + s * (x - y) * 32 * z, py + (x + y) * 16 * z - h * z]), 1.2);
  if (CAIS[b.type]) return (era >= 4 ? smokeAt : flamesAt)(telhadosPortuarios(b.type, era).map(([x, y, h]) => [px + s * (x - y) * 32 * z, py + (x + y) * 16 * z - h * z]), 1.2);
  if (TORRES[b.type]) return (era >= 4 ? smokeAt : flamesAt)([[px, py - altoTorre(b.type, era) * z]], 1.1);
  if (b.type === 'temple') return smokeAt([[px - s * 30 * z, py - (era === 4 ? 92 : 112) * z], [px + s * 26 * z, py - (era === 4 ? 82 : 102) * z]], 1.4);
  (era >= 4 ? smokeAt : flamesAt)(ROOFS[era].map(([x, y, h]) => [px + s * (x - y) * 32 * z, py + (x + y) * 16 * z - h * z]), 1.2);
}
export function drawGreek(b) {
  const era = eraDe(b);
  if (!temSitio(b.type, era)) return pronta(b, era);
  if (b.progress < 1) {   // 3 etapas: marcação, paredes e telhado
    const etapa = b.progress < .25 ? 0 : b.progress < .75 ? 1 : 2;
    if (PATIO[b.type]) return obraPatio(b, era, etapa);
    if (b.type === 'mine' || b.type === 'sawmill') return obraOficina(b, era, etapa);
    if (b.type === 'farm' || b.type === 'mill') return obraRoca(b, era, etapa);
    if (CIDADE[b.type]) return obraCidade(b, era, etapa);
    if (ALA[b.type]) return obraGrega(b, ALA[b.type], era, etapa);
    if (OFICIO[b.type]) return obraOficio(b, era, etapa);
    if (ESTUDO[b.type]) return obraEstudo(b, era, etapa);
    if (CAIS[b.type]) return obraPortuaria(b, era, etapa);
    if (TORRES[b.type]) return obraTorre(b, era, etapa);
    return b.type === 'house' ? obraCasa(b, era, etapa) : obraTemplo(b, era, etapa);
  }
  const lvl = damageLevel(b);
  if (!lvl) return pronta(b, era);
  if (PATIO[b.type]) { pronta(b, era); danoPatio(b, era, lvl); }
  else if (b.type === 'mine' || b.type === 'sawmill') { pronta(b, era); danoOficina(b, era, lvl); }
  else if (b.type === 'mill') { pronta(b, era); danoRoca(b, era, lvl); }
  else if (CIDADE[b.type]) { pronta(b, era); danoCidade(b, era, lvl); }
  else if (ALA[b.type]) { pronta(b, era); danoGrego(b, ALA[b.type], era, lvl); }
  else if (OFICIO[b.type]) { pronta(b, era); danoOficio(b, era, lvl); }
  else if (ESTUDO[b.type]) { pronta(b, era); danoEstudo(b, era, lvl); }
  else if (CAIS[b.type]) { pronta(b, era); danoPortuario(b, era, lvl); }
  else if (b.type === 'house') { pronta(b, era); danoCasa(b, era, lvl); }
  else if (TORRES[b.type]) { pronta(b, era); danoTorre(b, era, lvl); }
  else danoTemplo(b, era, lvl, TEAM_COLORS[b.team], TEAM_COLORS_DARK[b.team]);
  if (lvl === 2) fogo(b, era);
}
export function drawGreekRuin(f) {
  if (PATIO[f.type]) return ruinaPatio(f, f.era);
  if (f.type === 'mine' || f.type === 'sawmill') return ruinaOficina(f, f.era);
  if (f.type === 'mill') return ruinaRoca(f, f.era);
  if (CIDADE[f.type]) return ruinaCidade(f, f.era);
  if (ALA[f.type]) return ruinaGrega(f, ALA[f.type], f.era);
  if (OFICIO[f.type]) return ruinaOficio(f, f.era);
  if (ESTUDO[f.type]) return ruinaEstudo(f, f.era);
  if (CAIS[f.type]) return ruinaPortuaria(f, f.era);
  if (TORRES[f.type]) return ruinaTorre(f, f.era);
  return f.type === 'house' ? ruinaCasa(f, f.era) : ruinaTemplo(f, f.era);
}
function pronta(b, era) {
  const c = TEAM_COLORS[b.team], d = TEAM_COLORS_DARK[b.team];
  if (b.type === 'keep') return base3(b, era);
  if (b.type === 'house') return casa(b, era, c, d);
  if (b.type === 'store') return deposito(b, era);
  if (b.type === 'farm') return fazenda(b, era);
  if (b.type === 'mill') return moinho(b, Math.max(2, era));
  if (b.type === 'stable') return estabuloGrego(b, Math.max(3, era));
  if (b.type === 'siege') return oficinaGrega(b, Math.max(3, era));
  if (b.type === 'chapel') return santuarioGrego(b, Math.max(3, era));
  if (b.type === 'library') return bibliotecaGrega(b, Math.max(3, era));
  if (b.type === 'tavern') return tavernaGrega(b, Math.max(2, era));
  if (b.type === 'masonry') return marmorariaGrega(b, Math.max(3, era));
  if (b.type === 'dock') return portoGrego(b, Math.max(2, era));
  if (b.type === 'temple') return era >= 4 ? temploEra(b, era, c, d) : temple(b, c, d);
  // Mina, Serraria, Mercado, Posto, Quartel e Campo começam na Era II
  const e2 = Math.max(2, era);
  if (TORRES[b.type]) return TORRES[b.type](b, e2);
  if (b.type === 'blacksmith') return forjaGrega(b, e2);
  if (b.type === 'mine') return mina(b, e2);
  if (b.type === 'sawmill') return serraria(b, e2);
  if (b.type === 'market') return mercadoGrego(b, e2);
  if (b.type === 'outpost') return postoGrego(b, e2);
  if (b.type === 'barracks') return quartelGrego(b, e2);
  if (b.type === 'archery') return campoGrego(b, e2);
}
