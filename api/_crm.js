/* Envoi des demandes du site vers le CRM Twenty (API REST).
   Configuration (variables d'environnement Vercel, jamais dans le code) :
     TWENTY_API_KEY  clé API Twenty (Paramètres → API & Webhooks), obligatoire
     TWENTY_URL      adresse de l'espace Twenty, par défaut https://api.twenty.com
   Ce que fait chaque demande :
     - Personne : retrouvée par e-mail, sinon créée (source « Site web ») ;
     - Entreprise : retrouvée par nom, sinon créée (type « Prospect ») ;
     - Devis et inscription : une affaire au stade « Lead » (pipeline Inter ou Intra), reliée à la formation,
       à la session choisie, avec une ligne de formation et, pour une inscription, une participation « pressenti » ;
     - Toujours : une note qui reprend tout le formulaire, et, sans affaire, une tâche « à traiter ».
   Une demande dont le nom, le prénom ou l'entreprise contient le mot TEST est marquée « donnée de test ».
   Aucune donnée personnelle n'est écrite dans les journaux. */
'use strict';

const LIBELLES = {
  'contact-rappel': 'Demande de contact', devis: 'Demande de devis', inscription: 'Demande d’inscription',
  'poei-recruteur': 'POEI : entreprise qui recrute', 'poei-candidat': 'POEI : candidat', simulation: 'Simulation de financement',
  sudria: 'Demande recueillie par SudrIA',
};
const CHAMPS_LISIBLES = {
  ref: 'Formation', titre: 'Intitulé', session: 'Session', format: 'Format', participants: 'Participants', financement: 'Financement envisagé',
  prenom: 'Prénom', nom: 'Nom', email: 'E-mail', telephone: 'Téléphone', fonction: 'Fonction', entreprise: 'Entreprise', siret: 'SIRET',
  profil: 'Profil', demande: 'Demande', creneau: 'Créneau de rappel', message: 'Message', besoin_adaptation: 'Besoin d’adaptation',
  poste: 'Poste', postes: 'Nombre de postes', lieu: 'Lieu', contrat: 'Contrat', competences: 'Compétences', projet: 'Projet', domaine: 'Domaine',
  inscrit_ft: 'Inscrit à France Travail', simulation: 'Simulation', formations: 'Formation(s) visée(s)', preference_rappel: 'Préférence de rappel',
  besoin: 'Besoin exprimé', langue: 'Langue', cgv: 'CGV et règlement intérieur acceptés', page: 'Page',
};
const FINANCEMENT = { entreprise: ['PLAN_DEV_COMPETENCES'], opco: ['OPCO'], 'france-travail': ['FRANCE_TRAVAIL'], personnel: ['AUTOFINANCEMENT'] };
const STATUT_PRO = { salarie: 'SALARIE', manager: 'SALARIE', demandeur: 'DEMANDEUR_EMPLOI', independant: 'INDEPENDANT' };
const PARTICULIER = new Set(['particulier', 'demandeur', 'salarie']);

const configure = () => Boolean(process.env.TWENTY_API_KEY);
const base = () => (process.env.TWENTY_URL || 'https://api.twenty.com').replace(/\/+$/, '') + '/rest/';
const guillemets = s => String(s).replace(/["\\%_]/g, '');
/* Téléphone au format Twenty : indicatif à part, numéro national sans le 0 initial */
function telephone(t) {
  const brut = String(t || '').replace(/[\s.\-()]/g, '');
  if (!brut) return null;
  let m = brut.match(/^(?:\+33|0033|0)([1-9]\d{8})$/);
  if (m) return { primaryPhoneNumber: m[1], primaryPhoneCountryCode: 'FR', primaryPhoneCallingCode: '+33', additionalPhones: [] };
  return { primaryPhoneNumber: brut, additionalPhones: [] }; // numéro étranger ou incomplet : gardé tel quel
}

async function appel(methode, chemin, corps) {
  const r = await fetch(base() + chemin, {
    method: methode,
    headers: { Authorization: 'Bearer ' + process.env.TWENTY_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: corps ? JSON.stringify(corps) : undefined,
  });
  const texte = await r.text();
  let json = null; try { json = JSON.parse(texte); } catch { /* réponse non JSON */ }
  if (!r.ok) {
    const e = new Error('Twenty ' + methode + ' ' + chemin.split('?')[0] + ' : ' + r.status);
    e.status = r.status; e.detail = json && (json.messages || json.message || json.error);
    throw e;
  }
  const d = json && json.data;
  return d && typeof d === 'object' ? Object.values(d)[0] : null;
}
const chercher = async (objets, filtre) => {
  const liste = await appel('GET', objets + '?limit=1&filter=' + encodeURIComponent(filtre));
  return Array.isArray(liste) && liste.length ? liste[0] : null;
};
const creer = (objets, champs) => appel('POST', objets, champs);
const maj = (objets, id, champs) => appel('PATCH', objets + '/' + id, champs);

function texteNote(d) {
  const lignes = [`**${LIBELLES[d.formulaire] || 'Demande du site'}** reçue le ${new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })} depuis le site web.`, ''];
  for (const [k, v] of Object.entries(d)) {
    if (!v || ['formulaire', 'date', 'consentement_rgpd', 'site_web'].includes(k)) continue;
    if (k === 'session') { const [j, ville] = String(v).split('|'); const [a, mo, jo] = (j || '').split('-'); if (jo) { lignes.push(`- **Session** : à partir du ${jo}/${mo}/${a}${ville ? ', ' + ville : ''}`); continue; } }
    lignes.push(`- **${CHAMPS_LISIBLES[k] || k}** : ${String(v).replace(/\n+/g, ' / ')}`);
  }
  lignes.push('', d.formulaire === 'sudria'
    ? 'La personne a donné son accord pour être recontactée. Informations saisies au cours d’une conversation avec l’assistant IA : à vérifier lors du premier contact.'
    : 'La personne a accepté que ces informations soient utilisées pour répondre à sa demande (case cochée sur le formulaire). Ce n’est pas un accord de prospection.');
  return lignes.join('\n');
}

/* d : champs du formulaire déjà nettoyés (voir api/formulaire.js). Renvoie { ok, personneId, affaireId } ou lève une erreur. */
async function enregistrerDemande(d) {
  const test = /\bTEST\b/.test([d.prenom, d.nom, d.entreprise].join(' '));
  const maintenant = new Date().toISOString();
  const libelle = LIBELLES[d.formulaire] || 'Demande du site';
  const nomComplet = [d.prenom, d.nom].filter(Boolean).join(' ') || 'Visiteur du site';
  const particulier = !d.entreprise && (PARTICULIER.has(d.profil) || ['personnel', 'france-travail'].includes(d.financement) || d.formulaire === 'poei-candidat');

  /* Entreprise */
  let entreprise = null;
  if (d.entreprise) {
    entreprise = await chercher('companies', `name[ilike]:"${guillemets(d.entreprise)}"`);
    if (!entreprise) {
      entreprise = await creer('companies', { name: d.entreprise, typeRelation: 'PROSPECT', ...(d.siret ? { siret: d.siret.replace(/\s/g, '') } : {}), ...(test ? { donneeTest: true } : {}) });
    }
  }

  /* Personne */
  let personne = d.email ? await chercher('people', `emails.primaryEmail[eq]:"${guillemets(d.email.toLowerCase())}"`) : null;
  const roles = d.formulaire === 'inscription' ? ['PARTICIPANT'] : d.formulaire === 'poei-candidat' ? ['CANDIDAT_POEI'] : d.formulaire === 'poei-recruteur' ? ['RH_RECRUTEMENT'] : [];
  if (!personne) {
    personne = await creer('people', {
      name: { firstName: d.prenom || '', lastName: d.nom || '' },
      ...(d.email ? { emails: { primaryEmail: d.email.toLowerCase(), additionalEmails: [] } } : {}),
      ...(telephone(d.telephone) ? { phones: telephone(d.telephone) } : {}),
      ...(d.fonction ? { jobTitle: d.fonction } : {}),
      ...(entreprise ? { companyId: entreprise.id } : {}),
      ...(d.entreprise ? { nomEmployeur: d.entreprise } : {}),
      sourceLead: 'SITE_WEB',
      typeContact: particulier ? 'PARTICULIER' : 'ENTREPRISE',
      ...(STATUT_PRO[d.profil] ? { statutPro: STATUT_PRO[d.profil] } : {}),
      ...(roles.length ? { rolesContact: roles } : {}),
      ...(d.formulaire.startsWith('poei') ? { interessePoei: true } : {}),
      dateDernierContact: maintenant,
      ...(test ? { donneeTest: true } : {}),
    });
  } else {
    const complements = { dateDernierContact: maintenant };
    if (entreprise && !personne.companyId) complements.companyId = entreprise.id;
    if (telephone(d.telephone) && !(personne.phones && personne.phones.primaryPhoneNumber)) complements.phones = telephone(d.telephone);
    if (d.fonction && !personne.jobTitle) complements.jobTitle = d.fonction;
    await maj('people', personne.id, complements);
  }

  /* Affaire (devis, inscription) */
  let affaire = null;
  if (d.formulaire === 'devis' || d.formulaire === 'inscription') {
    const formation = d.ref ? await chercher('formations', `code[eq]:"${guillemets(d.ref)}"`) : null;
    let session = null;
    const [debut, ville] = String(d.session || '').split('|');
    if (formation && /^\d{4}-\d{2}-\d{2}$/.test(debut || '')) {
      const lieu = /lyon/i.test(ville) ? 'LYON' : /paris/i.test(ville) ? 'PARIS' : null;
      session = await chercher('sessionsFormation', `and(formationId[eq]:"${formation.id}",dateDebut[eq]:"${debut}"${lieu ? `,lieu[eq]:${lieu}` : ''})`);
    }
    const intra = d.formulaire === 'devis' && (d.format === 'intra' || d.format === 'sur-mesure');
    const n = Math.max(1, Math.min(500, parseInt(d.participants, 10) || 1));
    const qui = d.entreprise || nomComplet;
    affaire = await creer('opportunities', {
      name: [d.ref || 'Formation', qui, n > 1 ? n + ' participants' : ''].filter(Boolean).join(' – '),
      dispositif: intra ? 'INTRA' : 'INTER',
      ...(intra ? { etapeIntra: 'LEAD', surMesure: d.format === 'sur-mesure' } : { etapeInter: 'LEAD' }),
      phaseGlobale: 'PROSPECTION',
      pointOfContactId: personne.id,
      ...(entreprise ? { companyId: entreprise.id } : {}),
      ...(formation ? { formationId: formation.id } : {}),
      ...(session ? { sessionId: session.id } : {}),
      nbParticipants: n,
      ...(FINANCEMENT[d.financement] ? { financement: FINANCEMENT[d.financement] } : {}),
      typeClientPayeur: particulier ? 'PARTICULIER' : 'ENTREPRISE',
      dateDernierContact: maintenant,
      ...(test ? { donneeTest: true } : {}),
    });
    if (formation) {
      await creer('lignesFormation', { name: `${d.ref} – ${n} participant${n > 1 ? 's' : ''}`, affaireId: affaire.id, formationId: formation.id, ...(session ? { sessionId: session.id } : {}), nbParticipants: n, ...(test ? { donneeTest: true } : {}) })
        .catch(e => console.error('Ligne de formation non créée', e.status || ''));
    }
    if (d.formulaire === 'inscription') {
      await creer('participations', { name: `${nomComplet} – ${d.ref || 'formation'}`, personneId: personne.id, affaireId: affaire.id, ...(session ? { sessionId: session.id } : {}), statut: 'PRESSENTI', ...(test ? { donneeTest: true } : {}) })
        .catch(e => console.error('Participation non créée', e.status || ''));
    }
  }

  /* Note reprenant le formulaire, rattachée à la personne et à l'affaire */
  const note = await creer('notes', { title: `${libelle} (site web)${d.ref ? ' · ' + d.ref : ''}`, bodyV2: { markdown: texteNote(d) } });
  await creer('noteTargets', { noteId: note.id, targetPersonId: personne.id }).catch(e => console.error('Lien note-personne', e.status || ''));
  if (affaire) await creer('noteTargets', { noteId: note.id, targetOpportunityId: affaire.id }).catch(e => console.error('Lien note-affaire', e.status || ''));

  /* Sans affaire : une tâche pour que la demande ne reste pas sans réponse */
  if (!affaire) {
    const tache = await creer('tasks', { title: `${libelle} : ${nomComplet}${d.entreprise ? ' (' + d.entreprise + ')' : ''}`, status: 'TODO', dueAt: maintenant, bodyV2: { markdown: texteNote(d) } });
    await creer('taskTargets', { taskId: tache.id, targetPersonId: personne.id }).catch(e => console.error('Lien tâche-personne', e.status || ''));
  }
  return { ok: true, personneId: personne.id, affaireId: affaire && affaire.id, test };
}

module.exports = { configure, enregistrerDemande };
