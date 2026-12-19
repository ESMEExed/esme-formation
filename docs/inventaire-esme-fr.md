# Inventaire de la section Executive Education de www.esme.fr

Relevé effectué le 17/12/2026 (pages récupérées par curl, HTML brut, sans exécution du JavaScript).

Sources de découverte des URL :
- liens internes de toutes les pages de la section (menu « Executive Education », corps de page, pied de page) ;
- sitemap `https://www.esme.fr/sitemap_index.xml` → `page-sitemap.xml` : 12 URL commencent par `/executive-education/` (aucune dans `post-sitemap.xml`, `partenaire-sitemap.xml`, `local-sitemap.xml`) ;
- API WordPress publique (`/wp-json/wp/v2/pages?parent=28143`) : 11 pages enfants publiées de la page « Executive Education » (id 28143), toutes déjà présentes dans le sitemap.

Résultat : 12 pages en ligne (HTTP 200) + 1 URL liée mais inexistante (HTTP 404). Aucune autre page de la section n’a été trouvée. Les pages étudiantes de l’école (hors `/executive-education/`) n’ont pas été lues ; seuls leurs liens apparaissant dans l’en-tête et le pied de page communs sont signalés quand c’est utile.

Remarque : aucune page de la section ne contient de lien vers un document PDF. Le catalogue et l’Observatoire ne sont accessibles qu’après remplissage d’un formulaire Wufoo (le contenu derrière ces formulaires n’a pas été consulté).

---

## 1. Liste exhaustive des URL de la section

| # | URL | Statut | Titre (H1) / balise `<title>` | Résumé |
|---|-----|--------|-------------------------------|--------|
| 1 | https://www.esme.fr/executive-education/ | 200 | « Executive Education » / « ESME Executive Education - Formation des cadres et dirigeants » | Page d’accueil de l’offre : présentation du département de formation continue, chiffres de l’Observatoire, 4 domaines, 3 formats (sur-mesure, intra, inter), chiffres clés de l’école, CTA catalogue / RDV / devis. |
| 2 | https://www.esme.fr/executive-education/programmes-executive-education/ | 200 | « Nos programmes » / « Nos programmes - ESME » | Page quasi vide : 3 paragraphes d’introduction et une image ; aucune liste de programmes ni lien vers les domaines dans le corps. |
| 3 | https://www.esme.fr/executive-education/formation-transition-energetique/ | 200 | « Énergies & Services » / « Formation professionnelle en transition énergétique - ESME » | Domaine Énergies & Services : 4 thématiques (Smart grids/ENR, Réseaux et infrastructures, Efficacité énergétique, Data center), 12 programmes avec référence et lien « En savoir + » vers une fiche externe, publics, FAQ (7 questions). |
| 4 | https://www.esme.fr/executive-education/formation-industrie-du-futur-4-0/ | 200 | « Industrie » / « Formation professionnelle en industrie 4.0 - ESME Executive Education » | Domaine Industrie : 1 seule thématique (Fabrication additive), 4 programmes (FA 400, FA 410, FA 420, DL 100), publics, FAQ (5 questions). |
| 5 | https://www.esme.fr/executive-education/formation-numerique-ia-cybersecurite/ | 200 | « Numérique » / « Formation professionnelle en Numérique - ESME Executive Education » | Domaine Numérique : thématiques Intelligence artificielle (7 programmes) et Cybersécurité (3 programmes), publics, engagement numérique responsable, FAQ (7 questions). |
| 6 | https://www.esme.fr/executive-education/formation-management-transformation-digitale/ | 200 | « Management de la transformation » / « Formation professionnelle en Management de la Transformation » | Domaine Management de la transformation : 5 thématiques (Leadership, Intrapreneuriat, Management de projets complexes, Stratégie, Soft skills), 22 programmes, publics, FAQ (7 questions). |
| 7 | https://www.esme.fr/executive-education/formation-intra-entreprise-sur-mesure/ | 200 | « Nos formats de formation : inter, intra et sur-mesure » / « ESME Executive Education - Formations Intra \| Inter \| Sur-mesure » | Présentation des 3 formats, aide au choix (3 questions), démarche de co-conception en 4 étapes, financement, FAQ (6 questions). |
| 8 | https://www.esme.fr/executive-education/organisme-formation-certifie-qualiopi/ | 200 | « Certification Qualiopi » / « ESME Executive Education - Organisme certifié Qualiopi » | Certification Qualiopi (certificateur PRONÉO, date), garanties, financement, attestation de fin de formation, encart référente handicap (Aude Bosvieux), accessibilité, FAQ (3 questions). |
| 9 | https://www.esme.fr/executive-education/observatoire-des-metiers/ | 200 | « 1re édition de l’Observatoire de l’Ingénieur et des Compétences Stratégiques » (même `<title>` + « - ESME ») | Présentation de l’Observatoire 2026/2027 réalisé avec l’institut COHDA (414 répondants, méthodologie, chiffres clés), formulaire Wufoo de téléchargement, FAQ (5 questions). |
| 10 | https://www.esme.fr/executive-education/demande-de-brochure/ | 200 | « Demande de Catalogue » / « Demande de Catalogue - ESME » | Formulaire Wufoo intégré (iframe `ionis.wufoo.com/embed/z1xuxi0b0zzunpi/`) pour recevoir le catalogue. Aucun texte. |
| 11 | https://www.esme.fr/executive-education/demande-de-devis/ | 200 | « Demande de devis » / « Demande de devis - ESME » | Formulaire Wufoo intégré (iframe `ionis.wufoo.com/embed/z5km1xy174dnrj/`). Aucun texte. |
| 12 | https://www.esme.fr/executive-education/contact/ | 200 | « Contact » / « Contact - ESME » | Formulaire Wufoo intégré (iframe `ionis.wufoo.com/embed/z1ceo0bg1n1e6eq/`). Aucune coordonnée (ni adresse, ni téléphone, ni e-mail). |
| 13 | https://www.esme.fr/executive-education/demande-devis/ | **404** | « Erreur 404 - Page introuvable » / « Page non trouvée - ESME » | URL **inexistante** mais utilisée par les boutons « Demande de devis » / « Demandez un devis » de 6 pages (voir § 3). Absente du sitemap. |

Pages sans balise meta description : programmes, contact, demande-de-brochure, demande-de-devis, observatoire-des-metiers.

### Liens sortants vers les fiches programme (hors esme.fr)

Les boutons « En savoir + » des 4 pages domaines pointent vers une plateforme externe : `https://inscriptionformation.com/OnlineMarket/?info=…&act=<n°>`. Les 48 références du catalogue sont toutes présentes sur le site (12 + 4 + 10 + 22). Correspondance relevée :

| Réf. | Intitulé affiché sur esme.fr | Paramètre `act` | « uniquement au format intra-entreprise » | Page |
|------|------------------------------|-----------------|------|------|
| ENR 100 | 360° sur les modèles de production d’énergies renouvelables | 83265 | | Énergies & Services |
| PV 100 | Étude, dimensionnement et conception des installations photovoltaïques | 83269 | | Énergies & Services |
| PV 110 | Photovoltaïque : performance, maintenance et maîtrise des risques | 83277 | | Énergies & Services |
| PV 250 | Maîtrisez les risques de financement et d’assurance des installations photovoltaïques | 83281 | oui | Énergies & Services |
| SGRID 100 | Smart Grids : construire les réseaux de demain | 83285 | | Énergies & Services |
| STK 100 | Le stockage d’énergie : un nouveau relais de croissance | 83289 | | Énergies & Services |
| HT 100 | Maîtrisez les ouvrages de distribution publique BT et HTA | 83293 | | Énergies & Services |
| HT 200 | Concevez des installations électriques HTA/BT | 83297 | | Énergies & Services |
| HT 300 | Maîtrisez l’environnement des postes HTB | 83301 | | Énergies & Services |
| ENRJ 200 | Maîtrisez l’optimisation énergétique des bâtiments | 83305 | | Énergies & Services |
| ENRJ 210 | Concevez un système énergétique performant pour le bâtiment | 83309 | | Énergies & Services |
| DATAC 200 | Concevez les installations énergétiques d’un DATACENTER | 83313 | | Énergies & Services |
| FA 400 | Design for additive manufacturing | 83317 | | Industrie |
| FA 410 | Intégrez la Fabrication additive dans vos processus de création produit | 83511 | | Industrie |
| FA 420 | Numérisation 3D & Fabrication additive | 83517 | | Industrie |
| DL 100 | Intégrez la découpe laser CO2 dans vos processus de création produit | 83321 | | Industrie |
| IA 100 | Executive Bootcamp : concevez votre stratégie IA | 82993 | | Numérique |
| IA 200 | Appels d’offres : analysez efficacement un DCE avec l’IA | 83529 | | Numérique |
| IA 300 | Exploitez pleinement l’IA générative grâce au prompt engineering | 83532 | | Numérique |
| IA 310 | Renforcez votre prospection commerciale avec l’IA | 83537 | | Numérique |
| IA 400 | IA dans le BTP : ce que l’IA change pour vous | 83542 | | Numérique |
| IA 410 | IA pour vos chantiers : augmentez votre productivité grâce à l’IA | 83547 | | Numérique |
| IA 420 | Créez une assistance IA adaptée à votre métier | 83552 | | Numérique |
| CYB 100 | Pilotez la cybersécurité au niveau stratégique | 83557 | | Numérique |
| CYB 110 | Agir en situation de cyber-crise | 83562 | | Numérique |
| CYB 300 | Sensibilisation à la cybersécurité en entreprise | 83567 | | Numérique |
| LEAD 100 | Performance collective : clés relationnelles et situationnelles | 83574 | oui | Management |
| LEAD 200 | Développer son leadership | 83579 | | Management |
| LEAD 300 | Prospective, vision stratégique & agilité décisionnelle | 83584 | | Management |
| INTR 100 | Parcours Ingénieur Intrapreneur | 83589 | | Management |
| INTR 110 | Construire une stratégie cohérente | 83594 | | Management |
| INTR 120 | Décider en toutes circonstances | 83599 | | Management |
| INTR 130 | Décrypter l’humain pour manager | 83604 | | Management |
| INTR 140 | Adopter une posture adaptée | 83609 | | Management |
| INTR 150 | Mener les changements avec succès | 83614 | | Management |
| PROJ 100 | Les fondamentaux du management de projets complexes | 83619 | | Management |
| PROJ 210 | Facilitez la prise de décision dans les projets complexes | 83624 | | Management |
| PROJ 220 | Executive Bootcamp : simulations de projets complexes | 83629 | | Management |
| PROJ 230 | Les fondamentaux du Contract Management | 83633 | | Management |
| PROJ 240 | Executive Bootcamp : savoir négocier un contrat sous pression | 83639 | | Management |
| PROJ 250 | Pilotez efficacement les acteurs d’un projet de construction | 83644 | | Management |
| STRA 100 | Créez votre vision business et votre plan d’action | 83650 | oui | Management |
| STRA 101 | Partagez votre vision avec votre CoDir pour co-construire un plan d’action opérationnel | 83655 | oui | Management |
| STRA 110 | Créez un plan d’action immédiat sur un sujet critique | 83660 | oui | Management |
| STRA 300 | Managez en transversal pour coordonner une équipe sans lien hiérarchique | 83670 | | Management |
| SOFT 100 | Cohésion Intergénérationnelle | 83666 | oui | Management |
| SOFT 110 | Prendre la parole en public : l’expérience théâtrale au service de l’impact professionnel | 83675 | | Management |
| SOFT 300 | La communication au service du changement | 83680 | oui | Management |

Les fiches externes n’ont pas été lues (domaine hors périmètre).

### Formulaires Wufoo (ionis.wufoo.com)

| Page | Formulaire |
|------|-----------|
| /executive-education/contact/ | `https://ionis.wufoo.com/forms/z1ceo0bg1n1e6eq/` |
| /executive-education/demande-de-devis/ | `https://ionis.wufoo.com/forms/z5km1xy174dnrj/` |
| /executive-education/demande-de-brochure/ | `https://ionis.wufoo.com/forms/z1xuxi0b0zzunpi/` |
| /executive-education/observatoire-des-metiers/ | `https://ionis.wufoo.com/forms/z1gs1ukb0bbslbu/` |

---

## 2. Informations factuelles utiles au nouveau site

Citations exactes, telles qu’affichées. Abréviations des URL : `EE/` = `https://www.esme.fr/executive-education/`.

### 2.1 Présentation, histoire, positionnement

| Information | Citation exacte | URL |
|---|---|---|
| Définition du département | « L’ESME Executive Education est le département de formation continue de l’ESME, école d’ingénieurs fondée en 1905. Certifié Qualiopi, il forme les ingénieurs, les managers et les dirigeants dans les domaines de l’énergies & services, de l’industrie, du numérique et du management de la transformation. » | EE/ |
| Accroche | « Conduire les transformations complexes : les compétences pour décider, piloter, transformer. » | EE/ |
| Appartenance au groupe, ancienneté | « Notre offre s’appuie sur l’expertise pédagogique et technologique de l’ESME, école d’ingénieurs fondée en 1905, membre de IONIS Education Group, qui forme depuis 121 ans les ingénieurs aux grandes évolutions technologiques. » | EE/ |
| Ancienneté (autre formulation) | « 120 ans D’expertise en ingénierie » (bloc « En chiffres ») | EE/ |
| Ancienneté (autre formulation) | « vous bénéficiez de 120 ans d’expérience, de l’expertise de formateurs expérimentés et de méthodes pédagogiques actives favorisants un impact post-formation optimal. » | EE/formation-intra-entreprise-sur-mesure/ |
| Programmes | « Nous proposons des formations en industrie, énergie, numérique et management, construites à partir de vos enjeux et pensées pour être appliquées sur le terrain. En inter, en intra ou en sur-mesure. Organisme certifié Qualiopi. » | EE/programmes-executive-education/ |
| Approche pédagogique | « notre approche repose sur l’expérience et la mise en pratique : des cas concrets issus de vos environnements, des mises en situation, des retours d’expérience. Les formations sont animées par des intervenants experts au contact des entreprises, dans des formats courts et opérationnels » | EE/ |
| Lancement | « Il s’inscrit également dans la démarche de lancement d’ESME Executive Education » | EE/observatoire-des-metiers/ |

### 2.2 Chiffres clés

| Chiffre | Citation exacte | URL |
|---|---|---|
| Alumni | « 18 000 Alumni » | EE/ |
| Alumni (pied de page commun) | « Forte d’un réseau de 18.000 diplômés » | toutes les pages (pied de page) |
| Entreprises partenaires | « 450 Entreprises partenaires » ; « L’ESME Executive Education s’appuie sur un réseau de 450 entreprises partenaires » | EE/ |
| Laboratoires | « 4 Laboratoires de recherche » | EE/ |
| Étudiants / campus (pied de page école) | « ses quatre campus (Paris, Bordeaux, Lille et Lyon) accueillent chaque année plus de 3 000 étudiants. » | toutes les pages (pied de page) |
| Société à mission | « Société à mission depuis 2021 » | toutes les pages (pied de page) |
| Accréditations école | « Labellisée par les accréditations de référence dans l’enseignement supérieur — CTI (diplôme d’ingénieur), CGE, UGEI, CDEFI » | toutes les pages (pied de page) |
| Statut | « Établissement d’enseignement supérieur privé – Inscription au Rectorat de Créteil – Cette école est membre de IONIS Education Group » | toutes les pages (pied de page) |

### 2.3 Observatoire de l’Ingénieur et des Compétences Stratégiques

| Information | Citation exacte | URL |
|---|---|---|
| Nom / édition | « 1re édition de l’Observatoire de l’Ingénieur et des Compétences Stratégiques » ; « L’Observatoire de l’Ingénieur et des Compétences Stratégiques 2026/2027 » | EE/observatoire-des-metiers/ |
| Partenaire et échantillon | « ESME Executive Education s’est associé à COHDA, institut d’études indépendant, qui a mené l’enquête auprès de 414 ingénieurs, dirigeants, managers, responsables RH et formation et représentants de branches professionnelles. » | EE/observatoire-des-metiers/ |
| Partenaire et échantillon (accueil) | « En 2026, l’ESME Executive Education a mené une enquête en partenariat avec l’institut COHDA auprès de 414 ingénieurs, dirigeants, managers et responsables RH » | EE/ |
| Méthodologie | « Administré en ligne du 22 juin au 10 juillet 2026, le questionnaire comprend 36 questions, dont deux ouvertes sur l’impact de l’IA sur les métiers et leur évolution à cinq ans. » | EE/observatoire-des-metiers/ |
| 84 % | « 84 % constatent que les compétences de l’ingénieur ont déjà évolué en trois ans » | EE/ |
| 84 % (autre formulation) | « 84 % des professionnels interrogés constatent une évolution des compétences nécessaires au métier d’ingénieur. » | EE/observatoire-des-metiers/ |
| 71 % | « 71 % anticipent de nouvelles transformations majeures des métiers d’ici trois ans » | EE/ |
| 71 % (autre formulation) | « 71 % anticipent des transformations majeures dans les trois prochaines années, mais leur niveau de préparation n’est évalué qu’à 6/10. » | EE/observatoire-des-metiers/ |
| 82 % | « 82 % identifient l’intelligence artificielle comme premier moteur de transformation » | EE/ |
| 6/10 | « 6/10 : niveau moyen de préparation des organisations face à ces transformations » | EE/ |
| 62 % | « le premier frein à la formation n’est ni l’envie ni le budget : c’est le temps, cité par 62 % des ingénieurs. » | EE/ |
| Enseignements | « L’étude met en évidence quatre évolutions majeures : l’émergence d’une expertise technique augmentée par l’IA, l’importance croissante de la vision système, la nécessité d’arbitrer entre de multiples contraintes (économiques, environnementales, énergétiques ou de cybersécurité) et la montée en puissance du discernement comme compétence clé. » | EE/observatoire-des-metiers/ |
| Accès au document | « Consulter l’enquête quantitative complète réalisée par COHDA » (formulaire Wufoo `z1gs1ukb0bbslbu`, pas de PDF en lien direct) | EE/observatoire-des-metiers/ |

### 2.4 Qualiopi, attestation, diplôme

| Information | Citation exacte | URL |
|---|---|---|
| Périmètre de certification | « ESME Executive Education est certifiée au référentiel Qualiopi au titre des actions de formation » | EE/organisme-formation-certifie-qualiopi/ |
| Certificateur et date | « La certification qualité a été délivrée par l’organisme certificateur indépendant PRONÉO le 20/08/2026 pour toutes nos formations professionnelles. » | EE/organisme-formation-certifie-qualiopi/ |
| Rappel réglementaire | « Cette marque Qualiopi est obligatoire depuis le 1er janvier 2022 pour accéder aux financements proposés par les fonds publics et mutualisés. » | EE/organisme-formation-certifie-qualiopi/ |
| Attestation | « À l’issue de chaque formation, les acquis des participants sont évalués et une attestation de fin de formation est délivrée. Elle précise les objectifs, la nature et la durée de l’action, ainsi que les résultats de l’évaluation. » | EE/organisme-formation-certifie-qualiopi/ |
| Pas de diplôme | « Vos formations délivrent-elles un diplôme ? Nos formations courtes ne délivrent pas de diplôme. Elles donnent lieu à une évaluation des acquis et à une attestation de fin de formation, qui rend lisibles les compétences développées. » | EE/organisme-formation-certifie-qualiopi/ |
| Attestation (accueil) | « une montée en expertise reconnue par une évaluation des acquis et une attestation de fin de formation » | EE/ |
| Numéro de certificat, PDF du certificat | Non présents sur le site. | — |

### 2.5 Contacts, handicap, coordonnées

| Information | Citation exacte | URL |
|---|---|---|
| Référente handicap | « Aude Bosvieux Responsable Pédagogique & Opérations et référente handicap » ; lien « Contact » vers une adresse e-mail masquée par Cloudflare qui se décode en `aude.bosvieux@esme.fr` | EE/organisme-formation-certifie-qualiopi/ |
| Accessibilité | « Un référent handicap étudie avec vous, en amont, les aménagements possibles pour permettre à chacun de suivre la formation dans de bonnes conditions. » | EE/organisme-formation-certifie-qualiopi/ |
| Adresse postale, téléphone, e-mail générique, SIRET, NDA | **Absents de toutes les pages de la section** (y compris la page Contact). `executive-education@esme.fr`, `01 56 20 62 04`, les adresses d’Ivry-sur-Seine, le SIRET et le NDA n’apparaissent nulle part. | — |
| Prise de contact | Uniquement par formulaires Wufoo (voir § 1). Menu : « Contact / Prendre RDV ». | EE/contact/ |

### 2.6 Formats, modalités, financement

| Information | Citation exacte | URL |
|---|---|---|
| Modalités | « Les formations se déroulent en présentiel, à distance ou en format hybride, selon la formation et vos contraintes. » | EE/ |
| Inter | « La formation inter-entreprises réunit des participants venus de plusieurs organisations autour d’un contenu commun, sur nos campus ou à distance. » | EE/formation-intra-entreprise-sur-mesure/ |
| Intra | « La formation intra-entreprise est conçue pour les seules équipes de votre organisation : un programme de notre offre est déployé pour vous et adapté à vos cas réels. » | EE/formation-intra-entreprise-sur-mesure/ |
| Sur-mesure | « La formation sur-mesure est conçue spécifiquement pour votre organisation : objectifs pédagogiques, contenus, formats et modalités d’évaluation sont définis avec vous. » | EE/formation-intra-entreprise-sur-mesure/ |
| Co-conception (4 étapes) | « Écoute et analyse de votre besoin » ; « Co-construction du dispositif » ; « Déploiement auprès de vos équipes » ; « Évaluation et amélioration continue » | EE/formation-intra-entreprise-sur-mesure/ |
| Formations intra uniquement | « Cette formation est proposée uniquement au format intra-entreprise. Contactez-nous pour définir ensemble le programme, le calendrier et les modalités adaptés à vos équipes. » (PV 250, LEAD 100, STRA 100, STRA 101, STRA 110, SOFT 100, SOFT 300) | EE/formation-transition-energetique/ ; EE/formation-management-transformation-digitale/ |
| Durées citées | IA 100 : « Une journée pour les dirigeants » ; IA 300 : « Une demi-journée » ; INTR 100 : « Un parcours de 10 jours » ; PROJ 220 : « Piloter un projet de 12 semaines sur simulateur professionnel » (durée du projet simulé, pas de la formation) | pages Numérique et Management |
| Financement | « Selon votre situation, la prise en charge peut passer par votre OPCO ou par votre plan de développement des compétences. » | 4 pages domaines |
| Tarif | « Notre équipe vous accompagne pour identifier le tarif et le montage le plus adapté lors de l’établissement du devis. » | EE/formation-intra-entreprise-sur-mesure/ |
| Outils / référentiels cités | PV 100 : « avec travaux pratiques sur ArcheliosPro (référentiel OPQIBI 2011) » ; HT 300 : « selon les règles d’accès RTE » ; INTR 130 : « (modèle HBDI) » | pages Énergies & Services, Management |

### 2.7 Partenaires, intervenants, références clients

| Information | Constat | URL |
|---|---|---|
| Partenaire d’étude | COHDA (logo `Cohda_logo.jpg`) | EE/observatoire-des-metiers/ |
| Partenaires entreprises | « 450 entreprises partenaires », sans aucun nom ni logo | EE/ |
| Intervenants / formateurs | Aucun nom d’intervenant. Mentions génériques : « intervenants experts au contact des entreprises », « formateurs-experts » | EE/ ; EE/formation-intra-entreprise-sur-mesure/ |
| Références clients, témoignages | Aucune | — |
| Plateforme d’inscription | Fiches programme hébergées sur `inscriptionformation.com/OnlineMarket` | 4 pages domaines |

---

## 3. Incohérences repérées

Données de référence : siège 38 rue Molière 94200 Ivry-sur-Seine ; bureaux 65 boulevard de Brandebourg 94200 Ivry-sur-Seine ; SIRET 852 107 648 00028 ; NDA 11941432494 ; contact executive-education@esme.fr, 01 56 20 62 04 ; référente handicap Aude Bosvieux ; formations non certifiantes.

### 3.1 Coordonnées et mentions obligatoires

1. **Aucune adresse, aucun téléphone, aucun e-mail générique, aucun SIRET, aucun NDA** sur les 12 pages de la section. La page « Contact » n’est qu’un formulaire Wufoo. Les données de référence ne sont donc ni confirmées ni contredites : elles sont absentes. (Toutes les pages.)
2. Les liens « Mentions légales » (`/mentions-legales/`) et « C.G.V » (`/cgv-conditions-generales-vente/`) du pied de page renvoient aux pages de l’école, pas à des mentions propres à l’activité de formation (non lues, hors périmètre).
3. La référente handicap est bien **Aude Bosvieux** (conforme), mais la photo placée à côté de son nom est le fichier `Augustine-Azan-852x1024.jpg` : nom de fichier différent, photo à vérifier (EE/organisme-formation-certifie-qualiopi/).
4. Bouton « Prenez RDV » de la page Qualiopi : il pointe vers `https://www.esme.fr/agenda/?type=jpo&ville=&startMonthYear=` (agenda des journées portes ouvertes étudiantes) au lieu de la page contact (EE/organisme-formation-certifie-qualiopi/).

### 3.2 Certifiant / CPF / RNCP / diplômant

5. Aucune occurrence de « CPF », « RNCP », « certifiant », « diplômant » ni « Répertoire spécifique » dans la section. La FAQ Qualiopi indique explicitement : « Nos formations courtes ne délivrent pas de diplôme. » Conforme.
6. Point de vigilance : « une montée en expertise reconnue par une évaluation des acquis et une attestation de fin de formation » (EE/) et le titre « La reconnaissance des acquis de vos collaborateurs » (page Qualiopi) peuvent être compris comme une reconnaissance officielle ; à formuler prudemment.

### 3.3 Confusion entre certification Qualiopi de l’organisme et formations

La certification Qualiopi porte sur l’organisme (processus, catégorie « actions de formation »), pas sur chaque formation. Plusieurs formulations l’attribuent aux formations ou en déduisent des effets automatiques :

7. « La certification qualité a été délivrée par l’organisme certificateur indépendant PRONÉO le 20/08/2026 **pour toutes nos formations professionnelles**. » (EE/organisme-formation-certifie-qualiopi/)
8. « L’ESME Executive Education est un organisme de formation certifié Qualiopi et **ce certificat concerne l’ensemble de la formation professionnelle** » (même page).
9. « **nos actions de formation certifiées Qualiopi** peuvent ainsi être financées » (même page).
10. Meta description : « L'ESME Executive Education est un organisme de formation certifié Qualiopi **pour l'ensemble de ses formations professionnelles**. » (même page).
11. « La certification Qualiopi **rend nos actions de formation éligibles** aux financements publics et mutualisés, selon les critères en vigueur. » (FAQ, même page).
12. « ESME Executive Education est un organisme de formation certifié Qualiopi : **ses formations sont éligibles** aux dispositifs de financement de la formation professionnelle. » (FAQ des 4 pages domaines et section financement de la page formats) ; « ESME Executive Education étant certifié Qualiopi, ses formations sont éligibles aux dispositifs de financement de la formation professionnelle, **quel que soit le format retenu**. » (FAQ, EE/formation-intra-entreprise-sur-mesure/). L’éligibilité dépend du dispositif et du financeur ; Qualiopi est une condition, pas une garantie.
13. Titre « **Un levier de financement obligatoire pour votre entreprise** » (page Qualiopi) : ambigu (c’est la certification qui est obligatoire pour l’organisme, pas le financement).
14. « L’ESME Executive Education est organisme de formation certifié Qualiopi, **nos formations sont donc accessibles** aux personnes en situation de handicap. » (page Qualiopi) : lien de cause à effet erroné.
15. « La marque Qualiopi est une marque de certification **délivrée par le Ministère du Travail** » puis « Qualiopi est délivrée par des organismes certificateurs accrédités ou autorisés par le COFRAC » : deux affirmations contradictoires dans le même paragraphe (page Qualiopi).
16. Titre de FAQ fautif : « qu’est-ce que la certification **reconnu** Qualiopi » (page Qualiopi).
17. Puce répétée deux fois : « Une démarche d’amélioration continue fondée sur les retours des participants, des entreprises et des financeurs. » (page Qualiopi).
18. Pas de numéro de certificat ni de certificat PDF téléchargeable.

### 3.4 Liens cassés et parcours

19. **Lien vers une page 404** : `https://www.esme.fr/executive-education/demande-devis/` est utilisé par les boutons « Demande de devis » / « Demandez un devis » de EE/, des 4 pages domaines et de EE/formation-intra-entreprise-sur-mesure/ (3 boutons sur cette page). La bonne page est `/executive-education/demande-de-devis/` (utilisée seulement dans le menu).
20. « Le catalogue complet est consultable en ligne » (accueil, 4 pages domaines) alors que le lien mène à un formulaire Wufoo (« Demande de Catalogue »), sans consultation en ligne ni PDF direct. La page porte le slug `demande-de-brochure` mais le titre « Demande de Catalogue » ; l’en-tête du site affiche aussi un bouton « BROCHURES » qui renvoie aux brochures étudiantes (`/documentation/`).
21. Page Observatoire : « Consultez notre catalogue de formations » pointe vers EE/ (accueil) et non vers le catalogue.
22. Page « Nos programmes » : quasi vide, sans liste des programmes ni lien vers les domaines, alors qu’elle figure dans le menu sous ce nom.
23. Les fiches programme (« En savoir + ») quittent esme.fr pour `inscriptionformation.com`. Le paramètre `info=` commun à ces 48 liens, décodé en base64, contient ce qui ressemble à un identifiant et un mot de passe en clair (valeur non reproduite ici) : à signaler à l’équipe technique.
24. En-tête commun : boutons « CANDIDATURE » et « Prochaines Journées Portes Ouvertes » destinés aux étudiants, affichés sur toutes les pages de la section.

### 3.5 Chiffres et dénominations

25. **Ancienneté** : « depuis 121 ans » et « 120 ans D’expertise » sur la même page (EE/) ; « 120 ans d’expérience » (page formats) ; « depuis 120 ans » (pied de page). Fondée en 1905, l’ESME a 121 ans en 2026.
26. **Échantillon de l’Observatoire** : « 414 ingénieurs, dirigeants, managers et responsables RH » (EE/) contre « 414 ingénieurs, dirigeants, managers, responsables RH et formation et représentants de branches professionnelles » (page Observatoire).
27. **Nom de l’Observatoire** : « premier Observatoire des métiers de l’ingénieur et des compétences stratégiques » (EE/), « Observatoire de l’Ingénieur et des Compétences Stratégiques 2026/2027 » (page Observatoire), « Observatoire de l’ingénieur » (menu), slug `observatoire-des-metiers`, image `Observatoire-des-metiers.png`.
28. **Alumni** : « 18 000 Alumni » (EE/) contre « 18.000 diplômés » (pied de page) : même chiffre, typographie différente.
29. **Domaines** : « Énergies & Services » (titres) contre « l’énergies & services » (faute, EE/) et « industrie, énergie, numérique et management » (page programmes). Slugs hérités sans rapport avec les titres : `formation-transition-energetique`, `formation-industrie-du-futur-4-0`, `formation-management-transformation-digitale`.
30. **Page Industrie** : titre « Maîtrisez les technologies de l’industrie 4.0 », introduction sur « Automatisation, robotisation, systèmes embarqués, exigences de sûreté » et FAQ sur IoT, big data, robotique collaborative, alors que l’offre se limite à 4 programmes de fabrication additive / découpe laser.
31. **Formats** : les pages domaines affirment « Ces formations se déploient en inter-entreprises, en intra-entreprise ou en dispositif sur-mesure » alors que 7 programmes sont « proposée[s] uniquement au format intra-entreprise » (PV 250, LEAD 100, STRA 100, STRA 101, STRA 110, SOFT 100, SOFT 300). Le lieu de l’inter est « sur nos campus ou à distance » (page formats) mais les FAQ disent « Sur votre site, sur nos campus ou à distance ». Orthographe variable : « Inter-entreprise » (EE/) et « inter-entreprises » (autres pages).

### 3.6 Intitulés de formations différents du catalogue de référence

| Réf. | Intitulé esme.fr | Intitulé catalogue |
|---|---|---|
| LEAD 100 | Performance collective : clés relationnelles et situationnelles | Clés relationnelles & situationnelles pour atteindre la performance collective |
| INTR 100 | Parcours Ingénieur Intrapreneur | Parcours Ingénieur Intrapreneur : de l’expertise technique à une maîtrise des enjeux business |
| INTR 110 | Construire une stratégie cohérente | Ingénieur Intrapreneur : construire une stratégie cohérente |
| INTR 120 | Décider en toutes circonstances | Ingénieur Intrapreneur : décider en toutes circonstances |
| INTR 130 | Décrypter l’humain pour manager | Ingénieur Intrapreneur : décrypter l’humain pour manager |
| INTR 140 | Adopter une posture adaptée | Ingénieur Intrapreneur : adopter une posture adaptée |
| INTR 150 | Mener les changements avec succès | Ingénieur Intrapreneur : conduire les changements au succès |
| PROJ 230 | Les fondamentaux du Contract Management | Fondamentaux du Contract Management |
| SOFT 100 | Cohésion Intergénérationnelle | Cohésion intergénérationnelle : faire des différences générationnelles une force collective |
| DATAC 200 | Concevez les installations énergétiques d’un DATACENTER | Concevez les installations énergétiques d’un datacenter |

Thématiques : « Smart Grids – Energies renouvelables » (sommaire) / « Smart Grids et énergies renouvelables » (titre) / « Smart grids - ENR » (catalogue) ; « Réseaux et infrastructures électriques » (titre) / « Réseaux et infrastructures » (sommaire, catalogue) ; « Data center » (site) / « Datacenter » (catalogue) ; « Softskills » (sélecteur) / « Soft skills » (titre).

### 3.7 Coquilles

- « Des formations **adaptés** à votre organisation » (4 pages domaines).
- « À qui **s’adresse** ces formations ? » (Industrie, Numérique, Management).
- « Les objectifs d’une formation numérique **vise** » (FAQ Numérique).
- « Dans **un le** cas contraire » ; « méthodes pédagogiques actives **favorisants** » ; phrase sans point final « sont arrêtés avec vous » (page formats).
- « complexes.Elles » (espace manquant, Management).
- `<title>` hétérogènes (« - ESME » ou « - ESME Executive Education ») ; 5 pages sans meta description.

---

## 4. Table de redirections proposée

Aucune ancienne page ne correspond à une formation unique : la colonne « Réf. » est vide partout. Les fiches formation ne sont pas hébergées sur esme.fr (voir § 1, liens `inscriptionformation.com` ; elles ne peuvent pas être redirigées depuis esme.fr, mais la table de correspondance `act` ↔ référence peut servir à remplacer ces liens).

| Ancienne URL | Nouvelle URL | Réf. | Commentaire |
|---|---|---|---|
| https://www.esme.fr/executive-education/ | / | — | Accueil de l’offre |
| https://www.esme.fr/executive-education/programmes-executive-education/ | /formations/ | — | |
| https://www.esme.fr/executive-education/formation-transition-energetique/ | /formations/energies-services/ | — | |
| https://www.esme.fr/executive-education/formation-industrie-du-futur-4-0/ | /formations/industrie/ | — | |
| https://www.esme.fr/executive-education/formation-numerique-ia-cybersecurite/ | /formations/numerique/ | — | |
| https://www.esme.fr/executive-education/formation-management-transformation-digitale/ | /formations/management-transformation/ | — | |
| https://www.esme.fr/executive-education/formation-intra-entreprise-sur-mesure/ | /dispositifs/comparateur/ | — | La page présente les 3 formats et l’aide au choix ; variante possible : /dispositifs/sur-mesure/ |
| https://www.esme.fr/executive-education/organisme-formation-certifie-qualiopi/ | /a-propos/qualite-qualiopi/ | — | L’encart référente handicap doit aussi exister sur /a-propos/handicap/ |
| https://www.esme.fr/executive-education/observatoire-des-metiers/ | /ressources/observatoire-ingenieur/ | — | |
| https://www.esme.fr/executive-education/demande-de-brochure/ | /formations/catalogue-pdf/ | — | |
| https://www.esme.fr/executive-education/demande-de-devis/ | /contact/ | — | Pas de page devis dédiée dans la nouvelle arborescence |
| https://www.esme.fr/executive-education/demande-devis/ | /contact/ | — | Actuellement en 404 mais liée depuis 6 pages : à rediriger aussi |
| https://www.esme.fr/executive-education/contact/ | /contact/ | — | |

Notes :
- Prévoir aussi les variantes sans barre oblique finale (`/executive-education`, etc.) si le serveur ne les normalise pas.
- Les ancres internes (`#h-smart-grids`, `#h-intelligence-artificielle`, `#h-leadership`, `#Telechargement-observatoire`…) ne sont pas transmises au serveur et ne peuvent pas être redirigées.
- Fichier machine : `docs/redirections-esme-fr.json`.
