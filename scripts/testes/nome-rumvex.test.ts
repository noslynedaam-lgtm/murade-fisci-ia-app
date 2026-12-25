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
  assert.equal(m.name, 'Rumvex Fisco IA'); assert.equal(m.short_name, 'Fisco IA');
  assert.deepEqual([m.id, m.scope, m.start_url], [undefined, '/', '/']);
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(RAIZ, 'public', i.src.split('?')[0])), i.src);
  assert.match(ler('index.html'), /<title>Rumvex Fisco IA/);
  for (const f of ['simbolo-rumvex.png', 'logo-rumvex-fundo-escuro.png']) assert.ok(fs.statSync(path.join(RAIZ, 'public', f)).size > 1000, f);
  assert.match(ler('src/components/SimboloContabil.tsx'), /simbolo-rumvex\.png/);
  assert.match(ler('src/screens/Auth/LoginScreen.tsx'), /logo-rumvex-fundo-escuro\.png/);
});

test('o que conversa com os outros sistemas não mudou, e a assistente usa o nome de marca.ts', () => {
  assert.match(ler('server.ts'), /sistema: NOME_SISTEMA/);
  assert.match(ler('src/server/empresasDoFiscal.ts'), /'murade-fiscal'/);
  assert.match(ler('src/server/agentesEntreSistemas.ts'), /MURADE_INTEGRATION_TOKEN/);
  assert.match(ler('src/server/agenteFiscoIA.ts'), /a assistente, se chama \$\{NOME_ASSISTENTE\}.*O SISTEMA se chama Rumvex/);
});

// ===== Etapa 2 (dono, 24/12/2026: "não pode ter vestígio nenhum do Murad") =====
/** Onde a palavra Murad ainda pode aparecer num texto do código, e por quê. Lista curta de propósito. */
const PODE_FICAR: Array<{ re: RegExp; motivo: string }> = [
  { re: /MURAD (?:Contabilidade|Assessoria|DP e Contabilidade)/i, motivo: 'nome do escritório (razão social), não do sistema' },
  { re: /(?:chamar você de|sistema se chamava) Murad\b|"Murad (?:Fiscal|DP|Contábil)"/, motivo: 'instrução para a assistente entender quem usa o nome antigo' },
  { re: /'(?:Painel MURADE?|IA Murade? Voz Natural|Voz Murade?)'/, motivo: 'nomes antigos de tela, ainda aceitos para abrir' },
];
const ARQUIVOS_DO_NOME = /src\/utils\/(marca|vozNaturalPtBr)\.ts$/; // o nome da assistente mora em marca.ts; vozNaturalPtBr ensina a pronúncia

test('a palavra Murad não sobra solta: o nome da assistente vem só de NOME_ASSISTENTE', async () => {
  const { default: tsc } = await import('typescript');
  const { execFileSync: rodar } = await import('node:child_process');
  const { readFileSync: lerArq } = await import('node:fs');
  const { fileURLToPath: caminho } = await import('node:url');
  const raiz = caminho(new URL('../..', import.meta.url));
  const lista = rodar('git', ['ls-files', 'server.ts', 'src', 'server'], { cwd: raiz, encoding: 'utf8' }).trim().split('\n').filter((a) => /\.tsx?$/.test(a) && !/\.test\./.test(a) && !ARQUIVOS_DO_NOME.test(a));
  const sobras: string[] = []; const usadas = new Set<number>();
  for (const a of lista) {
    const fonte = lerArq(raiz + a, 'utf8'); if (!/Murad|MURAD/.test(fonte)) continue;
    const sf = tsc.createSourceFile(a, fonte, tsc.ScriptTarget.Latest, true, a.endsWith('x') ? tsc.ScriptKind.TSX : tsc.ScriptKind.TS);
    const ver = (n: any): void => {
      const K = tsc.SyntaxKind;
      if (tsc.isStringLiteralLike(n) || tsc.isJsxText(n) || [K.TemplateHead, K.TemplateMiddle, K.TemplateTail].includes(n.kind)) {
        let t = fonte.slice(n.getStart(sf), n.end);
        PODE_FICAR.forEach((e, i) => { const r = new RegExp(e.re.source, e.re.flags.includes('i') ? 'gi' : 'g'); if (r.test(t)) { usadas.add(i); t = t.replace(r, ''); } });
        const m = /(?<![\wÀ-ú/_.@-])(?:Murade?|MURADE?)(?![\wÀ-ú_-])/.exec(t);
        if (m) sobras.push(`${a}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1} ${t.slice(Math.max(0, m.index - 40), m.index + 40)}`);
      }
      tsc.forEachChild(n, ver);
    };
    ver(sf);
  }
  assert.deepEqual(sobras, []);
  assert.deepEqual(PODE_FICAR.filter((_, i) => !usadas.has(i)).map((e) => e.motivo), [], 'exceção que não serve mais: tire da lista');
});

test('Gestão pelo nome curto e arquivos baixados com o nome novo (dono, 24/12/2026: "não ficar nada para trás")', () => {
  const voz = ler('public/ia-murad-voz.html');
  assert.match(voz, /<title>IA Vex/); assert.doesNotMatch(voz, /murad/i);
  assert.doesNotMatch(ler('src/screens/IaVoz/IaMuradVozScreen.tsx'), /\(ia-murad-voz\.html\)/);
  for (const f of ['SimuladorCelular', 'SimuladorPC']) assert.doesNotMatch(ler(`src/screens/VideoAulas/components/${f}.tsx`), /@murade/);
  assert.doesNotMatch(ler('src/screens/Configuracao/ConfiguracaoIntegracaoScreen.tsx'), /codigoLigacao: 'MURAD-2026'/);
});
