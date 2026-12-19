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
  function carteFormation(f) {
    return `<li><a href="${esc(f.url)}"><span class="ref">${esc(f.ref)}</span> ${esc(f.titre)}</a><span class="infos">${esc(f.duree)}${f.prix ? ' · ' + esc(f.prix) : ''}</span></li>`;
  }
  let resultat = [];
  function afficher(lignes) {
    const taille = $('#plan-taille').value, secteur = $('#plan-secteur').value;
    resultat = lignes.map(l => ({ l, props: proposer(l, secteur), rappels: rappelsPoste(l, taille) }));
    const couverts = resultat.filter(x => x.props.length).length;
    const info = D.tailles.find(t => t.id === taille);
    $('#plan-resultat').innerHTML = `
      <h2 id="plan-titre-resultat" tabindex="-1">Vos propositions : ${lignes.length} poste${lignes.length > 1 ? 's' : ''}</h2>
      <p class="chapeau">${couverts} poste${couverts > 1 ? 's' : ''} avec au moins une formation du catalogue, ${lignes.length - couverts} à construire en sur-mesure. Ces propositions sont indicatives : nous les affinons avec vous.</p>
      ${info ? `<div class="encadre-taille"><h3>Votre entreprise : ${esc(info.libelle)}</h3><ul>${info.points.map(p => `<li>${p}</li>`).join('')}</ul></div>` : ''}
      <ol class="plan-postes">${resultat.map(({ l, props, rappels }) => `
        <li class="plan-poste">
          <div class="plan-poste-tete"><h3>${esc(l.poste)}</h3><p>${[l.service, l.nombre && (l.nombre + ' salarié' + (nombre(l.nombre) > 1 ? 's' : '')), l.anciennete && (l.anciennete + ' an' + (nombre(l.anciennete) > 1 ? 's' : '') + ' d’ancienneté'), l.diplome].filter(Boolean).map(esc).join(' · ')}</p>${l.besoins ? `<p class="besoins">Besoin exprimé : ${esc(l.besoins)}</p>` : ''}</div>
          ${props.length ? `<p class="plan-etiquette plan-etiquette--catalogue">Dans notre catalogue</p><ul class="plan-formations">${props.map(p => carteFormation(p.f)).join('')}</ul>
            <p class="aide">Vérifiez le public et les prérequis sur chaque fiche. La formation peut aussi être organisée en intra, pour vos seuls salariés.</p>`
          : `<p class="plan-etiquette plan-etiquette--mesure">Hors catalogue : ESME peut le faire</p><p>Aucune formation du catalogue ne correspond à ce poste. Nous pouvons construire une formation sur-mesure, même sur un sujet absent du catalogue, à partir de vos besoins.</p>`}
          ${rappels.length ? `<ul class="plan-rappels">${rappels.map(r => `<li>${r}</li>`).join('')}</ul>` : ''}
        </li>`).join('')}</ol>
      <div class="encadre encadre--cta"><h2>Et maintenant ?</h2><p>Téléchargez votre plan complété, ou envoyez-le-nous : nous vous proposons un programme, un calendrier et un devis, avec les pistes de financement.</p>
        <div class="groupe-btn"><button class="btn btn--bleu" type="button" id="plan-export">Télécharger mon plan (Excel)</button><button class="btn btn--framboise" type="button" id="plan-envoyer">Envoyer ma demande à ESME</button><a class="btn btn--contour" href="${esc(D.urlSurMesure)}">La formation sur-mesure</a></div></div>`;
    $('#plan-resultat').hidden = false;
    $('#plan-titre-resultat').focus();
    $('#plan-export').addEventListener('click', exporter);
    $('#plan-envoyer').addEventListener('click', envoyer);
  }
  const resume = () => resultat.map(({ l, props }) => `- ${l.poste}${l.nombre ? ' (' + l.nombre + ')' : ''} : ${props.length ? props.map(p => p.f.ref).join(', ') : 'sur-mesure à construire'}`).join('\n');
  function exporter() {
    const lignes = [['Intitulé du poste', 'Service ou métier', 'Nombre de salariés', 'Ancienneté (années)', 'Diplôme', 'Besoins', 'Proposition ESME', 'Formations proposées', 'Rappels légaux']]
      .concat(resultat.map(({ l, props, rappels }) => [l.poste, l.service, l.nombre, l.anciennete, l.diplome, l.besoins, props.length ? 'Catalogue' : 'Sur-mesure hors catalogue', props.map(p => p.f.ref + ' : ' + p.f.titre).join(' | '), rappels.join(' ')]));
    const wb = XLSX.utils.book_new(); const ws = XLSX.utils.aoa_to_sheet(lignes);
    ws['!cols'] = [30, 20, 12, 12, 16, 36, 22, 70, 60].map(w => ({ wch: w }));
    XLSX.utils.book_append_sheet(wb, ws, 'Plan');
    XLSX.writeFile(wb, 'Plan-developpement-competences_propositions-ESME.xlsx');
  }
  function envoyer() {
    const dlg = document.getElementById('dlg-devis-general'); if (!dlg) return;
    const msg = dlg.querySelector('#dg-message'), fmt = dlg.querySelector('#dg-format'), nb = dlg.querySelector('#dg-participants'), th = dlg.querySelector('#dg-formation');
    const total = resultat.reduce((s, x) => s + (nombre(x.l.nombre) || 1), 0);
    if (msg) msg.value = `Plan de développement des compétences (${($('#plan-taille').selectedOptions[0] || {}).text || ''}, secteur : ${($('#plan-secteur').selectedOptions[0] || {}).text || ''})\n${resume()}`;
    if (fmt) fmt.value = resultat.some(x => !x.props.length) ? 'sur-mesure' : 'intra';
    if (nb) nb.value = total;
    if (th) th.value = 'Plan de développement des compétences';
    dlg.showModal();
  }

  /* ---------- Événements ---------- */
  const erreur = $('#plan-erreur');
  const montrerErreur = t => { erreur.textContent = t; erreur.hidden = false; };
  $('#plan-form').addEventListener('submit', async e => {
    e.preventDefault(); erreur.hidden = true;
    if (!$('#plan-taille').value || !$('#plan-secteur').value) return montrerErreur('Indiquez la taille de votre entreprise et votre secteur d’activité.');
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
})();
