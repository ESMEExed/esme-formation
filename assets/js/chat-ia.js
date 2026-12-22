/* Assistant IA : bulle flottante présente sur toutes les pages.
   Les questions sont envoyées à /api/chat (fonction serveur) ; la clé API n'est jamais dans le navigateur.
   L'historique n'est conservé que dans l'onglet (sessionStorage). */
(function () {
  'use strict';
  var CLE = 'esme-chat-ia';
  var CONTACT = '/contact/';
  var historique = [];
  try { historique = JSON.parse(sessionStorage.getItem(CLE) || '[]'); } catch (e) { historique = []; }

  function el(tag, attrs, texte) {
    var n = document.createElement(tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (texte) n.textContent = texte;
    return n;
  }

  /* Mise en forme minimale et sûre : texte échappé, liens cliquables, gras, listes. */
  function rendu(texte) {
    var frag = document.createDocumentFragment();
    var blocs = texte.split(/\n{2,}/);
    blocs.forEach(function (bloc) {
      var lignes = bloc.split('\n');
      var liste = lignes.every(function (l) { return /^\s*([-*•]|\d+[.)])\s+/.test(l); });
      var conteneur = liste ? el('ul') : el('p');
      lignes.forEach(function (l, i) {
        var cible = conteneur;
        if (liste) { cible = el('li'); conteneur.appendChild(cible); l = l.replace(/^\s*([-*•]|\d+[.)])\s+/, ''); }
        else if (i > 0) conteneur.appendChild(el('br'));
        enligne(l, cible);
      });
      frag.appendChild(conteneur);
    });
    return frag;
  }
  function enligne(l, cible) {
    var motif = /(\*\*([^*]+)\*\*)|(https?:\/\/[^\s)<>"]+[^\s)<>".,;:!?])|(\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;
    var dernier = 0, m;
    while ((m = motif.exec(l))) {
      if (m.index > dernier) cible.appendChild(document.createTextNode(l.slice(dernier, m.index)));
      if (m[1]) cible.appendChild(el('strong', {}, m[2]));
      else if (m[3]) {
        var url = m[3], interne = url.indexOf(location.origin) === 0 || url.indexOf('esme-formation.vercel.app') > -1;
        var a = el('a', { href: url }, url.replace(/^https?:\/\/(www\.)?/, ''));
        if (!interne) { a.target = '_blank'; a.rel = 'noopener'; }
        cible.appendChild(a);
      } else if (m[4]) cible.appendChild(el('a', { href: 'mailto:' + m[4] }, m[4]));
      dernier = motif.lastIndex;
    }
    if (dernier < l.length) cible.appendChild(document.createTextNode(l.slice(dernier)));
  }

  var bouton = el('button', { type: 'button', class: 'chat-ia-bouton', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': 'chat-ia' });
  bouton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M8.5 8.5h7M8.5 11.5h4.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg><span>Demander à SudrIA</span>';

  var lanceur = el('div', { class: 'chat-ia-lanceur' });
  /* Onde de voix animée (barres d'égaliseur) à la place d'une icône de micro. */
  var ONDE_VOIX = '<span class="sudria-barres" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
  var ICONE_ONDE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var boutonParler = el('button', { type: 'button', class: 'chat-ia-bouton-voix', 'aria-controls': 'chat-ia' });
  var ICONE_HP = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path class="ondes" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
  boutonParler.innerHTML = '<span class="sudria-lib">Parler à SudrIA</span>' +
    '<span class="sudria-orbe" aria-hidden="true"><span class="sudria-aurore"></span><span class="sudria-anneau"></span><span class="sudria-sphere"></span><span class="sudria-onde"></span><span class="sudria-onde sudria-onde--2"></span>' + ONDE_VOIX + '</span>';
  /* Reflet qui suit le pointeur : effet de sphère « vivante ». */
  boutonParler.addEventListener('pointermove', function (e) {
    var r = boutonParler.querySelector('.sudria-orbe').getBoundingClientRect();
    var x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2 + 60)));
    var y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2 + 60)));
    boutonParler.style.setProperty('--mx', (50 + x * 22).toFixed(1) + '%');
    boutonParler.style.setProperty('--my', (40 + y * 22).toFixed(1) + '%');
    boutonParler.style.setProperty('--rx', (-y * 10).toFixed(1) + 'deg');
    boutonParler.style.setProperty('--ry', (x * 10).toFixed(1) + 'deg');
  });
  boutonParler.addEventListener('pointerleave', function () { ['--mx', '--my', '--rx', '--ry'].forEach(function (v) { boutonParler.style.removeProperty(v); }); });
  lanceur.appendChild(bouton); lanceur.appendChild(boutonParler);
  var panneau = el('div', { id: 'chat-ia', class: 'chat-ia', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'chat-ia-titre', hidden: '' });
  panneau.innerHTML =
    '<div class="chat-ia-tete"><p class="chat-ia-titre" id="chat-ia-titre">SudrIA <span class="chat-ia-sous-titre">assistante ESME Executive Education</span></p>' +
    '<div class="chat-ia-tete-actions"><button type="button" class="chat-ia-appeler">' + ICONE_ONDE + '<span>Parler</span></button><button type="button" class="chat-ia-voix" aria-pressed="false" hidden>' + ICONE_HP + '<span class="sr-only">Lire les réponses à voix haute</span></button>' +
    '<button type="button" class="chat-ia-fermer" aria-label="Fermer SudrIA">×</button></div></div>' +
    '<p class="chat-ia-avertissement">Vous échangez avec SudrIA, une assistante IA. Ses réponses sont indicatives et ne remplacent pas un échange avec notre équipe. Si vous souhaitez être recontacté, SudrIA peut transmettre vos coordonnées à notre équipe, avec votre accord.</p>' +
    '<div class="chat-ia-appel" hidden><div class="chat-ia-orbe" aria-hidden="true"><span></span><span></span><span></span>' + ONDE_VOIX + '</div>' +
    '<p class="chat-ia-appel-etat" aria-live="polite"></p><p class="chat-ia-appel-texte"></p>' +
    '<div class="chat-ia-appel-actions"><button type="button" class="chat-ia-raccrocher">Raccrocher</button><button type="button" class="chat-ia-ecrire">Passer à l’écrit</button></div></div>' +
    '<form class="chat-ia-coord" hidden novalidate aria-labelledby="chat-ia-coord-titre"><p class="chat-ia-coord-titre" id="chat-ia-coord-titre">Vos coordonnées</p>' +
    '<p class="chat-ia-coord-aide">Saisissez-les ici : c’est plus fiable que la dictée. Champs obligatoires : nom, et e-mail ou téléphone.</p>' +
    '<div class="chat-ia-coord-grille">' +
    '<label>Prénom<input name="prenom" autocomplete="given-name" maxlength="80"></label>' +
    '<label>Nom *<input name="nom" autocomplete="family-name" maxlength="80" required aria-required="true"></label>' +
    '<label>E-mail<input name="email" type="email" autocomplete="email" maxlength="120" inputmode="email"></label>' +
    '<label>Téléphone<input name="telephone" type="tel" autocomplete="tel" maxlength="30" inputmode="tel"></label>' +
    '<label>Entreprise<input name="entreprise" autocomplete="organization" maxlength="120"></label>' +
    '<label>Fonction<input name="fonction" autocomplete="organization-title" maxlength="120"></label></div>' +
    '<label class="chat-ia-coord-accord"><input type="checkbox" name="accord" required aria-required="true"><span>J’accepte que ces informations soient transmises à l’équipe ESME Executive Education pour être recontacté(e). <a href="/confidentialite/" target="_blank" rel="noopener">Politique de confidentialité</a></span></label>' +
    '<p class="chat-ia-coord-erreur" role="alert"></p>' +
    '<div class="chat-ia-coord-actions"><button type="submit" class="chat-ia-envoyer">Valider</button><button type="button" class="chat-ia-ecrire chat-ia-coord-annuler">Annuler</button></div></form>' +
    '<div class="chat-ia-fil" role="log" aria-live="polite" aria-relevant="additions" tabindex="0" aria-label="Conversation"></div>' +
    '<form class="chat-ia-form"><label for="chat-ia-question" class="sr-only">Votre question</label>' +
    '<textarea id="chat-ia-question" rows="2" maxlength="1200" placeholder="Ex. : comment financer une formation ?" required></textarea>' +
    '<button type="button" class="chat-ia-micro" aria-pressed="false" hidden>' + ICONE_ONDE + '<span class="sr-only">Parler avec SudrIA (conversation vocale)</span></button>' +
    '<button type="submit" class="chat-ia-envoyer">Envoyer</button></form>' +
    '<p class="chat-ia-etat" hidden></p>' +
    '<p class="chat-ia-statut sr-only" aria-live="assertive"></p>' +
    '<p class="chat-ia-pied"><button type="button" class="chat-ia-effacer chat-ia-rappel">Être rappelé</button> · <a href="' + CONTACT + '">Écrire à un conseiller</a> · <button type="button" class="chat-ia-effacer">Effacer la conversation</button> · <label>Langue <select class="chat-ia-langue"></select></label></p>';

  var fil = panneau.querySelector('.chat-ia-fil');
  var form = panneau.querySelector('.chat-ia-form');
  var champ = panneau.querySelector('textarea');
  var envoyer = panneau.querySelector('.chat-ia-form .chat-ia-envoyer');
  var formCoord = panneau.querySelector('.chat-ia-coord');
  var coordErreur = panneau.querySelector('.chat-ia-coord-erreur');
  var enCours = false;
  var apresReponse = function () {}, modeVocal = function () { return false; };

  function bulle(role, texte, classe) {
    var b = el('div', { class: 'chat-ia-msg chat-ia-msg--' + role + (classe ? ' ' + classe : '') });
    b.appendChild(el('span', { class: 'sr-only' }, role === 'user' ? 'Vous : ' : 'SudrIA : '));
    if (role === 'assistant') b.appendChild(rendu(texte)); else b.appendChild(el('p', {}, texte));
    fil.appendChild(b);
    fil.scrollTop = fil.scrollHeight;
    return b;
  }
  function accueil() {
    fil.innerHTML = '';
    bulle('assistant', 'Bonjour, je suis SudrIA, l’assistante d’ESME Executive Education. Je peux vous renseigner sur nos formations, les modalités d’inscription, le financement ou l’accessibilité. Quelle est votre question ?');
    historique.forEach(function (m) { bulle(m.role, m.content); });
  }
  function sauver() { try { sessionStorage.setItem(CLE, JSON.stringify(historique.slice(-12))); } catch (e) {} }

  var declencheur = null; // bouton de la page qui a ouvert SudrIA (encart des fiches)
  function ouvrir() {
    if (!fil.childNodes.length) accueil();
    panneau.hidden = false; bouton.setAttribute('aria-expanded', 'true'); document.body.classList.add('chat-ia-ouvert');
    if (!panneau.classList.contains('chat-ia--appel')) champ.focus();
  }
  function fermer() {
    arreterVoix();
    panneau.hidden = true; bouton.setAttribute('aria-expanded', 'false'); document.body.classList.remove('chat-ia-ouvert');
    (declencheur && declencheur.offsetParent ? declencheur : bouton).focus(); declencheur = null;
  }

  bouton.addEventListener('click', function () { panneau.hidden ? ouvrir() : fermer(); });
  panneau.querySelector('.chat-ia-fermer').addEventListener('click', fermer);
  panneau.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } });
  panneau.querySelector('.chat-ia-effacer').addEventListener('click', function () { historique = []; sauver(); accueil(); champ.focus(); });
  champ.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true })); } });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var question = champ.value.trim();
    if (!question || enCours) return;
    enCours = true; envoyer.disabled = true; champ.value = '';
    arreterLecture();
    bulle('user', question);
    historique.push({ role: 'user', content: question });
    var attente = bulle('assistant', 'Je recherche la réponse…', 'chat-ia-attente');
    fil.setAttribute('aria-busy', 'true');

    fetch('/api/chat/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: historique, mode: modeVocal() ? 'voix' : 'texte' }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, statut: r.status, d: d }; }); })
      .then(function (r) {
        attente.remove();
        if (r.ok && r.d.reponse) {
          historique.push({ role: 'assistant', content: r.d.reponse });
          bulle('assistant', r.d.reponse);
          if (r.d.formulaire) { afficherCoord(); apresReponse(r.d.reponse, true); }
          else apresReponse(r.d.reponse);
        } else {
          historique.pop();
          var msg = r.statut === 503 || r.statut === 404
            ? 'SudrIA n’est pas encore disponible. Notre équipe vous répond via le formulaire de contact : ' + location.origin + CONTACT + ' ou à executive-education@esme.fr.'
            : (r.d.erreur || 'SudrIA ne répond pas pour le moment.') + ' Vous pouvez aussi nous écrire : executive-education@esme.fr.';
          bulle('assistant', msg, 'chat-ia-erreur');
          apresReponse(null);
        }
      })
      .catch(function () {
        attente.remove(); historique.pop();
        bulle('assistant', 'La connexion a échoué. Vérifiez votre réseau ou écrivez-nous : executive-education@esme.fr.', 'chat-ia-erreur');
      })
      .then(function () { sauver(); enCours = false; envoyer.disabled = false; fil.removeAttribute('aria-busy'); if (!modeVocal()) champ.focus(); });
  });

  /* ===== Voix (gratuite) : reconnaissance et synthèse vocales du navigateur =====
     Bouton micro = conversation mains libres : SudrIA écoute, répond à voix haute, puis réécoute. */
  var statut = panneau.querySelector('.chat-ia-statut');
  var etat = panneau.querySelector('.chat-ia-etat');
  var btnVoix = panneau.querySelector('.chat-ia-voix');
  var btnMicro = panneau.querySelector('.chat-ia-micro');
  var choixLangue = panneau.querySelector('.chat-ia-langue');
  var vueAppel = panneau.querySelector('.chat-ia-appel');
  var appelEtat = panneau.querySelector('.chat-ia-appel-etat');
  var appelTexte = panneau.querySelector('.chat-ia-appel-texte');
  var btnAppeler = panneau.querySelector('.chat-ia-appeler');
  var synthese = window.speechSynthesis;
  var Reco = window.SpeechRecognition || window.webkitSpeechRecognition;
  var minuteurSilence = null, minuteurMax = null;
  var lectureActive = false, conversation = false, reco = null, ecoute = false, silences = 0, enLecture = false;
  try { lectureActive = sessionStorage.getItem(CLE + '-voix') === '1'; } catch (e) {}

  var LANGUES = [['fr-FR', 'Français'], ['en-GB', 'English'], ['es-ES', 'Español'], ['de-DE', 'Deutsch'], ['it-IT', 'Italiano'], ['pt-PT', 'Português'], ['nl-NL', 'Nederlands'], ['ar-SA', 'العربية'], ['zh-CN', '中文']];
  LANGUES.forEach(function (l) { var o = el('option', { value: l[0], lang: l[0] }, l[1]); choixLangue.appendChild(o); });
  var langue = 'fr-FR';
  try { langue = sessionStorage.getItem(CLE + '-langue') || ''; } catch (e) {}
  if (!langue) langue = 'fr-FR';
  choixLangue.value = langue;
  choixLangue.addEventListener('change', function () {
    langue = choixLangue.value;
    try { sessionStorage.setItem(CLE + '-langue', langue); } catch (e) {}
    if (reco) reco.lang = langue;
  });

  function annoncer(t) { statut.textContent = ''; setTimeout(function () { statut.textContent = t; }, 50); }
  function afficherEtat(code, texte) {
    panneau.setAttribute('data-etat', code || '');
    etat.hidden = !code; etat.textContent = texte || '';
    if (code && appelEtat) appelEtat.textContent = texte || '';
  }
  /* Choix de la voix : la plus naturelle disponible pour la langue (voix « Natural », « Online », « Google », « Premium »…). */
  function choisirVoix(lang) {
    var court = lang.slice(0, 2).toLowerCase();
    var v = synthese.getVoices().filter(function (x) { return (x.lang || '').replace('_', '-').toLowerCase().indexOf(court) === 0; });
    function score(x) {
      var n = x.name || '', s = 0;
      if (/natural|neural|online/i.test(n)) s += 6;
      if (/premium|enhanced|siri/i.test(n)) s += 5;
      if (/google/i.test(n)) s += 4;
      if ((x.lang || '').replace('_', '-').toLowerCase() === lang.toLowerCase()) s += 2;
      if (/denise|vivienne|eloise|amélie|amelie|audrey|marie|céline|celine|julie|léa|aurelie|sonia|libby|ava|elvira|katja|elsa|francisca|fenna|zariyah|xiaoxiao/i.test(n)) s += 2;
      /* SudrIA est une voix féminine ; on écarte les voix compactes et les voix « fantaisie » de macOS. */
      if (/thomas|henri|paul|daniel|nicolas|r[ée]my|alain|claude|jacques|guy|lucien|male|homme/i.test(n)) s -= 2;
      if (/compact|eloquence|grandma|grandpa|bad news|bahh|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|fred|junior|ralph|kathy|rocko|shelley|sandy|reed|flo/i.test(n)) s -= 8;
      if (x.localService === false) s += 1;
      return s;
    }
    v.sort(function (a, b) { return score(b) - score(a); });
    return v[0] || null;
  }
  /* Prononciation : sigles épelés, abréviations développées, nom de l'assistante lu comme un mot. */
  var PRONONCIATION = [
    [/([A-Za-zÀ-ÿ])\s*\/\s*(?=[A-Za-zÀ-ÿ])/g, '$1 ou '], 
    [/\bSudrIA\b/g, 'Sudria'], [/\bOPCO\b/g, 'Opco'], [/\bCPF\b/g, 'C.P.F.'], [/\bPOEI\b/g, 'P.O.E.I.'], [/\bFNE\b/g, 'F.N.E.'],
    [/\bIA\b/g, 'I.A.'], [/\bRH\b/g, 'R.H.'], [/\bPME\b/g, 'P.M.E.'], [/\bTPE\b/g, 'T.P.E.'], [/\bETI\b/g, 'E.T.I.'],
    [/\bHT\b/g, 'hors taxes'], [/\bTTC\b/g, 'toutes taxes comprises'], [/\bintra\b/gi, 'intra'], [/\binter\b/gi, 'inter'],
    [/(\d)\s?h\b/g, '$1 heures'], [/(\d)\s?€/g, '$1 euros'], [/\bn°\s?/gi, 'numéro '], [/\bex\.\s/gi, 'par exemple '],
    [/\s[–—]\s/g, ', ']
  ];
  function prononcer(p) {
    if (!/^fr/i.test(langue)) return p.replace(/\bSudrIA\b/g, 'Sudria');
    PRONONCIATION.forEach(function (r) { p = p.replace(r[0], r[1]); });
    return p;
  }
  function pourLecture(t) {
    return t.replace(/\*\*/g, '').replace(/https?:\/\/\S+/g, '').replace(/\s*\n\s*(?=\n|$)/g, '')
      .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, function (m) { return m.replace('@', ' arobase ').replace(/\./g, ' point '); })
      .replace(/^\s*[-*•]\s+/gm, '').replace(/\s{2,}/g, ' ').trim();
  }
  /* Lecture par phrases : évite la coupure des longues lectures dans certains navigateurs. */
  function lire(t, ensuite) {
    if (!synthese || !lectureActive) { if (ensuite) ensuite(); return; }
    synthese.cancel();
    var phrases = (pourLecture(t).match(/[^.!?…]+[.!?…]*/g) || []).map(function (p) { return p.trim(); }).filter(Boolean);
    var voix = choisirVoix(langue), i = 0;
    var naturelle = voix && /natural|neural|online|premium|enhanced|siri|google/i.test(voix.name || '');
    enLecture = true; btnVoix.classList.add('parle');
    if (conversation) afficherEtat('parle', 'SudrIA vous répond…');
    function fin() { enLecture = false; btnVoix.classList.remove('parle'); if (ensuite) ensuite(); }
    function suivante() {
      if (!enLecture) return;
      if (i >= phrases.length) { fin(); return; }
      if (conversation) appelTexte.textContent = phrases[i];
      var phrase = phrases[i++];
      var u = new SpeechSynthesisUtterance(prononcer(phrase));
      /* Débit posé ; les voix de base, plus métalliques, gagnent à être un peu ralenties. */
      u.lang = langue; if (voix) u.voice = voix; u.rate = naturelle ? 0.98 : 0.93; u.pitch = 1.03;
      /* Courte respiration entre les phrases, un peu plus longue après une question. */
      u.onend = function () { setTimeout(suivante, /[?]$/.test(phrase) ? 320 : 200); };
      u.onerror = function () { fin(); };
      synthese.speak(u);
    }
    suivante();
  }
  function arreterLecture() { enLecture = false; if (synthese) synthese.cancel(); btnVoix.classList.remove('parle'); }
  function arreterVoix() { arreterLecture(); arreterConversation(); }

  if (synthese && window.SpeechSynthesisUtterance) {
    btnVoix.hidden = false;
    btnVoix.setAttribute('aria-pressed', String(lectureActive));
    btnVoix.addEventListener('click', function () {
      lectureActive = !lectureActive;
      btnVoix.setAttribute('aria-pressed', String(lectureActive));
      try { sessionStorage.setItem(CLE + '-voix', lectureActive ? '1' : '0'); } catch (e) {}
      if (!lectureActive) arreterLecture();
      annoncer(lectureActive ? 'Lecture à voix haute activée.' : 'Lecture à voix haute désactivée.');
    });
    if (synthese.onvoiceschanged !== undefined) synthese.onvoiceschanged = function () {};
    synthese.getVoices();
  }

  function ecouter() {
    if (!conversation || ecoute || enCours || enLecture || !formCoord.hidden) return;
    champ.value = '';
    try { reco.lang = langue; reco.start(); } catch (e) {}
  }
  function montrerAppel(oui) {
    vueAppel.hidden = !oui;
    panneau.classList.toggle('chat-ia--appel', oui);
    btnAppeler.setAttribute('aria-pressed', String(oui));
  }
  function demarrerConversation() {
    arreterLecture();
    montrerAppel(true);
    panneau.querySelector('.chat-ia-raccrocher').focus();
    if (!Reco) {
      afficherEtat('indisponible', 'Conversation vocale indisponible');
      appelEtat.textContent = 'La conversation vocale n’est pas disponible sur ce navigateur.';
      appelTexte.textContent = 'Utilisez Chrome, Edge ou Safari, ou écrivez votre question.';
      return;
    }
    conversation = true; silences = 0;
    if (synthese) { lectureActive = true; btnVoix.setAttribute('aria-pressed', 'true'); }
    btnMicro.setAttribute('aria-pressed', 'true'); btnMicro.classList.add('ecoute');
    panneau.classList.add('chat-ia--conversation');
    appelTexte.textContent = '';
    /* Salutation prononcée tout de suite (le clic autorise la voix, notamment sur iPhone), puis écoute. */
    var salut = /^en/.test(langue) ? (historique.length ? 'I am listening.' : 'Hello, I am SudrIA, the ESME Executive Education assistant. How can I help you?')
      : (historique.length ? 'Je vous écoute.' : 'Bonjour, je suis SudrIA, l’assistante d’ESME Executive Education. Que puis-je faire pour vous ?');
    if (synthese && window.SpeechSynthesisUtterance) lire(salut, function () { if (conversation) setTimeout(ecouter, 200); });
    else { afficherEtat('ecoute', 'Je vous écoute… parlez maintenant.'); ecouter(); }
  }
  function arreterConversation() {
    montrerAppel(false);
    if (!conversation) { afficherEtat('', ''); return; }
    conversation = false;
    btnMicro.setAttribute('aria-pressed', 'false'); btnMicro.classList.remove('ecoute');
    panneau.classList.remove('chat-ia--conversation');
    afficherEtat('', '');
    if (reco && ecoute) { try { reco.abort(); } catch (e) {} }
  }
  function raccrocher() { arreterLecture(); arreterConversation(); annoncer('Conversation vocale terminée.'); champ.focus(); }
  panneau.querySelector('.chat-ia-raccrocher').addEventListener('click', raccrocher);
  panneau.querySelector('.chat-ia-ecrire').addEventListener('click', raccrocher);
  btnAppeler.addEventListener('click', function () { if (panneau.classList.contains('chat-ia--appel')) raccrocher(); else demarrerConversation(); });
  boutonParler.addEventListener('click', function () { ouvrir(); demarrerConversation(); });
  /* Boutons SudrIA intégrés à la page (encart des fiches programme, où le lanceur flottant est masqué) */
  Array.prototype.forEach.call(document.querySelectorAll('.encart-sudria[hidden]'), function (b) { b.hidden = false; });
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-sudria]') : null;
    if (!t) return;
    e.preventDefault(); declencheur = t; ouvrir();
    if (t.getAttribute('data-sudria') === 'voix') demarrerConversation();
  });
  /* Appelé par l'envoi d'un message une fois la réponse affichée. */
  apresReponse = function (texte, sansEcoute) {
    if (texte) lire(texte, function () { if (conversation && !sansEcoute) setTimeout(ecouter, 250); });
    else if (conversation) setTimeout(ecouter, 250);
  };
  modeVocal = function () { return conversation; };

  if (Reco) {
    reco = new Reco();
    reco.lang = langue; reco.interimResults = true; reco.continuous = true; reco.maxAlternatives = 1;
    btnMicro.hidden = false;
    reco.onstart = function () {
      clearTimeout(minuteurMax);
      minuteurMax = setTimeout(function () { try { reco.stop(); } catch (err) {} }, champ.value ? 30000 : 9000);
      ecoute = true; afficherEtat('ecoute', 'Je vous écoute… parlez maintenant.'); };
    reco.onresult = function (e) {
      var t = '';
      for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      champ.value = t;
      /* Écoute patiente : on attend 1,8 s sans nouveau mot avant de considérer que la personne a fini. */
      clearTimeout(minuteurSilence);
      minuteurSilence = setTimeout(function () { try { reco.stop(); } catch (err) {} }, 1800);
      appelTexte.textContent = '« ' + t + ' »';
    };
    reco.onerror = function (e) {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') {
        arreterConversation();
        annoncer('Micro non disponible ou non autorisé. Vous pouvez écrire votre question.');
        bulle('assistant', 'Je n’ai pas accès à votre micro. Autorisez-le dans votre navigateur, ou écrivez votre question.', 'chat-ia-erreur');
      }
    };
    reco.onend = function () {
      ecoute = false; clearTimeout(minuteurSilence); clearTimeout(minuteurMax);
      if (!conversation) { afficherEtat('', ''); return; }
      if (champ.value.trim()) {
        silences = 0;
        afficherEtat('reflechit', 'SudrIA réfléchit…');
        form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true }));
      } else if (++silences >= 3) {
        arreterConversation();
        annoncer('Conversation vocale en pause.');
        afficherEtat('pause', 'Conversation en pause : touchez « Parler » pour reprendre.');
        appelEtat.textContent = 'Je ne vous entends plus. La conversation est en pause.';
      } else setTimeout(ecouter, 200);
    };
    btnMicro.addEventListener('click', function () {
      if (conversation) raccrocher();
      else demarrerConversation();
    });
  }

  /* ===== Formulaire de coordonnées (saisie fiable, au lieu de la dictée) ===== */
  function afficherCoord() {
    formCoord.hidden = false; panneau.classList.add('chat-ia--coord');
    if (reco && ecoute) { try { reco.abort(); } catch (e) {} }
    setTimeout(function () { (formCoord.querySelector('[name="prenom"]')).focus(); }, 50);
  }
  function masquerCoord() { formCoord.hidden = true; panneau.classList.remove('chat-ia--coord'); coordErreur.textContent = ''; }
  panneau.querySelector('.chat-ia-rappel').addEventListener('click', function () { if (panneau.classList.contains('chat-ia--appel')) arreterConversation(); afficherCoord(); });
  panneau.querySelector('.chat-ia-coord-annuler').addEventListener('click', function () {
    masquerCoord();
    if (conversation) setTimeout(ecouter, 200); else champ.focus();
  });
  formCoord.addEventListener('input', function () { coordErreur.textContent = ''; });
  formCoord.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (n) { return formCoord.elements[n].value.trim(); };
    var mail = v('email'), tel = v('telephone'), erreurs = [];
    if (!v('nom')) erreurs.push('indiquez votre nom');
    if (!mail && !tel) erreurs.push('indiquez un e-mail ou un téléphone');
    if (mail && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail)) erreurs.push('vérifiez l’adresse e-mail');
    if (tel && tel.replace(/\D/g, '').length < 9) erreurs.push('vérifiez le numéro de téléphone');
    if (!formCoord.elements.accord.checked) erreurs.push('cochez la case d’accord');
    if (erreurs.length) { coordErreur.textContent = 'Pour continuer : ' + erreurs.join(', ') + '.'; return; }
    var lignes = ['[Formulaire de coordonnées]'];
    [['prenom', 'Prénom'], ['nom', 'Nom'], ['email', 'E-mail'], ['telephone', 'Téléphone'], ['entreprise', 'Entreprise'], ['fonction', 'Fonction']].forEach(function (c) { if (v(c[0])) lignes.push(c[1] + ' : ' + v(c[0])); });
    lignes.push('Accord : oui, j’accepte que ces informations soient transmises à l’équipe ESME Executive Education pour être recontacté(e).');
    masquerCoord(); formCoord.reset();
    champ.value = lignes.join('\n');
    if (conversation) afficherEtat('reflechit', 'SudrIA enregistre vos coordonnées…');
    form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true }));
  });

  document.body.appendChild(lanceur);
  document.body.appendChild(panneau);
})();
