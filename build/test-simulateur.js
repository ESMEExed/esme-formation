#!/usr/bin/env node
/* Tests du simulateur de financement : node build/test-simulateur.js
   Chaque cas vérifie les règles du cahier des charges et affiche le résultat. */
const { calculer } = require('../assets/js/simulateur.js');
const DF = require('../data/formations.json'), DB = require('../data/baremes.json');
const data = { formations: DF.formations, baremes: DB, tva: DF._meta.tauxTVA };
const sansHtml = s => String(s).replace(/<[^>]+>/g, '');
const CAS = [
  { nom: '1. Entreprise < 11 salariés, OPCO Atlas, IA 200 inter × 1', e: { profil: 'entreprise', effectif: 'moins-11', opco: 'atlas', recrutement: 'non', ref: 'IA 200', format: 'inter', participants: '1' },
    attendu: r => r.pistes[0].titre.includes('OPCO') && /confirmer/i.test(r.priseEnChargeTexte) },
  { nom: '2. Entreprise 11-49, OPCO inconnu, PROJ 100 inter × 3', e: { profil: 'entreprise', effectif: '11-49', opco: 'nsp', recrutement: 'non', ref: 'PROJ 100', format: 'inter', participants: '3' },
    attendu: r => r.pistes[0].titre.includes('OPCO') && /3\s?100|9\s?300/.test(r.coutHTTexte.replace(/\u00a0|\u202f/g, ' ')) },
  { nom: '3. Entreprise 50+, OPCO2i, CYB 300 inter × 10', e: { profil: 'entreprise', effectif: '50-plus', opco: 'opco2i', recrutement: 'non', ref: 'CYB 300', format: 'inter', participants: '10' },
    attendu: r => /entreprise|plan/i.test(r.pistes[0].titre) && !r.pistes.some(p => p.statut === 'principale' && /OPCO/.test(p.titre) && !/aide/i.test(p.titre)) },
  { nom: '4. Entreprise 11-49 qui recrute un demandeur d’emploi (POEI), HT 100', e: { profil: 'entreprise', effectif: '11-49', opco: 'construction', recrutement: 'oui', recruteDE: 'oui', ref: 'HT 100', format: 'inter', participants: '1' },
    attendu: r => /POEI/.test(r.pistes[0].titre) && r.pistes[0].statut === 'principale' && r.pistes.some(p => /OPCO|Constructys/.test(p.titre) && p.statut === 'possible') },
  { nom: '5. Entreprise, intra-entreprise (sur devis)', e: { profil: 'entreprise', effectif: '11-49', opco: 'akto', recrutement: 'non', ref: 'IA 200', format: 'intra', participants: '8' },
    attendu: r => /devis/i.test(r.coutHTTexte) },
  { nom: '6. Demandeur d’emploi inscrit, avec promesse d’embauche', e: { profil: 'demandeur', inscritFT: 'oui', promesse: 'oui', ref: 'PV 100', format: 'inter', participants: '1' },
    attendu: r => r.pistes.some(p => /POEI/.test(p.titre)) },
  { nom: '7. Demandeur d’emploi inscrit, sans employeur (AIF à étudier)', e: { profil: 'demandeur', inscritFT: 'oui', promesse: 'non', ref: 'PV 100', format: 'inter', participants: '1' },
    attendu: r => r.pistes.some(p => /AIF|aide individuelle/i.test(p.titre) && p.statut !== 'principale' || /AIF|aide individuelle/i.test(p.titre) && /étudier/i.test(p.texte)) },
  { nom: '8. Demandeur d’emploi non inscrit', e: { profil: 'demandeur', inscritFT: 'non', promesse: 'non', ref: 'SOFT 110', format: 'inter', participants: '1' },
    attendu: r => /inscri/i.test(sansHtml(JSON.stringify(r.pistes)) + r.demarches.join(' ')) },
  { nom: '9. Indépendant, profession libérale (FIF PL)', e: { profil: 'independant', fonds: 'fifpl', ref: 'STRA 300', format: 'inter', participants: '1' },
    attendu: r => r.pistes[0].titre.includes('FIF') },
  { nom: '10. Salarié seul', e: { profil: 'salarie', ref: 'LEAD 200', format: 'inter', participants: '1' },
    attendu: r => /employeur/i.test(sansHtml(JSON.stringify(r.pistes))) },
  { nom: '11. Particulier, formation uniquement en intra (PV 250) : coût sur devis', e: { profil: 'particulier', ref: 'PV 250', format: 'inter', participants: '1' },
    attendu: r => /devis/i.test(r.coutHTTexte) && r.coutHT === null },
];
const INTERDITS = /\b(certifiant|diplômant|éligible (au )?CPF|RNCP)\b/i;
// Cas 12 : barème fictif « vérifié » pour contrôler le plafonnement au coût réel et l'absence de cumul
const dbTest = JSON.parse(JSON.stringify(DB));
Object.assign(dbTest.opco.find(o => o.id === 'atlas'), { verifie: true, plafondHoraireHT: 500, plafondActionHT: null, dateVerification: 'TEST', cumulAutorise: [] });
CAS.push({ nom: '12. Barème FICTIF vérifié (500 €/h) > coût : prise en charge plafonnée au coût réel', e: { profil: 'entreprise', effectif: 'moins-11', opco: 'atlas', recrutement: 'oui', recruteDE: 'non', ref: 'IA 200', format: 'inter', participants: '1' },
  data: { ...data, baremes: dbTest }, attendu: r => r.priseEnCharge === 990 && r.resteACharge === 0, montantAttendu: true });

CAS.push({ nom: '13. Entreprise 11-49 chez AKTO : alerte sur la suspension 2027', e: { profil: 'entreprise', effectif: '11-49', opco: 'akto', recrutement: 'non', ref: 'IA 200', format: 'inter', participants: '1' },
  attendu: r => r.alertes.some(a => /AKTO/.test(a) && /2027/.test(a)) && /confirmer/i.test(r.priseEnChargeTexte) });
CAS.push({ nom: '14. Entreprise < 11 chez OPCO Santé : barème 2026 non appliqué aux sessions 2027', e: { profil: 'entreprise', effectif: 'moins-11', opco: 'sante', recrutement: 'non', ref: 'IA 200', format: 'inter', participants: '1' },
  attendu: r => r.priseEnCharge === null && r.alertes.some(a => /2026/.test(a) && /2027/.test(a)) });
const dbBudget = JSON.parse(JSON.stringify(DB));
Object.assign(dbBudget.opco.find(o => o.id === 'afdas'), { verifie: true, anneeValidite: null, plafondHoraireHT: null, budgetAnnuelParTailleHT: { 'moins-11': 1100, '11-49': 1800 }, dateVerification: 'TEST' });
CAS.push({ nom: '15. Barème FICTIF « budget par taille » (11-49 : 1 800 €), PROJ 100 × 3', e: { profil: 'entreprise', effectif: '11-49', opco: 'afdas', recrutement: 'non', ref: 'PROJ 100', format: 'inter', participants: '3' },
  data: { ...data, baremes: dbBudget }, attendu: r => r.priseEnCharge === Math.min(1800, r.coutHT) && /Jusqu’à/.test(r.priseEnChargeTexte) && /budget annuel encore disponible/.test(r.priseEnChargeTexte), montantAttendu: true });
CAS.push({ nom: '16. Artisan (FAFCEA), IA 300 de 3 h 30 : action de moins de 4 h exclue', e: { profil: 'independant', fonds: 'fafcea', ref: 'IA 300', format: 'inter', participants: '1' },
  attendu: r => r.alertes.some(a => /moins de 4 heures/.test(a) && /3 h 30/.test(a)) && r.priseEnCharge === 0 && r.resteACharge === r.coutHT });
let ko = 0;
for (const c of CAS) {
  const r = calculer(c.e, c.data || data);
  const tout = sansHtml(JSON.stringify(r));
  const checks = {
    'règle du cas': c.attendu(r),
    'mention légale': r.mention.includes('Simulation indicative et non contractuelle. Seul l’accord de l’organisme financeur fait foi. La demande doit être faite avant le début de la formation.'),
    'CPF/PTP/VAE expliqués': /CPF/.test(r.nonMobilisables) && /VAE/.test(r.nonMobilisables),
    'aucun CPF proposé': !r.pistes.some(p => /CPF|VAE|transition professionnelle/i.test(p.titre)),
    'pas de mot interdit': !INTERDITS.test(tout.replace(/non certifiante?s?/gi, '')),
    'aucun montant non vérifié': c.montantAttendu || !/[1-9][\d\s\u202f\u00a0]*€/.test(r.priseEnChargeTexte),
  };
  const echecs = Object.entries(checks).filter(([, v]) => !v).map(([k]) => k);
  if (echecs.length) ko++;
  console.log(`\n${echecs.length ? '✗' : '✓'} ${c.nom}`);
  console.log(`   Coût : ${sansHtml(r.coutHTTexte)} (${sansHtml(r.coutTTCTexte)})`);
  console.log(`   Prise en charge : ${sansHtml(r.priseEnChargeTexte)} | Reste à charge : ${sansHtml(r.resteAChargeTexte)}`);
  if (r.alertes && r.alertes.length) console.log(`   Alertes : ${r.alertes.join(' | ')}`);
  console.log(`   Pistes : ${r.pistes.map(p => `${sansHtml(p.titre)} [${p.statut}]`).join(' ; ')}`);
  if (echecs.length) console.log('   ÉCHECS : ' + echecs.join(', '));
}
console.log(`\n${CAS.length - ko}/${CAS.length} cas conformes.`);
process.exit(ko ? 1 : 0);
