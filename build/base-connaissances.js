/* Base de connaissances du futur chatbot.
   1. Génère docs/base-connaissances/formations.md à partir de data/formations.json (source unique du catalogue).
   2. Compile tous les fichiers .md du dossier en docs/base-connaissances/base-connaissances.json :
      un morceau par section « ## », avec le fichier, le titre et les sources, prêt à être indexé.
   3. Contrôle : aucune formulation interdite à propos de nos formations, aucune adresse e-mail nominative.
   Usage : node build/base-connaissances.js */
'use strict';
const fs = require('fs');
const path = require('path');

const RACINE = path.join(__dirname, '..');
const DOSSIER = path.join(RACINE, 'docs/base-connaissances');
const DF = JSON.parse(fs.readFileSync(path.join(RACINE, 'data/formations.json'), 'utf8'));
const FP = JSON.parse(fs.readFileSync(path.join(RACINE, 'data/fiches-programmes-pdf.json'), 'utf8'));
const SITE = 'https://esme-formation.vercel.app/';
const auj = new Date().toISOString().slice(0, 10);

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const date = d => { const [a, m, j] = d.split('-'); return `${+j} ${MOIS[+m - 1]} ${a}`; };
const eur = n => new Intl.NumberFormat('fr-FR').format(n).replace(/\u202f/g, ' ') + ' € HT';
const liste = v => (Array.isArray(v) ? v : v ? [v] : []).map(x => typeof x === 'string' ? x : [x.titre && x.titre.charAt(0) + x.titre.slice(1).toLowerCase(), (x.items || []).join(' ')].filter(Boolean).join(' : ')).filter(Boolean);
const phrase = t => { t = String(t || '').trim().replace(/[.\s]+$/, ''); return t ? t + '.' : ''; };
const urlFiche = f => `${SITE}formations/${f.domaine}/${f.slug}/`;

/* 1. formations.md */
function formationsMd() {
  const out = ['# Les formations du catalogue', '', `Sources : data/formations.json (catalogue 2027, données du site), généré le ${auj}.`, '',
    '## Vue d’ensemble', '',
    `- ${DF.formations.length} formations courtes, réparties en ${DF.domaines.length} domaines : ${DF.domaines.map(d => `${d.nom} (${DF.formations.filter(f => f.domaine === d.id).length})`).join(', ')}. [Catalogue]`,
    '- Formats possibles : inter-entreprises (sessions du calendrier), intra-entreprise (pour les salariés d’une même entreprise, tarif sur devis) et sur-mesure. [Catalogue]',
    '- Les formations ne sont pas certifiantes : elles ne délivrent ni diplôme ni certification et ne sont pas éligibles au CPF. [Site]', ''];
  for (const d of DF.domaines) {
    out.push(`## Domaine : ${d.nom}`, '', `Sous-domaines : ${(d.sous || []).join(', ')}.`, '');
    for (const f of DF.formations.filter(x => x.domaine === d.id)) {
      const futures = (f.sessions || []).filter(s => s.debut >= auj);
      out.push(`### ${f.ref} · ${f.titre}`, '',
        `- Durée : ${f.dureeTexte || 'non précisée'}. Modalités : ${(f.modalites || []).join(', ') || 'non précisées'}. [Catalogue]`,
        `- Public : ${phrase(f.public) || 'non précisé.'} [Catalogue]`,
        `- Prérequis : ${phrase(liste(f.prerequis).join(' ')) || 'non précisés.'} [Catalogue]`,
        `- Objectif : ${phrase(f.objectifGeneral || f.accroche)} [Catalogue]`,
        ...(liste(f.objectifs).length ? [`- Objectifs pédagogiques : ${liste(f.objectifs).join(' ')} [Catalogue]`] : []),
        ...(liste(f.programme).length ? [`- Programme : ${liste(f.programme).map(phrase).join(' ')} [Catalogue]`] : []),
        ...(FP.fiches[f.ref] && FP.fiches[f.ref].evaluation ? [`- Évaluation : ${FP.fiches[f.ref].evaluation} [Fiche programme]`] : []),
        ...(FP.fiches[f.ref] && FP.fiches[f.ref].ressources ? [`- Les participants reçoivent : ${FP.fiches[f.ref].ressources.join(' ; ')}. [Fiche programme]`] : []),
        ...(FP.fiches[f.ref] ? [`- Délai d’accès : ${FP._meta.delaiAcces}. [Fiche programme]`] : []),
        `- Tarif inter : ${f.tarifInterHT != null ? eur(f.tarifInterHT) + ' par participant' : 'sur demande'}. Intra : sur devis. [Catalogue]`,
        `- Prochaines sessions inter : ${futures.length ? futures.map(s => `${date(s.debut)}${s.fin && s.fin !== s.debut ? ' au ' + date(s.fin) : ''} à ${s.ville}`).join(' ; ') : 'aucune programmée, possible en intra sur demande'}. [Catalogue]`,
        `- Formats : ${(f.dispositifs || []).join(', ')}. Fiche : ${urlFiche(f)}`, '');
    }
  }
  fs.writeFileSync(path.join(DOSSIER, 'formations.md'), out.join('\n'));
}

/* 2. Compilation en JSON */
function compiler() {
  const fichiers = fs.readdirSync(DOSSIER).filter(n => n.endsWith('.md') && n !== 'README.md').sort();
  const morceaux = [];
  for (const n of fichiers) {
    const txt = fs.readFileSync(path.join(DOSSIER, n), 'utf8');
    const titre = (txt.match(/^# (.+)$/m) || [, n])[1];
    const sources = (txt.match(/^Sources ?: (.+)$/m) || [, ''])[1];
    const sections = txt.split(/^## /m).slice(1);
    for (const s of sections) {
      const [tete, ...reste] = s.split('\n');
      if (/^(Points à valider|Écarts avec le site)/i.test(tete)) continue; // notes internes : jamais envoyées au chatbot
      const corps = reste.join('\n').trim();
      if (!corps) continue;
      /* Une sous-section « ### » (une formation) = un morceau, avec le contexte de sa section */
      const sous = corps.split(/^### /m);
      const intro = sous.shift().trim();
      if (intro) morceaux.push({ id: `${n.replace(/\.md$/, '')}#${morceaux.length + 1}`, fichier: n, theme: titre, section: tete.trim(), texte: intro, sources });
      for (const ss of sous) {
        const [t2, ...r2] = ss.split('\n');
        morceaux.push({ id: `${n.replace(/\.md$/, '')}#${morceaux.length + 1}`, fichier: n, theme: titre, section: `${tete.trim()} > ${t2.trim()}`, texte: r2.join('\n').trim(), sources });
      }
    }
  }
  const base = { _meta: { genere: auj, morceaux: morceaux.length, fichiers, regles: [
    'Répondre uniquement à partir de ces morceaux ; sinon proposer un échange avec un conseiller.',
    'Nos formations ne sont pas certifiantes et ne sont pas éligibles au CPF.',
    'Qualiopi certifie l’organisme, pas les formations.',
    'Aucune promesse d’embauche, de prise en charge ou de financement garanti.'] }, morceaux };
  fs.writeFileSync(path.join(DOSSIER, 'base-connaissances.json'), JSON.stringify(base, null, 1));
  return base;
}

/* 3. Contrôles */
function controler(base) {
  const problemes = [];
  const interdit = /(certifiante?s?|diplômante?s?|éligibles? (au )?CPF|RNCP|\bRS\b)/i;
  const negation = /(ne rendent pas|ne sont pas|n’est pas|n'est pas|ni |pas éligibles?|non certifiante|ne délivrent|aucune? )/i;
  for (const m of base.morceaux) {
    for (const ligne of m.texte.split('\n')) {
      if (interdit.test(ligne) && !negation.test(ligne) && !/ne sont pas éligibles/i.test(m.section)) problemes.push(`${m.id} : formulation à vérifier : ${ligne.slice(0, 160)}`);
      const mail = (ligne.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) || []);
      for (const e of mail) if (!/^executive-education@esme\.fr$/i.test(e)) problemes.push(`${m.id} : adresse e-mail à retirer : ${e}`);
    }
  }
  return problemes;
}

formationsMd();
const base = compiler();
const pb = controler(base);
console.log(`${base.morceaux.length} morceaux, ${base._meta.fichiers.length} fichiers. ${pb.length} point(s) de contrôle.`);
pb.forEach(p => console.log(' - ' + p));
process.exitCode = pb.length ? 1 : 0;
