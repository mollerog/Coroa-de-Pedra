// Missões vencidas, guardadas só neste aparelho.
const KEY = 'cp_campanha';
export function progresso() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
export function venceu(id, level, time) {
  const p = progresso(), ordem = ['easy', 'normal', 'hard'], old = p[id];
  if (!old || ordem.indexOf(level) >= ordem.indexOf(old.level)) p[id] = { level, time };
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* modo privado */ }
}
