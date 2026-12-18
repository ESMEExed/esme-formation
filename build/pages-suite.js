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
  simple({ chemin: 'financement/', h1: 'Financer votre formation', titre: 'Financement de la formation professionnelle',
    chapo: 'Plan de développement des compétences, OPCO, France Travail, fonds des indépendants : les financements possibles selon votre situation.',
    description: 'Financer une formation non certifiante : plan de développement des compétences, OPCO, POEI et AIF avec France Travail, fonds des indépendants. Simulateur en ligne.',
    section: 'financement', ar: [['Accueil', ''], ['Financement', 'financement/']], large: true, faq: faqFin,
    corps: () => `
  <div class="grille grille--2">
    <article class="carte"><h2 style="font-size:1.25rem;margin:0">${lien('financement/simulateur/', 'Simulateur de financement')}</h2><p>Quatre questions, moins de 2 minutes : coût, pistes de financement, démarches et pièces à prévoir.</p></article>
    <article class="carte"><h2 style="font-size:1.25rem;margin:0">${lien('financement/plan-de-developpement-des-competences/', 'Plan de développement des compétences')}</h2><p>La voie principale pour former un salarié : l’entreprise décide et finance.</p></article>
    <article class="carte"><h2 style="font-size:1.25rem;margin:0">${lien('financement/opco/', 'OPCO')}</h2><p>Pour les entreprises de moins de 50 salariés, une prise en charge possible selon les critères de l’OPCO.</p></article>
    <article class="carte"><h2 style="font-size:1.25rem;margin:0">${lien('financement/france-travail/', 'France Travail')}</h2><p>POEI en cas de recrutement, aide individuelle à la formation à étudier avec votre conseiller.</p></article>
  </div>
  <div class="contenu-texte"><h2>Qui finance quoi ?</h2></div>
  <div class="tableau-defilant"><table><thead><tr><th scope="col">Votre situation</th><th scope="col">Piste principale</th><th scope="col">Autres possibilités</th></tr></thead><tbody>
    <tr><th scope="row">Entreprise de moins de 50 salariés</th><td>OPCO, au titre du plan de développement des compétences, selon ses critères et fonds disponibles</td><td>Financement direct par l’entreprise</td></tr>
    <tr><th scope="row">Entreprise de 50 salariés et plus</th><td>Plan de développement des compétences, financé par l’entreprise</td><td>Aides spécifiques à vérifier auprès de l’OPCO</td></tr>
    <tr><th scope="row">Entreprise qui recrute un demandeur d’emploi</th><td>POEI avec France Travail</td><td>Cofinancement possible de l’OPCO</td></tr>
    <tr><th scope="row">Salarié</th><td>Demande à l’employeur</td><td>Financement personnel</td></tr>
    <tr><th scope="row">Demandeur d’emploi avec promesse d’embauche</th><td>POEI</td><td>—</td></tr>
    <tr><th scope="row">Demandeur d’emploi sans employeur</th><td>Aide individuelle à la formation, à étudier avec le conseiller</td><td>Financement personnel</td></tr>
    <tr><th scope="row">Indépendant</th><td>Fonds d’assurance formation de l’activité</td><td>Financement personnel</td></tr>
    <tr><th scope="row">Particulier</th><td>Financement personnel</td><td>Demande à l’employeur si vous êtes salarié</td></tr>
  </tbody></table></div>
  <div class="contenu-texte"><h2>Pourquoi pas le CPF ?</h2><p>${nonMob}</p><p class="mention-legale">${MENTION}</p><p>À lire : ${lienArticle('comment-financer-une-formation-non-certifiante')}</p></div>` });

  simple({ chemin: 'financement/opco/', h1: 'Financement par l’OPCO', titre: 'OPCO : prise en charge d’une formation',
    chapo: 'Les opérateurs de compétences (OPCO) accompagnent les entreprises de leur branche. Pour les entreprises de moins de 50 salariés, ils peuvent financer des formations du plan de développement des compétences.',
    description: 'OPCO : qui peut en bénéficier, comment trouver le sien, comment faire une demande de prise en charge avant la formation, pièces à fournir.',
    section: 'financement', ar: [['Accueil', ''], ['Financement', 'financement/'], ['OPCO', 'financement/opco/']],
    faq: faqFin.slice(1, 3).concat(faqFin.slice(5)),
    corps: () => `
  <h2>Qui peut en bénéficier ?</h2>
  <p>Chaque entreprise relève d’un OPCO, déterminé par sa convention collective (indiquée sur les bulletins de paie) ou par son activité. Pour les entreprises de moins de 50 salariés, l’OPCO peut prendre en charge tout ou partie d’une formation inscrite au plan de développement des compétences, selon ses critères et les fonds disponibles. Au-delà, l’entreprise finance elle-même, avec d’éventuelles aides spécifiques de son OPCO.</p>
  <h2>Les 11 OPCO</h2>
  <div class="tableau-defilant"><table><thead><tr><th scope="col">OPCO</th><th scope="col">Secteurs couverts</th></tr></thead><tbody>${opcoListe}</tbody></table></div>
  <h2>Faire sa demande, étape par étape</h2>
  <ol><li>Identifiez votre OPCO (convention collective, expert-comptable, service RH).</li><li>Demandez-nous un devis et le programme de la formation.</li><li>Déposez la demande sur l’espace en ligne de l’OPCO, <strong>avant le début de la formation</strong>.</li><li>Attendez l’accord écrit, qui précise le montant pris en charge.</li><li>Après la formation, nous transmettons les justificatifs prévus (certificat de réalisation, feuilles d’émargement, facture), à vous ou directement à l’OPCO en cas de subrogation.</li></ol>
  <h2>Pièces à prévoir</h2><ul><li>Devis et convention de formation</li><li>Programme détaillé</li><li>Après la formation : certificat de réalisation, feuilles d’émargement, facture</li></ul>
  <h2>Les montants</h2>
  <p>Les plafonds de prise en charge varient selon l’OPCO, la branche, la taille de l’entreprise et l’année. Nous ne publions un montant que lorsqu’il a été vérifié sur le site officiel de l’OPCO ; sinon le simulateur indique « Montant à confirmer avec votre OPCO ». ${C.preview ? 'État des vérifications : voir docs/baremes-sources.md.' : ''}</p>
  <p class="mention-legale">${MENTION}</p>
  <p>À lire : ${lienArticle('opco-qui-peut-en-beneficier-comment-faire-sa-demande')}</p>
  ${cta('Estimer votre prise en charge', 'Indiquez votre OPCO et la formation choisie.', btn('financement/simulateur/', 'Simuler mon financement') + btnRdv('btn btn--framboise'))}` });

  simple({ chemin: 'financement/plan-de-developpement-des-competences/', h1: 'Plan de développement des compétences', titre: 'Plan de développement des compétences : financer la formation des salariés',
    chapo: 'L’ensemble des formations que l’entreprise décide de financer pour ses salariés. C’est la voie principale pour suivre nos formations.',
    description: 'Plan de développement des compétences : obligations de l’employeur, formations concernées, financement par l’entreprise et l’OPCO, démarche pour le salarié.',
    section: 'financement', ar: [['Accueil', ''], ['Financement', 'financement/'], ['Plan de développement des compétences', 'financement/plan-de-developpement-des-competences/']],
    corps: () => `
  <h2>Le principe</h2>
  <p>L’employeur assure l’adaptation des salariés à leur poste de travail et veille au maintien de leur capacité à occuper un emploi (article L6321-1 du Code du travail). Les formations qu’il décide de financer forment le plan de développement des compétences. Elles se déroulent en principe pendant le temps de travail, avec maintien de la rémunération.</p>
  <h2>Qui finance ?</h2>
  <ul><li><strong>Moins de 50 salariés :</strong> l’entreprise, avec une prise en charge possible de son OPCO, selon ses critères et ses fonds disponibles.</li><li><strong>50 salariés et plus :</strong> l’entreprise, sur son budget formation ; certains OPCO proposent des aides spécifiques à vérifier.</li></ul>
  <h2>Vous êtes salarié</h2>
  <p>Présentez la formation à votre manager ou au service RH : objectifs, lien avec votre poste, dates, coût. Le programme détaillé et un devis facilitent la décision. L’entretien professionnel est un bon moment pour en parler.</p>
  <h2>Vous êtes employeur</h2>
  <p>Recensez les besoins, priorisez-les, choisissez le format (inter, intra, sur-mesure), puis déposez les demandes de prise en charge avant le début des formations. Si l’entreprise a un comité social et économique, il est consulté sur les orientations de la formation selon les règles applicables.</p>
  <p>À lire : ${lienArticle('construire-son-plan-de-developpement-des-competences-2027')}</p>
  ${ctaStandard}` });

  const conditionsPOEI = () => poeiFT.conditionsVerifiees ? `<ul>
    <li><strong>L’entreprise</strong> a déposé une offre d’emploi auprès de France Travail, est à jour de ses cotisations et n’a pas procédé à un licenciement économique sur le poste dans les 12 mois précédents (sauf dérogation).</li>
    <li><strong>Le candidat</strong> est demandeur d’emploi inscrit à France Travail, indemnisé ou non.</li>
    <li><strong>Le contrat proposé</strong> après la formation : ${poeiFT.contratsVises.map(c => esc(c.replace(/ \(«.*?»[^)]*\)/, '').replace(/'/g, '’').replace(/^(Contrat|Un)/, m => m.toLowerCase()))).join(' ; ')}.</li>
    <li><strong>La formation</strong>, assurée par un organisme certifié Qualiopi, dure au plus ${poeiFT.dureeMaxHeures} heures (${poeiFT.dureeMaxHeuresPublicsPrioritaires} heures pour certains publics prioritaires). Il n’y a pas de durée minimale.</li>
    <li><strong>Le financement</strong> par France Travail est décidé sur dossier, à partir du plan de formation et du devis : aucun montant n’est fixé à l’avance. L’OPCO de l’entreprise peut cofinancer selon la branche.</li>
  </ul>
  <p class="aide">Conditions relevées sur francetravail.fr le ${poeiFT.dateVerification.split('-').reverse().join('/')}. Seule la décision de France Travail fait foi.</p>` : '';
  const conditionsAIF = () => aifFT.conditionsVerifiees ? `<ul>
    <li>Vous êtes demandeur d’emploi inscrit à France Travail, indemnisé ou non.</li>
    <li>La formation est validée par votre conseiller et cohérente avec votre projet personnalisé d’accès à l’emploi.</li>
    <li>Elle ne peut pas être financée entièrement par un autre dispositif.</li>
    <li>Nous établissons un devis en ligne ; vous le validez, puis France Travail l’accepte ou le refuse. Aucun montant ni plafond n’est publié.</li>
  </ul>
  <p class="aide">Conditions relevées sur francetravail.fr le ${aifFT.dateVerification.split('-').reverse().join('/')}.</p>` : '';
  simple({ chemin: 'financement/france-travail/', h1: 'Financement par France Travail', titre: 'France Travail : POEI et aide individuelle à la formation',
    chapo: 'Pour les demandeurs d’emploi inscrits : la POEI si une entreprise recrute, l’aide individuelle à la formation à étudier avec le conseiller.',
    description: 'France Travail : POEI pour former un demandeur d’emploi avant son embauche, aide individuelle à la formation (AIF). Conditions et démarches.',
    section: 'financement', ar: [['Accueil', ''], ['Financement', 'financement/'], ['France Travail', 'financement/france-travail/']],
    corps: () => `
  <h2>La POEI, quand une entreprise recrute</h2>
  <p>La préparation opérationnelle à l’emploi individuelle finance une formation avant l’embauche d’un demandeur d’emploi sur un poste identifié. Elle se monte entre l’entreprise, le candidat et France Travail ; l’OPCO de l’entreprise peut cofinancer.</p>
  ${conditionsPOEI()}
  <p>${lien('recrutement/', 'Tout savoir sur la POEI')} · ${ext(sourceFT(poeiFT), 'Conditions sur francetravail.fr')}</p>
  <h2>L’aide individuelle à la formation (AIF)</h2>
  <p>L’AIF peut être étudiée avec votre conseiller France Travail lorsque la formation sert votre projet de retour à l’emploi. Elle n’est pas automatique : elle dépend de l’analyse de votre projet par France Travail.</p>
  ${conditionsAIF()}
  <p>${ext(sourceFT(aifFT), 'L’AIF sur francetravail.fr')}</p>
  <h2>Les démarches</h2>
  <ol><li>Inscrivez-vous à France Travail si ce n’est pas fait.</li><li>Demandez-nous le programme et un devis.</li><li>Présentez votre projet à votre conseiller, avant le début de la formation.</li><li>Attendez la validation de France Travail avant d’entrer en formation.</li></ol>
  <p class="mention-legale">${MENTION}</p>
  ${ctaStandard}` });

  simple({ chemin: 'financement/questions-frequentes/', h1: 'Financement : questions fréquentes', titre: 'Questions fréquentes sur le financement',
    chapo: 'Les réponses aux questions les plus courantes sur le financement de nos formations.',
    description: 'CPF, OPCO, plan de développement des compétences, POEI, AIF, fonds des indépendants : réponses aux questions fréquentes sur le financement des formations.',
    section: 'financement', ar: [['Accueil', ''], ['Financement', 'financement/'], ['Questions fréquentes', 'financement/questions-frequentes/']],
    corps: () => `${faqHtml(faqFin)}<p class="mention-legale" style="margin-top:2rem">${MENTION}</p>${ctaStandard}`, jsonld: [ldFaq(faqFin)] });

  /* ===================== VOUS ÊTES ===================== */
  const une = refs => `<div class="grille grille--3">${refs.map(r => DF.formations.find(f => f.ref === r)).filter(Boolean).map(f => carteFormation(f)).join('')}</div>`;
  const PROFILS = [
    { id: 'entreprise-rh', nom: 'Entreprise ou RH', h1: 'Vous êtes une entreprise ou un service RH',
      chapo: 'Former vos équipes aux compétences techniques et managériales de vos projets : en inter-entreprises, en intra-entreprise ou sur-mesure.',
      blocs: [['Construire votre plan de formation', `Nous vous aidons à traduire vos projets (nouvelle technologie, réorganisation, nouveaux marchés) en besoins de compétences, puis en parcours. ${lienArticle('construire-son-plan-de-developpement-des-competences-2027')}.`],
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
    corps: () => `<div class="grille grille--2">${p.blocs.map(([t, x]) => `<div class="carte"><h2 style="font-size:1.2rem;margin:0">${t}</h2><p>${x}</p></div>`).join('')}</div>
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
