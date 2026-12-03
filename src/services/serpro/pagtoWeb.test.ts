import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOGO_SERVICOS, montarPedido, validarDadosPagtoWeb } from './integraContador';

const CNPJ = '11222333000181';
test('consulta de pagamentos monta o pedido PAGTOWEB com o intervalo dentro de "dados"', () => {
  const s = CATALOGO_SERVICOS.pagamentosReceita;
  assert.equal(s.operacao, 'Consultar');
  const p = montarPedido(s, CNPJ, CNPJ, { dataInicial: '2026-11-01', dataFinal: '2026-12-03' });
  assert.equal(p.pedidoDados.idServico, 'PAGAMENTOS71');
  assert.deepEqual(JSON.parse(p.pedidoDados.dados), { intervaloDataArrecadacao: { dataInicial: '2026-11-01', dataFinal: '2026-12-03' }, primeiroDaPagina: 0, tamanhoDaPagina: 100 });
});
test('comprovante oficial é Emitir e só aceita número de documento', () => {
  const s = CATALOGO_SERVICOS.comprovantePagamentoOficial;
  assert.equal(s.operacao, 'Emitir');
  assert.equal(JSON.parse(montarPedido(s, CNPJ, CNPJ, { numeroDocumento: '07202636999999999' }).pedidoDados.dados).numeroDocumento, '07202636999999999');
  assert.ok(validarDadosPagtoWeb('EMITECOMPROVANTEPAGAMENTO72', { numeroDocumento: 'abc' }));
  assert.equal(validarDadosPagtoWeb('EMITECOMPROVANTEPAGAMENTO72', { numeroDocumento: '07202636999999999' }), null);
});
test('datas inválidas ou invertidas são recusadas antes de gastar a consulta', () => {
  assert.ok(validarDadosPagtoWeb('PAGAMENTOS71', { dataInicial: '01/11/2026', dataFinal: '2026-12-03' }));
  assert.ok(validarDadosPagtoWeb('PAGAMENTOS71', { dataInicial: '2026-12-04', dataFinal: '2026-12-03' }));
  assert.equal(validarDadosPagtoWeb('PAGAMENTOS71', { dataInicial: '2026-11-01', dataFinal: '2026-12-03' }), null);
});
test('as descrições mostram que é consulta paga e o valor', () => {
  for (const k of ['pagamentosReceita', 'comprovantePagamentoOficial']) assert.match(CATALOGO_SERVICOS[k].descricao, /CONSULTA PAGA: R\$ 1,00/);
});
