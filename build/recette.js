#!/usr/bin/env node
/* Recette de l'étape 4 : node build/recette.js (le serveur build/serve.js doit tourner sur le port 8080)
   Contrôles : nombre de fiches, liens et ancres, filtres, mobile (375 et 768 px), accessibilité (axe-core),
   simulateur par l'interface. Résultat : docs/etape-4-recette.md et docs/etape-4-simulateur.md.
   Option : AXE=/chemin/vers/axe.min.js pour l'audit d'accessibilité automatique. */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RACINE = path.join(__dirname, '..');
const BASE = 'http://localhost:8080';
const DF = require('../data/formations.json');
const F = DF.formations;
const lignes = [], ok = (c, t) => { lignes.push(`- ${c ? '✅' : '❌'} ${t}`); if (!c) echecs++; return c; };
let echecs = 0, alertes = 0;
const attention = t => { lignes.push(`- ⚠️ ${t}`); alertes++; };
const sortie = [];

// ---------- Inventaire des pages ----------
const pages = [];
(function parcourir(dir) {
  for (const n of fs.readdirSync(dir)) {
    const p = path.join(dir, n);
    if (['node_modules', '.git', 'build', 'data', 'docs', 'sources', 'assets'].includes(n) && dir === RACINE) continue;
    if (fs.statSync(p).isDirectory()) parcourir(p);
    else if (n === 'index.html') pages.push('/' + path.relative(RACINE, dir).split(path.sep).join('/') + (dir === RACINE ? '' : '/'));
  }
})(RACINE);
pages.sort();
const html = u => fs.readFileSync(path.join(RACINE, u, 'index.html'), 'utf8');

// ---------- 1. Fiches ----------
sortie.push('## 1. Fiches formation\n');
const urlFiche = f => `/formations/${f.domaine}/${f.slug}/`;
const fiches = F.map(urlFiche);
ok(F.length === 48, `${F.length} formations dans data/formations.json (catalogue : 48)`);
ok(fiches.every(u => pages.includes(u)), `${fiches.filter(u => pages.includes(u)).length}/48 pages de fiche générées`);
ok(new Set(F.map(f => f.ref)).size === 48 && new Set(fiches).size === 48, 'Références et URL uniques');
const pdfs = F.filter(f => fs.existsSync(path.join(RACINE, 'assets/pdf', `ESME-EE_Fiche-programme_${f.ref.replace(/\s+/g, '-')}.pdf`)) || fs.existsSync(path.join(RACINE, 'assets/pdf', `ESME-EE_Fiche-programme_${f.ref.replace(/\s+/g, '')}.pdf`)));
ok(pdfs.length === 48, `${pdfs.length}/48 fiches PDF présentes`);
const sitemap = fs.readFileSync(path.join(RACINE, 'sitemap.xml'), 'utf8');
ok(fiches.every(u => sitemap.includes(u)), `${fiches.filter(u => sitemap.includes(u)).length}/48 fiches dans le sitemap`);
const cartes = (html('formations').match(/data-formation /g) || []).length;
ok(cartes === 48, `${cartes} cartes sur /formations/`);
const doms = [...new Set(F.map(f => f.domaine))];
for (const d of doms) {
  const n = (html('formations/' + d).match(/data-formation /g) || []).length, att = F.filter(f => f.domaine === d).length;
  ok(n === att, `Domaine ${d} : ${n} cartes pour ${att} formations`);
}
const SECTIONS = ['Objectifs', 'Public', 'Prérequis', 'Programme', 'Méthodes', 'Modalités d’évaluation', 'Accessibilité', 'Tarifs', 'Financement', 'Reconnaissance', 'Indicateurs'];
let sectionsOk = 0, mentionsOk = 0, jsonld = 0;
for (const u of fiches) {
  const h = html(u.slice(1));
  const n = (h.match(/<section[^>]*class="[^"]*section-fiche/g) || []).length || (h.match(/<h2[^>]*id="t-/g) || []).length;
  if (n >= 16) sectionsOk++;
  if (/Formation non certifiante\. Une attestation de fin de formation et un certificat de réalisation sont remis\./.test(h) && /Formation non éligible au CPF/.test(h) && /Formation nouvelle, indicateurs publiés à l’issue des premières sessions|Formation nouvelle, indicateurs publiés à l'issue des premières sessions/.test(h)) mentionsOk++;
  if (/"@type":\s*"Course"/.test(h)) jsonld++;
}
ok(sectionsOk === 48, `${sectionsOk}/48 fiches avec 16 sections (détail par section : docs/controle-qualiopi.md)`);
ok(mentionsOk === 48, `${mentionsOk}/48 fiches avec les 3 mentions imposées (non certifiante, non éligible au CPF, indicateurs)`);
ok(jsonld === 48, `${jsonld}/48 fiches avec JSON-LD Course`);
sortie.push(...lignes.splice(0), '');

// ---------- 2. Liens et ancres ----------
sortie.push('## 2. Liens internes, ancres et ressources\n');
const ids = {}; const idsDe = u => ids[u] || (ids[u] = new Set([...html(u.slice(1)).matchAll(/\sid="([^"]+)"/g)].map(m => m[1])));
let nLiens = 0; const casses = [], ancres = [], externes = {};
for (const u of pages) {
  const h = html(u.slice(1));
  for (const m of h.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    let l = m[1].replace(/&amp;/g, '&');
    if (/^(mailto:|tel:|data:|javascript:)/.test(l)) continue;
    if (/^https?:/.test(l)) { const hote = new URL(l).host; externes[hote] = (externes[hote] || 0) + 1; continue; }
    nLiens++;
    const [chemin0, frag] = l.split('#'); const chemin = chemin0.split('?')[0] || u;
    const abs = chemin.startsWith('/') ? chemin : path.posix.join(u, chemin);
    const fichier = path.join(RACINE, abs);
    const existe = fs.existsSync(fichier) && (fs.statSync(fichier).isFile() || fs.existsSync(path.join(fichier, 'index.html')));
    if (!existe) { casses.push(`${u} → ${l}`); continue; }
    if (frag && (abs.endsWith('/') || abs.endsWith('.html')) && !idsDe(abs.endsWith('/') ? abs : abs.replace(/index\.html$/, '')).has(decodeURIComponent(frag))) ancres.push(`${u} → ${l}`);
  }
}
ok(casses.length === 0, `${nLiens} liens et ressources internes vérifiés sur ${pages.length} pages : ${casses.length} cassé(s)`);
casses.slice(0, 20).forEach(c => sortie.push('  - ' + c));
ok(ancres.length === 0, `Ancres (#…) : ${ancres.length} cible(s) introuvable(s)`);
ancres.slice(0, 20).forEach(c => sortie.push('  - ' + c));
const horsIndex = fs.readFileSync(path.join(RACINE, 'docs/pages-hors-sitemap.txt'), 'utf8').split('\n').filter(Boolean).map(l => l.replace(/^\/+/, '/').replace(/([^/])$/, '$1/'));
const manquantes = pages.filter(u => !horsIndex.includes(u) && !sitemap.includes(u === '/' ? '/</loc>' : u + '</loc>'));
ok(!manquantes.length, `Sitemap : ${sitemap.match(/<loc>/g).length} URL ; ${horsIndex.length} pages volontairement exclues (404 et articles en brouillon) ; ${manquantes.length} page indexable absente ${manquantes.join(', ')}`);
sortie.push(...lignes.splice(0));
sortie.push('', 'Domaines externes cités (nombre de liens) : ' + Object.entries(externes).sort((a, b) => b[1] - a[1]).map(([h, n]) => `${h} (${n})`).join(', '), '');

(async () => {
  const navigateur = await chromium.launch();

  // ---------- 3. Filtres ----------
  sortie.push('## 3. Filtres du catalogue (/formations/)\n');
  const p = await navigateur.newPage();
  await p.goto(BASE + '/formations/');
  const compte = async () => p.locator('[data-formation]:not([hidden])').count();
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const villes = f => [...new Set(f.sessions.map(s => s.ville))];
  const moisDe = f => [...new Set(f.sessions.map(s => s.debut.slice(0, 7)))];
  const duree = f => f.dureeHeures <= 7 ? 'courte' : f.dureeHeures <= 21 ? 'moyenne' : 'longue';
  const ATT = {
    domaine: v => F.filter(f => f.domaine === v).length,
    sous: v => F.filter(f => f.sousDomaine === v).length,
    niveau: v => F.filter(f => f.niveau === v).length,
    duree: v => F.filter(f => duree(f) === v).length,
    modalite: v => F.filter(f => f.modalites.some(m => norm(m).includes(norm(v)))).length,
    ville: v => F.filter(f => villes(f).includes(v)).length,
    mois: v => F.filter(f => moisDe(f).includes(v)).length,
    dispositif: v => F.filter(f => f.dispositifs.includes(v)).length,
  };
  const tableau = ['| Filtre | Valeur | Affiché | Attendu (calculé depuis les données) | |', '|---|---|---|---|---|'];
  let nTests = 0, nKo = 0;
  for (const nom of Object.keys(ATT)) {
    const valeurs = await p.$$eval(`select[name="${nom}"] option`, os => os.map(o => o.value).filter(Boolean));
    for (const v of valeurs) {
      await p.click('[data-reinitialiser]');
      await p.selectOption(`select[name="${nom}"]`, v);
      const n = await compte(), a = ATT[nom](v); nTests++;
      if (n !== a) nKo++;
      tableau.push(`| ${nom} | ${v} | ${n} | ${a} | ${n === a ? '✅' : '❌'} |`);
    }
  }
  // Mot-clé, combinaison, réinitialisation, URL, message « aucun résultat »
  const motCle = async (q) => { await p.click('[data-reinitialiser]'); await p.fill('[data-filtres] input[name="q"]', q); return compte(); };
  const qPV = await motCle('photovolta'), attPV = F.filter(f => norm(f.ref + ' ' + f.titre + ' ' + f.public + ' ' + f.sousDomaine).includes('photovolta')).length;
  nTests++; if (qPV !== attPV) nKo++; tableau.push(`| mot-clé | photovolta | ${qPV} | ${attPV} | ${qPV === attPV ? '✅' : '❌'} |`);
  const qCyb = await motCle('CYB'), attCyb = F.filter(f => norm(f.ref + ' ' + f.titre + ' ' + f.public + ' ' + f.sousDomaine).includes('cyb')).length;
  nTests++; if (qCyb !== attCyb) nKo++; tableau.push(`| mot-clé | CYB | ${qCyb} | ${attCyb} | ${qCyb === attCyb ? '✅' : '❌'} |`);
  await p.click('[data-reinitialiser]'); await p.selectOption('select[name="domaine"]', 'numerique'); await p.selectOption('select[name="ville"]', 'Lyon');
  const comb = await compte(), attComb = F.filter(f => f.domaine === 'numerique' && villes(f).includes('Lyon')).length;
  nTests++; if (comb !== attComb) nKo++; tableau.push(`| combinaison | numérique + Lyon | ${comb} | ${attComb} | ${comb === attComb ? '✅' : '❌'} |`);
  await p.fill('[data-filtres] input[name="q"]', 'zzzz'); const vide = await p.locator('.aucun-resultat').isVisible();
  nTests++; if (!vide) nKo++; tableau.push(`| aucun résultat | zzzz | message ${vide ? 'affiché' : 'absent'} | message affiché | ${vide ? '✅' : '❌'} |`);
  await p.click('[data-reinitialiser]'); const tout = await compte();
  nTests++; if (tout !== 48) nKo++; tableau.push(`| réinitialiser | — | ${tout} | 48 | ${tout === 48 ? '✅' : '❌'} |`);
  await p.goto(BASE + '/formations/?domaine=industrie&mois=2027-03'); const viaUrl = await compte(), attUrl = F.filter(f => f.domaine === 'industrie' && moisDe(f).includes('2027-03')).length;
  nTests++; if (viaUrl !== attUrl) nKo++; tableau.push(`| URL | ?domaine=industrie&mois=2027-03 | ${viaUrl} | ${attUrl} | ${viaUrl === attUrl ? '✅' : '❌'} |`);
  // Pages domaine, calendrier, blog
  for (const d of doms) {
    await p.goto(BASE + `/formations/${d}/`); const n0 = await compte();
    const sous = await p.$$eval('select[name="sous"] option', os => os.map(o => o.value).filter(Boolean)).catch(() => []);
    let okSous = true; for (const s of sous) { await p.selectOption('select[name="sous"]', s); if (await compte() !== F.filter(f => f.domaine === d && f.sousDomaine === s).length) okSous = false; }
    nTests++; if (!okSous || n0 !== ATT.domaine(d)) nKo++;
    tableau.push(`| page domaine | ${d} (${sous.length} sous-domaines) | ${n0} | ${ATT.domaine(d)} | ${okSous && n0 === ATT.domaine(d) ? '✅' : '❌'} |`);
  }
  await p.goto(BASE + '/formations/calendrier/'); const nSess = await compte(), attSess = F.reduce((s, f) => s + f.sessions.length, 0);
  nTests++; if (nSess !== attSess) nKo++; tableau.push(`| calendrier | toutes sessions | ${nSess} | ${attSess} | ${nSess === attSess ? '✅' : '❌'} |`);
  ok(nKo === 0, `${nTests} combinaisons de filtres testées dans le navigateur : ${nKo} écart(s)`);
  if (F.filter(f => f.niveau).length < 48) attention(`Filtre « niveau » : ${F.filter(f => f.niveau).length} formation(s) sur 48 ont un niveau dans le catalogue. Le filtre fonctionne mais reste peu utile : niveau à compléter (affiché [À COMPLÉTER] sur les fiches)`);
  sortie.push(...lignes.splice(0), '', ...tableau, '');

  // ---------- 4. Mobile et tablette ----------
  sortie.push('## 4. Affichage mobile (375 px) et tablette (768 px)\n');
  const pb = { debord: [], js: [], img: [], statut: [], cibles: [] };
  for (const largeur of [375, 768]) {
    const ctx = await navigateur.newContext({ viewport: { width: largeur, height: 800 } });
    const m = await ctx.newPage(); let courante = '';
    m.on('pageerror', e => pb.js.push(`${largeur}px ${courante} : ${e.message}`));
    for (const u of pages) {
      courante = u;
      const r = await m.goto(BASE + u, { waitUntil: 'load' });
      if (r.status() !== 200) pb.statut.push(`${u} : ${r.status()}`);
      const res = await m.evaluate(() => ({
        debord: document.documentElement.scrollWidth > window.innerWidth + 1,
        img: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src),
        petites: [...document.querySelectorAll('a.btn, button, input[type=submit]')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.height < 24 || b.width < 24); }).length,
      }));
      if (res.debord) pb.debord.push(`${largeur}px ${u}`);
      if (res.img.length) pb.img.push(`${u} : ${res.img.join(', ')}`);
      if (largeur === 375 && res.petites) pb.cibles.push(`${u} (${res.petites})`);
    }
    await ctx.close();
  }
  ok(!pb.statut.length, `${pages.length} pages × 2 largeurs chargées en HTTP 200`);
  ok(!pb.debord.length, `Débordement horizontal : ${pb.debord.length} ${pb.debord.length ? '(' + pb.debord.join(', ') + ')' : ''}`);
  ok(!pb.js.length, `Erreurs JavaScript : ${pb.js.length} ${pb.js.slice(0, 5).join(' | ')}`);
  ok(!pb.img.length, `Images non chargées : ${pb.img.length}`);
  ok(!pb.cibles.length, `Boutons de moins de 24 × 24 px (WCAG 2.2, 2.5.8) à 375 px : ${pb.cibles.length ? pb.cibles.slice(0, 10).join(', ') : 0}`);
  // Menu mobile au clavier
  {
    const ctx = await navigateur.newContext({ viewport: { width: 375, height: 800 } }); const m = await ctx.newPage();
    await m.goto(BASE + '/');
    await m.focus('.bouton-menu[aria-controls]'); await m.keyboard.press('Enter'); await m.waitForTimeout(400);
    const ouvert = await m.getAttribute('.bouton-menu[aria-controls]', 'aria-expanded');
    const focusDedans = await m.evaluate(() => !!document.activeElement.closest('#navigation'));
    await m.keyboard.press('Escape'); await m.waitForTimeout(300);
    const retour = await m.evaluate(() => document.activeElement.matches('.bouton-menu[aria-controls]'));
    ok(ouvert === 'true' && focusDedans && retour, `Menu mobile au clavier : ouverture (${ouvert}), focus dans le menu (${focusDedans}), Échap rend le focus au bouton (${retour})`);
    await m.screenshot({ path: path.join(RACINE, 'docs/captures/mobile-accueil.png'), fullPage: false });
    await m.goto(BASE + fiches[F.findIndex(f => f.ref === 'IA 200')]);
    await m.screenshot({ path: path.join(RACINE, 'docs/captures/mobile-fiche-ia200.png'), fullPage: false });
    await m.goto(BASE + '/formations/'); await m.screenshot({ path: path.join(RACINE, 'docs/captures/mobile-catalogue.png'), fullPage: false });
    await ctx.close();
  }
  sortie.push(...lignes.splice(0), '', 'Captures : docs/captures/mobile-accueil.png, mobile-fiche-ia200.png, mobile-catalogue.png', '');

  // ---------- 5. Accessibilité automatique ----------
  if (process.env.AXE) {
    sortie.push('## 5. Accessibilité : audit automatique axe-core (WCAG 2.1/2.2 A et AA)\n');
    const src = fs.readFileSync(process.env.AXE, 'utf8');
    const a = await navigateur.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' }); // contenu entièrement affiché (sans animation d’apparition)
    const parRegle = {};
    for (const u of pages) {
      await a.goto(BASE + u);
      await a.addScriptTag({ content: src });
      const r = await a.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map(v => ({ id: v.id, impact: v.impact, aide: v.help, n: v.nodes.length, cible: v.nodes[0] && v.nodes[0].target.join(' ') })));
      for (const v of r) { const e = parRegle[v.id] || (parRegle[v.id] = { ...v, pages: [], total: 0 }); e.pages.push(u); e.total += v.n; }
    }
    const regles = Object.values(parRegle);
    ok(!regles.length, `${pages.length} pages auditées : ${regles.length} règle(s) en échec`);
    sortie.push(...lignes.splice(0));
    regles.forEach(v => sortie.push(`  - ${v.id} (${v.impact}) : ${v.aide}. ${v.total} élément(s) sur ${v.pages.length} page(s), ex. ${v.pages[0]} → \`${v.cible}\``));
    sortie.push('', 'Un audit automatique ne détecte qu’une partie des critères RGAA : un audit manuel reste nécessaire avant toute déclaration de conformité.', '');
    fs.writeFileSync(path.join(__dirname, '.axe.json'), JSON.stringify(regles, null, 1));
  }

  // ---------- 6. Simulateur par l'interface ----------
  const CAS = [
    ['Entreprise < 11 salariés, OPCO non connu, IA 200 × 1', { profil: 'entreprise', effectif: 'moins-11', opco: 'nsp', recrutement: 'non' }, 'IA 200', 'inter', 1],
    ['Entreprise 11-49 salariés chez AKTO, IA 200 × 2', { profil: 'entreprise', effectif: '11-49', opco: 'akto', recrutement: 'non' }, 'IA 200', 'inter', 2],
    ['Entreprise < 11 salariés chez OPCO Santé, PROJ 100 × 1', { profil: 'entreprise', effectif: 'moins-11', opco: 'sante', recrutement: 'non' }, 'PROJ 100', 'inter', 1],
    ['Entreprise 50 salariés et plus, OPCO2i, CYB 300 × 10', { profil: 'entreprise', effectif: '50-plus', opco: 'opco2i', recrutement: 'non' }, 'CYB 300', 'inter', 10],
    ['Entreprise 11-49 qui recrute un demandeur d’emploi (POEI), PV 100', { profil: 'entreprise', effectif: '11-49', opco: 'construction', recrutement: 'oui', recruteDE: 'oui' }, 'PV 100', 'inter', 1],
    ['Entreprise, format intra, IA 200 × 8', { profil: 'entreprise', effectif: '11-49', opco: 'nsp', recrutement: 'non' }, 'IA 200', 'intra', 8],
    ['Entreprise, formation intra seulement (LEAD 100)', { profil: 'entreprise', effectif: 'moins-11', opco: 'nsp', recrutement: 'non' }, 'LEAD 100', 'inter', 3],
    ['Salarié', { profil: 'salarie' }, 'LEAD 200', 'inter', 1],
    ['Demandeur d’emploi inscrit avec promesse d’embauche', { profil: 'demandeur', inscritFT: 'oui', promesse: 'oui' }, 'PV 100', 'inter', 1],
    ['Demandeur d’emploi inscrit sans employeur', { profil: 'demandeur', inscritFT: 'oui', promesse: 'non' }, 'PV 100', 'inter', 1],
    ['Demandeur d’emploi non inscrit', { profil: 'demandeur', inscritFT: 'non', promesse: 'non' }, 'SOFT 110', 'inter', 1],
    ['Indépendant, profession libérale (FIF PL)', { profil: 'independant', fonds: 'fifpl' }, 'STRA 300', 'inter', 1],
    ['Artisan (FAFCEA), formation de 3 h 30 (IA 300)', { profil: 'independant', fonds: 'fafcea' }, 'IA 300', 'inter', 1],
    ['Particulier', { profil: 'particulier' }, 'IA 100', 'inter', 1],
  ];
  const s = await navigateur.newPage({ viewport: { width: 1280, height: 900 } });
  const errsSim = []; s.on('pageerror', e => errsSim.push(e.message));
  const md = ['# Étape 4 : simulateur testé par l’interface', '', `${CAS.length} cas saisis dans le navigateur, comme un visiteur (page /financement/simulateur/). Aucun barème OPCO 2027 n’étant publié, aucun montant de prise en charge n’est calculé : c’est le comportement attendu.`, '', 'Contrôles sur chaque cas : résultat affiché sans coordonnées demandées, mention légale complète, CPF / PTP / VAE jamais proposés et expliqués, aucun mot interdit, aucun montant non vérifié.', ''];
  const MENTION = 'Simulation indicative et non contractuelle. Seul l’accord de l’organisme financeur fait foi. La demande doit être faite avant le début de la formation.';
  let simKo = 0; const t0 = Date.now();
  for (const [nom, rep, ref, format, part] of CAS) {
    await s.goto(BASE + '/financement/simulateur/');
    const vis = q => s.locator('.etape-sim:not([hidden]) ' + q);
    await vis(`input[name=profil][value="${rep.profil}"]`).check(); await vis('[data-suivant]').click();
    for (const [k, v] of Object.entries(rep)) {
      if (k === 'profil') continue;
      if (k === 'opco' || k === 'fonds') await s.selectOption(k === 'opco' ? '#sim-opco' : '#sim-fonds', v);
      else await vis(`input[name=${k}][value="${v}"]`).check();
    }
    await vis('[data-suivant]').click();
    await s.selectOption('#sim-formation', ref);
    await vis(`input[name=format][value=${format}]`).check().catch(() => {});
    await s.fill('#sim-part', String(part)).catch(() => {});
    await vis('[data-suivant]').click();
    await s.waitForSelector('#resultat .montants', { timeout: 5000 });
    const res = await s.evaluate(() => {
      const r = document.querySelector('#resultat');
      const v = [...r.querySelectorAll('.montant')].map(m => [m.querySelector('.libelle').innerText, m.querySelector('.valeur').innerText + (m.querySelector('.detail') ? ' (' + m.querySelector('.detail').innerText + ')' : '')]);
      return { texte: r.innerText, montants: v, pistes: [...r.querySelectorAll('.piste:not(.piste--non) h4')].map(h => h.innerText.replace(/\n/g, ' ')),
        alertes: [...r.querySelectorAll('.alerte li')].map(l => l.innerText), champsContact: !!document.querySelector('.etape-sim:not([hidden]) input[type=email]:not(dialog input)') };
    });
    const pec = res.montants.find(m => /Prise en charge/.test(m[0]))[1];
    const c = {
      'mention': res.texte.includes(MENTION),
      'CPF expliqué': /CPF/.test(res.texte) && /VAE/.test(res.texte),
      'CPF non proposé': !res.pistes.some(t => /CPF|VAE|transition/i.test(t)),
      'mots interdits': !/\b(certifiant|diplômant|éligible (au )?CPF|RNCP)\b/i.test(res.texte.replace(/non certifiante?s?/gi, '')),
      'aucun montant non vérifié': !/\d\s?€/.test(pec),
      'sans coordonnées': !res.champsContact,
    };
    const ko = Object.entries(c).filter(([, v]) => !v).map(([k]) => k); if (ko.length) simKo++;
    md.push(`## ${ko.length ? '❌' : '✅'} ${nom}`, '', `Saisie : ${ref}, ${format}, ${part} participant${part > 1 ? 's' : ''}. Résumé affiché : « ${res.texte.split('\n')[0].trim()} »`, '',
      ...res.montants.map(([l, v]) => `- **${l}** : ${v.replace(/\n/g, ' ')}`),
      `- **Pistes** : ${res.pistes.join(' ; ')}`, ...(res.alertes.length ? [`- **À savoir** : ${res.alertes.join(' ')}`] : []), ...(ko.length ? [`- Contrôles en échec : ${ko.join(', ')}`] : []), '');
  }
  const dureeCas = ((Date.now() - t0) / CAS.length / 1000).toFixed(1);
  md.splice(5, 0, `Résultat : ${CAS.length - simKo}/${CAS.length} cas conformes. Erreurs JavaScript : ${errsSim.length}. Parcours en 4 écrans (profil, situation, formation, résultat) ; le test automatique met ${dureeCas} s par cas.`, '');
  fs.writeFileSync(path.join(RACINE, 'docs/etape-4-simulateur.md'), md.join('\n') + '\n');
  sortie.push('## 6. Simulateur (par l’interface)\n');
  ok(simKo === 0 && !errsSim.length, `${CAS.length - simKo}/${CAS.length} cas conformes, ${errsSim.length} erreur JavaScript. Détail des résultats : docs/etape-4-simulateur.md`);
  sortie.push(...lignes.splice(0), '');

  await navigateur.close();
  const entete = ['# Étape 4 : recette', '', `Générée le ${new Date().toISOString().slice(0, 10)} par \`node build/recette.js\` sur ${pages.length} pages. Contrôles en échec : ${echecs}. Points d’attention : ${alertes}.`, ''];
  fs.writeFileSync(path.join(RACINE, 'docs/etape-4-recette.md'), [...entete, ...sortie].join('\n') + '\n');
  console.log([...entete, ...sortie].join('\n'));
})().catch(e => { console.error(e); process.exit(1); });
