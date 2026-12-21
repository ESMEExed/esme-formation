/* Pages de l'étape 3 : catalogue, calendrier, recrutement, dispositifs, financement, profils,
   ressources, à propos, contact, pages légales, plan du site, 404.
   Appelé par build.js avec le contexte de génération (fonctions et données partagées). */
const fs = require('fs');
const path = require('path');
const K = require('./composants');

module.exports = function (X) {
  const { C, O, DF, DA, DB, TVA, AUJ, esc, tbc, u, abs, euros, MOIS, dLong, dCourt, periode, heuresTxt, joursTxt, domaine, urlDomaine, urlFiche, urlArticle,
    prochaines, villes, nomPdf, btnRdv, ariane, ldAriane, page, indexRecherche, carteFormation, CHAMP_TRI, champs, finFormulaire, formulaireContact, faqHtml, ldFaq,
    OPT_PROFIL, LEGAL, NAV, setPage } = X;
  const FT = 'https://www.francetravail.fr/';
  const ext = (url, texte) => `<a href="${esc(url)}" rel="noopener">${texte}</a>`;
  const lien = (p, t) => `<a href="${u(p)}">${t}</a>`;
  const sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const ancre = s => sansAccent(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const articlesVisibles = DA.articles.filter(X.articleVisible);
  const lienArticle = slug => { const a = DA.articles.find(x => x.slug === slug); return X.articleVisible(a) ? lien(urlArticle(a), esc(a.titre)) : (a ? `« ${esc(a.titre)} » (à paraître)` : ''); };
  const poeiFT = (DB.franceTravail || []).find(x => x.id === 'poei') || {};
  const aifFT = (DB.franceTravail || []).find(x => x.id === 'aif') || {};
  const sourceFT = b => (b && b.source && b.verifie !== undefined) ? b.source : FT;

  /* Gabarit de page de contenu */
  function simple({ chemin, titre, h1, chapo, description, section = '', ar, corps, faq, jsonld = [], noindex = false, donnees = '', scripts = [], large = false, brut = false }) {
    setPage('/' + chemin);
    const fil = ar || [['Accueil', ''], [h1, chemin]];
    const html = `
<section class="hero hero--page ${X.PHOTO_PAGE[chemin] ? 'hero--photo' : 'trame'}"${X.styleNom(X.PHOTO_PAGE[chemin])}><div class="conteneur">${ariane(fil)}
  <h1>${h1}</h1>${chapo ? `\n  <p class="chapo">${chapo}</p>` : ''}
</div></section>
${brut ? (typeof corps === 'function' ? corps() : corps) : `<div class="section"><div class="conteneur${large ? '' : ' contenu-texte'}">
${typeof corps === 'function' ? corps() : corps}
</div></div>`}
${faq ? `<section class="section section--creme" aria-labelledby="titre-faq-page"><div class="conteneur"><h2 id="titre-faq-page">Questions fréquentes</h2>${faqHtml(faq)}</div></section>` : ''}`;
    page({ chemin, titre: `${titre || h1.replace(/<[^>]+>/g, '')} | ESME Executive Education`, description, section, corps: html, noindex, donnees, scripts,
      jsonld: [ldAriane(fil), ...(faq ? [ldFaq(faq)] : []), ...jsonld] });
  }
  const cta = (titre, texte, boutons) => `<div class="encadre encadre--cta"><h2>${titre}</h2><p>${texte}</p><div class="groupe-btn">${boutons}</div></div>`;
  const btn = (p, t, cls = 'btn btn--bleu') => `<a class="${cls}" href="${u(p)}">${t}</a>`;
  const ctaStandard = cta('Un projet de formation ?', 'Nous vous aidons à choisir la formation, le format et le financement adaptés.',
    btnRdv('btn btn--framboise') + btn('financement/simulateur/', 'Simuler mon financement', 'btn btn--bleu') + btn('contact/', 'Nous écrire', 'btn btn--contour'));

  /* ===================== FORMATIONS ===================== */
  function filtresFormations(prefixe, liste, avecDomaine) {
    const v = [...new Set(liste.flatMap(villes))].sort();
    const m = [...new Set(liste.flatMap(f => prochaines(f).map(s => s.debut.slice(0, 7))))].sort();
    const sous = [...new Set(liste.map(f => f.sousDomaine))];
    return `<div class="filtres" data-filtres role="search" aria-label="Filtrer les formations">
    ${champs(prefixe, [
      { n: 'q', l: 'Mot-clé', t: 'search' },
      CHAMP_TRI(avecDomaine ? 'par domaine' : 'par sous-domaine'),
      ...(avecDomaine ? [{ n: 'domaine', l: 'Domaine', t: 'select', o: [['', 'Tous'], ...DF.domaines.map(d => [d.id, d.nom])] }] : []),
      { n: 'sous', l: 'Sous-domaine', t: 'select', o: [['', 'Tous'], ...sous.map(s => [s, s])] },
      { n: 'niveau', l: 'Niveau', t: 'select', o: [['', 'Tous'], ...[...new Set(liste.map(f => f.niveau).filter(Boolean))].map(n => [n, n])] },
      { n: 'duree', l: 'Durée', t: 'select', o: [['', 'Toutes'], ['courte', '1 jour ou moins'], ['moyenne', '2 à 3 jours'], ['longue', '4 jours et plus']] },
      { n: 'modalite', l: 'Modalité', t: 'select', o: [['', 'Toutes'], ['présentiel', 'Présentiel'], ['distanciel', 'Distanciel']] },
      { n: 'ville', l: 'Ville', t: 'select', o: [['', 'Toutes'], ...v.map(x => [x, x])] },
      { n: 'mois', l: 'Mois', t: 'select', o: [['', 'Tous'], ...m.map(x => [x, MOIS[+x.slice(5) - 1].replace(/^./, c => c.toUpperCase()) + ' ' + x.slice(0, 4)])] },
      { n: 'dispositif', l: 'Dispositif', t: 'select', o: [['', 'Tous'], ['inter', 'Inter-entreprises'], ['intra', 'Intra-entreprise'], ['sur-mesure', 'Sur-mesure']] },
    ])}
    <button class="btn btn--contour btn--petit" type="button" data-reinitialiser>Réinitialiser</button></div>
  <p class="resultats-compte" role="status" aria-live="polite"></p>
  <p class="aucun-resultat" hidden>Aucune formation ne correspond à ces critères. Élargissez votre recherche ou ${lien('dispositifs/sur-mesure/', 'demandez une formation sur-mesure')}.</p>`;
  }
  simple({ chemin: 'formations/', h1: 'Toutes nos formations', titre: `Catalogue : ${DF.formations.length} formations professionnelles`,
    chapo: `${DF.formations.length} formations courtes en 4 domaines, en inter-entreprises, en intra-entreprise ou sur-mesure. Formations non certifiantes : une attestation de fin de formation et un certificat de réalisation sont remis.`,
    description: `Catalogue ${DF.formations.length} formations : énergies et services, industrie, numérique, management de la transformation. Filtres par domaine, durée, ville, mois et dispositif.`,
    section: 'formations', ar: [['Accueil', ''], ['Formations', 'formations/']], large: true, donnees: indexRecherche(),
    corps: () => `
  <div class="groupe-btn" style="margin-bottom:1.5rem">${DF.domaines.map(d => btn(urlDomaine(d.id), d.nom, 'btn btn--contour btn--petit')).join('')}${btn('formations/calendrier/', 'Calendrier des sessions', 'btn btn--contour btn--petit')}${btn('formations/catalogue-pdf/', 'Catalogue PDF', 'btn btn--contour btn--petit')}</div>
  ${filtresFormations('ff', DF.formations, true)}
  ${DF.domaines.map(d => `<section class="groupe-sous" data-groupe-sous aria-labelledby="g-${d.id}" style="margin-bottom:2.5rem"><h2 id="g-${d.id}">${lien(urlDomaine(d.id), esc(d.nom))} <span class="badge">${DF.formations.filter(f => f.domaine === d.id).length}</span></h2>
    <div class="grille grille--3">${DF.formations.filter(f => f.domaine === d.id).map(f => carteFormation(f)).join('')}</div></section>`).join('')}
  ${ctaStandard}` });

  // Calendrier
  const sessions = DF.formations.flatMap(f => prochaines(f).map(s => ({ f, s }))).sort((a, b) => a.s.debut.localeCompare(b.s.debut));
  const parMois = {};
  sessions.forEach(x => { (parMois[x.s.debut.slice(0, 7)] = parMois[x.s.debut.slice(0, 7)] || []).push(x); });
  const toutesVilles = [...new Set(sessions.map(x => x.s.ville))].sort();
  simple({ chemin: 'formations/calendrier/', h1: 'Calendrier des sessions inter-entreprises', titre: 'Calendrier des sessions 2027',
    chapo: `${sessions.length} sessions programmées à ${toutesVilles.join(', ')}. Dates à confirmer à l’inscription.`,
    description: `Calendrier des ${sessions.length} sessions inter-entreprises 2027 d’ESME Executive Education : dates, villes, durées et tarifs.`,
    section: 'formations', ar: [['Accueil', ''], ['Formations', 'formations/'], ['Calendrier', 'formations/calendrier/']], large: true,
    corps: () => `
  ${C.preview ? '<p class="encadre" style="font-size:.9rem"><strong>À confirmer :</strong> dates et villes reprises du Catalogue Inter 2027 (dépôt d’exemple). Adresses précises des salles : ' + tbc('adresses des salles') + '</p>' : ''}
  <div class="filtres" data-filtres data-unite="session|sessions" role="search" aria-label="Filtrer les sessions">
    ${champs('cal', [{ n: 'q', l: 'Mot-clé', t: 'search' }, { n: 'domaine', l: 'Domaine', t: 'select', o: [['', 'Tous'], ...DF.domaines.map(d => [d.id, d.nom])] }, { n: 'ville', l: 'Ville', t: 'select', o: [['', 'Toutes'], ...toutesVilles.map(v => [v, v])] }])}
    <button class="btn btn--contour btn--petit" type="button" data-reinitialiser>Réinitialiser</button></div>
  <p class="resultats-compte" role="status" aria-live="polite"></p><p class="aucun-resultat" hidden>Aucune session ne correspond à ces critères.</p>
  ${Object.entries(parMois).map(([m, liste]) => `<section data-groupe-sous aria-labelledby="m-${m}" style="margin-bottom:2rem"><h2 id="m-${m}">${MOIS[+m.slice(5) - 1].replace(/^./, c => c.toUpperCase())} ${m.slice(0, 4)}</h2>
    <div class="tableau-defilant"><table class="tableau-sessions"><thead><tr><th scope="col">Dates</th><th scope="col">Formation</th><th scope="col">Ville</th><th scope="col">Durée</th><th scope="col">Tarif HT</th></tr></thead><tbody>
    ${liste.map(({ f, s }) => `<tr data-formation data-domaine="${f.domaine}" data-cle="${esc(f.ref + ' ' + f.titre + ' ' + f.sousDomaine)}" data-villes="${esc(s.ville)}"><td>${periode(s).replace(/^./, c => c.toUpperCase())}</td><td><a href="${u(urlFiche(f))}">${esc(f.titre)}</a><br><span class="ref">${esc(f.ref)} · ${esc(domaine(f.domaine).nom)}</span></td><td>${esc(s.ville)}</td><td>${heuresTxt(f.dureeHeures)}</td><td>${f.tarifInterHT != null ? euros(f.tarifInterHT) : tbc('tarif ' + f.ref)}</td></tr>`).join('')}
    </tbody></table></div></section>`).join('')}
  ${ctaStandard}` });

  // Catalogue PDF
  simple({ chemin: 'formations/catalogue-pdf/', h1: 'Catalogue PDF et fiches programmes', titre: 'Catalogue PDF Formations 2027',
    chapo: 'Téléchargez le catalogue complet ou la fiche programme d’une formation.',
    description: 'Téléchargez le catalogue Formations 2027 d’ESME Executive Education et les fiches programmes PDF de chaque formation.',
    section: 'formations', ar: [['Accueil', ''], ['Formations', 'formations/'], ['Catalogue PDF', 'formations/catalogue-pdf/']],
    corps: () => `
  <div class="encadre"><h2 style="margin-top:0">Catalogue Formations 2027</h2><p>Les ${DF.formations.length} programmes, notre démarche sur-mesure et nos conditions générales de vente (mise à jour de septembre 2026).</p>
    <p><a class="btn btn--bleu" href="${u('assets/pdf/ESME-EE_Catalogue_Formations_2027.pdf')}" download>Télécharger le catalogue<span class="sr-only"> (PDF, ${(fs.statSync(path.join(__dirname, '..', 'assets/pdf/ESME-EE_Catalogue_Formations_2027.pdf')).size / 1048576).toFixed(1).replace('.', ',')} Mo)</span></a> <span class="aide">PDF, ${(fs.statSync(path.join(__dirname, '..', 'assets/pdf/ESME-EE_Catalogue_Formations_2027.pdf')).size / 1048576).toFixed(1).replace('.', ',')} Mo</span></p>
    ${C.preview ? '<p class="aide">Le catalogue PDF contient des erreurs relevées à l’étape 1 (adresse, copier-coller de programmes). À remplacer par une version corrigée : ' + tbc('catalogue PDF corrigé') + '</p>' : ''}</div>
  <h2>Fiches programmes</h2>
  <p>Chaque fiche reprend le contenu de la page de la formation : objectifs, programme, modalités, tarifs, accessibilité. Nommage provisoire, en attente du modèle de fiche ESME ${C.preview ? tbc('modèle et nommage des fiches PDF') : ''}.</p>
  ${DF.domaines.map(d => `<h3>${esc(d.nom)}</h3><ul class="liste-pdf">${DF.formations.filter(f => f.domaine === d.id).map(f => `<li><a href="${u('assets/pdf/' + nomPdf(f))}" download>${esc(f.ref)} – ${esc(f.titre)}<span class="sr-only"> (PDF)</span></a></li>`).join('')}</ul>`).join('')}` });

  /* ===================== FORMATION ET RECRUTEMENT ===================== */
  const formRecrute = `<form class="formulaire" data-formulaire="poei-recruteur" aria-labelledby="t-recrute" id="je-recrute">
    <h3 id="t-recrute">Je recrute</h3>
    <div class="ligne">${champs('rec', [{ n: 'entreprise', l: 'Entreprise', req: 1, ac: 'organization' }, { n: 'siret', l: 'SIRET (facultatif)' }])}</div>
    <div class="ligne">${champs('rec', [{ n: 'prenom', l: 'Prénom', req: 1, ac: 'given-name' }, { n: 'nom', l: 'Nom', req: 1, ac: 'family-name' }])}</div>
    <div class="ligne">${champs('rec', [{ n: 'email', l: 'E-mail', t: 'email', req: 1, ac: 'email' }, { n: 'telephone', l: 'Téléphone', t: 'tel', ac: 'tel' }])}</div>
    <div class="ligne">${champs('rec', [{ n: 'poste', l: 'Poste à pourvoir', req: 1 }, { n: 'postes', l: 'Nombre de postes', t: 'number', min: 1, req: 1, v: '1' }])}</div>
    ${champs('rec', [{ n: 'contrat', l: 'Contrat envisagé', t: 'select', req: 1, o: [['', 'Choisir…'], ['cdi', 'CDI'], ['cdd', 'CDD'], ['alternance', 'Contrat de professionnalisation ou d’apprentissage'], ['autre', 'Autre ou à définir']] },
      { n: 'lieu', l: 'Lieu de travail' }, { n: 'competences', l: 'Compétences attendues et formations envisagées', t: 'textarea' }])}
    ${finFormulaire('rec')}<button class="btn btn--bleu" type="submit">Envoyer ma demande</button><div class="message-envoi" role="status" hidden></div></form>`;
  const formCherche = `<form class="formulaire" data-formulaire="poei-candidat" aria-labelledby="t-cherche" id="je-cherche">
    <h3 id="t-cherche">Je cherche un emploi</h3>
    <div class="ligne">${champs('can', [{ n: 'prenom', l: 'Prénom', req: 1, ac: 'given-name' }, { n: 'nom', l: 'Nom', req: 1, ac: 'family-name' }])}</div>
    <div class="ligne">${champs('can', [{ n: 'email', l: 'E-mail', t: 'email', req: 1, ac: 'email' }, { n: 'telephone', l: 'Téléphone', t: 'tel', ac: 'tel' }])}</div>
    ${champs('can', [{ n: 'inscrit_ft', l: 'Êtes-vous inscrit à France Travail ?', t: 'select', req: 1, o: [['', 'Choisir…'], ['oui', 'Oui'], ['non', 'Non'], ['en-cours', 'Inscription en cours']] },
      { n: 'domaine', l: 'Domaine visé', t: 'select', o: [['', 'Choisir…'], ...DF.domaines.map(d => [d.id, d.nom])] },
      { n: 'projet', l: 'Votre projet (métier visé, expérience, promesse d’embauche éventuelle)', t: 'textarea', req: 1 }])}
    <p class="aide">Nous ne sommes pas une agence de placement : nous ne pouvons pas vous garantir un emploi. Nous vous indiquons les formations utiles à votre projet et, si une entreprise partenaire recrute sur un profil proche, nous pouvons lui transmettre votre demande avec votre accord.</p>
    ${finFormulaire('can')}<button class="btn btn--bleu" type="submit">Envoyer ma demande</button><div class="message-envoi" role="status" hidden></div></form>`;
  const conditionsPOEI = () => poeiFT.conditionsVerifiees ? `<ul>
    <li><strong>L’entreprise</strong> a déposé une offre d’emploi auprès de France Travail, est à jour de ses cotisations et n’a pas procédé à un licenciement économique sur le poste dans les 12 mois précédents (sauf dérogation).</li>
    <li><strong>Le candidat</strong> est demandeur d’emploi inscrit à France Travail, indemnisé ou non.</li>
    <li><strong>Le contrat proposé</strong> après la formation : ${poeiFT.contratsVises.map(c => esc(c.replace(/ \(«.*?»[^)]*\)/, '').replace(/'/g, '’').replace(/^(Contrat|Un)/, m => m.toLowerCase()))).join(' ; ')}.</li>
    <li><strong>La formation</strong>, assurée par un organisme certifié Qualiopi, dure au plus ${poeiFT.dureeMaxHeures} heures (${poeiFT.dureeMaxHeuresPublicsPrioritaires} heures pour certains publics prioritaires). Il n’y a pas de durée minimale.</li>
    <li><strong>Le financement</strong> par France Travail est décidé sur dossier, à partir du plan de formation et du devis : aucun montant n’est fixé à l’avance. L’OPCO de l’entreprise peut cofinancer selon la branche.</li>
  </ul>
  <p class="aide">Conditions relevées sur francetravail.fr le ${poeiFT.dateVerification.split('-').reverse().join('/')}. Seule la décision de France Travail fait foi.</p>` : '';
  simple({ chemin: 'recrutement/', h1: 'Recrutement : la POEI', titre: 'Former avant d’embaucher avec la POEI',
    chapo: 'Vous recrutez et ne trouvez pas le profil exact ? La préparation opérationnelle à l’emploi individuelle (POEI) permet de former un demandeur d’emploi aux compétences du poste avant son embauche, avec France Travail.',
    description: 'POEI : former un demandeur d’emploi avant son embauche. Principe, étapes, avantages pour l’entreprise et le candidat, financement par France Travail et l’OPCO.',
    section: 'recrutement', ar: [['Accueil', ''], ['Recrutement', 'recrutement/']], large: true,
    faq: [
      { q: 'Qui peut bénéficier de la POEI ?', r: `Un demandeur d’emploi inscrit à France Travail, à qui une entreprise propose un emploi après la formation. Les conditions précises (type et durée du contrat, durée de formation) sont fixées par France Travail : ${ext(sourceFT(poeiFT), 'consultez francetravail.fr')}.` },
      { q: 'La POEI garantit-elle l’embauche ?', r: 'L’entreprise s’engage à proposer le poste au candidat qui a suivi la formation dans les conditions prévues avec France Travail. Nous ne garantissons aucune embauche : la décision appartient à l’entreprise.' },
      { q: 'Qui paie la formation ?', r: 'France Travail peut financer tout ou partie de la formation. L’OPCO de l’entreprise peut cofinancer, selon ses règles. Le montant est fixé par les financeurs ; la demande se fait avant l’entrée en formation.' },
      { q: 'Combien de temps faut-il prévoir ?', r: 'Comptez le temps de recrutement du candidat, le montage du dossier avec France Travail, puis la formation. Démarrez les démarches dès que le poste est identifié.' },
    ],
    brut: true,
    corps: () => `
${K.bande('nuit', `
  ${K.surTitre('Recrutez des profils adaptés')}
  <h2 id="t-poei">Vous recrutez ? Nous vous accompagnons</h2>
  <p class="chapeau">Vous peinez à trouver le bon profil ? Avec la préparation opérationnelle à l’emploi individuelle (POEI), nous formons votre ou vos futurs collaborateurs, demandeurs d’emploi, aux compétences précises du poste avant leur embauche. C’est un véritable onboarding, réalisé en amont. La formation peut être financée par France Travail et votre OPCO.</p>
  ${K.etapes([
    { qui: 'Vous', titre: 'Exprimez votre besoin', texte: 'Le ou les postes à pourvoir et les compétences attendues.' },
    { qui: 'Nous', titre: 'Sourçons le ou les candidats', texte: 'Des profils qualifiés, demandeurs d’emploi.' },
    { qui: 'Vous', titre: 'Sélectionnez', texte: 'Rencontrez les profils proposés et choisissez le ou les candidats qui vous correspondent.' },
    { qui: 'Nous', titre: 'Formons', texte: 'Le ou les candidats, avec un programme construit pour les compétences du poste.' },
    { qui: 'Vous', titre: 'Embauchez', texte: 'Un ou plusieurs collaborateurs opérationnels dès leur arrivée.' },
  ], { titre: 'Les 5 étapes de la POEI' })}
  <div class="deux-col">
    ${K.avantages([
      ['Un recrutement sécurisé', 'Le ou les candidats sont préparés à votre poste et à votre environnement.'],
      ['Opérationnel dès son arrivée', 'Moins de temps d’adaptation, une montée en compétences plus rapide.'],
      ['Un financement possible', 'France Travail peut financer la formation, avec la participation possible de votre OPCO, après accord sur dossier. Nous montons le dossier avec vous.'],
    ])}
    ${K.conditions([
      ['Pour qui', 'Des demandeurs d’emploi inscrits à France Travail, indemnisés ou non.'],
      ['Le contrat', `À l’issue de la formation : ${poeiFT.contratsVises.map(c => esc(c.replace(/ \(«.*?»[^)]*\)/, '').replace(/'/g, '’').replace(/^(Contrat|Un)/, m => m.toLowerCase()))).join(' ; ')}.`],
      ['La formation', `Jusqu’à ${poeiFT.dureeMaxHeures} heures (${poeiFT.dureeMaxHeuresPublicsPrioritaires} heures pour certains publics prioritaires), avant la prise de poste, par un organisme certifié Qualiopi. Pas de durée minimale.`],
      ['Les prérequis', 'Déposez votre offre auprès de France Travail et engagez-vous à embaucher. Être à jour de ses cotisations. Pas de licenciement économique sur le poste dans les 12 derniers mois, sauf dérogation.'],
      ['Le financement', 'Décidé par France Travail sur dossier (plan de formation et devis) : aucun montant n’est fixé à l’avance. L’OPCO peut cofinancer selon la branche.'],
    ])}
  </div>
  <div class="pied-bande">
    <p class="note">Conditions relevées sur francetravail.fr le ${poeiFT.dateVerification.split('-').reverse().join('/')}, susceptibles d’évoluer : nous vérifions avec vous l’éligibilité de chaque recrutement. Seule la décision de France Travail fait foi. ${ext(sourceFT(poeiFT), 'La POEI sur francetravail.fr')}</p>
    <a class="btn btn--framboise" href="#je-recrute">Parlons de votre recrutement</a>
  </div>`, { titreId: 't-poei' })}
${K.bande('blanc', `
  ${K.surTitre('Comprendre la POEI')}
  <h2>La POEI, expliquée simplement</h2>
  <div class="grille grille--2" style="margin-top:1.5rem">
    <div class="carte"><h3>C’est quoi ?</h3><p>Une formation suivie <strong>avant</strong> l’embauche, pour combler l’écart entre ce que sait faire le candidat et ce que demande le poste. Elle est montée à trois : l’entreprise qui recrute, le demandeur d’emploi et France Travail. Nous intervenons comme organisme de formation.</p></div>
    <div class="carte"><h3>Pourquoi c’est utile ?</h3><p>Vous élargissez votre recrutement à des profils proches mais incomplets. Le collaborateur arrive en connaissant déjà les compétences clés de son poste.</p></div>
    <div class="carte"><h3>Qui paie quoi ?</h3><p>France Travail décide du financement de la formation, à partir du plan de formation et du devis. L’OPCO de votre entreprise peut compléter, selon la branche. Pendant la formation, le candidat reste demandeur d’emploi : il n’est pas encore votre salarié.</p></div>
    <div class="carte"><h3>Combien de temps ?</h3><p>Jusqu’à ${poeiFT.dureeMaxHeures} heures de formation. Ajoutez le temps de sélection du candidat et de validation du dossier par France Travail : démarrez dès que le poste est identifié.</p></div>
  </div>
  <h3 style="margin-top:2.5rem">Ce que chacun y gagne</h3>
  <div class="grille grille--3">
    <div class="carte"><h3>L’entreprise</h3><ul><li>Un collaborateur formé aux besoins du poste dès son arrivée.</li><li>Un recrutement élargi à des profils proches.</li><li>Une formation qui peut être financée par France Travail, avec un cofinancement possible de l’OPCO.</li></ul></div>
    <div class="carte"><h3>Le candidat</h3><ul><li>Une formation ciblée sur un poste identifié.</li><li>Une perspective d’embauche à l’issue de la formation.</li><li>Une attestation de fin de formation et un certificat de réalisation.</li></ul></div>
    <div class="carte"><h3>Le conseiller France Travail</h3><ul><li>Un parcours construit sur les besoins réels du poste.</li><li>Un interlocuteur unique côté organisme de formation.</li><li>Un suivi de l’assiduité et des acquis.</li></ul></div>
  </div>
  <p class="attention"><strong>À savoir : </strong>la demande doit être validée par France Travail avant l’entrée en formation. Nous ne garantissons ni le financement ni l’embauche : le financement dépend de la décision de France Travail et de l’OPCO, l’embauche de l’entreprise. ${lien('financement/france-travail/', 'Tous les financements France Travail')} · À lire : ${lienArticle('poei-former-un-candidat-avant-de-l-embaucher')}</p>`)}
${K.bande('creme', `
  ${K.surTitre('Contact')}
  <h2>Parlons de votre projet</h2>
  <div class="grille grille--2" style="align-items:start">${formRecrute}${formCherche}</div>`)}` });

  /* ===================== DISPOSITIFS ===================== */
  const DISP = [
    { id: 'inter-entreprises', nom: 'Inter-entreprises', h1: 'Formation inter-entreprises',
      chapo: 'Une session à date fixe, avec des participants de plusieurs entreprises. Vous inscrivez un ou plusieurs collaborateurs sur une session du calendrier.',
      def: 'La formation inter-entreprises réunit des participants de différentes organisations, sur un programme du catalogue, à une date et dans une ville fixées à l’avance. Elle permet de former une ou quelques personnes sans organiser une session complète, et d’échanger avec des professionnels d’autres entreprises.',
      pour: ['Une entreprise qui forme une à quelques personnes sur un même sujet.', 'Un manager ou un salarié qui veut suivre une formation précise.', 'Un indépendant ou un particulier qui finance sa formation.'],
      deroule: ['Vous choisissez une formation et une session dans le calendrier.', 'Vous demandez l’inscription en ligne ou un devis.', 'Nous vous envoyons la convention de formation ; l’inscription est définitive à réception de la convention signée.', 'Le participant reçoit sa convocation avant la formation, puis réalise un auto-positionnement.', 'Formation, évaluation des acquis, questionnaire de satisfaction.', 'Remise de l’attestation de fin de formation et du certificat de réalisation.'],
      fin: 'Prix par participant, indiqué sur chaque fiche (HT et TTC). Financement possible par le plan de développement des compétences de l’entreprise, l’OPCO pour les entreprises de moins de 50 salariés selon ses critères, le fonds d’assurance formation pour les indépendants.',
      delais: 'Inscription possible tant que la session n’est pas complète, dans la limite du délai d’accès ' + tbc('délai d’accès') + '. Une demande de prise en charge doit être déposée avant le début de la formation : prévoyez le délai de réponse du financeur.',
      cta: btn('formations/calendrier/', 'Voir le calendrier') + btn('formations/', 'Trouver ma formation', 'btn btn--contour') },
    { id: 'intra-entreprise', nom: 'Intra-entreprise', h1: 'Formation intra-entreprise',
      chapo: 'Une formation du catalogue, organisée pour vos seuls collaborateurs, aux dates et au lieu de votre choix, adaptée à votre contexte.',
      def: 'La formation intra-entreprise reprend un programme du catalogue pour un groupe de collaborateurs d’une même organisation. Les exemples et exercices sont adaptés à votre activité ; les échanges restent internes.',
      pour: ['Une entreprise qui forme plusieurs personnes sur le même sujet.', 'Une équipe qui a besoin d’exemples tirés de son propre contexte.', 'Un sujet confidentiel qui ne peut pas être traité avec d’autres entreprises.'],
      deroule: ['Un échange pour préciser vos objectifs, le public et le contexte.', 'Nous vous adressons un programme ajusté et un devis.', 'Signature de la convention, choix des dates et du lieu (vos locaux ou une salle que nous organisons).', 'Auto-positionnement des participants, formation, évaluation des acquis.', 'Bilan avec vous, satisfaction à chaud et à froid, documents de fin de formation.'],
      fin: 'Tarif sur devis, pour le groupe. Mêmes financements que l’inter-entreprises : plan de développement des compétences, OPCO pour les entreprises de moins de 50 salariés selon ses critères.',
      delais: 'Délai de mise en place à convenir selon vos dates ' + tbc('délai minimal de mise en place d’une session intra') + '.',
      cta: `<button class="btn btn--bleu" type="button" data-ouvrir="dlg-devis-general">Demander un devis</button>` + btnRdv('btn btn--framboise') },
    { id: 'sur-mesure', nom: 'Sur-mesure', h1: 'Formation sur-mesure',
      chapo: 'Un parcours conçu à partir de vos enjeux, de vos cas réels et de vos outils, déployé sur vos sites et mesuré sur le terrain.',
      def: 'Le sur-mesure s’impose quand aucun programme du catalogue ne correspond, ou quand vous voulez combiner plusieurs sujets dans un parcours. Nous construisons le programme avec vous, en mobilisant l’expertise de l’école d’ingénieurs et d’intervenants qui exercent dans ces métiers.',
      pour: ['Une entreprise qui accompagne une transformation : nouvelle technologie, nouvelle organisation, nouveau marché.', 'Un programme pour plusieurs sites ou plusieurs équipes.', 'Un besoin qui combine compétences techniques et managériales.'],
      deroule: ['<strong>Comprendre</strong> : vos priorités, votre contexte, les publics concernés, vos attentes opérationnelles.', '<strong>Concevoir</strong> : un parcours bâti sur vos cas réels et vos outils, avec des objectifs, des modalités et des indicateurs d’impact.', '<strong>Déployer</strong> : un déploiement homogène, conforme à vos exigences, sur vos sites et pour vos équipes.', '<strong>Mesurer</strong> : l’impact évalué sur le terrain, à partir des indicateurs définis ensemble en phase de conception.'],
      fin: 'Tarif sur devis, selon le périmètre, le niveau de personnalisation et les ressources mobilisées. Financement par l’entreprise, avec une participation possible de l’OPCO selon ses critères.',
      delais: 'Le calendrier dépend du périmètre ; il est fixé avec vous dès la phase « Comprendre ».',
      cta: btnRdv('btn btn--framboise') + `<button class="btn btn--bleu" type="button" data-ouvrir="dlg-devis-general">Décrire mon projet</button>` },
    { id: 'poei', nom: 'POEI', h1: 'POEI : former avant d’embaucher',
      chapo: 'La préparation opérationnelle à l’emploi individuelle permet de former un demandeur d’emploi aux compétences d’un poste avant son embauche, avec France Travail.',
      def: 'La POEI associe une entreprise qui recrute, un demandeur d’emploi inscrit à France Travail et un organisme de formation. La formation a lieu avant l’embauche et porte sur les compétences nécessaires au poste.',
      pour: ['Une entreprise qui recrute et accepte un profil à compléter.', 'Un demandeur d’emploi à qui une entreprise propose un poste.'],
      deroule: ['L’entreprise dépose son offre auprès de France Travail.', 'Le candidat est identifié ; le parcours de formation est construit avec nous.', 'Le dossier POEI est validé par France Travail avant l’entrée en formation (cofinancement OPCO éventuel).', 'Formation, évaluation des acquis, documents de fin de formation.', 'Embauche dans les conditions convenues avec France Travail.'],
      fin: 'Financement par France Travail selon ses règles, avec un cofinancement possible de l’OPCO de l’entreprise. Aucun montant n’est garanti avant l’accord des financeurs.',
      delais: 'Le dossier doit être validé avant le début de la formation. Démarrez dès que le poste est identifié.',
      cta: btn('recrutement/', 'Tout savoir sur la POEI') + btn('recrutement/#je-recrute', 'Je recrute', 'btn btn--contour') },
  ];
  const dlgDevisGeneral = `<dialog id="dlg-devis-general" aria-labelledby="dlg-dg-titre"><div class="dialogue-entete"><h2 id="dlg-dg-titre">Demander un devis</h2><button class="fermer" type="button">Fermer</button></div>
<div class="dialogue-corps"><form data-formulaire="devis">
  <div class="ligne">${champs('dg', [{ n: 'format', l: 'Format', t: 'select', req: 1, o: [['', 'Choisir…'], ['intra', 'Intra-entreprise'], ['sur-mesure', 'Sur-mesure'], ['inter', 'Inter-entreprises']] }, { n: 'participants', l: 'Nombre de participants', t: 'number', min: 1, req: 1 }])}</div>
  ${champs('dg', [{ n: 'formation', l: 'Formation(s) ou thème', aide: 'Référence du catalogue ou sujet à traiter.' }])}
  <div class="ligne">${champs('dg', [{ n: 'entreprise', l: 'Entreprise', req: 1, ac: 'organization' }, { n: 'email', l: 'E-mail', t: 'email', req: 1, ac: 'email' }])}</div>
  <div class="ligne">${champs('dg', [{ n: 'prenom', l: 'Prénom', req: 1, ac: 'given-name' }, { n: 'nom', l: 'Nom', req: 1, ac: 'family-name' }])}</div>
  ${champs('dg', [{ n: 'telephone', l: 'Téléphone', t: 'tel', ac: 'tel' }, { n: 'message', l: 'Votre besoin (objectifs, public, dates, lieu)', t: 'textarea' }])}
  ${finFormulaire('dg')}<button class="btn btn--bleu" type="submit">Envoyer ma demande</button><div class="message-envoi" role="status" hidden></div></form></div></dialog>`;
  simple({ chemin: 'dispositifs/', h1: 'Nos dispositifs de formation', titre: 'Dispositifs : inter, intra, sur-mesure, POEI',
    chapo: 'Quatre façons de former : en inter-entreprises, en intra-entreprise, sur-mesure ou avant une embauche avec la POEI.',
    description: 'Inter-entreprises, intra-entreprise, sur-mesure, POEI : définition, public, déroulé, financement et délais de chaque dispositif de formation.',
    section: 'dispositifs', ar: [['Accueil', ''], ['Dispositifs', 'dispositifs/']], large: true,
    corps: () => `<div class="grille grille--2">${DISP.map(d => `<article class="carte"><h2 style="font-size:1.3rem;margin:0">${lien('dispositifs/' + d.id + '/', d.h1)}</h2><p>${d.chapo}</p></article>`).join('')}</div>
    ${cta('Quel dispositif pour moi ?', 'Répondez à quatre questions et comparez les formats.', btn('dispositifs/comparateur/', 'Comparer les dispositifs'))}` });
  DISP.forEach(d => simple({ chemin: `dispositifs/${d.id}/`, h1: d.h1, chapo: d.chapo, section: 'dispositifs',
    description: `${d.h1} : définition, pour qui, déroulé, financement et délais. ESME Executive Education.`,
    ar: [['Accueil', ''], ['Dispositifs', 'dispositifs/'], [d.nom, `dispositifs/${d.id}/`]], donnees: dlgDevisGeneral,
    corps: () => `
  <h2>Définition</h2><p>${d.def}</p>
  <h2>Pour qui ?</h2><ul>${d.pour.map(x => `<li>${x}</li>`).join('')}</ul>
  <h2>Déroulé</h2><ol>${d.deroule.map(x => `<li>${x}</li>`).join('')}</ol>
  <h2>Financement</h2><p>${d.fin} ${lien('financement/simulateur/', 'Simuler mon financement')}.</p>
  <h2>Délais</h2><p>${d.delais}</p>
  <div class="groupe-btn" style="margin-top:2rem">${d.cta}</div>
  <p style="margin-top:2rem">${lien('dispositifs/comparateur/', 'Comparer les dispositifs')} · À lire : ${lienArticle('inter-intra-sur-mesure-quel-format-choisir')}</p>` }));

  // Comparateur et quiz
  const lignes = [
    ['Pour qui', 'Une à quelques personnes', 'Un groupe d’une même entreprise', 'Un projet spécifique, plusieurs équipes ou sites', 'Un demandeur d’emploi recruté'],
    ['Programme', 'Catalogue', 'Catalogue adapté à votre contexte', 'Conçu avec vous', 'Construit pour le poste'],
    ['Dates et lieu', 'Calendrier fixe, Paris, Lyon, Lille', 'À votre choix', 'À votre choix', 'Avant l’embauche'],
    ['Tarif', 'Prix par participant', 'Sur devis, pour le groupe', 'Sur devis', 'Sur devis'],
    ['Financements possibles', 'Entreprise, OPCO (< 50 salariés), fonds des indépendants, personnel', 'Entreprise, OPCO (< 50 salariés)', 'Entreprise, OPCO selon ses critères', 'France Travail, cofinancement OPCO possible'],
    ['Confidentialité', 'Session ouverte', 'Échanges internes', 'Échanges internes', 'Selon le parcours'],
  ];
  simple({ chemin: 'dispositifs/comparateur/', h1: 'Comparer les dispositifs', titre: 'Comparateur : inter, intra, sur-mesure ou POEI ?',
    chapo: 'Les quatre formats côte à côte, et un questionnaire pour trouver celui qui correspond à votre situation.',
    description: 'Comparez inter-entreprises, intra-entreprise, sur-mesure et POEI : public, programme, dates, tarif, financement. Questionnaire « Quel dispositif pour moi ? ».',
    section: 'dispositifs', ar: [['Accueil', ''], ['Dispositifs', 'dispositifs/'], ['Comparateur', 'dispositifs/comparateur/']], large: true, scripts: ['assets/js/quiz.js'],
    corps: () => `
  <div class="tableau-defilant"><table class="tableau-comparatif"><caption class="sr-only">Comparaison des quatre dispositifs de formation</caption>
    <thead><tr><th scope="col">Critère</th>${DISP.map(d => `<th scope="col">${lien('dispositifs/' + d.id + '/', d.nom)}</th>`).join('')}</tr></thead>
    <tbody>${lignes.map(l => `<tr><th scope="row">${l[0]}</th>${l.slice(1).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <section class="quiz" id="quiz" aria-labelledby="t-quiz" style="margin-top:3rem">
    <h2 id="t-quiz">Quel dispositif pour moi ?</h2>
    <form id="form-quiz" class="formulaire">
      <fieldset><legend><strong>1. Vous recrutez un demandeur d’emploi et souhaitez le former avant son embauche ?</strong></legend><div class="choix choix--ligne"><label><input type="radio" name="q1" value="oui" required><span>Oui</span></label><label><input type="radio" name="q1" value="non"><span>Non</span></label></div></fieldset>
      <fieldset><legend><strong>2. Combien de personnes à former sur le même sujet ?</strong></legend><div class="choix choix--ligne"><label><input type="radio" name="q2" value="1-3" required><span>1 à 3</span></label><label><input type="radio" name="q2" value="4+"><span>4 ou plus</span></label></div></fieldset>
      <fieldset><legend><strong>3. Un programme du catalogue répond-il à votre besoin ?</strong></legend><div class="choix choix--ligne"><label><input type="radio" name="q3" value="tel-quel" required><span>Oui, tel quel</span></label><label><input type="radio" name="q3" value="adapte"><span>Oui, avec des exemples adaptés</span></label><label><input type="radio" name="q3" value="non"><span>Non, ou plusieurs sujets à combiner</span></label></div></fieldset>
      <fieldset><legend><strong>4. Le sujet est-il confidentiel ?</strong></legend><div class="choix choix--ligne"><label><input type="radio" name="q4" value="oui" required><span>Oui</span></label><label><input type="radio" name="q4" value="non"><span>Non</span></label></div></fieldset>
      <button class="btn btn--bleu" type="submit">Voir le dispositif conseillé</button>
      <div id="quiz-resultat" class="quiz-resultat" role="status" aria-live="polite" tabindex="-1" hidden></div>
    </form>
    <script type="application/json" id="quiz-dispositifs">${JSON.stringify(Object.fromEntries(DISP.map(d => [d.id, { nom: d.h1, url: u('dispositifs/' + d.id + '/'), texte: d.chapo }])))}</script>
  </section>
  ${ctaStandard}` });

  return require('./pages-suite')(X, { simple, cta, btn, lien, ext, ctaStandard, lienArticle, ancre, articlesVisibles, poeiFT, aifFT, sourceFT, DISP, dlgDevisGeneral });
};
