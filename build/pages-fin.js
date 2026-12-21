/* Dernière partie de l'étape 3 : à propos, contact, pages légales, plan du site, 404, redirections. */
const fs = require('fs');
const path = require('path');
const RACINE = path.join(__dirname, '..');

module.exports = function (X, Y, Z) {
  const { C, O, DF, DA, esc, tbc, u, abs, dLong, urlDomaine, urlFiche, urlArticle, btnRdv, page, ariane, champs, finFormulaire, formulaireContact, faqHtml, LEGAL, NAV, setPage } = X;
  const { simple, cta, btn, lien, ext, ctaStandard } = Y;
  const q = O.qualiopi;
  const MODELE = C.preview ? '<p class="encadre" role="note"><strong>Modèle à valider :</strong> ce texte est une base de travail. Il doit être relu et validé par le service juridique avant publication.</p>' : '';
  const imgQ = q.logo ? `<img class="logo-qualiopi" src="${u(q.logo)}" alt="Qualiopi, processus certifié, République française${q.certificatUrl ? ' : consulter le certificat' : ''}" width="300" height="160">` : '';
  const logoQualiopi = q.certificatUrl && imgQ ? `<a href="${esc(q.certificatUrl)}">${imgQ}</a>` : imgQ;
  const certifTexte = `La certification qualité a été délivrée au titre de la catégorie d’action suivante : <strong>${q.categorie}</strong>.${q.certificateur ? ` Organisme certificateur : ${esc(q.certificateur)}${q.dateDelivrance ? `, certificat délivré le ${dLong(q.dateDelivrance)}` : ''}.` : ''}`;

  /* ===================== À PROPOS ===================== */
  const AP = [['qui-sommes-nous', 'Qui sommes-nous'], ['pedagogie', 'Notre pédagogie'], ['formateurs', 'Nos formateurs'], ['qualite-qualiopi', 'Qualité et Qualiopi'], ['handicap', 'Handicap et accessibilité'], ['partenaires', 'Partenaires']];
  const arAP = (id, nom) => [['Accueil', ''], ['À propos', 'a-propos/'], [nom, `a-propos/${id}/`]];
  simple({ chemin: 'a-propos/', h1: 'À propos', chapo: `${O.nom}, l’organisme de formation professionnelle continue de l’ESME, école d’ingénieurs du ${O.groupe}.`, section: 'apropos',
    description: 'ESME Executive Education : qui sommes-nous, pédagogie, formateurs, qualité Qualiopi, accessibilité handicap, partenaires.',
    ar: [['Accueil', ''], ['À propos', 'a-propos/']], large: true,
    corps: () => `<div class="grille grille--3">${AP.map(([id, nom]) => `<article class="carte"><h2 style="font-size:1.2rem;margin:0">${lien('a-propos/' + id + '/', nom)}</h2></article>`).join('')}</div>` });

  simple({ chemin: 'a-propos/qui-sommes-nous/', h1: 'Qui sommes-nous', titre: 'Qui sommes-nous : ESME Executive Education',
    chapo: `${O.nom} est l’organisme de formation professionnelle continue de l’ESME, école d’ingénieurs fondée en 1905 et membre du ${O.groupe}.`,
    description: 'ESME Executive Education, organisme de formation continue de l’ESME, école d’ingénieurs fondée en 1905 (Groupe IONIS) : énergie, industrie, numérique, management.',
    section: 'apropos', ar: arAP('qui-sommes-nous', 'Qui sommes-nous'),
    corps: () => `
  <h2>Notre mission</h2>
  <p>L’intelligence artificielle, la transition écologique et la souveraineté énergétique et numérique transforment les métiers techniques. ${O.nom} met l’expertise de l’ESME dans l’énergie, l’électronique et le numérique au service des dirigeants, des managers, des ingénieurs et des experts techniques, pour qu’ils développent les compétences dont leurs projets ont besoin.</p>
  <h2>Ce que nous proposons</h2>
  <ul><li>${DF.formations.length} formations courtes en 4 domaines : ${DF.domaines.map(d => lien(urlDomaine(d.id), esc(d.nom))).join(', ')}.</li>
  <li>Trois formats : ${lien('dispositifs/inter-entreprises/', 'inter-entreprises')}, ${lien('dispositifs/intra-entreprise/', 'intra-entreprise')} et ${lien('dispositifs/sur-mesure/', 'sur-mesure')}.</li>
  <li>Un accompagnement au recrutement avec la ${lien('recrutement/', 'POEI')}.</li></ul>
  <p>Nos formations ne sont pas certifiantes : une attestation de fin de formation et un certificat de réalisation sont remis à chaque participant.</p>
  <h2>Nos engagements</h2>
  <ul><li><strong>Opérationnalité :</strong> des méthodes et des outils mobilisables dès le retour en poste.</li><li><strong>Maîtrise :</strong> l’expérience de la formation des ingénieurs et la proximité avec les écosystèmes technologiques.</li><li><strong>Terrain :</strong> des formations construites à partir de vos réalités métier et animées par des intervenants qui exercent dans ces métiers.</li></ul>
  <h2>L’ESME</h2>
  <p>L’ESME est une école d’ingénieurs fondée en 1905. Elle compte plus de 18 000 alumni ${C.preview ? tbc('chiffre à confirmer') : ''}. Pour découvrir l’école et ses programmes pour les étudiants : ${ext(O.siteEcole, 'esme.fr')}.</p>
  <h2>L’équipe</h2>
  <p>Direction : ${tbc('nom et fonction du directeur à afficher')}. Équipe pédagogique et administrative : ${tbc('noms et rôles de l’équipe')}.</p>
  <h2>Informations légales</h2>
  <p>Siège social : ${O.siege}. Bureaux : ${O.bureaux}. SIRET ${O.siret}. Déclaration d’activité enregistrée sous le numéro ${O.nda}. Cet enregistrement ne vaut pas agrément de l’État.</p>
  ${ctaStandard}` });

  simple({ chemin: 'a-propos/pedagogie/', h1: 'Notre pédagogie', titre: 'Notre pédagogie : active, ancrée dans les métiers',
    chapo: 'Une formation n’a de valeur que si elle s’ancre durablement dans les pratiques. Notre démarche suit six étapes, de l’analyse du besoin au réinvestissement sur le terrain.',
    description: 'Pédagogie d’ESME Executive Education : analyse du besoin, active learning, études de cas, mises en situation, évaluation des acquis et suivi après la formation.',
    section: 'apropos', ar: arAP('pedagogie', 'Notre pédagogie'),
    corps: () => `
  <ol class="etapes-numerotees">
    <li><strong>Analyser</strong> vos besoins et vos attentes, pour partir de la réalité de vos métiers et de vos enjeux opérationnels.</li>
    <li><strong>Nourrir</strong> le projet avec les expertises, expériences et méthodes de l’écosystème de notre école d’ingénieurs.</li>
    <li><strong>Co-construire</strong> une solution adaptée à vos attentes et à vos objectifs.</li>
    <li><strong>Renforcer</strong> les acquis par l’active learning : études de cas et mises en situation.</li>
    <li><strong>Évaluer</strong> la montée en compétences, avec un accompagnement après la formation.</li>
    <li><strong>Réinvestir</strong> sur le terrain, pour que la formation se traduise en résultats concrets.</li>
  </ol>
  <h2>Le parcours d’un participant</h2>
  <ul><li><strong>Avant :</strong> convocation, auto-positionnement individuel pour vérifier les prérequis et adapter les exemples ; recueil des besoins d’adaptation (handicap, contraintes).</li>
  <li><strong>Pendant :</strong> apports, démonstrations, ateliers, études de cas et mises en situation ; feuilles d’émargement.</li>
  <li><strong>À la fin :</strong> évaluation individuelle des acquis, questionnaire de satisfaction à chaud, attestation de fin de formation et certificat de réalisation.</li>
  <li><strong>Après :</strong> questionnaire de satisfaction à froid ${tbc('délai et destinataires du questionnaire à froid')}.</li></ul>
  <h2>Formation à distance</h2>
  <p>Certaines formations sont proposées en présentiel ou à distance. Les modalités (outil, accès, assistance technique et pédagogique) sont précisées sur chaque fiche concernée.</p>` });

  simple({ chemin: 'a-propos/formateurs/', h1: 'Nos formateurs', chapo: 'Nos formations sont animées par des intervenants qui exercent dans les métiers qu’ils enseignent et en connaissent les contraintes réelles.',
    description: 'Les formateurs d’ESME Executive Education : intervenants experts de l’énergie, de l’industrie, du numérique et du management.',
    section: 'apropos', ar: arAP('formateurs', 'Nos formateurs'),
    corps: () => `
  <h2>Comment nous choisissons nos intervenants</h2>
  <p>${tbc('critères de sélection et d’évaluation des formateurs (expérience, compétences pédagogiques, suivi)')}</p>
  <h2>Les intervenants</h2>
  <p>${tbc('profils des formateurs : nom (avec accord), expertise, formations animées')}</p>
  <p>Le profil du formateur est également présenté sur chaque fiche programme.</p>` });

  simple({ chemin: 'a-propos/qualite-qualiopi/', h1: 'Qualité et certification Qualiopi', titre: 'Qualité : certification Qualiopi et indicateurs',
    chapo: 'ESME Executive Education est certifié Qualiopi. Cette certification atteste de la qualité du processus de l’organisme ; elle ne certifie pas les formations elles-mêmes.',
    description: 'Certification Qualiopi d’ESME Executive Education (catégorie actions de formation) : démarche qualité, indicateurs de résultats, réclamations, amélioration continue.',
    section: 'apropos', ar: arAP('qualite-qualiopi', 'Qualité et Qualiopi'),
    corps: () => `
  <div class="grille grille--2" style="align-items:center">${logoQualiopi}<p>${certifTexte}</p></div>
  <p>${q.certificatUrl ? ext(q.certificatUrl, 'Consulter le certificat') + (q.numero ? ` · Numéro : ${esc(q.numero)}` : '') + (q.validite ? ` · Validité : ${esc(q.validite)}` : '') : `${q.numero ? `Certificat n° ${esc(q.numero)}` : 'Certificat'}${q.validite ? `, valable ${esc(q.validite)}` : ''}${q.numero || q.validite ? ', sous réserve des audits de surveillance' : ''}. Il est communiqué sur simple demande à ${O.email}.`}</p>
  <h2>Ce que la certification garantit</h2>
  <p>Qualiopi est la marque de certification qualité des organismes qui réalisent des actions concourant au développement des compétences. Elle s’appuie sur le référentiel national qualité et ses indicateurs : information du public, conception des prestations, adaptation aux publics, moyens pédagogiques, qualification des intervenants, inscription dans l’environnement professionnel, recueil des appréciations et amélioration continue.</p>
  <h2>Une information claire avant l’inscription</h2>
  <p>Chaque fiche programme précise : public visé, prérequis, objectifs, durée, modalités et délais d’accès, tarifs, contacts, méthodes, modalités d’évaluation, accessibilité aux personnes en situation de handicap.</p>
  <h2>Nos indicateurs de résultats</h2>
  <p>Nos formations sont nouvelles : les indicateurs (taux de satisfaction, taux de réussite à l’évaluation des acquis, nombre de participants) seront publiés à l’issue des premières sessions, avec la période, le nombre de répondants et le mode de calcul. ${tbc('indicateurs de résultats de l’organisme')}</p>
  <h2>Écoute et amélioration continue</h2>
  <ul><li>Questionnaires de satisfaction à chaud et à froid auprès des participants et, le cas échéant, des entreprises.</li><li>Recueil des appréciations des formateurs.</li><li>${lien('reclamations/', 'Procédure de réclamation')} ouverte à tous.</li><li>Analyse annuelle et plan d’actions d’amélioration.</li></ul>` });

  simple({ chemin: 'a-propos/handicap/', h1: 'Handicap et accessibilité', titre: 'Accessibilité des formations aux personnes en situation de handicap',
    chapo: 'Vous êtes en situation de handicap, temporaire ou durable ? Notre référente handicap étudie avec vous, avant l’inscription, les adaptations possibles.',
    description: 'Accessibilité des formations aux personnes en situation de handicap : référente handicap, adaptations possibles, démarche et contacts.',
    section: 'apropos', ar: arAP('handicap', 'Handicap et accessibilité'),
    corps: () => `
  <div class="encadre"><h2 style="margin-top:0">Votre contact</h2><p><strong>${O.referenteHandicap}</strong>, référente handicap<br><a href="mailto:${O.emailHandicap}">${O.emailHandicap}</a> · <a href="tel:${O.telephoneIntl}">${O.telephone}</a></p></div>
  <h2>Comment ça se passe ?</h2>
  <ol><li>Vous signalez votre besoin lors de l’inscription (champ prévu dans le formulaire) ou en écrivant à la référente. Vous n’avez pas à justifier votre handicap.</li><li>Un échange confidentiel permet d’identifier les adaptations utiles.</li><li>Nous vérifions la faisabilité avec le formateur et le lieu de formation, et vous confirmons les adaptations retenues avant la formation.</li><li>Si l’adaptation n’est pas possible, nous vous orientons vers des partenaires spécialisés.</li></ol>
  <h2>Adaptations possibles</h2>
  <ul><li>Rythme et pauses, durée des séquences.</li><li>Supports adaptés (format numérique, taille des caractères, transmission à l’avance).</li><li>Modalités d’évaluation aménagées.</li><li>Accessibilité des locaux, placement en salle.</li><li>Outils de compensation que vous utilisez déjà.</li></ul>
  <h2>Accessibilité des lieux de formation</h2><p>${tbc('accessibilité des salles de Paris, Lyon et Lille (accès PMR, ascenseur, sanitaires)')}</p>
  <h2>Ressources externes</h2><p>${tbc('partenaires handicap (Agefiph, Cap emploi, MDPH) avec liens vérifiés')}</p>` });

  simple({ chemin: 'a-propos/partenaires/', h1: 'Nos partenaires', chapo: 'Les organisations avec lesquelles nous travaillons.',
    description: 'Partenaires d’ESME Executive Education : organismes de formation et institut d’études.',
    section: 'apropos', ar: arAP('partenaires', 'Partenaires'),
    corps: () => `
  <div class="grille grille--3">
    <div class="carte"><h2 style="font-size:1.2rem;margin:0">Formapelec</h2><p>${tbc('description du partenariat Formapelec et logo autorisé')}</p></div>
    <div class="carte"><h2 style="font-size:1.2rem;margin:0">Peppermint</h2><p>${tbc('description du partenariat Peppermint et logo autorisé')}</p></div>
    <div class="carte"><h2 style="font-size:1.2rem;margin:0">COHDA</h2><p>Institut d’études indépendant, partenaire de l’${lien('ressources/observatoire-ingenieur/', 'Observatoire 2026 de l’ingénieur et des compétences stratégiques')}.</p></div>
  </div>
  <p style="margin-top:1.5rem">Formapelec et Peppermint figurent parmi « nos partenaires » dans le catalogue Formations 2027 ; COHDA est cité sur esme.fr.</p>` });

  /* ===================== CONTACT ===================== */
  simple({ chemin: 'contact/', h1: 'Contact', titre: 'Contact : devis, information, rendez-vous',
    chapo: 'Une question sur une formation, un financement ou un projet sur-mesure ? Écrivez-nous, demandez à être rappelé ou réservez un temps d’échange.',
    description: `Contactez ESME Executive Education : ${O.email}, ${O.telephone}. Demande de devis, rappel, rendez-vous en ligne.`,
    section: 'contact', ar: [['Accueil', ''], ['Contact', 'contact/']], large: true,
    corps: () => `<div class="grille grille--2" style="align-items:start">
    <div><h2>Nos coordonnées</h2><p><a href="mailto:${O.email}">${O.email}</a><br><a href="tel:${O.telephoneIntl}">${O.telephone}</a><br>Horaires : ${tbc('horaires d’ouverture du standard')}</p>
      <address><strong>Bureaux</strong><br>${O.bureaux}</address><p style="margin-top:1rem"><strong>Siège social</strong><br>${O.siege}</p>
      <h2>Rendez-vous</h2><p>Choisissez directement un créneau dans notre agenda en ligne.</p>${btnRdv('btn btn--framboise')}
      <h2>Handicap</h2><p>${O.referenteHandicap}, référente handicap : <a href="mailto:${O.emailHandicap}">${O.emailHandicap}</a></p></div>
    ${formulaireContact('contact', 'Votre demande')}</div>
    <script>(function(){var p=new URLSearchParams(location.search),o=p.get('objet'),r=p.get('ref'),s=document.getElementById('contact-demande'),m=document.getElementById('contact-message');if(o&&s)s.value=o;if(r&&m)m.value='Formation '+r+' : ';})();</script>` });

  /* ===================== PAGES LÉGALES ===================== */
  const leg = (id, h1, description, corps, noindex = false) => simple({ chemin: id, h1, description, ar: [['Accueil', ''], [h1, id]], corps: () => MODELE + corps, noindex });
  leg('mentions-legales/', 'Mentions légales', 'Mentions légales du site d’ESME Executive Education : éditeur, hébergeur, propriété intellectuelle.', `
  <h2>Éditeur</h2><p>${O.nom}, ${O.groupe}<br>Forme juridique et capital : ${tbc('forme juridique et capital social de l’entité')}<br>Siège social : ${O.siege}<br>Bureaux : ${O.bureaux}<br>SIRET : ${O.siret}<br>RCS : ${tbc('immatriculation RCS')}<br>TVA intracommunautaire : ${tbc('numéro de TVA')}<br>Déclaration d’activité enregistrée sous le numéro ${O.nda}. Cet enregistrement ne vaut pas agrément de l’État.<br>Contact : ${O.email}, ${O.telephone}</p>
  <p>Directeur de la publication : ${tbc('nom du directeur de la publication')}</p>
  <h2>Hébergement</h2><p>${tbc('hébergeur : nom, adresse, téléphone')}</p>
  <h2>Propriété intellectuelle</h2><p>Les contenus du site (textes, programmes, logos, pictogrammes, visuels) sont la propriété d’${O.nom} ou de ses partenaires. Toute reproduction sans autorisation est interdite.</p>
  <h2>Liens</h2><p>Le site contient des liens vers des sites officiels (France Travail, OPCO, Légifrance…). ${O.nom} n’est pas responsable de leur contenu.</p>
  <h2>Données personnelles et cookies</h2><p>Voir la ${lien('confidentialite/', 'politique de confidentialité')} et la ${lien('cookies/', 'politique cookies')}.</p>`);
  leg('confidentialite/', 'Politique de confidentialité', 'Politique de confidentialité d’ESME Executive Education : données collectées, finalités, durées de conservation, droits.', `
  <h2>Responsable du traitement</h2><p>ESME (SIREN 852 107 648), ${O.siege}. Délégué à la protection des données / responsable RGPD : 24 rue Pasteur, 94270 Le Kremlin-Bicêtre, téléphone +33 (0)1 44 08 01 40.</p>
  <h2>Données collectées et finalités</h2>
  <div class="tableau-defilant"><table><thead><tr><th scope="col">Formulaire</th><th scope="col">Données</th><th scope="col">Finalité</th><th scope="col">Base légale</th></tr></thead><tbody>
  <tr><td>Contact, rappel</td><td>Identité, coordonnées, profil, message</td><td>Répondre à la demande</td><td>Consentement / mesures précontractuelles</td></tr>
  <tr><td>Devis, inscription</td><td>Identité, coordonnées, entreprise, formation, financement, besoin d’adaptation</td><td>Établir le devis, la convention, organiser la formation</td><td>Mesures précontractuelles et contrat</td></tr>
  <tr><td>Recevoir ma simulation</td><td>Prénom, e-mail, réponses au simulateur</td><td>Envoyer la simulation</td><td>Consentement</td></tr>
  <tr><td>Demande de rappel via SudrIA</td><td>Identité, coordonnées, entreprise, fonction, besoin exprimé</td><td>Vous recontacter au sujet de votre projet de formation</td><td>Consentement</td></tr>
  <tr><td>Recrutement (POEI)</td><td>Identité, coordonnées, projet professionnel</td><td>Étudier le projet de formation et de recrutement</td><td>Consentement</td></tr>
  </tbody></table></div>
  <p>Le simulateur de financement calcule le résultat dans votre navigateur : vos réponses ne sont pas transmises tant que vous ne demandez pas à recevoir la simulation.</p>
  <p>L’assistant IA SudrIA (bouton « Demander à SudrIA ») transmet le texte de vos messages et l’historique de la conversation en cours à un prestataire d’intelligence artificielle (Anthropic) afin de générer une réponse. Aucun compte n’est demandé ; l’historique est conservé dans votre navigateur, le temps de l’onglet ouvert. En mode vocal, la reconnaissance de la parole est assurée par votre navigateur, qui peut transmettre l’enregistrement au service de son éditeur (par exemple Google pour Chrome, Apple pour Safari, Microsoft pour Edge) ; la lecture à voix haute est réalisée par votre appareil. Si vous demandez à être recontacté, SudrIA vous demande votre accord avant de transmettre vos coordonnées et votre besoin à notre équipe par e-mail. Conditions de conservation chez les prestataires et base légale : ${tbc('à valider par le DPO')}</p>
  <p>Les informations relatives à un handicap ne sont utilisées que pour organiser les adaptations, avec votre accord, et ne sont communiquées qu’aux personnes qui en ont besoin.</p>
  <h2>Destinataires</h2><p>L’équipe d’${O.nom}, les formateurs pour l’organisation de la formation, les financeurs (OPCO, France Travail) lorsque vous sollicitez une prise en charge. Sous-traitants techniques : ${tbc('outil CRM et hébergeur, localisation des données')}</p>
  <h2>Durées de conservation</h2><p>${tbc('durées de conservation par catégorie de données')}</p>
  <h2>Vos droits</h2><p>Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et à la portabilité de vos données, et pouvez retirer votre consentement à tout moment. Écrivez à ${O.email}. Vous pouvez saisir la CNIL (cnil.fr).</p>`);
  leg('cookies/', 'Cookies', 'Politique cookies du site d’ESME Executive Education.', `
  <h2>Cookies utilisés</h2><p>Dans sa version actuelle, ce site ne dépose aucun cookie de mesure d’audience, de publicité ou de réseaux sociaux. Aucune bannière de consentement n’est donc nécessaire.</p>
  <p>Le bouton « Réserver un temps d’échange » ouvre l’agenda en ligne Microsoft Outlook dans un nouvel onglet : ce service peut déposer ses propres cookies, régis par sa politique.</p>
  <p>Si un outil de mesure d’audience est ajouté, cette page et le recueil du consentement seront mis à jour avant sa mise en service. ${tbc('outil de mesure d’audience envisagé')}</p>`);

  // CGV : texte du catalogue (septembre 2026) mis en forme, plus dispositions pour les particuliers à valider
  const brut = fs.readFileSync(path.join(RACINE, 'data/cgv-catalogue-2026-09.txt'), 'utf8').split('\n');
  let cgv = '', para = [], liste = [];
  const flushP = () => { if (para.length) { cgv += `<p>${esc(para.join(' '))}</p>`; para = []; } };
  const flushL = () => { if (liste.length) { cgv += `<ul>${liste.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; liste = []; } };
  for (let i = 0; i < brut.length; i++) {
    const l = brut[i].trim(); if (!l) continue;
    if (/^ARTICLE \d+/.test(l)) { flushP(); flushL(); let t = l; while (brut[i + 1] && /^[A-ZÀ-ÖØ-Ý’' –-]+$/.test(brut[i + 1].trim()) && brut[i + 1].trim().length > 3) t += ' ' + brut[++i].trim(); cgv += `<h2>${esc(t.charAt(0) + t.slice(1).toLowerCase().replace(/esme executive education/g, 'ESME Executive Education'))}</h2>`; continue; }
    if (/^Mise à jour/.test(l)) { flushP(); flushL(); cgv += `<p><em>${esc(l)}</em></p>`; continue; }
    if (l.startsWith('•')) { flushP(); liste.push(l.slice(1).trim()); continue; }
    if (liste.length && !/[.;:]$/.test(liste[liste.length - 1])) { liste[liste.length - 1] += ' ' + l; continue; }
    flushL(); para.push(l); if (/[.:]$/.test(l)) flushP();
  }
  flushP(); flushL();
  leg('cgv/', 'Conditions générales de vente', 'Conditions générales de vente d’ESME Executive Education : contractualisation, prix, annulation, facturation, financement par un tiers.', `
  ${C.preview ? '<p class="encadre"><strong>Points à traiter par le service juridique :</strong> ces CGV, reprises du catalogue (septembre 2026), visent les clients entreprises et institutions. Le site permet aussi l’inscription de particuliers : des dispositions propres au contrat de formation professionnelle conclu avec une personne physique sont proposées en fin de page, à valider. Le droit de rétractation pour une commande en ligne d’un consommateur est également à examiner.</p>' : ''}
  ${cgv}
  <h2>Dispositions applicables aux particuliers (proposition à valider)</h2>
  <p>Lorsqu’une personne physique s’inscrit à titre individuel et à ses frais, un contrat de formation professionnelle est conclu avec elle, conformément aux articles L6353-3 et suivants du Code du travail. Elle dispose d’un délai de rétractation de dix jours à compter de la signature du contrat. Aucune somme ne peut être exigée avant l’expiration de ce délai ; le paiement est ensuite échelonné selon les modalités prévues au contrat, dans les limites fixées par la loi. ${tbc('validation juridique des dispositions particuliers')}</p>
  <h2>Médiation</h2><p>${tbc('médiateur de la consommation désigné (nom, site)')}</p>`);

  leg('reglement-interieur/', 'Règlement intérieur', 'Règlement intérieur applicable aux participants des formations d’ESME Executive Education.', `
  <h2>Article 1 – Objet et champ d’application</h2><p>Le présent règlement s’applique à toute personne participant à une formation organisée par ${O.nom}, pendant toute la durée de la formation. Il précise les règles d’hygiène et de sécurité, les règles de discipline et les sanctions applicables. Lorsque la formation se déroule dans une entreprise ou un établissement déjà doté d’un règlement intérieur, les mesures d’hygiène et de sécurité applicables sont celles de ce règlement.</p>
  <h2>Article 2 – Hygiène et sécurité</h2><p>Chaque participant respecte les consignes d’hygiène et de sécurité affichées dans les locaux et celles données par le formateur, notamment pour l’utilisation du matériel et lors des travaux pratiques. Les consignes d’évacuation en cas d’incendie sont affichées. Il est interdit de fumer et de vapoter dans les locaux, et d’y introduire des boissons alcoolisées ou d’y pénétrer en état d’ébriété. Tout accident survenu pendant la formation ou le trajet est signalé sans délai.</p>
  <h2>Article 3 – Discipline</h2><ul><li>Respect des horaires communiqués dans la convocation ; toute absence ou retard est signalé au plus tôt.</li><li>Signature des feuilles d’émargement par demi-journée.</li><li>Comportement respectueux envers les autres participants, les formateurs et le personnel.</li><li>Utilisation du matériel conformément à son objet ; restitution en fin de formation.</li><li>Les supports remis sont réservés à un usage personnel ; ils ne peuvent être reproduits ni diffusés.</li><li>Les enregistrements audio ou vidéo sont interdits sans accord.</li></ul>
  <h2>Article 4 – Sanctions</h2><p>Tout manquement au présent règlement peut faire l’objet d’une sanction, selon sa gravité : avertissement écrit ou exclusion temporaire ou définitive de la formation. L’employeur et, le cas échéant, le financeur de la formation sont informés de la sanction prise.</p>
  <h2>Article 5 – Garanties procédurales</h2><p>Aucune sanction ne peut être prise sans que le participant ait été informé au préalable des griefs retenus contre lui. Lorsqu’une sanction autre qu’un avertissement est envisagée, il est convoqué à un entretien, peut se faire assister et est entendu sur les faits. La sanction est motivée et notifiée par écrit.</p>
  <h2>Article 6 – Publicité</h2><p>Le présent règlement est remis à chaque participant avant son entrée en formation et consultable sur ce site.</p>
  <p><em>Version : ${tbc('date d’entrée en vigueur du règlement intérieur')}</em></p>`);

  leg('reclamations/', 'Réclamations', 'Procédure de réclamation d’ESME Executive Education : comment déposer une réclamation et comment elle est traitée.', `
  <h2>Qui peut faire une réclamation ?</h2><p>Toute personne concernée par nos formations : participant, entreprise, financeur, formateur ou candidat.</p>
  <h2>Comment ?</h2><ul><li>Par e-mail : <a href="mailto:${O.email}?subject=R%C3%A9clamation">${O.email}</a>, objet « Réclamation ».</li><li>Par courrier : ${O.nom}, ${O.bureaux}.</li><li>Par le ${lien('contact/', 'formulaire de contact')}.</li></ul>
  <p>Précisez vos coordonnées, la formation concernée, la date et l’objet de votre réclamation.</p>
  <h2>Traitement</h2><ol><li>Accusé de réception sous ${tbc('délai d’accusé de réception')}.</li><li>Analyse par le responsable concerné et, si besoin, échange avec vous.</li><li>Réponse écrite précisant les suites données sous ${tbc('délai de réponse')}.</li><li>Enregistrement de la réclamation et des actions menées, analysées dans le cadre de notre démarche d’amélioration continue.</li></ol>`);

  leg('accessibilite/', 'Déclaration d’accessibilité', 'Déclaration d’accessibilité numérique du site d’ESME Executive Education (RGAA).', `
  <p>${O.nom} s’engage à rendre son site accessible, conformément au référentiel général d’amélioration de l’accessibilité (RGAA).</p>
  <h2>État de conformité</h2><p>Le site n’a pas encore fait l’objet d’un audit de conformité : il est donc déclaré <strong>non conforme</strong> au RGAA. Il a été conçu pour respecter les critères du niveau AA des WCAG : navigation au clavier, lien d’évitement, contrastes vérifiés, textes alternatifs, formulaires étiquetés, messages d’erreur associés aux champs, structure de titres. ${tbc('audit RGAA (date, auditeur, taux de conformité)')}</p>
  <h2>Contenus non accessibles connus</h2><ul><li>Le catalogue PDF Formations 2027 n’a pas été vérifié pour l’accessibilité.</li><li>L’agenda de prise de rendez-vous est un service externe.</li></ul>
  <h2>Retour d’information et contact</h2><p>Si vous ne pouvez pas accéder à un contenu, écrivez à <a href="mailto:${O.email}">${O.email}</a> : nous vous transmettrons l’information sous une forme accessible.</p>
  <h2>Voies de recours</h2><p>Si vous n’obtenez pas de réponse satisfaisante, vous pouvez saisir le Défenseur des droits (formulaire en ligne, délégué de votre région ou courrier gratuit : Défenseur des droits, Libre réponse 71120, 75342 Paris CEDEX 07).</p>
  <p><em>Déclaration établie le ${dLong(C.dateGeneration)}.</em></p>`);

  /* ===================== PLAN DU SITE ===================== */
  setPage('/plan-du-site/');
  const liensNav = NAV.map(n => `<li>${n.items ? `<strong>${n.libelle}</strong><ul>${n.items.filter(i => !i.url.includes('#')).map(i => `<li>${lien(i.url, i.libelle)}</li>`).join('')}</ul>` : lien(n.url, n.libelle)}</li>`).join('');
  simple({ chemin: 'plan-du-site/', h1: 'Plan du site', description: 'Plan du site d’ESME Executive Education : formations, dispositifs, financement, ressources, à propos, pages légales.',
    ar: [['Accueil', ''], ['Plan du site', 'plan-du-site/']],
    corps: () => `<ul class="plan-site"><li>${lien('', 'Accueil')}</li>${liensNav}
    <li><strong>Formations par domaine</strong><ul>${DF.domaines.map(d => `<li>${lien(urlDomaine(d.id), esc(d.nom))}<ul>${DF.formations.filter(f => f.domaine === d.id).map(f => `<li>${lien(urlFiche(f), esc(f.ref + ' – ' + f.titre))}</li>`).join('')}</ul></li>`).join('')}</ul></li>
    <li><strong>Articles</strong><ul>${DA.articles.filter(X.articleVisible).map(a => `<li>${lien(urlArticle(a), esc(a.titre))}</li>`).join('')}</ul></li>
    <li><strong>Informations légales</strong><ul>${LEGAL.map(([t, p]) => `<li>${lien(p, t)}</li>`).join('')}</ul></li></ul>` });

  /* ===================== 404 ===================== */
  setPage('/404');
  simple({ chemin: '404/', h1: 'Page introuvable', noindex: true, description: 'La page demandée n’existe pas ou a été déplacée. Retrouvez nos formations, le plan du site ou l’accueil.',
    chapo: 'La page demandée n’existe pas ou a été déplacée. Si vous venez de l’ancienne section Executive Education d’esme.fr, retrouvez nos formations ci-dessous.',
    corps: () => `<div class="groupe-btn">${btn('formations/', 'Toutes les formations')}${btn('', 'Accueil', 'btn btn--contour')}${btn('plan-du-site/', 'Plan du site', 'btn btn--contour')}</div>` });
  const p404 = path.join(RACINE, '404', 'index.html');
  fs.copyFileSync(p404, path.join(RACINE, '404.html'));

  /* ===================== REDIRECTIONS ===================== */
  const fRed = path.join(RACINE, 'docs/redirections-esme-fr.json');
  if (fs.existsSync(fRed)) {
    const reds = JSON.parse(fs.readFileSync(fRed, 'utf8')).map(r => {
      let cible = r.nouvelle;
      if (r.ref) { const f = DF.formations.find(x => x.ref === r.ref); if (f) cible = '/' + urlFiche(f); }
      return { ancienne: r.ancienne, nouvelle: C.siteUrl.replace(/\/$/, '') + u(cible.replace(/^\//, '')) };
    });
    fs.writeFileSync(path.join(RACINE, 'docs/redirections.csv'), 'ancienne_url;nouvelle_url;code\n' + reds.map(r => `${r.ancienne};${r.nouvelle};301`).join('\n') + '\n');
    // Format Apache, à installer sur www.esme.fr
    fs.writeFileSync(path.join(RACINE, 'docs/redirections-esme-fr.htaccess'), '# Redirections 301 de l’ancienne section vers le nouveau site (à installer sur www.esme.fr)\n' +
      reds.map(r => `Redirect 301 ${new URL(r.ancienne).pathname} ${r.nouvelle}`).join('\n') + '\nRedirectMatch 301 ^/executive-education/(.*)$ ' + C.siteUrl.replace(/\/$/, '') + '/\n');
  }
};
