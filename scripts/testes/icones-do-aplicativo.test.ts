// Pedido do dono (26/12/2026): os ícones do celular e do computador são os antigos e não mudam. O "R" fica só dentro das telas.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ICONES: Record<string, string> = {
  'public/apple-touch-icon.png': '6835169e2026a39f3ddf5e75301ea229a69c2e4116ffdec8a0cc57c5db1ecc0f',
  'public/favicon-48.png': '937945f0bcf001edcf6afa4e3b3f131be8efb7a9145a6df9e4cb4aad4b40fe40',
  'public/icone-app-192.png': 'd1815eb893de4f06751ffe7ba6eaf0249af22a62627826a6ddd4680bd4ef2e05',
  'public/icone-app-512.png': 'a053a0ccae4b6edcaa0c89a32058a8de6e0abacaf39892a83cd5738a3323ecc2',
};
test('os ícones do aplicativo são os originais, não o R', () => {
  for (const [arq, soma] of Object.entries(ICONES)) assert.equal(createHash('sha256').update(fs.readFileSync(path.join(RAIZ, arq))).digest('hex'), soma, `${arq} mudou: só com ordem do dono`);
});
