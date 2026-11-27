// ZEM 2.0 — l'aiguillage : chaque adresse #/… affiche un écran. Écrans publics sans
// session ; tout le reste demande d'être connecté ; l'administration demande le rôle admin.
window.APP = (() => {
  const { ico } = UI;
  const app = document.getElementById('app');
  const PUBLICS = ['bienvenue', 'connexion', 'code', 'inscription', 'regles', 'politique'];
  const ROUTES = {
    bienvenue: ECRANS.bienvenue, connexion: ECRANS.connexion, code: ECRANS.code, inscription: ECRANS.inscription,
    accueil: ECRANS.accueil, itineraire: ECRANS.itineraire, gares: ECRANS.gares, gare: ECRANS.garePage,
    discussion: ECRANS.discussion, discussions: ECRANS.discussions,
    trajets: ECRANS.trajets, trajet: ECRANS.trajetPage, rejoindre: ECRANS.rejoindre, publier: ECRANS.publier,
    'mes-trajets': ECRANS.mesTrajets, notifications: ECRANS.notifications, paiement: ECRANS.paiement,
    profil: ECRANS.profil, identite: ECRANS.identite, politique: ECRANS.politique, 'verifier-tel': ECRANS.verifierTel, membre: ECRANS.membrePage, signaler: ECRANS.signaler, regles: ECRANS.regles,
  };
  const ONGLETS = [['accueil', 'accueil', 'Accueil'], ['trajets', 'loupe', 'Trouver un trajet'], ['mes-trajets', 'mes', 'Mes trajets'], ['profil', 'profil', 'Profil']];

  const lire = () => {
    const [chemin, q] = (location.hash.replace(/^#\/?/, '') || '').split('?');
    const [nom = '', a, b] = chemin.split('/');
    return { nom, a, b, p: new URLSearchParams(q || '') };
  };

  const nav = (actif) => {
    const n = ZEM.E.demandes.filter((d) => d.statut === 'en-attente' && ZEM.trajet(d.trajet)?.organisateur === ZEM.moi()?.id).length;
    // barre flottante : quatre ronds, et au milieu la pilule orange « proposer un trajet »
    const lien = ([k, i, t]) => `<a href="#/${k}" aria-label="${t}" ${k === actif ? 'aria-current="page"' : ''}>${ico(i)}${k === 'mes-trajets' && n ? `<i>${n}</i>` : ''}</a>`;
    return `<div class="nav-fond" aria-hidden="true"></div><nav class="nav" aria-label="Navigation principale">${ONGLETS.slice(0, 2).map(lien).join('')}<a class="nav__plus" href="#/publier" aria-label="Proposer un trajet">${ico('plus')}</a>${ONGLETS.slice(2).map(lien).join('')}</nav>`;
  };

  // changement de page : on repart en haut ; mise à jour de la même page (accepter, relancer…) : on reste où on était
  function rendre(e) {
    const garder = !(e && e.type === 'hashchange'), y = window.scrollY;
    const replacer = () => window.scrollTo(0, garder ? y : 0);
    let { nom, a, b, p } = lire();
    // l'administration a sa propre connexion, indépendante du compte membre
    if (nom === 'admin' || nom === 'admin-connexion') {
      document.body.classList.add('admin');
      let ecran;
      // plus de page de connexion à part : on entre par l'adresse principale, ou depuis son profil
      if (nom === 'admin-connexion') { location.replace(ZEM.adminMoi() ? '#/admin' : '#/connexion'); return; }
      {
        if (!ZEM.adminMoi() && ZEM.moi() && ZEM.membreEquipe()) ZEM.adminDepuisMembre();
        if (!ZEM.adminMoi()) { location.replace(ZEM.moi() ? '#/profil' : '#/connexion'); return; }
        ecran = ADMIN.rendre(a || '', p, b);
        if (ecran.redirige) { UI.toast('Votre rôle ne donne pas accès à cette page.', 'alerte'); location.replace(ecran.redirige); return; }
      }
      app.innerHTML = `<main class="ecran ecran--plein" id="contenu">${ecran.html}</main>`;
      document.title = `${ecran.titre ? ecran.titre + ' · ' : ''}Administration · ZEM 2.0`;
      ecran.apres && ecran.apres(app);
      replacer();
      return;
    }
    // compte suspendu par l'équipe pendant la session : on sort
    if (ZEM.moi()?.statut === 'suspendu' || ZEM.moi()?.statut === 'supprime') { ZEM.deconnecter(true); UI.toast('Votre compte est suspendu. Contactez l’équipe ZEM 2.0.', 'alerte'); location.replace('#/connexion'); return; }
    const connecte = !!ZEM.moi();
    if (!nom) nom = connecte ? 'accueil' : (ZEM.dejaVenu() ? 'connexion' : 'bienvenue');
    const entree = ZEM.dejaVenu() ? '#/connexion' : '#/bienvenue';
    // pas connecté : on retient la page demandée (ex. un trajet choisi sur le site) pour y revenir après connexion ou inscription
    if (!connecte && !PUBLICS.includes(nom)) { ZEM.memoriserApres(location.hash); location.replace(/^#\/(trajet|rejoindre|trajets)/.test(location.hash) ? '#/connexion' : entree); return; }
    if (connecte && ['bienvenue', 'connexion', 'code'].includes(nom)) { location.replace('#/accueil'); return; }
    document.body.classList.remove('admin');
    let ecran;
    if (nom === 'profil' && a === 'modifier') ecran = ECRANS.profilModifier(p);
    else {
      const f = ROUTES[nom];
      if (!f) { location.replace('#/accueil'); return; }
      ecran = f(p, a, b);
    }
    if (ecran.redirige) { location.replace(ecran.redirige); return; }
    const avecNav = ecran.nav !== false && connecte && !ecran.plein;
    app.innerHTML = `<main class="ecran ${avecNav ? '' : 'ecran--plein'}" id="contenu">${ecran.html}</main>${avecNav ? nav(nom) : ''}`;
    document.title = `${ecran.titre ? ecran.titre + ' · ' : ''}ZEM 2.0`;
    app.querySelectorAll('[data-retour]').forEach((x) => x.addEventListener('click', () => (history.length > 1 ? history.back() : (location.hash = '#/accueil'))));
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', '#f4f6fa');
    ecran.apres && ecran.apres(app);
    replacer();
  }

  window.addEventListener('hashchange', rendre);
  // un nouveau message : on prévient, sauf si la discussion est déjà ouverte à l'écran
  window.addEventListener('zem:message', (e) => {
    const { nom, a, b } = lire();
    if (nom === 'discussion' && a === e.detail.trajet && (b || ZEM.moi().id) === e.detail.avec) return;
    UI.toast(`${ZEM.membre(e.detail.auteur).prenom} : ${e.detail.texte}`, 'message');
    if (['accueil', 'discussions', 'trajet', 'profil'].includes(nom || 'accueil')) rendre();
  });
  // démonstration : quand l'organisateur accepte, on prévient et on rafraîchit l'écran ouvert
  window.addEventListener('zem:acceptee', (e) => {
    const { demande, organisateur, paiement } = e.detail;
    UI.toast(paiement === 'momo' ? `${organisateur} a accepté. Vous pouvez payer votre part.` : `${organisateur} a accepté votre demande.`);
    // on ne redessine que les écrans de consultation, jamais un formulaire en cours de saisie
    if (['accueil', 'mes-trajets', 'trajet', 'notifications', 'trajets', 'profil'].includes(lire().nom || 'accueil')) rendre();
  });
  window.addEventListener('zem:identite', () => { UI.toast('Votre identité est vérifiée. Vous pouvez réserver.'); if (['profil', 'rejoindre', 'trajet', 'accueil', 'publier'].includes(lire().nom)) rendre(); });
  rendre();

  // application installable : le service worker garde l'appli et les infos déjà vues hors connexion
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});

  return { rendre };
})();
