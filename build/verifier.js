#!/usr/bin/env node
/* Contrôles automatiques des pages générées : node build/verifier.js
   Identifiants en double, images sans alt, champs sans étiquette, JSON-LD invalide, titres et descriptions, mots interdits. */
const fs = require('fs'), path = require('path');
const RACINE = path.join(__dirname, '..');
const pages = [];
(function parcourir(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (['node_modules', '.git', 'assets', 'docs', 'build', 'data', 'sources'].includes(f)) continue;
  if (fs.statSync(p).isDirectory()) parcourir(p); else if (f === 'index.html') pages.push(p); } })(RACINE);
const INTERDIT = /\b(certifiante?s?|diplômante?s?|éligibles? (au )?CPF|RNCP|digital)\b/gi;
const TOLERES = /non certifiante|ne sont pas certifiantes|non éligible au CPF|sont-elles certifiantes|parcours certifiants|Formation certifiante ou non|formations certifiantes|certifiante ou non/i;
let problemes = 0;
for (const p of pages) {
  const h = fs.readFileSync(p, 'utf8'), rel = '/' + path.relative(RACINE, path.dirname(p)) + '/';
  const err = [];
  const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]); const dbl = ids.filter((x, i) => ids.indexOf(x) !== i); if (dbl.length) err.push('id en double : ' + [...new Set(dbl)].join(', '));
  if (/<img(?![^>]*\salt=)[^>]*>/.test(h)) err.push('image sans alt');
  for (const m of h.matchAll(/<(input|select|textarea)\b[^>]*\bid="([^"]+)"[^>]*>/g)) { if (/type="(hidden|radio)"/.test(m[0]) || /aria-hidden/.test(m[0])) continue; if (!h.includes(`for="${m[2]}"`)) err.push('champ sans label : ' + m[2]); }
  for (const m of h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) { try { JSON.parse(m[1]); } catch { err.push('JSON-LD invalide'); } }
  const t = (h.match(/<title>(.*?)<\/title>/) || [])[1] || ''; if (!t || t.length > 120) err.push('title absent ou trop long (' + t.length + ')');
  const d = (h.match(/<meta name="description" content="(.*?)"/) || [])[1] || ''; if (d.length < 50 || d.length > 165) err.push('description de ' + d.length + ' caractères');
  if ((h.match(/<h1[\s>]/g) || []).length !== 1) err.push('nombre de h1 ≠ 1');
  const texte = h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  for (const m of texte.matchAll(INTERDIT)) { const ctx = texte.slice(Math.max(0, m.index - 40), m.index + 40); if (!TOLERES.test(ctx)) err.push('mot à vérifier : « …' + ctx.replace(/\s+/g, ' ').trim() + '… »'); }
  console.log((err.length ? '✗ ' : '✓ ') + rel + (err.length ? '\n   ' + err.join('\n   ') : ''));
  problemes += err.length;
}
console.log(`\n${pages.length} pages, ${problemes} problème(s).`);
process.exit(problemes ? 1 : 0);
