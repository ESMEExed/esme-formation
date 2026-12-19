/* Questionnaire « Quel dispositif pour moi ? » (page comparateur) */
(function () {
  const form = document.getElementById('form-quiz');
  if (!form) return;
  const data = JSON.parse(document.getElementById('quiz-dispositifs').textContent);
  const sortie = document.getElementById('quiz-resultat');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(form).entries());
    const manquante = ['q1', 'q2', 'q3', 'q4'].find(q => !v[q]);
    if (manquante) {
      sortie.hidden = false;
      sortie.innerHTML = '<p class="erreur-champ">Merci de répondre aux quatre questions.</p>';
      form.querySelector(`input[name="${manquante}"]`).focus();
      return;
    }
    let id, raison;
    if (v.q1 === 'oui') { id = 'poei'; raison = 'vous recrutez un demandeur d’emploi à former avant son embauche'; }
    else if (v.q3 === 'non') { id = 'sur-mesure'; raison = 'aucun programme du catalogue ne répond tel quel à votre besoin'; }
    else if (v.q2 === '4+' || v.q4 === 'oui' || v.q3 === 'adapte') { id = 'intra-entreprise'; raison = v.q4 === 'oui' ? 'le sujet est confidentiel' : v.q2 === '4+' ? 'vous formez un groupe sur le même sujet' : 'vous voulez des exemples adaptés à votre contexte'; }
    else { id = 'inter-entreprises'; raison = 'vous formez une à trois personnes sur un programme du catalogue'; }
    const d = data[id];
    sortie.hidden = false;
    sortie.innerHTML = `<h3>Dispositif conseillé : ${d.nom}</h3><p>Parce que ${raison}. ${d.texte}</p><p><a class="btn btn--bleu" href="${d.url}">Découvrir ce dispositif</a></p><p class="aide">Résultat indicatif : nous en discutons volontiers avec vous.</p>`;
    sortie.focus();
  });
})();
