// ZEM 2.0 — site : les trajets publiés en premier, et la recherche (corrections du 17/11/2026).
// Les visiteurs voient tout de suite les prochains départs. Un trajet leur plaît :
//   • déjà membres → ils arrivent dans l'app sur ce trajet et réservent ;
//   • pas encore de compte → l'app les invite à s'inscrire (avec vérification d'identité), puis les ramène au trajet.
// Les trajets viennent de l'app (même navigateur) ou, à défaut, des données de démonstration.
(() => {
  const D = window.ZEM_DONNEES;
  if (!D) return;
  let trajets = D.TRAJETS, membres = D.MEMBRES;
  try { const e = JSON.parse(localStorage.getItem('zem-app')); if (e && e.trajets) { trajets = e.trajets; membres = e.membres || membres; } } catch {}

  const MODES = { vehicule: 'Véhicule personnel', taxi: 'Taxi partagé', moto: 'Moto', bus: 'Bus ou car' };
  const PORTRAITS = { 'u-moi': 'afiavi', 'u-codjo': 'codjo', 'u-nadege': 'nadege', 'u-kossi': 'kossi' };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const F = (n) => `${Number(n).toLocaleString('fr-FR')} F`;
  const enc = (v) => encodeURIComponent(`${v}|`);
  const jourCourt = (j) => { if (j === 0) return 'Aujourd’hui'; if (j === 1) return 'Demain'; const d = new Date(); d.setDate(d.getDate() + j); const x = d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }); return x.charAt(0).toUpperCase() + x.slice(1); };
  const jour = (j) => { if (j === 0) return 'Aujourd’hui'; if (j === 1) return 'Demain'; const d = new Date(); d.setDate(d.getDate() + j); const x = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); return x.charAt(0).toUpperCase() + x.slice(1); };
  const heure = (h) => h.replace(':', ' h ');
  const libres = (t) => Math.max(0, t.places - t.placesPrises);
  const CACHES = ['t-103', 't-107']; // retirés de l'accueil le 27/11, toujours dans l'app
  const tous = trajets.filter((t) => !CACHES.includes(t.id) && t.statut === 'publie' && t.jours >= 0 && libres(t) > 0).sort((a, b) => a.jours - b.jours || a.heure.localeCompare(b.heure));
  const icoPers = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 19c.9-3.2 3-4.8 5.5-4.8s4.6 1.6 5.5 4.8M16 5.2a3.2 3.2 0 0 1 0 6M18 14.6c1.3.7 2.1 2.2 2.5 4.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const etoile = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>';
  const avatar = (m) => (PORTRAITS[m.id] ? `<span class="avatar"><img src="app/illustrations/avatar-${PORTRAITS[m.id]}.webp" alt=""></span>`
    : `<span class="avatar">${esc(((m.prenom || '?')[0] + (m.nom || '')[0]).toUpperCase())}</span>`);
  const lieu = (x) => (x.lieu && x.lieu !== x.ville ? x.lieu : 'Centre-ville');

  // la carte trajet de l'application, à l'identique
  const carte = (t) => {
    const m = membres.find((x) => x.id === t.organisateur) || { prenom: 'Membre', nom: '' }, n = libres(t);
    return `<a class="trajet" href="app/#/trajet/${esc(t.id)}">
      <div class="trajet__haut"><span class="trajet__quand">${esc(jourCourt(t.jours))} · ${esc(heure(t.heure))}</span><span class="etiquette">${icoPers}${n} place${n > 1 ? 's' : ''}</span></div>
      <div class="trajet__villes">${esc(t.depart.ville)} <span>→</span> ${esc(t.arrivee.ville)}</div>
      <div class="parcours"><span class="puce-de"></span><small>${esc(lieu(t.depart))}</small><span class="tige"></span><span></span><span class="puce-a"></span><small>${esc(lieu(t.arrivee))}</small></div>
      <div class="trajet__bas">${avatar(m)}<span class="trajet__qui"><b>${esc(m.prenom)}</b>${m.note ? ` <span class="note">${etoile}${String(m.note).replace('.', ',')}</span>` : ''}<br><small>${esc(MODES[t.mode] || 'Trajet partagé')}</small></span><span class="trajet__prix">${F(t.contribution)}<small>par place</small></span></div>
    </a>`;
  };

  const grille = document.querySelector('[data-trajets]');
  const info = document.querySelector('[data-trajets-info]');
  const montrer = (l, titre) => {
    info.innerHTML = titre;
    grille.innerHTML = l.length ? l.map(carte).join('') : `<div class="departs__vide"><b>Aucun trajet pour l’instant.</b><span>D’autres personnes font peut-être le même chemin : proposez-le.</span><a href="app/#/publier">Proposer ce trajet</a></div>`;
  };
  const resume = (n) => `${n} trajet${n > 1 ? 's' : ''} ouvert${n > 1 ? 's' : ''} à la réservation`;

  // ---------- recherche ----------
  const f = document.querySelector('[data-recherche]');
  document.getElementById('liste-villes').innerHTML = Object.keys(D.VILLES).sort((a, b) => a.localeCompare(b, 'fr')).map((v) => `<option value="${esc(v)}">`).join('');
  f.querySelector('[data-jours]').innerHTML = '<option value="">Tous les jours</option>' + [0, 1, 2, 3, 4, 5, 6].map((j) => `<option value="${j}">${esc(jour(j))}</option>`).join('');

  let filtre = '';
  const appliquer = (depuisRecherche) => {
    const de = f.de.value.trim().toLowerCase(), a = f.a.value.trim().toLowerCase(), j = f.jour.value === '' ? null : +f.jour.value, nb = +f.passagers.value || 1;
    const l = tous.filter((t) => (!de || t.depart.ville.toLowerCase().includes(de)) && (!a || t.arrivee.ville.toLowerCase().includes(a))
      && (j == null || t.jours === j) && libres(t) >= nb
      && (!filtre || (/^j\d$/.test(filtre) ? t.jours === +filtre[1] : t.mode === filtre)));
    const quoi = [f.de.value.trim(), f.a.value.trim()].filter(Boolean).join(' → ');
    montrer(l, de || a || j != null || nb > 1
      ? `${l.length} trajet${l.length > 1 ? 's' : ''}${quoi ? ` pour ${esc(quoi)}` : ''} · <a href="app/#/trajets?${f.de.value ? `de=${enc(f.de.value.trim())}` : ''}${f.a.value ? `&a=${enc(f.a.value.trim())}` : ''}">Voir dans l’application</a>`
      : resume(l.length));
    if (depuisRecherche) document.querySelector('.departs__corps').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  f.addEventListener('submit', (e) => { e.preventDefault(); appliquer(true); });
  document.querySelector('[data-filtres]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-filtre]'); if (!b) return;
    filtre = b.dataset.filtre;
    document.querySelectorAll('[data-filtre]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    appliquer(false);
  });
  montrer(tous, resume(tous.length));
})();

// ---------- haut de page : voiture, moto, taxi en rotation (à la place du bus) ----------
(() => {
  const v = [...document.querySelectorAll('.vehicule')], noms = [...document.querySelectorAll('[data-vehicule-nom]')];
  if (!v.length || !window.gsap) return;
  let i = 0;
  gsap.set(v, { xPercent: 120, opacity: 0 }); gsap.set(v[0], { xPercent: 0, opacity: 1 });
  const activer = (k) => noms.forEach((n, j) => n.classList.toggle('actif', j === k));
  activer(0);
  setInterval(() => {
    const avant = v[i]; i = (i + 1) % v.length; const apres = v[i];
    gsap.to(avant, { xPercent: -120, opacity: 0, rotationZ: -3, duration: 0.9, ease: 'power3.in' });
    gsap.fromTo(apres, { xPercent: 120, opacity: 0, rotationZ: 3 }, { xPercent: 0, opacity: 1, rotationZ: 0, duration: 1, delay: 0.55, ease: 'back.out(1.2)' });
    activer(i);
  }, 3600);
})();
