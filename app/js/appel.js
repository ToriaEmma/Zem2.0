// ZEM 2.0 — appeler un membre (correction du 17/11/2026) : aucun appel ne passe par le site.
// Le bouton « Appeler » propose WhatsApp ou le numéro personnel du membre ; le téléphone fait le reste.
// L'appel n'est possible qu'une fois la place acceptée (ZEM.peutAppeler), comme avant.
window.APPEL = (() => {
  const { esc, ico, avatar, feuille } = UI;
  // numéro international sans espaces : « 01 97 12 34 56 » → 2290197123456
  const international = (tel) => { let n = String(tel || '').replace(/\D/g, ''); if (!n.startsWith('229')) n = '229' + n; return n; };
  // anciens appels du journal des discussions
  const dureeTexte = (s) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${String(s % 60).padStart(2, '0')}` : ''}`);

  const lancer = ({ tid, avec }) => {
    const t = ZEM.trajet(tid), m = ZEM.moi();
    const autre = ZEM.membre(m.id === t.organisateur ? avec : t.organisateur);
    const n = international(autre.tel);
    const texte = encodeURIComponent(`Bonjour ${autre.prenom}, c’est ${m.prenom}, pour le trajet ZEM 2.0 ${t.depart.ville} → ${t.arrivee.ville}.`);
    feuille(`<div style="display:flex;gap:12px;align-items:center;margin-bottom:14px">${avatar(autre)}<div><h3 style="margin:0">Appeler ${esc(autre.prenom)}</h3><small class="ligne__sous">${esc(t.depart.ville)} → ${esc(t.arrivee.ville)}</small></div></div>
      <p class="sous-titre" style="margin-bottom:16px">L’appel se fait depuis votre téléphone, en dehors du site.</p>
      <div class="contact-ext">
        <a class="btn btn--whatsapp" href="https://wa.me/${n}?text=${texte}" target="_blank" rel="noopener">${ico('message')}WhatsApp</a>
        <a class="btn btn--nuit" href="tel:+${n}">${ico('tel')}Téléphone</a>
      </div>
      <button class="btn btn--clair btn--plein" type="button" data-fermer style="margin-top:10px">Annuler</button>`);
  };

  // un clic sur n'importe quel bouton « Appeler » de l'app
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-appeler]'); if (!b) return;
    e.preventDefault(); lancer({ tid: b.dataset.trajet, avec: b.dataset.avec });
  });

  return { lancer, dureeTexte };
})();
