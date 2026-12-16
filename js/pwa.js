// =====================================================================
// PWA: registra o service worker (sw.js) e ajuda a ativar a versão nova.
// Só vale em http(s) e onde o navegador deixa (o artefato do claude.ai e o
// arquivo aberto direto não deixam: aí o jogo roda como sempre, sem offline).
// =====================================================================
let reg = null;

export async function registerSW() {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  try { reg = await navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }); }
  catch { reg = null; }
}

export const hasSW = () => !!reg;

// Pede ao navegador o sw.js novo e espera ele instalar (arquivos baixados); devolve o worker em espera ou null
export async function fetchWaiting(ms = 25000) {
  if (!reg) return null;
  try { await reg.update(); } catch { return null; }
  if (reg.waiting) return reg.waiting;
  const w = reg.installing;
  if (!w) return null;
  return new Promise(res => {
    const fim = () => { clearTimeout(t); w.removeEventListener('statechange', onst); res(reg.waiting); };
    const onst = () => { if (w.state === 'installed' || w.state === 'redundant') fim(); };
    const t = setTimeout(fim, ms);
    w.addEventListener('statechange', onst);
  });
}

// Ativa o worker em espera e recarrega quando ele assumir. Devolve false se não conseguiu.
export function activateAndReload(w, ms = 6000) {
  return new Promise(res => {
    let feito = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!feito) { feito = true; location.reload(); res(true); } });
    setTimeout(() => { if (!feito) res(false); }, ms);
    w.postMessage('SKIP_WAITING');
  });
}

// Plano B: tira o worker e o cache do jogo (o próximo carregamento vem limpo da rede)
export async function resetSW() {
  try {
    if (reg) await reg.unregister();
    for (const k of await caches.keys()) if (k.startsWith('cp-v')) await caches.delete(k);
  } catch { /* ignora */ }
  reg = null;
}
