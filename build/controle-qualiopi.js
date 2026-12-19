#!/usr/bin/env node
/* Tableau de contrôle Qualiopi par formation (indicateurs 1 et 2 : information du public et indicateurs de résultats).
   Lit les données et la page générée de chaque fiche. Sortie : docs/controle-qualiopi.md et docs/controle-qualiopi.csv */
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const DF = require('../data/formations.json');
const RUB = ['public', 'prerequis', 'objectifs', 'programme', 'methodes', 'distance', 'formateur', 'evaluation', 'reconnaissance', 'acces', 'tarifs', 'handicap', 'indicateurs', 'contact', 'version', 'associees'];
const COL = [
  ['Public', f => !!f.public], ['Prérequis', f => f.prerequis.length > 0], ['Objectifs', f => f.objectifs.length > 0],
  ['Durée h/j', f => f.dureeHeures > 0 && f.dureeJours > 0], ['Programme', f => f.programme.length > 0], ['Durées séquences', f => f.programme.every(s => s.duree)],
  ['Modalité', f => f.modalites.length > 0], ['Méthodes', f => f.methodes.items.length > 0 || !!f.methodes.intro], ['Formateur', f => !!f.formateur],
  ['Évaluation', () => true], ['Délai d’accès', () => false], ['Tarif', f => f.intraSeulement || f.tarifInterHT != null], ['Dates', f => f.intraSeulement || f.sessions.length > 0],
  ['Effectif', f => f.effectifMin != null && f.effectifMax != null], ['Accessibilité', () => true], ['Contact', () => true], ['Indicateurs', () => true], ['Date MAJ', f => !!f.miseAJour], ['PDF', f => fs.existsSync(path.join(R, 'assets/pdf', `ESME-EE_Fiche-programme_${f.ref.replace(/\s+/g, '-')}.pdf`))],
];
const lignes = DF.formations.map(f => {
  const html = fs.readFileSync(path.join(R, 'formations', f.domaine, f.slug, 'index.html'), 'utf8');
  const rub = RUB.filter(id => html.includes(`id="${id}"`)).length;
  const nbTbc = (html.match(/class="tbc"/g) || []).length;
  const non = /Formation non certifiante\. Une attestation de fin de formation et un certificat de réalisation sont remis\./.test(html) && /Formation non éligible au CPF/.test(html);
  return { f, rub, nbTbc, non, c: COL.map(([, t]) => t(f)) };
});
const ok = b => b ? '✓' : '✗';
let md = `# Contrôle Qualiopi par formation\n\nGénéré le ${new Date().toISOString().slice(0, 10)} par build/controle-qualiopi.js. ${DF.formations.length} fiches.\n\n`;
md += `Référentiel national qualité, indicateur 1 (information du public sur les prestations, délais d’accès, résultats) et indicateur 2 (indicateurs de résultats). Indicateur 3 non applicable (formations non certifiantes). Organisme non CFA : pas d’exigence CFA.\n\n`;
md += `Légende : ✓ renseigné ; ✗ manquant (affiché « [À COMPLÉTER] » sur la fiche). « Évaluation », « Accessibilité », « Contact », « Indicateurs » sont des textes communs de l’organisme ; les éléments propres à chaque formation (format de l’évaluation finale, nom du contact) restent à compléter.\n\n`;
md += `| Réf. | Rubriques (16) | Mention non certifiante + CPF | ${COL.map(c => c[0]).join(' | ')} | [À COMPLÉTER] |\n|${'---|'.repeat(COL.length + 4)}\n`;
md += lignes.map(l => `| ${l.f.ref} | ${l.rub}/16 | ${ok(l.non)} | ${l.c.map(ok).join(' | ')} | ${l.nbTbc} |`).join('\n') + '\n';
const tot = COL.map(([n], i) => `- ${n} : ${lignes.filter(l => l.c[i]).length}/${lignes.length}`).join('\n');
md += `\n## Synthèse\n\n- Fiches avec les 16 rubriques : ${lignes.filter(l => l.rub === 16).length}/${lignes.length}\n- Mention « non certifiante » et « non éligible au CPF » : ${lignes.filter(l => l.non).length}/${lignes.length}\n${tot}\n`;
fs.writeFileSync(path.join(R, 'docs/controle-qualiopi.md'), md);
fs.writeFileSync(path.join(R, 'docs/controle-qualiopi.csv'), ['Ref;Rubriques;Mention;' + COL.map(c => c[0]).join(';') + ';A_completer', ...lignes.map(l => `${l.f.ref};${l.rub};${l.non ? 1 : 0};${l.c.map(x => x ? 1 : 0).join(';')};${l.nbTbc}`)].join('\n') + '\n');
console.log(md.split('## Synthèse')[1]);
