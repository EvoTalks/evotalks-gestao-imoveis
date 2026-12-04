// gi-cabecalho-001: todos os títulos da tabela de Imóveis alinhados à esquerda.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('app/imoveis.html', 'utf8');
const telas = readFileSync('app/colunas-tela.js', 'utf8');

test('cabeçalho estático de Imóveis: nenhum th alinhado à direita ou ao centro', () => {
  const ths = [...html.matchAll(/<th\b[^>]*>/g)].map(m => m[0]);
  assert.ok(ths.length >= 9, 'tabela de Imóveis sem os 9 th esperados');
  for (const th of ths) assert.doesNotMatch(th, /gi-direita|gi-alinha-(direita|centro)|text-align\s*:\s*(right|center)/, th);
});

test('cabeçalho montado pela tela de colunas: todo th é esquerda, sem herdar o alinhamento da coluna', () => {
  const m = telas.match(/\n    function desenharCabecalho\(cols\) \{[\s\S]*?\n    \}\n/);
  assert.ok(m, 'função desenharCabecalho não encontrada');
  assert.match(m[0], /class="gi-alinha-esquerda"/);
  assert.doesNotMatch(m[0], /gi-alinha-'\s*\+\s*c\.alinhamento/);
});

test('corpo continua seguindo o alinhamento da coluna (valores em R$ à direita)', () => {
  assert.match(telas, /td\.classList\.add\('gi-alinha-' \+ c\.alinhamento\)/);
});
