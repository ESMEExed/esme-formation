/* Composants graphiques repris du catalogue Formations 2027 : bandes, schéma en étapes,
   avantages, conditions, fiche d'identité d'un financement. */
const COCHE = '<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="14" fill="#EB63A0"/><path d="M9 15.5l4 4 8-9" fill="none" stroke="#162259" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const bande = (type, contenu, { id = '', titreId = '', forme = false } = {}) =>
  `<section class="bande bande--${type}${forme ? ' bande--forme' : ''}"${id ? ` id="${id}"` : ''}${titreId ? ` aria-labelledby="${titreId}"` : ''}><div class="conteneur">${contenu}</div></section>`;

const surTitre = t => `<p class="sur-titre">${t}</p>`;

/* etapes : [{ qui, titre, texte }] ; clair = version compacte dans une fiche */
const etapes = (liste, { clair = false, titre = '' } = {}) =>
  `<ol class="etapes${clair ? ' etapes--clair' : ''}" style="--n:${Math.min(liste.length, 5)}"${titre ? ` aria-label="${titre}"` : ''}>${liste.map((e, i) => `<li><span class="n" aria-hidden="true">${i + 1}</span>${e.qui ? `<span class="qui">${e.qui}</span>` : ''}<h${clair ? 4 : 3}>${e.titre}</h${clair ? 4 : 3}>${e.texte ? `<p>${e.texte}</p>` : ''}</li>`).join('')}</ol>`;

const avantages = liste => `<div class="avantages">${liste.map(([t, x]) => `<div>${COCHE}<div><h3>${t}</h3><p>${x}</p></div></div>`).join('')}</div>`;

const conditions = liste => `<dl class="conditions">${liste.map(([t, x]) => `<div><dt>${t}</dt><dd>${x}</dd></div>`).join('')}</dl>`;

/* Fiche d'identité : { id, pastille, titre, sousTitre, identite: [[libellé, texte]], etapes, attention, source, suite } */
const ficheFin = f => `<article class="fiche-fin" id="${f.id}" aria-labelledby="t-${f.id}">
  <header><span class="pastille" aria-hidden="true">${f.pastille}</span><div><h2 id="t-${f.id}">${f.titre}</h2>${f.sousTitre ? `<p>${f.sousTitre}</p>` : ''}</div></header>
  <div class="corps-fiche">
    ${f.intro ? `<p>${f.intro}</p>` : ''}
    <dl class="identite" style="--c:${f.identite.length % 3 === 0 ? 3 : 2}">${f.identite.map(([t, x]) => `<div><dt>${t}</dt><dd>${x}</dd></div>`).join('')}</dl>
    ${f.etapes ? `<h3>Les étapes</h3>${etapes(f.etapes, { clair: true, titre: 'Étapes : ' + f.titre.replace(/<[^>]+>/g, '') })}` : ''}
    ${f.plus || ''}
    ${f.attention ? `<p class="attention"><strong>À savoir : </strong>${f.attention}</p>` : ''}
    ${f.source ? `<p class="source-fin">${f.source}</p>` : ''}
    ${f.suite ? `<p style="margin:1.2rem 0 0">${f.suite}</p>` : ''}
  </div>
</article>`;

module.exports = { COCHE, bande, surTitre, etapes, avantages, conditions, ficheFin };
