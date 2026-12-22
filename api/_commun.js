/* Outils partagés par les fonctions /api (le préfixe « _ » empêche Vercel d'en faire une route). */
'use strict';

const visites = new Map();
/* Limite par visiteur, au mieux (mémoire de l'instance) : évite les abus et les coûts imprévus. */
function tropDeRequetes(req, cle, max, fenetreMs) {
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'inconnu';
  const k = cle + ':' + ip, maintenant = Date.now();
  const liste = (visites.get(k) || []).filter(t => maintenant - t < fenetreMs);
  liste.push(maintenant);
  visites.set(k, liste);
  if (visites.size > 5000) visites.clear();
  return liste.length > max;
}

function corpsJson(req) {
  let c = req.body;
  if (Buffer.isBuffer(c)) c = c.toString('utf8');
  if (typeof c === 'string') { try { c = JSON.parse(c); } catch { c = null; } }
  return c && typeof c === 'object' ? c : null;
}

function nettoyer(v, max) {
  if (v == null) return '';
  return String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max || 300);
}

/* Envoi d'une demande de contact recueillie par SudrIA.
   - E-mail via Resend si RESEND_API_KEY et MAIL_EXPEDITEUR sont définis (destinataire : CONTACT_DESTINATAIRE) ;
   - et/ou envoi JSON à LEADS_WEBHOOK_URL (Make, Zapier, Power Automate) ;
   - et/ou enregistrement dans le CRM Twenty si TWENTY_API_KEY est défini (voir _crm.js).
   Renvoie { ok, canaux } sans jamais journaliser les données personnelles. */
async function transmettreContact(contact) {
  const canaux = [];
  const date = new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' });
  const lignes = [
    'Nouvelle demande recueillie par SudrIA (assistant IA du site) le ' + date + '.',
    '',
    'Nom : ' + [contact.prenom, contact.nom].filter(Boolean).join(' '),
    'E-mail : ' + (contact.email || '—'),
    'Téléphone : ' + (contact.telephone || '—'),
    'Entreprise : ' + (contact.entreprise || '—'),
    'Fonction : ' + (contact.fonction || '—'),
    'Profil : ' + (contact.profil || '—'),
    'Formation(s) visée(s) : ' + (contact.formations || '—'),
    'Format souhaité : ' + (contact.format || '—'),
    'Nombre de participants : ' + (contact.participants || '—'),
    'Préférence de rappel : ' + (contact.preference_rappel || '—'),
    'Langue de l’échange : ' + (contact.langue || '—'),
    '',
    'Besoin exprimé :',
    contact.besoin || '—',
    '',
    'Consentement : la personne a accepté que ses coordonnées soient transmises à l’équipe ESME Executive Education pour être recontactée.',
    'Ces informations ont été saisies au cours d’une conversation avec un assistant IA : à vérifier lors du premier contact.',
  ];
  const texte = lignes.join('\n');
  const sujet = 'SudrIA · Demande de contact : ' + ([contact.prenom, contact.nom].filter(Boolean).join(' ') || 'visiteur') + (contact.entreprise ? ' (' + contact.entreprise + ')' : '');

  const envois = [];
  if (process.env.RESEND_API_KEY && process.env.MAIL_EXPEDITEUR) {
    envois.push(fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.MAIL_EXPEDITEUR,
        to: (process.env.CONTACT_DESTINATAIRE || 'executive-education@esme.fr').split(',').map(s => s.trim()).filter(Boolean),
        subject: sujet,
        text: texte,
        ...(contact.email ? { reply_to: contact.email } : {}),
      }),
    }).then(r => { if (r.ok) canaux.push('e-mail'); else console.error('Envoi e-mail refusé', r.status); })
      .catch(() => console.error('Envoi e-mail impossible')));
  }
  if (process.env.LEADS_WEBHOOK_URL) {
    envois.push(fetch(process.env.LEADS_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source: 'SudrIA', date: new Date().toISOString(), sujet, ...contact, texte }),
    }).then(r => { if (r.ok) canaux.push('webhook'); else console.error('Webhook refusé', r.status); })
      .catch(() => console.error('Webhook injoignable')));
  }
  const crm = require('./_crm');
  if (crm.configure()) {
    envois.push(crm.enregistrerDemande({ formulaire: 'sudria', ...contact })
      .then(() => canaux.push('crm'))
      .catch(e => console.error('CRM : demande SudrIA non enregistrée', e.status || '')));
  }
  await Promise.all(envois);
  return { ok: canaux.length > 0, configure: envois.length > 0, canaux };
}

module.exports = { tropDeRequetes, corpsJson, nettoyer, transmettreContact };
