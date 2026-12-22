/* Plan de développement des compétences : lecture du tableau des postes (dans le navigateur),
   propositions de formations du catalogue, sur-mesure sinon, rappels légaux selon la taille. */
(function () {
  'use strict';
  const racine = document.getElementById('outil-plan');
  if (!racine) return;
  const D = JSON.parse(document.getElementById('plan-donnees').textContent);
  const $ = s => racine.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Texte : normalisation et mots ---------- */
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/[^a-z0-9+]+/g, ' ').trim();
  const VIDES = new Set('les des une un du de la le et en au aux pour par sur dans avec sans son ses leur leurs vos votre nos notre qui que quoi tout tous toute toutes etre avoir faire plus moins entre chez dont ainsi est sont ces cette cet afin selon lors comme mais tres bien autre autres responsable charge chargee poste salarie salaries metier service equipe compte comptes'.split(' '));
  const COURTS = new Set(['ia', 'rh', 'bt', 'hta', 'htb', 'pv', '3d', 'dce', 'rse', 'cvc', 'btp', 'dsi']);
  const racineMot = m => (m.length > 4 ? m.replace(/(es|s|x)$/, '') : m);
  const mots = s => norm(s).split(' ').filter(m => (m.length >= 4 || COURTS.has(m)) && !VIDES.has(m)).map(racineMot);

  /* Synonymes : rapprochent le vocabulaire des entreprises de celui des fiches */
  const SYN = [
    [/\b(ia|intelligence artificielle|chatgpt|genai|copilot|prompt|ia generative)\b/, 'ia intelligence artificielle generative'],
    [/\b(cyber|cybersecurite|securite informatique|rssi|dsi|informatique|systemes d information)\b/, 'cybersecurite cyber'],
    [/\b(manager|managers|management|encadrant|encadrement|superviseur|chef d equipe|chefs d equipe|team leader|animer)\b/, 'manager managers leadership encadrant'],
    [/\b(directeur|directrice|direction|dirigeant|ceo|gerant|codir|comex|pdg|president)\b/, 'directeur dirigeant codir comex strategie vision'],
    [/\b(commercial|commerciale|commerciaux|vente|ventes|business developer|prospection|grands comptes|clientele)\b/, 'commerciaux prospection commerciale'],
    [/\b(photovoltaique|solaire|pv|panneaux)\b/, 'photovoltaique'],
    [/\b(electricien|electrique|electricite|reseau electrique|distribution|haute tension|basse tension|poste source)\b/, 'electrique hta distribution reseaux ouvrage'],
    [/\b(batiment|btp|chantier|chantiers|conducteur de travaux|travaux|construction)\b/, 'btp chantier construction'],
    [/\b(projet|projets|pmo|programme)\b/, 'projet complexe'],
    [/\b(achat|achats|acheteur|contrat|contrats|juridique|negociation|negocier)\b/, 'contrat negocier acheteur'],
    [/\b(rh|ressources humaines|recrutement|generation|generations|seniors|jeunes)\b/, 'ressources humaines intergenerationnelle'],
    [/\b(communication|prise de parole|oral|presentation)\b/, 'communication parole'],
    [/\b(datacenter|data center|centre de donnees)\b/, 'datacenter'],
    [/\b(energie|energetique|thermique|cvc|chauffage|efficacite)\b/, 'energetique batiment optimisation'],
    [/\b(stockage|batterie|batteries)\b/, 'stockage energie'],
    [/\b(smart grid|smart grids|reseaux intelligents|flexibilite)\b/, 'smart grids reseaux'],
    [/\b(impression 3d|fabrication additive|prototype|prototypage|conception mecanique|designer|maquette)\b/, 'additive fabrication conception designer prototypiste'],
    [/\b(laser|decoupe)\b/, 'decoupe laser'],
    [/\b(appel d offres|appels d offres|dce|etude de prix|etudes de prix|chiffrage)\b/, 'appels offres dce prix'],
    [/\b(enr|renouvelable|renouvelables|eolien|methanisation|biomasse)\b/, 'renouvelables enr'],
    [/\b(changement|transformation|conduite du changement)\b/, 'changement transformation'],
    [/\b(intrapreneur|innovation|entrepreneuriat)\b/, 'intrapreneur innovation'],
    [/\b(transverse|transversal|sans lien hierarchique)\b/, 'transversal coordonner'],
    [/\b(assurance|assureur|banque|credit|courtier)\b/, 'assurance credit courtier'],
  ];
  const enrichir = t => { const n = ' ' + norm(t) + ' '; return t + ' ' + SYN.filter(([r]) => r.test(n)).map(([, x]) => x).join(' '); };

  /* Index du catalogue : mots par champ, avec un poids */
  const INDEX = D.formations.map(f => ({ f, champs: [[new Set(mots(f.titre)), 3], [new Set(mots(f.sousDomaine)), 2], [new Set(mots(f.public)), 2], [new Set(mots(f.texte)), 1]] }));
  const present = (ens, m) => { if (ens.has(m)) return true; if (m.length < 5) return false; for (const x of ens) if (x.length >= 5 && Math.abs(x.length - m.length) <= 3 && (x.startsWith(m) || m.startsWith(x))) return true; return false; };
  const DIPLOME_BAS = /sans diplome|cap|bep|^bac$/;
  const PUBLIC_DIRIGEANT = /dirigeant|comex|codir|ceo|conseil d administration/;

  function proposer(ligne, secteur) {
    const ms = [...new Set(mots(enrichir([ligne.poste, ligne.service, ligne.besoins].join(' '))))];
    const doms = (D.secteurs.find(s => s.id === secteur) || {}).domaines || [];
    const bas = DIPLOME_BAS.test(norm(ligne.diplome));
    return INDEX.map(({ f, champs }) => {
      let score = 0;
      ms.forEach(m => { let best = 0; champs.forEach(([ens, p]) => { if (p > best && present(ens, m)) best = p; }); score += best; });
      if (score > 0 && doms.includes(f.domaine)) score += 1.5;
      if (score > 0 && /tous collaborateurs/i.test(f.public)) score += .5;
      if (bas && PUBLIC_DIRIGEANT.test(norm(f.public)) && !/manager|equipe|tous/.test(norm(f.public))) score -= 2;
      return { f, score };
    }).filter(x => x.score >= 4).sort((a, b) => b.score - a.score).filter((x, i, t) => i < 3 && x.score >= t[0].score * .5);
  }

  /* ---------- Lecture du fichier ---------- */
  const CLES = { poste: /intitule|poste/, service: /service|metier/, nombre: /nombre|effectif/, anciennete: /anciennete/, diplome: /diplome|niveau/, besoins: /competence|projet|besoin/ };
  function lignesDepuisTableau(rows) {
    const iEntete = rows.findIndex(r => r.some(c => /intitule|poste/.test(norm(c))));
    if (iEntete < 0) throw new Error('entete');
    const entete = rows[iEntete].map(norm);
    const col = {}; Object.entries(CLES).forEach(([k, r]) => { const i = entete.findIndex((h, j) => r.test(h) && !Object.values(col).includes(j)); if (i >= 0) col[k] = i; });
    return rows.slice(iEntete + 1).map(r => {
      const o = {}; Object.keys(CLES).forEach(k => { o[k] = col[k] != null ? String(r[col[k]] == null ? '' : r[col[k]]).trim() : ''; }); return o;
    }).filter(o => o.poste && !/^exemple/i.test(o.poste));
  }
  function lire(fichier) {
    return new Promise((ok, ko) => {
      const lecteur = new FileReader();
      lecteur.onerror = () => ko(new Error('lecture'));
      lecteur.onload = e => {
        try {
          const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
          const ws = wb.Sheets[wb.SheetNames.find(n => /poste/i.test(n)) || wb.SheetNames[0]];
          ok(lignesDepuisTableau(XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: false })));
        } catch (err) { ko(err); }
      };
      lecteur.readAsArrayBuffer(fichier);
    });
  }

  /* ---------- Affichage ---------- */
  const nombre = s => { const n = parseFloat(String(s).replace(',', '.')); return isNaN(n) ? null : n; };
  function rappelsPoste(l, taille) {
    const a = nombre(l.anciennete), r = [];
    if (a !== null && a < 1) r.push('Entretien de parcours professionnel à prévoir dans la première année suivant l’embauche.');
    if (a !== null && a >= 7) r.push(taille === '50-299' || taille === '300+'
      ? 'État des lieux à 8 ans d’ancienneté : sans les entretiens prévus ni au moins une formation non obligatoire sur la période, l’employeur doit abonder le CPF de 3 000 €.'
      : 'État des lieux à 8 ans d’ancienneté : il vérifie notamment qu’au moins une formation a été suivie.');
    return r;
  }
  /* ---------- Format : inter, intra ou conseil ---------- */
  const aujourdhui = new Date().toISOString().slice(0, 10);
  const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const dateFr = d => { const [a, m, j] = d.split('-'); return `${+j} ${MOIS[+m - 1]} ${a}`; };
  const formatChoisi = () => ($('#plan-format') || {}).value || 'indifferent';
  const formatPour = l => { const f = formatChoisi(); return f === 'indifferent' ? ((nombre(l.nombre) || 1) >= 4 ? 'intra' : 'inter') : f; };
  const sessionsDe = f => (f.sessions || []).filter(s => s.debut >= aujourdhui).slice(0, 3);
  function infosFormat(f, l) {
    const fmt = formatPour(l), n = nombre(l.nombre) || 1;
    if (fmt === 'intra') return `En intra pour ${n > 1 ? 'vos ' + n + ' salariés' : 'votre salarié'}, aux dates et au lieu de votre choix : tarif sur devis.`;
    const s = sessionsDe(f);
    return (s.length ? 'Prochaines sessions : ' + s.map(x => `${dateFr(x.debut)} à ${esc(x.ville)}`).join(' ; ') : 'Aucune session programmée pour le moment : possible en intra, sur demande.') + (f.prix ? ` · ${esc(f.prix)}` : '');
  }
  const conseilFormat = l => {
    if (formatChoisi() !== 'indifferent') return '';
    const n = nombre(l.nombre) || 1;
    return n >= 4 ? `Avec ${n} salariés sur ce poste, une session intra, pour vous seuls, est possible.` : 'Pour 1 à 3 salariés, les sessions inter-entreprises du calendrier conviennent.';
  };
  function carteFormation(f, l) {
    return `<li><a href="${esc(f.url)}"><span class="ref">${esc(f.ref)}</span> ${esc(f.titre)}</a><span class="infos">${esc(f.duree)}</span><span class="format">${infosFormat(f, l)}</span></li>`;
  }

  /* ---------- Obligations légales de formation ---------- */
  const OBL = (D.obligations || []).map(o => Object.assign({}, o, { re: new RegExp(o.motif) }));
  const obligationsPoste = l => { const t = norm([l.poste, l.service, l.besoins].join(' ')); return OBL.filter(o => o.re.test(t)); };
  const sourcesHtml = src => src.map(([t, u]) => `<a href="${esc(u)}" rel="noopener">${esc(t)}</a>`).join(', ');
  const obligEntreprise = () => (D.obligEntreprise || []).filter(o => (!o.secteurs || o.secteurs.includes($('#plan-secteur').value)) && (!o.tailles || o.tailles.includes($('#plan-taille').value)));
  const blocObligations = obs => obs.length ? `<div class="plan-obligatoire"><p class="plan-etiquette plan-etiquette--loi">Formation obligatoire selon la loi</p><ul>${obs.map(o => `<li><strong>${esc(o.titre)}</strong> : ${esc(o.texte)} <span class="source-loi">Source : ${sourcesHtml(o.sources)}.</span></li>`).join('')}</ul><p class="aide">Repérée à partir de l’intitulé du poste : à confirmer selon les tâches réelles et votre évaluation des risques. Ces formations ne figurent pas dans notre catalogue ; certaines doivent être dispensées par un organisme agréé ou autorisé.</p></div>` : '';

  /* ---------- Résultat ---------- */
  let resultat = [];
  const LIB_FORMAT = { inter: 'Inter-entreprises', intra: 'Intra-entreprise', indifferent: 'Pas de préférence' };
  const pluriel = (n, m) => n + ' ' + m + (n > 1 ? 's' : '');
  function afficher(lignes, opts) {
    opts = opts || {};
    const taille = $('#plan-taille').value, secteur = $('#plan-secteur').value;
    resultat = lignes.map(l => ({ l, props: proposer(l, secteur), rappels: rappelsPoste(l, taille), obligs: obligationsPoste(l) }));
    const couverts = resultat.filter(x => x.props.length).length;
    const nbObl = resultat.filter(x => x.obligs.length).length;
    const total = resultat.reduce((s, x) => s + (nombre(x.l.nombre) || 1), 0);
    const info = D.tailles.find(t => t.id === taille);
    const oe = obligEntreprise();
    $('#plan-resultat').innerHTML = `
      <h2 id="plan-titre-resultat" tabindex="-1">Votre plan : ${pluriel(lignes.length, 'poste')}, ${pluriel(total, 'salarié')}</h2>
      <p class="chapeau">${couverts} poste${couverts > 1 ? 's' : ''} avec au moins une formation du catalogue, ${lignes.length - couverts} à construire en sur-mesure${nbObl ? `, ${nbObl} avec une formation obligatoire selon la loi` : ''}. Format demandé : ${esc(LIB_FORMAT[formatChoisi()])}. Ces propositions sont indicatives : nous les affinons avec vous.</p>
      <div class="encadre-taille"><h3>Obligations de formation pour toute l’entreprise</h3><ul>${oe.map(o => `<li>${esc(o.texte)} <span class="source-loi">Source : ${sourcesHtml(o.sources)}.</span></li>`).join('')}${info ? info.points.map(p => `<li>${p}</li>`).join('') : ''}</ul></div>
      <ol class="plan-postes">${resultat.map(({ l, props, rappels, obligs }) => `
        <li class="plan-poste">
          <div class="plan-poste-tete"><h3>${esc(l.poste)}</h3><p>${[l.service, l.nombre && pluriel(nombre(l.nombre) || 1, 'salarié'), l.anciennete && (l.anciennete + ' an' + (nombre(l.anciennete) > 1 ? 's' : '') + ' d’ancienneté'), l.diplome].filter(Boolean).map(esc).join(' · ')}</p>${l.besoins ? `<p class="besoins">Besoin exprimé : ${esc(l.besoins)}</p>` : '<p class="besoins">Besoins déterminés à partir du poste.</p>'}</div>
          ${blocObligations(obligs)}
          ${props.length ? `<p class="plan-etiquette plan-etiquette--catalogue">Dans notre catalogue</p><ul class="plan-formations">${props.map(p => carteFormation(p.f, l)).join('')}</ul>
            ${conseilFormat(l) ? `<p class="plan-conseil">${conseilFormat(l)}</p>` : ''}
            <p class="aide">Vérifiez le public et les prérequis sur chaque fiche.</p>`
          : `<p class="plan-etiquette plan-etiquette--mesure">Hors catalogue : ESME peut le faire</p><p>Aucune formation du catalogue ne correspond à ce poste. Nous pouvons construire une formation sur-mesure, même sur un sujet absent du catalogue, à partir de vos besoins.</p>`}
          ${rappels.length ? `<ul class="plan-rappels">${rappels.map(r => `<li>${r}</li>`).join('')}</ul>` : ''}
        </li>`).join('')}</ol>
      <div class="encadre encadre--cta"><h2>Et maintenant ?</h2><p>Téléchargez votre plan complété, ou envoyez-le-nous : nous vous proposons un programme, un calendrier et un devis, avec les pistes de financement.</p>
        <div class="groupe-btn"><button class="btn btn--bleu" type="button" id="plan-export">Télécharger mon plan (Excel)</button><button class="btn btn--framboise" type="button" id="plan-envoyer">Envoyer ma demande à ESME</button><a class="btn btn--contour" href="${esc(D.urlSurMesure)}">La formation sur-mesure</a></div></div>`;
    $('#plan-resultat').hidden = false;
    if (!opts.sansFocus) $('#plan-titre-resultat').focus();
    $('#plan-export').addEventListener('click', exporter);
    $('#plan-envoyer').addEventListener('click', envoyer);
  }
  const resume = () => resultat.map(({ l, props, obligs }) => `- ${l.poste}${l.nombre ? ' (' + l.nombre + ')' : ''} : ${props.length ? props.map(p => p.f.ref).join(', ') + ' en ' + formatPour(l) : 'sur-mesure à construire'}${l.besoins ? ' ; besoins : ' + l.besoins : ''}${obligs.length ? ' ; obligatoire : ' + obligs.map(o => o.titre).join(', ') : ''}`).join('\n');
  function exporter() {
    const lignes = [['Intitulé du poste', 'Service ou métier', 'Nombre de salariés', 'Ancienneté (années)', 'Diplôme', 'Besoins', 'Formations obligatoires (loi)', 'Proposition ESME', 'Format', 'Formations proposées', 'Rappels légaux']]
      .concat(resultat.map(({ l, props, rappels, obligs }) => [l.poste, l.service, l.nombre, l.anciennete, l.diplome, l.besoins || 'À déterminer à partir du poste', obligs.map(o => o.titre + ' (' + o.sources.map(x => x[0]).join(', ') + ')').join(' | '), props.length ? 'Catalogue' : 'Sur-mesure hors catalogue', props.length ? LIB_FORMAT[formatPour(l)] : 'Sur-mesure', props.map(p => p.f.ref + ' : ' + p.f.titre).join(' | '), rappels.join(' ')]));
    lignes.push([], ['Obligations pour toute l’entreprise'], ...obligEntreprise().map(o => [o.texte + ' (' + o.sources.map(x => x[0]).join(', ') + ')']));
    const wb = XLSX.utils.book_new(); const ws = XLSX.utils.aoa_to_sheet(lignes);
    ws['!cols'] = [30, 20, 12, 12, 16, 36, 50, 22, 18, 70, 60].map(w => ({ wch: w }));
    XLSX.utils.book_append_sheet(wb, ws, 'Plan');
    XLSX.writeFile(wb, 'Plan-developpement-competences_propositions-ESME.xlsx');
  }
  function envoyer() {
    const dlg = document.getElementById('dlg-devis-general'); if (!dlg) return;
    const msg = dlg.querySelector('#dg-message'), fmt = dlg.querySelector('#dg-format'), nb = dlg.querySelector('#dg-participants'), th = dlg.querySelector('#dg-formation');
    const total = resultat.reduce((s, x) => s + (nombre(x.l.nombre) || 1), 0);
    const txt = id => ($(id).selectedOptions[0] || {}).text || '';
    if (msg) msg.value = `Plan de développement des compétences (${txt('#plan-taille')}, secteur : ${txt('#plan-secteur')}, format : ${txt('#plan-format')})\n${resume()}`;
    if (fmt) fmt.value = resultat.some(x => !x.props.length) ? 'sur-mesure' : (formatChoisi() === 'inter' ? 'inter' : 'intra');
    if (nb) nb.value = total;
    if (th) th.value = 'Plan de développement des compétences';
    dlg.showModal();
  }

  /* ---------- Choix du mode : assistant, saisie, fichier ---------- */
  const erreur = $('#plan-erreur');
  const montrerErreur = t => { erreur.textContent = t; erreur.hidden = false; };
  const mode = () => (racine.querySelector('input[name="plan-mode"]:checked') || {}).value || 'assistant';
  function changerMode() {
    racine.querySelectorAll('[data-mode]').forEach(p => { p.hidden = p.dataset.mode !== mode(); });
    $('#plan-voir').hidden = mode() === 'assistant';
    erreur.hidden = true;
  }
  racine.querySelectorAll('input[name="plan-mode"]').forEach(r => r.addEventListener('change', changerMode));
  const entrepriseOk = () => { if ($('#plan-taille').value && $('#plan-secteur').value) return true; montrerErreur('Indiquez la taille de votre entreprise et votre secteur d’activité.'); ($('#plan-taille').value ? $('#plan-secteur') : $('#plan-taille')).focus(); return false; };

  /* Saisie : une ligne par poste */
  let nLignes = 0;
  const optDiplomes = ['', ...D.diplomes].map(d => `<option value="${esc(d)}">${d ? esc(d) : 'Choisir…'}</option>`).join('');
  function ajouterLigne() {
    const i = ++nLignes;
    const fs = document.createElement('fieldset'); fs.className = 'plan-ligne';
    fs.innerHTML = `<legend>Poste</legend>
      <div class="plan-ligne-champs">
        <div class="champ champ--poste"><label for="pl-poste-${i}">Intitulé du poste</label><input id="pl-poste-${i}" name="poste" autocomplete="off"></div>
        <div class="champ"><label for="pl-nombre-${i}">Nombre de salariés</label><input id="pl-nombre-${i}" name="nombre" type="number" min="1" inputmode="numeric"></div>
        <div class="champ"><label for="pl-anc-${i}">Ancienneté (années)</label><input id="pl-anc-${i}" name="anciennete" type="number" min="0" step="0.5" inputmode="decimal"></div>
        <div class="champ"><label for="pl-dip-${i}">Diplôme</label><select id="pl-dip-${i}" name="diplome">${optDiplomes}</select></div>
        <div class="champ champ--besoins"><label for="pl-bes-${i}">Compétences souhaitées (facultatif)</label><input id="pl-bes-${i}" name="besoins" placeholder="Vide : nous les déterminons"></div>
      </div>
      <button class="btn btn--contour btn--petit plan-suppr" type="button">Retirer ce poste</button>`;
    fs.querySelector('.plan-suppr').addEventListener('click', () => { fs.remove(); numeroter(); const p = $('#plan-lignes input[name="poste"]'); (p || $('#plan-ajouter')).focus(); });
    $('#plan-lignes').appendChild(fs); numeroter();
    return fs;
  }
  function numeroter() {
    const fss = racine.querySelectorAll('.plan-ligne');
    fss.forEach((fs, k) => { fs.querySelector('legend').textContent = 'Poste ' + (k + 1); fs.querySelector('.plan-suppr').hidden = fss.length === 1; });
    const c = $('#plan-compteur'); if (c) c.textContent = fss.length + ' ligne' + (fss.length > 1 ? 's' : '');
  }
  ajouterLigne(); ajouterLigne(); ajouterLigne();
  $('#plan-ajouter').addEventListener('click', () => ajouterLigne().querySelector('input').focus());
  const lignesSaisies = () => [...racine.querySelectorAll('.plan-ligne')].map(fs => {
    const v = n => fs.querySelector(`[name="${n}"]`).value.trim();
    return { poste: v('poste'), service: '', nombre: v('nombre'), anciennete: v('anciennete'), diplome: v('diplome'), besoins: v('besoins') };
  }).filter(l => l.poste);

  $('#plan-form').addEventListener('submit', async e => {
    e.preventDefault(); erreur.hidden = true;
    if (mode() === 'assistant') return;
    if (!entrepriseOk()) return;
    if (mode() === 'saisie') {
      const lignes = lignesSaisies();
      if (!lignes.length) { montrerErreur('Indiquez au moins un intitulé de poste : une ligne par poste.'); $('#plan-lignes input[name="poste"]').focus(); return; }
      return afficher(lignes);
    }
    const f = $('#plan-fichier').files[0];
    if (!f) return montrerErreur('Choisissez d’abord votre fichier (Excel ou CSV).');
    try {
      const lignes = await lire(f);
      if (!lignes.length) return montrerErreur('Aucun poste trouvé : remplissez au moins la colonne « Intitulé du poste » (les lignes « Exemple » sont ignorées).');
      afficher(lignes);
    } catch (err) {
      montrerErreur(err.message === 'entete' ? 'Colonne « Intitulé du poste » introuvable : utilisez le modèle téléchargeable.' : 'Le fichier n’a pas pu être lu. Enregistrez-le au format Excel (.xlsx) ou CSV, puis réessayez.');
    }
  });
  $('#plan-exemple').addEventListener('click', () => {
    erreur.hidden = true;
    if (!$('#plan-taille').value) $('#plan-taille').value = '11-49';
    if (!$('#plan-secteur').value) $('#plan-secteur').value = 'btp';
    afficher(D.exemple);
  });

  /* ---------- Assistant : la conversation ---------- */
  const fil = $('#plan-fil'), saisie = $('#plan-chat-texte'), rapides = $('#plan-rapides'), recap = $('#plan-recap');
  const chat = { etape: '', l: null, file: [], lignes: [], occupe: false, tour: { debut: 0, liste: false, mode: null, postes: 0 } };
  const lent = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Barre de progression : où en est l'utilisateur, combien de questions restent */
  const progres = $('#plan-progres'), progresTexte = $('#plan-progres-texte'), progresBarre = $('#plan-progres-barre');
  const repondues = l => (l.nombre ? 1 : 0) + (l.anciennete != null ? 1 : 0) + (l.diplome != null ? 1 : 0) + (l.besoins != null ? 1 : 0);
  function majProgres() {
    const T = chat.tour, entreprise = ($('#plan-taille').value ? 1 : 0) + ($('#plan-secteur').value ? 1 : 0);
    const detail = T.mode === 'detail';
    /* 30 % pour l'entreprise, la liste et le choix ; 70 % pour les questions poste par poste */
    const fait = entreprise + (T.liste ? 1 : 0) + (T.mode ? 1 : 0);
    const qTotal = 4 * T.postes, qFait = detail ? (chat.lignes.length - T.debut) * 4 + (chat.l ? repondues(chat.l) : 0) + chat.file.reduce((n, l) => n + (l.nombre ? 1 : 0), 0) : 0;
    const total = 4 + qTotal;
    let pct = !T.mode ? Math.round(30 * fait / 4) : (detail && qTotal ? Math.round(30 + 70 * qFait / qTotal) : 95), texte;
    if (chat.etape === 'suite') { pct = 100; texte = `Votre plan est prêt : ${pluriel(chat.lignes.length, 'poste')}`; }
    else if (entreprise < 2) texte = 'Étape 1 sur 3 : votre entreprise';
    else if (!T.liste) texte = 'Étape 2 sur 3 : vos postes';
    else if (!T.mode) texte = `Étape 2 sur 3 : ${pluriel(T.postes, 'poste')} noté${T.postes > 1 ? 's' : ''}`;
    else if (detail && chat.l) {
      const k = chat.lignes.length - T.debut + 1, reste = qTotal - qFait;
      const dejaDit = chat.l.nbListe ? 1 : 0, sur = 4 - dejaDit;
      texte = `Étape 3 sur 3 : poste ${k} sur ${T.postes}, question ${Math.min(repondues(chat.l) - dejaDit + 1, sur)} sur ${sur} · encore ${pluriel(reste, 'question')} environ`;
    } else texte = chat.file.length ? 'Recherche des formations pour ce poste…' : 'Préparation de votre plan…';
    progres.hidden = false; progresTexte.textContent = texte;
    progresBarre.setAttribute('aria-valuenow', pct); progresBarre.firstElementChild.style.width = pct + '%';
  }
  /* Petite barre de chargement pendant la recherche dans le catalogue et les textes */
  function chargement(texte, ms, suite) {
    chat.occupe = true; rapides.innerHTML = '';
    const d = document.createElement('div'); d.className = 'msg msg--bot msg--chargement'; d.setAttribute('role', 'status');
    d.innerHTML = `<p>${esc(texte)}</p><div class="barre-chargement" aria-hidden="true"><span style="animation-duration:${ms}ms"></span></div>`;
    fil.appendChild(d); fil.scrollTop = fil.scrollHeight;
    setTimeout(() => { d.remove(); chat.occupe = false; suite(); }, lent ? ms : 150);
  }
  function bulle(qui, html) {
    const d = document.createElement('div'); d.className = 'msg msg--' + qui;
    d.innerHTML = `<span class="sr-only">${qui === 'bot' ? 'Assistant ESME :' : 'Vous :'}</span>${html}`;
    fil.appendChild(d); fil.scrollTop = fil.scrollHeight;
  }
  function proposerReponses(liste) {
    rapides.innerHTML = liste.map(([v, t]) => `<button type="button" class="puce" data-v="${esc(v)}">${esc(t)}</button>`).join('');
    rapides.querySelectorAll('button').forEach(b => b.addEventListener('click', () => repondre(b.dataset.v, b.textContent)));
  }
  /* Récapitulatif des postes du plan, toujours visible sous la conversation */
  function majRecap() {
    const tous = chat.lignes.concat(chat.l ? [chat.l] : [], chat.file);
    if (!tous.length) { recap.hidden = true; return; }
    recap.hidden = false;
    recap.querySelector('ul').innerHTML = tous.map((l, k) => `<li>${esc((l.nombre ? l.nombre + ' × ' : '') + l.poste)}${k < chat.lignes.length ? ` <button type="button" class="plan-recap-suppr" data-k="${k}" aria-label="Retirer ${esc(l.poste)} du plan">×</button>` : ''}</li>`).join('');
    recap.querySelector('.plan-recap-titre').textContent = `Votre plan : ${pluriel(tous.length, 'poste')}`;
    recap.querySelectorAll('.plan-recap-suppr').forEach(b => b.addEventListener('click', () => {
      const [l] = chat.lignes.splice(+b.dataset.k, 1); majRecap();
      bulle('bot', `J’ai retiré <strong>${esc(l.poste)}</strong> du plan.`);
      if (chat.lignes.length && !$('#plan-resultat').hidden) afficher(chat.lignes, { sansFocus: true });
      saisie.focus();
    }));
  }
  const optionsDe = sel => [...$(sel).options].filter(o => o.value).map(o => [o.value, o.text]);
  const ANC = [['0.5', 'Moins d’un an'], ['2', '1 à 3 ans'], ['5', '3 à 7 ans'], ['8', 'Plus de 7 ans'], ['', 'Je ne sais pas']];
  const nomPoste = () => chat.l ? `<strong>${esc(chat.l.poste)}</strong>` : '';
  function demander(etape) {
    chat.etape = etape;
    const Q = {
      taille: ['Pour commencer, quelle est la taille de votre entreprise ?', optionsDe('#plan-taille')],
      secteur: ['Dans quel secteur travaillez-vous ?', optionsDe('#plan-secteur')],
      postes: [chat.lignes.length ? 'Quels autres postes voulez-vous ajouter ? Vous pouvez en écrire plusieurs, séparés par des virgules.' : 'Quels postes voulez-vous inclure dans votre plan ? Écrivez-les tous en une fois, séparés par des virgules. Par exemple : « 3 chefs de projet, 2 comptables, 10 techniciens de maintenance ».', []],
      precision: ['Voulez-vous préciser l’ancienneté, le diplôme et les compétences poste par poste, ou que je vous propose tout de suite des formations ?', [['detail', 'Préciser poste par poste'], ['direct', 'Proposer tout de suite']]],
      nombre: [`Combien de salariés occupent le poste ${nomPoste()} ?`, [['1', '1'], ['2', '2'], ['3', '3'], ['5', '5'], ['10', '10 ou plus']]],
      anciennete: [`${nomPoste()} : depuis combien de temps, en moyenne ?`, ANC],
      diplome: [`${nomPoste()} : quel est leur diplôme le plus élevé ?`, [...D.diplomes.map(d => [d, d]), ['', 'Je ne sais pas']]],
      besoins: [`${nomPoste()} : quelles compétences souhaitez-vous développer ? Si vous ne savez pas, je les détermine à partir du poste.`, [['', 'Déterminez pour moi']]],
      suite: ['Que voulez-vous faire maintenant ?', [['ajouter', 'Ajouter d’autres postes'], ['voir', 'Voir le détail du plan'], ['envoyer', 'Envoyer ma demande à ESME'], ['recommencer', 'Recommencer']]],
    }[etape];
    bulle('bot', /<strong>/.test(Q[0]) ? Q[0] : esc(Q[0])); proposerReponses(Q[1]); majProgres();
  }
  /* Découpe « 3 chefs de projet, 2 comptables et 5 techniciens » en postes */
  function lirePostes(v) {
    const debut = /^(je (veux|voudrais|souhaite)|nous (voulons|voudrions|souhaitons)|j aimerais|on (veut|voudrait))\s+(former|faire former)\s*(:\s*)?/i;
    return v.replace(/[’']/g, ' ').replace(debut, '').split(/\s*(?:[,;\n+]|\set\s(?=\d)|\bpuis\b)\s*/i).map(x => x.trim()).filter(Boolean).map(x => {
      const m = x.match(/^(\d+)\s*(x|×)?\s*/i), nb = m ? m[1] : '';
      let p = x.replace(/^(\d+)\s*(x|×)?\s*/i, '').replace(/^(un|une|des|nos|mes|le|la|les|l)\s+/i, '').trim();
      if (!m) { const m2 = p.match(/\(?\s*(\d+)\s*\)?$/); if (m2) { p = p.replace(/\(?\s*\d+\s*\)?$/, '').trim(); return { poste: maj(p), nombre: m2[1], nbListe: true }; } }
      return p ? { poste: maj(p), nombre: nb, nbListe: !!nb } : null;
    }).filter(Boolean);
  }
  const maj = p => p.charAt(0).toUpperCase() + p.slice(1);
  function prochainDetail() {
    if (!chat.l) chat.l = chat.file.shift() || null;
    if (!chat.l) return bilan();
    majRecap();
    if (!chat.l.nombre) return demander('nombre');
    if (chat.l.anciennete == null) return demander('anciennete');
    if (chat.l.diplome == null) return demander('diplome');
    if (chat.l.besoins == null) return demander('besoins');
    const l = Object.assign({ service: '' }, chat.l);
    chat.lignes.push(l); chat.l = null; majProgres();
    return chargement(`Je cherche les formations pour ${l.poste}…`, 700, () => montrerPoste(l));
  }
  function montrerPoste(l) {
    const props = proposer(l, $('#plan-secteur').value), obs = obligationsPoste(l);
    bulle('bot', `<p><strong>${esc(l.poste)}</strong> : ${props.length ? props.map(p => `<a href="${esc(p.f.url)}">${esc(p.f.ref)}</a>`).join(', ') + ' dans notre catalogue.' : 'sur-mesure hors catalogue, ESME peut le construire.'}</p>${obs.length ? `<p class="msg-loi">Obligatoire selon la loi : ${obs.map(o => esc(o.titre)).join(', ')}.</p>` : ''}`);
    prochainDetail();
  }
  function bilan(pret) {
    majRecap();
    if (!chat.lignes.length) return demander('postes');
    if (!pret) { majProgres(); return chargement('Je prépare votre plan : catalogue, formats et formations obligatoires selon la loi…', 1200, () => bilan(true)); }
    afficher(chat.lignes, { sansFocus: true });
    const cat = resultat.filter(x => x.props.length).length, obl = resultat.filter(x => x.obligs.length);
    bulle('bot', `<p>Votre plan compte <strong>${pluriel(chat.lignes.length, 'poste')}</strong> : ${cat} avec des formations de notre catalogue, ${chat.lignes.length - cat} en sur-mesure.</p>${obl.length ? `<p class="msg-loi">Formations obligatoires selon la loi repérées pour : ${obl.map(x => esc(x.l.poste)).join(', ')}.</p>` : ''}<p>Le détail, poste par poste, s’affiche sous l’assistant, avec les obligations pour toute l’entreprise. <a href="#plan-titre-resultat">Voir le détail</a></p>`);
    demander('suite');
  }
  function repondre(valeur, texte) {
    const t = String(texte == null ? valeur : texte).trim();
    if (chat.occupe || (!t && chat.etape !== 'besoins')) return;
    bulle('moi', esc(t || 'Déterminez pour moi'));
    rapides.innerHTML = '';
    const e = chat.etape, v = String(valeur).trim();
    if (e === 'taille' || e === 'secteur') {
      const sel = $(e === 'taille' ? '#plan-taille' : '#plan-secteur');
      const o = [...sel.options].find(o => o.value && (o.value === v || norm(o.text).includes(norm(v))));
      if (!o) { bulle('bot', 'Je n’ai pas compris : choisissez une des réponses proposées.'); return demander(e); }
      sel.value = o.value;
      return suivante();
    }
    if (e === 'postes') {
      const ps = lirePostes(v);
      if (!ps.length) { bulle('bot', 'Indiquez au moins un intitulé de poste.'); return demander('postes'); }
      chat.file = chat.file.concat(ps); chat.tour.liste = true; chat.tour.postes += ps.length; majRecap();
      bulle('bot', `J’ai noté ${pluriel(ps.length, 'poste')} : ${ps.map(p => `<strong>${esc((p.nombre ? p.nombre + ' × ' : '') + p.poste)}</strong>`).join(', ')}.`);
      return demander('precision');
    }
    if (e === 'precision') {
      if (v === 'direct' || v === 'detail') chat.tour.mode = v;
      if (v === 'direct') { chat.lignes = chat.lignes.concat(chat.file.map(l => Object.assign({ service: '', anciennete: '', diplome: '', besoins: '' }, l))); chat.file = []; return bilan(); }
      if (v === 'detail') return prochainDetail();
      bulle('bot', 'Choisissez une des réponses proposées.'); return demander('precision');
    }
    if (e === 'suite') {
      if (v === 'ajouter') { chat.tour = { debut: chat.lignes.length, liste: false, mode: null, postes: 0 }; return demander('postes'); }
      if (v === 'voir') { afficher(chat.lignes); return demander('suite'); }
      if (v === 'envoyer') { afficher(chat.lignes, { sansFocus: true }); envoyer(); return demander('suite'); }
      if (v === 'recommencer') { chat.lignes = []; chat.file = []; chat.l = null; chat.tour = { debut: 0, liste: false, mode: null, postes: 0 }; majRecap(); $('#plan-resultat').hidden = true; return demander('postes'); }
      const ps = lirePostes(v);
      if (ps.length) { chat.tour = { debut: chat.lignes.length, liste: false, mode: null, postes: 0 }; chat.etape = 'postes'; rapides.innerHTML = ''; fil.lastChild.remove(); return repondre(v, t); }
      bulle('bot', 'Choisissez une des réponses proposées.'); return demander('suite');
    }
    if (!chat.l) return suivante();
    if (e === 'nombre') {
      const m = v.match(/\d+/); if (!m) { bulle('bot', 'Indiquez un nombre, par exemple 2.'); return demander('nombre'); }
      chat.l.nombre = m[0];
    } else if (e === 'anciennete') {
      const m = v.replace(',', '.').match(/\d+(\.\d+)?/); chat.l.anciennete = m ? m[0] : '';
    } else if (e === 'diplome') {
      const d = D.diplomes.find(x => norm(x) === norm(v)) || D.diplomes.find(x => norm(v).includes(norm(x).split(' ')[0])); chat.l.diplome = d || '';
    } else if (e === 'besoins') {
      chat.l.besoins = v;
    }
    prochainDetail();
  }
  function suivante() {
    if (!$('#plan-taille').value) return demander('taille');
    if (!$('#plan-secteur').value) return demander('secteur');
    return demander('postes');
  }
  function envoyerTexte() { const t = saisie.value; if (!t.trim() && chat.etape !== 'besoins') return; saisie.value = ''; repondre(t, t); saisie.focus(); }
  $('#plan-chat-envoyer').addEventListener('click', envoyerTexte);
  saisie.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); envoyerTexte(); } });
  bulle('bot', 'Bonjour ! Je vous aide à construire le plan de développement des compétences de toute votre entreprise : indiquez vos postes, je vous propose des formations de notre catalogue et je repère les formations obligatoires selon la loi. Un conseiller ESME valide ensuite avec vous.');
  suivante();
  changerMode();
})();
