# Barèmes de prise en charge : sources officielles

Vérification du 2026-12-17, faite uniquement sur les sites officiels des OPCO, de France Travail et des fonds d'assurance formation (aucun blog, comparateur ni organisme de formation tiers). Les données structurées sont dans `data/baremes.json`.

Règle appliquée : un montant n'est retenu (`verifie: true`) que s'il est écrit sur la page officielle, pour 2026 ou 2027, s'applique à une formation non certifiante d'un salarié au titre du plan de développement des compétences (PDC) d'une entreprise de moins de 50 salariés, et ne dépend pas de la branche. Quand le barème dépend de la branche, du secteur ou de la catégorie de formation, il est consigné dans `baremesParBranche` et `verifie` reste à `false`. `cumulAutorise` reste vide partout : aucun texte officiel ne fixe de règle de cumul chiffrée.

## Synthèse

| Financeur | Statut | Plafond retenu par le simulateur |
|---|---|---|
| Afdas | Vérifié (barème unique) | Aucun : `verifie: false` tant que le simulateur ne gère pas un budget annuel par taille |
| AKTO | Partiellement vérifié (barème par branche, PDC suspendu dans 11 branches, 2027 non publié) | Aucun |
| OPCO Atlas | Non accessible | Aucun |
| OCAPIAT | Partiellement vérifié (année non précisée, taux de 50 %) | Aucun |
| OPCO 2i | Vérifié, mais le plafond horaire dépend de la catégorie de formation | Aucun (4 800 €/an noté) |
| Constructys | Vérifié pour 2027, par branche | Aucun |
| OPCO EP | Partiellement vérifié (par branche, 2 branches relevées) | Aucun |
| OPCO Mobilités | Non accessible | Aucun |
| OPCO Santé | Vérifié (règle unique 2026) | `verifie: true`, budget 2 500 €/an, mais aucun plafond horaire : le simulateur n'affiche pas de montant |
| Uniformation | Partiellement vérifié (règle générale et exceptions de branche) | Aucun |
| L'Opcommerce | Vérifié pour 2026, par branche | Aucun |
| FAFCEA | Vérifié pour 2027, par secteur et par niveau de contribution | Aucun |
| FIF PL | Non accessible | Aucun |
| AGEFICE | Non accessible | Aucun |
| FAF PM | Non accessible | Aucun |
| VIVEA | Non accessible | Aucun |
| POEI (France Travail) | Conditions vérifiées | Pas de montant pour un organisme externe (« sur dossier ») |
| AIF (France Travail) | Conditions vérifiées | Aucun montant publié |

## Sites non accessibles depuis l'environnement

- **www.opco-atlas.fr** et **www.opcomobilites.fr** : la connexion est coupée par le réseau (curl : `Connection reset by peer`). L'outil de récupération web n'atteint pas non plus www.opco-atlas.fr (hôte non résolu).
- **www.fifpl.fr** redirige (301) vers **fifpl.fr**, que le proxy refuse (403, hôte non autorisé).
- **www.agefice.fr** : le certificat TLS ne correspond pas au nom d'hôte. Aucune donnée n'a été lue.
- **www.fafpm.org**, **www.vivea.fr** : refusés par le proxy (403, hôte non autorisé).
- **www.service-public.fr** redirige vers **www.service-public.gouv.fr**, refusé par le proxy (403).

Aucune de ces restrictions n'a été contournée. Il faut autoriser ces hôtes dans le réseau de l'environnement, ou les vérifier depuis un autre poste.

---

## OPCO

### Afdas : vérifié (barème unique), non activé

- Champ : « L'Afdas est l'Opérateur de compétences (OPCO) des secteurs de la culture, des industries créatives, des médias, de la communication, des télécommunications, du sport, du tourisme, des loisirs et du divertissement. » (https://www.afdas.com/lafdas/nos-branches-professionnelles.html)
- Page : https://www.afdas.com/entreprise/financer-vos-actions-de-formation/choisir-le-bon-financement/financement-de-la-formation-pour-les-structures-de-moins-de-50-salaries.html
- Données (critères 2026, toutes branches Afdas) : « Au titre du plan de développement des compétences des structures de moins de 50 salariés, la prise en charge des coûts pédagogiques s'effectue dans la limite d'un plafond annuel de : 1 100€ HT pour les entreprises de moins de 11 salariés, 1 800€ HT pour les entreprises de 11 à 49 salariés ET dans la limite d'un barème horaire maximum de : 40€ par heure de formation et par stagiaire. » La prise en charge se fait « dans la limite des fonds disponibles ».
- Pourquoi `verifie: false` : le simulateur ne gère qu'un seul `budgetAnnuelHT`. Sans budget, il afficherait par exemple 40 € × 28 h × 3 = 3 360 € pour une entreprise plafonnée à 1 800 €. Les valeurs sont saisies (`plafondHoraireHT: 40`, `budgetAnnuelParTailleHT`) et prêtes à être activées.
- À confirmer : les critères 2027 ne sont pas publiés au 17/12/2026.

### AKTO : partiellement vérifié, barème par branche

- Champ : « AKTO accompagne les entreprises des services à haute intensité de main d'oeuvre » (meta de https://www.akto.fr/). 21 secteurs sont listés.
- Pages : https://www.akto.fr/financer-une-formation/regles-de-prise-en-charge/ (« AKTO peut financer ces actions d'après les critères définis par votre branche professionnelle ») et une page par branche, `https://www.akto.fr/regles-de-prise-en-charge-<branche>/` (dispositions en vigueur depuis le 02/01/2026).
- Brève du 10/12/2026, mise à jour le 16/12/2026 : https://www.akto.fr/breve/entreprises-moins-50-salaries-suspension-financement-formations-pdc/
  - « L'arrêt du financement concerne les entreprises de moins de 50 salariés des branches professionnelles suivantes : Activités du déchet, Autoroutes, Commerces de gros, Commerces de quincaillerie, Enseignement Privé non lucratif, Entretien et location textile, Exploitations forestières et scieries agricoles, Organismes de formation, Propreté et services associés, Services d'eau et d'assainissement, Travail mécanique du bois. »
  - « Aucune demande de prise en charge pour des actions de formation démarrant en 2027 ne peut être accordée ou mise en attente. […] Les nouveaux budgets 2027 vous seront communiqués en début d'année prochaine. »
- Barèmes 2026 relevés pour les formations inter-entreprises hors Espace Formation (détail et citations dans `baremesParBranche`) :
  - Interprofession : 30 €/h/stagiaire, budget 2 500 € (< 11) / 4 000 € (11-49).
  - Hôtels, cafés, restaurants : 25 €/h en présentiel, budget 2 000 € (< 11), 3 000 € (11-25), 6 000 € (26-49).
  - Cafétérias : 20 €/h, 21 h maximum.
  - Restauration collective : 22 €/h, 35 h maximum.
  - Prévention-sécurité : 21 €/h, budget 7 000 €.
  - Transport et travail aérien : 20 €/h (formations transverses), 40 €/h (formations techniques).
  - Portage salarial : 40 €/h (60 €/h pour le cœur de métier).
  - Travail temporaire : 15 €/h, 70 h maximum.
  - Organismes de formation : 60 €/h (PDC suspendu).
  - Autres branches : suspendues, ou financement par fonds conventionnels.
- À confirmer : les règles 2027 de chaque branche (publication annoncée début 2027).

### OPCO Atlas : non accessible

- Site inaccessible (voir plus haut). AKTO renvoie vers https://www.opco-atlas.fr/criteres-financement.html, à consulter.
- Le libellé de branche reste « (à vérifier) ».

### OCAPIAT : partiellement vérifié

- Champ : « Opérateur de Compétences pour la Coopération agricole, l'Agriculture, la Pêche, l'Industrie Agroalimentaire et les Territoires » (titre de https://www.ocapiat.fr/).
- Page : https://www.ocapiat.fr/financement-sur-mesure-par-lopco-simulateur-boost-competences/ (modifiée le 26/06/2026).
- Données (offre BOOST Compétences, entreprises de moins de 50 salariés, hors filière Pêche et Chambres d'agriculture) :
  - « 50 % des coûts pédagogiques demandés plafonnés à 750 € par stagiaire / Coût pédagogique horaire plafonné à 40 € /h ».
  - Formation externe « d'une durée minimale de 3h30 en continu ».
  - Organisme certifié Qualiopi.
  - Demande « au plus tôt dans les 2 mois précédant l'action et au plus tard le 1er jour de la formation ».
- Pourquoi les montants ne sont pas retenus :
  - L'année d'application n'est pas écrite.
  - La FAQ de la même page cite un autre plafond : « plafonnement s'effectue à hauteur de 1500€ par salarié par dossier » (« en 2024 »).
  - Le taux de 50 % n'est pas modélisable dans le simulateur.
- À confirmer : barème 2026/2027 daté, plafond par stagiaire en vigueur.

### OPCO 2i : vérifié, plafond horaire selon la catégorie de formation

- Champ : 30 branches de l'industrie (liste issue du sélecteur officiel : métallurgie, chimie, plasturgie et composites, pétrole, industries électriques et gazières, industrie pharmaceutique, textile, habillement, papier-carton, ciments, céramiques…).
- Page (fenêtre « Plan de développement des compétences des entreprises (PDC) » du sélecteur de https://www.opco2i.fr/formation-et-financement/les-regles-de-prise-en-charge/) : https://www.opco2i.fr/dispositif/plan-de-developpement-des-competences-des-entreprises/?iframe=1&brancheVal=160&paramVal=289&index=5 (profil « Une très petite entreprise (TPE) », que la page https://www.opco2i.fr/taille/une-tres-petite-entreprise-tpe/ définit comme « entreprises de moins de 50 salariés »).
- Texte identique pour les 30 branches (vérifié branche par branche) :
  - « Le Conseil d'administration a décidé en date du 18 décembre 2025, des conditions de financement des projets d'entreprise éligibles au plan de développement des compétences (entreprise de moins de 50 salariés). Ces conditions sont applicables à compter du 1er janvier 2026. »
  - « Coûts pédagogiques plafonnés à 4 800 € par an et par entreprise (dans la limite des fonds disponibles) avec des plafonds horaires : 15 €/h maximum pour les langues, 20 €/h maximum pour la formation réglementaire (dont formations des membres du CSE), 30 €/h maximum pour les formations métiers. »
- Pourquoi `verifie: false` : le plafond horaire dépend de la catégorie, et OPCO 2i ne dit pas si une formation en management, numérique ou IA relève des « formations métiers ». `budgetAnnuelHT` vaut 4 800, `plafondHoraireHT` reste à null.
- À confirmer auprès d'OPCO 2i : la catégorie des formations ESME. Si ce sont des « formations métiers », on peut passer à `plafondHoraireHT: 30` et `verifie: true`. Les critères 2027 restent aussi à confirmer.

### Constructys : vérifié pour 2027, par branche

- Champ : Bâtiment, Négoce des matériaux, Travaux publics.
- Page : https://www.constructys.fr/conditions-de-prise-en-charge-2/ (« Modalités de participation financière applicables à partir du 1er janvier 2027 »). PDF dans les archives :
  - https://www.constructys.fr/wp-content/uploads/BATIMENT-Modalites-2027.zip
  - https://www.constructys.fr/wp-content/uploads/NEGOCE-Modalites-2027.zip
  - https://www.constructys.fr/wp-content/uploads/TP-Modalites-2027.zip

  (fichiers `Modalites_*_PDC_2027.pdf`, « Constructys - Décembre 2026 »)
- Données 2027 :
  - Bâtiment : « Entreprises de moins de 11 salariés ▪ Plafond de 24 € HT / heure / stagiaire », « Entreprises de 11 à moins de 50 salariés ▪ Plafond de 19 € HT / heure / stagiaire », 300 h maximum par action non qualifiante.
  - Négoce des matériaux : « Plafond de 30 € HT / heure / stagiaire », budget annuel « 1 300 € HT » (< 11) et « 4 000 € HT » (11 à moins de 50).
  - Travaux publics : « Plafond de 32 € HT / heure / stagiaire », budget « Entreprises de moins de 50 salariés 3 500€ HT ».
  - Pour toutes les branches : « La formation doit démarrer en 2027 et les demandes de financement doivent parvenir à Constructys au moins 15 jours avant le début de la formation. »
- À confirmer : rien sur les montants. Il reste seulement à connaître la branche de l'entreprise.

### OPCO EP : partiellement vérifié, par branche

- Champ : « opérateur de compétences des entreprises de proximité (artisanat, services de proximité, du cadre de vie et des professions libérales) » (meta de https://www.opcoep.fr/).
- Page : https://www.opcoep.fr/criteres-de-financement (« Vos projets formation et alternance sont financés selon les critères définis par votre branche professionnelle »). Une cinquantaine de branches, sélection par `?branche=<id>`. Critères 2026, mis à jour le 19/11/2026.
- Branches relevées :
  - Interprofession (https://www.opcoep.fr/criteres-de-financement?branche=214) :
    - Plafond « Moins de 50 salariés : 10 000 € HT ».
    - Formations transverses socle (bureautique, langues, comptabilité, management, RH) : 25 € HT/h.
    - Développement personnel, gestion d'entreprise, qualité : 30 € HT/h.
    - « Informatique : Intelligence artificielle, Cybersécurité […] Coût pédagogique : 30 € HT/h ».
    - « Pas de durée minimale des actions de formation ».
  - Prestataires de services du secteur tertiaire (…?branche=173) :
    - « 5 000 € HT pour les entreprises de moins de 11 salariés / 8 000 € HT pour les entreprises de 11 à 49 salariés ».
    - Formations transverses (dont management, communication, gestion d'entreprise, logiciel-internet) : 25 € HT/h.
    - Formations métier : 40 € HT/h.
    - « Durée minimale des actions de formation : 3h30 ».
- À confirmer : les autres branches (à relever une par une) et les critères 2027.

### OPCO Mobilités : non accessible

- Site inaccessible (voir plus haut). Le libellé de branche reste « (à vérifier) ».

### OPCO Santé : vérifié (règle unique 2026)

- Champ : 4 fiches de synthèse, une par secteur (sanitaire, social et médico-social privé non lucratif ; hospitalisation privée et thermalisme ; services de prévention et santé au travail interentreprises ; structures hors convention collective), publiées depuis https://www.opco-sante.fr/employeur/financer-vos-formations/les-regles-de-prise-en-charge/ :
  - https://www.opco-sante.fr/app/uploads/2025/07/opco0289_synthese-des-prise-en-charge-sssms_pdf_site.pdf (mise à jour mai 2026)
  - https://www.opco-sante.fr/app/uploads/2025/08/opco0343_synthese-des-prise-en-charge-hp_pdf_site.pdf (juin 2026)
  - https://www.opco-sante.fr/app/uploads/2025/08/opco0344_synthese-des-prise-en-charge-spsti_pdf_site.pdf (juin 2026)
  - https://www.opco-sante.fr/app/uploads/2025/08/opco0292_synthese-des-prise-en-charge-hors-branche_pdf_site.pdf (avril 2026)
- Données (même texte dans les 4 fiches) : « Sur les fonds légaux […], seules les entreprises de moins de 50 salariés bénéficient d'un financement pour leur plan de développement des compétences. […] Pour 2026, prise en charge de 100 % des coûts pédagogiques, des rémunérations à hauteur d'un SMIC et des frais annexes dans la limite de 2 500 € par an. » (la fiche SSSMS dit « Depuis 2026 »).
- Valeurs saisies : `verifie: true`, `budgetAnnuelHT: 2500`, plafonds horaire et par action à null, car aucun n'est publié. Le simulateur exige un plafond horaire ou par action : il affiche donc « à confirmer ». C'est voulu, et cela évite d'afficher le coût total jusqu'à 2 500 € sans tenir compte de ce que l'entreprise a déjà consommé.
- À confirmer : les critères 2027.

### Uniformation : partiellement vérifié

- Champ : branches de la cohésion sociale (acteurs du lien social et familial, aide à domicile, ateliers et chantiers d'insertion, habitat social, missions locales, mutualité, régime général de la sécurité sociale, tourisme social…).
- Pages :
  - https://www.uniformation.fr/entreprise/formation/dispositifs-de-formation/plan-de-developpement-des-competences/financement (mise à jour le 04/12/2026) : « Pour l'année 2026, si vous êtes une entreprise de moins de 50 salariés (1 entreprise = 1 numéro de siren) vous avez accès à 1 demande d'aide financière par an, dans la limite d'un plafond de 5 000€ et dans la limite des fonds disponibles. » ; « Pour l'année 2027, les critères de prise en charge pour une entreprise de moins de 50 salariés […] restent identiques à ceux de 2026 ».
  - https://www.uniformation.fr/entreprise/financements/frais-annexes-et-couts-pedagogiques (« Critères 2026 », mise à jour le 16/11/2026) : « formations d'une durée de 105 heures ou moins > prise en charge dans la limite de 65€ TTC/heure par stagiaire (y compris TVA) ».
- Pourquoi les montants ne sont pas retenus : certaines branches ont leurs propres règles. Par exemple, l'aide à domicile prévoit « 2 500€ maxi TTC (ou HT), pour les entreprises de moins de 50 salariés ». La page renvoie aussi aux spécificités de chaque branche, et le plafond horaire est exprimé en TTC.
- À confirmer : la liste des branches où la règle générale (5 000 €, 65 € TTC/h) s'applique sans exception.

### L'Opcommerce : vérifié pour 2026, par branche

- Page : https://www.lopcommerce.com/entreprise/criteres-de-prise-en-charge-par-branche-professionnelle/ (« Les critères de prise en charge […] sont définis par chacune des branches professionnelles adhérentes à l'Opcommerce »). Un PDF par branche, `https://www.lopcommerce.com/media/…/cpc_*.pdf`, intitulé « Critères de prise en charge 2026 ».
- Dispositif « Compétences + » (moins de 50 salariés), budget annuel par entreprise, généralement salaires compris :
  - Bureau et numérique : 3 000 €.
  - Commerce à distance et e-commerce : 1 500 € / 2 500 €, avec « coût pédagogique plafonné à 100€/h ».
  - Optique-lunetterie : 2 000 € / 5 400 €, avec un plafond de 40 €/h/stagiaire.
  - Coopératives de consommateurs : 3 000 € / 6 000 €, avec 40 €/h.
  - Habillement : 1 000 € / 2 200 €.
  - Les 19 branches relevées figurent dans `baremesParBranche`.
- L'horlogerie-bijouterie publie encore des critères 2025 : non retenus.
- À confirmer : les critères 2027.

---

## Fonds d'assurance formation des indépendants

### FAFCEA : vérifié pour 2027, par secteur et par niveau de contribution

- Pages :
  - https://www.fafcea.com/consulter-les-criteres-de-prise-en-charge/ (« Taux à compter du 1er Janvier 2027 »)
  - https://www.fafcea.com/actualites/criteres-de-prise-en-charge-2027/ (« Le Conseil d'administration du 2 décembre 2026 a validé les critères de prise en charge pour l'année 2027 »)
  - PDF :
    - https://www.fafcea.com/wp-content/uploads/2026/12/Criteres-BAT-janv-2027.pdf
    - https://www.fafcea.com/wp-content/uploads/2026/12/Criteres-SF-Janv-2027.pdf
    - https://www.fafcea.com/wp-content/uploads/2026/12/Criteres-ALIM-2027.pdf
- Données 2027 pour une contribution formation professionnelle (CFP) supérieure à 85 € :
  - Formation « Transverse* et gestion spécifique métiers » en présentiel et distanciel avec formateur : 25 €/h ; autres modalités : 15 €/h.
  - Durée maximale par stagiaire et par an : 100 h (Bâtiment, Services et fabrication) ou 54 h (Alimentation).
  - Formation technique : 35 €/h (60 €/h en Alimentation).
  - Définition : « *tout stage auquel des artisans de différentes professions peuvent assister et/ou toute action de formation dont le programme présente un contenu tous publics ».
- Pour une CFP inférieure ou égale à 85 € : « 600€ maximum par an et par entreprise selon les critères actuels ».
- Exclusion : « Action inférieure à 4 heures ». Une formation ESME de 3 h 30 n'est donc pas finançable.
- Pourquoi `verifie: false` : le simulateur ne connaît ni le secteur ni le niveau de CFP de l'artisan.

### FIF PL, AGEFICE, FAF PM, VIVEA : non accessibles

Voir « Sites non accessibles ». Aucune donnée n'a été relevée et les libellés gardent « (à vérifier) ».

---

## France Travail

### POEI : conditions vérifiées

- Pages :
  - https://www.francetravail.fr/employeur/aides-aux-recrutements/les-aides-a-la-formation/la-preparation-operationnelle-a.html (employeur)
  - https://www.francetravail.fr/candidat/en-formation/mes-aides-financieres/la-preparation-operationnelle-a.html (candidat)
- Employeur : « Tous les employeurs du secteur privé ou du secteur public peuvent bénéficier de la POEI, à condition d'avoir déposé une offre d'emploi auprès de France Travail. » Il doit être « à jour de ses contributions d'assurance chômage et de ses cotisations sociales » et sans « licenciement pour motif économique dans les 12 mois précédant la demande d'aide, sauf dérogation ».
- Public : « en priorité aux demandeurs d'emploi, indemnisés ou non, présélectionnés sur l'emploi à pourvoir ». La POEI concerne aussi les salariés en contrat d'insertion et les travailleurs handicapés employés en entreprise adaptée.
- Contrats : « un CDI, un CDD d'au moins 6 mois, un contrat saisonnier d'au moins 4 mois, un contrat à durée indéterminée intérimaire (CDII), un contrat de professionnalisation ou d'apprentissage de plus de 6 mois, ou encore un ou plusieurs contrats de mission en intérim totalisant au moins 6 mois sur une période de 9 mois suivant la fin de la formation ». La page candidat écrit « d'une durée minimale de 6 mois » pour les contrats de professionnalisation et d'apprentissage.
- Durée minimale : « Il n'existe pas de durée minimale imposée ».
- Durée maximale :
  - « Lorsque la formation est dispensée par un organisme de formation externe certifié Qualiopi, sa durée maximale est de 450 heures. Pour les publics prioritaires relevant du Plan d'investissement dans les compétences, cette durée peut être portée jusqu'à 600 heures. »
  - Tutorat en entreprise : 300 heures.
- Montant de l'aide :
  - « Tutorat en entreprise : Jusqu'à 5 €/heure net, 300 heures ».
  - « Organisme de formation externe : Prise en charge sur dossier (plan individuel de formation et montant du devis) ».
  - « France Travail vous verse une aide au financement une fois la formation réalisée. »
- Cofinancement : « L'aide peut être cofinancée par votre opérateur de compétences (OPCO), selon la branche professionnelle concernée. » Ce cofinancement dépend de la branche, donc `cumulAutorise` reste vide.
- Dans `baremes.json` : `dureeMaxHeures: 450`, `dureeMaxHeuresPublicsPrioritaires: 600`, `contratsVises`, `conditionsVerifiees: true`. `verifie` reste à false, car aucun montant horaire n'est publié pour un organisme de formation (les 5 €/h net ne concernent que le tutorat interne).

### AIF : conditions vérifiées

- Page : https://www.francetravail.fr/candidat/en-formation/mes-aides-financieres/laide-individuelle-a-la-formatio.html
- Public : « au demandeur d'emploi inscrit(e) à France Travail, indemnisé(e) ou non » et aux personnes en CRP, CTP ou CSP.
- Formations concernées : « Toutes les formations validées dans le cadre de votre Projet Personnalisé d'Accès à l'Emploi (PPAE) qui ne peuvent être financées entièrement ou que partiellement par d'autres financements. » La page précise : « Si la formation que vous souhaitez réaliser ne fait pas non plus partie du catalogue des formations gratuites, achetées par France Travail ou votre Conseil Régional, vous pouvez alors faire une demande d'aide individuelle à la formation (AIF) ».
- Procédure : « Demandez un devis à l'organisme de formation […] France Travail accepte ou refuse votre devis. »
- Aucun montant ni plafond n'est publié : AIF à étudier au cas par cas.

---

## Points à confirmer (récapitulatif)

1. Accès réseau à opco-atlas.fr, opcomobilites.fr, fifpl.fr, fafpm.org, vivea.fr et service-public.gouv.fr, et certificat TLS d'agefice.fr. Ensuite, relever leurs barèmes.
2. Simulateur : prendre en compte un budget annuel par taille d'entreprise (`budgetAnnuelParTailleHT`) pour activer Afdas, et un financement exprimé uniquement en budget annuel (OPCO Santé).
3. OPCO 2i : savoir si les formations ESME relèvent des « formations métiers » (30 €/h).
4. Publications 2027 attendues début 2027 : AKTO, Afdas, OPCO EP, OPCO Santé, L'Opcommerce.
5. OCAPIAT : barème BOOST daté (750 € ou 1 500 € par stagiaire).
6. FAFCEA : les actions de moins de 4 heures sont exclues, ce qui concerne les formations ESME de 3 h 30.
