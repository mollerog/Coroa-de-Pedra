// Service worker do Coroa de Pedra: jogo offline + cache versionado.
// Ao publicar uma versão nova, suba a VERSÃO aqui também (o teste em tests/node confere que é igual à de js/version.js
// e que a lista abaixo cobre todo módulo do index.html).
// Regras: arquivos do jogo saem do cache da versão (código sempre da mesma versão); version.json e sw.js nunca
// passam por aqui (o aviso de atualização precisa da rede); o worker novo espera (não troca no meio da partida)
// até o jogador tocar em "Atualizar" (mensagem SKIP_WAITING) ou fechar o jogo.
const VERSAO = '0.246.0';
const CACHE = 'cp-v' + VERSAO;
const FONTES = 'cp-fontes';
const ARQUIVOS = [
  './',
  'index.html',
  'css/skin.css',
  'css/style.css',
  'manifest.webmanifest',
  'icons/apple-touch-icon.png',
  'icons/coroa.svg',
  'icons/favicon-32.png',
  'icons/favicon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'js/audio.js',
  'js/campanha/indice.js',
  'js/campanha/m1.js',
  'js/campanha/m1-mapa.js',
  'js/campanha/m2.js',
  'js/campanha/m2-mapa.js',
  'js/campanha/regras.js',
  'js/campanha/mapa.js',
  'js/campanha/motor.js',
  'js/campanha/painel.js',
  'js/campanha/progresso.js',
  'js/campanha/telas.js',
  'js/buildings.js',
  'js/civ.js',
  'js/civ-texto.js',
  'js/camera.js',
  'js/combat.js',
  'js/commands.js',
  'js/config.js',
  'js/dicas.js',
  'js/enemy.js',
  'js/trilhas.js',
  'js/entities.js',
  'js/explorar.js',
  'js/fog.js',
  'js/input.js',
  'js/intel.js',
  'js/main.js',
  'js/map.js',
  'js/movement.js',
  'js/passagem.js',
  'js/porta.js', 'js/pathfinding.js',
  'js/pwa.js',
  'js/render/build-kit.js',
  'js/render/bridge-art.js',
  'js/render/cliff-art.js',
  'js/render/relief-old.js',
  'js/render/buildings.js',
  'js/render/castle-art.js',
  'js/render/homes-art.js',
  'js/render/works-art.js',
  'js/render/tavern-art.js',
  'js/render/merc-art.js',
  'js/render/trade-art.js',
  'js/render/army-art.js',
  'js/render/shop-art.js',
  'js/render/tower-art.js',
  'js/render/faith-art.js',
  'js/render/shore-art.js',
  'js/render/pens-art.js',
  'js/render/grand-art.js',
  'js/render/site-art.js',
  'js/render/wall-art.js',
  'js/render/cache.js',
  'js/render/draw.js',
  'js/render/flora.js',
  'js/render/ground.js',
  'js/render/ground-art.js',
  'js/render/ground-old.js',
  'js/render/relief.js',
  'js/relief.js',
  'js/serra.js',
  'js/render/serra.js',
  'js/render/icons-art.js',
  'js/render/icons-base.js',
  'js/render/icons.js',
  'js/render/skin.js',
  'js/render/materials.js',
  'js/render/minimap.js',
  'js/render/palette.js',
  'js/render/renderer.js',
  'js/render/shadows.js',
  'js/render/sprites.js',
  'js/render/fauna-art.js',
  'js/render/units-art.js',
  'js/render/ships-art.js',
  'js/render/bandits-art.js',
  'js/render/relic-art.js',
  'js/render/trees-art.js',
  'js/render/res-art.js',
  'js/render/ships-old.js',
  'js/render/shots-art.js',
  'js/render/shots-old.js',
  'js/save.js',
  'js/selection.js',
  'js/showcase.js',
  'js/egito.js',
  'js/estresse.js',
  'js/medidor.js',
  'js/diario.js',
  'js/inimigo-pronto.js', 'js/teste-batalha.js',
  'js/poderes.js',
  'js/render/egypt-art.js', 'js/render/egypt-gods.js', 'js/render/egypt-people.js', 'js/render/greece-art.js', 'js/render/greece-craft.js', 'js/render/greece-craft-site.js', 'js/render/greece-library.js', 'js/render/greece-library-site.js', 'js/render/greece-harbor.js', 'js/render/greece-harbor-site.js',
  'js/render/greece-city-site.js', 'js/render/greece-farm-site.js', 'js/render/greece-works-site.js', 'js/render/greece-yard-site.js', 'js/render/greece-base-kit.js', 'js/render/greece-base.js', 'js/render/greece-casa.js', 'js/render/greece-fields.js', 'js/render/greece-people.js', 'js/render/greece-store.js', 'js/render/greece-temple.js', 'js/render/greece-temple-late.js', 'js/render/greece-house-site.js', 'js/render/greece-temple-site.js', 'js/render/greece-wall.js', 'js/render/greece-mining.js', 'js/render/greece-market.js', 'js/render/greece-military.js', 'js/render/greece-stables.js', 'js/render/greece-stables-site.js', 'js/render/greece-towers.js', 'js/render/greece-towers-site.js', 'js/render/egypt-troops-a.js', 'js/render/egypt-troops-b.js', 'js/render/egypt-troops-d.js', 'js/render/egypt-troops-e.js', 'js/render/egypt-bastion.js', 'js/render/egypt-mounts.js', 'js/render/egypt-chariot.js', 'js/render/egypt-stable.js', 'js/render/egypt-corral.js', 'js/render/egypt-buildings.js', 'js/render/egypt-homes.js', 'js/render/egypt-houses.js', 'js/render/egypt-fields.js', 'js/render/egypt-trade.js', 'js/render/egypt-army.js', 'js/render/egypt-craft.js', 'js/render/egypt-towers.js', 'js/render/egypt-walls.js', 'js/render/egypt-siegeshop.js', 'js/render/egypt-engines.js', 'js/render/egypt-temple.js', 'js/render/egypt-monuments.js', 'js/render/egypt-fortress.js', 'js/render/egypt-beasts.js', 'js/render/egypt-mercs.js', 'js/render/egypt-camp.js', 'js/coberta.js', 'js/render/egypt-dock.js', 'js/render/egypt-library.js', 'js/render/egypt-work.js', 'js/render/egypt-troops-c.js',
  'js/state.js',
  'js/title.js',
  'js/stats.js',
  'js/tooltip.js',
  'js/tutorial.js',
  'js/ui.js',
  'js/units.js',
  'js/version.js',
  'js/vigia.js',
  'js/monumento.js',
  'js/conversao.js',
  'js/domesticar.js',
  'js/mercenarios.js',
  'js/feras.js',
  'js/pesca.js',
  'js/navio.js',
  'js/transporte.js',
  'js/abrigo.js',
  'js/ariete.js',
  'js/fuga.js',
  'js/ia-naval.js',
  'js/ia-ilhas.js',
  'js/ia-muralha.js',
  'js/ia-civ.js',
  'js/ia-reliquias.js',
  'js/fauna.js',
  'js/reliquias.js',
  'js/aldeias.js',
  'js/ia-aldeias.js',
  'js/render/village-art.js',
  'js/rendicao.js',
  'js/escolta.js',
  'js/guarda.js'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // cache: 'reload' ignora o cache HTTP (o GitHub Pages guarda ~10 min): só entra o que é desta versão
    await Promise.all(ARQUIVOS.map(async a => {
      const r = await fetch(new Request(a, { cache: 'reload' }));
      if (!r.ok) throw new Error(a + ': ' + r.status);
      await cache.put(new URL(a, self.registration.scope).href, r);
    }));
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('cp-v') && k !== CACHE) await caches.delete(k);
  })());
});

self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(fonte(req));
    return;
  }
  if (url.origin !== self.location.origin) return;
  const rel = url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (rel === 'version.json' || rel === 'sw.js') return;   // sempre rede
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req.mode === 'navigate' ? self.registration.scope : req, { ignoreSearch: true });
    return hit || fetch(req);
  })());
});

// Fontes do Google: guarda na 1ª visita e usa offline (atualiza em segundo plano)
async function fonte(req) {
  const cache = await caches.open(FONTES);
  const hit = await cache.match(req);
  const rede = fetch(req).then(r => { if (r.ok || r.type === 'opaque') cache.put(req, r.clone()); return r; }).catch(() => null);
  return hit || (await rede) || Response.error();
}
