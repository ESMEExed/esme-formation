# ESME Executive Education : livraison du site

Version du 17/12/2026. Site statique (HTML, CSS, JavaScript sans dépendance), généré depuis 3 fichiers de données.

## 1. Les livrables

| Livrable | Fichier |
|---|---|
| Site complet (108 pages, 48 fiches, 48 PDF, simulateur, blog) | racine du dépôt |
| Tableau de contrôle Qualiopi par formation | `docs/controle-qualiopi.md` et `.csv` |
| Sources des barèmes de financement | `docs/baremes-sources.md` (données : `data/baremes.json`) |
| Liste finale des [À COMPLÉTER] | `docs/a-completer-synthese.md` (détail page par page : `docs/a-completer-pages.md`) |
| Recette de l’étape 4 | `docs/etape-4-recette.md` |
| Simulateur : 14 cas testés par l’interface, avec les résultats affichés | `docs/etape-4-simulateur.md` |
| Plan de redirection depuis esme.fr | `docs/redirections.csv`, `docs/redirections-esme-fr.htaccess` |
| Inventaire de la section actuelle d’esme.fr et incohérences relevées | `docs/inventaire-esme-fr.md` |
| Captures | `docs/captures/` |

## 2. Les données

| Fichier | Contenu |
|---|---|
| `data/formations.json` | 48 formations du catalogue 2027 (seule source) : domaines, sous-domaines, programmes, tarifs, sessions |
| `data/baremes.json` | Barèmes de financement relevés sur les seuls sites officiels, avec source, date et citation |
| `data/articles.json` + `data/articles-brouillons/` | 10 articles, tous en brouillon |

Modifier une donnée puis relancer la génération met à jour toutes les pages concernées.

## 3. Commandes

```bash
node build/build.js
```

```bash
node build/pdf.js
```

```bash
node build/verifier.js && node build/controle-qualiopi.js && node build/test-simulateur.js
```

```bash
node build/serve.js 8080
```

La recette complète (`node build/recette.js`) demande le serveur ci-dessus et Playwright ; l’audit d’accessibilité automatique s’active avec la variable `AXE` (chemin vers `axe.min.js` du paquet axe-core).

## 4. Avant la mise en ligne

1. Compléter les données de `docs/a-completer-synthese.md`, en priorité : certificat Qualiopi, responsable de traitement et durée de conservation, formateurs, délai d’accès, effectifs, durées des séquences, adresses des salles.
2. Valider les 10 articles, puis passer leur `statut` à `publie`.
3. Valider les pages légales, toutes marquées « Modèle à valider » (mentions légales, confidentialité, cookies, CGV, règlement intérieur, réclamations, accessibilité).
4. Confirmer le domaine (`siteUrl` dans `build/config.js`, aujourd’hui `https://executive-education.esme.fr`).
5. Relier les formulaires au CRM : renseigner `window.ESME_CRM_ENDPOINT` dans `assets/js/config.js`. Tant qu’il est vide, les formulaires affichent qu’ils ne sont pas reliés.
6. Passer `preview: false` dans `build/config.js` : le bandeau « Version de travail », les surlignages et le blocage des robots disparaissent, le `robots.txt` publie le sitemap, et seuls les articles au statut `publie` sont générés (les pages des brouillons sont supprimées et aucun lien n’y mène). Testé le 18/12/2026 après la refonte graphique : 98 pages, 0 problème au vérificateur.
7. Remplacer les fiches PDF provisoires par le modèle de fiche ESME (non reçu) et le catalogue PDF par sa version corrigée.
8. Mettre en place les redirections depuis esme.fr.
9. Faire réaliser un audit RGAA manuel : la déclaration d’accessibilité indique « non conforme » tant qu’aucun audit n’a eu lieu.
10. Relancer la génération et les contrôles.

## 5. Photos

Les photos du site (éoliennes, ingénieur et drone, main sur ordinateur, engrenages, main robotique, robot en laboratoire, centrale, réseau, atome, vagues) appartiennent à ESME Executive Education, qui en détient les droits d’usage (confirmé le 18/12/2026). Les originaux restent dans `sources/photos/`, hors du dépôt public ; les versions web sont dans `assets/img/photos/`.

## 6. Ce que les contrôles ne remplacent pas

- Les montants de prise en charge : aucun barème OPCO 2027 n’était publié au 17/12/2026. Le simulateur affiche « Montant à confirmer avec votre OPCO » ; dès qu’un OPCO publie ses règles 2027, les saisir dans `data/baremes.json` avec `verifie: true`, la source, la date et `anneeValidite: 2027`.
- Les références juridiques des articles (Code du travail, AI Act, NIS 2) : Legifrance et EUR-Lex n’étaient pas accessibles pendant la rédaction.

## 7. Données manquantes : formulations neutres (18/12/2026)

À la demande de la cliente, chaque [À COMPLÉTER] est remplacé soit par une donnée trouvée sur esme.fr, dans le catalogue ou dans les CGV, soit par une formulation neutre. Aucun chiffre, nom, date ou engagement n'a été inventé. La liste complète, avec la source de chaque texte, est dans `docs/formulations-neutres.md`. Pour remplacer une formulation par la donnée réelle, modifier `build/neutre.js`. Données sourcées : certificateur Qualiopi PRONÉO, certificat délivré le 20/08/2026 ; Aude Bosvieux, responsable pédagogique & opérations ; responsable du traitement ESME (SIREN 852 107 648) ; coordonnées du DPO ; directeur de la publication.

Photos validées le 18/12/2026 pour les 4 domaines et les fiches. Ailleurs, fonds aux couleurs de la charte.

Cartes Formation, Recrutement et Dispositifs de l’accueil : sans image, à la demande de la cliente (18/12/2026). Photos esme.fr ajoutées par une autre session retirées à sa demande.

## 8. Refonte du 18/12/2026 : style du catalogue 2027, POEI et financements

- Graphisme repris du catalogue Formations 2027 : bandeaux bleu et nuit à trame de points, formes de la charte (cercle framboise, triangle rose), sections crème, cartes arrondies, sur-titres à pastille. Composants dans `build/composants.js`.
- Page Recrutement (POEI) : schéma en 5 étapes Vous / Nous, avantages et conditions repris du catalogue. « Le coût de la formation pris en charge » est devenu « Un financement possible » (aucun financement garanti).
- Page Financement : aiguillage par situation, puis une fiche par financement (plan de développement des compétences, OPCO, POEI, AIF, fonds des indépendants, financement personnel, CPF). Chaque fiche dit ce que c'est, pour qui, qui paie, combien et les étapes.
- Nouvelle page `financement/independants-et-particuliers/`. La page OPCO cite les extraits relevés sur le site de chaque OPCO, avec leur date.
- Sources ajoutées : Code du travail, articles L6353-5 et L6353-6 (rétractation de 10 jours, 30 % au plus), vérifiés sur Légifrance le 18/12/2026.

## 9. Outil « Construire votre plan de développement des compétences » (18/12/2026)

- Page `plan-de-developpement-des-competences/`, dans le menu « Vous êtes » et liée depuis les pages Entreprise et Plan de développement des compétences.
- Modèle téléchargeable (`assets/modeles/`, Excel et CSV, généré par `build/modele-plan.py`) : intitulé du poste, service, nombre de salariés, ancienneté, diplôme (liste), besoins. Pas de nom de salarié.
- Le fichier est lu dans le navigateur (bibliothèque SheetJS 0.18.5, licence Apache 2.0, dans `assets/js/vendor/`) : rien n'est envoyé sans action de l'utilisateur.
- Pour chaque poste : jusqu'à 3 formations du catalogue (rapprochement des mots du poste, du service et des besoins avec les fiches, pondéré par le secteur), sinon « Hors catalogue : ESME peut le faire » (sur-mesure). Rappels légaux selon l'ancienneté et la taille.
- Rappels légaux vérifiés le 18/12/2026 : entretien de parcours professionnel (première année, puis tous les 4 ans, état des lieux à 8 ans, art. L6315-1 modifié par la loi du 24 octobre 2025), abondement correctif de 3 000 € à partir de 50 salariés (L6323-13, R6323-3), contribution formation 0,55 % / 1 % (L6331-1, L6331-3), CSE.
- Export Excel du plan avec les propositions, et envoi à ESME par le formulaire de devis pré-rempli.
- Le rapprochement est indicatif : les propositions sont à valider avec le client (public, prérequis).

## 10. Plan de compétences : assistant, formulaire, format inter / intra (21/12/2026)

- Trois façons d'indiquer les postes : discuter avec l'assistant, remplir un formulaire (poste, nombre, ancienneté, diplôme, compétences facultatives), ou déposer le modèle Excel.
- Compétences facultatives : si le champ reste vide, les propositions sont déterminées à partir de l'intitulé du poste.
- Format souhaité : inter (affiche les prochaines sessions du catalogue et le prix), intra (devis pour le groupe), ou « pas de préférence » (intra conseillé à partir de 4 salariés sur un poste, sinon inter).
- L'assistant est un assistant guidé, qui suit des règles et s'appuie uniquement sur le catalogue. Ce n'est pas une IA générative. Le chatbot IA arrivera avec la base de connaissances.
- Recette : 110 pages, 0 problème ; axe 0 règle en échec (y compris le parcours de l'assistant, à 375 px et à 1366 px) ; 0 erreur JavaScript.

## 11. Plan pour toute l'entreprise et formations obligatoires (21/12/2026)

- Plusieurs postes en une fois : l'assistant accepte une liste (« 3 chefs de projet, 2 électriciens, 4 caristes »), propose de préciser poste par poste ou de proposer tout de suite, et affiche un récapitulatif des postes du plan (avec retrait possible). Le formulaire démarre avec 3 lignes compactes, avec « + Ajouter un poste » sans limite.
- Formations obligatoires selon la loi, repérées à partir de l'intitulé du poste : habilitation électrique (R4544-9, R4544-10), conduite d'engins et levage (R4323-55, R4323-56), manutention manuelle (R4541-8), échafaudages (R4323-69), EPI (R4323-106), agents CMR et amiante (R4412-87, R4412-117), élus du CSE (L2315-18, L2315-63), conducteurs routiers FIMO/FCO (Code des transports, R3314-1 et suivants), hygiène alimentaire en restauration commerciale (Code rural, L233-4), travaux à proximité des réseaux (Code de l'environnement, R554-31).
- Obligations pour toute l'entreprise : formation à la sécurité (L4141-2), secourisme selon les travaux dangereux (R4224-15, secteurs énergie, BTP, industrie), formation des élus du CSE à partir de 11 salariés.
- Textes vérifiés le 21/12/2026 sur code.travail.gouv.fr et Légifrance. Le repérage est indicatif et à confirmer selon les tâches réelles. Ces formations ne sont pas dans le catalogue ESME ; certaines doivent être dispensées par un organisme agréé ou autorisé.
- Recette : 110 pages, 0 problème ; 0 lien cassé ; axe 0 règle en échec ; 0 erreur JavaScript ; simulateur 16/16 ; 48 PDF.

## 12. Progression de l'assistant, menus, mise en avant du plan (21/12/2026)

- Assistant : barre de progression sous la conversation (« Étape 3 sur 3 : poste 1 sur 2, question 1 sur 3 · encore 6 questions environ ») et courte barre de chargement pendant la recherche des formations et des obligations.
- Barre du haut : la liste « Vous êtes : » a été retirée (les profils restent dans le menu « Vous êtes »).
- Menus déroulants redessinés : panneau arrondi, groupe titré (ex. « Domaines », avec le nombre de formations de chaque domaine) et, à part, une colonne d'accès rapides en gras sur fond crème.
- « Construire mon plan de compétences » ne figure plus dans « Vous êtes » (ce n'est pas un profil) : il est dans Formations > Accès rapide, en encart en haut de la page Entreprise ou RH, et en encart sur l'accueil, juste après les domaines.

## 13. Photos et pictos sur tout le site (21/12/2026)

À la demande de la cliente (« mets les images sur le site »), les photos de la médiathèque esme.fr sont remises, sur la version actuelle du site (style catalogue 2027, plan de compétences, assistant IA conservés) :
- en-têtes photo des pages de contenu, des fiches (photo du sous-domaine), des articles ; bandeau photo par sous-domaine sur les pages domaine ; photo sur les cartes d'articles (accueil et blog). Correspondances dans `build/build.js` : `PHOTO_SOUS`, `PHOTO_PAGE` (cadrage facultatif « nom|position »), `PHOTO_ARTICLE`. Pages ajoutées : indépendants et particuliers, questions fréquentes du financement, plan de développement des compétences, handicap, blog, FAQ, calendrier ;
- accueil : photo de fond discrète sous « Pourquoi ESME Executive Education » et « Parlons de votre projet », photos sur les cartes Qualiopi et Handicap, pictos de la charte (ampoule, échange, atome, cerveau) sur les cartes Formation / Recrutement / Dispositifs et sur les chiffres clés ; l'atome flotte au-dessus de la paume de la main robotique ;
- effets : fondu puis zoom lent des en-têtes, zoom au survol des cartes, coupés si l'utilisateur demande moins d'animations ;
- les pages légales et les outils (simulateur, catalogue PDF) gardent un fond de couleur.

## 14. Haut de l'accueil épuré (21/12/2026)

À la demande de la cliente : la main robotique, l'atome et la vignette sont retirés. Le haut de l'accueil devient une photo (ingénieurs et robot collaboratif, médiathèque esme.fr) en fondu à droite sur le fond nuit, avec le texte, la recherche et les boutons à gauche, et une ligne de repères en bas (formations, domaines, villes, 1905). Fondu à l'apparition puis zoom lent, coupés si l'utilisateur demande moins d'animations. Sur téléphone, la photo passe en fond discret au-dessus du texte. Classe `hero--v3` dans `assets/css/site.css`.

## 15. Haut de l'accueil en arche (21/12/2026)

Remplace la version précédente (section 14), sur maquette validée par la cliente (option B). Le haut de l'accueil est réduit à l'essentiel :
- à gauche, le surtitre « ESME Executive Education », le titre, une phrase et deux boutons (« Voir les formations », « Former mes équipes ») ;
- la barre de recherche et les mots-clés sont retirés de ce bloc (la recherche reste dans l'en-tête) ;
- à droite, la photo ingénieurs et robot collaboratif dans une arche, en duotone bleu, violet et framboise, avec un rond framboise, un anneau rose et une carte « 48 formations · Paris, Lyon, Lille » ;
- « les transformations techniques » a la brillance animée d'origine, en rose (#F4ABBF), blanc et framboise. Elle est coupée si l'utilisateur demande moins d'animations.

Sur téléphone, l'arche passe sous le texte. Classe `hero--arche` dans `assets/css/site.css`.

Mise à jour (21/12/2026) : la photo de l'arche devient deux techniciens sur un banc d'essai (`pratique-atelier`, choisie par la cliente parmi six propositions), toujours avec le filtre bleu, violet et framboise. Le fond bleu nuit reçoit une grille de petits points discrets autour de l'arche et quelques points roses et framboise. Sur téléphone, la grille reste autour de l'arche et les points isolés sont retirés pour ne pas gêner la lecture.

## 16. Haut de l'accueil en pleine largeur (21/12/2026)

Remplace l'arche (section 15), à la demande de la cliente, sur le modèle de la maquette C. Les éléments déjà validés sont conservés : surtitre, titre avec la brillance rose animée, phrase, deux boutons, photo des deux techniciens sur banc d'essai (`pratique-atelier`), points sur le fond. La photo occupe maintenant toute la largeur, en duotone nuit, violet et prune, plus sombre à gauche pour la lecture. À droite, des rayures roses fines, un grand cercle rose et un point framboise. Les boutons de ce bloc sont arrondis, sans flèche. Sur téléphone, le cercle passe en bas à droite. Classe `hero--plein` dans `assets/css/site.css`.

Mise à jour (21/12/2026) : la photo du haut de l'accueil devient une formatrice qui anime devant un groupe (`leadership-groupe`, choisie par la cliente parmi six propositions plus « formation »), même mise en forme.

Mise à jour (21/12/2026) : le haut de l'accueil occupe toute la hauteur de l'écran sous l'en-tête, pour qu'aucune bande blanche n'apparaisse en arrivant sur le site. La hauteur de l'en-tête (et du bandeau de version de travail) est mesurée par `assets/js/site.js` ; sans JavaScript, une valeur par défaut est utilisée. Sur les écrans d'ordinateur peu hauts, le titre est un peu plus petit pour que les boutons restent visibles.

## 17. En-tête retravaillé (21/12/2026)

À la demande de la cliente (trop épais, couleur à revoir). L'en-tête passe d'environ 175 px à 98 px sur ordinateur :
- une ligne fine d'outils (téléphone, simulateur, prise de rendez-vous en rose), sur un nuit plus sombre ;
- une seule ligne avec le logo en version claire (`assets/img/logo-nuit.svg` : lettres blanches, mentions roses), la navigation, une loupe et le bouton « Nous contacter » en framboise ;
- fond nuit profond (celui du haut de l'accueil) au lieu du bleu nuit, avec un fin liseré dégradé bleu vers framboise en bas ;
- la barre de recherche s'ouvre sous l'en-tête en cliquant sur la loupe (Échap ou clic à côté pour la fermer), avec les mêmes suggestions qu'avant.

Entre 1121 et 1320 px de large, le bouton « Nous contacter » est masqué (« Contact » reste dans le menu). Sur téléphone et tablette : logo, loupe et bouton Menu, sur 60 px de haut. La recette navigateur (`build/recette.js`) passe : aucun débordement, aucune erreur JavaScript, menu mobile au clavier conforme.

Mise à jour (21/12/2026) : à la demande de la cliente, l'en-tête passe en clair. Fond blanc, ligne d'outils rose très pâle, logo officiel (`assets/img/logo-blanc.svg` : lettres bleues, mentions roses), menu en nuit, bouton « Nous contacter » bleu (framboise au survol), liseré bleu vers framboise conservé sous l'en-tête. Même structure et même hauteur qu'à la section 17.

Mise à jour (21/12/2026) : à la demande de la cliente, la ligne d'outils rose au-dessus de l'en-tête est supprimée sur tout le site. « Simuler un financement » et « Réserver un temps d'échange » deviennent deux boutons du haut de l'accueil, à côté de « Voir les formations » et « Former mes équipes » (grille de 2 × 2 sur ordinateur, une colonne sur téléphone). Le simulateur reste dans le menu Financement, le rendez-vous et le téléphone restent dans le pied de page, la page Contact et la barre d'actions mobile.

Mise à jour (21/12/2026) : section « Qualité et accessibilité » de l'accueil, nouvelles photos choisies par la cliente : ordinateur et documents validés pour la carte Qualiopi (`financement-dossier`, intitulée « certification-qualiopi » dans la médiathèque esme.fr), entretien individuel pour la carte handicap (`poei-tutorat`).
