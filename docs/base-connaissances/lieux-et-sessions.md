# Lieux de formation et sessions

Sources :
- SALLES/SALLES FORMATION.xlsx [Salles formation]
- SESSIONS DE FORMATION 2027/Programmation_INTER_2026-2027_ESME_EE_ VF.xlsx [Programmation inter 2026-2027]
- OFFRE DE FORMATION/INFORMATION DU PUBLIC/CATALOGUE/COUVERTURE et 4e/4e DE COUVERTURE/ESME-EE_Catalogue2027_CREA_4eCOUV_V2 22 07 2026.pdf [4e de couverture]
- data/formations.json (données du site déjà validées) [Site]
- PROCESS/HANDICAP/Charte Handicap ESME Executive Education.docx [Charte handicap]

## Adresses d'ESME Executive Education

- 34 rue de Fleurus, 75006 Paris. [4e de couverture]
- 65 boulevard de Brandebourg, 94200 Ivry-sur-Seine. [4e de couverture]

## Villes des sessions inter-entreprises

- La programmation inter 2027 prévoit des sessions à Paris et à Lyon. [Programmation inter 2026-2027]
- Le site affiche aussi des sessions à Lille, pour 4 formations du domaine Industrie. [Site]
- Les formations sont proposées en présentiel. Une formation (IA 300) est aussi proposée en distanciel. [Site]
- L'adresse précise et le nom de la salle de chaque session ne sont pas encore renseignés. [Programmation inter 2026-2027 ; Site]

## Type de salles

- Les sessions peuvent se tenir dans des salles de réunion ou de formation louées. [Salles formation]
- Les salles repérées sont à Paris et à Ivry-sur-Seine, dont une à dix minutes à pied des locaux d'Ivry. [Salles formation]
- Leur capacité va de 12 à 20 personnes. [Salles formation]
- Équipements cités : vidéoprojecteur ou écran, tableau blanc, paperboard selon les salles. [Salles formation]
- Une restauration (boissons, plateaux-repas) est possible dans certains lieux. [Salles formation]
- L'accès PMR varie selon les salles. [Salles formation]
- Si une salle n'est pas accessible à un participant, l'organisme cherche de préférence une salle accessible. [Charte handicap] (voir handicap-et-accessibilite.md)

## Principe du calendrier inter-entreprises

- Chaque session inter-entreprises a une date et une ville fixées dans une programmation annuelle. [Programmation inter 2026-2027]
- La programmation couvre janvier à décembre 2027. [Programmation inter 2026-2027]
- Elle couvre quatre domaines : Énergies & services, Industrie, Numérique, Management de la transformation. [Programmation inter 2026-2027]
- La plupart des formations ont deux ou trois sessions dans l'année. [Programmation inter 2026-2027]
- Les durées vont d'une demi-journée (3 h 30) à quatre jours (28 h). [Programmation inter 2026-2027]
- Certaines demi-journées se suivent le même jour : IA 400 le matin et IA 410 l'après-midi. [Programmation inter 2026-2027 ; Site]
- À Lyon, les trois formations cybersécurité sont regroupées sur trois jours consécutifs (CYB 300, puis CYB 100, puis CYB 110), en juin et en octobre 2027. [Programmation inter 2026-2027]
- Le parcours complet Ingénieur Intrapreneur (INTR 100) n'est pas programmé en inter-entreprises. Ses modules (INTR 110 à INTR 150) ont chacun leurs sessions. [Programmation inter 2026-2027]
- Les dates sont des propositions. Elles doivent être validées par ESME Executive Education avant confirmation. Des dates de repli sont prévues pour certaines sessions. [Programmation inter 2026-2027]
- Les formations peuvent aussi être organisées en intra-entreprise ou sur mesure. [Site]

## Écarts avec le site

Comparaison entre la programmation 011 (lignes actives, après prise en compte des lignes « Déplacée ») et les sessions de data/formations.json.

Synthèse :
- Programmation 011 : 132 sessions actives (92 à Paris, 40 à Lyon), hors 8 lignes « Retirée ».
- Site : 108 sessions (72 à Paris, 32 à Lyon, 4 à Lille).
- 28 références ont des sessions identiques (dates et villes) dans les deux sources.
- 19 références présentent des écarts.

### Villes différentes (Lyon dans 011, Lille sur le site, mêmes dates)

| Réf. | Date | Programmation 011 | Site |
|---|---|---|---|
| DL 100 | 25/03/2027 | Lyon | Lille |
| FA 400 | 01-02/06/2027 | Lyon | Lille |
| FA 410 | 06/07/2027 | Lyon | Lille |
| FA 420 | 24/11/2027 | Lyon | Lille |

### Sessions présentes dans 011 mais absentes du site

| Réf. | Sessions dans 011 |
|---|---|
| DL 100 | 24/06/2027 Paris ; 04/11/2027 Paris |
| FA 400 | 01-02/03/2027 Paris ; 05-06/10/2027 Paris |
| FA 410 | 06/04/2027 Paris ; 02/11/2027 Paris |
| FA 420 | 25/05/2027 Paris ; 08/09/2027 Paris |
| PV 250 | 01/04/2027 Lyon ; 12/05/2027 Paris ; 10/11/2027 Paris (aucune session sur le site) |
| LEAD 100 | 16-17/03/2027 Paris ; 21-22/10/2027 Paris (aucune session sur le site) |
| STRA 100 | 05-06/01/2027 Paris ; 13-14/04/2027 Lyon ; 28-29/10/2027 Paris (aucune session sur le site) |
| STRA 101 | 23-26/02/2027 Paris (aucune session sur le site) |
| STRA 110 | 29/06-02/07/2027 Paris (aucune session sur le site) |
| SOFT 100 | 07/04/2027 Paris ; 27/05/2027 Lyon ; 19/10/2027 Paris (aucune session sur le site) |
| SOFT 300 | 05-06/01/2027 Lyon ; 25-26/05/2027 Paris ; 06-07/12/2027 Paris (aucune session sur le site) |

### Dates différentes (même ville : Paris)

| Réf. | Programmation 011 | Site |
|---|---|---|
| INTR 110 | 27-28/01/2027 ; 06-07/09/2027 | 02-03/02/2027 ; 01-02/09/2027 |
| INTR 120 | 19-20/04/2027 ; 13-14/09/2027 | 11-12/03/2027 ; 28-29/09/2027 |
| INTR 130 | 26-27/04/2027 ; 20-21/09/2027 | 14-15/04/2027 ; 27-28/10/2027 |
| INTR 140 | 08-09/06/2027 ; 22-23/11/2027 | 25-26/05/2027 ; 24-25/11/2027 |
| INTR 150 | 04-05/05/2027 ; 25-26/10/2027 | 23-24/06/2027 ; 15-16/12/2027 |
| LEAD 200 | 22-23/06/2027 ; 29-30/11/2027 | 16-17/03/2027 ; 13-14/10/2027 |
| LEAD 300 | 28-30/04/2027 ; 01-03/12/2027 | 15-17/03/2027 ; 04-06/10/2027 |
| SOFT 110 | 04-05/03/2027 ; 27-28/09/2027 | 02-03/03/2027 ; 20-21/10/2027 |

### Références et intitulés

- Les références des deux sources correspondent. Les seules références de 011 absentes du site (IA 010, IA 030, IA 110) sont marquées « Retirée : nouveau produit IA mis en standby ». [Programmation inter 2026-2027]
- INTR 100 est sur le site sans session : cohérent avec 011 (parcours non programmé en inter). [Programmation inter 2026-2027 ; Site]
- Les demi-journées (IA 300, IA 400, IA 410 : matin ou après-midi) concordent. [Programmation inter 2026-2027 ; Site]
- Intitulés légèrement différents : LEAD 100 (« Performance collective : clés relationnelles et situationnelles » dans 011), PROJ 230 (« Les fondamentaux du Contract Management »), SOFT 100 (titre court dans 011). [Programmation inter 2026-2027 ; Site]
- Lignes déplacées prises en compte : SOFT 300 Paris (03-04/02/2027 → 25-26/05/2027) et DATAC 200 Lyon (25-26/11/2027 → 17-18/06/2027, identique au site). [Programmation inter 2026-2027]

## Questions fréquentes

**Q :** Où ont lieu vos formations inter-entreprises ?
**R :** Les sessions 2027 sont prévues à Paris et à Lyon. Le site affiche aussi quelques sessions à Lille. Pour l'adresse précise d'une session, écrivez à executive-education@esme.fr. [Programmation inter 2026-2027 ; Site]

**Q :** Quelle est votre adresse ?
**R :** 34 rue de Fleurus, 75006 Paris, et 65 boulevard de Brandebourg, 94200 Ivry-sur-Seine. [4e de couverture]

**Q :** Les dates affichées sont-elles définitives ?
**R :** Les dates 2027 sont des propositions, confirmées par ESME Executive Education. Vérifiez la date sur la fiche de la formation ou écrivez à executive-education@esme.fr. [Programmation inter 2026-2027]

**Q :** Combien de sessions par an pour une formation ?
**R :** En général deux ou trois sessions en 2027, selon la formation. [Programmation inter 2026-2027]

**Q :** Peut-on suivre une formation à distance ?
**R :** Les formations sont proposées en présentiel. IA 300 est aussi proposée en distanciel. [Site]

**Q :** Combien de participants par salle ?
**R :** Les salles repérées accueillent de 12 à 20 personnes. [Salles formation]

**Q :** Les salles sont-elles équipées ?
**R :** Oui : vidéoprojecteur ou écran et tableau blanc, selon les salles. [Salles formation]

**Q :** Les salles sont-elles accessibles aux personnes à mobilité réduite ?
**R :** Cela varie selon les salles. Signalez votre besoin à executive-education@esme.fr : l'organisme cherche de préférence une salle accessible. [Salles formation ; Charte handicap]

**Q :** Le parcours Ingénieur Intrapreneur complet a-t-il des sessions inter ?
**R :** Non. Ses cinq modules ont chacun leurs sessions inter. [Programmation inter 2026-2027]

**Q :** Aucune date ne me convient. Que faire ?
**R :** Les formations peuvent aussi être organisées en intra-entreprise ou sur mesure. Contactez executive-education@esme.fr. [Site]

## Points à valider

- Lille ou Lyon : 4 sessions Industrie sont à Lille sur le site et à Lyon dans 011 (mêmes dates). Trancher.
- 8 sessions Industrie (FA 400, FA 410, FA 420, DL 100 à Paris) et 16 sessions de 7 références (PV 250, LEAD 100, STRA 100, STRA 101, STRA 110, SOFT 100, SOFT 300) sont dans 011 mais pas sur le site.
- Dates différentes pour 8 références (INTR 110 à 150, LEAD 200, LEAD 300, SOFT 110) : identifier la version de référence.
- Toutes les dates de 011 sont au statut « proposée », « à confirmer » ou « à valider ». Le site les publie sans réserve visible : ajouter une mention ou confirmer les dates.
- La colonne « Candidats (effectif) » vaut 12 pour toutes les lignes de 011. Préciser s'il s'agit d'un effectif maximal avant de l'annoncer (data/formations.json : effectifMin et effectifMax à null).
- Lieux précis : colonnes « Adresse » et « Nom de la salle » vides dans 011 ; « lieuxPrecis » à null sur le site.
- Aucune salle à Lyon ni à Lille n'est recensée dans le fichier des salles.
- Accès PMR : une salle d'Ivry est notée « non », d'autres « oui » ou non renseignées. À vérifier pour chaque session.
- LEAD 300 Lyon (14-16/12/2027) est notée « Date barrée (trop loin) : session à repositionner » dans les sessions annulées.
- Le fichier des salles contient des noms de prestataires, des prix et des contacts : non repris.
- Le fichier 011 contient des noms de formateurs : non repris.
