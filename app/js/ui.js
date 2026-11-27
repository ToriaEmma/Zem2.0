// ZEM 2.0 — outils d'affichage communs : icônes, dates, montants, panneaux, cartes.
window.UI = (() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const F = (n) => `${Math.round(n).toLocaleString('fr-FR')} F`;

  // ---------- icônes (traits 1,8 px) ----------
  const P = {
    accueil: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    gare: '<path d="M5 17h14M6 17V8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v9M8 21l1.5-4M16 21l-1.5-4M6 12h12"/><circle cx="9" cy="14.5" r=".8"/><circle cx="15" cy="14.5" r=".8"/>',
    trajets: '<path d="M5 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM15 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z"/><path d="M5 17H3v-5l2-5h10l4 5h2v5h-2M9 17h6M3 12h18"/>',
    mes: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    profil: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    retour: '<path d="m15 18-6-6 6-6"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    cloche: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    loupe: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    cible: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>',
    horloge: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
    personnes: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    message: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12Z"/>',
    coche: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    croix: '<path d="M6 6l12 12M18 6 6 18"/>',
    alerte: '<path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4M12 17v.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
    bouclier: '<path d="M12 3 4 6v6c0 4.4 3.4 8.3 8 9 4.6-.7 8-4.6 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    argent: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    telephone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    drapeau: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    etoile: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
    inverser: '<path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/>',
    calendrier: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    voiture: '<path d="M5 13l2-5h10l2 5M4 13h16v5H4zM7 18v2M17 18v2"/><circle cx="7.5" cy="15.5" r=".8"/><circle cx="16.5" cy="15.5" r=".8"/>',
    taxi: '<path d="M9 5h6l1 3M5 13l2-5h10l2 5M4 13h16v5H4zM7 18v2M17 18v2"/>',
    bus: '<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M8 18v3M16 18v3M8 14.5h.01M16 14.5h.01"/>',
    regles: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    sortie: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H4"/>',
    tableau: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    transactions: '<path d="M4 7h14l-3-3M20 17H6l3 3"/>',
    modifier: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>',
    poubelle: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    oeil: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    photo: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    envoyer: '<path d="M4 12 20 4l-6 16-3-7z"/><path d="m11 13 9-9"/>',
    micro: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    hautparleur: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    raccrocher: '<path d="M3 14.5c5-4.7 13-4.7 18 0l-2.2 2.3-3.3-1.4v-2.6a12 12 0 0 0-7 0v2.6l-3.3 1.4z"/>',
    fleche: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01"/>',
  };
  const ico = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

  // ---------- dates ----------
  const JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const heure = (h) => h.replace(':', ' h ');
  const jourRelatif = (jours) => {
    if (jours === 0) return 'Aujourd’hui'; if (jours === 1) return 'Demain'; if (jours === -1) return 'Hier';
    const d = ZEM.dateDe(jours); return `${JOURS[d.getDay()][0].toUpperCase()}${JOURS[d.getDay()].slice(1)} ${d.getDate()} ${MOIS[d.getMonth()]}`;
  };
  const quand = (t) => `${jourRelatif(t.jours)} · ${heure(t.heure)}`;
  const duree = (min) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ' ' + String(min % 60).padStart(2, '0') : ''}`);
  const ilya = (jours) => (jours === 0 ? 'aujourd’hui' : jours === -1 ? 'hier' : `il y a ${-jours} jours`);

  // ---------- éléments récurrents ----------
  const initiales = (m) => (m ? `${m.prenom[0] || ''}${m.nom[0] || ''}` : '?');
  // les membres de la démo ont un portrait dessiné ; les autres, leurs initiales
  const PORTRAITS = { 'u-moi': 'afiavi', 'u-codjo': 'codjo', 'u-nadege': 'nadege', 'u-kossi': 'kossi' };
  const AVATARS = ['afiavi', 'codjo', 'nadege', 'kossi'];
  // l'image d'un membre : sa photo importée, sinon l'avatar dessiné choisi, sinon ses initiales
  const imageDe = (m) => {
    if (!m) return null;
    if (m.photo) return m.photo;
    if (m.avatar === 'initiales') return null;
    const a = m.avatar || PORTRAITS[m.id];
    return a ? `illustrations/avatar-${a}.webp` : null;
  };
  const avatar = (m, cls = '') => { const src = imageDe(m); return src
    ? `<span class="avatar avatar--photo ${cls}" aria-hidden="true"><img src="${esc(src)}" alt=""></span>`
    : `<span class="avatar ${cls}" aria-hidden="true">${esc(initiales(m))}</span>`; };
  const note = (n) => `<span class="note">${ico('etoile')}${String(n).replace('.', ',')}</span>`;
  const MODES = { vehicule: ['Véhicule personnel', 'voiture'], taxi: ['Taxi partagé', 'taxi'], bus: ['Bus / car', 'bus'] };
  const STATUT_T = { publie: ['Places disponibles', 'e-vert'], complet: ['Complet', 'e-jaune'], confirme: ['Confirmé', 'e-bleu'], termine: ['Terminé', 'e-gris'], annule: ['Annulé', 'e-rouge'] };
  const STATUT_D = { 'en-attente': ['En attente', 'e-jaune'], acceptee: ['Acceptée', 'e-vert'], refusee: ['Refusée', 'e-rouge'], annulee: ['Annulée', 'e-gris'], expiree: ['Expirée', 'e-gris'] };
  const etiquette = (txt, cls, i) => `<span class="etiquette ${cls}">${i ? ico(i) : ''}${esc(txt)}</span>`;

  // chaque trajet garde sa couleur pastel (tirée de son identifiant) d'un écran à l'autre
  const TEINTES = ['menthe', 'ciel', 'lilas', 'peche'];
  const teinte = (id) => TEINTES[[...String(id)].reduce((s, c) => s + c.charCodeAt(0), 0) % TEINTES.length];
  const carteTrajet = (t, { badge, blanc } = {}) => {
    const o = ZEM.membre(t.organisateur), libres = ZEM.placesLibres(t), [mode] = MODES[t.mode] || MODES.vehicule;
    const st = badge || (t.statut === 'publie' ? null : STATUT_T[t.statut]);
    const lieu = (x) => (x.lieu && x.lieu !== x.ville ? x.lieu : 'Centre-ville');
    return `<a class="trajet ${blanc ? '' : 'trajet--' + teinte(t.id)}" href="#/trajet/${t.id}">
      <div class="trajet__haut"><span class="trajet__quand">${esc(quand(t))}</span>${st ? etiquette(st[0], st[1]) : etiquette(`${libres} place${libres > 1 ? 's' : ''}`, libres ? 'e-nuit' : 'e-jaune', 'personnes')}</div>
      <div class="trajet__villes">${esc(t.depart.ville)} <span>→</span> ${esc(t.arrivee.ville)}</div>
      <div class="parcours"><span class="puce-de"></span><small>${esc(lieu(t.depart))}</small><span class="tige"></span><span></span><span class="puce-a"></span><small>${esc(lieu(t.arrivee))}</small></div>
      <div class="trajet__bas">${avatar(o)}<span class="ligne__corps"><b>${esc(o.prenom)}</b> ${note(o.note)}<br><span class="ligne__sous">${esc(mode)}</span></span><span class="trajet__prix">${F(t.contribution)}<small>par place</small></span></div>
    </a>`;
  };

  // ---------- panneau du bas ----------
  const feuille = (html, { onOuvre } = {}) => {
    const v = document.createElement('div'); v.className = 'voile';
    v.innerHTML = `<div class="feuille" role="dialog" aria-modal="true"><div class="feuille__poignee"></div>${html}</div>`;
    const fermer = () => { v.remove(); document.removeEventListener('keydown', esc_); };
    const esc_ = (e) => { if (e.key === 'Escape') fermer(); };
    v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('[data-fermer]')) fermer(); });
    document.addEventListener('keydown', esc_);
    document.body.append(v); onOuvre && onOuvre(v.querySelector('.feuille'), fermer);
    v.querySelector('input, select, textarea, button:not([data-fermer])')?.focus({ preventScroll: true });
    return fermer;
  };
  let minuterie;
  const toast = (txt, i = 'coche') => {
    document.querySelector('.toast')?.remove(); clearTimeout(minuterie);
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
    t.innerHTML = `${ico(i)}<span>${esc(txt)}</span>`; document.body.append(t);
    minuterie = setTimeout(() => t.remove(), 3200);
  };

  // ---------- cartes géographiques (OpenStreetMap via Leaflet) ----------
  const repere = (cls = '', txt = '') => window.L && L.divIcon({ className: '', html: `<span class="repere ${cls}"><i>${txt}</i></span>`, iconSize: [30, 30], iconAnchor: [15, 30] });
  const carte = (el, { centre = [6.37, 2.39], zoom = 12 } = {}) => {
    if (!window.L || !el) { if (el) el.innerHTML = `<div class="vide"><img class="illus-img illus-img--petit" src="illustrations/hors-ligne.webp" alt=""><span>Carte indisponible hors connexion.</span></div>`; return null; }
    const m = L.map(el, { zoomControl: false, attributionControl: true }).setView(centre, zoom);
    L.tileLayer(LOCALISATION.TUILES, { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(m);
    setTimeout(() => m.invalidateSize(), 60);
    return m;
  };
  // un tracé légèrement courbé entre deux points (l'itinéraire exact viendra du service de routage)
  const trace = (m, a, b) => {
    if (!m) return;
    const pts = [], mid = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * .08, (a[1] + b[1]) / 2 - (b[0] - a[0]) * .08];
    for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push([(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * mid[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * mid[1] + t * t * b[1]]); }
    L.polyline(pts, { color: '#0d2f61', weight: 5, opacity: .9, dashArray: '1 9', lineCap: 'round' }).addTo(m);
    L.marker(a, { icon: repere('', 'A') }).addTo(m); L.marker(b, { icon: repere('repere--orange', 'B') }).addTo(m);
    m.fitBounds([a, b], { padding: [40, 40] });
  };

  return { AVATARS, PORTRAITS, teinte, esc, F, ico, heure, jourRelatif, quand, duree, ilya, initiales, avatar, note, MODES, STATUT_T, STATUT_D, etiquette, carteTrajet, feuille, toast, carte, trace, repere };
})();
