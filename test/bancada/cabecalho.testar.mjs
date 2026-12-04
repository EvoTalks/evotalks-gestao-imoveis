// gi-cabecalho-001: conferência computada em 1366 px dos títulos da tabela de Imóveis.
import assert from 'node:assert/strict';
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { criarServidor } from './servidor.mjs';
import { abrirChromium } from './chromium.mjs';

const campos = [{ id: 1, rotulo: 'Possui restrição?', tipo: 'checkbox', ativo: true }];
const s = criarServidor({ campos });
await new Promise(r => s.listen(0, '127.0.0.1', r));
let b;
try {
  b = await abrirChromium();
  await b.viewport(1366, 900);
  const url = 'http://127.0.0.1:' + s.address().port + '/app/imoveis.html?perfil=admin';
  await b.navegar(url);
  await b.esperar(() => document.querySelectorAll('#gi-corpo tr').length > 0 && !document.querySelector('#gi-corpo td[colspan]'));

  const cabecalho = () => document.getElementById('gi-corpo').closest('table').querySelectorAll('thead th');
  const titulos = await b.avaliar(() => [...document.getElementById('gi-corpo').closest('table').querySelectorAll('thead th')].map(th => ({
    texto: (th.querySelector('.gi-col-titulo') || th).textContent.trim(),
    alinhamento: getComputedStyle(th).textAlign,
    fonte: getComputedStyle(th.querySelector('.gi-col-titulo') || th).fontFamily,
    peso: getComputedStyle(th.querySelector('.gi-col-titulo') || th).fontWeight,
    tamanho: getComputedStyle(th.querySelector('.gi-col-titulo') || th).fontSize,
    funilDepois: (() => {
      const f = th.querySelector('[data-funil]'); if (!f) return null;
      const t = th.querySelector('.gi-col-titulo') || th;
      const r = document.createRange(); r.selectNodeContents(t);
      return Math.round(f.getBoundingClientRect().left - r.getBoundingClientRect().right);
    })()
  })));
  console.log(JSON.stringify(titulos, null, 1));
  assert.ok(titulos.length >= 9, 'cabeçalho com menos de 9 colunas');
  for (const t of titulos) assert.ok(['left', 'start'].includes(t.alinhamento), t.texto + ' alinhado em ' + t.alinhamento);
  assert.equal(new Set(titulos.map(t => t.fonte)).size, 1, 'fontes diferentes entre títulos');
  assert.equal(new Set(titulos.map(t => t.peso)).size, 1, 'pesos diferentes entre títulos');
  assert.equal(new Set(titulos.map(t => t.tamanho)).size, 1, 'tamanhos diferentes entre títulos');
  for (const t of titulos.filter(t => t.funilDepois !== null)) assert.ok(t.funilDepois >= 0 && t.funilDepois <= 12, t.texto + ': funil a ' + t.funilDepois + 'px do texto');

  // O corpo não muda: valor em R$ continua à direita.
  assert.equal(await b.avaliar(() => getComputedStyle(document.querySelector('#gi-corpo td.gi-direita, #gi-corpo td.gi-alinha-direita')).textAlign), 'right');

  const captura = path.join(process.env.TMPDIR || '.', 'gi-cabecalho-1366.png');
  const cab = await b.avaliar(() => { const r = document.getElementById('gi-corpo').closest('table').getBoundingClientRect(); return { x: 0, y: Math.max(0, r.y - 8), width: 1366, height: Math.min(260, r.height + 16), scale: 1 }; });
  const { data } = await b.cdp('Page.captureScreenshot', { format: 'png', clip: cab });
  mkdirSync(path.dirname(captura), { recursive: true });
  writeFileSync(captura, Buffer.from(data, 'base64'));
  console.log('PRINT ' + captura);
  console.log('OK cabecalho-alinhamento 1366px');
} finally {
  if (b) await b.fechar();
  s.close();
}
