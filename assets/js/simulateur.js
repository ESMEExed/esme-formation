/* Simulateur de financement – ESME Executive Education
   Règles : voir data/baremes.json. Aucun montant n'est estimé : un montant de prise en charge n'est
   calculé que si le barème est marqué "verifie": true avec une source et une date de vérification.
   La fonction calculer() est pure et testable (node build/test-simulateur.js). */
(function (racine) {
  'use strict';

  const euros = n => n == null ? null : new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n).replace(/\u202f/g, '\u00a0');
  const MENTION = 'Simulation indicative et non contractuelle. Seul l’accord de l’organisme financeur fait foi. La demande doit être faite avant le début de la formation.';

  // Budget annuel applicable : budget unique ou budget selon la taille de l'entreprise
  function budgetAnnuel(b, effectif) {
    if (!b) return null;
    if (b.budgetAnnuelParTailleHT && effectif && b.budgetAnnuelParTailleHT[effectif] != null) return b.budgetAnnuelParTailleHT[effectif];
    return b.budgetAnnuelHT != null ? b.budgetAnnuelHT : null;
  }
  // Un barème n'est utilisé que s'il est vérifié, sourcé, daté, chiffré, et valable pour l'année des sessions
  function baremeUtilisable(b, ctx) {
    ctx = ctx || {};
    if (!(b && b.verifie === true && b.source && b.dateVerification)) return false;
    if (b.plafondHoraireHT == null && b.plafondActionHT == null && budgetAnnuel(b, ctx.effectif) == null) return false;
    if (b.anneeValidite != null) {
      const annees = ctx.anneeSessions || [];
      if (!annees.length || annees.some(a => a !== b.anneeValidite)) return false;
    }
    if (b.dureeMinimaleHeures != null && ctx.heures != null && ctx.heures < b.dureeMinimaleHeures) return false;
    return true;
  }
  // Prise en charge plafonnée au coût réel ; null si barème non utilisable
  function priseEnCharge(b, coutHT, heures, participants, ctx) {
    ctx = Object.assign({ heures }, ctx || {});
    if (!baremeUtilisable(b, ctx) || coutHT == null) return null;
    const plafonds = [coutHT];
    if (b.plafondHoraireHT != null) plafonds.push(b.plafondHoraireHT * heures * participants);
    if (b.plafondActionHT != null) plafonds.push(b.plafondActionHT * participants);
    const budget = budgetAnnuel(b, ctx.effectif);
    if (budget != null) plafonds.push(budget);
    return Math.max(0, Math.min(...plafonds));
  }
  const hTxt = h => { const e = Math.floor(h), m = Math.round((h - e) * 60); return e + ' h' + (m ? ' ' + String(m).padStart(2, '0') : ''); };
  const exclueParDuree = (b, ctx) => !!(b && b.dureeMinimaleHeures != null && ctx.heures != null && ctx.heures < b.dureeMinimaleHeures);
  // Alertes publiées par le financeur, ou raisons pour lesquelles le barème n'est pas appliqué
  function alertes(b, ctx) {
    const out = [];
    if (!b) return out;
    if (b.alerte) out.push(b.alerte);
    if (exclueParDuree(b, ctx))
      out.push(b.nom + ' ne finance pas les actions de moins de ' + b.dureeMinimaleHeures + ' heures : cette formation dure ' + hTxt(ctx.heures) + '.');
    if (b.verifie === true && b.anneeValidite != null && (ctx.anneeSessions || []).some(a => a !== b.anneeValidite))
      out.push('Le barème publié par ' + b.nom + ' concerne ' + b.anneeValidite + ' ; celui de ' + ctx.anneeSessions.filter(a => a !== b.anneeValidite).join(', ') + ' n’est pas encore publié. Aucun montant n’est donc calculé.');
    return out;
  }

  const PIECES_FORMATION = ['Devis', 'Programme détaillé de la formation', 'Convention de formation signée'];
  const PIECES_APRES = ['Feuilles d’émargement', 'Certificat de réalisation', 'Facture'];

  function calculer(e, data) {
    const { formations, baremes, tva } = data;
    const f = formations.find(x => x.ref === e.ref) || null;
    const participants = Math.max(1, parseInt(e.participants, 10) || 1);
    const heures = f ? f.dureeHeures : null;
    const ctxB = { effectif: e.effectif, heures, anneeSessions: !f ? [] : f.anneeSessions || [...new Set((f.sessions || []).map(s => +String(s.debut).slice(0, 4)))] };
    let coutHT = null, coutNote = null;
    if (!f) coutNote = 'Choisissez une formation pour afficher son coût.';
    else if (f.intraSeulement) coutNote = 'Formation proposée uniquement en intra-entreprise : coût sur devis.';
    else if (e.format === 'intra') coutNote = 'Formation intra-entreprise : coût sur devis.';
    else if (f.tarifInterHT == null) coutNote = 'Tarif à confirmer : demandez un devis.';
    else coutHT = f.tarifInterHT * participants;
    const coutTTC = coutHT == null ? null : Math.round(coutHT * (1 + tva) * 100) / 100;

    const pistes = [];       // {titre, statut: 'principale'|'possible'|'a-etudier', texte, financeur, bareme}
    let demarches = [], delais = [], pieces = [];
    const opco = e.opco && e.opco !== 'nsp' ? baremes.opco.find(o => o.id === e.opco) : null;
    const nomOpco = opco ? opco.nom : 'votre OPCO';
    const ajoutPOEI = (statut) => {
      const b = baremes.franceTravail.find(x => x.id === 'poei');
      if (statut === 'principale') pistes.forEach(p => { if (p.statut === 'principale') p.statut = 'possible'; });
      pistes.unshift({ titre: 'POEI avec France Travail', statut, financeur: 'France Travail', bareme: b,
        texte: 'Vous recrutez un demandeur d’emploi inscrit à France Travail : la préparation opérationnelle à l’emploi individuelle (POEI) permet de le former avant son embauche. ' +
               'L’OPCO de l’entreprise peut cofinancer. Les conditions (contrat proposé, durée de formation, montant de l’aide) sont à vérifier avec votre conseiller France Travail.' });
      demarches.push('Déposez votre offre d’emploi auprès de France Travail et identifiez le candidat.', 'Montez la POEI avec votre conseiller France Travail avant l’entrée en formation.');
      pieces.push('Offre d’emploi', 'Plan de formation du candidat');
    };

    switch (e.profil) {
      case 'entreprise': {
        if (e.effectif === '50-plus') {
          pistes.push({ titre: 'Plan de développement des compétences', statut: 'principale', financeur: 'Entreprise', bareme: null, horsAide: true,
            textePec: 'Financement par l’entreprise. Une aide spécifique reste à étudier avec ' + nomOpco + '.', resteSuffixe: ', sauf aide spécifique accordée par ' + nomOpco,
            texte: 'À partir de 50 salariés, la formation est financée par l’entreprise sur son plan de développement des compétences.' });
          pistes.push({ titre: 'Aides spécifiques de ' + nomOpco, statut: 'a-etudier', financeur: nomOpco, bareme: opco,
            texte: 'Certains OPCO proposent des aides ciblées (actions collectives, thèmes prioritaires) aux entreprises de 50 salariés et plus. À vérifier auprès de ' + nomOpco + '.' });
          demarches.push('Inscrivez la formation au plan de développement des compétences.', 'Interrogez ' + nomOpco + ' sur d’éventuelles aides spécifiques avant l’inscription.');
          delais.push('Toute demande d’aide doit être faite avant le début de la formation.');
        } else {
          pistes.push({ titre: 'Prise en charge par ' + nomOpco + ' (plan de développement des compétences)', statut: 'principale', financeur: nomOpco, bareme: opco,
            texte: 'Pour une entreprise de moins de 50 salariés, l’OPCO peut prendre en charge tout ou partie de la formation, selon ses critères et ses fonds disponibles.' });
          if (!opco) demarches.push('Identifiez votre OPCO : il dépend de votre convention collective (indiquée sur les bulletins de paie). Votre expert-comptable peut vous renseigner.');
          demarches.push('Créez ou ouvrez votre espace sur le site de ' + nomOpco + '.', 'Déposez la demande de prise en charge avec le devis et le programme, avant le début de la formation.', 'Attendez l’accord écrit avant de confirmer l’inscription.');
          delais.push('Délai de traitement propre à ' + nomOpco + ' : à vérifier sur son site.', 'La demande doit être déposée avant le début de la formation.');
        }
        // Recrutement d'un demandeur d'emploi : la POEI devient la piste principale, l'OPCO peut cofinancer
        if (e.recrutement === 'oui' && e.recruteDE === 'oui') ajoutPOEI('principale');
        else if (e.recrutement === 'oui' && e.recruteDE === 'nsp') ajoutPOEI('a-etudier');
        pieces.push(...PIECES_FORMATION);
        break;
      }
      case 'salarie':
        pistes.push({ titre: 'Demande à votre employeur', statut: 'principale', financeur: 'Employeur', bareme: null, decisionEmployeur: true,
          texte: 'Présentez la formation à votre manager ou au service RH : elle peut être inscrite au plan de développement des compétences de l’entreprise, qui la finance. Si l’entreprise compte moins de 50 salariés, son OPCO peut participer.' });
        pistes.push({ titre: 'Financement personnel', statut: 'possible', financeur: 'Vous-même', bareme: null,
          texte: 'Si l’employeur ne finance pas, vous pouvez payer la formation vous-même. Un contrat de formation professionnelle est alors signé.' });
        demarches.push('Préparez un argumentaire : objectifs de la formation, lien avec votre poste, dates.', 'Transmettez le programme et le devis à votre employeur.');
        delais.push('Faites la demande suffisamment tôt pour que l’employeur, et le cas échéant l’OPCO, puissent répondre avant la session.');
        pieces.push('Programme détaillé de la formation', 'Devis');
        break;
      case 'demandeur':
        if (e.promesse === 'oui') {
          pistes.push({ titre: 'POEI avec l’entreprise qui vous recrute', statut: 'principale', financeur: 'France Travail', bareme: baremes.franceTravail.find(x => x.id === 'poei'),
            texte: 'Une entreprise vous propose un poste : la POEI peut financer une formation avant votre embauche. Elle se monte entre l’entreprise, vous et France Travail. L’OPCO de l’entreprise peut cofinancer.' });
          demarches.push('Parlez de la POEI à l’entreprise qui vous recrute.', 'Prévenez votre conseiller France Travail avant l’entrée en formation.');
          pieces.push('Promesse ou offre d’embauche', 'Programme détaillé de la formation', 'Devis');
        } else {
          if (e.inscritFT !== 'oui') demarches.push('Inscrivez-vous à France Travail : les aides à la formation sont réservées aux demandeurs d’emploi inscrits.');
          pistes.push({ titre: 'Aide individuelle à la formation (AIF)', statut: 'a-etudier', financeur: 'France Travail', bareme: baremes.franceTravail.find(x => x.id === 'aif'),
            texte: 'L’AIF peut être étudiée avec votre conseiller France Travail. Elle n’est pas automatique : votre projet doit être cohérent avec votre recherche d’emploi.' });
          pistes.push({ titre: 'Financement personnel', statut: 'possible', financeur: 'Vous-même', bareme: null,
            texte: 'Vous pouvez aussi financer la formation vous-même, avec un contrat de formation professionnelle.' });
          demarches.push('Prenez rendez-vous avec votre conseiller France Travail et présentez-lui le programme et le devis.');
          pieces.push('Programme détaillé de la formation', 'Devis');
        }
        delais.push('La demande doit être validée par France Travail avant le début de la formation.');
        break;
      case 'independant': {
        const fonds = e.fonds && e.fonds !== 'nsp' ? baremes.fondsIndependants.find(x => x.id === e.fonds) : null;
        const nom = fonds ? fonds.nom : 'votre fonds d’assurance formation';
        pistes.push({ titre: 'Prise en charge par ' + nom, statut: 'principale', financeur: nom, bareme: fonds,
          texte: 'Les travailleurs indépendants cotisent à un fonds d’assurance formation qui dépend de leur activité. Il peut prendre en charge une partie de la formation, selon ses critères.' });
        if (!fonds) demarches.push('Identifiez votre fonds : il dépend de votre activité (FIF PL, FAFCEA, AGEFICE, FAF PM, VIVEA…). Votre attestation de contribution à la formation professionnelle (URSSAF) vous aide à le savoir.');
        demarches.push('Déposez la demande sur le site de ' + nom + ' avant le début de la formation.');
        delais.push('Délai de traitement propre à ' + nom + ' : à vérifier sur son site.');
        pieces.push('Attestation de contribution à la formation professionnelle', 'Devis', 'Programme détaillé de la formation');
        break;
      }
      case 'particulier':
      default:
        pistes.push({ titre: 'Financement personnel', statut: 'principale', financeur: 'Vous-même', bareme: null, horsAide: true,
          texte: 'Vous financez la formation vous-même. Un contrat de formation professionnelle est signé ; vous disposez d’un délai de rétractation de 10 jours à compter de sa signature.' });
        pistes.push({ titre: 'Demande à votre employeur', statut: 'possible', financeur: 'Employeur', bareme: null,
          texte: 'Si vous êtes salarié, demandez d’abord à votre employeur s’il peut financer la formation.' });
        demarches.push('Demandez un devis et le programme.', 'Signez le contrat de formation professionnelle.');
        delais.push('Délai de rétractation : 10 jours après la signature du contrat.');
        pieces.push('Contrat de formation professionnelle', 'Programme détaillé de la formation');
    }

    // Estimation : seule la piste principale est chiffrée (pas de cumul sans règle officielle)
    const principale = pistes.find(p => p.statut === 'principale') || pistes[0];
    let pec = null, pecTexte, budgetSeul = false;
    if (principale.statut === 'a-etudier') pecTexte = 'À étudier avec ' + principale.financeur + ' : aucun montant n’est garanti.';
    else if (principale.horsAide) { pec = 0; pecTexte = principale.textePec || 'Aucune aide extérieure dans ce cas.'; }
    else if (principale.decisionEmployeur) pecTexte = 'Dépend de la décision de votre employeur.';
    else if (exclueParDuree(principale.bareme, ctxB)) { pec = 0; pecTexte = 'Non prise en charge par ' + principale.bareme.nom + ' : action de moins de ' + principale.bareme.dureeMinimaleHeures + ' heures.'; }
    else {
      pec = priseEnCharge(principale.bareme, coutHT, heures, participants, ctxB);
      budgetSeul = principale.bareme && principale.bareme.plafondHoraireHT == null && principale.bareme.plafondActionHT == null;
      if (pec == null) {
        const qui = /OPCO|Opcommerce|Constructys|AKTO|AFDAS|Uniformation|OCAPIAT/i.test(principale.financeur) || principale.financeur === 'votre OPCO'
          ? 'votre OPCO' : principale.financeur === 'France Travail' ? 'France Travail' : principale.financeur;
        pecTexte = 'Montant à confirmer avec ' + qui;
      } else if (budgetSeul) pecTexte = 'Jusqu’à ' + euros(pec) + ' HT, dans la limite du budget annuel encore disponible (barème ' + principale.bareme.nom + ', vérifié le ' + principale.bareme.dateVerification + ')';
      else pecTexte = euros(pec) + ' HT (barème ' + principale.bareme.nom + ', vérifié le ' + principale.bareme.dateVerification + ')';
    }
    // Cumul : uniquement si une règle officielle l'autorise (cumulAutorise renseigné et vérifié)
    pistes.filter(p => p !== principale && p.bareme && principale.bareme && (principale.bareme.cumulAutorise || []).includes(p.bareme.id))
      .forEach(p => { const m = priseEnCharge(p.bareme, coutHT == null ? null : coutHT - (pec || 0), heures, participants, ctxB); if (m != null && pec != null) pec += m; });
    if (pec != null && coutHT != null) pec = Math.min(pec, coutHT);

    const alertesFinanceur = [...new Set(pistes.flatMap(p => alertes(p.bareme, ctxB)))];
    let reste = null, resteTexte;
    if (coutHT == null) resteTexte = 'À calculer sur devis.';
    else if (pec != null) { reste = coutHT - pec; resteTexte = budgetSeul && pec > 0 ? 'Au moins ' + euros(reste) + ' HT, selon le budget annuel déjà consommé.' : euros(reste) + ' HT' + (principale.resteSuffixe || ''); }
    else resteTexte = 'À confirmer. Au plus ' + euros(coutHT) + ' HT si aucune prise en charge n’est accordée.';

    return {
      formation: f ? { ref: f.ref, titre: f.titre, heures, jours: f.dureeJours } : null,
      participants, format: f && f.intraSeulement ? 'intra' : e.format || 'inter',
      coutHT, coutTTC, coutNote,
      coutHTTexte: coutHT == null ? coutNote : euros(coutHT) + ' HT',
      coutTTCTexte: coutTTC == null ? '—' : euros(coutTTC) + ' TTC',
      pistes: pistes.map(({ bareme, ...p }) => p),
      priseEnCharge: pec, priseEnChargeTexte: pecTexte,
      resteACharge: reste, resteAChargeTexte: resteTexte,
      alertes: alertesFinanceur,
      demarches, delais, pieces: [...new Set([...pieces, ...PIECES_APRES])],
      nonMobilisables: baremes.nonMobilisables.texte,
      mention: MENTION,
    };
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { calculer, MENTION }; return; }

  /* ---------- Interface ---------- */
  const { $, $$ } = racine.ESME;
  const app = $('#simulateur');
  if (!app) return;
  const data = { formations: racine.ESME.json('sim-formations'), baremes: racine.ESME.json('sim-baremes'), tva: parseFloat(app.dataset.tva) };
  const etapes = $$('.etape-sim', app), puces = $$('.progression li', app);
  let courante = 0;
  const lire = () => Object.fromEntries(new FormData($('#form-sim')).entries());

  function montrer(i, focus = true) {
    courante = i;
    etapes.forEach((el, k) => el.hidden = k !== i);
    puces.forEach((p, k) => { p.classList.toggle('fait', k < i); if (k === i) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current'); });
    const titre = $('h2', etapes[i]); titre.setAttribute('tabindex', '-1'); if (focus) titre.focus();
    if (i === 1) adapterQuestions();
    if (i === 3) afficherResultat();
  }
  function adapterQuestions() {
    const p = lire().profil;
    $$('[data-pour]', app).forEach(b => {
      const visible = b.dataset.pour.split(' ').includes(p);
      b.hidden = !visible;
      $$('input, select', b).forEach(c => { c.disabled = !visible; });
    });
    majRecrutement();
  }
  function majRecrutement() {
    const bloc = $('#bloc-recrute-de'); if (!bloc) return;
    const oui = lire().recrutement === 'oui' && lire().profil === 'entreprise';
    bloc.hidden = !oui; $$('input', bloc).forEach(c => c.disabled = !oui);
  }
  $$('input[name="recrutement"]', app).forEach(c => c.addEventListener('change', majRecrutement));

  function valider(i) {
    const blocs = $$('fieldset:not([hidden]), .champ:not([hidden])', etapes[i]);
    let ok = true;
    $$('.erreur-champ', etapes[i]).forEach(el => el.remove());
    blocs.forEach(b => {
      const radios = $$('input[type=radio]:not(:disabled)', b);
      if (radios.length && radios[0].required && !radios.some(r => r.checked) && !b.querySelector('.erreur-champ')) {
        ok = false; const m = document.createElement('p'); m.className = 'erreur-champ'; m.textContent = 'Merci de choisir une réponse.'; b.appendChild(m);
      }
      $$('select:not(:disabled), input[type=number]:not(:disabled)', b).forEach(c => {
        if (!c.checkValidity() && !b.querySelector('.erreur-champ')) { ok = false; const m = document.createElement('p'); m.className = 'erreur-champ'; m.textContent = 'Merci de compléter ce champ.'; b.appendChild(m); }
      });
    });
    if (!ok) { const premier = $('.erreur-champ', etapes[i]); premier.closest('fieldset, .champ').querySelector('input, select').focus(); }
    return ok;
  }
  $$('[data-suivant]', app).forEach(b => b.addEventListener('click', () => { if (valider(courante)) montrer(courante + 1); }));
  $$('[data-precedent]', app).forEach(b => b.addEventListener('click', () => montrer(courante - 1)));

  // Formation : tarif et durée préremplis
  const selFormation = $('#sim-formation');
  const infoFormation = $('#sim-info-formation');
  function majFormation() {
    const f = data.formations.find(x => x.ref === selFormation.value);
    infoFormation.innerHTML = f ? `<strong>${f.ref}</strong> · ${f.dureeTexte} · ${f.tarifInterHT != null ? 'Tarif inter : ' + euros(f.tarifInterHT) + ' HT par participant' : '<span class="tbc">Tarif [À COMPLÉTER]</span>'}` : '';
  }
  selFormation.addEventListener('change', majFormation);
  const refUrl = new URLSearchParams(location.search).get('ref');
  if (refUrl && data.formations.some(f => f.ref === refUrl)) { selFormation.value = refUrl; }
  majFormation();

  const liste = arr => '<ul>' + arr.map(x => `<li>${x}</li>`).join('') + '</ul>';
  function afficherResultat() {
    const e = lire();
    const r = calculer(e, data);
    const libStatut = { principale: 'Piste principale', possible: 'Autre possibilité', 'a-etudier': 'À étudier' };
    $('#resultat').innerHTML = `
      <p>${r.formation ? `<strong>${r.formation.ref} – ${r.formation.titre}</strong>, ${r.formation.heures} h, ` : ''}${r.format === 'intra' ? 'intra-entreprise' : 'inter-entreprises'}, ${r.participants} participant${r.participants > 1 ? 's' : ''}.</p>
      <div class="montants">
        <div class="montant"><span class="libelle">Coût pédagogique</span><span class="valeur">${r.coutHTTexte}</span><span class="detail">${r.coutTTCTexte}</span></div>
        <div class="montant"><span class="libelle">Prise en charge estimée</span><span class="valeur">${r.priseEnChargeTexte}</span></div>
        <div class="montant"><span class="libelle">Reste à charge estimé</span><span class="valeur">${r.resteAChargeTexte}</span></div>
      </div>
      ${r.alertes.length ? `<div class="alerte" role="note"><h3>À savoir</h3>${liste(r.alertes)}</div>` : ''}
      <h3>Dispositifs possibles</h3>
      ${r.pistes.map(p => `<div class="piste"><h4>${p.titre} <span class="badge${p.statut === 'principale' ? ' badge--rose' : ''}">${libStatut[p.statut]}</span></h4><p>${p.texte}</p></div>`).join('')}
      <div class="piste piste--non"><h4>CPF, projet de transition professionnelle, VAE</h4><p>${r.nonMobilisables}</p></div>
      <div class="grille grille--3" style="margin-top:1.5rem">
        <div><h3>Démarches</h3>${liste(r.demarches)}</div>
        <div><h3>Délais</h3>${liste(r.delais)}</div>
        <div><h3>Pièces à prévoir</h3>${liste(r.pieces)}</div>
      </div>
      <p class="mention-legale">${r.mention}</p>`;
    const resume = $('#sim-resume'); if (resume) resume.value = JSON.stringify({ entrees: e, resultat: { cout: r.coutHTTexte, pec: r.priseEnChargeTexte, reste: r.resteAChargeTexte } });
    const devis = $('#sim-lien-devis'); if (devis) devis.href = devis.dataset.base + (r.formation ? '?objet=devis&ref=' + encodeURIComponent(r.formation.ref) : '?objet=devis');
  }
  montrer(0, false);
})(typeof window !== 'undefined' ? window : globalThis);
