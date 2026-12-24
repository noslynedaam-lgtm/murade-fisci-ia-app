// O sistema se chama Rumvex (decisão do dono, 24/12/2026). Falha se sobrar "Murad(e) Fisco IA/Fiscal/DP/Contábil/Agente IA"
// em texto visível. A assistente continua "Murad"; "Murad Contabilidade" e "Murad Gestão" não são este sistema.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '../..');
const ler = (f: string) => fs.readFileSync(path.join(RAIZ, f), 'utf8');
const PASTAS = ['src', 'public', 'fiscoia-v1'];
const SOLTOS = ['server.ts', 'index.html', 'metadata.json', 'docs/MANUAL.md'];
const NOME_ANTIGO = /(?<![A-Za-z0-9_@.-])murade?(?:\s|&nbsp;|<[^>]{1,60}>)+(?:fiscal|fisco\s*ia|agente\s*ia|dp|cont[aá]bil|departamento\s+pessoal)(?![\wÀ-ú])/gi;
// "Painel Murad", "o Murad não...", "Módulos Murad": o sistema chamado só de Murad.
const SO_MURAD = /(?:painel|m[oó]dulos|portal|ambiente|central|diretoria|planos|sistemas?|administrado por|master|\bo|\bpelo|\bdo|\bao|\bno)\s+murade?(?![\w-]|\s+(?:contabilidade|assessoria|gest[aã]o))/gi;
// Trechos permitidos, com o motivo.
const TRECHOS_OK: Array<{ re: RegExp; motivo: string }> = [
  { re: /sistema: "Murade Fisco IA"/, motivo: 'identidade do /api/health, lida por outros serviços' },
  { re: /se a pessoa disser "Murad Fiscal", "Murad DP" ou "Murad Contábil", entenda Rumvex/, motivo: 'instrução para a assistente entender o nome antigo' },
  { re: /O sistema se chamava Murad até dezembro\/2026/, motivo: 'idem' },
  { re: /'Painel MURADE?': 'admin'/, motivo: 'nome antigo ainda aceito para abrir a tela' },
];

function arquivos(pasta: string): string[] {
  return fs.readdirSync(path.join(RAIZ, pasta), { withFileTypes: true }).flatMap((e) => {
    const f = `${pasta}/${e.name}`;
    return e.isDirectory() ? arquivos(f) : [f];
  });
}
const semComentario = (f: string, linha: string) => {
  if (/\.(md|json|webmanifest)$/.test(f)) return linha;
  if (/^\s*(\/\/|\*(?!\*)|\/\*|\{\/\*|<!--)/.test(linha)) return '';
  return linha.replace(/(^|[\s;,{}()])\/\/\s.*$/, '$1').replace(/\{?\/\*.*?\*\/\}?/g, '');
};

test('não sobrou o nome antigo do sistema em texto visível', () => {
  const sobras: string[] = [];
  for (const f of [...PASTAS.flatMap(arquivos), ...SOLTOS]) {
    if (!/\.(tsx?|jsx?|html|css|json|webmanifest|md)$/.test(f) || /\.test\.tsx?$/.test(f)) continue;
    ler(f).split('\n').forEach((l, i) => {
      let t = semComentario(f, l);
      for (const ok of TRECHOS_OK) t = t.replace(new RegExp(ok.re.source, 'g'), '');
      for (const re of [NOME_ANTIGO, SO_MURAD]) for (const m of t.matchAll(re)) sobras.push(`${f}:${i + 1}: ${t.slice(Math.max(0, m.index! - 40), m.index! + 60).trim()}`);
    });
  }
  assert.deepEqual(sobras, []);
});

test('nome e ícones novos no aplicativo, com o mesmo scope e start_url', () => {
  const m = JSON.parse(ler('public/manifest.webmanifest'));
  assert.equal(m.name, 'Rumvex Fisco IA'); assert.equal(m.short_name, 'Rumvex Fisco IA');
  assert.deepEqual([m.id, m.scope, m.start_url], [undefined, '/', '/']);
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(RAIZ, 'public', i.src.split('?')[0])), i.src);
  assert.match(ler('index.html'), /<title>Rumvex Fisco IA/);
  for (const f of ['simbolo-rumvex.png', 'logo-rumvex-fundo-escuro.png']) assert.ok(fs.statSync(path.join(RAIZ, 'public', f)).size > 1000, f);
  assert.match(ler('src/components/SimboloContabil.tsx'), /simbolo-rumvex\.png/);
  assert.match(ler('src/screens/Auth/LoginScreen.tsx'), /logo-rumvex-fundo-escuro\.png/);
});

test('o que conversa com os outros sistemas não mudou, e a assistente continua Murad', () => {
  assert.match(ler('server.ts'), /sistema: "Murade Fisco IA"/);
  assert.match(ler('src/server/empresasDoFiscal.ts'), /'murade-fiscal'/);
  assert.match(ler('src/server/agentesEntreSistemas.ts'), /MURADE_INTEGRATION_TOKEN/);
  assert.match(ler('src/server/agenteFiscoIA.ts'), /a assistente, se chama Murad\. O SISTEMA se chama Rumvex/);
});
