// temporário: imprime as peças que ainda saem sem aprovação no GitHub (hash e imagem)
const fs = require('fs');
const j = f => JSON.parse(fs.readFileSync(f));
const r = j('test-results/trava/relatorio.json'), ref = j('docs/arte/referencias.json'), eq = j('docs/arte/equivalentes.json').pecas, ag = j('docs/arte/aguardando.json');
const ap = {}; for (const m of ref.mudancasAprovadas) Object.assign(ap, m.pecas);
const esp = {}; for (const g of (Array.isArray(ag) ? ag : ag.grupos)) Object.assign(esp, g.pecas);
const h = fs.readFileSync('test-results/trava/antes-depois.html', 'utf8'), img = {};
for (const b of h.split('<h3>').slice(1)) { const m = b.match(/title="depois" src="data:image\/png;base64,([^"]+)"/); if (m) img[b.split(' ')[0]] = m[1]; }
const ok = (id, a, v) => a && (a === v || (eq[id] || {})[v] === a);
for (const m of r.mudou) if (!ok(m.id, ap[m.id], m.hash) && !ok(m.id, esp[m.id], m.hash)) { console.log('HSH ' + m.id + ' ' + m.hash); if (img[m.id]) console.log('IMG ' + m.id + ' ' + img[m.id]); }
