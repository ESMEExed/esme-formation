/* Schémas des 3 cartes d'entrée de l'accueil (SVG en ligne, couleurs de la charte). */
const B = '#174290', N = '#162259', V = '#3D276E', M = '#A879B4', G = '#D1D9E8', F = '#f4f6fb', P = '#6A2B62';
const perso = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-17" r="8" fill="${c}"/><path d="M-13 9 a13 13 0 0 1 26 0 v4 h-26z" fill="${c}"/></g>`;
const fond = id => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${F}"/><stop offset="1" stop-color="${G}"/></linearGradient></defs><rect width="320" height="180" fill="url(#${id})"/>`;
const svg = (label, corps) => `<svg class="photo illustration" viewBox="0 0 320 180" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${corps}</svg>`;
const fleche = (x1, x2, y) => `<path d="M${x1} ${y} H${x2 - 6}" stroke="${B}" stroke-width="2.5" stroke-dasharray="4 4"/><path d="M${x2 - 8} ${y - 6} L${x2} ${y} L${x2 - 8} ${y + 6}" fill="none" stroke="${B}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
const txt = (x, y, t, c = N) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="12" font-weight="700" fill="${c}">${t}</text>`;

module.exports = {
  // Formation : un formateur devant un tableau, des participants
  formation: svg('Schéma : un formateur présente un contenu à un groupe de participants', fond('gf') + `
    <rect x="70" y="22" width="180" height="88" rx="8" fill="#fff" stroke="${B}" stroke-width="3"/>
    <path d="M92 92 L122 70 L148 80 L178 52 L206 62 L228 40" fill="none" stroke="${M}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="228" cy="40" r="5" fill="${B}"/>
    <rect x="92" y="36" width="44" height="6" rx="3" fill="${G}"/><rect x="92" y="48" width="28" height="6" rx="3" fill="${G}"/>
    <path d="M160 110 v14" stroke="${B}" stroke-width="3"/>
    ${perso(46, 104, B, 1.25)}<path d="M58 96 L76 82" stroke="${B}" stroke-width="4" stroke-linecap="round"/>
    ${perso(104, 156, N)}${perso(144, 156, V)}${perso(184, 156, B)}${perso(224, 156, P)}
    <rect x="86" y="166" width="156" height="6" rx="3" fill="${N}" opacity=".25"/>`),
  // Recrutement : POEI en 3 étapes
  recrutement: svg('Schéma de la POEI en trois étapes : offre d’emploi, formation avant l’embauche, prise de poste', fond('gr') + `
    <circle cx="58" cy="78" r="34" fill="#fff" stroke="${B}" stroke-width="3"/>
    <rect x="44" y="58" width="28" height="38" rx="3" fill="${G}" stroke="${N}" stroke-width="2"/>
    <path d="M50 68 h16 M50 76 h16 M50 84 h10" stroke="${N}" stroke-width="2.5" stroke-linecap="round"/>
    ${fleche(96, 124, 78)}
    <circle cx="160" cy="78" r="34" fill="${B}"/>
    <path d="M140 70 L160 60 L180 70 L160 80 Z" fill="#fff"/><path d="M148 75 v10 c0 6 24 6 24 0 v-10 L160 81 Z" fill="#fff"/><path d="M180 70 v12" stroke="#fff" stroke-width="2.5"/>
    ${fleche(198, 226, 78)}
    <circle cx="262" cy="78" r="34" fill="#fff" stroke="${V}" stroke-width="3"/>
    ${perso(262, 88, V, 1.05)}<circle cx="272" cy="90" r="8" fill="${M}"/><path d="M268 90 l3 3 l5 -6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    ${txt(58, 136, 'Offre d’emploi')}${txt(160, 136, 'Formation POEI', B)}${txt(262, 136, 'Prise de poste')}
    <text x="160" y="160" text-anchor="middle" font-size="10.5" fill="${N}">avec France Travail</text>`),
  // Dispositifs : inter, intra, sur-mesure
  dispositifs: svg('Schéma des trois formats : inter-entreprises, intra-entreprise et sur-mesure', fond('gd') + `
    <rect x="16" y="26" width="88" height="96" rx="10" fill="#fff" stroke="${G}" stroke-width="2"/>
    ${perso(42, 70, B, .8)}${perso(60, 70, M, .8)}${perso(78, 70, V, .8)}${perso(51, 100, P, .8)}${perso(69, 100, N, .8)}
    <rect x="116" y="26" width="88" height="96" rx="10" fill="#fff" stroke="${G}" stroke-width="2"/>
    <path d="M130 112 V60 L160 42 L190 60 V112 Z" fill="${F}" stroke="${B}" stroke-width="2.5" stroke-linejoin="round"/>
    ${perso(146, 104, B, .75)}${perso(160, 104, B, .75)}${perso(174, 104, B, .75)}<rect x="152" y="62" width="16" height="12" rx="2" fill="${G}"/>
    <rect x="216" y="26" width="88" height="96" rx="10" fill="#fff" stroke="${G}" stroke-width="2"/>
    <path d="M240 52 h18 a6 6 0 1 1 12 0 h10 v18 a6 6 0 1 0 0 12 v18 h-40 z" fill="${V}"/>
    <path d="M248 88 l8 8 l14 -18" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    ${txt(60, 146, 'Inter')}${txt(160, 146, 'Intra')}${txt(260, 146, 'Sur-mesure')}
    <text x="60" y="162" text-anchor="middle" font-size="10" fill="${N}">plusieurs entreprises</text>
    <text x="160" y="162" text-anchor="middle" font-size="10" fill="${N}">votre équipe</text>
    <text x="260" y="162" text-anchor="middle" font-size="10" fill="${N}">programme adapté</text>`),
};
