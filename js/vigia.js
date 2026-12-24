// Torre de vigia: não ataca; avisa o jogador quando inimigos entram na visão dela.
// Um aviso por torre a cada WATCH.cooldown s; sem o Sino de alarme só vale grupo (WATCH.group, sem Explorador).
import { WATCH } from './config.js';
import { G, cityOn, sightOf } from './state.js';
import { toast } from './ui.js';
import { sfx } from './audio.js';

export function updateWatch(dt) {
  if (G.spectate || G.showcase || G.tutorial || G.over) return;
  for (const b of G.buildings) {
    if (b.type !== 'watch' || b.team !== 0 || b.dead || b.progress < 1) continue;
    b.watchT = (b.watchT || 0) - dt;
    if (b.watchT > 0) continue;
    b.watchT = WATCH.every;
    if (G.time < (b.watchOk || 0)) continue;
    const r = sightOf(b), cx = b.x + b.size / 2, cy = b.y + b.size / 2, bell = cityOn(0, 'bell');
    let n = 0, fx = 0, fy = 0;
    for (const u of G.units) {
      if (u.team !== 1 || u.dead || u.hid || (u.type === 'scout' && !bell)) continue;
      if (Math.hypot(u.x - cx, u.y - cy) > r) continue;
      n++; fx += u.x; fy += u.y;
    }
    if (n < (bell ? 1 : WATCH.group)) continue;
    b.watchOk = G.time + WATCH.cooldown;
    if (!G.alertAt || G.time - G.alertAt.time > 12 || G.alertAt.watch) G.alertAt = { x: fx / n, y: fy / n, time: G.time, watch: true };
    toast('Torre de vigia: inimigos se aproximando!', 2);
    sfx('alert');
  }
}
