// =====================================================================
// ESTADO COMPARTILHADO
// "G" guarda tudo da partida atual (unidades, construções, recursos...).
// Os outros arquivos importam G daqui. Como G é trocado a cada partida
// nova, usamos setGame() para substituí-lo.
// =====================================================================
import { MAP_SIZE } from './config.js';

export let G = null;
export function setGame(game) { G = game; }

// Câmera: posição (em coordenadas isométricas) do centro da tela e zoom
export const cam = { x: 0, y: 0, zoom: 1 };

// Tamanho da área de jogo na tela
export const view = { w: 0, h: 0, dpr: 1 };

// O jogo está rodando? (falso na tela inicial e na tela de fim)
export const app = { running: false };

// ---------- utilidades do grid ----------
export const tileIndex = (x, y) => y * MAP_SIZE + x;
export const inBounds = (x, y) => x >= 0 && y >= 0 && x < MAP_SIZE && y < MAP_SIZE;
export const isBlocked = (x, y) => !inBounds(x, y) || G.blocked[tileIndex(x, y)] === 1;

// Gerador de números aleatórios com "semente": a mesma semente gera o mesmo mapa
export function seededRandom(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- recursos ----------
// Time 0 = jogador (G.res), time 1 = inimigo (G.ai.res)
export const resourcesOf = team => team === 0 ? G.res : G.ai.res;
export const canAfford = (cost, team = 0) => Object.entries(cost).every(([k, v]) => resourcesOf(team)[k] >= v);
export function pay(cost, team = 0) { const r = resourcesOf(team); for (const [k, v] of Object.entries(cost)) r[k] -= v; }
