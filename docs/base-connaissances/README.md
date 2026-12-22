# Base de connaissances du futur chatbot

Cette base sert de source unique au futur assistant conversationnel (IA) du site. L'assistant doit répondre **uniquement** à partir d'elle. Si la réponse n'y est pas, il propose un échange avec un conseiller.

## Contenu

| Fichier | Thème | Sources principales |
|---|---|---|
| `organisme-et-qualite.md` | Identité, déclaration d'activité, certification Qualiopi | Certificat Qualiopi, site |
| `presentation-de-l-offre.md` | Qui nous sommes, domaines, pédagogie, formats, contact | Catalogue 2027 (édito, 4e de couverture, intros d'onglets), liste des formations référencées |
| `formations.md` | Une fiche par formation : durée, public, prérequis, objectifs, programme, tarif, sessions | **Généré** depuis `data/formations.json` |
| `lieux-et-sessions.md` | Adresses, villes, salles, calendrier inter | Programmation inter 2026-2027, fichier des salles |
| `inscription-et-deroulement.md` | Inscription inter et intra, convocation, déroulé, attestation | Fiches processus commande inter et intra, processus qualité, documents types |
| `conditions-generales-et-reglement.md` | CGV, annulation, règlement intérieur | CGV, règlement intérieur |
| `financement-opco-cpf.md` | OPCO, plan de développement, pourquoi pas de CPF | Document référencement OPCO, conditions CPF |
| `handicap-et-accessibilite.md` | Accueil des personnes en situation de handicap | Charte handicap, ressources publiques |
| `qualite-satisfaction-reclamations.md` | Réclamations, questionnaires, bilans, amélioration continue | Processus qualité, REX client |

Chaque fichier a le même format : un titre `#`, une ligne `Sources :`, des sections `##` de faits courts (chacun suivi de sa source entre crochets), une section **Questions fréquentes**, et une section **Points à valider**.

`base-connaissances.json` est la version compilée, prête à indexer : un morceau par section `##` (et par formation `###`), avec le fichier, le thème, la section et les sources. Il contient aussi les règles de réponse (`_meta.regles`).

## Régénérer

```bash
node build/base-connaissances.js
```

Le script :
1. régénère `formations.md` à partir du catalogue (`data/formations.json`) ;
2. compile tous les `.md` (sauf ce README) en `base-connaissances.json` ;
3. contrôle chaque morceau : aucune formulation « certifiant », « diplômant », « éligible CPF », « RNCP » ou « RS » qui ne soit pas une négation, et aucune autre adresse e-mail que `executive-education@esme.fr`. Le script sort en erreur s'il trouve un problème.

Les sections **Points à valider** et **Écarts avec le site** sont des notes internes : elles ne sont **jamais** compilées dans le JSON envoyé au chatbot.

## Ce qui a été volontairement exclu du dossier OneDrive

Les dossiers et documents suivants n'ont pas été lus ou n'ont pas été repris, car ils contiennent des données personnelles ou internes :
- formateurs, facturation, suivi des apprenants, suivi des formations, outils, anciennes versions (OLD) ;
- e-mails, contacts, fiches de poste, sécurité, DUERP, audits, stratégie commerciale, plan de communication, documents RNCP ;
- dans les documents lus : noms de personnes, adresses e-mail nominatives, numéros de téléphone, noms d'entreprises clientes ou cibles, prestataires, prix des salles.

## Points à valider (résumé)

Le détail figure à la fin de chaque fichier.

**Contradictions entre sources**
- Deux versions des CGV (v1 du 29/04/2026 et version du 12/11/2026) : dédit, force majeure, remboursement en cas d'annulation par l'organisme, numérotation des articles (la v1 a deux « Article 6 »).
- Adresses et téléphones : 38 rue Molière (siège, site), 65 bd de Brandebourg (attestation, 4e de couverture), 34 rue de Fleurus (4e de couverture) ; 01 56 20 57 45 contre 01 56 20 62 04.
- Calendrier inter : la programmation 2026-2027 et le site diffèrent (132 sessions contre 108, 4 sessions Lyon/Lille, 24 sessions absentes du site, dates différentes pour 8 références). Les dates de la programmation sont encore « proposées » ou « à confirmer ».
- STRA 300 : deux intitulés différents.
- Satisfaction : relance à 48 h ou non, bilan à froid à 1 mois ou 1 à 4 mois, notes sur 4, 5 ou 10.
- Tarifs : « communiqués sur demande » (catalogue) contre tarifs HT affichés sur le site.

**Formulations à corriger dans les documents sources**
- 4e de couverture : « Nos formations sont éligibles aux dispositifs de financement… » peut laisser croire à un financement garanti.
- Liste des formations référencées : colonnes « Éligibilité au CPF » et « Blocs RNCP » à supprimer.
- Règlement intérieur : c'est celui des élèves de l'école (programmes diplômants). Il faut un règlement propre aux stagiaires de formation continue. La clause sur les signes religieux est à faire vérifier.
- Processus qualité : « ne délivre pas pour l'instant de certification » ; le chatbot ne reprend pas « pour l'instant ».

**Informations manquantes**
- Convention et convocation types (lecture refusée), modèle de certificat de réalisation, horaires types.
- Délai de traitement des réclamations, délai de mise en place des adaptations handicap.
- Salles à Lyon et Lille, accès PMR de chaque salle, effectif maximal par session.
- Source des chiffres de l'édito (enquête 2026).
- Financement pour les demandeurs d'emploi.
- Statut réel du référencement auprès de chaque OPCO.
- Lien public vers le certificat Qualiopi.
