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

Photos validées le 18/12/2026 pour les 4 domaines et les fiches. Les 3 cartes de l’accueil (Formation, Recrutement, Dispositifs) utilisent des schémas dessinés aux couleurs de la charte (build/illustrations.js) à la place de photos, à la demande de la cliente. Ailleurs, fonds aux couleurs de la charte.

Schémas des 3 cartes de l'accueil validés par la cliente le 18/12/2026.

Photos de la médiathèque esme.fr (18/12/2026) : 37 images choisies dans la médiathèque WordPress d’esme.fr (en priorité celles déposées pour les pages Executive Education), accordées au sujet et aux bleus et violets de la charte. Elles illustrent : chaque sous-domaine (en-tête des fiches et bandeau sur les pages domaine), chaque article de blog (en-tête et carte), et les pages de contenu (Formations, Recrutement, Dispositifs, Financement, À propos, Contact, Ressources, Vous êtes). Les pages légales, le plan du site, la FAQ et les outils (simulateur, calendrier, catalogue) gardent un fond de couleur ; les cartes de l’accueil gardent leurs schémas. Effets : en-tête avec voile bleu dense côté texte qui s’éclaircit vers la droite et léger zoom lent ; zoom discret au survol des cartes et bandeaux ; effets désactivés si l’utilisateur a demandé moins d’animations. Correspondances dans `build/build.js` (`PHOTO_SOUS`, `PHOTO_ARTICLE`, `PHOTO_PAGE`) ; originaux, nommés avec leur identifiant WordPress, dans `sources/photos/esme-fr/` (hors dépôt). Plusieurs sont des photos de banque d’images (Shutterstock) achetées par l’ESME ; ESME Executive Education étant un département de l’ESME, sans distinction juridique, ces licences couvrent aussi ce site (confirmé par la cliente le 18/12/2026). Une image de la médiathèque portant le filigrane « Unsplash+ » (aperçu non licencié) a été écartée.

Le retrait de ces photos et des schémas de l’accueil fait par une autre session (commit 98ae879) a été annulé à la demande de la cliente (« remets tout », 18/12/2026).

La cliente a ensuite confirmé que seule la session qui a ajouté ces photos continue sur le site ; le second retrait (commit e1f82b1) est annulé lui aussi. Sur l’accueil, l’atome flotte au-dessus de la paume de la main robotique, avec une lueur dans la paume.

Second passage (18/12/2026) : les visuels créés pour les pages Executive Education d’esme.fr remplacent les photos génériques sur Inter-entreprises, Intra-entreprise, Sur-mesure, Qui sommes-nous, Nos formateurs, Entreprise ou RH et Manager ; la signature du partenariat Fayat à l’ESME remplace la poignée de main sur Partenaires ; deux photos datées sont retirées (Salarié prend deux ingénieurs au travail sur un drone, Demandeur d’emploi la photo de tutorat de la POEI). Une valeur de `PHOTO_PAGE` peut préciser le cadrage (« nom|center 12% ») quand les visages sont en haut de l’image. Effets ajoutés : apparition en fondu de la photo d’en-tête au chargement, couleurs légèrement adoucies sur les cartes et bandeaux qui reprennent tout leur éclat au survol.
