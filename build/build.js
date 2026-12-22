#!/usr/bin/env node
/* Générateur du site statique ESME Executive Education.
   Lit data/formations.json, data/articles.json, data/baremes.json et build/config.js,
   puis écrit les pages HTML, le sitemap et la liste des [À COMPLÉTER].
   Usage : node build/build.js            (périmètre défini dans config.js)
           node build/build.js --tout     (tout le site)                                    */
const fs = require('fs');
const path = require('path');
const VERSION_ACTIFS = require('crypto').createHash('md5').update(['assets/css/site.css','assets/js/config.js','assets/js/site.js','assets/js/chat-ia.js'].map(f => require('fs').readFileSync(require('path').join(__dirname, '..', f))).join('')).digest('hex').slice(0, 8);
const C = require('./config');
const RACINE = path.join(__dirname, '..');
const lire = f => JSON.parse(fs.readFileSync(path.join(RACINE, 'data', f), 'utf8'));
const DF = lire('formations.json'), DA = lire('articles.json'), DB = lire('baremes.json');
/* Rubriques complémentaires reprises des fiches programmes PDF (évaluation, ressources, délai d’accès, date de la fiche) */
const FP = lire('fiches-programmes-pdf.json');
// Brouillons rédigés séparément (data/articles-brouillons/<slug>.json) : ils complètent l'article de même slug
const dossierBrouillons = path.join(RACINE, 'data', 'articles-brouillons');
if (fs.existsSync(dossierBrouillons)) for (const f of fs.readdirSync(dossierBrouillons).filter(x => x.endsWith('.json'))) {
  const b = JSON.parse(fs.readFileSync(path.join(dossierBrouillons, f), 'utf8'));
  const i = DA.articles.findIndex(a => a.slug === b.slug);
  if (i >= 0) DA.articles[i] = { ...DA.articles[i], ...b }; else DA.articles.push(b);
}
// Article lié par sous-domaine (à défaut d'un choix propre à la formation)
const ARTICLE_PAR_SOUS = { 'Smart grids - ENR': 'transition-energetique-metiers-ingenieur', 'Réseaux et infrastructures': 'transition-energetique-metiers-ingenieur', 'Efficacité énergétique': 'transition-energetique-metiers-ingenieur', 'Datacenter': 'data-centers-competences-recherchees', 'Fabrication additive': 'construire-son-plan-de-developpement-des-competences-2027', 'Intelligence artificielle': 'ia-en-entreprise-competences-par-metier', 'Cybersécurité': 'cybersecurite-industrielle-former-equipes-techniques', 'Management de projets complexes': 'piloter-un-projet-complexe-competences-cles', 'Leadership': 'construire-son-plan-de-developpement-des-competences-2027', 'Intrapreneuriat': 'inter-intra-sur-mesure-quel-format-choisir', 'Stratégie': 'construire-son-plan-de-developpement-des-competences-2027', 'Soft skills': 'inter-intra-sur-mesure-quel-format-choisir' };
DF.formations.forEach(f => { if (!f.articleLie) f.articleLie = ARTICLE_PAR_SOUS[f.sousDomaine] || null; });
const O = C.organisation;
const TVA = DF._meta.tauxTVA;
const AUJ = C.dateGeneration;
const TOUT = process.argv.includes('--tout') || C.perimetre === 'tout';

/* ---------- Utilitaires ---------- */
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const aCompleter = new Map(); // libellé -> Set(pages)
let pageCourante = '';
const NEUTRE = require('./neutre');
const neutres = new Map(); // libellé -> { texte, source, pages }
function tbc(libelle) {
  const n = NEUTRE.find(([re]) => re.test(libelle));
  if (n) {
    if (!neutres.has(libelle)) neutres.set(libelle, { texte: n[1], source: n[2], pages: new Set() });
    neutres.get(libelle).pages.add(pageCourante);
    return n[1];
  }
  if (!aCompleter.has(libelle)) aCompleter.set(libelle, new Set());
  aCompleter.get(libelle).add(pageCourante);
  return `<span class="tbc">[À COMPLÉTER : ${esc(libelle)}]</span>`;
}
const val = (v, libelle) => (v === null || v === undefined || v === '') ? tbc(libelle) : esc(v);
const u = p => (C.basePath + p).replace(/\/{2,}/g, '/');
const abs = p => C.siteUrl.replace(/\/$/, '') + u(p);
const euros = n => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n).replace(/\u202f/g, '\u00a0');
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const dLong = iso => { const [a, m, j] = iso.split('-').map(Number); return `${j === 1 ? '1er' : j} ${MOIS[m - 1]} ${a}`; };
const dCourt = iso => { const [a, m, j] = iso.split('-').map(Number); return { jour: j, mois: MOIS[m - 1].slice(0, 4).replace(/é/, 'é'), annee: a }; };
function periode(s) {
  if (s.debut === s.fin) return dLong(s.debut) + (s.demiJournee ? ` (${s.demiJournee})` : '');
  const [a1, m1, j1] = s.debut.split('-').map(Number), [a2, m2, j2] = s.fin.split('-').map(Number);
  if (a1 === a2 && m1 === m2) return `du ${j1 === 1 ? '1er' : j1} au ${j2} ${MOIS[m2 - 1]} ${a2}`;
  return `du ${dLong(s.debut)} au ${dLong(s.fin)}`;
}
const heuresTxt = h => Number.isInteger(h) ? `${h} h` : `${Math.floor(h)} h ${Math.round((h % 1) * 60)}`;
const joursTxt = j => j === 0.5 ? '½ journée' : `${String(j).replace('.', ',')} jour${j > 1 ? 's' : ''}`;
const domaine = id => DF.domaines.find(d => d.id === id);
/* Photos fournies par ESME Executive Education (dossier sources/photos) */
const PHOTO_DOMAINE = { 'energies-services': 'eoliennes-solaire', industrie: 'ingenieur-drone', numerique: 'main-ordinateur', 'management-transformation': 'engrenages-equipe' };
/* Photos de la médiathèque esme.fr (dossier sources/photos/esme-fr) : une par sous-domaine, pour les fiches et les pages domaine */
const PHOTO_SOUS = {
  'Smart grids - ENR': 'smart-grid-eoliennes', 'Réseaux et infrastructures': 'reseaux-ingenieure', 'Efficacité énergétique': 'batiment-ville-verte', Datacenter: 'datacenter-ecrans',
  'Fabrication additive': 'conception-3d',
  'Intelligence artificielle': 'ia-interface', 'Cybersécurité': 'cyber-protection',
  Leadership: 'leadership-groupe', Intrapreneuriat: 'intrapreneuriat-atelier', 'Management de projets complexes': 'projet-planning', 'Stratégie': 'strategie-codir', 'Soft skills': 'soft-skills-echange',
};
/* Une photo par page de contenu, accordée à son sujet (les pages légales et les outils restent sur fond de couleur) */
const PHOTO_PAGE = {
  'formations/': 'formations-labo', 'recrutement/': 'poei-tutorat',
  'dispositifs/': 'dispositifs-conseil', 'dispositifs/comparateur/': 'formats-equipe', 'dispositifs/inter-entreprises/': 'inter-echanges',
  'dispositifs/intra-entreprise/': 'intra-presentation', 'dispositifs/sur-mesure/': 'sur-mesure-coconception', 'dispositifs/poei/': 'poei-tutorat',
  'financement/': 'financement-dossier', 'financement/opco/': 'opco-tablette', 'financement/france-travail/': 'projet-echange',
  'financement/plan-de-developpement-des-competences/': 'competences-equipe',
  'a-propos/': 'engrenages-equipe', 'a-propos/qui-sommes-nous/': 'expertise-robotique', 'a-propos/pedagogie/': 'pratique-atelier', 'a-propos/formateurs/': 'formateur-ecrans',
  'a-propos/qualite-qualiopi/': 'qualite-validation', 'a-propos/partenaires/': 'partenariat-fayat|center 12%',
  'contact/': 'equipe-bureau',
  'ressources/': 'ressources-reseau', 'ressources/guides/': 'guide-plans', 'ressources/observatoire-ingenieur/': 'ingenieur-industrie', 'ressources/webinaires/': 'webinaire-ecrans',
  'vous-etes/': 'profils-groupe', 'vous-etes/entreprise-rh/': 'expertise-atelier', 'vous-etes/manager/': 'projet-plans-equipe', 'vous-etes/salarie/': 'salarie-drone',
  'vous-etes/demandeur-emploi/': 'poei-tutorat',
  'financement/independants-et-particuliers/': 'independant-industrie|center 30%', 'financement/questions-frequentes/': 'competences-equipe',
  'plan-de-developpement-des-competences/': 'projet-plans-equipe', 'a-propos/handicap/': 'soft-skills-echange',
  'ressources/blog/': 'ia-reseau', 'ressources/faq/': 'equipe-bureau', 'formations/calendrier/': 'projet-planning', 'vous-etes/independant-particulier/': 'independant-industrie',
};
/* Une photo par article, accordée à son sujet */
const PHOTO_ARTICLE = {
  'comment-financer-une-formation-non-certifiante': 'financement-dossier', 'opco-qui-peut-en-beneficier-comment-faire-sa-demande': 'opco-tablette',
  'inter-intra-sur-mesure-quel-format-choisir': 'formats-equipe', 'poei-former-un-candidat-avant-de-l-embaucher': 'poei-tutorat',
  'construire-son-plan-de-developpement-des-competences-2027': 'competences-equipe', 'ia-en-entreprise-competences-par-metier': 'ia-reseau',
  'cybersecurite-industrielle-former-equipes-techniques': 'cyber-cadenas', 'data-centers-competences-recherchees': 'datacenter-salle',
  'transition-energetique-metiers-ingenieur': 'transition-plans', 'piloter-un-projet-complexe-competences-cles': 'projet-echange',
};
const photo = nom => u('assets/img/photos/' + nom + '.webp');
// « nom|position » : cadrage facultatif de la photo dans les en-têtes bas (ex. visages en haut de l'image).
const styleNom = val => { if (!val) return ''; const [nom, pos] = val.split('|'); return ` style="--photo:url('${photo(nom)}')${pos ? `;--photo-pos:${pos}` : ''}"`; };
const stylePhoto = id => styleNom(PHOTO_DOMAINE[id]);
const idSous = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
const urlDomaine = id => `formations/${id}/`;
// Un article n'est publié qu'une fois validé (statut « publie ») ; les brouillons ne sont visibles qu'en mode travail
const articleVisible = a => !!(a && a.corps && (a.statut === 'publie' || C.preview));
const urlFiche = f => `formations/${f.domaine}/${f.slug}/`;
const urlArticle = a => `ressources/blog/${a.slug}/`;
const prochaines = f => f.sessions.filter(s => s.debut > AUJ).sort((a, b) => a.debut.localeCompare(b.debut));
const villes = f => [...new Set(f.sessions.map(s => s.ville))];
const SIGLES = new Set(DF._meta.sigles || []);
function casse(t) { // titre en capitales -> casse de phrase, sigles conservés
  const bas = t.toLocaleLowerCase('fr-FR').split(/(\s+|[’'(),:?/-])/).map(m => SIGLES.has(m.toLocaleUpperCase('fr-FR')) ? m.toLocaleUpperCase('fr-FR') : m).join('');
  return bas.charAt(0).toLocaleUpperCase('fr-FR') + bas.slice(1);
}
const nomPdf = f => `ESME-EE_Fiche-programme_${f.ref.replace(/\s+/g, '-')}.pdf`;
/* Fiche programme officielle ESME (PDF fourni, adresse nominative remplacée) si présente, sinon le PDF généré depuis la page */
const lienPdf = f => { const off = `assets/programmes/ESME-EE_Programme_${f.ref.replace(/\s+/g, '-')}.pdf`; return fs.existsSync(path.join(__dirname, '..', off)) ? off : 'assets/pdf/' + nomPdf(f); };
const construites = new Set(); // chemins générés, pour signaler les liens vers des pages à venir
const lienPage = (p, texte, attrs = '') => `<a href="${u(p)}"${attrs}>${texte}</a>`;

/* ---------- Pages prévues (arborescence validée à l'étape 1) ---------- */
const nbDomaine = id => DF.formations.filter(f => f.domaine === id).length;
/* Menus : un groupe principal titré, et à part (colonne de droite, en gras) les accès directs */
const NAV = [
  { libelle: 'Formations', id: 'formations', groupe: 'Domaines', apartTitre: 'Accès rapide', items: [
    ...DF.domaines.map(d => ({ libelle: d.nom, url: urlDomaine(d.id), desc: `${nbDomaine(d.id)} formation${nbDomaine(d.id) > 1 ? 's' : ''}`, domaine: d })),
    { libelle: 'Construire mon plan de compétences', url: 'plan-de-developpement-des-competences/', apart: 1 }, { libelle: 'Toutes les formations', url: 'formations/', apart: 1 }, { libelle: 'Calendrier des sessions', url: 'formations/calendrier/', apart: 1 }, { libelle: 'Catalogue PDF', url: 'formations/catalogue-pdf/', apart: 1 }] },
  { libelle: 'Recrutement', id: 'recrutement', groupe: 'Recruter avec la POEI', apartTitre: 'Comprendre', items: [
    { libelle: 'Je recrute', url: 'recrutement/#je-recrute', desc: 'Former un candidat avant de l’embaucher' }, { libelle: 'Je cherche un emploi', url: 'recrutement/#je-cherche', desc: 'Se former pour un poste qui recrute' },
    { libelle: 'La POEI en bref', url: 'recrutement/', apart: 1 }] },
  { libelle: 'Dispositifs', id: 'dispositifs', groupe: 'Formats de formation', apartTitre: 'Vous hésitez ?', items: [
    { libelle: 'Inter-entreprises', url: 'dispositifs/inter-entreprises/', desc: 'Les sessions du calendrier' }, { libelle: 'Intra-entreprise', url: 'dispositifs/intra-entreprise/', desc: 'Pour vos seuls salariés' }, { libelle: 'Sur-mesure', url: 'dispositifs/sur-mesure/', desc: 'Une formation construite avec vous' }, { libelle: 'POEI', url: 'dispositifs/poei/', desc: 'Former avant d’embaucher' },
    { libelle: 'Comparer les dispositifs', url: 'dispositifs/comparateur/', apart: 1 }] },
  { libelle: 'Financement', id: 'financement', groupe: 'Les financements', apartTitre: 'Outils', items: [
    { libelle: 'OPCO', url: 'financement/opco/', desc: 'L’opérateur de compétences de votre branche' }, { libelle: 'Plan de développement des compétences', url: 'financement/plan-de-developpement-des-competences/', desc: 'Les formations décidées par l’employeur' }, { libelle: 'France Travail', url: 'financement/france-travail/', desc: 'Pour les demandeurs d’emploi' }, { libelle: 'Indépendants et particuliers', url: 'financement/independants-et-particuliers/', desc: 'Les fonds d’assurance formation' },
    { libelle: 'Simulateur de financement', url: 'financement/simulateur/', apart: 1 }, { libelle: 'Questions fréquentes', url: 'financement/questions-frequentes/', apart: 1 }] },
  { libelle: 'Vous êtes', id: 'profils', groupe: 'Votre profil', items: [
    { libelle: 'Entreprise ou RH', url: 'vous-etes/entreprise-rh/', desc: 'Former vos équipes, construire votre plan' }, { libelle: 'Manager', url: 'vous-etes/manager/', desc: 'Vous former et faire monter votre équipe' }, { libelle: 'Salarié', url: 'vous-etes/salarie/', desc: 'Développer vos compétences' }, { libelle: 'Demandeur d’emploi', url: 'vous-etes/demandeur-emploi/', desc: 'Se former pour un poste qui recrute' }, { libelle: 'Indépendant ou particulier', url: 'vous-etes/independant-particulier/', desc: 'Formations et financements possibles' }] },
  { libelle: 'Ressources', id: 'ressources', groupe: 'S’informer', apartTitre: 'Une question ?', items: [
    { libelle: 'Blog', url: 'ressources/blog/' }, { libelle: 'Webinaires', url: 'ressources/webinaires/' }, { libelle: 'Observatoire de l’ingénieur', url: 'ressources/observatoire-ingenieur/' }, { libelle: 'Guides', url: 'ressources/guides/' },
    { libelle: 'FAQ', url: 'ressources/faq/', apart: 1 }] },
  { libelle: 'À propos', id: 'apropos', groupe: 'ESME Executive Education', apartTitre: 'Engagements', items: [
    { libelle: 'Qui sommes-nous', url: 'a-propos/qui-sommes-nous/' }, { libelle: 'Notre pédagogie', url: 'a-propos/pedagogie/' }, { libelle: 'Nos formateurs', url: 'a-propos/formateurs/' }, { libelle: 'Partenaires', url: 'a-propos/partenaires/' },
    { libelle: 'Qualité et Qualiopi', url: 'a-propos/qualite-qualiopi/', apart: 1 }, { libelle: 'Handicap et accessibilité', url: 'a-propos/handicap/', apart: 1 }] },
  { libelle: 'Contact', id: 'contact', url: 'contact/' },
];
const LEGAL = [['Mentions légales', 'mentions-legales/'], ['Confidentialité', 'confidentialite/'], ['Cookies', 'cookies/'], ['CGV', 'cgv/'], ['Règlement intérieur', 'reglement-interieur/'], ['Handicap', 'a-propos/handicap/'], ['Réclamations', 'reclamations/'], ['Qualité', 'a-propos/qualite-qualiopi/'], ['Accessibilité : non conforme', 'accessibilite/'], ['Plan du site', 'plan-du-site/']];

/* Menu déroulant de tri des formations (catalogue et pages domaine). */
const CHAMP_TRI = defaut => ({ n: 'tri', l: 'Trier par', t: 'select', o: [['', 'Regroupées ' + defaut], ['titre', 'Titre (A à Z)'], ['date', 'Prochaine session'], ['duree-asc', 'Durée (la plus courte)'], ['duree-desc', 'Durée (la plus longue)'], ['prix-asc', 'Tarif (croissant)'], ['prix-desc', 'Tarif (décroissant)']] });

/* ---------- Gabarit ---------- */
const btnRdv = (cls = 'btn btn--framboise', texte = 'Réserver un temps d’échange') =>
  `<a class="${cls}" href="${esc(O.rdvUrl)}" target="_blank" rel="noopener">${texte}<span class="sr-only"> (ouvre l’agenda en ligne dans un nouvel onglet)</span></a>`;

/* Ancre d'un sous-domaine sur la page domaine (même calcul que les titres h2 de la page). */
function ancreSous(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-'); }
/* Entrée de menu ; pour un domaine de formation : le domaine en titre, ses sous-domaines toujours visibles dessous. */
function itemMenu(i) {
  if (!i.domaine) return `<li><a href="${u(i.url)}"><span class="sm-libelle">${i.libelle}</span>${i.desc ? `<span class="sm-desc">${i.desc}</span>` : ''}</a></li>`;
  const d = i.domaine;
  return `<li class="sm-domaine"><a class="sm-domaine-lien" href="${u(i.url)}"><span class="sm-libelle">${i.libelle}</span><span class="sm-desc">${i.desc}</span></a>
    <ul class="sm-sous" aria-label="Sous-domaines : ${esc(d.nom)}">${d.sous.map(s => { const nb = DF.formations.filter(f => f.domaine === d.id && f.sousDomaine === s).length; return `<li><a href="${u(urlDomaine(d.id))}#${ancreSous(s)}">${esc(s)} <span class="sm-nb">${nb}</span></a></li>`; }).join('')}</ul></li>`;
}

function entete(section) {
  const items = NAV.map(n => {
    if (!n.items) return `<li><a class="nav-lien" href="${u(n.url)}"${section === n.id ? ' aria-current="page"' : ''}>${n.libelle}</a></li>`;
    return `<li><button class="nav-lien" type="button" aria-expanded="false" aria-controls="menu-${n.id}">${n.libelle}</button>
      <div class="sous-menu${n.items.some(i => i.apart) ? '' : ' sous-menu--seul'}" id="menu-${n.id}" hidden>
        <div class="sm-principal"><p class="sm-titre">${n.groupe}</p><ul class="sm-liste${n.items.filter(i => !i.apart).length > 4 ? ' sm-liste--2' : ''}">${n.items.filter(i => !i.apart).map(itemMenu).join('')}</ul></div>
        ${n.items.some(i => i.apart) ? `<div class="sm-apart"><p class="sm-titre">${n.apartTitre}</p><ul>${n.items.filter(i => i.apart).map(i => `<li><a href="${u(i.url)}">${i.libelle}</a></li>`).join('')}</ul></div>` : ''}
      </div></li>`;
  }).join('');
  return `<a class="lien-evitement" href="#contenu">Aller au contenu</a>
${C.preview ? `<div class="bandeau-preview" role="note"><strong>Version de travail, non publiée.</strong> Les formulations neutres sont listées dans docs/formulations-neutres.md.</div>` : ''}
<header class="entete">
  <div class="conteneur entete-haut">
    <a class="logo" href="${u('')}"><img src="${u('assets/img/logo-blanc.svg')}" alt="ESME Executive Education, retour à l’accueil" width="104" height="142"></a>
    <nav class="nav-principale" id="navigation" aria-label="Navigation principale"><div class="conteneur">
      <button class="bouton-menu fermer-menu" type="button">Fermer</button>
      <ul>${items}</ul>
    </div></nav>
    <div class="entete-outils">
      <button class="bouton-recherche" type="button" aria-expanded="false" aria-controls="panneau-recherche"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span class="sr-only">Rechercher une formation</span></button>
      <div class="entete-actions"><a class="btn btn--petit" href="${u('contact/')}">Nous contacter</a></div>
      <button class="bouton-menu" type="button" aria-expanded="false" aria-controls="navigation">Menu</button>
    </div>
  </div>
  <div class="panneau-recherche" id="panneau-recherche" hidden><div class="conteneur">${formRecherche('recherche-entete')}</div></div>
  <div class="voile" hidden></div>
</header>`;
}

function pied() {
  const q = O.qualiopi;
  return `<footer class="pied"><div class="conteneur">
  <div class="pied-grille">
    <div>
      <img class="logo-pied" src="${u('assets/img/logo-bleu.svg')}" alt="ESME Executive Education" width="120" height="148">
      <p><strong>${O.nom}</strong><br>${O.groupe}</p>
      <address>Siège social : ${O.siege}<br>Bureaux : ${O.bureaux}</address>
      <p><a href="mailto:${O.email}">${O.email}</a><br><a href="tel:${O.telephoneIntl}">${O.telephone}</a></p>
    </div>
    <div><h2>Formations</h2><ul>${DF.domaines.map(d => `<li><a href="${u(urlDomaine(d.id))}">${d.nom}</a></li>`).join('')}<li><a href="${u('formations/calendrier/')}">Calendrier des sessions</a></li></ul></div>
    <div><h2>Accompagnement</h2><ul><li><a href="${u('financement/simulateur/')}">Simuler mon financement</a></li><li><a href="${u('dispositifs/comparateur/')}">Choisir un dispositif</a></li><li><a href="${u('recrutement/')}">Recrutement</a></li><li><a href="${u('contact/')}">Contact</a></li><li>${btnRdv('', 'Réserver un temps d’échange')}</li></ul></div>
    <div><h2>Qualité</h2>
      ${q.logo ? (q.certificatUrl ? `<a href="${esc(q.certificatUrl)}">` : `<a href="${u('a-propos/qualite-qualiopi/')}">`) + `<img class="logo-qualiopi" src="${u(q.logo)}" alt="Qualiopi, processus certifié, République française" width="190" height="101" loading="lazy"></a>` : ''}
      <p>La certification qualité a été délivrée au titre de la catégorie d’action suivante : <strong>${q.categorie}</strong>.</p>
      <p>Référente handicap : ${O.referenteHandicap}, <a href="mailto:${O.emailHandicap}">${O.emailHandicap}</a></p>
    </div>
  </div>
  <div class="pied-bas">
    <p>SIRET ${O.siret} · Déclaration d’activité enregistrée sous le numéro ${O.nda}. Cet enregistrement ne vaut pas agrément de l’État.</p>
    <nav aria-label="Informations légales"><ul style="display:flex;flex-wrap:wrap;gap:.4rem 1rem">${LEGAL.map(([t, p]) => `<li><a href="${u(p)}">${t}</a></li>`).join('')}<li><a href="${O.siteEcole}">Site de l’école : esme.fr</a></li></ul></nav>
  </div>
</div></footer>
<nav class="actions-mobile" aria-label="Actions rapides">
  <a href="${u('formations/')}">Trouver ma formation</a>
  <a href="${u('financement/simulateur/')}">Simuler mon financement</a>
  <a href="${esc(O.rdvUrl)}" target="_blank" rel="noopener">Réserver un échange<span class="sr-only"> (nouvel onglet)</span></a>
</nav>`;
}

function ldOrganisation() {
  return { '@context': 'https://schema.org', '@type': 'EducationalOrganization', name: O.nom, url: C.siteUrl, logo: abs('assets/img/logo-bleu.svg'),
    parentOrganization: { '@type': 'Organization', name: O.groupe }, email: O.email, telephone: O.telephoneIntl,
    address: { '@type': 'PostalAddress', streetAddress: '38 rue Molière', postalCode: '94200', addressLocality: 'Ivry-sur-Seine', addressCountry: 'FR' } };
}
const ldAriane = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([nom, p], i) => ({ '@type': 'ListItem', position: i + 1, name: nom, item: abs(p) })) });
const ariane = items => `<nav class="ariane" aria-label="Fil d’Ariane"><ol>${items.map(([nom, p], i) => i === items.length - 1 ? `<li aria-current="page">${esc(nom)}</li>` : `<li><a href="${u(p)}">${esc(nom)}</a></li>`).join('')}</ol></nav>`;

function page({ chemin, titre, description, section, corps, jsonld = [], scripts = [], noindex = false, donnees = '' }) {
  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titre)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${abs(chemin)}">
${noindex || C.preview ? '<meta name="robots" content="noindex, nofollow">' : ''}
<meta property="og:type" content="website"><meta property="og:locale" content="fr_FR">
<meta property="og:title" content="${esc(titre)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${abs(chemin)}">
<meta name="theme-color" content="#174290">
<link rel="preload" href="${u('assets/fonts/kumbh-sans-latin.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${u('assets/css/site.css')}?v=${VERSION_ACTIFS}">
<link rel="icon" href="${u('assets/img/logo-bleu.svg')}" type="image/svg+xml">
${[ldOrganisation(), ...jsonld].map(j => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
</head>
<body${chemin === '' ? ' class="accueil"' : ''}>
${entete(section)}
<main id="contenu" tabindex="-1">
${corps}
</main>
${pied()}
${donnees}${donnees.includes('index-formations') ? '' : indexRecherche()}
<script src="${u('assets/js/config.js')}?v=${VERSION_ACTIFS}"></script>
<script src="${u('assets/js/site.js')}?v=${VERSION_ACTIFS}" defer></script>
<script src="${u('assets/js/chat-ia.js')}?v=${VERSION_ACTIFS}" defer></script>
${scripts.map(s => `<script src="${u(s)}" defer></script>`).join('\n')}
</body>
</html>`;
  const fichier = path.join(RACINE, chemin, 'index.html');
  fs.mkdirSync(path.dirname(fichier), { recursive: true });
  fs.writeFileSync(fichier, html);
  construites.add(chemin);
  generees.push({ chemin, titre, description, noindex });
}
const generees = [];

/* ---------- Blocs réutilisables ---------- */
const indexRecherche = () => `<script type="application/json" id="index-formations">${JSON.stringify(DF.formations.map(f => ({
  ref: f.ref, titre: f.titre, url: u(urlFiche(f)),
  cle: (f.ref + ' ' + f.titre + ' ' + domaine(f.domaine).nom + ' ' + f.sousDomaine + ' ' + f.public).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() })))}</script>`;

function formRecherche(id) {
  return `<form class="recherche" role="search" aria-label="${id === 'recherche-entete' ? 'Recherche rapide' : 'Rechercher dans le catalogue'}" action="${u('formations/')}" data-contact="${u('contact/')}">
    <label for="${id}">Rechercher une formation</label>
    <input id="${id}" name="q" type="search" autocomplete="off" placeholder="Rechercher : IA, photovoltaïque, projet, HTA…" role="combobox" aria-expanded="false" aria-controls="${id}-liste" aria-autocomplete="list">
    <button class="btn btn--framboise" type="submit">Rechercher</button>
    <ul class="suggestions" id="${id}-liste" role="listbox" hidden></ul>
    <p class="sr-only statut-recherche" role="status" aria-live="polite"></p>
  </form>`;
}

function prixHT(f) {
  if (f.intraSeulement) return 'Sur devis (intra-entreprise)';
  if (f.tarifInterHT == null) return tbc('tarif ' + f.ref);
  return `${euros(f.tarifInterHT)} HT${C.preview && DF._meta.tarifsAConfirmer ? ' <span class="badge badge--brouillon">à confirmer</span>' : ''}`;
}
function carteFormation(f, niveauTitre = 3) {
  const p = prochaines(f)[0];
  const dom = domaine(f.domaine);
  const mois = [...new Set(prochaines(f).map(s => s.debut.slice(0, 7)))].join(' ');
  const classeDuree = f.dureeHeures <= 7 ? 'courte' : f.dureeHeures <= 21 ? 'moyenne' : 'longue';
  return `<article class="carte carte--formation" data-formation data-domaine="${f.domaine}" data-cle="${esc(f.ref + ' ' + f.titre + ' ' + f.public + ' ' + f.sousDomaine)}" data-sous="${esc(f.sousDomaine)}" data-modalites="${esc(f.modalites.join(' '))}" data-villes="${esc(villes(f).join(' '))}" data-mois="${mois}" data-duree="${classeDuree}" data-niveau="${esc(f.niveau || '')}" data-dispositifs="${f.dispositifs.join(' ')}" data-titre="${esc(f.titre)}" data-heures="${f.dureeHeures || ''}" data-prix="${f.intraSeulement || f.tarifInterHT == null ? '' : f.tarifInterHT}" data-date="${p ? p.debut : ''}">
    <span class="ref">${esc(f.ref)} · ${esc(dom.nom)}</span>
    <h${niveauTitre}><a href="${u(urlFiche(f))}">${esc(f.titre)}</a></h${niveauTitre}>
    <dl class="meta-formation">
      <dt>Durée</dt><dd>${joursTxt(f.dureeJours)} (${heuresTxt(f.dureeHeures)})</dd>
      <dt>Modalité</dt><dd>${f.modalites.join(' ou ').toLowerCase().replace(/^./, c => c.toUpperCase())}</dd>
      <dt>Tarif</dt><dd>${prixHT(f)}</dd>
      <dt>${f.intraSeulement ? 'Format' : 'Prochaine date'}</dt><dd>${f.intraSeulement ? 'Intra-entreprise uniquement' : p ? `${periode(p)}, ${esc(p.ville)}` : 'Sur demande (intra)'}</dd>
    </dl>
    <a class="btn btn--bleu btn--petit" href="${u(urlFiche(f))}" aria-hidden="true" tabindex="-1">Voir le programme</a>
  </article>`;
}

function champs(prefixe, liste) {
  return liste.map(c => {
    const id = `${prefixe}-${c.n}`;
    const req = c.req ? ' required' : '';
    const label = `<label for="${id}">${c.l}${c.req ? ' <span class="obligatoire" aria-hidden="true">*</span>' : ''}</label>`;
    const aide = c.aide ? `<span class="aide" id="${id}-aide">${c.aide}</span>` : '';
    const ad = c.aide ? ` aria-describedby="${id}-aide"` : '';
    if (c.t === 'select') return `<div class="champ">${label}${aide}<select id="${id}" name="${c.n}"${req}${ad}>${c.o.map(o => Array.isArray(o) ? `<option value="${esc(o[0])}">${esc(o[1])}</option>` : `<option>${esc(o)}</option>`).join('')}</select></div>`;
    if (c.t === 'textarea') return `<div class="champ">${label}${aide}<textarea id="${id}" name="${c.n}"${req}${ad}></textarea></div>`;
    return `<div class="champ">${label}${aide}<input id="${id}" name="${c.n}" type="${c.t || 'text'}"${c.ac ? ` autocomplete="${c.ac}"` : ''}${c.min ? ` min="${c.min}"` : ''}${c.v ? ` value="${esc(c.v)}"` : ''}${req}${ad}></div>`;
  }).join('');
}
function finFormulaire(prefixe, { cgv = false } = {}) {
  return `<div class="hp" aria-hidden="true"><label for="${prefixe}-site">Ne pas remplir</label><input id="${prefixe}-site" name="site_web" tabindex="-1" autocomplete="off"></div>
  ${cgv ? `<div class="case"><input type="checkbox" id="${prefixe}-cgv" name="cgv" value="oui" required><label for="${prefixe}-cgv">J’ai lu et j’accepte les <a href="${u('cgv/')}">conditions générales de vente</a> et le <a href="${u('reglement-interieur/')}">règlement intérieur</a>. <span class="obligatoire" aria-hidden="true">*</span></label></div>` : ''}
  <div class="case"><input type="checkbox" id="${prefixe}-rgpd" name="consentement_rgpd" value="oui" required><label for="${prefixe}-rgpd">J’accepte que ${O.nom} utilise ces informations pour répondre à ma demande. <span class="obligatoire" aria-hidden="true">*</span></label></div>
  <p class="aide" style="font-size:.85rem">Responsable du traitement : ESME (SIREN 852 107 648). Vos données sont conservées le temps nécessaire au traitement de votre demande. Vous pouvez accéder à vos données, les rectifier ou les supprimer en écrivant à ${O.email}. En savoir plus : <a href="${u('confidentialite/')}">politique de confidentialité</a>.</p>
  <p class="aide">Les champs marqués d’un <span class="obligatoire">*</span> sont obligatoires.</p>`;
}
const OPT_PROFIL = [['', 'Choisir…'], ['entreprise', 'Entreprise ou RH'], ['manager', 'Manager'], ['salarie', 'Salarié'], ['demandeur', 'Demandeur d’emploi'], ['independant', 'Indépendant'], ['particulier', 'Particulier']];

function formulaireContact(prefixe, titre = 'Écrivez-nous ou demandez à être rappelé') {
  return `<form class="formulaire" data-formulaire="contact-rappel" aria-labelledby="${prefixe}-titre">
    <h3 id="${prefixe}-titre">${titre}</h3>
    <div class="ligne">${champs(prefixe, [{ n: 'prenom', l: 'Prénom', req: 1, ac: 'given-name' }, { n: 'nom', l: 'Nom', req: 1, ac: 'family-name' }])}</div>
    <div class="ligne">${champs(prefixe, [{ n: 'email', l: 'E-mail', t: 'email', req: 1, ac: 'email' }, { n: 'telephone', l: 'Téléphone', t: 'tel', ac: 'tel', aide: 'Obligatoire pour un rappel.' }])}</div>
    <div class="ligne">${champs(prefixe, [{ n: 'profil', l: 'Vous êtes', t: 'select', o: OPT_PROFIL, req: 1 }, { n: 'demande', l: 'Votre demande', t: 'select', req: 1, o: [['', 'Choisir…'], ['rappel', 'Être rappelé'], ['information', 'Une information'], ['devis', 'Un devis'], ['sur-mesure', 'Un projet sur-mesure'], ['poei', 'Un recrutement (POEI)']] }])}</div>
    ${champs(prefixe, [{ n: 'entreprise', l: 'Entreprise (facultatif)', ac: 'organization' }, { n: 'creneau', l: 'Créneau de rappel souhaité (facultatif)', aide: 'Par exemple : mardi matin.' }, { n: 'message', l: 'Votre message', t: 'textarea' }])}
    ${finFormulaire(prefixe)}
    <button class="btn btn--bleu" type="submit">Envoyer ma demande</button>
    <div class="message-envoi" role="status" hidden></div>
  </form>`;
}

function faqHtml(faq) {
  return `<div class="faq">${faq.map(x => `<details><summary>${esc(x.q)}</summary><div class="reponse"><p>${x.r}</p></div></details>`).join('')}</div>`;
}
const ldFaq = faq => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.r.replace(/<[^>]+>/g, '') } })) });

/* ---------- Accueil ---------- */
/* Encart de mise en avant de l'outil « plan de développement des compétences » (accueil, page entreprise) */
function encartPlan(titreId, niveau = 'h2') {
  return `<div class="encart-plan">
  <div class="encart-plan-texte">
    <p class="encart-plan-sur">Pour les entreprises · outil gratuit</p>
    <${niveau} id="${titreId}">Construisez le plan de développement des compétences de votre entreprise</${niveau}>
    <ul class="encart-plan-points">
      <li><strong>Listez vos postes</strong>, en discutant avec l’assistant, dans un formulaire ou avec notre modèle Excel.</li>
      <li><strong>Recevez des propositions</strong> : formations du catalogue en inter ou en intra, sinon sur-mesure.</li>
      <li><strong>Repérez les formations obligatoires</strong> selon la loi, poste par poste, avec les textes cités.</li>
    </ul>
    <div class="groupe-btn"><a class="btn btn--framboise" href="${u('plan-de-developpement-des-competences/')}">Construire mon plan</a><a class="btn btn--contour-blanc" href="${u('assets/modeles/ESME-EE_modele-plan-developpement-competences.xlsx')}" download>Télécharger le modèle Excel</a></div>
  </div>
  <ol class="encart-plan-etapes" aria-label="Les 3 étapes">
    <li><span>1</span>Votre entreprise<small>taille, secteur, format</small></li>
    <li><span>2</span>Vos postes<small>autant que nécessaire</small></li>
    <li><span>3</span>Votre plan<small>formations et obligations</small></li>
  </ol>
</div>`;
}

function accueil() {
  pageCourante = '/';
  const sessions = DF.formations.flatMap(f => prochaines(f).map(s => ({ f, s }))).sort((a, b) => a.s.debut.localeCompare(b.s.debut)).slice(0, 6);
  const une = DF.formations.filter(f => f.aLaUne);
  const articles = DA.articles.filter(a => a.statut === 'publie' || (C.preview && a.statut === 'brouillon'));
  const aParaitre = DA.articles.filter(a => a.statut === 'a-rediger').slice(0, Math.max(0, 3 - articles.length));
  const faq = [
    { q: 'Vos formations sont-elles certifiantes ?', r: 'Non. Nos formations ne délivrent ni diplôme ni certification professionnelle. À l’issue de chaque formation, vous recevez une attestation de fin de formation et un certificat de réalisation.' },
    { q: 'Puis-je utiliser mon CPF ?', r: 'Non. Le CPF finance des formations menant à une certification professionnelle enregistrée, ce qui n’est pas le cas de nos formations. D’autres financements existent : plan de développement des compétences de l’entreprise, OPCO, France Travail, fonds d’assurance formation des indépendants.' },
    { q: 'Mon entreprise peut-elle être aidée par son OPCO ?', r: 'Si elle compte moins de 50 salariés, son OPCO peut prendre en charge tout ou partie de la formation, selon ses critères et ses fonds disponibles. La demande se fait avant le début de la formation. <a href="' + u('financement/simulateur/') + '">Simulez votre financement</a>.' },
    { q: 'Pouvez-vous organiser une formation dans nos locaux ?', r: 'Oui. Les formations du catalogue peuvent être organisées en intra-entreprise, pour vos seuls collaborateurs, et adaptées à votre contexte. Nous concevons aussi des parcours sur-mesure. Le tarif est établi sur devis.' },
    { q: 'Quel est le délai pour s’inscrire ?', r: 'L’inscription devient définitive à la réception de la convention de formation signée. Délai d’accès avant le début d’une session : ' + tbc('délai d’accès') + '.' },
    { q: 'Je suis en situation de handicap : qui contacter ?', r: `Notre référente handicap, ${O.referenteHandicap}, étudie avec vous les adaptations possibles avant votre inscription : <a href="mailto:${O.emailHandicap}">${O.emailHandicap}</a>.` },
  ];
  const corps = `
<section class="hero hero--accueil hero--plein" aria-labelledby="titre-accueil">
  <div class="hero-plein-fond" aria-hidden="true"><img src="${photo('leadership-groupe')}" srcset="${photo('leadership-groupe-800')} 800w, ${photo('leadership-groupe')} 1600w" sizes="100vw" alt="" width="1600" height="844" fetchpriority="high"></div>
  <span class="hero-plein-bande" aria-hidden="true"></span><span class="hero-plein-cercle" aria-hidden="true"></span><span class="hero-plein-point" aria-hidden="true"></span>
  <div class="conteneur hero-plein-contenu">
    <p class="hero-kicker">ESME Executive Education</p>
    <h1 id="titre-accueil">Les compétences pour piloter <em>les transformations techniques</em></h1>
    <p class="chapo">Formations courtes en énergie, industrie, numérique et management, par une école d’ingénieurs fondée en 1905.</p>
    <div class="groupe-btn">
      <a class="btn btn--blanc" href="${u('formations/')}">Voir les formations</a>
      <a class="btn btn--contour-blanc" href="${u('vous-etes/entreprise-rh/')}">Former mes équipes</a>
      <a class="btn btn--contour-blanc" href="${u('financement/simulateur/')}">Simuler un financement</a>
      ${btnRdv('btn btn--contour-blanc')}
    </div>
  </div>
</section>

<section class="section" aria-labelledby="titre-domaines"><div class="conteneur">
  <div class="entete-section"><div><p class="surtitre">Nos formations</p><h2 id="titre-domaines">4 domaines, ${DF.formations.length} formations</h2></div><a class="btn btn--contour" href="${u('formations/')}">Toutes les formations</a></div>
  <div class="grille grille--4">${DF.domaines.map(d => {
    const n = DF.formations.filter(f => f.domaine === d.id).length;
    return `<article class="carte carte--domaine" data-domaine="${d.id}" data-tilt><img class="photo" src="${photo(PHOTO_DOMAINE[d.id])}" alt="" width="1400" height="860" loading="lazy">
      <div class="contenu"><img class="picto" src="${u('assets/img/picto-' + d.picto + '.svg')}" alt="" width="52" height="52" loading="lazy">
      <h3><a href="${u(urlDomaine(d.id))}">${d.nom}</a></h3><p class="compte">${n} formations</p>
      <ul>${d.sous.map(s => `<li>${esc(s)} (${DF.formations.filter(f => f.domaine === d.id && f.sousDomaine === s).length})</li>`).join('')}</ul></div></article>`;
  }).join('')}</div>
</div></section>

<section class="section section--plan" aria-labelledby="titre-plan-accueil"><div class="conteneur">${encartPlan('titre-plan-accueil')}</div></section>

<section class="section section--creme" aria-labelledby="titre-entrees"><div class="conteneur">
  <p class="surtitre">Trois façons de travailler avec nous</p><h2 id="titre-entrees">Former, recruter, choisir le bon format</h2>
  <div class="grille grille--3">
    <article class="carte carte--entree"><div class="contenu"><img class="picto" src="${u('assets/img/picto-ampoule-plante.svg')}" alt="" width="56" height="56"><h3><a href="${u('formations/')}">Formation</a></h3><p>Des sessions inter-entreprises à dates fixes, à Paris, Lyon et Lille, pour développer les compétences de vos équipes ou les vôtres.</p><span class="lien-fleche" aria-hidden="true">Voir les formations</span></div></article>
    <article class="carte carte--entree"><div class="contenu"><img class="picto" src="${u('assets/img/picto-echange.svg')}" alt="" width="56" height="56"><h3><a href="${u('recrutement/')}">Recrutement</a></h3><p>Vous recrutez ? Formez votre futur collaborateur avant son embauche grâce à la préparation opérationnelle à l’emploi individuelle (POEI), avec France Travail.</p><span class="lien-fleche" aria-hidden="true">Découvrir la POEI</span></div></article>
    <article class="carte carte--entree"><div class="contenu"><img class="picto" src="${u('assets/img/picto-atome.svg')}" alt="" width="56" height="56"><h3><a href="${u('dispositifs/comparateur/')}">Dispositifs</a></h3><p>Inter-entreprises, intra-entreprise, sur-mesure ou POEI : comparez les formats et trouvez celui qui convient à votre projet.</p><span class="lien-fleche" aria-hidden="true">Comparer les formats</span></div></article>
  </div>
</div></section>

<section class="section section--bleu section--sessions" aria-labelledby="titre-sessions"><div class="conteneur">
  <div class="entete-section"><div><p class="surtitre">Calendrier 2027</p><h2 id="titre-sessions">Prochaines sessions</h2></div><a class="btn btn--contour" href="${u('formations/calendrier/')}">Tout le calendrier</a></div>
  <ul class="liste-sessions">${sessions.map(({ f, s }) => { const d = dCourt(s.debut); return `<li class="session" data-domaine="${f.domaine}">
    <p class="date"><span class="jour">${d.jour}</span><span class="mois">${d.mois}. ${d.annee}</span></p>
    <div><h3><a href="${u(urlFiche(f))}">${esc(f.titre)}</a></h3><p>${esc(f.ref)} · ${periode(s).replace(/^./, c => c.toUpperCase())} · ${esc(s.ville)} · ${heuresTxt(f.dureeHeures)}</p></div>
    <a class="btn btn--contour btn--petit" href="${u(urlFiche(f))}">Voir le programme<span class="sr-only"> : ${esc(f.titre)}</span></a></li>`; }).join('')}</ul>
</div></section>

<section class="section section--creme" aria-labelledby="titre-une"><div class="conteneur">
  <p class="surtitre">Sélection</p><h2 id="titre-une">Formations à la une</h2>
  <div class="grille grille--4">${une.map(f => carteFormation(f)).join('')}</div>
</div></section>

<section class="section section--vague" aria-labelledby="titre-sim"><div class="conteneur bloc-simulateur">
  <div><p class="surtitre">Financement</p><h2 id="titre-sim">Simulez votre financement en moins de 2 minutes</h2>
    <p class="chapo">Indiquez votre situation et la formation choisie : le simulateur affiche le coût, les dispositifs possibles, les démarches et les pièces à prévoir. Sans laisser vos coordonnées.</p>
    <div class="groupe-btn"><a class="btn btn--framboise" href="${u('financement/simulateur/')}">Simuler mon financement</a>${btnRdv('btn btn--contour')}</div></div>
  <ol class="etapes-courtes"><li>Votre profil</li><li>Votre situation</li><li>La formation</li><li>Le résultat</li></ol>
</div></section>

<section class="section section--degrade section--photo" aria-labelledby="titre-pourquoi"${styleNom('expertise-robotique')}><div class="conteneur">
  <p class="surtitre">Pourquoi ESME Executive Education</p><h2 id="titre-pourquoi">Une école d’ingénieurs au service des professionnels</h2>
  <div class="faits" data-compteurs>
    <div class="fait"><img class="picto" src="${u('assets/img/picto-atome.svg')}" alt="" width="48" height="48" loading="lazy"><span class="valeur">1905</span><p>L’ESME, école d’ingénieurs, est fondée en 1905.</p><span class="source">Source : catalogue Formations 2027</span></div>
    <div class="fait"><img class="picto" src="${u('assets/img/picto-echange.svg')}" alt="" width="48" height="48" loading="lazy"><span class="valeur">18 000</span><p>Plus de 18 000 alumni de l’ESME.</p><span class="source">Source : catalogue Formations 2027, éditorial de la directrice générale ${tbc('chiffre à confirmer')}</span></div>
    <div class="fait"><img class="picto" src="${u('assets/img/picto-ampoule-plante.svg')}" alt="" width="48" height="48" loading="lazy"><span class="valeur">${DF.formations.length}</span><p>Formations en 4 domaines, animées par des intervenants qui exercent dans ces métiers.</p><span class="source">Source : catalogue Formations 2027</span></div>
    <div class="fait"><img class="picto" src="${u('assets/img/picto-cerveau.svg')}" alt="" width="48" height="48" loading="lazy"><span class="valeur">400+</span><p>Ingénieurs, managers, recruteurs et responsables formation interrogés pour l’Observatoire 2026 de l’ingénieur et des compétences stratégiques.</p><span class="source">Source : Observatoire 2026, ESME</span></div>
  </div>
</div></section>

<section class="section section--creme" aria-labelledby="titre-qualite"><div class="conteneur">
  <p class="surtitre">Qualité et accessibilité</p><h2 id="titre-qualite">Un organisme certifié Qualiopi, attentif à chaque participant</h2>
  <div class="qualite">
    <div class="carte carte--illustree"><img class="photo" src="${photo('financement-dossier-800')}" alt="" width="800" height="450" loading="lazy"><h3>Certification qualité Qualiopi</h3>
      
      <p>La certification qualité a été délivrée au titre de la catégorie d’action suivante : <strong>${O.qualiopi.categorie}</strong>. Elle atteste de la qualité du processus de l’organisme, et non du contenu des formations.</p>
      <p>${O.qualiopi.certificatUrl ? `<a href="${esc(O.qualiopi.certificatUrl)}">Consulter le certificat</a>` : `Certificat délivré par ${esc(O.qualiopi.certificateur)} le 20 août 2026, communiqué sur demande.`}</p>
      <a href="${u('a-propos/qualite-qualiopi/')}">Notre démarche qualité</a></div>
    <div class="carte carte--illustree"><img class="photo" src="${photo('poei-tutorat-800')}" alt="" width="800" height="450" loading="lazy"><h3>Accessibilité aux personnes en situation de handicap</h3>
      <p>Vous avez un besoin particulier ? Notre référente handicap étudie avec vous, avant l’inscription, les adaptations possibles : rythme, supports, accessibilité des locaux, outils.</p>
      <p><strong>${O.referenteHandicap}</strong>, référente handicap<br><a href="mailto:${O.emailHandicap}">${O.emailHandicap}</a> · <a href="tel:${O.telephoneIntl}">${O.telephone}</a></p>
      <a href="${u('a-propos/handicap/')}">En savoir plus</a></div>
  </div>
</div></section>

${articles.length || aParaitre.length ? `<section class="section" aria-labelledby="titre-blog"><div class="conteneur">
  <div class="entete-section"><div><p class="surtitre">Ressources</p><h2 id="titre-blog">Derniers articles</h2></div><a class="btn btn--contour" href="${u('ressources/blog/')}">Tous les articles</a></div>
  <div class="grille grille--3">${articles.slice(0, 3).map(a => `<article class="carte${PHOTO_ARTICLE[a.slug] ? ' carte--illustree' : ''}">${PHOTO_ARTICLE[a.slug] ? `<img class="photo" src="${photo(PHOTO_ARTICLE[a.slug] + '-800')}" alt="" width="800" height="450" loading="lazy">` : ''}<p class="badges"><span class="badge">${esc(a.categorie)}</span>${a.statut === 'brouillon' ? '<span class="badge badge--brouillon">Brouillon</span>' : ''}</p>
      <h3><a href="${u(urlArticle(a))}">${esc(a.titre)}</a></h3><p>${esc(a.resume)}</p><p class="aide" style="font-size:.88rem">${a.date ? dLong(a.date) : ''}</p></article>`).join('')}
    ${aParaitre.map(a => `<article class="carte"><p class="badges"><span class="badge">${esc(a.categorie)}</span><span class="badge badge--brouillon">À paraître</span></p><h3>${esc(a.titre)}</h3></article>`).join('')}</div>
</div></section>` : ''}

<section class="section section--creme" aria-labelledby="titre-faq"><div class="conteneur">
  <p class="surtitre">Questions fréquentes</p><h2 id="titre-faq">Vos questions, nos réponses</h2>
  ${faqHtml(faq)}
</div></section>

<section class="section section--bleu section--photo" aria-labelledby="titre-contact" id="contact-accueil"${styleNom('equipe-bureau')}><div class="conteneur grille grille--2" style="align-items:start">
  <div><p class="surtitre">Contact</p><h2 id="titre-contact">Parlons de votre projet</h2>
    <p class="chapo">Une question sur une formation, un financement ou un projet sur-mesure ? Écrivez-nous, demandez à être rappelé ou réservez directement un créneau.</p>
    <p><a href="mailto:${O.email}">${O.email}</a><br><a href="tel:${O.telephoneIntl}">${O.telephone}</a></p>
    ${btnRdv('btn btn--framboise')}</div>
  ${formulaireContact('accueil')}
</div></section>`;
  page({ chemin: '', titre: 'ESME Executive Education : formations pour ingénieurs, managers et équipes techniques',
    description: `${DF.formations.length} formations courtes en énergie, industrie, numérique et management : inter, intra ou sur-mesure. Organisme certifié Qualiopi, école fondée en 1905.`,
    section: '', corps, jsonld: [ldFaq(faq.map(x => ({ q: x.q, r: x.r.replace(/<span class="tbc">.*?<\/span>/g, 'à préciser') })))], donnees: indexRecherche() });
}

/* ---------- Page domaine ---------- */
function pageDomaine(d) {
  const chemin = urlDomaine(d.id);
  pageCourante = '/' + chemin;
  const fs_ = DF.formations.filter(f => f.domaine === d.id);
  const toutesVilles = [...new Set(fs_.flatMap(villes))].sort();
  const toutMois = [...new Set(fs_.flatMap(f => prochaines(f).map(s => s.debut.slice(0, 7))))].sort();
  const niveaux = [...new Set(fs_.map(f => f.niveau).filter(Boolean))];
  const ar = [['Accueil', ''], ['Formations', 'formations/'], [d.nom, chemin]];
  const corps = `
<section class="hero hero--page hero--photo"${stylePhoto(d.id)}><div class="conteneur">
  ${ariane(ar)}
  <img class="picto-domaine" src="${u('assets/img/picto-' + d.picto + '.svg')}" alt="" width="96" height="96">
  <h1>${esc(d.nom)}</h1>
  <p class="chapo">${esc(d.intro)}</p>
  <p><strong>${fs_.length} formations</strong> · ${d.sous.map(s => `<a href="#${s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}">${esc(s)}</a>`).join(' · ')}</p>
</div></section>
<section class="section"><div class="conteneur">
  <h2 class="sr-only">Filtrer les formations</h2>
  <div class="filtres" data-filtres role="search" aria-label="Filtrer les formations ${esc(d.nom)}">
    ${champs('f', [
      { n: 'q', l: 'Mot-clé', t: 'search' },
      CHAMP_TRI('par sous-domaine'),
      { n: 'sous', l: 'Sous-domaine', t: 'select', o: [['', 'Tous'], ...d.sous.map(s => [s, s])] },
      { n: 'modalite', l: 'Modalité', t: 'select', o: [['', 'Toutes'], ['présentiel', 'Présentiel'], ['distanciel', 'Distanciel']] },
      { n: 'ville', l: 'Ville', t: 'select', o: [['', 'Toutes'], ...toutesVilles.map(v => [v, v])] },
      { n: 'mois', l: 'Mois', t: 'select', o: [['', 'Tous'], ...toutMois.map(m => [m, MOIS[+m.slice(5) - 1].replace(/^./, c => c.toUpperCase()) + ' ' + m.slice(0, 4)])] },
      { n: 'duree', l: 'Durée', t: 'select', o: [['', 'Toutes'], ['courte', '1 jour ou moins'], ['moyenne', '2 à 3 jours'], ['longue', '4 jours et plus']] },
      { n: 'niveau', l: 'Niveau', t: 'select', o: [['', niveaux.length ? 'Tous' : 'Tous (non renseignés)'], ...niveaux.map(n => [n, n])] },
      { n: 'dispositif', l: 'Dispositif', t: 'select', o: [['', 'Tous'], ['inter', 'Inter-entreprises'], ['intra', 'Intra-entreprise'], ['sur-mesure', 'Sur-mesure']] },
    ])}
    <button class="btn btn--contour btn--petit" type="button" data-reinitialiser>Réinitialiser</button>
  </div>
  <p class="resultats-compte" role="status" aria-live="polite"></p>
  <p class="aucun-resultat" hidden>Aucune formation ne correspond à ces critères. Élargissez votre recherche ou <a href="${u('contact/')}">demandez une formation sur-mesure</a>.</p>
  ${d.sous.map(s => {
    const id = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const liste = fs_.filter(f => f.sousDomaine === s);
    const ph = PHOTO_SOUS[s];
    return `<section class="groupe-sous" data-groupe-sous aria-labelledby="${id}" style="margin-bottom:2.5rem"><div class="sous-entete">${ph ? `<img class="photo" src="${photo(ph + '-800')}" alt="" width="800" height="450" loading="lazy">` : ''}<h2 id="${id}" style="scroll-margin-top:110px">${esc(s)} <span class="badge">${liste.length}</span></h2></div>
      <div class="grille grille--3">${liste.map(f => carteFormation(f)).join('')}</div></section>`;
  }).join('')}
  ${d.enPreparation.length ? `<div class="encadre"><h2 style="font-size:1.2rem">Modules en préparation</h2><p>Ces modules sont annoncés dans le catalogue 2027, sans programme ni date à ce jour :</p><ul>${d.enPreparation.map(m => `<li>${esc(m)}</li>`).join('')}</ul><p>Vous êtes intéressé ? <a href="${u('contact/')}">Faites-le nous savoir</a>.</p></div>` : ''}
</div></section>
<section class="section section--creme"><div class="conteneur grille grille--2" style="align-items:center">
  <div><h2>Besoin d’une formation adaptée à votre contexte ?</h2><p>Toutes ces formations peuvent être organisées en intra-entreprise. Nous concevons aussi des parcours sur-mesure : comprendre vos enjeux, concevoir le parcours sur vos cas réels, le déployer sur vos sites, mesurer l’impact.</p></div>
  <div class="groupe-btn"><a class="btn btn--bleu" href="${u('dispositifs/sur-mesure/')}">Découvrir le sur-mesure</a>${btnRdv('btn btn--framboise')}</div>
</div></section>`;
  page({ chemin, titre: `${d.nom} : ${fs_.length} formations professionnelles | ESME Executive Education`,
    description: `${fs_.length} formations ${d.nom} : ${d.sous.join(', ')}. Programmes, dates 2027, tarifs et financement.`.slice(0, 160),
    section: 'formations', corps, jsonld: [ldAriane(ar), { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: fs_.map((f, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(urlFiche(f)), name: f.titre })) }] });
}

/* ---------- Fiche programme ---------- */
function ficheProgramme(f) {
  const fp = FP.fiches[f.ref] || null;
  const chemin = urlFiche(f);
  pageCourante = '/' + chemin;
  const d = domaine(f.domaine);
  const ps = prochaines(f);
  const ar = [['Accueil', ''], ['Formations', 'formations/'], [d.nom, urlDomaine(d.id)], [f.ref, chemin]];
  const ttc = f.tarifInterHT != null ? Math.round(f.tarifInterHT * (1 + TVA)) : null;
  const assoc = [...DF.formations.filter(x => x.ref !== f.ref && x.sousDomaine === f.sousDomaine), ...DF.formations.filter(x => x.domaine === f.domaine && x.sousDomaine !== f.sousDomaine)].slice(0, 3);
  const art = f.articleLie ? DA.articles.find(a => a.slug === f.articleLie && articleVisible(a)) || null : null;
  const objectifs = f.objectifsReformules || f.objectifs;
  const R = [];
  const rub = (id, titre, html) => R.push({ id, titre, html });
  rub('public', 'Public visé', `<p>${esc(f.public)}</p>`);
  rub('prerequis', 'Prérequis', `<ul>${f.prerequis.map(p => `<li>${esc(p)}</li>`).join('')}</ul><p>Un auto-positionnement individuel, réalisé avant la formation, permet de vérifier l’adéquation entre vos acquis et les prérequis.</p>`);
  rub('objectifs', 'Objectifs pédagogiques', `<p>À l’issue de la formation, le participant sera capable de :</p><ul>${objectifs.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
    ${f.objectifsReformules && C.preview ? `<p class="encadre" style="font-size:.9rem"><strong>Reformulation proposée, à valider.</strong> Objectifs du catalogue : ${f.objectifs.map(esc).join(' / ')}</p>` : ''}
    <p><strong>Objectif général :</strong> ${esc(f.objectifGeneral)}</p>`);
  const jours = f.dureeJours <= 1 ? [{ titre: f.dureeJours < 1 ? `Demi-journée (${heuresTxt(f.dureeHeures)})` : `Jour 1 (${heuresTxt(f.dureeHeures)})`, seq: f.programme }] : [{ titre: `${joursTxt(f.dureeJours)} (${heuresTxt(f.dureeHeures)}) : répartition par jour ${tbc('découpage par jour ' + f.ref)}`, seq: f.programme }];
  rub('programme', 'Programme détaillé', jours.map(j => `<div class="programme-jour"><h3>${j.titre}</h3>${j.seq.length ? '' : `<p>${tbc('programme détaillé ' + f.ref)}</p>`}${j.seq.map((s, i) => `<div class="sequence"><h4><span>Séquence ${i + 1} · ${esc(casse(s.titre))}</span><span>${s.duree ? esc(s.duree) : tbc('durée séquence ' + (i + 1))}</span></h4>${s.intro ? `<p>${esc(s.intro)}</p>` : ''}<ul>${s.items.map(it => `<li>${esc(it)}</li>`).join('')}</ul></div>`).join('')}
    <div class="sequence"><h4><span>Évaluation individuelle finale des acquis</span></h4></div></div>`).join(''));
  rub('methodes', 'Méthodes, moyens et supports pédagogiques', `<p>${esc(f.methodes.intro)}</p>${f.methodes.items.length ? `<ul>${f.methodes.items.map(m => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}
    <p><strong>Les plus de la formation :</strong> ${esc(f.lesPlus)}</p>
    <p><strong>Moyens techniques :</strong> ${f.moyensTechniques ? esc(f.moyensTechniques) : tbc('salle, matériel et outils fournis ' + f.ref)}</p>
    ${fp && fp.ressources ? `<p><strong>Les participants reçoivent :</strong></p><ul>${fp.ressources.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p><strong>Supports remis :</strong> ${f.supports ? esc(f.supports) : tbc('supports remis aux participants ' + f.ref)}</p>`}`);
  rub('distance', 'Formation à distance', f.distance ? `<dl>
      <dt>Ressources mises à disposition</dt><dd>${val(f.distance.ressources, 'ressources à distance ' + f.ref)}</dd>
      <dt>Mode d’accès</dt><dd>${val(f.distance.acces, 'outil et mode d’accès ' + f.ref)}</dd>
      <dt>Durée estimée des travaux</dt><dd>${val(f.distance.dureeTravaux, 'durée des travaux à distance ' + f.ref)}</dd>
      <dt>Assistance technique</dt><dd>${val(f.distance.assistanceTechnique, 'assistance technique ' + f.ref)}</dd>
      <dt>Assistance pédagogique</dt><dd>${val(f.distance.assistancePedagogique, 'assistance pédagogique ' + f.ref)}</dd></dl>${f.distance.noteCatalogue ? `<p>${esc(f.distance.noteCatalogue)}</p>` : ''}`
    : '<p>Non concernée : cette formation se déroule en présentiel.</p>');
  rub('formateur', 'Profil du formateur', `<p>${f.formateur ? esc(f.formateur) : tbc('profil du formateur ' + f.ref)}</p>`);
  rub('evaluation', 'Modalités d’évaluation', fp && fp.evaluation ? `<ul>
    <li><strong>Évaluation des acquis :</strong> ${esc(fp.evaluation)}</li>
    <li><strong>Satisfaction à chaud :</strong> questionnaire en fin de formation.</li>
    <li><strong>Satisfaction à froid :</strong> questionnaire ${tbc('délai après la formation et destinataires (participant, employeur)')}</li></ul>` : `<ul>
    <li><strong>Positionnement en amont :</strong> auto-positionnement individuel initial, avant la formation.</li>
    <li><strong>Évaluation en cours de formation :</strong> exercices pratiques et ateliers réalisés pendant la formation, avec retours du formateur. ${f.evaluationEnCours ? esc(f.evaluationEnCours) : tbc('forme précise de l’évaluation en cours ' + f.ref)}</li>
    <li><strong>Évaluation des acquis :</strong> évaluation individuelle finale des acquis, en fin de formation : ${f.evaluationFinale ? esc(f.evaluationFinale) : tbc('format (QCM, mise en situation…) ' + f.ref)}</li>
    <li><strong>Satisfaction à chaud :</strong> questionnaire en fin de formation.</li>
    <li><strong>Satisfaction à froid :</strong> questionnaire ${tbc('délai après la formation et destinataires (participant, employeur)')}</li></ul>`);
  rub('reconnaissance', 'Reconnaissance', '<p><strong>Formation non certifiante. Une attestation de fin de formation et un certificat de réalisation sont remis.</strong></p>');
  rub('acces', 'Modalités et délais d’accès', `<ul>
    <li>Inscription en ligne avec le bouton « S’inscrire », ou par devis pour une session intra-entreprise.</li>
    <li>L’inscription devient définitive à réception de la convention de formation signée par les deux parties.</li>
    <li>Délai d’accès : ${fp ? esc(FP._meta.delaiAcces) + '.' : tbc('délai minimal entre l’inscription et le début de la session')}</li>
    <li>Une convocation précisant les dates, horaires et lieu est envoyée avant la formation.</li>
    <li>Horaires : ${tbc('horaires des journées ' + f.ref)}</li></ul>`);
  const prixInter = f.intraSeulement ? null : f.tarifInterHT != null ? euros(f.tarifInterHT) + ' HT' : null;
  const tarifsCartes = `<div class="tarifs-fiche">
    <div class="tarif-carte tarif-carte--inter"><p class="tarif-type">Tarif inter-entreprises</p>
      ${f.intraSeulement ? '<p class="tarif-montant tarif-montant--texte">Non proposée en inter</p><p class="tarif-detail">Cette formation est organisée uniquement pour les équipes d’une même entreprise.</p>'
        : prixInter ? `<p class="tarif-montant">${prixInter}</p><p class="tarif-detail">par participant, soit ${euros(ttc)} TTC (TVA&nbsp;${Math.round(TVA * 100)}&nbsp;%)${C.preview && DF._meta.tarifsAConfirmer ? ' <span class="badge badge--brouillon">à confirmer</span>' : ''}</p>`
        : `<p class="tarif-montant tarif-montant--texte">${tbc('tarif ' + f.ref)}</p>`}</div>
    <div class="tarif-carte tarif-carte--intra"><p class="tarif-type">Tarif intra-entreprise</p>
      <p class="tarif-montant tarif-montant--texte">Nous consulter</p><p class="tarif-detail">Devis selon le nombre de participants, le lieu et l’adaptation du programme.</p></div>
  </div>`;
  rub('tarifs', 'Tarifs et modalités de financement', `${tarifsCartes}
    <h3 class="rubrique-sous">Financer la formation</h3>
    <p>Plusieurs solutions existent selon votre situation. Aucune prise en charge n’est automatique : elle dépend des critères de chaque financeur.</p>
    <ul>
      <li><strong>Votre entreprise :</strong> plan de développement des compétences.</li>
      <li><strong>Son OPCO :</strong> pour les entreprises de moins de 50 salariés, selon ses critères.</li>
      <li><strong>France Travail :</strong> POEI en cas de recrutement.</li>
      <li><strong>Travailleurs indépendants :</strong> fonds d’assurance formation.</li></ul>
    <p><strong>Formation non éligible au CPF.</strong></p>
    <p class="liens-rubrique"><a href="${u('financement/simulateur/')}?ref=${encodeURIComponent(f.ref)}">Simuler mon financement pour cette formation</a> <a href="${u('cgv/')}">Conditions générales de vente</a></p>`);
  rub('handicap', 'Accessibilité aux personnes en situation de handicap', `<p>Vous avez un besoin spécifique ? Contactez notre référente handicap avant votre inscription : nous étudions ensemble les adaptations possibles (rythme, supports, outils, accessibilité des locaux).</p>
    <p><strong>${O.referenteHandicap}</strong>, référente handicap · <a href="mailto:${O.emailHandicap}">${O.emailHandicap}</a> · <a href="tel:${O.telephoneIntl}">${O.telephone}</a></p>
    <p>Accessibilité des locaux : ${tbc('accessibilité des salles de formation (Paris, Lyon, Lille)')}</p>`);
  rub('indicateurs', 'Indicateurs de résultats', f.indicateurs
    ? `<div class="tableau-defilant"><table><thead><tr><th>Indicateur</th><th>Résultat</th><th>Période</th><th>Répondants</th><th>Mode de calcul</th></tr></thead><tbody>${f.indicateurs.map(i => `<tr><td>${esc(i.nom)}</td><td>${esc(i.valeur)}</td><td>${esc(i.periode)}</td><td>${esc(i.repondants)}</td><td>${esc(i.calcul)}</td></tr>`).join('')}</tbody></table></div>`
    : '<p>Formation nouvelle, indicateurs publiés à l’issue des premières sessions.</p>');
  rub('contact', 'Contact pédagogique et administratif', `<p>Contact pédagogique : ${tbc('nom du responsable pédagogique')}<br>Contact administratif : ${tbc('nom du contact administratif')}<br>
    <a href="mailto:${O.email}">${O.email}</a> · <a href="tel:${O.telephoneIntl}">${O.telephone}</a></p>`);
  rub('version', 'Version et date de mise à jour', `<p>${esc(f.version)} · Mise à jour : ${f.miseAJour ? dLong(f.miseAJour) : fp && fp.maj ? dLong(fp.maj) : tbc('date de mise à jour de la fiche ' + f.ref)} · Contenu établi d’après le catalogue Formations 2027 (septembre 2026)${fp ? ' et la fiche programme' + (fp.maj ? ' du ' + dLong(fp.maj) : '') : ''}.</p>`);
  rub('associees', 'Formations associées et article lié', `<div class="grille grille--3">${assoc.map(x => carteFormation(x, 3)).join('')}</div>
    <p style="margin-top:1rem"><strong>À lire :</strong> ${art ? (!art.corps ? `« ${esc(art.titre)} » (article à paraître)` : `<a href="${u(urlArticle(art))}">${esc(art.titre)}</a>`) : tbc('article de blog lié ' + f.ref)}</p>`);

  const optsSessions = [['', ps.length ? 'Choisir une session' : 'Aucune session programmée'], ...ps.map(s => [s.debut + '|' + s.ville, `${periode(s)} – ${s.ville}`])];
  const GROUPES = [
    ['La formation en bref', ['public', 'prerequis', 'objectifs']],
    ['Contenu et pédagogie', ['programme', 'methodes', 'distance', 'formateur']],
    ['Évaluation et reconnaissance', ['evaluation', 'reconnaissance']],
    ['Inscription et tarifs', ['acces', 'tarifs', 'handicap']],
    ['Qualité et contacts', ['indicateurs', 'contact', 'version']],
    ['Pour aller plus loin', ['associees']]];
  const numero = id => R.findIndex(r => r.id === id) + 1;
  const parId = id => R.find(r => r.id === id);
  const repere = (libelle, valeur) => `<li><span>${libelle}</span><strong>${valeur}</strong></li>`;
  const datesEncart = ps.slice(0, 3);
  const corps = `
<div class="fiche-entete hero hero--photo"${styleNom(PHOTO_SOUS[f.sousDomaine] || PHOTO_DOMAINE[d.id])}><div class="conteneur">
  <img class="logo-imprime" src="${u('assets/img/logo-bleu.svg')}" alt="ESME Executive Education" width="104" height="142">
  ${ariane(ar)}
  <p><span class="ref">Réf. ${esc(f.ref)}</span><a href="${u(urlDomaine(d.id))}">${esc(d.nom)}</a> · ${esc(f.sousDomaine)}</p>
  <h1>${esc(f.titre)}</h1>
  <p class="chapo">${esc(f.accroche)}.</p>
  <ul class="fiche-reperes ne-pas-imprimer" aria-label="Repères clés">
    ${repere('Durée', `${joursTxt(f.dureeJours)} · ${heuresTxt(f.dureeHeures)}`)}
    ${repere('Format', esc(f.modalites.join(' ou ')))}
    ${repere('Lieu', f.intraSeulement ? 'Dans vos locaux' : esc(villes(f).join(', ') || 'Sur demande'))}
    ${repere('Tarif inter', f.intraSeulement ? 'Non proposée' : prixInter || 'À confirmer')}
  </ul>
  <p class="imprime-seul">${O.nom} · ${O.email} · ${O.telephone}</p>
</div></div>
<div class="section section--fiche"><div class="conteneur fiche-grille">
  <div class="fiche-contenu">
    <nav aria-labelledby="titre-sommaire" class="sommaire-carte ne-pas-imprimer"><h2 id="titre-sommaire">Sur cette page</h2>
      <div class="sommaire-groupes">${GROUPES.map(([g, ids]) => `<div class="sommaire-groupe"><p class="sommaire-groupe-titre">${g}</p><ol start="${numero(ids[0])}">${ids.map(id => `<li><a href="#${id}" data-n="${numero(id)}">${parId(id).titre}</a></li>`).join('')}</ol></div>`).join('')}</div>
    </nav>
    ${GROUPES.map(([g, ids]) => `<div class="groupe-rubriques"><p class="groupe-rubriques-titre ne-pas-imprimer" aria-hidden="true">${g}</p>
      ${ids.map(id => { const r = parId(id); return `<section class="rubrique rubrique--${r.id}" id="${r.id}" aria-labelledby="t-${r.id}"><h2 id="t-${r.id}"><span class="num" aria-hidden="true">${numero(id)}</span>${r.titre}</h2><div class="rubrique-corps">${r.html}</div></section>`; }).join('')}</div>`).join('')}
  </div>
  <aside class="encart" aria-labelledby="titre-encart">
    <h2 id="titre-encart" class="encart-titre">L’essentiel</h2>
    <div class="encart-tarifs">
      <p class="encart-tarif"><span class="encart-tarif-type">Tarif inter</span>${f.intraSeulement ? '<strong class="encart-tarif-valeur encart-tarif-valeur--texte">Non proposée</strong>' : prixInter ? `<strong class="encart-tarif-valeur prix">${prixInter}</strong><span class="encart-tarif-detail">par participant · ${euros(ttc)} TTC</span>` : `<strong class="encart-tarif-valeur">${tbc('tarif ' + f.ref)}</strong>`}</p>
      <p class="encart-tarif"><span class="encart-tarif-type">Tarif intra</span><strong class="encart-tarif-valeur encart-tarif-valeur--texte">Nous consulter</strong><span class="encart-tarif-detail">devis pour votre équipe</span></p>
    </div>
    <div class="groupe-btn">
      ${f.intraSeulement ? '' : '<button class="btn btn--framboise" type="button" data-ouvrir="dlg-inscription">S’inscrire</button>'}
      <button class="btn btn--bleu" type="button" data-ouvrir="dlg-devis">Demander un devis</button>
      <a class="btn btn--contour btn--pdf" href="${u(lienPdf(f))}" download><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 19h16"/></svg>Télécharger le programme<span class="sr-only"> (PDF)</span></a>
    </div>
    <dl>
      <dt>Durée</dt><dd>${joursTxt(f.dureeJours)}${f.consecutifs ? ' consécutifs' : ''} · ${heuresTxt(f.dureeHeures)}</dd>
      <dt>Format</dt><dd>${f.modalites.join(' ou ')}</dd>
      <dt>Lieu</dt><dd>${f.intraSeulement ? 'Dans vos locaux ou sur un lieu à convenir' : `${villes(f).join(', ') || 'Sur demande'}<span class="encart-note">adresse : ${val(DF._meta.lieuxPrecis, 'adresse des salles')}</span>`}</dd>
      <dt>Dates</dt><dd>${f.intraSeulement ? 'À définir avec vous (intra)' : ps.length ? `<ul class="encart-dates">${datesEncart.map(s => `<li>${periode(s)}, ${esc(s.ville)}</li>`).join('')}</ul>${ps.length > datesEncart.length ? `<span class="encart-note">et ${ps.length - datesEncart.length} autre${ps.length - datesEncart.length > 1 ? 's' : ''} date${ps.length - datesEncart.length > 1 ? 's' : ''} au choix à l’inscription</span>` : ''}` : 'Sur demande (intra)'}</dd>
      <dt>Effectif</dt><dd>${f.effectifMin == null && f.effectifMax == null ? 'Précisé sur demande' : `Minimum ${val(f.effectifMin, 'effectif minimum ' + f.ref)} · maximum ${val(f.effectifMax, 'effectif maximum ' + f.ref)}`}</dd>
    </dl>
    <div class="encart-sudria ne-pas-imprimer" hidden><p>Une question sur cette formation ?</p>
      <div><button type="button" class="encart-sudria-btn" data-sudria="texte"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/></svg>Écrire à SudrIA</button>
      <button type="button" class="encart-sudria-btn encart-sudria-btn--voix" data-sudria="voix"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/></svg>Parler à SudrIA</button></div></div>
    <p class="encart-lien ne-pas-imprimer"><a href="${u('financement/simulateur/')}?ref=${encodeURIComponent(f.ref)}">Simuler mon financement</a></p>
    <p class="mention">Formation non certifiante · non éligible au CPF</p>
  </aside>
</div></div>

<dialog id="dlg-inscription" aria-labelledby="dlg-inscription-titre"><div class="dialogue-entete"><h2 id="dlg-inscription-titre">S’inscrire : ${esc(f.ref)}</h2><button class="fermer" type="button">Fermer</button></div>
<div class="dialogue-corps"><form data-formulaire="inscription">
  <p><strong>${esc(f.titre)}</strong></p><input type="hidden" name="ref" value="${esc(f.ref)}">
  ${champs('ins', [{ n: 'session', l: 'Session', t: 'select', o: optsSessions, req: ps.length > 0 }])}
  <div class="ligne">${champs('ins', [{ n: 'prenom', l: 'Prénom du participant', req: 1, ac: 'given-name' }, { n: 'nom', l: 'Nom du participant', req: 1, ac: 'family-name' }])}</div>
  <div class="ligne">${champs('ins', [{ n: 'email', l: 'E-mail', t: 'email', req: 1, ac: 'email' }, { n: 'telephone', l: 'Téléphone', t: 'tel', ac: 'tel' }])}</div>
  <div class="ligne">${champs('ins', [{ n: 'fonction', l: 'Fonction', ac: 'organization-title' }, { n: 'entreprise', l: 'Entreprise (si financement employeur)', ac: 'organization' }])}</div>
  ${champs('ins', [{ n: 'financement', l: 'Financement envisagé', t: 'select', req: 1, o: [['', 'Choisir…'], ['entreprise', 'Mon entreprise'], ['opco', 'Mon entreprise avec son OPCO'], ['france-travail', 'France Travail'], ['fonds', 'Fonds d’assurance formation (indépendant)'], ['personnel', 'Financement personnel']] },
    { n: 'besoin_adaptation', l: 'Besoin d’adaptation (handicap, autre) ?', t: 'textarea', aide: 'Facultatif. Notre référente handicap vous contactera.' }])}
  ${finFormulaire('ins', { cgv: true })}
  <button class="btn btn--framboise" type="submit">Envoyer ma demande d’inscription</button>
  <div class="message-envoi" role="status" hidden></div>
</form></div></dialog>

<dialog id="dlg-devis" aria-labelledby="dlg-devis-titre"><div class="dialogue-entete"><h2 id="dlg-devis-titre">Demander un devis : ${esc(f.ref)}</h2><button class="fermer" type="button">Fermer</button></div>
<div class="dialogue-corps"><form data-formulaire="devis">
  <p><strong>${esc(f.titre)}</strong></p><input type="hidden" name="ref" value="${esc(f.ref)}">
  <div class="ligne">${champs('dev', [{ n: 'format', l: 'Format', t: 'select', req: 1, o: [['', 'Choisir…'], ['inter', 'Inter-entreprises'], ['intra', 'Intra-entreprise'], ['sur-mesure', 'Sur-mesure']] }, { n: 'participants', l: 'Nombre de participants', t: 'number', min: 1, req: 1 }])}</div>
  ${champs('dev', [{ n: 'session', l: 'Session souhaitée (inter)', t: 'select', o: optsSessions }])}
  <div class="ligne">${champs('dev', [{ n: 'entreprise', l: 'Entreprise', req: 1, ac: 'organization' }, { n: 'siret', l: 'SIRET (facultatif)' }])}</div>
  <div class="ligne">${champs('dev', [{ n: 'prenom', l: 'Prénom', req: 1, ac: 'given-name' }, { n: 'nom', l: 'Nom', req: 1, ac: 'family-name' }])}</div>
  <div class="ligne">${champs('dev', [{ n: 'email', l: 'E-mail', t: 'email', req: 1, ac: 'email' }, { n: 'telephone', l: 'Téléphone', t: 'tel', ac: 'tel' }])}</div>
  ${champs('dev', [{ n: 'message', l: 'Précisions (lieu, dates, adaptations)', t: 'textarea' }])}
  ${finFormulaire('dev')}
  <button class="btn btn--bleu" type="submit">Envoyer ma demande de devis</button>
  <div class="message-envoi" role="status" hidden></div>
</form></div></dialog>`;
  const ldCourse = { '@context': 'https://schema.org', '@type': 'Course', name: f.titre, courseCode: f.ref, description: f.objectifGeneral, url: abs(chemin), inLanguage: 'fr',
    provider: { '@type': 'EducationalOrganization', name: O.nom, sameAs: C.siteUrl }, timeRequired: 'PT' + String(f.dureeHeures).replace('.5', 'H30M').replace(/^(\d+)$/, '$1H'),
    educationalLevel: f.niveau || undefined, teaches: objectifs, coursePrerequisites: f.prerequis.join(' '),
    offers: f.tarifInterHT != null ? { '@type': 'Offer', category: 'Paid', price: f.tarifInterHT, priceCurrency: 'EUR', priceSpecification: { '@type': 'PriceSpecification', price: f.tarifInterHT, priceCurrency: 'EUR', valueAddedTaxIncluded: false } } : undefined,
    hasCourseInstance: ps.map(s => ({ '@type': 'CourseInstance', courseMode: 'Onsite', startDate: s.debut, endDate: s.fin, location: { '@type': 'Place', name: s.ville, address: { '@type': 'PostalAddress', addressLocality: s.ville, addressCountry: 'FR' } } })) };
  ldCourse.timeRequired = f.dureeHeures % 1 ? `PT${Math.floor(f.dureeHeures)}H30M` : `PT${f.dureeHeures}H`;
  page({ chemin, titre: `${f.ref} – ${f.titre} | ESME Executive Education`.slice(0, 120),
    description: `${f.titre} : ${heuresTxt(f.dureeHeures)}, ${f.modalites.join(' ou ').toLowerCase()}. ${f.objectifGeneral}.`.slice(0, 158),
    section: 'formations', corps, jsonld: [ldCourse, ldAriane(ar)] });
}

/* ---------- Simulateur ---------- */
function pageSimulateur() {
  const chemin = 'financement/simulateur/';
  pageCourante = '/' + chemin;
  const ar = [['Accueil', ''], ['Financement', 'financement/'], ['Simulateur', chemin]];
  const opts = DF.domaines.map(d => `<optgroup label="${esc(d.nom)}">${DF.formations.filter(f => f.domaine === d.id).map(f => `<option value="${esc(f.ref)}">${esc(f.ref)} – ${esc(f.titre)}</option>`).join('')}</optgroup>`).join('');
  const radios = (nom, liste, req = true) => `<div class="choix">${liste.map(([v, l, s], i) => `<label><input type="radio" name="${nom}" value="${v}"${req ? ' required' : ''}><span>${l}${s ? `<small>${s}</small>` : ''}</span></label>`).join('')}</div>`;
  const faq = [
    { q: 'Le résultat est-il garanti ?', r: 'Non. La simulation est indicative et non contractuelle : seul l’accord de l’organisme financeur fait foi. Elle vous aide à savoir à qui vous adresser et quelles pièces préparer.' },
    { q: 'Pourquoi le simulateur affiche-t-il « Montant à confirmer » ?', r: 'Les règles de prise en charge changent selon l’OPCO, la branche et le moment de l’année. Nous n’affichons un montant que lorsque le barème a été vérifié sur le site officiel du financeur. Sinon, nous préférons ne pas l’estimer.' },
    { q: 'Mes réponses sont-elles enregistrées ?', r: 'Non. Le calcul se fait dans votre navigateur. Vos coordonnées ne sont demandées que si vous choisissez de recevoir la simulation.' },
  ];
  const corps = `
<section class="hero hero--page trame"><div class="conteneur">${ariane(ar)}
  <h1>Simulez le financement de votre formation</h1>
  <p class="chapo">Quatre questions, moins de 2 minutes : vous obtenez le coût, les pistes de financement, une estimation du reste à charge, les démarches et les pièces à prévoir. Sans laisser vos coordonnées.</p>
</div></section>
<section class="section"><div class="conteneur simulateur" id="simulateur" data-tva="${TVA}">
  <ol class="progression" aria-label="Étapes du simulateur"><li>Votre profil</li><li>Votre situation</li><li>La formation</li><li>Résultat</li></ol>
  <form id="form-sim" novalidate onsubmit="return false">
    <section class="etape-sim" aria-labelledby="sim-t1"><h2 id="sim-t1">Vous êtes…</h2>
      <fieldset><legend class="sr-only">Votre profil</legend>${radios('profil', [['entreprise', 'Une entreprise', 'Dirigeant, RH, responsable formation'], ['salarie', 'Salarié', 'Vous souhaitez suivre une formation'], ['demandeur', 'Demandeur d’emploi', 'Inscrit ou non à France Travail'], ['independant', 'Indépendant', 'Profession libérale, artisan, dirigeant non salarié'], ['particulier', 'Particulier', 'Vous financez vous-même']])}</fieldset>
      <div class="nav-etapes"><span></span><button class="btn btn--bleu" type="button" data-suivant>Continuer</button></div>
    </section>
    <section class="etape-sim" aria-labelledby="sim-t2" hidden><h2 id="sim-t2">Votre situation</h2>
      <div data-pour="entreprise">
        <fieldset><legend><strong>Effectif de l’entreprise</strong></legend>${radios('effectif', [['moins-11', 'Moins de 11 salariés'], ['11-49', '11 à 49 salariés'], ['50-plus', '50 salariés et plus']])}</fieldset>
        <div class="champ"><label for="sim-opco">OPCO de l’entreprise</label><span class="aide" id="sim-opco-aide">Il dépend de votre convention collective, indiquée sur les bulletins de paie.</span>
          <select id="sim-opco" name="opco" required aria-describedby="sim-opco-aide"><option value="">Choisir…</option><option value="nsp">Je ne sais pas</option>${DB.opco.map(o => `<option value="${o.id}">${esc(o.nom)} – ${esc(o.branche.replace(' (à vérifier)', ''))}</option>`).join('')}</select></div>
        <div class="champ"><label for="sim-nbsal">Nombre de salariés à former</label><input id="sim-nbsal" name="nbSalaries" type="number" min="1" value="1" required></div>
        <fieldset><legend><strong>Prévoyez-vous un recrutement lié à cette formation ?</strong></legend>${radios('recrutement', [['oui', 'Oui'], ['non', 'Non']])}</fieldset>
        <fieldset id="bloc-recrute-de" hidden><legend><strong>Le candidat est-il demandeur d’emploi inscrit à France Travail ?</strong></legend>${radios('recruteDE', [['oui', 'Oui'], ['non', 'Non'], ['nsp', 'Je ne sais pas encore']])}</fieldset>
      </div>
      <div data-pour="demandeur">
        <fieldset><legend><strong>Êtes-vous inscrit à France Travail ?</strong></legend>${radios('inscritFT', [['oui', 'Oui'], ['non', 'Non']])}</fieldset>
        <fieldset><legend><strong>Avez-vous une promesse ou un projet d’embauche lié à cette formation ?</strong></legend>${radios('promesse', [['oui', 'Oui'], ['non', 'Non']])}</fieldset>
      </div>
      <div data-pour="independant">
        <div class="champ"><label for="sim-fonds">Votre activité et votre fonds d’assurance formation</label>
          <select id="sim-fonds" name="fonds" required><option value="">Choisir…</option>${DB.fondsIndependants.map(x => `<option value="${x.id}">${esc(x.activite.replace(' (à vérifier)', ''))} : ${esc(x.nom)}</option>`).join('')}<option value="nsp">Je ne sais pas</option></select></div>
      </div>
      <div data-pour="salarie particulier"><p>Pas de question supplémentaire pour votre profil. Passez à l’étape suivante.</p></div>
      <div class="nav-etapes"><button class="btn btn--contour" type="button" data-precedent>Retour</button><button class="btn btn--bleu" type="button" data-suivant>Continuer</button></div>
    </section>
    <section class="etape-sim" aria-labelledby="sim-t3" hidden><h2 id="sim-t3">La formation</h2>
      <div class="champ"><label for="sim-formation">Formation du catalogue</label><select id="sim-formation" name="ref" required><option value="">Choisir une formation…</option>${opts}</select>
        <p class="aide" id="sim-info-formation" aria-live="polite"></p></div>
      <fieldset><legend><strong>Format</strong></legend>${radios('format', [['inter', 'Inter-entreprises', 'Session à date fixe avec d’autres entreprises'], ['intra', 'Intra-entreprise', 'Session pour vos seuls collaborateurs, sur devis']])}</fieldset>
      <div class="champ"><label for="sim-part">Nombre de participants</label><input id="sim-part" name="participants" type="number" min="1" value="1" required></div>
      <div class="nav-etapes"><button class="btn btn--contour" type="button" data-precedent>Retour</button><button class="btn btn--framboise" type="button" data-suivant>Voir le résultat</button></div>
    </section>
    <section class="etape-sim resultat-sim" aria-labelledby="sim-t4" hidden><h2 id="sim-t4">Votre simulation</h2>
      <div id="resultat" aria-live="polite"></div>
      <h3>Et maintenant ?</h3>
      <div class="groupe-btn">
        <button class="btn btn--bleu" type="button" data-ouvrir="dlg-recevoir">Recevoir ma simulation</button>
        <a class="btn btn--contour" id="sim-lien-devis" data-base="${u('contact/')}" href="${u('contact/')}?objet=devis">Demander un devis</a>
        ${btnRdv('btn btn--framboise')}
      </div>
      <div class="nav-etapes"><button class="btn btn--contour" type="button" data-precedent>Modifier mes réponses</button></div>
    </section>
  </form>
</div></section>
<dialog id="dlg-recevoir" aria-labelledby="dlg-recevoir-titre"><div class="dialogue-entete"><h2 id="dlg-recevoir-titre">Recevoir ma simulation</h2><button class="fermer" type="button">Fermer</button></div>
<div class="dialogue-corps"><form data-formulaire="simulation"><input type="hidden" name="simulation" id="sim-resume">
  <div class="ligne">${champs('rec', [{ n: 'prenom', l: 'Prénom', req: 1, ac: 'given-name' }, { n: 'email', l: 'E-mail', t: 'email', req: 1, ac: 'email' }])}</div>
  ${finFormulaire('rec')}
  <button class="btn btn--bleu" type="submit">Recevoir par e-mail</button><div class="message-envoi" role="status" hidden></div>
</form></div></dialog>
<section class="section section--creme"><div class="conteneur"><h2>Questions sur le simulateur</h2>${faqHtml(faq)}</div></section>`;
  const simForm = DF.formations.map(f => ({ ref: f.ref, titre: f.titre, tarifInterHT: f.tarifInterHT, intraSeulement: !!f.intraSeulement, dureeHeures: f.dureeHeures, anneeSessions: [...new Set((f.sessions || []).map(s => +s.debut.slice(0, 4)))], dureeJours: f.dureeJours, dureeTexte: `${joursTxt(f.dureeJours)} (${heuresTxt(f.dureeHeures)})` }));
  page({ chemin, titre: 'Simulateur de financement de formation | ESME Executive Education',
    description: 'Estimez en 2 minutes les financements possibles (OPCO, plan de développement des compétences, POEI, France Travail) et le reste à charge de votre formation.',
    section: 'financement', corps, jsonld: [ldAriane(ar), ldFaq(faq)], scripts: ['assets/js/simulateur.js'],
    donnees: `<script type="application/json" id="sim-formations">${JSON.stringify(simForm)}</script><script type="application/json" id="sim-baremes">${JSON.stringify(DB)}</script>` });
}

/* ---------- Article ---------- */
function pageArticle(a) {
  const chemin = urlArticle(a);
  pageCourante = '/' + chemin;
  const mots = a.corps.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(mots / 220));
  const toc = [...a.corps.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map(m => [m[1], m[2]]);
  const ar = [['Accueil', ''], ['Ressources', 'ressources/'], ['Blog', 'ressources/blog/'], [a.titre, chemin]];
  const liees = a.formationsLiees.map(r => DF.formations.find(f => f.ref === r)).filter(Boolean);
  const corps = `
<section class="hero hero--page ${PHOTO_ARTICLE[a.slug] ? 'hero--photo' : 'trame'}"${styleNom(PHOTO_ARTICLE[a.slug])}><div class="conteneur">${ariane(ar)}
  <p><span class="badge badge--rose">${esc(a.categorie)}</span>${a.statut === 'brouillon' ? ' <span class="badge badge--brouillon">Brouillon : en attente de validation, non publié</span>' : ''}</p>
  <h1>${esc(a.titre)}</h1>
  <p class="chapo">${esc(a.resume)}</p>
  <p class="meta-article"><span>Par ${esc(DA._meta.auteur)}</span><span>Publié le <time datetime="${a.date}">${dLong(a.date)}</time></span><span>Lecture : ${minutes} min</span></p>
</div></section>
<div class="section"><div class="conteneur article-grille">
  <aside><nav class="toc" aria-labelledby="titre-toc"><h2 id="titre-toc" style="font-size:1.1rem">Sommaire</h2><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}<li><a href="#faq-article">Questions fréquentes</a></li><li><a href="#sources">Sources</a></li></ol></nav></aside>
  <article class="article-corps">
    ${a.corps.replace(/(<p>Pour avoir une première idée[^<]*<\/p>)/, `$1<p><a class="btn btn--framboise" href="${u('financement/simulateur/')}">Simuler mon financement</a></p>`)}
    <section id="faq-article" aria-labelledby="t-faq-art"><h2 id="t-faq-art">Questions fréquentes</h2>${faqHtml(a.faq)}</section>
    <section id="sources" aria-labelledby="t-sources"><h2 id="t-sources">Sources</h2>
      ${a.liensAVerifier && C.preview ? '<p class="encadre" style="font-size:.9rem"><strong>À vérifier avant publication :</strong> les sites officiels n’étaient pas accessibles lors de la rédaction. Contrôler chaque lien et chaque article de loi cité.</p>' : ''}
      <ul class="sources">${a.sources.map(s => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.titre)}</a></li>`).join('')}</ul></section>
    <section aria-labelledby="t-liees"><h2 id="t-liees">Formations liées</h2><div class="grille grille--2">${liees.map(f => carteFormation(f)).join('')}</div></section>
    <div class="encadre" style="margin-top:2rem"><h2 style="margin-top:0;font-size:1.3rem">Un projet de formation ?</h2><p>Nous vous aidons à choisir la formation et à identifier le bon financement.</p><div class="groupe-btn">${btnRdv('btn btn--framboise')}<a class="btn btn--contour" href="${u('contact/')}">Nous écrire</a></div></div>
  </article>
</div></div>`;
  page({ chemin, titre: `${a.titre} | ESME Executive Education`, description: a.resume.slice(0, 158), section: 'ressources', corps, noindex: a.statut !== 'publie',
    jsonld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: a.titre, description: a.resume, datePublished: a.date, dateModified: a.date, inLanguage: 'fr',
      author: { '@type': 'Organization', name: DA._meta.auteur }, publisher: { '@type': 'Organization', name: O.nom, logo: { '@type': 'ImageObject', url: abs('assets/img/logo-bleu.svg') } }, mainEntityOfPage: abs(chemin) },
      ldFaq(a.faq), ldAriane(ar)] });
}

/* ---------- Génération ---------- */
const ctx = { PHOTO_ARTICLE, PHOTO_PAGE, styleNom, photo, articleVisible, C, O, DF, DA, DB, TVA, AUJ, esc, tbc, val, u, abs, euros, MOIS, dLong, dCourt, periode, heuresTxt, joursTxt, domaine, urlDomaine, urlFiche, urlArticle, prochaines, villes, nomPdf, lienPdf,
  btnRdv, encartPlan, ariane, ldAriane, page, indexRecherche, formRecherche, prixHT, carteFormation, CHAMP_TRI, champs, finFormulaire, formulaireContact, faqHtml, ldFaq, OPT_PROFIL, LEGAL, NAV,
  setPage: p => { pageCourante = p; } };
accueil();
const domainesAConstruire = TOUT ? DF.domaines : DF.domaines.filter(d => d.id === C.domaineEtape2);
domainesAConstruire.forEach(pageDomaine);
const fichesAConstruire = TOUT ? DF.formations : DF.formations.filter(f => f.ref === C.ficheEtape2);
fichesAConstruire.forEach(ficheProgramme);
pageSimulateur();
// Supprime les pages d'articles non publiés laissées par une génération précédente
DA.articles.filter(a => !articleVisible(a)).forEach(a => fs.rmSync(path.join(RACINE, urlArticle(a)), { recursive: true, force: true }));
const articlesAConstruire = DA.articles.filter(a => articleVisible(a) && (TOUT || a.slug === C.articleEtape2));
articlesAConstruire.forEach(pageArticle);
if (TOUT) require('./pages')(ctx);

// Sitemap et robots (pages indexables uniquement)
const indexables = generees.filter(g => !g.noindex);
fs.writeFileSync(path.join(RACINE, 'docs/pages-hors-sitemap.txt'), generees.filter(g => !indexables.includes(g)).map(g => '/' + g.chemin).join('\n') + '\n');
fs.writeFileSync(path.join(RACINE, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexables.map(g => `  <url><loc>${abs(g.chemin)}</loc><lastmod>${AUJ}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(RACINE, 'robots.txt'), C.preview ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${abs('sitemap.xml')}\n`);

// Liste des [À COMPLÉTER]
const lignes = [...aCompleter.entries()].sort((a, b) => a[0].localeCompare(b[0], 'fr')).map(([l, pages]) => `| ${l} | ${[...pages].join(', ')} |`);
fs.mkdirSync(path.join(RACINE, 'docs'), { recursive: true });
fs.writeFileSync(path.join(RACINE, 'docs', 'a-completer-pages.md'), `# [À COMPLÉTER] relevés dans les pages générées\n\nGénéré automatiquement par build/build.js le ${AUJ}. ${aCompleter.size} éléments.\n\n| Donnée manquante | Pages |\n|---|---|\n${lignes.join('\n')}\n`);

// Synthèse : libellés regroupés sans la référence de formation
const refs = DF.formations.map(f => f.ref).sort((a, b) => b.length - a.length);
const groupes = new Map();
for (const [l, pages] of aCompleter) {
  const ref = refs.find(r => l.endsWith(' ' + r));
  const cle = ref ? l.slice(0, -ref.length - 1) : l;
  if (!groupes.has(cle)) groupes.set(cle, { refs: new Set(), pages: new Set() });
  if (ref) groupes.get(cle).refs.add(ref);
  pages.forEach(p => groupes.get(cle).pages.add(p));
}
fs.writeFileSync(path.join(RACINE, 'docs', 'a-completer-synthese.md'), `# [À COMPLÉTER] : synthèse\n\nGénéré par build/build.js le ${AUJ}. ${groupes.size} données manquantes distinctes (${aCompleter.size} occurrences). Détail page par page : a-completer-pages.md.\n\n| Donnée manquante | Formations concernées | Nombre de pages |\n|---|---|---|\n` +
  [...groupes.entries()].sort((a, b) => b[1].pages.size - a[1].pages.size).map(([l, g]) => `| ${l} | ${g.refs.size ? (g.refs.size === DF.formations.length ? 'toutes (' + g.refs.size + ')' : [...g.refs].join(', ')) : '—'} | ${g.pages.size} |`).join('\n') + '\n');
// Liens internes vers des pages non encore générées
const liensAbsents = new Set();
generees.forEach(g => {
  const html = fs.readFileSync(path.join(RACINE, g.chemin, 'index.html'), 'utf8');
  for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const p = m[1].replace(C.basePath, '');
    if (p.startsWith('assets/')) { if (!fs.existsSync(path.join(RACINE, p))) liensAbsents.add(p); continue; }
    if (!construites.has(p) && !p.endsWith('.xml')) liensAbsents.add(p);
  }
});
{
  const groupesN = new Map();
  for (const [l, v] of neutres) { const k = l.replace(/ [A-Z]+ \d+$/, ''); if (!groupesN.has(k)) groupesN.set(k, { ...v, pages: new Set() }); v.pages.forEach(p => groupesN.get(k).pages.add(p)); }
  const cel = t => (t || '(mention retirée)').replace(/\|/g, '/');
  fs.writeFileSync(path.join(RACINE, 'docs', 'formulations-neutres.md'), `# Formulations neutres et données sourcées\n\nGénéré par build/build.js le ${AUJ}. Décision du 18/12/2026 : chaque [À COMPLÉTER] connu est remplacé par une donnée sourcée ou par une formulation neutre (aucun chiffre, nom, date ou promesse inventé). Remplacer les formulations « neutre » dès que la donnée réelle est connue (fichier build/neutre.js).\n\n| Donnée | Texte affiché | Source | Pages |\n|---|---|---|---|\n` +
    [...groupesN].sort((a, b) => a[0].localeCompare(b[0], 'fr')).map(([k, v]) => `| ${k} | ${cel(v.texte)} | ${v.source} | ${v.pages.size} |`).join('\n') + '\n');
}
console.log(`${generees.length} pages générées, ${aCompleter.size} [À COMPLÉTER], ${liensAbsents.size} liens vers des pages pas encore générées.`);
fs.writeFileSync(path.join(RACINE, 'docs', 'liens-pages-a-venir.txt'), [...liensAbsents].sort().join('\n') + '\n');
