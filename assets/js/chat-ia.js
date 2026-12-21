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

  var panneau = el('div', { id: 'chat-ia', class: 'chat-ia', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'chat-ia-titre', hidden: '' });
  panneau.innerHTML =
    '<div class="chat-ia-tete"><p class="chat-ia-titre" id="chat-ia-titre">SudrIA <span class="chat-ia-sous-titre">assistant ESME Executive Education</span></p>' +
    '<button type="button" class="chat-ia-fermer" aria-label="Fermer SudrIA">×</button></div>' +
    '<p class="chat-ia-avertissement">Vous échangez avec SudrIA, un assistant IA. Ses réponses sont indicatives et ne remplacent pas un échange avec notre équipe. N’indiquez pas de données personnelles.</p>' +
    '<div class="chat-ia-fil" role="log" aria-live="polite" aria-relevant="additions" tabindex="0" aria-label="Conversation"></div>' +
    '<form class="chat-ia-form"><label for="chat-ia-question" class="sr-only">Votre question</label>' +
    '<textarea id="chat-ia-question" rows="2" maxlength="1200" placeholder="Ex. : comment financer une formation ?" required></textarea>' +
    '<button type="submit" class="chat-ia-envoyer">Envoyer</button></form>' +
    '<p class="chat-ia-pied"><a href="' + CONTACT + '">Écrire à un conseiller</a> · <button type="button" class="chat-ia-effacer">Effacer la conversation</button></p>';

  var fil = panneau.querySelector('.chat-ia-fil');
  var form = panneau.querySelector('form');
  var champ = panneau.querySelector('textarea');
  var envoyer = panneau.querySelector('.chat-ia-envoyer');
  var enCours = false;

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
    bulle('assistant', 'Bonjour, je suis SudrIA, l’assistant d’ESME Executive Education. Je peux vous renseigner sur nos formations, les modalités d’inscription, le financement ou l’accessibilité. Quelle est votre question ?');
    historique.forEach(function (m) { bulle(m.role, m.content); });
  }
  function sauver() { try { sessionStorage.setItem(CLE, JSON.stringify(historique.slice(-12))); } catch (e) {} }

  function ouvrir() {
    if (!fil.childNodes.length) accueil();
    panneau.hidden = false; bouton.setAttribute('aria-expanded', 'true'); document.body.classList.add('chat-ia-ouvert');
    champ.focus();
  }
  function fermer() {
    panneau.hidden = true; bouton.setAttribute('aria-expanded', 'false'); document.body.classList.remove('chat-ia-ouvert');
    bouton.focus();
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
    bulle('user', question);
    historique.push({ role: 'user', content: question });
    var attente = bulle('assistant', 'Je recherche la réponse…', 'chat-ia-attente');
    fil.setAttribute('aria-busy', 'true');

    fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: historique }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, statut: r.status, d: d }; }); })
      .then(function (r) {
        attente.remove();
        if (r.ok && r.d.reponse) {
          historique.push({ role: 'assistant', content: r.d.reponse });
          bulle('assistant', r.d.reponse);
        } else {
          historique.pop();
          var msg = r.statut === 503 || r.statut === 404
            ? 'SudrIA n’est pas encore disponible. Notre équipe vous répond via le formulaire de contact : ' + location.origin + CONTACT + ' ou à executive-education@esme.fr.'
            : (r.d.erreur || 'SudrIA ne répond pas pour le moment.') + ' Vous pouvez aussi nous écrire : executive-education@esme.fr.';
          bulle('assistant', msg, 'chat-ia-erreur');
        }
      })
      .catch(function () {
        attente.remove(); historique.pop();
        bulle('assistant', 'La connexion a échoué. Vérifiez votre réseau ou écrivez-nous : executive-education@esme.fr.', 'chat-ia-erreur');
      })
      .then(function () { sauver(); enCours = false; envoyer.disabled = false; fil.removeAttribute('aria-busy'); champ.focus(); });
  });

  document.body.appendChild(bouton);
  document.body.appendChild(panneau);
})();
