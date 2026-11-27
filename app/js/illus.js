// ZEM 2.0 — illustrations au trait (style dessiné à la main : contour noir, aplats pastel
// légèrement décalés). Chaque fonction rend un <svg> autonome, sans image à charger.
window.ILLUS = (() => {
  const T = 'stroke="#0d2f61" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
  const svg = (vb, corps, cls = '') => `<svg class="illus ${cls}" viewBox="${vb}" fill="none" aria-hidden="true">${corps}</svg>`;
  // un visage souriant : cheveux, yeux, sourire
  const tete = (x, y, peau, cheveux, forme = 'rond') => `
    <circle cx="${x}" cy="${y}" r="13" fill="${peau}" ${T}/>
    ${forme === 'rond' ? `<path d="M${x - 13} ${y - 2}c0-10 6-15 13-15s13 5 13 15c-4-5-9-7-13-7s-9 2-13 7Z" fill="${cheveux}" ${T}/>`
      : forme === 'nattes' ? `<path d="M${x - 13} ${y - 1}c0-11 6-16 13-16s13 5 13 16c-3-6-8-9-13-9s-10 3-13 9Z" fill="${cheveux}" ${T}/><circle cx="${x - 14}" cy="${y - 13}" r="5" fill="${cheveux}" ${T}/><circle cx="${x + 14}" cy="${y - 13}" r="5" fill="${cheveux}" ${T}/>`
      : `<path d="M${x - 14} ${y - 3}c2-9 8-13 14-13s12 4 14 13c-9-4-19-4-28 0Z" fill="${cheveux}" ${T}/>`}
    <circle cx="${x - 4.5}" cy="${y + 1}" r="1.3" fill="#0d2f61"/><circle cx="${x + 4.5}" cy="${y + 1}" r="1.3" fill="#0d2f61"/>
    <path d="M${x - 4} ${y + 6}q4 3.5 8 0" ${T} stroke-width="2"/>`;

  // la voiture partagée : trois passagers qui sourient, la route, le soleil
  const partage = (cls) => svg('0 0 320 220', `
    <circle cx="262" cy="46" r="24" fill="#f08a4d" ${T}/>
    <path d="M18 186h284" ${T}/><path d="M40 200h40M120 200h60M220 200h50" ${T} stroke-dasharray="2 12"/>
    <path d="M58 150c4-34 18-58 46-62l70-6c26-2 44 14 58 38l30 6c12 3 18 10 18 22v14H58Z" fill="#f08a4d" ${T} transform="translate(4 4)" stroke="none"/>
    <path d="M58 150c4-34 18-58 46-62l70-6c26-2 44 14 58 38l30 6c12 3 18 10 18 22v14H58Z" fill="#fdeee4" ${T}/>
    <path d="M92 120l14-24h40v24ZM160 96h26c12 0 20 8 26 24h-52Z" fill="#e6ecf5" ${T}/>
    ${tete(122, 106, '#8a5a3c', '#0d2f61', 'court')}${tete(178, 106, '#c98b62', '#0d2f61', 'nattes')}
    <circle cx="104" cy="168" r="17" fill="#0d2f61" ${T}/><circle cx="104" cy="168" r="6" fill="#ffffff"/>
    <circle cx="246" cy="168" r="17" fill="#0d2f61" ${T}/><circle cx="246" cy="168" r="6" fill="#ffffff"/>
    <path d="M276 136h12" ${T}/><path d="M30 128h18M22 140h14" ${T}/>`, cls);

  // la gare : un bus de face, le panneau des départs
  const gare = (cls) => svg('0 0 320 220', `
    <path d="M24 192h272" ${T}/>
    <rect x="186" y="40" width="96" height="62" rx="12" fill="#0d2f61" ${T}/>
    <path d="M200 60h40M200 74h56M200 88h30" stroke="#f08a4d" stroke-width="3" stroke-linecap="round"/>
    <path d="M234 102v90" ${T}/>
    <rect x="58" y="62" width="112" height="118" rx="22" fill="#f08a4d" ${T} transform="translate(5 5)" stroke="none"/>
    <rect x="58" y="62" width="112" height="118" rx="22" fill="#e6ecf5" ${T}/>
    <rect x="72" y="78" width="84" height="44" rx="10" fill="#fff" ${T}/>
    ${tete(114, 104, '#8a5a3c', '#0d2f61', 'court')}
    <path d="M58 136h112" ${T}/><circle cx="80" cy="154" r="7" fill="#f08a4d" ${T}/><circle cx="148" cy="154" r="7" fill="#f08a4d" ${T}/>
    <path d="M78 180v14M150 180v14" ${T}/><rect x="96" y="148" width="36" height="12" rx="4" fill="#f08a4d" ${T}/>`, cls);

  // la carte : un plan plié, le chemin en pointillés, l'épingle
  const carte = (cls) => svg('0 0 320 220', `
    <path d="M40 60l70-22 80 22 90-22v140l-90 22-80-22-70 22Z" fill="#0d2f61" stroke="none" transform="translate(6 6)"/>
    <path d="M40 60l70-22 80 22 90-22v140l-90 22-80-22-70 22Z" fill="#ffffff" ${T}/>
    <path d="M110 38v140M190 60v140" ${T}/>
    <path d="M70 160c30-10 30-50 70-56s50 30 80-4 30-40 30-40" ${T} stroke-dasharray="3 10"/>
    <circle cx="70" cy="160" r="8" fill="#0d2f61"/>
    <path d="M250 98c-16-14-24-26-24-38a24 24 0 0 1 48 0c0 12-8 24-24 38Z" fill="#f08a4d" ${T}/><circle cx="250" cy="60" r="8" fill="#fff" ${T}/>`, cls);

  // l'argent partagé : un téléphone validé, des pièces
  const paiement = (cls) => svg('0 0 320 220', `
    <rect x="112" y="24" width="96" height="176" rx="18" fill="#0d2f61" ${T}/>
    <rect x="122" y="40" width="76" height="140" rx="10" fill="#fdeee4" ${T}/>
    <circle cx="160" cy="98" r="24" fill="#f08a4d" ${T}/><path d="M149 98l8 8 15-16" ${T} stroke-width="3.2"/>
    <path d="M140 140h40M146 154h28" ${T}/>
    <ellipse cx="64" cy="168" rx="30" ry="10" fill="#f08a4d" ${T}/><path d="M34 168v-12c0-6 13-10 30-10s30 4 30 10v12" fill="#f08a4d" ${T}/><ellipse cx="64" cy="156" rx="30" ry="10" fill="#f6b38a" ${T}/>
    <circle cx="258" cy="80" r="22" fill="#f08a4d" ${T}/><path d="M252 92V68h14M252 80h10" ${T} stroke-width="3"/>
    <path d="M232 132l14 6M236 150l16-2M50 92l-12-8M58 78l-4-14" ${T}/>`, cls);

  // l'attente : une voyageuse avec son sac, au panneau
  const attente = (cls) => svg('0 0 320 220', `
    <path d="M30 196h260" ${T}/>
    <path d="M220 196V60" ${T}/><rect x="186" y="40" width="70" height="40" rx="10" fill="#f08a4d" ${T}/><path d="M200 60h40" ${T}/>
    ${tete(120, 76, '#c98b62', '#0d2f61', 'nattes')}
    <path d="M100 196l6-60c2-14 10-20 14-20s12 6 14 20l6 60" fill="#e6ecf5" ${T}/>
    <path d="M112 120l-18 34M128 120l18 30" ${T}/>
    <rect x="146" y="146" width="36" height="46" rx="8" fill="#f08a4d" ${T}/><path d="M156 146v-8h16v8" ${T}/>
    <path d="M70 70l-10-6M72 54l-4-12M88 46l2-12" ${T}/>`, cls);

  // l'accueil : deux personnes qui se saluent, une épingle
  const C = 'stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
  const bienvenue = (cls) => svg('0 0 320 240', `
    <circle cx="160" cy="120" r="96" fill="#163d78"/>
    <path d="M160 70c-18-16-28-30-28-44a28 28 0 0 1 56 0c0 14-10 28-28 44Z" fill="#f08a4d" ${T} stroke="#ffffff"/><circle cx="160" cy="26" r="9" fill="#0d2f61" stroke="#ffffff" stroke-width="2.6"/>
    <g>${tete(108, 128, '#8a5a3c', '#0d2f61', 'court')}<path d="M86 214l4-50c2-12 10-18 18-18s16 6 18 18l4 50" fill="#f08a4d" ${C}/><path d="M124 168l20-26" ${C}/></g>
    <g>${tete(212, 128, '#c98b62', '#0d2f61', 'nattes')}<path d="M190 214l4-50c2-12 10-18 18-18s16 6 18 18l4 50" fill="#e6ecf5" ${C}/><path d="M196 168l-20-26" ${C}/></g>
    <path d="M146 132h28M160 118v28" ${C}/><circle cx="160" cy="132" r="18" ${C} stroke-dasharray="2 7"/>`, cls);


  // ---------- présentation : grands personnages au trait, une seule encre par page ----------
  // ink = l'encre (contours), bg = la couleur de la page (sert de « peau » et d'intérieur), acc = l'accent.
  const trait = (d, w, c) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  // un membre « tube » : contour à l'encre, intérieur à la couleur voulue (ou plein)
  const membre = (d, ink, dedans) => trait(d, 27, ink) + (dedans ? trait(d, 20, dedans) : '');
  const main = (x, y, ink, bg) => `<circle cx="${x}" cy="${y}" r="11.5" fill="${bg}" stroke="${ink}" stroke-width="3.4"/>`;
  const personnage = ({ cx, ink, bg, haut, bas, bras, cheveux = 'court', regard = 0 }) => {
    const L = (x) => cx + x, S = `stroke="${ink}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`;
    const coiffe = cheveux === 'nattes'
      ? `<path d="M${L(-26)} 108c0-22 12-33 26-33s26 11 26 33c-8-10-17-15-26-15s-18 5-26 15Z" fill="${ink}" ${S}/><circle cx="${L(-27)}" cy="${86}" r="9" fill="${ink}"/><circle cx="${L(27)}" cy="86" r="9" fill="${ink}"/>`
      : cheveux === 'casquette'
        ? `<path d="M${L(-26)} 104c0-20 12-30 26-30s26 10 26 30Z" fill="${ink}" ${S}/><path d="M${L(18)} 100h26" ${S} stroke-width="6"/>`
        : `<path d="M${L(-25)} 106c-2-20 10-31 25-31s27 11 25 31c-6-8-14-11-25-11s-19 3-25 11Z" fill="${ink}" ${S}/>`;
    return `
      ${membre(`M${L(-13)} 252 L${L(-17)} 336`, ink, bas)}${membre(`M${L(13)} 252 L${L(18)} 336`, ink, bas)}
      <path d="M${L(-34)} 350q2-15 17-15h8l2 15Z" fill="${ink}" ${S}/><path d="M${L(36)} 350q-2-15-17-15h-8l-2 15Z" fill="${ink}" ${S}/>
      <path d="M${L(-33)} 154q33-13 66 0q7 50 5 104h-76q-2-54 5-104Z" fill="${haut}" ${S}/>
      <path d="M${L(-9)} 150q9 10 18 0" stroke="${haut === ink ? bg : ink}" stroke-width="3.4" stroke-linecap="round" fill="none"/>
      ${bras.map(([d, x, y]) => membre(d, ink, bg) + main(x, y, ink, bg)).join('')}
      <rect x="${L(-8)}" y="132" width="16" height="18" fill="${bg}" ${S}/>
      <circle cx="${cx}" cy="112" r="25" fill="${bg}" ${S}/>${coiffe}
      <circle cx="${L(-8 + regard)}" cy="116" r="2.6" fill="${ink}"/><circle cx="${L(8 + regard)}" cy="116" r="2.6" fill="${ink}"/>
      <path d="M${L(-7 + regard)} 125q7 6 14 0" ${S} fill="none" stroke-width="3"/>`;
  };
  const sol = (ink) => trait('M18 352H302', 3.4, ink) + `<path d="M40 366h30M120 366h50M220 366h46" stroke="${ink}" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 11"/>`;

  // 1 — deux voyageurs qui se retrouvent : « on partage ? »
  const onb1 = (ink, bg, acc) => svg('0 0 320 380', `
    ${sol(ink)}
    <rect x="96" y="14" width="128" height="44" rx="22" fill="${acc}" stroke="${ink}" stroke-width="3.4"/><path d="M150 58l8 12 8-12" fill="${acc}" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round"/><path d="M151 56h14" stroke="${acc}" stroke-width="5"/>
    <text x="160" y="43" text-anchor="middle" font-family="Outfit, sans-serif" font-weight="800" font-size="17" fill="${ink}">On partage&#160;?</text>
    ${personnage({ cx: 92, ink, bg, haut: ink, bas: ink, cheveux: 'nattes', regard: 2, bras: [[`M64 162Q46 200 52 238`, 52, 240], [`M120 162Q150 146 150 102`, 150, 98]] })}
    ${personnage({ cx: 222, ink, bg, haut: acc, bas: ink, cheveux: 'court', regard: -2, bras: [[`M194 162Q178 196 206 212`, 206, 212], [`M250 162Q268 200 262 238`, 262, 240]] })}
    <rect x="188" y="186" width="24" height="38" rx="5" fill="${ink}" stroke="${ink}" stroke-width="3"/><path d="M194 216h12" stroke="${bg}" stroke-width="3" stroke-linecap="round"/>
    <path d="M168 92l10-8M172 108h12M28 120l-12-6M30 104l-10-10" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>`, 'illus--onb');

  // 2 — une voyageuse qui lit la carte, le panneau de la gare derrière
  const onb2 = (ink, bg, acc) => svg('0 0 320 380', `
    ${sol(ink)}
    <path d="M272 352V132" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/><rect x="236" y="96" width="72" height="44" rx="12" fill="${acc}" stroke="${ink}" stroke-width="3.4"/>
    <text x="272" y="124" text-anchor="middle" font-family="Outfit, sans-serif" font-weight="800" font-size="15" fill="${ink}">GARE</text>
    ${personnage({ cx: 140, ink, bg, haut: ink, bas: ink, cheveux: 'casquette', regard: 3, bras: [] })}
    <path d="M58 176l54-10 54 10 54-10v70l-54 10-54-10-54 10Z" fill="${bg}" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M112 166v70M166 176v70" stroke="${ink}" stroke-width="3.4"/>
    <path d="M74 230c16-4 18-30 40-30s26 22 46 12 26-30 44-26" stroke="${acc}" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="2 9" fill="none"/>
    <path d="M204 200c-9-8-14-15-14-22a14 14 0 0 1 28 0c0 7-5 14-14 22Z" fill="${acc}" stroke="${ink}" stroke-width="3"/><circle cx="204" cy="178" r="4.5" fill="${bg}"/>
    ${membre('M110 162Q92 182 88 200', ink, bg)}${main(86, 202, ink, bg)}${membre('M170 162Q188 182 192 200', ink, bg)}${main(194, 202, ink, bg)}`, 'illus--onb');

  // 3 — on se tape dans la main : chacun a payé sa part
  const onb3 = (ink, bg, acc) => svg('0 0 320 380', `
    <path d="M160 30v-18M128 40l-10-14M192 40l10-14M110 64l-16-6M210 64l16-6" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>
    ${membre('M128 170L62 392', ink, bg)}${trait('M80 330L62 392', 46, ink)}${trait('M80 330L62 392', 39, acc)}
    ${membre('M192 170L258 392', ink, bg)}${trait('M240 330L258 392', 46, ink)}${trait('M240 330L258 392', 39, acc)}
    <g transform="rotate(-14 130 120)"><path d="M104 176V92a12 12 0 0 1 24 0v-8a12 12 0 0 1 24 0v8a12 12 0 0 1 22 2v82q0 18-18 18h-34q-18 0-18-18Z" fill="${bg}" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round"/><path d="M128 92v34M152 92v34" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/><path d="M104 140q-20-6-26 8t16 22" fill="${bg}" stroke="${ink}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g transform="translate(320 0) scale(-1 1) rotate(-14 130 120)"><path d="M104 176V92a12 12 0 0 1 24 0v-8a12 12 0 0 1 24 0v8a12 12 0 0 1 22 2v82q0 18-18 18h-34q-18 0-18-18Z" fill="${bg}" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round"/><path d="M128 92v34M152 92v34" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/><path d="M104 140q-20-6-26 8t16 22" fill="${bg}" stroke="${ink}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>
    <circle cx="160" cy="246" r="22" fill="${acc}" stroke="${ink}" stroke-width="3.4"/><text x="160" y="254" text-anchor="middle" font-family="Outfit, sans-serif" font-weight="800" font-size="21" fill="${ink}">F</text>`, 'illus--onb');

  return { partage, gare, carte, paiement, attente, bienvenue, onb1, onb2, onb3 };
})();
