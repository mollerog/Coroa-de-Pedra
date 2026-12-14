// npm test: roda as três partes mesmo que uma falhe (uma falha em Node não
// pode esconder uma falha no navegador) e sai com erro se qualquer uma falhou.
import { spawnSync } from 'node:child_process';

const partes = ['test:node', 'test:browser', 'sim:curto'];
const falhas = partes.filter(p => spawnSync('npm', ['run', '-s', p], { stdio: 'inherit', shell: process.platform === 'win32' }).status !== 0);
console.log(falhas.length ? `\nFALHOU: ${falhas.join(', ')}` : '\nTudo passou: ' + partes.join(', '));
process.exit(falhas.length ? 1 : 0);
