// Configuration du site. Modifiez ces valeurs puis relancez « node build/build.js ».
module.exports = {
  // [À COMPLÉTER] Nom de domaine définitif (proposition : sous-domaine de esme.fr)
  siteUrl: 'https://executive-education.esme.fr',
  domaineValide: false,
  basePath: '/',
  // true : affiche les brouillons, le bandeau de travail et surligne les [À COMPLÉTER]
  preview: true,
  // Pages générées. 'etape2' : accueil, domaine Numérique, fiche IA 200, simulateur, article 1. 'tout' : tout le site.
  perimetre: 'tout',
  ficheEtape2: 'IA 200',
  domaineEtape2: 'numerique',
  articleEtape2: 'comment-financer-une-formation-non-certifiante',
  dateGeneration: '2026-12-17',
  organisation: {
    nom: 'ESME Executive Education',
    groupe: 'Groupe IONIS',
    siege: '38 rue Molière, 94200 Ivry-sur-Seine',
    bureaux: '65 boulevard de Brandebourg, 94200 Ivry-sur-Seine',
    siret: '852 107 648 00028',
    nda: '11941432494',
    email: 'executive-education@esme.fr',
    telephone: '01 56 20 62 04',
    telephoneIntl: '+33156206204',
    referenteHandicap: 'Aude Bosvieux',
    emailHandicap: 'executive-education@esme.fr',
    rdvUrl: 'https://outlook.office.com/bookwithme/user/559d5cd59236414bb052943de7a1533a@esme.fr?anonymous',
    siteEcole: 'https://www.esme.fr',
    qualiopi: { categorie: 'Actions de formation', certificatUrl: null, numero: 'F3771-1-I', certificateur: 'PRONÉO', dateDelivrance: '2026-08-20', pageQualite: 'https://www.esme.fr/executive-education/organisme-formation-certifie-qualiopi/', validite: 'du 20 août 2026 au 19 août 2029', logo: 'assets/img/qualiopi.png' },
  },
};
