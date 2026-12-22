/* POST /api/formulaire/ : reçoit les formulaires du site (contact, devis, inscription, POEI, simulation)
   et les enregistre dans le CRM Twenty (voir api/_crm.js). */
'use strict';

const { tropDeRequetes, corpsJson, nettoyer } = require('./_commun');
const { configure, enregistrerDemande } = require('./_crm');

const FORMULAIRES = new Set(['contact-rappel', 'devis', 'inscription', 'poei-recruteur', 'poei-candidat', 'simulation']);
const EMAIL_OK = /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i;
const LONGS = new Set(['message', 'besoin_adaptation', 'competences', 'projet', 'simulation']);

function origineAutorisee(req) {
  const o = req.headers.origin;
  if (!o) return true;
  try {
    const h = new URL(o).hostname;
    const liste = (process.env.SITE_ORIGINES || '').split(',').map(s => s.trim()).filter(Boolean);
    return h === 'localhost' || h === '127.0.0.1' || h.endsWith('.vercel.app') || h === 'esme.fr' || h.endsWith('.esme.fr') || liste.includes(h);
  } catch { return false; }
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }
  if (!origineAutorisee(req)) return res.status(403).json({ ok: false });
  if (tropDeRequetes(req, 'formulaire', 8, 10 * 60 * 1000)) return res.status(429).json({ ok: false, erreur: 'Trop de demandes, réessayez plus tard.' });

  const brut = corpsJson(req);
  if (!brut || !FORMULAIRES.has(brut.formulaire)) return res.status(400).json({ ok: false });
  if (brut.site_web) return res.status(200).json({ ok: true }); // champ piège rempli : robot, on ne garde rien
  if (brut.consentement_rgpd !== 'oui') return res.status(400).json({ ok: false, erreur: 'Accord requis.' });

  const d = { formulaire: brut.formulaire };
  for (const [k, v] of Object.entries(brut)) {
    if (k === 'formulaire' || typeof v !== 'string' || !/^[a-z_]{1,30}$/.test(k)) continue;
    d[k] = nettoyer(v, LONGS.has(k) ? 3000 : 200);
  }
  if (d.page) d.page = d.page.slice(0, 200);
  if (!d.email || !EMAIL_OK.test(d.email)) return res.status(400).json({ ok: false, erreur: 'E-mail invalide.' });
  if (!d.prenom && !d.nom) return res.status(400).json({ ok: false, erreur: 'Nom requis.' });

  if (!configure()) return res.status(503).json({ ok: false, erreur: 'CRM non configuré.' });
  try {
    await enregistrerDemande(d);
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('Formulaire non enregistré dans le CRM', e.status || '', JSON.stringify(e.detail || '').slice(0, 300));
    return res.status(502).json({ ok: false });
  }
};
