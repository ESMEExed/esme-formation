# Étape 2 : livraison pour validation

Pages livrées (version de travail, `noindex`, bandeau « non publiée ») :

| Page | URL |
|---|---|
| Accueil (11 blocs dans l'ordre du cahier des charges) | `/` |
| Domaine Numérique (filtres, cartes par sous-domaine, modules en préparation) | `/formations/numerique/` |
| Fiche complète IA 200 (encart, 16 rubriques, inscription, devis, PDF) | `/formations/numerique/ia-200-appels-offres-analysez-efficacement-dce-ia/` |
| Simulateur de financement (4 étapes + résultat) | `/financement/simulateur/` |
| Article 1, brouillon | `/ressources/blog/comment-financer-une-formation-non-certifiante/` |

PDF : `assets/pdf/ESME-EE_Fiche-programme_IA-200.pdf` (4 pages). **Nommage provisoire** : le modèle de fiche ESME n'a pas été reçu.

## Lancer et vérifier

```
node build/build.js            # génère les pages (périmètre défini dans build/config.js)
node build/serve.js 8080       # prévisualisation sur http://localhost:8080
node build/pdf.js 8080         # PDF des fiches (serveur lancé)
node build/test-simulateur.js  # 12 cas du simulateur
node build/verifier.js         # contrôles : id, alt, labels, JSON-LD, title, description, mots interdits
```

## Résultats des contrôles

- Simulateur : 12/12 cas conformes (règles, mention légale, CPF/PTP/VAE expliqués et jamais proposés, aucun montant affiché sans barème vérifié, plafonnement au coût réel).
- Pages : 0 problème au vérificateur ; aucune erreur JavaScript ; pas de débordement horizontal sur mobile (390 px).
- Clavier : menu mobile (focus dans le panneau, Échap referme et rend le focus), sous-menus, suggestions de recherche, étapes du simulateur.

## Corrections faites pendant l'étape

- 22 titres de séquence portaient un « : » parasite dû aux retours à la ligne du PDF du catalogue. Chaque cas a été vérifié dans le texte source : seuls les deux-points présents dans le catalogue sont conservés.
- Simulateur : la POEI devient la piste principale quand l'entreprise recrute un demandeur d'emploi (l'OPCO passe en cofinancement possible). Le cas « demandeur d'emploi sans employeur » affiche « À étudier avec France Travail : aucun montant n'est garanti ».

## Points à valider

1. Objectifs IA 200 reformulés avec des verbes évaluables (les objectifs du catalogue restent affichés en note) :
   - Expliquer le fonctionnement d'une IA générative, ses limites (biais, hallucinations) et les six éléments d'un prompt efficace.
   - Produire, à l'aide d'une IA générative, la synthèse d'un DCE et une recommandation go/no-go argumentée.
   - Produire un chiffrage estimatif flash et un mémoire technique structuré assistés par l'IA.
2. Catalogue IA 200, séquence 3 : les puces « Synthèse DCE » et « Mémoire technique » répètent la même phrase (copier-coller probable). À corriger à la source.
3. Formations « à la une » (IA 200, CYB 300, PROJ 100, SGRID 100) : choix éditorial provisoire.
4. Tarifs et sessions repris du Catalogue Inter 2027 (dépôt GitHub d'exemple), marqués « à confirmer ».
5. Chiffre « 18 000 alumni » : présent dans l'éditorial du catalogue, à confirmer.
6. Article 1 : brouillon, liens officiels à vérifier (sites inaccessibles depuis l'environnement de travail).

Liste des [À COMPLÉTER] des pages : `docs/a-completer-pages.md` (25 éléments).
