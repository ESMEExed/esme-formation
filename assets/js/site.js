/* ESME Executive Education – scripts communs (sans dépendance) */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const normaliser = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const json = id => { const el = document.getElementById(id); return el ? JSON.parse(el.textContent) : null; };
  window.ESME = { $, $$, normaliser, json };

  /* ---------- Haut de l'accueil : remplit l'écran sous l'en-tête, sans bande blanche ---------- */
  const heroPlein = $('.hero--plein');
  if (heroPlein) {
    const caler = () => document.documentElement.style.setProperty('--haut-avant-hero', Math.max(0, heroPlein.getBoundingClientRect().top + window.scrollY) + 'px');
    caler(); window.addEventListener('resize', caler); window.addEventListener('load', caler);
  }

  /* ---------- Navigation ---------- */
  const nav = $('.nav-principale');
  const boutonMenu = $('.bouton-menu[aria-controls]');
  const voile = $('.voile');
  const fermerSousMenus = sauf => $$('.nav-principale .nav-lien[aria-expanded]').forEach(b => {
    if (b !== sauf) { b.setAttribute('aria-expanded', 'false'); const m = document.getElementById(b.getAttribute('aria-controls')); if (m) m.hidden = true; }
  });
  /* Menu Formations : chaque domaine déroule ses sous-domaines (clic sur la flèche, ou survol au bureau). */
  const deplier = (b, ouvrir) => {
    if (ouvrir) $$('.sm-deplier[aria-expanded="true"]').forEach(x => { if (x !== b) deplier(x, false); });
    b.setAttribute('aria-expanded', String(ouvrir));
    document.getElementById(b.getAttribute('aria-controls')).hidden = !ouvrir;
  };
  $$('.sm-deplier').forEach(b => {
    const survol = () => matchMedia('(min-width: 1121px) and (hover: hover)').matches;
    /* Souris sur bureau : le survol ouvre déjà, le clic garde ouvert. Clavier et tactile : le clic ouvre ou ferme. */
    b.addEventListener('click', e => { e.stopPropagation(); deplier(b, e.detail > 0 && survol() ? true : b.getAttribute('aria-expanded') !== 'true'); });
    b.closest('.sm-domaine').addEventListener('mouseenter', () => { if (survol()) deplier(b, true); });
  });
  $$('.nav-principale .nav-lien[aria-controls]').forEach(b => {
    b.addEventListener('click', () => {
      const ouvert = b.getAttribute('aria-expanded') === 'true';
      fermerSousMenus(b);
      b.setAttribute('aria-expanded', String(!ouvert));
      document.getElementById(b.getAttribute('aria-controls')).hidden = ouvert;
    });
  });
  document.addEventListener('click', e => { if (nav && !nav.contains(e.target)) fermerSousMenus(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const ouvert = $('.nav-principale .nav-lien[aria-expanded="true"]');
    if (ouvert) { fermerSousMenus(); ouvert.focus(); }
    else if (nav && nav.classList.contains('ouvert')) basculerMenu(false);
  });
  function basculerMenu(ouvrir) {
    nav.classList.toggle('ouvert', ouvrir);
    boutonMenu.setAttribute('aria-expanded', String(ouvrir));
    voile.hidden = !ouvrir;
    document.body.style.overflow = ouvrir ? 'hidden' : '';
    requestAnimationFrame(() => (ouvrir ? $('.fermer-menu') : boutonMenu).focus());
  }
  if (boutonMenu) {
    boutonMenu.addEventListener('click', () => basculerMenu(true));
    $('.fermer-menu').addEventListener('click', () => basculerMenu(false));
    voile.addEventListener('click', () => basculerMenu(false));
    nav.addEventListener('keydown', e => { // piège du focus dans le menu mobile
      if (e.key !== 'Tab' || !nav.classList.contains('ouvert')) return;
      const f = $$('a, button', nav).filter(el => el.offsetParent !== null);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
  }

  /* ---------- Recherche de l'en-tête : panneau ouvert par l'icône loupe ---------- */
  const boutonRecherche = $('.bouton-recherche');
  const panneauRecherche = $('#panneau-recherche');
  if (boutonRecherche && panneauRecherche) {
    const basculerRecherche = ouvrir => {
      panneauRecherche.hidden = !ouvrir;
      boutonRecherche.setAttribute('aria-expanded', String(ouvrir));
      if (ouvrir) $('input', panneauRecherche).focus();
    };
    boutonRecherche.addEventListener('click', () => basculerRecherche(panneauRecherche.hidden));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panneauRecherche.hidden) { basculerRecherche(false); boutonRecherche.focus(); } });
    document.addEventListener('click', e => { if (!panneauRecherche.hidden && !panneauRecherche.contains(e.target) && !boutonRecherche.contains(e.target)) basculerRecherche(false); });
  }

  /* ---------- Recherche avec suggestions ---------- */
  const index = json('index-formations') || [];
  $$('form.recherche').forEach(form => {
    const input = $('input', form), liste = $('.suggestions', form);
    let actif = -1;
    const afficher = () => {
      const q = normaliser(input.value.trim());
      actif = -1;
      if (q.length < 2) { liste.hidden = true; input.setAttribute('aria-expanded', 'false'); return; }
      const mots = q.split(/\s+/);
      const res = index.filter(f => mots.every(m => f.cle.includes(m))).slice(0, 8);
      liste.innerHTML = res.length
        ? res.map((f, i) => `<li role="option" id="${input.id}-s${i}"><a href="${f.url}"><span class="ref">${f.ref}</span>${f.titre}</a></li>`).join('')
        : '<li role="option" aria-disabled="true" style="padding:.6rem .7rem">Aucune formation ne correspond. Essayez un autre mot ou <a href="' + form.dataset.contact + '">contactez-nous</a>.</li>';
      liste.hidden = false; input.setAttribute('aria-expanded', 'true');
      const statut = $('.statut-recherche', form); if (statut) statut.textContent = res.length + ' formation(s) proposée(s)';
    };
    input.addEventListener('input', afficher);
    input.addEventListener('keydown', e => {
      const liens = $$('a', liste);
      if (liste.hidden || !liens.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        actif = (actif + (e.key === 'ArrowDown' ? 1 : -1) + liens.length) % liens.length;
        liens.forEach((a, i) => a.classList.toggle('actif', i === actif));
        input.setAttribute('aria-activedescendant', input.id + '-s' + actif);
      } else if (e.key === 'Enter' && actif >= 0) { e.preventDefault(); location.href = liens[actif].href; }
      else if (e.key === 'Escape') { liste.hidden = true; input.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('click', e => { if (!form.contains(e.target)) liste.hidden = true; });
  });

  /* ---------- Dialogues (devis, inscription) ---------- */
  $$('[data-ouvrir]').forEach(b => b.addEventListener('click', () => {
    const d = document.getElementById(b.dataset.ouvrir);
    if (!d) return;
    if (b.dataset.session) { const s = $('select[name="session"]', d); if (s) s.value = b.dataset.session; }
    d.showModal();
  }));
  $$('dialog .fermer').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));

  /* ---------- Formulaires ----------
     Aucun formulaire n'est relié à un CRM pour l'instant (window.ESME_CRM_ENDPOINT vide).
     Pour les relier : renseigner l'URL dans assets/js/config.js ; les données partent en JSON (POST). */
  $$('form[data-formulaire]').forEach(form => {
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      $$('.erreur-champ', form).forEach(el => el.remove());
      $$('[aria-invalid]', form).forEach(el => el.removeAttribute('aria-invalid'));
      let premier = null;
      $$('input, select, textarea', form).forEach(ch => {
        if (ch.closest('.hp') || ch.checkValidity()) return;
        ch.setAttribute('aria-invalid', 'true');
        const msg = document.createElement('p');
        msg.className = 'erreur-champ'; msg.id = ch.id + '-erreur';
        msg.textContent = ch.type === 'checkbox' ? 'Merci de cocher cette case pour continuer.'
          : ch.type === 'email' && ch.value ? 'Adresse e-mail invalide (exemple : nom@entreprise.fr).'
          : 'Ce champ est obligatoire.';
        ch.setAttribute('aria-describedby', [ch.getAttribute('aria-describedby'), msg.id].filter(Boolean).join(' '));
        (ch.closest('.case') || ch.closest('.champ') || ch.parentNode).appendChild(msg);
        premier = premier || ch;
      });
      if (premier) { premier.focus(); return; }
      if ($('.hp input', form) && $('.hp input', form).value) return; // robot
      const donnees = Object.fromEntries(new FormData(form).entries());
      donnees.formulaire = form.dataset.formulaire; donnees.page = location.pathname; donnees.date = new Date().toISOString();
      const sortie = $('.message-envoi', form);
      const endpoint = window.ESME_CRM_ENDPOINT;
      if (!endpoint) {
        sortie.innerHTML = '<strong>Ce formulaire n’est pas encore relié à notre outil de gestion : votre demande n’a pas été transmise.</strong> ' +
          'Écrivez-nous à <a href="mailto:executive-education@esme.fr">executive-education@esme.fr</a> ou appelez le <a href="tel:+33156206204">01 56 20 62 04</a>.';
        sortie.hidden = false; sortie.setAttribute('tabindex', '-1'); sortie.focus();
        console.info('[Formulaire non relié]', donnees);
        return;
      }
      try {
        const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(donnees) });
        if (!r.ok) throw new Error(r.status);
        sortie.textContent = 'Merci, votre demande a bien été envoyée. Nous vous répondons sous [À COMPLÉTER : délai de réponse].';
        form.reset();
      } catch (err) {
        sortie.innerHTML = 'L’envoi a échoué. Écrivez-nous à <a href="mailto:executive-education@esme.fr">executive-education@esme.fr</a>.';
      }
      sortie.hidden = false; sortie.setAttribute('tabindex', '-1'); sortie.focus();
    });
  });

  /* ---------- Filtres (pages domaine et catalogue) ---------- */
  const zone = $('[data-filtres]');
  if (zone) {
    const cartes = $$('[data-formation]');
    const compte = $('.resultats-compte');
    const vide = $('.aucun-resultat');
    let trier = () => false;
    const appliquer = () => {
      const v = Object.fromEntries($$('select, input', zone).map(c => [c.name, normaliser(c.value)]));
      let n = 0;
      cartes.forEach(c => {
        const d = c.dataset;
        const ok = (!v.q || v.q.split(/\s+/).every(m => normaliser(d.cle).includes(m)))
          && (!v.domaine || d.domaine === v.domaine)
          && (!v.sous || normaliser(d.sous) === v.sous)
          && (!v.modalite || normaliser(d.modalites).includes(v.modalite))
          && (!v.ville || normaliser(d.villes).includes(v.ville))
          && (!v.mois || d.mois.split(' ').includes(v.mois))
          && (!v.duree || d.duree === v.duree)
          && (!v.niveau || normaliser(d.niveau) === v.niveau)
          && (!v.dispositif || d.dispositifs.split(' ').includes(v.dispositif));
        c.hidden = !ok; if (ok) n++;
      });
      const [un, plusieurs] = (zone.dataset.unite || 'formation|formations').split('|');
      compte.textContent = n + ' ' + (n > 1 ? plusieurs : un) + ' sur ' + cartes.length;
      vide.hidden = n !== 0;
      const trie = trier();
      $$('[data-groupe-sous]').forEach(g => { g.hidden = trie || !$$('[data-formation]', g).some(c => !c.hidden); });
    };
    /* Tri : hors regroupement par défaut, toutes les cartes passent dans une seule grille triée. */
    const triSel = $('[name="tri"]', zone);
    if (triSel) {
      const origine = cartes.map(c => [c, c.parentNode, c.nextSibling]);
      const groupes = $$('[data-groupe-sous]');
      const bloc = document.createElement('section');
      bloc.className = 'liste-triee'; bloc.hidden = true; bloc.setAttribute('aria-labelledby', 'titre-liste-triee');
      bloc.innerHTML = '<h2 class="sr-only" id="titre-liste-triee">Formations triées</h2><div class="grille grille--3"></div>';
      const liste = bloc.lastChild;
      (groupes[0] || cartes[0]).parentNode.insertBefore(bloc, groupes[0] || cartes[0]);
      const num = (c, k) => c.dataset[k] === '' ? null : Number(c.dataset[k]);
      const cmp = {
        titre: (a, b) => a.dataset.titre.localeCompare(b.dataset.titre, 'fr'),
        date: (a, b) => (a.dataset.date || '9999').localeCompare(b.dataset.date || '9999'),
        'duree-asc': (a, b) => num(a, 'heures') - num(b, 'heures'),
        'duree-desc': (a, b) => num(b, 'heures') - num(a, 'heures'),
        'prix-asc': (a, b) => (num(a, 'prix') ?? Infinity) - (num(b, 'prix') ?? Infinity),
        'prix-desc': (a, b) => (num(b, 'prix') ?? -1) - (num(a, 'prix') ?? -1),
      };
      trier = () => {
        const t = triSel.value;
        if (!cmp[t]) { origine.slice().reverse().forEach(([c, p, n]) => p.insertBefore(c, n && n.parentNode === p ? n : null)); bloc.hidden = true; return false; }
        cartes.slice().sort((a, b) => cmp[t](a, b) || a.dataset.titre.localeCompare(b.dataset.titre, 'fr')).forEach(c => liste.appendChild(c));
        bloc.hidden = false; return true;
      };
    }
    // Préremplissage depuis l'URL (?q=, ?domaine=, ?ville=…)
    new URLSearchParams(location.search).forEach((val, cle) => { const c = $(`[name="${cle}"]`, zone); if (c) c.value = val; });
    $$('select, input', zone).forEach(c => c.addEventListener('input', appliquer));
    const reinit = $('[data-reinitialiser]', zone);
    if (reinit) reinit.addEventListener('click', () => { $$('select, input', zone).forEach(c => c.value = ''); appliquer(); });
    appliquer();
  }
})();

/* ---------- Animations : apparition au défilement, inclinaison 3D, compteurs ----------
   Désactivées si l'utilisateur a demandé moins de mouvement. */
(function () {
  'use strict';
  if (!window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  document.documentElement.classList.add('anime');

  // Apparition progressive des blocs
  const cibles = $$('main .entete-section, main .section > .conteneur > h2, main .section > .conteneur > .surtitre, main .carte, main .session, main .fait, main .etapes-courtes, main .faq details');
  const obs = new IntersectionObserver(entrees => entrees.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  cibles.forEach(el => {
    const freres = Array.from(el.parentElement.children).filter(x => cibles.includes(x));
    el.style.setProperty('--delai', Math.min(freres.indexOf(el), 6) * 0.08 + 's');
    el.classList.add('revele'); obs.observe(el);
  });
  // Sécurité : tout afficher si l'observateur ne s'est pas déclenché (impression, ancre…)
  window.addEventListener('beforeprint', () => cibles.forEach(el => el.classList.add('visible')));

  // Inclinaison 3D au survol (souris uniquement)
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }

  // Compteurs des chiffres clés : la valeur finale reste lue par les lecteurs d'écran
  $$('[data-compteurs] .valeur').forEach(v => {
    const texte = v.textContent.trim();
    const m = texte.match(/^([\d\s\u00a0\u202f]+)(.*)$/);
    if (!m) return;
    const cible = parseInt(m[1].replace(/\D/g, ''), 10), suffixe = m[2];
    if (!cible || cible === 1905) return; // une année ne se compte pas
    const lu = document.createElement('span'); lu.className = 'sr-only'; lu.textContent = texte;
    const visuel = document.createElement('span'); visuel.setAttribute('aria-hidden', 'true'); visuel.textContent = texte;
    v.textContent = ''; v.append(lu, visuel);
    const o = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return; o.disconnect();
      const t0 = performance.now(), duree = 1400;
      const pas = t => {
        const p = Math.min(1, (t - t0) / duree), val = Math.round(cible * (1 - Math.pow(1 - p, 3)));
        visuel.textContent = val.toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0') + suffixe;
        if (p < 1) requestAnimationFrame(pas); else visuel.textContent = texte;
      };
      requestAnimationFrame(pas);
    });
    o.observe(v);
  });
})();
