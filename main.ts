// DanaKeluarga — penyerah make.fun (Node 22, pustaka standar saja).
//
// Situsnya ada di app/ (berkas statis biasa: HTML, CSS, dan JS tanpa langkah build),
// tangkapan layarnya ada di screenshots/. Program ini menyalin keduanya ke /output
// dan menulis /output/dossier.json, ringkasan yang dibaca juri (tangkapan layar,
// berkas dan byte saat pertama dimuat, dan sumbernya), memakai pustaka make.fun
// yang sudah divendor. vendor/makefun-frontend.ts jangan diubah: penilai menuntut
// dossier.json sama persis byte demi byte dengan yang ditulis salinan mereka.
//
// Menjalankan di luar wadah penilai: MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// Batas penilai (lihat gate.json rujukan): text_max_bytes membentuk byte yang
// dihitung; sisanya menolak entri yang akan ditolak penilai (lebih dari 4
// tangkapan layar atau satu melebihi 256 KiB; lebih dari 993 berkas dan
// direktori di app/ atau 16 MiB berkas app/).
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
