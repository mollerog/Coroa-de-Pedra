// Medidas da cobertura em pilares encostada numa parede (só conta, sem desenho: dá para testar no Node).
// Regra do Gabriel (egito-vistoria, item 14): a cobertura tem a LARGURA DA PAREDE de trás e um pilar em cada
// ponta, inteiro debaixo dela. A largura não é parâmetro: sai da parede.
export const RAIO_CAPITEL = 1.42;   // o alto da coluna (column, egypt-homes.js) é 1,42 × o raio do fuste

// parede = [x0, x1] · fundo = y da face da parede · saida = quanto a cobertura avança · yPilar = y dos pilares
// folga = distância na TELA (em casas) entre o pilar e a ponta da cobertura; um número (espelhados) ou [esq, dir]
export function medidasCoberta([x0, x1], fundo, saida, yPilar, r, folga = 0.2) {
  const beira = fundo + saida, [fe, fd] = Array.isArray(folga) ? folga : [folga, folga];
  if (!(x1 > x0)) throw new Error('coberta: parede sem largura');
  if (!(yPilar > fundo && yPilar < beira)) throw new Error('coberta: o pilar tem de ficar entre a parede e a beira');
  if (Math.min(fe, fd) < r * RAIO_CAPITEL) throw new Error('coberta: o capitel sobraria para fora da cobertura');
  // na vista isométrica, um pilar atrás da beira aparece deslocado: a conta compensa (mesma do portico)
  const pilares = [x0 - (beira - yPilar) + fe, x1 - (beira - yPilar) - fd];
  if (!(pilares[1] > pilares[0])) throw new Error('coberta: parede estreita demais para dois pilares');
  return { x0, x1, y0: fundo, y1: beira, pilares };
}
