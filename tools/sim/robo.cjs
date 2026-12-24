// Robô-jogador contra a IA, sem tela (antes: ia-exploradores/sim.cjs nos arquivos do projeto).
// O robô (fraco/medio/bom) é o mesmo de antes; a diferença é que cada partida
// tem semente fixa (mapa e Math.random), então o resultado se repete.
// Uso: npm run sim:robo -- --nivel hard --robo bom --partidas 12 --min 35 --mapa 48
//      [--semente 1] [--paralelo 3] [--ovr '{"gatherBonus":1.1}']  (ovr sobrescreve DIFFICULTY do nível)
//      [--guardas 4]  (v0.120+: o robô mantém até N Guardas escoltando os aldeões)
//      [--revolucao 1|2]  (o robô pesquisa a Revolução; 1 = também usa o Defender contra até 3 inimigos; 2 = só pesquisa)
const { args, rodar, tabela, versao } = require('./comum.cjs');

const BOTS = {
  // fraco: aldeões devagar, poucos soldados, nunca contra-ataca
  fraco: { vill: 12, barracksAt: 330, army: 6, ageAt: 240, age3: false, attackAt: 99, towers: 0, react: 0.5 },
  medio: { vill: 18, barracksAt: 220, army: 14, ageAt: 170, age3: true, attackAt: 12, towers: 1, react: 1 },
  bom:   { vill: 24, barracksAt: 160, army: 26, ageAt: 140, age3: true, attackAt: 20, towers: 2, react: 1, barracks2: true },
  // elite (v0.70.0): como o bom, mas segue até a Era IV, constrói a Cidadela e treina Campeão (Era V: Cavaleiro real). Mede o balanço das elites.
  elite: { vill: 24, barracksAt: 160, army: 26, ageAt: 140, age3: true, attackAt: 20, towers: 2, react: 1, barracks2: true, elite: true, goldShare: 0.3 },
};

const botCode = `(async (P, LEVEL, MINUTES, process_debug, OVR) => {
  const B = await import('/js/buildings.js'), U = await import('/js/units.js'), S = await import('/js/state.js'),
        C = await import('/js/config.js'), M = await import('/js/movement.js'), W = await import('/js/guarda.js'), F = await import('/js/fuga.js');
  Object.assign(C.DIFFICULTY[LEVEL], OVR); const g = window.game; g.startGame(LEVEL); g.app.running = false;
  const G = () => S.G;
  const log = { attacks: [], firstContact: null, scoutFoundAt: null, result: 'empate', minArmyAtHit: null };
  let lastAiRaiders = 0, t = 0;
  const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function nearestRes(type, from) { let best = null, bd = 1e9; for (const r of G().resources) { if (r.type !== type) continue; const d = Math.hypot(r.x - from.x, r.y - from.y); if (d < bd) { bd = d; best = r; } } return best; }
  function spot(type, keep) {
    const s = C.BUILDINGS[type].size;
    for (let r = 3; r < 16; r++) for (let k = 0; k < 40; k++) {
      const x = Math.floor(keep.x + 2 + (Math.random() * 2 - 1) * r), y = Math.floor(keep.y + 2 + (Math.random() * 2 - 1) * r);
      if (B.canPlace(type, x, y, 0)) return [x, y];
    }
    return null;
  }
  function build(type, vills, keep) {
    if (!S.canAfford(C.BUILDINGS[type].cost, 0)) return false;
    const p = spot(type, keep); if (!p) return false;
    S.pay(C.BUILDINGS[type].cost, 0);
    const b = B.createFoundation(type, p[0], p[1], 0);
    vills.slice(0, 2).forEach(u => U.startBuild(u, b));
    return true;
  }
  function think() {
    const keep = G().buildings.find(b => b.type === 'keep'); if (!keep) return;
    const kc = { x: keep.x + 2, y: keep.y + 2 };
    const mine = G().units.filter(u => u.team === 0);
    const vills = mine.filter(u => u.type === 'villager'), army = mine.filter(u => u.type !== 'villager' && u.type !== 'scout' && u.type !== 'warden');
    const my = G().buildings.filter(b => b.team === 0);
    const has = t => my.some(b => b.type === t), done = t => my.some(b => b.type === t && b.progress >= 1);
    const unf = t => my.some(b => b.type === t && b.progress < 1);
    const time = G().time;
    // aldeões
    if (vills.length < P.vill && keep.queue.length < 1 && !keep.advancing) B.queueUnit(keep, 'villager');
    // era
    if (B.ageOf(0) === 1 && time > P.ageAt && vills.length >= 8) B.startAge(keep);
    if (P.age3 && B.ageOf(0) === 2 && done('barracks') && vills.length >= P.vill - 2) B.startAge(keep);
    // elites: Era IV na Base, Cidadela e treino (o limite de 5 por tipo vale em queueUnit); Era V com 2 Campeões
    if (P.elite) {
      const champs = army.filter(u => u.type === 'champion').length;
      if (B.ageOf(0) === 3 && done('barracks') && vills.length >= P.vill - 2) B.startAge(keep);
      if (B.ageOf(0) === 4 && done('citadel') && champs >= 2) B.startAge(keep);
      if (B.ageOf(0) >= 4 && !has('citadel')) build('citadel', vills, keep);
      for (const b of my) if (b.type === 'citadel' && b.progress >= 1 && !b.queue.length) {
        (B.ageOf(0) >= 5 && Math.random() < 0.5 && B.queueUnit(b, 'royalknight')) || B.queueUnit(b, 'champion');
      }
    }
    // Guardas (--guardas N): treina na Base com 10+ aldeões e reparte pelos lugares de trabalho
    if (P.guardas && B.ageOf(0) >= 2 && !keep.advancing && vills.length >= 10) {
      if (!keep.queue.length && mine.filter(u => u.type === 'warden').length < P.guardas) B.queueUnit(keep, 'warden');
      for (const s of W.freeWardens(0)) {
        const load = v => mine.filter(x => x.wardOf && x.wdP && near(x.wdP, v) < 6).length * 10 - vills.filter(o => near(o, v) < 6).length;
        const v = vills.filter(v => v.state === 'gather').sort((a, b) => load(a) - load(b))[0]; if (v) W.sendWardens([v]);
      }
    }
    // Revolução (--revolucao 1): pesquisa com 10+ aldeões; Defender só com 6+ aldeões ali e no máximo 4 inimigos
    if (P.revolucao && B.ageOf(0) >= 2 && vills.length >= 10) {
      if (!S.cityOn(0, 'revolt')) { if (!keep.cityResearch && !keep.advancing) B.startCity(keep, 'revolt'); }
      else if (P.revolucao === 1) for (const v of vills) {
        const foes = G().units.filter(o => o.team === 1 && o.type !== 'scout' && near(o, v) < 14), mates = vills.filter(o => near(o, v) < C.REVOLT.look);
        if (foes.length && foes.length <= 3 && foes.some(o => near(o, v) < C.REVOLT.look) && mates.length >= 6) log.defesas = (log.defesas || 0) + F.defend(mates);
      }
    }
    // casas
    if (B.popCap(0) - B.popUsed(0) <= 2 && !unf('house')) build('house', vills, keep);
    // quartel
    if (B.ageOf(0) >= 2 && time > P.barracksAt && (!has('barracks') || (P.barracks2 && my.filter(b => b.type === 'barracks').length < 2 && vills.length >= 20))) build('barracks', vills, keep);
    if (B.ageOf(0) >= 2 && my.filter(b => b.type === 'tower').length < P.towers && done('barracks')) build('tower', vills, keep);
    // fazendas
    const berries = G().resources.some(r => r.type === 'berry' && near(r, kc) < 12);
    if (!berries && my.filter(b => b.type === 'farm').length < Math.ceil(vills.length * 0.4) && !unf('farm')) build('farm', vills, keep);
    // treino
    // Campo de arqueiros (v0.67.0): o robô constrói um depois do Quartel, como o jogador faria para ter arqueiros
    if (B.ageOf(0) >= 2 && done('barracks') && !has('archery') && time > P.barracksAt + 20) build('archery', vills, keep);
    for (const b of my) if ((b.type === 'barracks' || b.type === 'archery') && b.progress >= 1 && !b.queue.length && army.length < P.army)
      B.queueUnit(b, b.type === 'archery' ? 'archer' : 'soldier');
    // aldeões parados: coletar
    const cnt = { food: 0, wood: 0, gold: 0, stone: 0 }, GIV = { berry: 'food', farm: 'food', tree: 'wood', gold: 'gold', stone: 'stone' };
    for (const u of vills) if (u.state === 'gather') cnt[GIV[u.gatherType]]++;
    // pedra (v0.40+): só quando falta para a Era III ou para as torres
    const stoneNeed = !C.RESOURCES.stone ? 0 : ((P.age3 && B.ageOf(0) <= 2 ? 100 : 0) + (P.towers ? 60 : 0) + (P.elite ? (B.ageOf(0) === 3 ? 200 : 0) + (B.ageOf(0) >= 4 && !has('citadel') ? 300 : 0) + (B.ageOf(0) === 4 ? 300 : 0) : 0)) - (G().res.stone || 0);
    if (stoneNeed <= 0) for (const u of vills) if (u.state === 'gather' && u.gatherType === 'stone') { u.state = 'idle'; cnt.stone--; }
    for (const u of vills.filter(u => u.state === 'idle')) {
      const want = stoneNeed > 0 && B.ageOf(0) >= 2 && cnt.stone < 3 ? 'stone'
        : has('barracks') ? (cnt.gold < vills.length * (P.goldShare || 0.2) ? 'gold' : cnt.wood < cnt.food ? 'wood' : 'food') : (cnt.wood < cnt.food ? 'wood' : 'food');
      let r = null;
      if (want === 'food') r = U.findFreeFarm(kc, u) || nearestRes('berry', kc);
      if (!r) r = nearestRes(want === 'gold' || want === 'stone' ? want : 'tree', kc) || nearestRes('tree', kc);
      if (r) { U.startGather(u, r); cnt[want]++; }
    }
    // defesa: inimigos perto da base
    const foes = G().units.filter(u => u.team === 1 && !u.dead && u.type !== 'scout' && near(u, kc) < 16);
    if (foes.length && Math.random() < P.react) for (const u of army) if (u.state === 'idle' || (u.state === 'move' && !u.amove)) { u.state = 'attack'; u.target = foes[0]; u.path = null; }
    // contra-ataque
    if (army.length >= P.attackAt && !foes.length) {
      const camp = G().buildings.find(b => b.type === 'camp');
      log.aiVillAtk ??= G().units.filter(u => u.team === 1 && u.type === 'villager').length;   // aldeões da IA antes do 1º ataque do robô
      for (const u of army) if (u.state === 'idle') { u.amove = true; u.state = 'attack'; u.target = camp; u.path = null; }
    }
    // junta exército parado perto da base
    const rally = { x: kc.x + 4, y: kc.y + 4 };
    const strays = army.filter(u => u.state === 'idle' && near(u, rally) > 6 && near(u, kc) < 25);
    if (strays.length) M.moveUnits(strays, Math.floor(rally.x), Math.floor(rally.y));
  }
  const step = 0.1;
  let thinkT = 0, tSec = 0;
  const dono = new Map();   // quem trocou de time (conversões) e Sacerdotes da IA
  while (G().time < MINUTES * 60 && !G().over) {
    g.updateGame(step); thinkT -= step;
    if (thinkT <= 0) {
      thinkT = 1; think();
      for (const u of G().units) { if (dono.has(u.id) && dono.get(u.id) !== u.team) log.convertidas = (log.convertidas || 0) + 1; else if (!dono.has(u.id) && u.type === 'priest') log.sacerdotes = (log.sacerdotes || 0) + 1; dono.set(u.id, u.team); }
      const raiders = G().units.filter(u => u.team === 1 && u.raider && !u.dead);
      if (raiders.length && !lastAiRaiders) log.attacks.push({ t: Math.round(G().time), n: raiders.length, kind: raiders[0].raidKind || 'onda' });
      lastAiRaiders = raiders.length;
      if (process_debug && Math.round(G().time) % 60 === 0) { const ai = G().units.filter(u => u.team === 1); log.trace = log.trace || []; log.trace.push([Math.round(G().time/60), ai.filter(u => u.type==='villager').length, ai.filter(u=>u.type!=='villager').length, Math.round(G().ai.res.food), Math.round(G().ai.res.wood), Math.round(G().ai.res.gold), B.ageOf(1), ai.filter(u => u.type==='villager').map(u => u.state[0]+Math.round(u.x)+','+Math.round(u.y)).join(' ')]); }
      if (!log.scoutFoundAt && G().ai.intel && G().ai.intel.base) log.scoutFoundAt = Math.round(G().time);
    }
  }
  const camp = G().buildings.some(b => b.type === 'camp'), keep = G().buildings.some(b => b.type === 'keep');
  log.result = !camp ? 'vitória' : !keep ? 'derrota' : 'empate';
  log.end = Math.round(G().time); log.n = C.MAP_SIZE;
  log.playerArmy = G().units.filter(u => u.team === 0 && u.type !== 'villager').length;
  log.aiArmy = G().units.filter(u => u.team === 1 && u.type !== 'villager').length;
  log.vill = G().units.filter(u => u.team === 0 && u.type === 'villager').length;
  log.aiVill = G().units.filter(u => u.team === 1 && u.type === 'villager').length;
  log.playerBuildingsLost = 0;
  log.ages = [B.ageOf(0), B.ageOf(1)]; log.aiRes = Object.fromEntries(Object.entries(G().ai.res).map(([k, v]) => [k, Math.round(v)]));
  return log;
})`;

async function simular(o) {
  const { lista, segundos } = await rodar(o, page =>
    page.evaluate(`${botCode}(${JSON.stringify({ ...BOTS[o.robo], guardas: +o.guardas || 0, revolucao: +o.revolucao || 0 })}, ${JSON.stringify(o.nivel)}, ${+o.min}, false, ${o.ovr || '{}'})`));
  const conta = k => lista.filter(r => r.result === k).length;
  return { lista, segundos, linha: {
    versao: versao(), dificuldade: o.nivel, robo: o.robo, mapa: o.mapa, min: o.min, partidas: lista.length,
    'vitórias robô': conta('vitória'), 'derrotas robô': conta('derrota'), empates: conta('empate'),
    'tempo médio (min)': (lista.reduce((s, r) => s + r.end, 0) / lista.length / 60).toFixed(1),
    ...(+o.revolucao ? { defesas: lista.reduce((s, r) => s + (r.defesas || 0), 0) } : {}),
    erros: lista.reduce((s, r) => s + r.erros.length, 0),
  } };
}

if (require.main === module) (async () => {
  const o = args({ nivel: 'normal', robo: 'medio', partidas: 4, min: 35, mapa: 48, semente: 1, paralelo: 2, ovr: '', tipo: '', terreno: 'justo', guardas: 0, revolucao: 0 });
  if (!BOTS[o.robo]) throw new Error('--robo: fraco, medio, bom ou elite');
  const { linha, segundos } = await simular(o);
  console.log('\n' + tabela([linha]) + `\n(${segundos} s)`);
})().catch(e => { console.error(e); process.exit(1); });

module.exports = { simular, BOTS };
