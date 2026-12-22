/* Suite des pages de l'étape 3 : financement, profils, ressources, à propos, contact, pages légales, plan du site, 404. */
const fs = require('fs');
const path = require('path');

module.exports = function (X, Y) {
  const { C, O, DF, DA, DB, esc, tbc, u, abs, dLong, domaine, urlDomaine, urlFiche, urlArticle, btnRdv, page, ariane, champs, finFormulaire, formulaireContact, faqHtml, ldFaq, carteFormation, LEGAL, NAV, setPage } = X;
  const { simple, cta, btn, lien, ext, ctaStandard, lienArticle, articlesVisibles, poeiFT, aifFT, sourceFT, dlgDevisGeneral } = Y;
  const nonMob = DB.nonMobilisables.texte;
  const MENTION = 'Simulation indicative et non contractuelle. Seul l’accord de l’organisme financeur fait foi. La demande doit être faite avant le début de la formation.';
  const opcoListe = DB.opco.map(o => `<tr><th scope="row">${o.source ? ext(o.source, esc(o.nom)) : esc(o.nom)}</th><td>${esc(String(o.branche || '').replace(' (à vérifier)', ''))}${/à vérifier/.test(o.branche || '') && C.preview ? ' ' + tbc('branche à vérifier') : ''}</td></tr>`).join('');

  /* ===================== FINANCEMENT ===================== */
  const faqFin = [
    { q: 'Puis-je utiliser mon CPF pour vos formations ?', r: 'Non. ' + nonMob },
    { q: 'Mon entreprise de moins de 50 salariés peut-elle être aidée ?', r: 'Oui, son OPCO peut prendre en charge tout ou partie de la formation au titre du plan de développement des compétences, selon ses critères et ses fonds disponibles. Le montant n’est connu qu’après sa réponse.' },
    { q: 'Mon entreprise a 50 salariés ou plus : quelles aides ?', r: 'La formation est financée par l’entreprise sur son plan de développement des compétences. Certains OPCO proposent des aides spécifiques à vérifier directement auprès d’eux.' },
    { q: 'Je suis demandeur d’emploi : qui peut financer ?', r: 'Si une entreprise vous propose un poste, la POEI peut financer une formation avant l’embauche. Sinon, une aide individuelle à la formation (AIF) peut être étudiée avec votre conseiller France Travail ; elle n’est jamais automatique.' },
    { q: 'Je suis indépendant : à qui m’adresser ?', r: 'À votre fonds d’assurance formation, qui dépend de votre activité (FIF PL, FAFCEA, AGEFICE, FAF PM, VIVEA…). Il peut prendre en charge une partie de la formation selon ses critères.' },
    { q: 'Quand faut-il faire la demande de prise en charge ?', r: 'Toujours avant le début de la formation, en tenant compte du délai de réponse du financeur. Attendez l’accord écrit avant de confirmer l’inscription si votre budget en dépend.' },
    { q: 'Que se passe-t-il si le financement est refusé ?', r: 'Le client reste redevable du coût de la formation, comme le prévoient nos conditions générales de vente. C’est pourquoi nous conseillons d’attendre l’accord avant la signature si le financement est indispensable.' },
  ];
  /* ---------- Fiches d'identité des financements (refonte 18/12/2026) ---------- */
  const K = require('./composants');
  const dFr = d => d ? d.split('-').reverse().join('/') : '';
  const LF = art => ext(`https://code.travail.gouv.fr/code-du-travail/${art.toLowerCase()}`, `article ${art} du Code du travail`);
  const fafcea = DB.fondsIndependants.find(f => f.id === 'fafcea');
  const akto = DB.opco.find(o => o.id === 'akto');
  const FICHES = {
    plan: {
      id: 'plan', pastille: '1', titre: 'Le plan de développement des compétences', sousTitre: 'Pour former un salarié : la voie principale',
      intro: 'C’est l’ensemble des formations que l’employeur décide de faire suivre à ses salariés. Le Code du travail lui demande d’adapter les salariés à leur poste et de veiller au maintien de leur capacité à occuper un emploi (article L6321-1). Nos formations s’inscrivent dans ce cadre.',
      identite: [
        ['Pour qui', 'Tous les salariés de l’entreprise, quel que soit leur contrat.'],
        ['Qui décide', 'L’employeur. Le salarié peut proposer une formation ; l’employeur l’accepte ou non.'],
        ['Qui paie', 'L’entreprise. Si elle a moins de 50 salariés, son OPCO peut prendre en charge tout ou partie du coût, selon ses critères.'],
        ['Le salaire', 'En règle générale, la formation a lieu pendant le temps de travail et le salaire est maintenu. Certaines formations peuvent se dérouler en partie hors temps de travail, avec l’accord du salarié et dans les limites du Code du travail.'],
        ['Combien', 'Le prix de la formation, indiqué sur chaque fiche pour l’inter-entreprises, ou sur devis pour l’intra et le sur-mesure.'],
        ['Les documents', 'Convention de formation, programme, convocation, puis attestation de fin de formation et certificat de réalisation.'],
      ],
      etapes: [
        { titre: 'Identifier le besoin', texte: 'Un projet, un nouveau poste, l’entretien professionnel.' },
        { titre: 'Choisir la formation', texte: 'Programme détaillé et devis sur simple demande.' },
        { titre: 'Valider en interne', texte: 'Accord du manager ou du service RH.' },
        { titre: 'Demander l’aide de l’OPCO', texte: 'Moins de 50 salariés : avant le début de la formation.' },
        { titre: 'Signer et se former', texte: 'Convention signée, convocation, formation, certificat de réalisation.' },
      ],
      attention: 'si votre budget dépend de l’OPCO, attendez son accord écrit avant de confirmer l’inscription.',
      source: `Source : ${LF('L6321-1')}.`,
      suite: lien('financement/plan-de-developpement-des-competences/', 'Le plan de développement des compétences en détail'),
    },
    opco: {
      id: 'opco', pastille: '2', titre: 'L’OPCO', sousTitre: 'Pour les entreprises de moins de 50 salariés',
      intro: 'Les opérateurs de compétences (OPCO) sont des organismes agréés par l’État. Il en existe 11, chacun pour un ensemble de branches professionnelles. Pour les entreprises de moins de 50 salariés, ils peuvent financer des formations du plan de développement des compétences, avec les contributions formation versées par les entreprises.',
      identite: [
        ['Pour qui', 'Les entreprises de moins de 50 salariés. Au-delà, l’entreprise finance elle-même ; certains OPCO proposent des aides ciblées.'],
        ['Quel OPCO', 'Il dépend de votre convention collective, indiquée sur les bulletins de paie (code IDCC). Votre expert-comptable ou votre service RH le connaît.'],
        ['Ce qui est pris en charge', 'Tout ou partie des coûts de la formation, parfois les salaires et les frais de déplacement, selon les règles de votre branche.'],
        ['Combien', 'Chaque OPCO fixe des plafonds : par heure de formation, par salarié ou par an et par entreprise. Ils changent chaque année et dépendent des fonds disponibles.'],
        ['Qui reçoit l’argent', 'Selon l’OPCO, il paie directement l’organisme de formation ou rembourse l’entreprise après la formation.'],
        ['Quand demander', 'Toujours avant le début de la formation. Certains OPCO fixent un délai minimal : Constructys demande par exemple un dossier complet au moins 15 jours avant.'],
      ],
      etapes: [
        { titre: 'Trouver votre OPCO', texte: 'Grâce au code IDCC de votre convention collective.' },
        { titre: 'Demander devis et programme', texte: 'Nous vous les envoyons rapidement.' },
        { titre: 'Déposer la demande', texte: 'Sur l’espace en ligne de l’OPCO, avant la formation.' },
        { titre: 'Recevoir l’accord', texte: 'Il précise le montant pris en charge.' },
        { titre: 'Former, puis justifier', texte: 'Certificat de réalisation, émargements et facture.' },
      ],
      attention: `les enveloppes peuvent être épuisées en cours d’année. Exemple : au 16/12/2026, AKTO indiquait avoir suspendu le financement du plan des moins de 50 salariés dans 11 branches. ${akto ? ext(akto.source, 'Lire l’annonce d’AKTO') : ''}`,
      suite: `${lien('financement/opco/', 'Les 11 OPCO et les règles relevées sur leurs sites')} · ${lien('financement/simulateur/', 'Simuler votre prise en charge')}`,
    },
    poei: {
      id: 'poei', pastille: '3', titre: 'La POEI', sousTitre: 'Pour former un demandeur d’emploi avant de l’embaucher',
      intro: 'La préparation opérationnelle à l’emploi individuelle permet à une entreprise qui recrute de faire former un demandeur d’emploi aux compétences du poste, avant son embauche. Elle se monte avec France Travail.',
      identite: [
        ['Pour qui', 'Une entreprise qui a déposé une offre auprès de France Travail, et un demandeur d’emploi inscrit, indemnisé ou non.'],
        ['Le contrat', 'À l’issue de la formation : CDI, CDD d’au moins 6 mois, contrat de professionnalisation ou d’apprentissage, ou autres contrats listés par France Travail.'],
        ['La durée', `Jusqu’à ${poeiFT.dureeMaxHeures} heures de formation, avant la prise de poste. Pas de durée minimale.`],
        ['Qui paie', 'France Travail décide du financement sur dossier, à partir du plan de formation et du devis. L’OPCO de l’entreprise peut compléter selon la branche.'],
        ['Combien', 'Aucun montant n’est publié à l’avance : il est fixé dans la décision de France Travail.'],
        ['Le statut du candidat', 'Pendant la formation, il reste demandeur d’emploi : il n’est pas encore salarié de l’entreprise.'],
      ],
      etapes: [
        { qui: 'Vous', titre: 'Exprimez votre besoin' }, { qui: 'Nous', titre: 'Sourçons les candidats' }, { qui: 'Vous', titre: 'Sélectionnez' }, { qui: 'Nous', titre: 'Formons' }, { qui: 'Vous', titre: 'Embauchez' },
      ],
      attention: 'le dossier doit être validé par France Travail avant l’entrée en formation. Nous ne garantissons ni le financement ni l’embauche.',
      source: `Conditions relevées sur francetravail.fr le ${dFr(poeiFT.dateVerification)} : ${ext(sourceFT(poeiFT), 'la POEI sur francetravail.fr')}.`,
      suite: lien('recrutement/', 'La POEI en détail, avec le schéma complet'),
    },
    aif: {
      id: 'aif', pastille: '4', titre: 'L’aide individuelle à la formation (AIF)', sousTitre: 'Pour un demandeur d’emploi, sans employeur à ce stade',
      intro: 'L’AIF est une aide de France Travail qui peut financer une formation utile à votre retour à l’emploi, lorsqu’aucun autre financement ne la couvre entièrement.',
      identite: [
        ['Pour qui', 'Les demandeurs d’emploi inscrits à France Travail, indemnisés ou non, et les personnes en contrat de sécurisation professionnelle.'],
        ['La condition clé', 'La formation doit être validée par votre conseiller et cohérente avec votre projet personnalisé d’accès à l’emploi (PPAE).'],
        ['Qui décide', 'France Travail accepte ou refuse le devis. L’aide n’est jamais automatique.'],
        ['Combien', 'Aucun montant ni plafond n’est publié : la décision est prise dossier par dossier.'],
      ],
      etapes: [
        { qui: 'Vous', titre: 'Parlez du projet à votre conseiller' }, { qui: 'Nous', titre: 'Établissons le devis en ligne' }, { qui: 'Vous', titre: 'Validez le devis' }, { qui: 'France Travail', titre: 'Accepte ou refuse' }, { qui: 'Vous', titre: 'Entrez en formation après l’accord' },
      ],
      attention: 'sans accord de France Travail avant le début de la formation, son coût reste à votre charge.',
      source: `Conditions relevées sur francetravail.fr le ${dFr(aifFT.dateVerification)} : ${ext(sourceFT(aifFT), 'l’AIF sur francetravail.fr')}.`,
      suite: lien('financement/france-travail/', 'POEI et AIF : les démarches avec France Travail'),
    },
    independants: {
      id: 'independants', pastille: '5', titre: 'Le fonds d’assurance formation des indépendants', sousTitre: 'Pour les artisans, professions libérales, commerçants, exploitants…',
      intro: 'Les travailleurs indépendants versent une contribution à la formation professionnelle (CFP). En échange, ils peuvent demander la prise en charge d’une formation à leur fonds d’assurance formation, qui dépend de leur activité.',
      identite: [
        ['Quel fonds', 'Artisans : FAFCEA. Professions libérales : FIF PL. Dirigeants non salariés du commerce, de l’industrie et des services : AGEFICE. Médecins libéraux : FAF PM. Exploitants agricoles : VIVEA.'],
        ['Qui paie', 'Le fonds prend en charge une partie du coût, selon ses critères annuels ; le reste est à votre charge.'],
        ['Combien', `Variable selon le fonds, l’activité et l’année. Exemple relevé : au FAFCEA, pour 2027, formation transverse plafonnée à 25 € de l’heure (CFP supérieure à 85 €) ou 600 € par an et par entreprise (CFP inférieure ou égale à 85 €). ${fafcea ? ext(fafcea.source, 'Critères du FAFCEA') : ''}`],
        ['Pièces souvent demandées', 'Devis, programme, attestation de versement de la CFP, puis attestation de présence et facture.'],
      ],
      etapes: [
        { titre: 'Identifier votre fonds', texte: 'Selon votre activité.' },
        { titre: 'Demander devis et programme', texte: 'Nous vous les envoyons.' },
        { titre: 'Déposer la demande', texte: 'Avant la formation, sur le site du fonds.' },
        { titre: 'Recevoir la réponse', texte: 'Elle fixe le montant pris en charge.' },
        { titre: 'Se former, puis justifier', texte: 'Pour obtenir le remboursement.' },
      ],
      attention: 'les critères changent chaque année. Vérifiez-les sur le site de votre fonds avant de déposer la demande.',
      suite: lien('financement/independants-et-particuliers/', 'Indépendants et particuliers : le détail'),
    },
    personnel: {
      id: 'personnel', pastille: '6', titre: 'Le financement personnel', sousTitre: 'Vous payez vous-même votre formation',
      intro: 'Vous pouvez suivre une formation inter-entreprises à titre personnel et à vos frais. La loi vous protège : un contrat de formation professionnelle est signé avant toute inscription définitive et tout paiement.',
      identite: [
        ['Pour qui', 'Toute personne qui finance elle-même sa formation : particulier, salarié dont l’employeur ne finance pas, indépendant pour la part non prise en charge.'],
        ['Le contrat', 'Il précise le programme, la durée, les prérequis, les modalités d’évaluation, le prix et les conditions en cas d’abandon.'],
        ['Rétractation', 'Vous disposez de 10 jours après la signature pour vous rétracter, par lettre recommandée avec avis de réception.'],
        ['Paiement', 'Rien ne peut vous être demandé pendant ces 10 jours. Ensuite, 30 % du prix au plus, puis le solde au fur et à mesure de la formation.'],
      ],
      source: `Sources : ${LF('L6353-5')} et ${LF('L6353-6')}.`,
    },
    cpf: {
      id: 'cpf', pastille: '7', titre: 'Et le CPF ?', sousTitre: 'Il ne peut pas financer nos formations',
      intro: nonMob,
      identite: [
        ['Pourquoi', 'Le compte personnel de formation finance des actions qui mènent à une certification enregistrée auprès de France compétences. Nos formations ne délivrent pas de certification : elles ne sont pas éligibles.'],
        ['Ce que vous recevez', 'Une attestation de fin de formation et un certificat de réalisation, qui servent de justificatifs aux financeurs.'],
        ['Que faire alors', 'Regardez les autres pistes de cette page : plan de développement des compétences, OPCO, France Travail, fonds des indépendants ou financement personnel.'],
      ],
      source: `Source : ${LF('L6323-6')}.`,
    },
  };
  const regles = `${K.bande('nuit', `
    ${K.surTitre('L’essentiel')}
    <h2>Quatre règles à retenir, quel que soit le financement</h2>
    ${K.etapes([
      { titre: 'Demander avant', texte: 'La demande de prise en charge se fait toujours avant le début de la formation.' },
      { titre: 'Attendre l’accord écrit', texte: 'Seul l’accord du financeur fait foi. Sans accord, la formation reste à la charge du client.' },
      { titre: 'Le financeur fixe le montant', texte: 'Les plafonds dépendent du financeur, de la branche et de l’année.' },
      { titre: 'Nous vous aidons', texte: 'Devis, programme, justificatifs : nous préparons les documents demandés.' },
    ], { titre: 'Quatre règles du financement' })}
    <div class="pied-bande"><p class="note">${MENTION}</p><a class="btn btn--framboise" href="${u('financement/simulateur/')}">Simuler mon financement</a></div>`, { forme: true })}`;
  const AIG = [
    ['Entreprise de moins de 50 salariés', 'opco', 'L’OPCO', 'au titre du plan de développement des compétences'],
    ['Entreprise de 50 salariés et plus', 'plan', 'Le plan de développement des compétences', 'financé par l’entreprise'],
    ['Entreprise qui recrute un demandeur d’emploi', 'poei', 'La POEI', 'avec France Travail, cofinancement OPCO possible'],
    ['Salarié', 'plan', 'Une demande à votre employeur', 'sinon, le financement personnel'],
    ['Demandeur d’emploi avec un poste en vue', 'poei', 'La POEI', 'montée par l’entreprise qui recrute'],
    ['Demandeur d’emploi sans employeur', 'aif', 'L’aide individuelle à la formation', 'à étudier avec votre conseiller'],
    ['Travailleur indépendant', 'independants', 'Votre fonds d’assurance formation', 'FAFCEA, FIF PL, AGEFICE, FAF PM, VIVEA'],
    ['Particulier', 'personnel', 'Le financement personnel', 'avec un contrat de formation protecteur'],
  ];
  simple({ chemin: 'financement/', h1: 'Financer votre formation', titre: 'Financement de la formation professionnelle : chaque solution expliquée',
    chapo: 'Plan de développement des compétences, OPCO, POEI, aide de France Travail, fonds des indépendants, financement personnel : à qui s’adresser, qui paie, combien et dans quel ordre.',
    description: 'Financer une formation : plan de développement des compétences, OPCO, POEI, AIF, fonds des indépendants, financement personnel. Chaque solution expliquée.',
    section: 'financement', ar: [['Accueil', ''], ['Financement', 'financement/']], faq: faqFin, brut: true,
    corps: () => `
${K.bande('blanc', `
  ${K.surTitre('Par où commencer')}
  <h2>Quel financement pour votre situation ?</h2>
  <p class="chapeau">Repérez votre situation : la flèche vous mène à l’explication du financement adapté, plus bas sur cette page.</p>
  <ul class="aiguillage">${AIG.map(([sit, id, nom, pre]) => `<li><p class="situation">${sit}</p><p class="vers"><a href="#${id}">${nom}</a></p><small>${pre}</small></li>`).join('')}</ul>`)}
${K.bande('creme', `
  ${K.surTitre('Chaque financement, expliqué')}
  <p class="chapeau" style="font-size:1.3rem;font-weight:700;color:var(--nuit)">Pour chacun : ce que c’est, pour qui, qui paie, combien, et les étapes dans l’ordre.</p>
  ${Object.values(FICHES).map(K.ficheFin).join('')}`)}
${regles}` });

  const sansSuite = f => ({ ...f, suite: '' });
  const ARF = (nom, ch) => [['Accueil', ''], ['Financement', 'financement/'], [nom, ch]];
  const baremesOpco = DB.opco.map(o => `<tr><th scope="row">${o.source ? ext(o.source, esc(o.nom)) : esc(o.nom)}</th><td>${o.citation ? `<blockquote>${esc(o.citation)}</blockquote>` : 'Règles non relevées : consultez le site de l’OPCO.'}</td><td>${o.dateVerification ? dFr(o.dateVerification) : '—'}</td></tr>`).join('');

  simple({ chemin: 'financement/opco/', h1: 'Financement par l’OPCO', titre: 'OPCO : prise en charge d’une formation, expliquée pas à pas',
    chapo: 'Les opérateurs de compétences (OPCO) peuvent financer les formations des entreprises de moins de 50 salariés. Qui est concerné, comment trouver le vôtre, combien et dans quel ordre faire la demande.',
    description: 'OPCO : qui peut en bénéficier, comment trouver le sien, plafonds relevés sur le site de chaque OPCO, demande de prise en charge avant la formation, pièces à fournir.',
    section: 'financement', ar: ARF('OPCO', 'financement/opco/'), brut: true,
    faq: faqFin.slice(1, 3).concat(faqFin.slice(5)),
    corps: () => `
${K.bande('blanc', K.ficheFin(sansSuite(FICHES.opco)))}
${K.bande('creme', `
  ${K.surTitre('Trouver votre OPCO')}
  <h2>Les 11 OPCO et les secteurs qu’ils couvrent</h2>
  <p class="chapeau">Votre OPCO dépend de votre convention collective. Le nom de chaque OPCO renvoie vers son site officiel.</p>
  <div class="tableau-defilant"><table><thead><tr><th scope="col">OPCO</th><th scope="col">Secteurs couverts</th></tr></thead><tbody>${opcoListe}</tbody></table></div>`)}
${K.bande('blanc', `
  ${K.surTitre('Combien')}
  <h2>Ce que disent les OPCO sur leurs sites</h2>
  <p class="chapeau">Extraits relevés sur le site officiel de chaque OPCO, pour les entreprises de moins de 50 salariés. Les règles changent chaque année et peuvent varier selon votre branche : seul votre OPCO peut confirmer le montant.</p>
  <div class="tableau-defilant"><table class="tableau-baremes"><thead><tr><th scope="col">OPCO</th><th scope="col">Extrait de la page officielle</th><th scope="col">Relevé le</th></tr></thead><tbody>${baremesOpco}</tbody></table></div>
  <h3 style="margin-top:2rem">Pièces à prévoir</h3>
  <ul><li>Avant la formation : devis, programme détaillé, convention de formation.</li><li>Après la formation : certificat de réalisation, feuilles d’émargement, facture.</li></ul>
  <p>À lire : ${lienArticle('opco-qui-peut-en-beneficier-comment-faire-sa-demande')}</p>`)}
${regles}` });

  simple({ chemin: 'financement/plan-de-developpement-des-competences/', h1: 'Plan de développement des compétences', titre: 'Plan de développement des compétences : financer la formation des salariés',
    chapo: 'L’ensemble des formations que l’entreprise décide de financer pour ses salariés. C’est la voie principale pour suivre nos formations.',
    description: 'Plan de développement des compétences : obligations de l’employeur, qui paie, salaire pendant la formation, rôle de l’OPCO, démarche pour le salarié et l’employeur.',
    section: 'financement', ar: ARF('Plan de développement des compétences', 'financement/plan-de-developpement-des-competences/'), brut: true,
    corps: () => `
${K.bande('blanc', K.ficheFin(sansSuite(FICHES.plan)))}
${K.bande('creme', `
  ${K.surTitre('Concrètement')}
  <h2>Comment s’y prendre</h2>
  <div class="grille grille--2" style="margin-top:1.5rem">
    <div class="carte"><h3>Vous êtes salarié</h3><p>Présentez la formation à votre manager ou au service RH : objectifs, lien avec votre poste, dates, coût. Le programme détaillé et un devis facilitent la décision. L’entretien professionnel est un bon moment pour en parler.</p><p>Si votre employeur ne finance pas, vous pouvez vous inscrire à vos frais : ${lien('financement/independants-et-particuliers/', 'le financement personnel')}.</p></div>
    <div class="carte"><h3>Vous êtes employeur</h3><p>Recensez les besoins, priorisez-les, choisissez le format (inter, intra, sur-mesure), puis déposez les demandes de prise en charge avant le début des formations. Si l’entreprise a un comité social et économique, il est consulté sur les orientations de la formation selon les règles applicables.</p><p>Moins de 50 salariés : ${lien('financement/opco/', 'votre OPCO peut participer')}.</p></div>
  </div>
  <p style="margin-top:1.5rem"><a class="btn btn--bleu" href="${u('plan-de-developpement-des-competences/')}">Construire mon plan avec l’outil ESME</a></p>
  <p style="margin-top:1.5rem">À lire : ${lienArticle('construire-son-plan-de-developpement-des-competences-2027')}</p>`)}
${regles}` });

  simple({ chemin: 'financement/france-travail/', h1: 'Financement par France Travail', titre: 'France Travail : POEI et aide individuelle à la formation',
    chapo: 'Deux solutions pour les demandeurs d’emploi inscrits : la POEI quand une entreprise recrute, l’aide individuelle à la formation (AIF) à étudier avec votre conseiller.',
    description: 'France Travail : POEI pour former un demandeur d’emploi avant son embauche, aide individuelle à la formation (AIF). Pour qui, qui paie, étapes et conditions.',
    section: 'financement', ar: ARF('France Travail', 'financement/france-travail/'), brut: true,
    corps: () => `
${K.bande('blanc', `
  ${K.surTitre('Deux solutions')}
  <p class="chapeau">Vous avez un employeur en vue ? C’est la <a href="#poei">POEI</a>. Pas encore ? Parlez de l’<a href="#aif">AIF</a> à votre conseiller.</p>
  ${K.ficheFin(FICHES.poei)}${K.ficheFin(sansSuite(FICHES.aif))}`)}
${regles}` });

  simple({ chemin: 'financement/independants-et-particuliers/', h1: 'Indépendants et particuliers', titre: 'Financer sa formation : indépendants et particuliers',
    chapo: 'Travailleur indépendant : votre fonds d’assurance formation peut participer. Particulier : vous financez vous-même, avec un contrat qui vous protège.',
    description: 'Indépendants : FAFCEA, FIF PL, AGEFICE, FAF PM, VIVEA. Particuliers : contrat de formation, rétractation de 10 jours, paiement encadré.',
    section: 'financement', ar: ARF('Indépendants et particuliers', 'financement/independants-et-particuliers/'), brut: true,
    corps: () => `
${K.bande('blanc', `${K.ficheFin(sansSuite(FICHES.independants))}
  <h2 style="margin-top:2.5rem">Les fonds d’assurance formation</h2>
  <div class="tableau-defilant"><table><thead><tr><th scope="col">Fonds</th><th scope="col">Pour qui</th></tr></thead><tbody>
  ${DB.fondsIndependants.map(f => `<tr><th scope="row">${ext(f.source, esc(f.nom))}</th><td>${esc(String(f.activite).replace(/ \(à vérifier\)/, '').replace(/'/g, '’'))}</td></tr>`).join('')}
  </tbody></table></div>
  <p class="aide">Le nom de chaque fonds renvoie vers son site, où sont publiés ses critères de l’année.</p>`)}
${K.bande('creme', K.ficheFin(FICHES.personnel) + K.ficheFin(FICHES.cpf))}
${regles}` });

  simple({ chemin: 'financement/questions-frequentes/', h1: 'Financement : questions fréquentes', titre: 'Questions fréquentes sur le financement',
    chapo: 'Les réponses aux questions les plus courantes sur le financement de nos formations.',
    description: 'CPF, OPCO, plan de développement des compétences, POEI, AIF, fonds des indépendants : réponses aux questions fréquentes sur le financement des formations.',
    section: 'financement', ar: [['Accueil', ''], ['Financement', 'financement/'], ['Questions fréquentes', 'financement/questions-frequentes/']],
    corps: () => `${faqHtml(faqFin)}<p class="mention-legale" style="margin-top:2rem">${MENTION}</p>${ctaStandard}`, jsonld: [ldFaq(faqFin)] });

  /* ===================== OUTIL : PLAN DE DÉVELOPPEMENT DES COMPÉTENCES ===================== */
  const eur = n => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n).replace(/\u202f/g, '\u00a0') + '\u00a0€';
  const liste = v => Array.isArray(v) ? v.map(x => typeof x === 'string' ? x : (x.titre || '') + ' ' + (x.items || []).join(' ')).join(' ') : String(v || '');
  const CT = a => ext(`https://code.travail.gouv.fr/code-du-travail/${a.toLowerCase()}`, `article ${a}`);
  const SECTEURS = [
    { id: 'energie', nom: 'Énergie, réseaux et environnement', domaines: ['energies-services'] },
    { id: 'btp', nom: 'Bâtiment, travaux publics et construction', domaines: ['energies-services', 'numerique'] },
    { id: 'industrie', nom: 'Industrie et production', domaines: ['industrie'] },
    { id: 'numerique', nom: 'Numérique, informatique et télécoms', domaines: ['numerique'] },
    { id: 'ingenierie', nom: 'Ingénierie, bureau d’études et conseil', domaines: ['energies-services', 'industrie', 'management-transformation'] },
    { id: 'finance', nom: 'Banque, assurance et finance', domaines: ['management-transformation'] },
    { id: 'commerce', nom: 'Commerce et services', domaines: ['management-transformation', 'numerique'] },
    { id: 'public', nom: 'Secteur public et collectivités', domaines: ['management-transformation', 'energies-services'] },
    { id: 'autre', nom: 'Autre secteur', domaines: [] },
  ];
  const ENTRETIEN = 'Entretien de parcours professionnel pour chaque salarié : dans la première année après l’embauche, puis tous les 4 ans, avec un état des lieux tous les 8 ans.';
  const TAILLES = [
    { id: 'moins-11', libelle: 'moins de 11 salariés', points: ['Contribution à la formation professionnelle : 0,55 % de la masse salariale.', 'Votre OPCO peut financer tout ou partie des formations de votre plan, selon ses critères et ses fonds disponibles.', ENTRETIEN, 'Pas de comité social et économique (CSE) en dessous de 11 salariés.'] },
    { id: '11-49', libelle: 'de 11 à 49 salariés', points: ['Contribution à la formation professionnelle : 1 % de la masse salariale.', 'Votre OPCO peut financer tout ou partie des formations de votre plan, selon ses critères et ses fonds disponibles.', ENTRETIEN, 'Un CSE doit être mis en place ; il peut faire des propositions sur la formation professionnelle.'] },
    { id: '50-299', libelle: 'de 50 à 299 salariés', points: ['Contribution à la formation professionnelle : 1 % de la masse salariale.', 'Le plan est financé par l’entreprise : les fonds mutualisés des OPCO sont réservés aux entreprises de moins de 50 salariés. Certains OPCO proposent des aides spécifiques.', ENTRETIEN, 'Si un salarié n’a eu ni les entretiens prévus ni au moins une formation non obligatoire en 8 ans, l’employeur doit verser 3 000 € sur son CPF.', 'Le CSE est consulté chaque année, notamment sur la politique sociale, qui inclut la formation.'] },
    { id: '300+', libelle: '300 salariés et plus', points: ['Contribution à la formation professionnelle : 1 % de la masse salariale.', 'Le plan est financé par l’entreprise : les fonds mutualisés des OPCO sont réservés aux entreprises de moins de 50 salariés. Certains OPCO proposent des aides spécifiques.', ENTRETIEN, 'Si un salarié n’a eu ni les entretiens prévus ni au moins une formation non obligatoire en 8 ans, l’employeur doit verser 3 000 € sur son CPF.', 'Le CSE est consulté chaque année, notamment sur la politique sociale, qui inclut la formation.'] },
  ];
  /* Formations rendues obligatoires par un texte, repérées à partir de l'intitulé du poste (textes vérifiés le 21/12/2026).
     motif : expression appliquée au texte normalisé (minuscules, sans accents). Aucune n'est dans le catalogue ESME. */
  const CTU = a => `https://code.travail.gouv.fr/code-du-travail/${a.toLowerCase()}`;
  const OBLIGATIONS = [
    { id: 'electrique', titre: 'Habilitation électrique', texte: 'Les opérations sur les installations électriques ou dans leur voisinage sont réservées aux travailleurs habilités par l’employeur, après une formation théorique et pratique aux risques électriques.', sources: [['Code du travail, art. R4544-9', CTU('R4544-9')], ['art. R4544-10', CTU('R4544-10')]],
      motif: '\\b(electri\\w*|electrotech\\w*|electromeca\\w*|cableur|photovolta\\w*|irve|bornes? de recharge|haute tension|basse tension|hta|htb|poste source|automaticien|technicien de maintenance|agent de maintenance)\\b' },
    { id: 'engins', titre: 'Conduite d’engins et d’appareils de levage', texte: 'La conduite des engins mobiles automoteurs (chariots, nacelles, engins de chantier) et des appareils de levage est réservée aux travailleurs formés. Pour certains équipements, l’employeur délivre en plus une autorisation de conduite.', sources: [['Code du travail, art. R4323-55', CTU('R4323-55')], ['art. R4323-56', CTU('R4323-56')]],
      motif: '\\b(cariste\\w*|chariots?|grutier\\w*|grues?|nacelles?|conducteurs? d engins?|engins?|pelleteur|magasinier\\w*|preparateurs? de commandes?|logisticien\\w*)\\b' },
    { id: 'manutention', titre: 'Gestes et postures (manutention manuelle)', texte: 'Les salariés dont l’activité comporte des manutentions manuelles reçoivent une information sur les risques et une formation pratique à la sécurité de ces opérations.', sources: [['Code du travail, art. R4541-8', CTU('R4541-8')]],
      motif: '\\b(manutention\\w*|manutentionnaire\\w*|magasinier\\w*|preparateurs? de commandes?|agents? de quai|demenageur\\w*|livreur\\w*|manoeuvres?|ouvrier\\w*|aides? soignant\\w*)\\b' },
    { id: 'echafaudage', titre: 'Montage et démontage d’échafaudages', texte: 'Les échafaudages ne peuvent être montés, démontés ou modifiés que par des travailleurs ayant reçu une formation adéquate et spécifique, sous la direction d’une personne compétente.', sources: [['Code du travail, art. R4323-69', CTU('R4323-69')]],
      motif: '\\b(echafaud\\w*|couvreur\\w*|facadier\\w*|macon\\w*|charpentier\\w*|cordiste\\w*)\\b' },
    { id: 'epi', titre: 'Port des équipements de protection individuelle', texte: 'Les salariés qui doivent utiliser un équipement de protection individuelle (harnais antichute, masque, etc.) reçoivent une formation adéquate, avec si besoin un entraînement au port de l’équipement.', sources: [['Code du travail, art. R4323-106', CTU('R4323-106')]],
      motif: '\\b(couvreur\\w*|cordiste\\w*|elagueur\\w*|echafaud\\w*|monteurs? reseaux?|soudeur\\w*|peintre\\w*|ouvrier\\w*|compagnon\\w*)\\b' },
    { id: 'cmr', titre: 'Exposition à des agents chimiques dangereux (CMR), amiante', texte: 'Les salariés susceptibles d’être exposés à des agents cancérogènes, mutagènes ou toxiques pour la reproduction, dont l’amiante, reçoivent une information et une formation à la sécurité. Pour l’amiante, la formation est validée par une attestation de compétence.', sources: [['Code du travail, art. R4412-87', CTU('R4412-87')], ['art. R4412-117', CTU('R4412-117')]],
      motif: '\\b(amiante|desamiant\\w*|chimist\\w*|laborantin\\w*|laboratoire\\w*|plombier\\w*)\\b' },
    { id: 'cse', titre: 'Formation des élus du CSE', texte: 'Les membres de la délégation du personnel du CSE et le référent harcèlement reçoivent une formation en santé, sécurité et conditions de travail : 5 jours au premier mandat, 3 jours en cas de renouvellement (5 jours pour la commission santé, sécurité et conditions de travail à partir de 300 salariés). Elle est financée par l’employeur. À partir de 50 salariés, les titulaires élus pour la première fois ont aussi droit à une formation économique de 5 jours au plus, financée par le CSE.', sources: [['Code du travail, art. L2315-18', CTU('L2315-18')], ['art. L2315-63', CTU('L2315-63')]],
      motif: '\\b(cse|elus?|elues?|delegues? du personnel|representants? du personnel|referent harcelement|cssct)\\b' },
    { id: 'conducteur', titre: 'Qualification des conducteurs routiers (FIMO, FCO)', texte: 'Les conducteurs de véhicules de transport de marchandises de plus de 3,5 tonnes ou de transport de voyageurs suivent une formation initiale avant de conduire, puis une formation continue de 35 heures tous les 5 ans. Elles sont dispensées par des centres agréés.', sources: [['Code des transports, art. R3314-1 et suivants', 'https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000023086525/LEGISCTA000033450425']],
      motif: '\\b(chauffeur\\w*|conducteurs? routiers?|poids lourds?|conducteurs? de (bus|car|autocar)\\w*|transport de marchandises)\\b' },
    { id: 'hygiene', titre: 'Hygiène alimentaire en restauration commerciale', texte: 'Un établissement de restauration commerciale doit compter au moins une personne formée à l’hygiène alimentaire (formation dispensée par un organisme autorisé par le préfet), sauf diplôme ou expérience reconnus.', sources: [['Code rural, art. L233-4', 'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000022657498']],
      motif: '\\b(cuisin\\w*|restaura\\w*|commis|chefs? de rang|serveu\\w*|traiteur\\w*|plongeur\\w*)\\b' },
    { id: 'reseaux', titre: 'Travaux à proximité des réseaux (AIPR)', texte: 'Le responsable des travaux s’assure de la formation et de la qualification de ceux qui interviennent à proximité des réseaux enterrés ou aériens et, le cas échéant, de leur autorisation d’intervention (AIPR).', sources: [['Code de l’environnement, art. R554-31', 'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000036017377']],
      motif: '\\b(terrassier\\w*|canalisateur\\w*|conducteurs? d engins?|conducteurs? de travaux|chefs? de chantier|vrd|voirie|elagueur\\w*|monteurs? reseaux?)\\b' },
  ];
  /* Obligations qui valent pour toute l'entreprise, affichées dans le bilan */
  const OBLIG_ENTREPRISE = [
    { id: 'securite', texte: 'Formation pratique et appropriée à la sécurité pour chaque salarié embauché, qui change de poste ou de technique, chaque intérimaire, et à la demande du médecin du travail après un arrêt d’au moins 21 jours.', sources: [['Code du travail, art. L4141-2', CTU('L4141-2')]] },
    { id: 'secouriste', secteurs: ['energie', 'btp', 'industrie'], texte: 'Dans chaque atelier où sont réalisés des travaux dangereux, et sur les chantiers de 20 travailleurs ou plus pendant plus de 15 jours avec des travaux dangereux : au moins un membre du personnel formé au secourisme.', sources: [['Code du travail, art. R4224-15', CTU('R4224-15')]] },
    { id: 'cse', tailles: ['11-49', '50-299', '300+'], texte: 'Formation des élus du CSE en santé, sécurité et conditions de travail : 5 jours au premier mandat, financés par l’employeur.', sources: [['Code du travail, art. L2315-18', CTU('L2315-18')]] },
  ];
  const donneesPlan = {
    secteurs: SECTEURS.map(({ id, domaines }) => ({ id, domaines })), tailles: TAILLES, obligations: OBLIGATIONS, obligEntreprise: OBLIG_ENTREPRISE, diplomes: ['Sans diplôme', 'CAP / BEP', 'Bac', 'Bac+2', 'Bac+3', 'Bac+5 / ingénieur', 'Doctorat'], urlSurMesure: u('dispositifs/sur-mesure/'),
    formations: DF.formations.map(f => ({ ref: f.ref, titre: f.titre, url: u(urlFiche(f)), domaine: f.domaine, sousDomaine: f.sousDomaine || '', public: f.public || '',
      sessions: (f.sessions || []).filter(x => x.debut >= new Date().toISOString().slice(0, 10)).map(x => ({ debut: x.debut, ville: x.ville })),
      duree: f.dureeTexte || '', prix: f.tarifInterHT != null ? eur(f.tarifInterHT) + ' HT par participant en inter' : '',
      texte: [f.accroche, f.objectifGeneral, liste(f.objectifs), f.lesPlus, liste(f.programme)].join(' ') })),
    exemple: [
      { poste: 'Chargé d’affaires', service: 'Bureau d’études', nombre: '3', anciennete: '4', diplome: 'Bac+5 / ingénieur', besoins: 'Répondre plus vite aux appels d’offres avec l’IA' },
      { poste: 'Chef d’équipe', service: 'Travaux', nombre: '5', anciennete: '9', diplome: 'Bac+2', besoins: 'Animer son équipe sur les chantiers' },
      { poste: 'Directeur d’agence', service: 'Direction', nombre: '1', anciennete: '0,5', diplome: 'Bac+5 / ingénieur', besoins: 'Stratégie et cybersécurité' },
      { poste: 'Technicien de maintenance photovoltaïque', service: 'Exploitation', nombre: '4', anciennete: '2', diplome: 'Bac', besoins: '' },
      { poste: 'Assistant comptable', service: 'Finance', nombre: '2', anciennete: '3', diplome: 'Bac+2', besoins: 'Clôture des comptes' },
    ],
  };
  const MODELE = 'assets/modeles/ESME-EE_modele-plan-developpement-competences';
  simple({ chemin: 'plan-de-developpement-des-competences/', h1: 'Construire votre plan de développement des compétences', titre: 'Construire votre plan de développement des compétences : outil pour les entreprises',
    chapo: 'Expliquez-nous quels salariés former, en discutant avec notre assistant, dans un formulaire ou avec notre modèle Excel : nous vous proposons, poste par poste, les formations adaptées, en inter ou en intra. Si rien ne correspond dans le catalogue, ESME peut construire la formation sur-mesure.',
    description: 'Outil gratuit : listez vos postes, recevez des propositions de formation et les formations obligatoires selon la loi, selon votre taille.',
    section: 'profils', ar: [['Accueil', ''], ['Plan de développement des compétences', 'plan-de-developpement-des-competences/']], brut: true,
    donnees: dlgDevisGeneral + `<script type="application/json" id="plan-donnees">${JSON.stringify(donneesPlan).replace(/</g, '\\u003c')}</script>`,
    scripts: ['assets/js/vendor/xlsx.mini.min.js', 'assets/js/plan.js'],
    faq: [
      { q: 'Mes réponses ou mon fichier sont-ils envoyés à ESME ?', r: 'Non. L’assistant, le formulaire et le fichier fonctionnent dans votre navigateur : rien n’est transmis. Il n’est envoyé que si vous cliquez sur « Envoyer ma demande à ESME » et validez le formulaire. N’y mettez pas de noms de salariés : l’intitulé du poste suffit.' },
      { q: 'Les propositions sont-elles définitives ?', r: 'Non, elles sont indicatives. Elles rapprochent vos intitulés de poste et vos besoins du contenu de nos fiches. Nous les affinons avec vous lors d’un échange : public, prérequis, format et calendrier.' },
      { q: 'L’outil repère-t-il les formations obligatoires ?', r: 'Oui, à partir de l’intitulé de chaque poste : habilitation électrique, conduite d’engins, gestes et postures, échafaudages, équipements de protection, agents chimiques et amiante, élus du CSE, conducteurs routiers, hygiène alimentaire, travaux près des réseaux. Il rappelle aussi les obligations qui valent pour toute l’entreprise, comme la formation à la sécurité à l’embauche. Ce repérage est indicatif : vérifiez-le selon les tâches réelles et votre évaluation des risques. Ces formations ne font pas partie de notre catalogue.' },
      { q: 'Et si aucune formation du catalogue ne correspond ?', r: 'Nous pouvons construire une formation sur-mesure, y compris sur un sujet absent de notre catalogue, à partir de vos besoins et de vos cas réels.' },
      { q: 'Nos formations sont-elles certifiantes ?', r: 'Non. Elles ne délivrent ni diplôme ni certification et ne sont pas finançables par le CPF. Elles relèvent du plan de développement des compétences de l’entreprise. Chaque participant reçoit une attestation de fin de formation et un certificat de réalisation.' },
    ],
    corps: () => `
${K.bande('blanc', `
  ${K.surTitre('Votre plan en 3 étapes')}
  <h2>Vos salariés à former, nos propositions</h2>
  ${K.etapes([
    { titre: 'Décrivez votre entreprise', texte: 'Taille, secteur et format souhaité : inter, intra, ou sans préférence.' },
    { titre: 'Listez tous vos postes', texte: 'Autant de postes que nécessaire : avec l’assistant, dans un formulaire, ou avec notre modèle Excel.' },
    { titre: 'Recevez votre plan', texte: 'Formations du catalogue, sur-mesure hors catalogue, et formations obligatoires selon la loi repérées pour chaque poste.' },
  ], { titre: 'Les 3 étapes de l’outil' })}
  <div class="groupe-btn" style="margin-top:1.5rem"><a class="btn btn--bleu" href="${u(MODELE + '.xlsx')}" download>Télécharger le modèle Excel</a><a class="btn btn--contour" href="${u(MODELE + '.csv')}" download>Modèle au format CSV</a></div>
  <div id="outil-plan" class="outil-plan">
    <form id="plan-form" class="formulaire" aria-labelledby="t-plan-form" novalidate>
      <h3 id="t-plan-form">1. Votre entreprise</h3>
      <div class="ligne ligne--3">${champs('plan', [
        { n: 'taille', l: 'Taille de l’entreprise', t: 'select', req: 1, o: [['', 'Choisir…'], ['moins-11', 'Moins de 11 salariés'], ['11-49', 'De 11 à 49 salariés'], ['50-299', 'De 50 à 299 salariés'], ['300+', '300 salariés et plus']] },
        { n: 'secteur', l: 'Secteur d’activité', t: 'select', req: 1, o: [['', 'Choisir…'], ...SECTEURS.map(s => [s.id, s.nom])] },
        { n: 'format', l: 'Format souhaité', t: 'select', o: [['indifferent', 'Pas de préférence : conseillez-moi'], ['inter', 'Inter-entreprises (sessions du calendrier)'], ['intra', 'Intra-entreprise (pour vos seuls salariés)']] }])}</div>
      <fieldset class="plan-modes"><legend>2. Vos postes : comment voulez-vous les indiquer ?</legend>
        <div class="choix choix--ligne">
          <label><input type="radio" name="plan-mode" value="assistant" checked><span>En discutant avec l’assistant</span></label>
          <label><input type="radio" name="plan-mode" value="saisie"><span>En remplissant un formulaire</span></label>
          <label><input type="radio" name="plan-mode" value="fichier"><span>En déposant un fichier Excel</span></label>
        </div>
      </fieldset>
      <div data-mode="assistant" class="plan-chat">
        <div class="plan-chat-tete"><span class="pastille-chat" aria-hidden="true">E</span><div><p class="plan-chat-nom">Assistant ESME</p><p class="plan-chat-note">Assistant automatique : il s’appuie sur notre catalogue. Un conseiller valide ensuite avec vous.</p></div></div>
        <div id="plan-fil" class="plan-fil" role="log" aria-live="polite" aria-label="Conversation avec l’assistant" tabindex="0"></div>
        <div id="plan-progres" class="plan-progres" hidden><p id="plan-progres-texte" class="plan-progres-texte" aria-live="polite"></p><div id="plan-progres-barre" class="plan-progres-barre" role="progressbar" aria-labelledby="plan-progres-texte" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div></div>
        <div id="plan-recap" class="plan-recap" aria-live="polite" hidden><p class="plan-recap-titre">Votre plan</p><ul></ul></div>
        <div id="plan-rapides" class="plan-rapides" role="group" aria-label="Réponses suggérées"></div>
        <div class="plan-chat-saisie"><label for="plan-chat-texte" class="sr-only">Votre réponse</label><input id="plan-chat-texte" type="text" autocomplete="off" placeholder="Écrivez votre réponse…"><button class="btn btn--bleu" type="button" id="plan-chat-envoyer">Envoyer</button></div>
      </div>
      <div data-mode="saisie" hidden>
        <p class="aide plan-saisie-aide">Une ligne par poste, autant de postes que nécessaire. Seul l’intitulé est utile ; laissez les compétences vides si vous voulez que nous les déterminions.</p>
        <div id="plan-lignes"></div>
        <p class="plan-ajout"><button class="btn btn--contour" type="button" id="plan-ajouter">+ Ajouter un poste</button> <span id="plan-compteur" class="aide" aria-live="polite"></span></p>
      </div>
      <div data-mode="fichier" hidden>
        <div class="champ"><label for="plan-fichier">Votre tableau des postes <span class="obligatoire" aria-hidden="true">*</span></label><span class="aide" id="plan-fichier-aide">Excel (.xlsx) ou CSV, à partir du modèle ci-dessus. Le fichier est lu dans votre navigateur : il n’est envoyé à personne.</span><input id="plan-fichier" name="fichier" type="file" accept=".xlsx,.xls,.csv" aria-describedby="plan-fichier-aide"></div>
      </div>
      <p id="plan-erreur" class="message-erreur" role="alert" hidden></p>
      <div class="groupe-btn"><button class="btn btn--bleu" type="submit" id="plan-voir">Voir mes propositions</button><button class="btn btn--contour" type="button" id="plan-exemple">Voir un exemple de résultat</button></div>
    </form>
    <section id="plan-resultat" class="plan-resultat" aria-labelledby="plan-titre-resultat" hidden></section>
  </div>`)}
${K.bande('nuit', `
  ${K.surTitre('Toujours une réponse')}
  <h2>Catalogue, intra ou sur-mesure : nous trouvons la formation</h2>
  <div class="grille grille--3" style="margin-top:1.5rem">${K.avantages([
    ['Dans notre catalogue', `${DF.formations.length} formations courtes en ${DF.domaines.length} domaines : énergies et services, industrie, numérique, management de la transformation.`],
    ['Adaptée à votre entreprise', 'Une formation du catalogue organisée pour vos seuls salariés, avec vos exemples, aux dates et au lieu de votre choix.'],
    ['Hors catalogue : ESME peut le faire', 'Un besoin absent du catalogue ? Nous construisons une formation sur-mesure avec vous, à partir de vos cas réels.'],
  ]).replace('<div class="avantages">', '').replace(/<\/div>$/, '')}</div>
  <div class="pied-bande"><p class="note">Les propositions de l’outil sont indicatives et ne valent pas inscription. Nos formations ne sont pas certifiantes.</p>${btnRdv('btn btn--framboise')}</div>`)}
${K.bande('creme', `
  ${K.surTitre('Ce que dit la loi')}
  <h2>Vos obligations de formation : selon la taille et selon les postes</h2>
  <p class="chapeau">Tout employeur doit adapter ses salariés à leur poste et veiller à leur capacité à occuper un emploi (${CT('L6321-1')} du Code du travail). Le reste dépend de votre effectif.</p>
  <div class="tableau-defilant"><table class="tableau-loi"><caption class="sr-only">Obligations de formation selon l’effectif de l’entreprise</caption>
    <thead><tr><th scope="col">Obligation</th><th scope="col">Moins de 11 salariés</th><th scope="col">11 à 49 salariés</th><th scope="col">50 salariés et plus</th></tr></thead>
    <tbody>
      <tr><th scope="row">Contribution à la formation professionnelle</th><td>0,55 % de la masse salariale (${CT('L6331-1')})</td><td colspan="2">1 % de la masse salariale (${CT('L6331-3')})</td></tr>
      <tr><th scope="row">Financement du plan par l’OPCO</th><td colspan="2">Possible, selon les critères et les fonds disponibles de l’OPCO</td><td>En règle générale, non : l’entreprise finance. Aides spécifiques possibles selon l’OPCO.</td></tr>
      <tr><th scope="row">Entretien de parcours professionnel</th><td colspan="3">Dans la première année après l’embauche, puis tous les 4 ans ; état des lieux tous les 8 ans (${CT('L6315-1')}, modifié par la loi du 24 octobre 2025)</td></tr>
      <tr><th scope="row">Abondement correctif du CPF</th><td colspan="2">Non applicable</td><td>3 000 € si, en 8 ans, le salarié n’a eu ni les entretiens prévus ni au moins une formation non obligatoire (${CT('L6323-13')} et ${CT('R6323-3')})</td></tr>
      <tr><th scope="row">Comité social et économique (CSE)</th><td>Pas de CSE</td><td>CSE obligatoire ; il peut faire des propositions sur la formation</td><td>CSE consulté chaque année, notamment sur la politique sociale, qui inclut la formation</td></tr>
    </tbody></table></div>
  <h3 class="titre-obligatoires">Les formations obligatoires selon le poste</h3>
  <p>Certaines formations sont imposées par un texte, selon les tâches du salarié. L’outil les repère à partir de l’intitulé du poste ; c’est à confirmer selon les tâches réelles et votre évaluation des risques. Elles ne figurent pas dans notre catalogue, et certaines doivent être dispensées par un organisme agréé ou autorisé.</p>
  <div class="tableau-defilant"><table class="tableau-loi"><caption class="sr-only">Formations obligatoires selon le poste</caption>
    <thead><tr><th scope="col">Formation</th><th scope="col">Qui est concerné, ce que dit le texte</th><th scope="col">Source</th></tr></thead>
    <tbody>
      ${OBLIG_ENTREPRISE.filter(o => o.id !== 'cse').map(o => `<tr><th scope="row">${o.id === 'securite' ? 'Formation à la sécurité' : 'Secourisme'}</th><td>${esc(o.texte)}</td><td>${o.sources.map(([t, h]) => ext(h, esc(t))).join(', ')}</td></tr>`).join('')}
      ${OBLIGATIONS.map(o => `<tr><th scope="row">${esc(o.titre)}</th><td>${esc(o.texte)}</td><td>${o.sources.map(([t, h]) => ext(h, esc(t))).join(', ')}</td></tr>`).join('')}
    </tbody></table></div>
  <p class="aide">Règles relevées le 18/12/2026 sur Légifrance, code.travail.gouv.fr, travail-emploi.gouv.fr, service-public.gouv.fr et le BOSS. Formations obligatoires selon le poste vérifiées le 21/12/2026 sur code.travail.gouv.fr et Légifrance. Un accord de branche ou d’entreprise peut prévoir des règles plus favorables.</p>
  <p>Pour aller plus loin : ${lien('financement/plan-de-developpement-des-competences/', 'le plan de développement des compétences et son financement')} · ${lien('financement/opco/', 'l’OPCO')}</p>`)}` });

  /* ===================== VOUS ÊTES ===================== */
  const une = refs => `<div class="grille grille--3">${refs.map(r => DF.formations.find(f => f.ref === r)).filter(Boolean).map(f => carteFormation(f)).join('')}</div>`;
  const PROFILS = [
    { id: 'entreprise-rh', nom: 'Entreprise ou RH', h1: 'Vous êtes une entreprise ou un service RH',
      chapo: 'Former vos équipes aux compétences techniques et managériales de vos projets : en inter-entreprises, en intra-entreprise ou sur-mesure.',
      blocs: [['Construire votre plan de formation', `${lien('plan-de-developpement-des-competences/', 'Déposez la liste de vos postes')} : notre outil vous propose des formations poste par poste. Nous vous aidons à traduire vos projets (nouvelle technologie, réorganisation, nouveaux marchés) en besoins de compétences, puis en parcours. ${lienArticle('construire-son-plan-de-developpement-des-competences-2027')}.`],
        ['Choisir le bon format', `Inter-entreprises pour quelques personnes, intra-entreprise pour un groupe, sur-mesure pour un projet spécifique. ${lien('dispositifs/comparateur/', 'Comparer les dispositifs')}.`],
        ['Recruter et former', `Vous ne trouvez pas le profil exact ? La POEI permet de former un demandeur d’emploi avant son embauche. ${lien('recrutement/', 'Recrutement')}.`],
        ['Financer', `Moins de 50 salariés : votre OPCO peut participer, selon ses critères. ${lien('financement/simulateur/', 'Simuler mon financement')}.`],
        ['Suivre la qualité', 'Convention, convocations, feuilles d’émargement, évaluation des acquis, satisfaction à chaud et à froid, certificat de réalisation : vous disposez des justificatifs attendus par les financeurs.']],
      refs: ['IA 100', 'PROJ 100', 'CYB 100'] },
    { id: 'manager', nom: 'Manager', h1: 'Vous êtes manager',
      chapo: 'Développer vos compétences de management, piloter des projets complexes, accompagner vos équipes dans les transformations techniques.',
      blocs: [['Pour vous', 'Leadership, conduite du changement, pilotage de projets complexes, stratégie, prise de décision : des formations courtes, avec des mises en situation.'],
        ['Pour votre équipe', `Une formation intra-entreprise permet de former votre équipe sur ses propres cas. ${lien('dispositifs/intra-entreprise/', 'La formation intra-entreprise')}.`],
        ['Convaincre votre direction', 'Programme détaillé, objectifs évaluables, devis et pistes de financement : nous vous fournissons les éléments pour présenter la demande.']],
      refs: ['LEAD 200', 'PROJ 100', 'STRA 300'] },
    { id: 'salarie', nom: 'Salarié', h1: 'Vous êtes salarié',
      chapo: 'Vous souhaitez vous former sur un sujet technique ou managérial ? Voici comment choisir la formation et la faire financer par votre employeur.',
      blocs: [['Choisir votre formation', `${lien('formations/', 'Parcourez le catalogue')} : chaque fiche précise le public, les prérequis, les objectifs et le programme. Un auto-positionnement avant la formation vérifie l’adéquation.`],
        ['Faire la demande à votre employeur', `La formation peut être inscrite au plan de développement des compétences, financé par l’entreprise. ${lien('financement/plan-de-developpement-des-competences/', 'Comment présenter votre demande')}.`],
        ['Et le CPF ?', nonMob],
        ['Financer vous-même', 'Si votre employeur ne finance pas, vous pouvez vous inscrire à titre personnel. Un contrat de formation professionnelle est alors signé, avec un délai de rétractation.']],
      refs: ['IA 300', 'SOFT 110', 'PV 100'] },
    { id: 'demandeur-emploi', nom: 'Demandeur d’emploi', h1: 'Vous êtes demandeur d’emploi',
      chapo: 'Une formation courte peut vous aider à accéder à un poste. Les financements dépendent de votre situation : avec ou sans promesse d’embauche.',
      blocs: [['Une entreprise vous propose un poste', `La POEI peut financer une formation avant votre embauche, avec France Travail. ${lien('recrutement/', 'La POEI')}.`],
        ['Vous n’avez pas encore d’employeur', `Une aide individuelle à la formation peut être étudiée avec votre conseiller France Travail. Elle n’est jamais automatique. ${lien('financement/france-travail/', 'France Travail')}.`],
        ['Et le CPF ?', nonMob],
        ['Être accompagné', `Écrivez-nous via le formulaire « Je cherche un emploi » : nous vous indiquons les formations utiles à votre projet. ${lien('recrutement/#je-cherche', 'Je cherche un emploi')}.`]],
      refs: ['PV 100', 'HT 100', 'IA 300'] },
    { id: 'independant-particulier', nom: 'Indépendant ou particulier', h1: 'Vous êtes indépendant ou particulier',
      chapo: 'Inscrivez-vous sur une session inter-entreprises. Les indépendants peuvent solliciter leur fonds d’assurance formation.',
      blocs: [['Indépendant', `Votre fonds d’assurance formation dépend de votre activité (FIF PL, FAFCEA, AGEFICE, FAF PM, VIVEA…). Il peut prendre en charge une partie de la formation, selon ses critères ; la demande se fait avant la formation. ${lien('financement/simulateur/', 'Simuler mon financement')}.`],
        ['Particulier', 'Vous financez votre formation : un contrat de formation professionnelle est signé, avec un délai de rétractation de 10 jours à compter de sa signature.'],
        ['Et le CPF ?', nonMob]],
      refs: ['STRA 300', 'SOFT 100', 'IA 300'] },
  ];
  PROFILS.forEach(p => simple({ chemin: `vous-etes/${p.id}/`, h1: p.h1, chapo: p.chapo, section: 'profils', large: true,
    description: `${p.h1} : formations, formats et financements adaptés à votre situation. ESME Executive Education.`,
    ar: [['Accueil', ''], ['Vous êtes', 'vous-etes/'], [p.nom, `vous-etes/${p.id}/`]],
    corps: () => `${p.id === 'entreprise-rh' ? `<section class="bloc-plan-profil" aria-labelledby="titre-plan-rh">${X.encartPlan('titre-plan-rh')}</section>` : ''}<div class="grille grille--2">${p.blocs.map(([t, x]) => `<div class="carte"><h2 style="font-size:1.2rem;margin:0">${t}</h2><p>${x}</p></div>`).join('')}</div>
    <h2 style="margin-top:2.5rem">Formations souvent choisies</h2><p class="aide">Sélection indicative, à ajuster ${C.preview ? tbc('sélection de formations par profil') : ''}</p>${une(p.refs)}${ctaStandard}` }));
  simple({ chemin: 'vous-etes/', h1: 'Vous êtes…', chapo: 'Choisissez votre situation pour trouver les formations, formats et financements adaptés.', section: 'profils',
    description: 'Entreprise, manager, salarié, demandeur d’emploi, indépendant ou particulier : trouvez les formations et financements adaptés à votre situation.',
    ar: [['Accueil', ''], ['Vous êtes', 'vous-etes/']], large: true,
    corps: () => `<div class="grille grille--3">${PROFILS.map(p => `<article class="carte"><h2 style="font-size:1.2rem;margin:0">${lien('vous-etes/' + p.id + '/', p.nom)}</h2><p>${p.chapo}</p></article>`).join('')}</div>` });

  /* ===================== RESSOURCES ===================== */
  simple({ chemin: 'ressources/', h1: 'Ressources', chapo: 'Articles, observatoire, guides et réponses à vos questions sur la formation professionnelle.', section: 'ressources',
    description: 'Blog, webinaires, Observatoire de l’ingénieur, guides et FAQ d’ESME Executive Education sur les compétences et la formation professionnelle.',
    ar: [['Accueil', ''], ['Ressources', 'ressources/']], large: true,
    corps: () => `<div class="grille grille--3">${[['ressources/blog/', 'Blog', 'Financement, réglementation, compétences techniques et managériales.'], ['ressources/observatoire-ingenieur/', 'Observatoire de l’ingénieur', 'Les résultats de l’étude 2026 sur les compétences stratégiques.'], ['ressources/webinaires/', 'Webinaires', 'Les prochains rendez-vous en ligne.'], ['ressources/guides/', 'Guides', 'Des documents pratiques pour vos projets de formation.'], ['ressources/faq/', 'FAQ', 'Inscription, financement, qualité, accessibilité.']].map(([p, t, x]) => `<article class="carte"><h2 style="font-size:1.2rem;margin:0">${lien(p, t)}</h2><p>${x}</p></article>`).join('')}</div>` });

  const cats = DA._meta.categories;
  simple({ chemin: 'ressources/blog/', h1: 'Blog', titre: 'Blog : compétences, financement et réglementation de la formation',
    chapo: 'Des articles pratiques sur le financement, la réglementation de la formation, le recrutement et les compétences techniques et managériales.',
    description: 'Articles sur le financement de la formation, l’OPCO, la POEI, l’IA, la cybersécurité, la transition énergétique, les data centers et le management de projet.',
    section: 'ressources', ar: [['Accueil', ''], ['Ressources', 'ressources/'], ['Blog', 'ressources/blog/']], large: true,
    corps: () => !articlesVisibles.length ? `<p>Les premiers articles sont en préparation. En attendant, consultez nos ${lien('ressources/guides/', 'guides')} et les ${lien('ressources/faq/', 'questions fréquentes')}.</p>` : `
  <div class="filtres" data-filtres data-unite="article|articles" role="search" aria-label="Rechercher un article">
    ${champs('blog', [{ n: 'q', l: 'Rechercher', t: 'search' }, { n: 'sous', l: 'Catégorie', t: 'select', o: [['', 'Toutes'], ...cats.map(c => [c, c])] }])}
    <button class="btn btn--contour btn--petit" type="button" data-reinitialiser>Réinitialiser</button></div>
  <p class="resultats-compte" role="status" aria-live="polite"></p><p class="aucun-resultat" hidden>Aucun article ne correspond à votre recherche.</p>
  <ul class="liste-categories" aria-label="Catégories">${cats.map(c => `<li><span class="badge">${esc(c)}</span> ${articlesVisibles.filter(a => a.categorie === c).length}</li>`).join('')}</ul>
  <div class="grille grille--3">${articlesVisibles.sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(a => `<article class="carte${X.PHOTO_ARTICLE[a.slug] ? ' carte--illustree' : ''}" data-formation data-cle="${esc(a.titre + ' ' + a.resume + ' ' + a.categorie)}" data-sous="${esc(a.categorie)}">
    ${X.PHOTO_ARTICLE[a.slug] ? `<img class="photo" src="${X.photo(X.PHOTO_ARTICLE[a.slug] + '-800')}" alt="" width="800" height="450" loading="lazy">` : ''}<p class="badges"><span class="badge">${esc(a.categorie)}</span>${a.statut === 'brouillon' ? '<span class="badge badge--brouillon">Brouillon</span>' : ''}</p>
    <h2 style="font-size:1.15rem;margin:0">${lien(urlArticle(a), esc(a.titre))}</h2><p>${esc(a.resume)}</p><p class="aide" style="font-size:.88rem">${a.date ? dLong(a.date) : ''}</p></article>`).join('')}</div>` });

  simple({ chemin: 'ressources/webinaires/', h1: 'Webinaires', chapo: 'Des rendez-vous en ligne sur les compétences et la formation.', section: 'ressources',
    description: 'Webinaires d’ESME Executive Education : programme des prochains rendez-vous en ligne et inscription.',
    ar: [['Accueil', ''], ['Ressources', 'ressources/'], ['Webinaires', 'ressources/webinaires/']],
    corps: () => `<p>Aucun webinaire n’est programmé pour le moment. ${C.preview ? tbc('programme des webinaires (titres, dates, intervenants, lien d’inscription)') : ''}</p>
    <p>Vous souhaitez être informé des prochaines dates ? Écrivez-nous.</p>${formulaireContact('web', 'Être informé des prochains webinaires')}` });

  simple({ chemin: 'ressources/observatoire-ingenieur/', h1: 'Observatoire de l’ingénieur et des compétences stratégiques', titre: 'Observatoire 2026 de l’ingénieur et des compétences stratégiques',
    chapo: 'En 2026, ESME Executive Education a interrogé, avec l’institut d’études COHDA, 414 ingénieurs, dirigeants, managers et responsables RH et formation sur l’évolution des compétences.',
    description: 'Observatoire 2026 de l’ingénieur : 84 % constatent que les compétences ont évolué en trois ans, 82 % citent l’IA comme premier moteur de transformation.',
    section: 'ressources', ar: [['Accueil', ''], ['Ressources', 'ressources/'], ['Observatoire', 'ressources/observatoire-ingenieur/']], large: true,
    corps: () => `
  <div class="faits">
    <div class="fait"><span class="valeur">84 %</span><p>constatent que les compétences de l’ingénieur ont déjà évolué en trois ans.</p></div>
    <div class="fait"><span class="valeur">71 %</span><p>anticipent de nouvelles transformations majeures des métiers d’ici trois ans.</p></div>
    <div class="fait"><span class="valeur">82 %</span><p>identifient l’intelligence artificielle comme premier moteur de transformation.</p></div>
    <div class="fait"><span class="valeur">6/10</span><p>niveau moyen de préparation des organisations face à ces transformations.</p></div>
  </div>
  <div class="contenu-texte">
  <h2>Les domaines de formation prioritaires</h2>
  <p>Projets de formation pour les ingénieurs (hors formations réglementaires), par domaine :</p>
  <div class="tableau-defilant"><table><thead><tr><th scope="col">Domaine</th><th scope="col">Part des projets</th></tr></thead><tbody>
    <tr><td>IA et data</td><td>34 %</td></tr><tr><td>Compétences techniques métier</td><td>26 %</td></tr><tr><td>Management</td><td>15 %</td></tr><tr><td>Gestion de projet</td><td>14 %</td></tr><tr><td>Soft skills et développement personnel</td><td>14 %</td></tr><tr><td>Sécurité, cybersécurité</td><td>11 %</td></tr></tbody></table></div>
  <p>Par ailleurs, 84 % des organisations investissent déjà dans la formation.</p>
  <p>Le temps est le premier frein à la formation, cité par 62 % des ingénieurs.</p>
  <h2>Méthodologie</h2>
  <p>Enquête menée par COHDA, institut d’études indépendant, auprès de 414 ingénieurs, dirigeants, managers, responsables RH et formation et représentants de branches professionnelles. Questionnaire de 36 questions, dont deux ouvertes sur l’impact de l’IA sur les métiers, administré en ligne du 22 juin au 10 juillet 2026.</p>
  <p class="aide">Sources : ESME, Observatoire 2026 de l’ingénieur et des compétences stratégiques (catalogue Formations 2027) et ${ext('https://www.esme.fr/executive-education/observatoire-des-metiers/', 'page Observatoire sur esme.fr')}. ${C.preview ? 'Libellé de l’échantillon à harmoniser entre les pages d’esme.fr. Rapport complet : ' + tbc('lien de téléchargement de l’enquête COHDA') : ''}</p>
  <h2>Nos formations sur ces domaines</h2>
  <ul><li>${lien(urlDomaine('numerique'), 'Numérique : intelligence artificielle et cybersécurité')}</li><li>${lien(urlDomaine('energies-services'), 'Énergies & services')} et ${lien(urlDomaine('industrie'), 'Industrie')}</li><li>${lien(urlDomaine('management-transformation'), 'Management de la transformation : leadership, projets, soft skills')}</li></ul>
  </div>` });

  simple({ chemin: 'ressources/guides/', h1: 'Guides', chapo: 'Des documents pratiques pour préparer vos projets de formation.', section: 'ressources',
    description: 'Guides pratiques d’ESME Executive Education : financement, choix du format, plan de développement des compétences, POEI.',
    ar: [['Accueil', ''], ['Ressources', 'ressources/'], ['Guides', 'ressources/guides/']],
    corps: () => `<p>Nos guides téléchargeables sont en préparation ${C.preview ? tbc('guides PDF (titres, contenus)') : ''}. En attendant, ces ressources répondent aux questions les plus fréquentes :</p>
    <ul><li>${lien('formations/catalogue-pdf/', 'Catalogue Formations 2027 (PDF)')}</li><li>${lien('dispositifs/comparateur/', 'Comparer les dispositifs de formation')}</li><li>${lien('financement/', 'Les financements possibles selon votre situation')}</li><li>${lienArticle('construire-son-plan-de-developpement-des-competences-2027')}</li><li>${lienArticle('poei-former-un-candidat-avant-de-l-embaucher')}</li></ul>` });

  const faqGenerale = [
    { q: 'Vos formations sont-elles certifiantes ?', r: 'Non. Nos formations ne délivrent ni diplôme ni certification professionnelle. Une attestation de fin de formation et un certificat de réalisation sont remis à chaque participant.' },
    { q: 'Que certifie Qualiopi ?', r: 'La certification Qualiopi atteste de la qualité du processus mis en œuvre par l’organisme de formation. Elle ne certifie pas les formations elles-mêmes. Notre certification a été délivrée au titre de la catégorie « Actions de formation ».' },
    { q: 'Comment s’inscrire ?', r: 'Depuis la fiche de la formation, bouton « S’inscrire », ou en demandant un devis. L’inscription devient définitive à réception de la convention de formation signée par les deux parties.' },
    { q: 'Comment se déroule l’évaluation ?', r: 'Un auto-positionnement avant la formation, des exercices pendant, une évaluation individuelle des acquis à la fin, puis des questionnaires de satisfaction à chaud et à froid.' },
    { q: 'Puis-je annuler ou reporter une inscription ?', r: 'Oui, par écrit. Les conditions (délais et frais) figurent dans nos <a href="' + u('cgv/') + '">conditions générales de vente</a>. Vous pouvez aussi remplacer un participant qui dispose des prérequis.' },
    { q: 'Les formations sont-elles accessibles aux personnes en situation de handicap ?', r: `Oui. Contactez notre référente handicap, ${O.referenteHandicap}, avant l’inscription : <a href="mailto:${O.emailHandicap}">${O.emailHandicap}</a>. Nous étudions ensemble les adaptations possibles.` },
    { q: 'Comment faire une réclamation ?', r: 'Par e-mail ou par courrier, en suivant notre <a href="' + u('reclamations/') + '">procédure de réclamation</a>.' },
    ...faqFin.slice(0, 2),
  ];
  simple({ chemin: 'ressources/faq/', h1: 'Questions fréquentes', titre: 'FAQ : inscription, financement, qualité, accessibilité',
    chapo: 'Inscription, évaluation, financement, qualité, accessibilité : les réponses aux questions les plus courantes.',
    description: 'FAQ ESME Executive Education : formations non certifiantes, Qualiopi, inscription, annulation, évaluation, financement, accessibilité handicap, réclamations.',
    section: 'ressources', ar: [['Accueil', ''], ['Ressources', 'ressources/'], ['FAQ', 'ressources/faq/']],
    corps: () => `${faqHtml(faqGenerale)}<p style="margin-top:2rem">Plus de questions sur le financement : ${lien('financement/questions-frequentes/', 'FAQ financement')}.</p>`, jsonld: [ldFaq(faqGenerale)] });

  return require('./pages-fin')(X, Y, { faqGenerale, MENTION });
};
