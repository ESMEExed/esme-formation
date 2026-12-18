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
10. Vérifier les licences des photos fournies le 18/12/2026 (visuels de banque d’images : éoliennes, ingénieur et drone, main sur ordinateur, engrenages, main robotique, robot en laboratoire, centrale, réseau, atome, vagues) : droit d’usage sur un site web, mention de l’auteur si la licence l’exige. [À COMPLÉTER]. Les originaux restent dans `sources/photos/`, exclu du dépôt public ; les versions web sont dans `assets/img/photos/`.
11. Relancer la génération et les contrôles.

## 5. Ce que les contrôles ne remplacent pas

- Les montants de prise en charge : aucun barème OPCO 2027 n’était publié au 17/12/2026. Le simulateur affiche « Montant à confirmer avec votre OPCO » ; dès qu’un OPCO publie ses règles 2027, les saisir dans `data/baremes.json` avec `verifie: true`, la source, la date et `anneeValidite: 2027`.
- Les références juridiques des articles (Code du travail, AI Act, NIS 2) : Legifrance et EUR-Lex n’étaient pas accessibles pendant la rédaction.
