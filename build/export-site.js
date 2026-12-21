#!/usr/bin/env node
/* Copie dans out/ les seuls fichiers publics du site (pages, assets, robots, sitemap), pour l'hébergement
   (Vercel : buildCommand « node build/export-site.js », outputDirectory « out »).
   Sont exclus : build/, data/, docs/, sources/ (documents de travail non destinés au public). */
const fs = require('fs'), path = require('path');
const RACINE = path.join(__dirname, '..'), OUT = path.join(RACINE, 'out');
const EXCLUS = new Set(['build', 'data', 'docs', 'sources', 'out', 'api', 'node_modules', '.git', '.github', '.claude', '.vercel']);
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT);
let n = 0;
const copier = (src, dst) => {
  if (fs.statSync(src).isDirectory()) { fs.mkdirSync(dst, { recursive: true }); fs.readdirSync(src).forEach(f => copier(path.join(src, f), path.join(dst, f))); }
  else { fs.copyFileSync(src, dst); n++; }
};
for (const f of fs.readdirSync(RACINE)) {
  if (EXCLUS.has(f) || f.startsWith('.')) continue;
  const p = path.join(RACINE, f);
  if (fs.statSync(p).isDirectory() || /\.(html|txt|xml)$/.test(f)) copier(p, path.join(OUT, f));
}
console.log(`${n} fichiers copiés dans out/`);
