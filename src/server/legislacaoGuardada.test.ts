import test from 'node:test';
import assert from 'node:assert/strict';
import { instrucaoComALei, perguntaDeImposto, trechosDaLegislacao } from './legislacaoGuardada';

const env = { MURADE_INTEGRATION_TOKEN: 'k'.repeat(48) };
const achado = { titulo: 'RCTE-GO, Anexo IX', artigo: 'art. 11', trecho: 'Constituem créditos outorgados', link: 'https://appasp.economia.go.gov.br/x.htm', aviso: '' };
test('57 i: pergunta ao Fiscal com a chave no cabeçalho (nunca no endereço) e monta o texto com lei, artigo e link', async () => {
  let visto: any; const r = await trechosDaLegislacao('crédito outorgado do atacadista', env, async (u, i) => { visto = { u, i }; return { status: 200, json: async () => ({ achados: [achado, { titulo: 1 }] }) }; });
  assert.deepEqual(r, [achado]); assert.equal(visto.i.headers.Authorization, `Bearer ${env.MURADE_INTEGRATION_TOKEN}`); assert.match(visto.u, /^https:\/\/murade-fiscal-1\.onrender\.com\//); assert.doesNotMatch(visto.u, /kkkk/);
  assert.match(instrucaoComALei(r), /RCTE-GO, Anexo IX, art\. 11 — https/); assert.equal(instrucaoComALei([]), '');
});
test('57 i: conversa comum não consulta; sem chave, erro ou fora do ar = vazio, sem quebrar a resposta', async () => {
  const nunca = async () => { throw new Error('fora'); };
  for (const p of ['Qual a alíquota do ICMS?', 'o que diz o art. 12 do RCTE', 'refrigerante tem substituição tributária?']) assert.equal(perguntaDeImposto(p), true, p);
  for (const p of ['bom dia', 'abre a carteira', 'pisar no freio']) assert.equal(perguntaDeImposto(p), false, p);
  let chamou = false; await trechosDaLegislacao('bom dia, tudo bem?', env, async () => { chamou = true; return { status: 200, json: async () => ({}) }; }); assert.equal(chamou, false);
  assert.deepEqual(await trechosDaLegislacao('icms', {}, nunca), []); assert.deepEqual(await trechosDaLegislacao('icms', env, nunca), []);
  assert.deepEqual(await trechosDaLegislacao('icms', env, async () => ({ status: 401, json: async () => ({}) })), []);
});
