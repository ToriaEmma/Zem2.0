// ZEM 2.0 — les écrans du membre. Chaque écran rend { html, titre?, nav?, apres(el) }.
// Ton : ZEM 2.0 met des passagers en relation pour partager un trajet ; il ne fournit
// pas de chauffeur et ne garantit pas les trajets. On parle d'« organisateur » du trajet.
// Écriture : une question par écran quand on demande quelque chose, des phrases courtes.
window.ECRANS = (() => {
  const { esc, F, ico, quand, duree, ilya, avatar, note, MODES, STATUT_D, etiquette, carteTrajet, feuille, toast, carte, trace, repere, teinte } = UI;
  const D = ZEM.D;
  const enc = (l) => encodeURIComponent(`${l.ville}|${l.lieu || ''}`);
  const dec = (s) => { if (!s) return null; const [ville, lieu] = decodeURIComponent(s).split('|'); return { ville, lieu: lieu || '' }; };
  const nomLieu = (l) => (l ? l.lieu || l.ville : '');
  const haut = (titre, { retour = true, droite = '' } = {}) =>
    `<header class="haut">${retour ? `<button class="retour" type="button" data-retour aria-label="Retour">${ico('retour')}</button>` : ''}${titre ? `<h1>${esc(titre)}</h1>` : '<span class="haut__vide"></span>'}${droite}</header>`;
  // grand titre de page, sous la barre (écrans principaux)
  const titrePage = (titre, sous = '') => `<div class="titre-page"><h1 class="grand-titre">${titre}</h1>${sous ? `<p class="sous-titre">${sous}</p>` : ''}</div>`;
  const cloche = () => { const n = ZEM.nonLues(); return `<a class="icone-btn pastille-notif" href="#/notifications" aria-label="Notifications${n ? ` (${n} non lues)` : ''}">${ico('cloche')}${n ? `<i>${n}</i>` : ''}</a>`; };
  const bulles = () => { const n = ZEM.messagesNonLus(); return `<a class="icone-btn pastille-notif" href="#/discussions" aria-label="Discussions${n ? ` (${n} non lues)` : ''}">${ico('message')}${n ? `<i>${n}</i>` : ''}</a>`; };
  const fleche = (txt, cls = 'btn--nuit', rond = 'rond--citron') => `<span>${txt}</span><span class="rond ${rond}">${ico('fleche')}</span>`;
  const image = (nom, cls = 'illus-img') => `<img class="${cls}" src="illustrations/${nom}.webp" alt="" loading="lazy">`;
  const vide = (nom, titre, txt, bouton = '') => `<div class="carte vide">${image(nom)}<b>${titre}</b><span>${txt}</span>${bouton}</div>`;
  const PRUDENCE = 'ZEM 2.0 met en relation des passagers qui partagent un trajet. Il ne fournit pas de chauffeur et ne garantit pas les trajets : vérifiez le profil, les avis et le point de rendez-vous.';

  // ---------- position de l'utilisateur ----------
  let position = null, precision = null;
  try { position = JSON.parse(sessionStorage.getItem('zem-pos')); } catch {}
  const localiser = () => new Promise((ok, ko) => {
    LOCALISATION.position().then((p) => {
      position = [p.lat, p.lng]; precision = p.precision; try { sessionStorage.setItem('zem-pos', JSON.stringify(position)); } catch {}
      ok(position);
    }, ko);
  });
  const villeProche = (pos) => Object.entries(D.VILLES).map(([v, c]) => [v, ZEM.haversine(pos, c)]).sort((a, b) => a[1] - b[1])[0][0];

  // ---------- choisir un lieu (saisie manuelle + « ma position ») ----------
  const choisirLieu = (titre, rappel) => {
    const tous = [
      ...D.LIEUX.map((l) => ({ ville: l.ville, lieu: l.nom, type: 'Lieu' })),
      ...ZEM.E.gares.map((g) => ({ ville: g.ville, lieu: g.nom, type: g.type === 'relais' ? 'Point relais ZEM' : 'Gare' })),
      ...Object.keys(D.VILLES).map((v) => ({ ville: v, lieu: '', type: 'Ville' })),
    ];
    const PAST = { Ville: ['pin', 'pastille--citron'], Lieu: ['cible', 'pastille--ciel'], Gare: ['gare', 'pastille--peche'], 'Point relais ZEM': ['pin', 'pastille--menthe'] };
    const rendu = (q) => {
      const n = q.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const res = tous.filter((x) => !n || `${x.lieu} ${x.ville}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(n)).slice(0, 30);
      return res.length ? res.map((x) => `<button class="ligne ligne--clic liste-btn" type="button" data-i="${tous.indexOf(x)}">
          <span class="pastille ${PAST[x.type][1]}">${ico(PAST[x.type][0])}</span>
          <span class="ligne__corps"><span class="ligne__titre">${esc(x.lieu || x.ville)}</span><br><span class="ligne__sous">${esc(x.type)}${x.lieu ? ' · ' + esc(x.ville) : ''}</span></span></button>`).join('')
        : `<div class="vide"><span>Aucun lieu trouvé. Essayez le nom de la ville.</span></div>`;
    };
    feuille(`<h3>${esc(titre)}</h3>
      <div class="champ" style="margin:14px 0 10px"><input class="saisie" type="search" placeholder="Ville, quartier, gare…" data-q autocomplete="off"></div>
      <button class="btn btn--citron btn--plein" type="button" data-pos>${ico('cible')}Utiliser ma position</button>
      <p class="erreur" data-err hidden style="margin-top:10px"></p>
      <div class="carte liste" data-res style="margin-top:14px">${rendu('')}</div>`, {
      onOuvre: (f, fermer) => {
        const res = f.querySelector('[data-res]');
        f.querySelector('[data-q]').addEventListener('input', (e) => { res.innerHTML = rendu(e.target.value); });
        res.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; const x = tous[+b.dataset.i]; fermer(); rappel({ ville: x.ville, lieu: x.lieu }); });
        f.querySelector('[data-pos]').addEventListener('click', async (e) => {
          const b = e.currentTarget; b.textContent = 'Localisation…';
          try { const p = await localiser(); fermer(); rappel({ ville: villeProche(p), lieu: 'Ma position' }); }
          catch { const er = f.querySelector('[data-err]'); er.hidden = false; er.textContent = 'Position introuvable (GPS désactivé ou refusé). Choisissez votre lieu dans la liste.'; b.innerHTML = `${ico('cible')}Réessayer`; }
        });
      },
    });
  };
  const coordLieu = (l) => (l && l.lieu === 'Ma position' && position ? position : ZEM.coord(l.ville, l.lieu));

  // ---------- parcours en étapes : une question par écran, barre de progression ----------
  const etapes = (questions, { fin = 'Valider' } = {}) => `
    <form class="etapes" novalidate>
      <div class="etapes__haut"><button class="retour" type="button" data-precedent aria-label="Étape précédente">${ico('retour')}</button><div class="progression"><i data-prog></i></div><span class="etapes__compte" data-compte></span></div>
      <div class="etapes__corps">${questions.map((q, i) => `<section class="etape" data-etape="${i}" ${i ? 'hidden' : ''}>${q}</section>`).join('')}<p class="erreur" data-err hidden></p></div>
      <div class="etapes__bas"><button class="btn btn--nuit btn--plein btn--fleche" type="submit" data-fin="${esc(fin)}">${fleche('Continuer')}</button></div>
    </form>`;
  const assistant = (el, { valider, finir, montre }) => {
    const f = el.querySelector('form.etapes'), parts = [...f.querySelectorAll('[data-etape]')], n = parts.length, err = f.querySelector('[data-err]');
    let i = 0;
    const montrer = () => {
      parts.forEach((s, j) => { s.hidden = j !== i; });
      f.querySelector('[data-prog]').style.width = `${((i + 1) / n) * 100}%`;
      f.querySelector('[data-compte]').textContent = `${i + 1}/${n}`;
      f.querySelector('[type=submit] span').textContent = i === n - 1 ? f.querySelector('[type=submit]').dataset.fin : 'Continuer';
      err.hidden = true; window.scrollTo(0, 0); montre && montre(i);
    };
    f.querySelector('[data-precedent]').addEventListener('click', () => { if (i > 0) { i--; montrer(); } else if (history.length > 1) history.back(); else location.hash = '#/accueil'; });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const m = valider(i); if (m) { err.hidden = false; err.textContent = m; return; }
      if (i < n - 1) { i++; montrer(); } else finir();
    });
    montrer();
    return { aller: (k) => { i = k; montrer(); } };
  };

  // =====================================================================
  // ENTRÉE : présentation en trois temps, connexion par code, profil
  // =====================================================================
  // trois pages pleine couleur (palette de la landing), un grand personnage au trait ;
  // la dernière fait monter un panneau blanc pour entrer son numéro, sans écran de plus.
  // inspirée de deux références : une carte blanche (texte + personnage posé sur son bord),
  // une bande de couleur dessous avec le bouton ; à la fin, la bande grandit et devient l'inscription.
  const DIAPOS = [
    { bande: '#f08a4d', texte: '#0d2f61', cta: '#ffffff', rond: '#ffffff', ill: 'onb-1-partage', titre: 'Le même trajet,<br>à plusieurs.', phrase: 'ZEM 2.0 met en relation des passagers qui vont au même endroit. On partage la course, et les frais.' },
    { bande: '#0d2f61', texte: '#ffffff', cta: '#0d2f61', rond: '#0d2f61', ill: 'onb-2-gare', titre: 'Les gares et la route<br>dans la poche.', phrase: 'Tarifs, horaires et contacts des gares du Bénin, et votre itinéraire avec la durée estimée.' },
    { bande: '#0d2f61', texte: '#ffffff', cta: '#ffffff', ill: 'onb-3-part', titre: 'Chacun paie<br>sa part.', phrase: '' },
  ];
  const bienvenue = () => ({ nav: false, plein: true, html: `
    <section class="onb" data-onb>
      <div class="onb__carte">
        <div class="onb__haut"><div class="onb__barre" data-barre>${DIAPOS.map(() => '<i></i>').join('')}</div><button class="onb__passer" type="button" data-passer>Passer</button></div>
        <div class="onb__texte" data-texte-bloc><h1 data-titre></h1><p data-phrase></p></div>
        <div class="onb__illus" data-scene></div>
      </div>
      <div class="onb__bande">
        <button class="onb__cta" type="button" data-suivant><span data-cta>Suivant</span><span class="rond">${ico('fleche')}</span></button>
        <form class="onb__form" data-feuille novalidate hidden>
          <h2>Chacun paie sa part.<br>Rejoignez-nous.</h2>
          <p>En espèces ou par Mobile Money. Votre numéro suffit : on vous envoie un code à 6 chiffres.</p>
          <input class="saisie" name="id" inputmode="tel" autocomplete="tel" placeholder="01 97 12 34 56" aria-label="Téléphone ou e-mail">
          <p class="erreur" data-err hidden></p>
          <button class="btn btn--plein btn--fleche onb__envoyer" type="submit"><span>Recevoir le code</span><span class="rond">${ico('fleche')}</span></button>
          <button class="onb__demo" type="button" data-demo>Explorer avec un compte de démonstration</button>
        </form>
      </div>
    </section>`,
    apres: (el) => {
      let i = 0; const zone = el.querySelector('[data-onb]'), form = el.querySelector('[data-feuille]');
      const montrer = () => {
        const d = DIAPOS[i], der = i === DIAPOS.length - 1;
        zone.style.setProperty('--b', d.bande); zone.style.setProperty('--t', d.texte); zone.style.setProperty('--ct', d.cta); zone.style.setProperty('--rb', d.rond || d.bande);
        document.querySelector('meta[name=theme-color]')?.setAttribute('content', '#ffffff');
        el.querySelectorAll('[data-barre] i').forEach((x, j) => x.classList.toggle('fait', j <= i));
        el.querySelector('[data-titre]').innerHTML = d.titre; el.querySelector('[data-phrase]').textContent = d.phrase;
        el.querySelector('[data-scene]').innerHTML = `<img src="illustrations/${d.ill}.webp" alt="">`;
        const t = el.querySelector('[data-texte-bloc]'); t.classList.remove('entre'); void t.offsetWidth; t.classList.add('entre');
        el.querySelector('[data-cta]').textContent = i === 0 ? 'Commencer' : 'Suivant';
        zone.classList.toggle('onb--fin', der); form.hidden = !der; el.querySelector('[data-suivant]').hidden = der;
        el.querySelector('[data-passer]').style.visibility = der ? 'hidden' : '';
      };
      const aller = (k) => { i = Math.max(0, Math.min(DIAPOS.length - 1, k)); montrer(); };
      el.querySelector('[data-suivant]').addEventListener('click', () => aller(i + 1));
      el.querySelector('[data-passer]').addEventListener('click', () => aller(DIAPOS.length - 1));
      el.querySelector('[data-demo]').addEventListener('click', () => { ZEM.connecterDemo('u-moi'); location.hash = '#/accueil'; });
      form.addEventListener('submit', (e) => {
        e.preventDefault(); const v = form.id.value.trim(), err = el.querySelector('[data-err]');
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || v.replace(/[\s+]/g, '').replace(/^229/, '').length >= 8;
        if (!ok) { err.hidden = false; err.textContent = 'Indiquez un numéro béninois (8 chiffres ou plus) ou une adresse e-mail.'; form.id.setAttribute('aria-invalid', 'true'); return; }
        ZEM.envoyerCode(v); location.hash = '#/code';
      });
      // on glisse du doigt d'une page à l'autre (pas sur le formulaire)
      let x0 = null;
      zone.addEventListener('touchstart', (e) => { x0 = e.target.closest('form') ? null : e.touches[0].clientX; }, { passive: true });
      zone.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) aller(i + (dx < 0 ? 1 : -1)); });
      montrer();
    },
  });

  const attendTrajet = () => { try { return /^#\/(trajet|rejoindre)/.test(sessionStorage.getItem('zem-apres') || ''); } catch { return false; } };
  const connexion = (p) => {
    const connu = ZEM.appareilConnu();
    // ce téléphone a déjà servi : on se reconnecte d'un appui, sans code
    if (connu && !p.get('autre')) return { nav: false, plein: true, html: `
    <div class="adm-onb adm-onb--membre">
      <div class="adm-onb__carte">
        <div class="adm-onb__haut"><span class="adm-onb__puce">${ico(p.get('sortie') ? 'coche' : 'bouclier')}${p.get('sortie') ? 'Vous êtes déconnecté' : 'Bon retour'}</span><a href="#/bienvenue">Découvrir ZEM 2.0</a></div>
        <div class="adm-onb__texte"><h1>Re-bonjour,<br>${esc(connu.prenom)}.</h1>
          <p>On reprend la route ? Un appui suffit.</p></div>
        <div class="adm-onb__illus"><img src="illustrations/bienvenue.webp" alt=""></div>
      </div>
      <div class="adm-onb__bande">
        <div class="reco">
          <button class="reco__compte" type="button" data-reco>${avatar(connu)}<span><b>Continuer en tant que ${esc(connu.prenom)}</b><small>${esc(connu.tel.replace(/(\d\d) (\d\d) (\d\d)$/, '•• •• $3'))}</small></span><span class="adm-go__rond">${ico('fleche')}</span></button>
          <a class="adm-demo" href="#/connexion?autre=1">Utiliser un autre numéro</a>
          <button class="adm-demo reco__oublier" type="button" data-oublier>Oublier ce téléphone</button>
        </div>
      </div>
    </div>`,
      apres: (el) => {
        el.querySelector('[data-reco]').addEventListener('click', () => { const r = ZEM.reconnecter(); if (r.ok) { toast(`Bon retour, ${r.membre.prenom} !`); location.hash = ZEM.prendreApres(); } else location.replace('#/connexion?autre=1'); });
        el.querySelector('[data-oublier]').addEventListener('click', () => { ZEM.oublierAppareil(); toast('Ce téléphone est oublié. Un code sera demandé.'); location.replace('#/connexion?autre=1'); });
      } };
    return connexionNumero(p);
  };
  const connexionNumero = (p) => ({ nav: false, plein: true, html: `
    <div class="adm-onb adm-onb--membre">
      <div class="adm-onb__carte">
        <div class="adm-onb__haut"><span class="adm-onb__puce">${ico(p.get('sortie') ? 'coche' : 'telephone')}${p.get('sortie') ? 'Vous êtes déconnecté' : 'Connexion'}</span><a href="#/bienvenue">Découvrir ZEM 2.0</a></div>
        <div class="adm-onb__texte">${attendTrajet() ? `<h1>Un trajet vous<br>attend.</h1>
          <p>Déjà membre : entrez votre numéro, vous arrivez sur le trajet pour réserver. Pas encore de compte : le même numéro crée votre compte, avec une vérification d’identité.</p>` : `<h1>${p.get('sortie') ? 'À bientôt,<br>ou tout de suite.' : 'Content de<br>vous revoir.'}</h1>
          <p>Votre numéro suffit : on vous envoie un code à 6 chiffres, sans mot de passe à retenir.</p>`}</div>
        <div class="adm-onb__illus"><img src="illustrations/code-sms.webp" alt=""></div>
      </div>
      <div class="adm-onb__bande">
        <form novalidate>
          <label class="adm-champ"><span>Téléphone ou e-mail</span><span class="adm-saisie"><input name="id" inputmode="tel" autocomplete="username" placeholder="01 97 12 34 56" required></span></label>
          <p class="erreur" data-err role="alert" hidden></p>
          <button class="adm-go" type="submit"><span>Recevoir le code</span><span class="adm-go__rond">${ico('fleche')}</span></button>
          <button class="adm-demo" type="button" data-remplir>Démonstration : utiliser le 01 97 12 34 56</button>
        </form>
      </div>
    </div>`,
    apres: (el) => { el.querySelector('[data-remplir]').addEventListener('click', () => { const i = el.querySelector('[name=id]'); i.value = '01 97 12 34 56'; i.focus(); }); el.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault(); const v = e.target.id.value.trim(), err = el.querySelector('[data-err]');
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || v.replace(/[\s+]/g, '').replace(/^229/, '').length >= 8;
      if (!ok) { err.hidden = false; err.textContent = 'Indiquez un numéro béninois (8 chiffres ou plus) ou une adresse e-mail.'; e.target.id.closest('.adm-saisie').classList.add('ko'); return; }
      ZEM.envoyerCode(v); location.hash = '#/code';
    }); },
  });

  const code = () => {
    const o = ZEM.E.otp; if (!o) return { redirige: '#/connexion' };
    return { nav: false, plein: true, html: `
    <section class="formulaire-public">
      ${haut('')}
      <form class="corps" novalidate>
        ${image('code-sms', 'illus-img illus-img--tete')}<h1 class="question">Entrez le code reçu</h1>
        <p class="sous-titre">Envoyé à <b>${esc(o.identifiant)}</b>.</p>
        <div class="code-otp">${'<input inputmode="numeric" maxlength="1" autocomplete="one-time-code" aria-label="Chiffre">'.repeat(6)}</div>
        <div class="demo-code">Démonstration · votre code : <b>${o.code}</b></div>
        <p class="erreur" data-err hidden></p>
        <button class="btn btn--nuit btn--plein btn--fleche" type="submit">${fleche('Valider')}</button>
        <button class="btn btn--clair btn--plein" type="button" data-renvoyer>Renvoyer le code</button>
      </form>
    </section>`,
      apres: (el) => {
        const cases = [...el.querySelectorAll('.code-otp input')];
        cases[0].focus();
        cases.forEach((c, i) => {
          c.addEventListener('input', () => { c.value = c.value.replace(/\D/g, '').slice(-1); if (c.value && cases[i + 1]) cases[i + 1].focus(); });
          c.addEventListener('keydown', (e) => { if (e.key === 'Backspace' && !c.value && cases[i - 1]) cases[i - 1].focus(); });
          c.addEventListener('paste', (e) => { const t = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (t) { e.preventDefault(); t.split('').forEach((x, j) => { if (cases[j]) cases[j].value = x; }); cases[Math.min(5, t.length)].focus(); } });
        });
        el.querySelector('[data-renvoyer]').addEventListener('click', () => { ZEM.envoyerCode(o.identifiant); location.reload(); });
        el.querySelector('form').addEventListener('submit', (e) => {
          e.preventDefault(); const r = ZEM.verifierCode(cases.map((c) => c.value).join('')), err = el.querySelector('[data-err]');
          if (r.erreur) { err.hidden = false; err.textContent = r.erreur === 'suspendu' ? 'Ce compte est suspendu. Contactez l’équipe ZEM 2.0.' : 'Code incorrect. Vérifiez les 6 chiffres.'; return; }
          location.hash = r.admin ? '#/admin' : r.nouveau ? '#/inscription' : ZEM.prendreApres();
        });
      } };
  };

  const inscription = () => {
    const o = ZEM.E.otp || {}; const estTel = /^\+?\d/.test(o.identifiant || '');
    return { nav: false, plein: true, html: `
    <section class="formulaire-public">
      ${haut('')}
      <form class="corps" novalidate>
        ${image('bienvenue', 'illus-img illus-img--tete')}<h1 class="question">Faisons connaissance.</h1>
        <p class="sous-titre">Les autres membres voient votre prénom, votre note et vos trajets. Rien d’autre sans votre accord.</p>
        <div class="deux"><label class="champ"><span>Prénom</span><input class="saisie" name="prenom" required autocomplete="given-name"></label>
        <label class="champ"><span>Nom</span><input class="saisie" name="nom" required autocomplete="family-name"></label></div>
        <label class="champ"><span>Téléphone</span><input class="saisie" name="tel" inputmode="tel" value="${estTel ? esc(o.identifiant) : ''}" placeholder="+229 01 …" required></label>
        <label class="champ"><span>E-mail (facultatif)</span><input class="saisie" name="mail" inputmode="email" value="${estTel ? '' : esc(o.identifiant || '')}"></label>
        <label style="display:flex;gap:12px;font-size:14px;align-items:flex-start"><input type="checkbox" name="ok" required style="width:22px;height:22px;flex:none;accent-color:#141414"> <span>J’ai lu les <a class="lien" href="#/regles">règles de fonctionnement</a> : ZEM 2.0 met en relation des passagers et ne fournit pas de chauffeur.</span></label>
        <p class="erreur" data-err hidden></p>
        <button class="btn btn--nuit btn--plein btn--fleche" type="submit">${fleche('Créer mon compte')}</button>
      </form>
    </section>`,
      apres: (el) => el.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault(); const f = e.target, err = el.querySelector('[data-err]');
        if (!f.prenom.value.trim() || !f.nom.value.trim() || !f.tel.value.trim()) { err.hidden = false; err.textContent = 'Prénom, nom et téléphone sont nécessaires.'; return; }
        if (!f.ok.checked) { err.hidden = false; err.textContent = 'Merci d’accepter les règles de fonctionnement.'; return; }
        ZEM.creerCompte({ prenom: f.prenom.value.trim(), nom: f.nom.value.trim(), tel: f.tel.value.trim(), mail: f.mail.value.trim() });
        toast('Compte créé. Dernière étape : vérifier votre identité.'); location.hash = '#/identite?suite=1';
      }) };
  };

  // =====================================================================
  // ACCUEIL
  // =====================================================================
  const CACHES_ACCUEIL = ['t-103', 't-107'];
  const accueil = () => {
    const m = ZEM.moi(), h = new Date().getHours();
    // Ces deux trajets de démonstration restent dans l'app mais ne sont plus mis en avant à l'accueil (demande du 27/11).
    const prochains = ZEM.rechercher().filter((t) => !CACHES_ACCUEIL.includes(t.id)).slice(0, 4);
    const ref = position || D.VILLES.Cotonou;
    const gares = [...ZEM.E.gares].sort((a, b) => ZEM.haversine(ref, [a.lat, a.lng]) - ZEM.haversine(ref, [b.lat, b.lng])).slice(0, 3);
    const mesProchains = ZEM.E.demandes.filter((d) => d.passager === m.id && d.statut === 'acceptee').map((d) => ZEM.trajet(d.trajet)).filter((t) => t && ['publie', 'complet', 'confirme'].includes(t.statut));
    const enAttente = ZEM.E.demandes.filter((d) => d.statut === 'en-attente' && ZEM.trajet(d.trajet)?.organisateur === m.id).length;
    const mesDemandes = ZEM.E.demandes.filter((d) => d.passager === m.id && ['en-attente', 'acceptee'].includes(d.statut)).length;
    const p0 = mesProchains[0];
    const aPayer = ZEM.E.demandes.find((d) => d.passager === m.id && d.statut === 'acceptee' && d.paiement === 'momo' && !ZEM.E.transactions.some((x) => x.demande === d.id) && ['publie', 'complet', 'confirme'].includes(ZEM.trajet(d.trajet)?.statut));
    const tPayer = aPayer && ZEM.trajet(aPayer.trajet), frPayer = aPayer && ZEM.frais(tPayer.contribution, aPayer.places, 'momo');
    return { titre: 'Accueil', html: `
    <header class="salut">
      <h1 class="grand-titre">${h < 18 ? 'Bonjour' : 'Bonsoir'},<br>${esc(m.prenom)}<em>.</em></h1>
      <div class="salut__droite">${bulles()}${cloche()}<a href="#/profil" aria-label="Mon profil">${avatar(m, 'avatar--btn')}</a></div>
    </header>
    <div class="contenu">
      ${aPayer ? `<a class="a-payer" href="#/paiement/${aPayer.id}">
          <span class="a-payer__corps"><small>Place acceptée · ${esc(tPayer.depart.ville)} → ${esc(tPayer.arrivee.ville)}</small><b>Payez votre part : ${F(frPayer.total)}</b><small>Par Mobile Money, gardé jusqu’à la fin du trajet.</small></span>
          <span class="rond">${ico('fleche')}</span></a>` : ''}
      <form class="trajet-saisie" data-recherche>
        <div class="point" data-choisir="de"><span class="puce-de"></span><span><small>Départ</small><b class="vide-val" data-v="de">D’où partez-vous ?</b></span></div><hr>
        <div class="point" data-choisir="a"><span class="puce-a"></span><span><small>Destination</small><b class="vide-val" data-v="a">Où allez-vous ?</b></span></div>
        <button class="inverser" type="button" data-inverser aria-label="Inverser départ et destination">${ico('inverser')}</button>
        <div style="padding:6px 4px 4px"><button class="btn btn--nuit btn--plein btn--fleche" type="submit">${fleche('Voir l’itinéraire')}</button></div>
      </form>
      ${p0 ? `<a class="suggestion" href="#/trajet/${p0.id}">
          <div class="suggestion__carte" data-mini></div><div class="suggestion__voile"></div>
          <span class="suggestion__etiquette">${etiquette('Votre prochain trajet', 'e-citron', 'coche')}</span>
          <div class="suggestion__bas"><span style="flex:1"><small>${esc(quand(p0))}</small><b>${esc(p0.depart.ville)} → ${esc(p0.arrivee.ville)}</b><small>Rendez-vous : ${esc(p0.rdv)}</small></span><span class="rond rond--citron">${ico('fleche')}</span></div>
        </a>` : ''}
      <div class="tuiles">
        <a class="tuile tuile--citron tuile--large" href="#/publier"><span style="flex:1"><b>Vous partez ?<br>Proposez le trajet.</b><br><small>Trouvez des passagers, partagez les frais.</small></span><span class="rond">${ico('plus')}</span></a>
        <a class="tuile tuile--ciel" href="#/gares"><span class="pastille" style="background:#fff">${ico('gare')}</span><span><b>Les gares</b><br><small>${ZEM.E.gares.length} gares et relais</small></span></a>
        <a class="tuile tuile--nuit" href="#/mes-trajets?onglet=${enAttente ? 'publies' : 'demandes'}"><span class="chiffre-cle">${enAttente || mesDemandes}</span><span><b>${enAttente ? `Demande${enAttente > 1 ? 's' : ''} à traiter` : 'Mes demandes'}</b><br><small>${enAttente ? 'sur vos trajets' : 'en cours'}</small></span></a>
      </div>
      <div class="section-titre"><h2>Ça part bientôt</h2><a href="#/trajets">Tout voir</a></div>
      ${prochains.length ? prochains.map((t) => carteTrajet(t)).join('') : vide('vide-trajets', 'Aucun trajet pour l’instant', 'Proposez le vôtre : d’autres passagers pourront le rejoindre.')}
      <div class="section-titre"><h2>Gares proches</h2><a href="#/gares">Toutes</a></div>
      <div class="carte liste">${gares.map((g) => ligneGare(g, ref)).join('')}</div>
      <div class="encadre encadre--nuit">${ico('bouclier')}<span>${PRUDENCE}</span></div>
    </div>`,
      apres: (el) => {
        const choix = { de: null, a: null };
        const maj = () => { for (const k of ['de', 'a']) { const b = el.querySelector(`[data-v="${k}"]`); b.textContent = choix[k] ? nomLieu(choix[k]) : (k === 'de' ? 'D’où partez-vous ?' : 'Où allez-vous ?'); b.classList.toggle('vide-val', !choix[k]); } };
        el.querySelectorAll('[data-choisir]').forEach((p) => p.addEventListener('click', () => choisirLieu(p.dataset.choisir === 'de' ? 'Départ' : 'Destination', (l) => { choix[p.dataset.choisir] = l; maj(); })));
        el.querySelector('[data-inverser]').addEventListener('click', () => { [choix.de, choix.a] = [choix.a, choix.de]; maj(); });
        el.querySelector('[data-recherche]').addEventListener('submit', (e) => {
          e.preventDefault();
          if (!choix.de) return choisirLieu('Départ', (l) => { choix.de = l; maj(); });
          if (!choix.a) return choisirLieu('Destination', (l) => { choix.a = l; maj(); });
          location.hash = `#/itineraire?de=${enc(choix.de)}&a=${enc(choix.a)}`;
        });
        if (p0) {
          const zone = el.querySelector('[data-mini]');
          const mp = carte(zone);
          if (mp) { ['dragging', 'touchZoom', 'scrollWheelZoom', 'doubleClickZoom', 'boxZoom', 'keyboard'].forEach((k) => mp[k]?.disable()); trace(mp, ZEM.coord(p0.depart.ville, p0.depart.lieu), ZEM.coord(p0.arrivee.ville, p0.arrivee.lieu)); }
        }
      } };
  };
  const ligneGare = (g, ref) => `<a class="ligne ligne--clic" href="#/gare/${g.id}">
      <span class="pastille ${g.type === 'relais' ? 'pastille--relais' : 'pastille--ciel'}">${ico(g.type === 'relais' ? 'pin' : 'gare')}</span>
      <span class="ligne__corps"><span class="ligne__titre">${esc(g.nom)}</span><br><span class="ligne__sous">${esc(g.ville)} · ${g.destinations.length} destination${g.destinations.length > 1 ? 's' : ''}${ref ? ` · ${ZEM.haversine(ref, [g.lat, g.lng]) < 1 ? 'moins d’1 km' : Math.round(ZEM.haversine(ref, [g.lat, g.lng])) + ' km'}` : ''}</span></span>
      ${g.confirme ? '' : etiquette('À confirmer', 'e-jaune')}${ico('chevron', 'chevron')}</a>`;
  const parcoursLieux = (de, deV, a, aV) => `<div class="parcours"><span class="puce-de"></span><span><b>${esc(de)}</b><small>${esc(deV)}</small></span><span class="tige"></span><span></span><span class="puce-a"></span><span><b>${esc(a)}</b><small>${esc(aV)}</small></span></div>`;

  // =====================================================================
  // ÉTAPE 3 : ITINÉRAIRE
  // =====================================================================
  const itineraire = (p) => {
    const de = dec(p.get('de')), a = dec(p.get('a'));
    if (!de || !a) return { redirige: '#/accueil' };
    const cDe = coordLieu(de), cA = coordLieu(a), est = ZEM.estimer(cDe, cA);
    const vDe = de.lieu === 'Ma position' ? villeProche(cDe) : de.ville;
    const options = ZEM.E.gares.filter((g) => g.ville === vDe).flatMap((g) => g.destinations.filter((x) => x.ville === a.ville).map((x) => ({ g, x })));
    const partages = ZEM.rechercher({ de: { ville: vDe, lieu: de.lieu === 'Ma position' ? '' : de.lieu }, a });
    return { titre: 'Itinéraire', html: `
      ${haut('')}
      ${titrePage(`${esc(vDe)} <em>→</em><br>${esc(a.ville)}`)}
      <div class="contenu">
        <div class="carte-geo carte-geo--haute" data-carte></div>
        <div class="chiffres"><div class="chiffre" style="background:var(--nuit);color:#fff"><b>${est.km}<small style="font-size:14px"> km</small></b><small>Distance</small></div><div class="chiffre"><b>${duree(est.minutes)}</b><small>Durée estimée</small></div><div class="chiffre"><b>${partages.length}</b><small>Trajet${partages.length > 1 ? 's' : ''} partagé${partages.length > 1 ? 's' : ''}</small></div></div>
        <div class="carte carte--pad">${parcoursLieux(nomLieu(de), vDe, nomLieu(a), a.ville)}</div>
        <p class="aide" style="margin:-4px 4px 0">Estimation selon la distance et le type de route ; la durée réelle dépend de la circulation.</p>
        <div class="section-titre"><h2>Ils font ce trajet</h2></div>
        ${partages.length ? partages.map((t) => carteTrajet(t)).join('') : vide('vide-trajets', 'Personne ne fait ce trajet pour l’instant', 'Proposez-le : les membres qui vont au même endroit pourront vous rejoindre et partager les frais.')}
        <a class="btn btn--citron btn--plein btn--fleche" href="#/publier?de=${enc(de.lieu === 'Ma position' ? { ville: vDe } : de)}&a=${enc(a)}">${fleche('Proposer ce trajet', '', '')}</a>
        <div class="section-titre"><h2>Depuis les gares</h2></div>
        ${options.length ? `<div class="carte liste">${options.map(({ g, x }) => `<a class="ligne ligne--clic" href="#/gare/${g.id}">
            <span class="pastille pastille--peche">${ico(x.modes.includes('Bus') ? 'bus' : 'taxi')}</span>
            <span class="ligne__corps"><span class="ligne__titre">${esc(g.nom)}</span><br><span class="ligne__sous">${esc(x.modes.join(' · '))} · ${duree(x.duree)} · ${esc(x.horaires)}</span></span>
            <span style="text-align:right;white-space:nowrap"><b>${F(x.tarif[0])}</b><br><span class="ligne__sous">à ${F(x.tarif[1])}</span></span></a>`).join('')}</div>`
          : `<div class="carte vide"><span>Aucune liaison connue depuis les gares de ${esc(vDe)} vers ${esc(a.ville)}.</span><a class="lien" href="#/gares?ville=${encodeURIComponent(vDe)}">Voir les gares de ${esc(vDe)}</a></div>`}
      </div>`,
      apres: (el) => { const m = carte(el.querySelector('[data-carte]')); trace(m, cDe, cA); } };
  };

  // =====================================================================
  // ÉTAPE 2 : GARES
  // =====================================================================
  const gares = (p) => {
    const ville = p.get('ville') || '';
    return { titre: 'Gares', html: `
      ${haut('', { droite: cloche() })}
      ${titrePage('Les gares<br><em>et relais.</em>', 'Tarifs, horaires et contacts, vérifiés par l’équipe ou signalés par les membres.')}
      <div class="contenu">
        <input class="saisie" type="search" placeholder="Rechercher une gare ou une ville" data-q value="${esc(ville)}" aria-label="Rechercher une gare">
        <div class="filtres" data-filtres><button type="button" data-f="proches" aria-pressed="false">${ico('cible')} Les plus proches</button><button type="button" data-f="gare" aria-pressed="false"><i class="legende legende--gare"></i>Gares routières</button><button class="filtre--relais" type="button" data-f="relais" aria-pressed="false"><i class="legende legende--relais"></i>Points relais ZEM</button><button type="button" data-f="confirme" aria-pressed="false">${ico('coche')}Vérifiées par l’équipe</button></div>
        <p class="aide">« Vérifiées par l’équipe » : tarifs, horaires et contacts contrôlés sur place par ZEM 2.0. Les autres viennent des membres et restent à confirmer.</p>
        <p class="aide" data-pos-info hidden></p>
        <div class="carte-geo" data-carte></div>
        <button class="btn btn--clair btn--plein" type="button" data-hors-ligne>${ico('wifi')}<span>${LOCALISATION.carteGardee() ? 'Carte du Bénin disponible hors connexion' : 'Garder la carte du Bénin hors connexion'}</span></button>
        <div class="carte liste" data-liste></div>
        <div class="encadre encadre--jaune">${ico('info')}<span>Les informations « à confirmer » viennent de membres ou d’anciens relevés. Vérifiez sur place et <a class="lien" href="#/signaler?cible=probleme">signalez une erreur</a>.</span></div>
      </div>`,
      apres: (el) => {
        const m = carte(el.querySelector('[data-carte]'), { centre: D.VILLES.Cotonou, zoom: 7 });
        const couche = m && L.layerGroup().addTo(m);
        const f = { proches: false, gare: false, relais: false, confirme: false };
        const rendre = () => {
          const q = el.querySelector('[data-q]').value.trim().toLowerCase();
          let l = ZEM.E.gares.filter((g) => !q || `${g.nom} ${g.ville} ${g.quartier}`.toLowerCase().includes(q))
            .filter((g) => (!f.gare && !f.relais) || (f.gare && g.type === 'gare') || (f.relais && g.type === 'relais'))
            .filter((g) => !f.confirme || g.confirme);
          const ref = f.proches && position ? position : null;
          if (ref) l = l.sort((a, b) => ZEM.haversine(ref, [a.lat, a.lng]) - ZEM.haversine(ref, [b.lat, b.lng]));
          el.querySelector('[data-liste]').innerHTML = l.length ? l.map((g) => ligneGare(g, ref)).join('') : `<div class="vide"><span>Aucune gare ne correspond.</span></div>`;
          if (couche) {
            couche.clearLayers();
            l.forEach((g) => L.marker([g.lat, g.lng], { icon: repere(g.type === 'relais' ? 'repere--relais' : '', '') }).bindPopup(`<b>${esc(g.nom)}</b><br>${esc(g.ville)}<br><a href="#/gare/${g.id}">Voir la fiche</a>`).addTo(couche));
            if (ref) L.marker(ref, { icon: L.divIcon({ className: '', html: '<span class="repere repere--moi"></span>', iconSize: [18, 18] }) }).addTo(couche);
            if (l.length) m.fitBounds(l.map((g) => [g.lat, g.lng]).concat(ref ? [ref] : []), { padding: [30, 30], maxZoom: 13 });
          }
        };
        el.querySelector('[data-hors-ligne]').addEventListener('click', async (e) => {
          const b = e.currentTarget, t = b.querySelector('span'); if (b.disabled) return; b.disabled = true;
          try { await LOCALISATION.telechargerCarte((n, total) => { t.textContent = `Téléchargement de la carte… ${Math.round(n / total * 100)} %`; });
            t.textContent = 'Carte du Bénin disponible hors connexion'; toast('Carte gardée : elle s’ouvre même sans réseau.'); }
          catch { t.textContent = 'Téléchargement impossible : réessayez avec du réseau'; }
          b.disabled = false;
        });
        el.querySelector('[data-q]').addEventListener('input', rendre);
        el.querySelector('[data-filtres]').addEventListener('click', async (e) => {
          const b = e.target.closest('[data-f]'); if (!b) return;
          f[b.dataset.f] = !f[b.dataset.f]; b.setAttribute('aria-pressed', String(f[b.dataset.f]));
          if (b.dataset.f === 'proches' && f.proches && !position) {
            const info = el.querySelector('[data-pos-info]'); info.hidden = false; info.textContent = 'Localisation en cours…';
            try { await localiser(); info.textContent = precision ? `Position trouvée, à ${precision < 1000 ? precision + ' m' : Math.round(precision / 100) / 10 + ' km'} près.` : 'Position trouvée.'; } catch { info.textContent = 'Position introuvable : tapez votre ville dans la recherche.'; f.proches = false; b.setAttribute('aria-pressed', 'false'); }
          }
          rendre();
        });
        rendre();
      } };
  };

  const garePage = (p, gid) => {
    const g = ZEM.gare(gid); if (!g) return { redirige: '#/gares' };
    return { titre: g.nom, html: `
      ${haut('')}
      <div class="contenu" style="padding-top:0">
        <div class="carte-geo" data-carte></div>
        <div class="carte carte--pad" style="display:grid;gap:14px;background:${g.type === 'relais' ? 'var(--vert-relais-doux)' : 'var(--ciel)'}">
          <div style="display:flex;gap:8px;flex-wrap:wrap">${etiquette(g.type === 'relais' ? 'Point relais ZEM 2.0' : 'Gare routière', g.type === 'relais' ? 'e-relais' : 'e-blanc', g.type === 'relais' ? 'pin' : 'gare')}${g.confirme ? etiquette('Vérifiée par l’équipe', 'e-nuit', 'coche') : etiquette('À confirmer', 'e-jaune', 'alerte')}</div>
          <div><h1 class="question" style="font-size:30px">${esc(g.nom)}</h1><span class="ligne__sous" style="color:#141414a6">${esc(g.quartier)}, ${esc(g.ville)}</span></div>
          <div class="recap"><div><span>Ouverture</span><b>${esc(g.ouverture)}</b></div><div><span>Mise à jour</span><b>${esc(g.maj.split('-').reverse().join('/'))}</b></div></div>
          ${g.services.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap">${g.services.map((s) => etiquette(s, 'e-blanc')).join('')}</div>` : ''}
        </div>
        <div class="section-titre"><h2>Destinations</h2></div>
        <div class="carte liste">${g.destinations.map((x) => `<div class="ligne">
            <span class="pastille pastille--peche">${ico(x.modes.includes('Bus') ? 'bus' : x.modes.includes('Trajet partagé') ? 'personnes' : 'taxi')}</span>
            <span class="ligne__corps"><span class="ligne__titre">${esc(x.ville)}</span><br><span class="ligne__sous">${esc(x.modes.join(' · '))} · ${duree(x.duree)}</span><br><span class="ligne__sous">${esc(x.horaires)}</span></span>
            <span style="text-align:right;white-space:nowrap"><b>${F(x.tarif[0])}</b><br><span class="ligne__sous">à ${F(x.tarif[1])}</span></span></div>`).join('') || '<div class="vide">Aucune destination renseignée.</div>'}</div>
        <div class="section-titre"><h2>Contacts</h2></div>
        <div class="carte liste">${g.contacts.length ? g.contacts.map((c) => `<a class="ligne ligne--clic" href="tel:${c.replace(/\s/g, '')}"><span class="pastille pastille--citron">${ico('tel')}</span><span class="ligne__corps"><span class="ligne__titre">${esc(c)}</span><br><span class="ligne__sous">Appeler la gare</span></span>${ico('chevron', 'chevron')}</a>`).join('') : `<div class="vide"><span>Aucun contact connu. Vous en avez un ? Signalez-le.</span></div>`}</div>
        <div class="btns"><a class="btn btn--nuit" href="#/itineraire?de=${enc({ ville: g.ville, lieu: g.nom })}&a=${enc({ ville: g.destinations[0]?.ville || 'Cotonou' })}">${ico('route')}Itinéraire</a><a class="btn btn--clair" href="#/signaler?cible=gare&id=${g.id}">${ico('drapeau')}Signaler</a></div>
      </div>`,
      apres: (el) => { const m = carte(el.querySelector('[data-carte]'), { centre: [g.lat, g.lng], zoom: 15 }); if (m) L.marker([g.lat, g.lng], { icon: repere(g.type === 'relais' ? 'repere--relais' : '', '') }).addTo(m); } };
  };

  // =====================================================================
  // ÉTAPE 4 : TRAJETS PARTAGÉS
  // =====================================================================
  const trajets = (p) => {
    const de = dec(p.get('de')), a = dec(p.get('a'));
    return { titre: 'Trajets', html: `
      ${haut('', { retour: false, droite: cloche() })}
      ${titrePage('Trouver<br><em>un trajet.</em>')}
      <div class="contenu">
        <div class="trajet-saisie">
          <div class="point" data-choisir="de"><span class="puce-de"></span><span><small>Départ</small><b class="${de ? '' : 'vide-val'}" data-v="de">${de ? esc(nomLieu(de)) : 'Toutes les villes'}</b></span></div><hr>
          <div class="point" data-choisir="a"><span class="puce-a"></span><span><small>Destination</small><b class="${a ? '' : 'vide-val'}" data-v="a">${a ? esc(nomLieu(a)) : 'Toutes les villes'}</b></span></div>
          ${de || a ? `<button class="inverser" type="button" data-effacer aria-label="Effacer la recherche">${ico('croix')}</button>` : ''}
        </div>
        <div class="filtres" data-jours><button type="button" data-j="" aria-pressed="true">Tous</button><button type="button" data-j="0" aria-pressed="false">Aujourd’hui</button><button type="button" data-j="1" aria-pressed="false">Demain</button><button type="button" data-j="2" aria-pressed="false">Après-demain</button></div>
        <div data-liste style="display:grid;gap:12px"></div>
      </div>`,
      apres: (el) => {
        let jours = null;
        const rendre = () => {
          const l = ZEM.rechercher({ de, a, jours });
          el.querySelector('[data-liste]').innerHTML = l.length ? l.map((t) => carteTrajet(t)).join('')
            : vide('vide-trajets', 'Aucun trajet ne correspond', 'Élargissez la recherche, ou proposez ce trajet vous-même.', `<a class="btn btn--citron btn--petit" href="#/publier${de || a ? `?de=${de ? enc(de) : ''}&a=${a ? enc(a) : ''}` : ''}">${ico('plus')}Proposer un trajet</a>`);
        };
        el.querySelectorAll('[data-choisir]').forEach((pt) => pt.addEventListener('click', () => choisirLieu(pt.dataset.choisir === 'de' ? 'Départ' : 'Destination', (l) => {
          const q = new URLSearchParams(location.hash.split('?')[1] || ''); q.set(pt.dataset.choisir, `${l.ville}|${l.lieu === 'Ma position' ? '' : l.lieu}`); location.hash = `#/trajets?${q}`;
        })));
        el.querySelector('[data-effacer]')?.addEventListener('click', () => { location.hash = '#/trajets'; });
        el.querySelector('[data-jours]').addEventListener('click', (e) => { const b = e.target.closest('[data-j]'); if (!b) return; jours = b.dataset.j === '' ? null : +b.dataset.j; el.querySelectorAll('[data-j]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); rendre(); });
        rendre();
      } };
  };

  const trajetPage = (p, tid) => {
    const t = ZEM.trajet(tid); if (!t) return { redirige: '#/trajets' };
    const m = ZEM.moi(), o = ZEM.membre(t.organisateur), estOrg = t.organisateur === m.id;
    const [mode] = MODES[t.mode] || MODES.vehicule;
    const maDemande = ZEM.E.demandes.find((d) => d.trajet === tid && d.passager === m.id && d.statut !== 'refusee');
    const demandes = ZEM.E.demandes.filter((d) => d.trajet === tid);
    const acceptees = demandes.filter((d) => d.statut === 'acceptee'), attente = demandes.filter((d) => d.statut === 'en-attente');
    const libres = ZEM.placesLibres(t), avant = (ZEM.departDe(t) - Date.now()) / 36e5;
    const dejaAvis = ZEM.E.avis.some((x) => x.trajet === tid && x.auteur === m.id);
    let actions = '';
    if (estOrg) {
      actions = ['publie', 'complet', 'confirme'].includes(t.statut) ? `<div class="btns"><button class="btn btn--citron" type="button" data-terminer>${ico('coche')}Trajet terminé</button><button class="btn btn--rouge" type="button" data-annuler-trajet>Annuler</button></div>` : '';
    } else if (maDemande) {
      const st = STATUT_D[maDemande.statut];
      const tx = ZEM.E.transactions.find((x) => x.demande === maDemande.id);
      actions = `<div class="carte carte--pad" style="display:grid;gap:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b style="font:700 19px var(--titre)">Ma demande · ${maDemande.places} place${maDemande.places > 1 ? 's' : ''}</b>${etiquette(st[0], st[1])}</div>
        ${maDemande.statut === 'acceptee' ? `${image('demande-acceptee', 'illus-img illus-img--petit')}<div class="encadre encadre--vert">${ico('pin')}<span><b>Rendez-vous :</b> ${esc(t.rdv)}<br>${esc(quand(t))}. Soyez là 10 minutes avant.</span></div>` : ''}
        ${maDemande.statut === 'en-attente' ? `<div class="encadre encadre--info">${ico('horloge')}<span>${esc(o.prenom)} doit répondre. Sans réponse sous ${ZEM.REGLES.expirationDemandeH} h, la demande expire et rien ne vous est dû.</span></div>` : ''}
        ${maDemande.statut === 'acceptee' && maDemande.paiement === 'momo' && !tx && t.statut !== 'termine' ? `<a class="btn btn--nuit btn--plein btn--fleche" href="#/paiement/${maDemande.id}">${fleche('Payer ma part par Mobile Money')}</a>` : ''}
        ${tx ? `<div class="encadre encadre--info">${ico('argent')}<span>Payé par ${esc(tx.operateur)} · réf. ${esc(tx.ref)} · ${tx.statut === 'bloquee' ? 'versé à l’organisateur à la fin du trajet' : tx.statut === 'versee' ? 'versé' : 'remboursé'}</span></div>` : ''}
        ${maDemande.statut === 'acceptee' && maDemande.paiement === 'especes' ? `<div class="encadre encadre--jaune">${ico('argent')}<span>Vous réglez <b>${F(t.contribution * maDemande.places)}</b> en espèces à ${esc(o.prenom)}, au départ.</span></div>` : ''}
        ${['en-attente', 'acceptee'].includes(maDemande.statut) && t.statut !== 'termine' ? `<button class="btn btn--rouge btn--plein" type="button" data-annuler-demande>Annuler ma ${maDemande.statut === 'acceptee' ? 'place' : 'demande'}</button>` : ''}
        ${t.statut === 'termine' && maDemande.statut === 'acceptee' ? `<div class="fin-trajet">${image('trajet-termine', 'illus-img illus-img--petit')}<b>${dejaAvis ? 'Merci pour votre avis !' : 'Bien arrivé·e ?'}</b><span>${dejaAvis ? `Votre avis aide les autres membres à choisir avec qui voyager.` : `Dites comment s’est passé le trajet avec ${esc(o.prenom)}.`}</span></div>` : ''}
        ${t.statut === 'termine' && maDemande.statut === 'acceptee' && !dejaAvis ? `<button class="btn btn--citron btn--plein" type="button" data-avis>${ico('etoile')}Donner mon avis sur ${esc(o.prenom)}</button>` : ''}
      </div>`;
    } else if (t.statut === 'publie' && libres) {
      actions = '';
    }
    const statut = t.statut !== 'publie' ? etiquette(UI.STATUT_T[t.statut][0], UI.STATUT_T[t.statut][1]) : etiquette(`${libres} place${libres > 1 ? 's' : ''} libre${libres > 1 ? 's' : ''}`, 'e-nuit', 'personnes');
    return { titre: 'Trajet', html: `
      ${haut('', { droite: estOrg ? '' : `<a class="icone-btn" href="#/signaler?cible=trajet&id=${t.id}" aria-label="Signaler">${ico('drapeau')}</a>` })}
      <div class="contenu" style="padding-top:0">
        <div class="trajet trajet--grand trajet--${teinte(t.id)}">
          <div class="trajet__haut"><span class="trajet__quand">${esc(quand(t))}</span>${statut}</div>
          <div class="trajet__villes">${esc(t.depart.ville)} <span>→</span><br>${esc(t.arrivee.ville)}</div>
          ${parcoursLieux(t.depart.lieu || t.depart.ville, t.depart.ville, t.arrivee.lieu || t.arrivee.ville, t.arrivee.ville)}
          <div class="trajet__bas"><span class="ligne__corps"><span class="ligne__sous">Contribution aux frais</span></span><span class="trajet__prix">${F(t.contribution)}<small>par place</small></span></div>
        </div>
        ${!estOrg && ZEM.peutContacter(t.id) ? (() => {
          const n = ZEM.nonLusDe(t.id, m.id), peutRejoindre = !maDemande && t.statut === 'publie' && libres;
          const contacter = `<a class="btn ${peutRejoindre ? 'btn--clair' : 'btn--clair btn--plein'} discuter" href="#/discussion/${t.id}">${ico('message')}Contacter${peutRejoindre ? '' : ` ${esc(o.prenom)}`}${n ? `<i class="pastille-compte">${n}</i>` : ''}</a>`;
          if (peutRejoindre) return `<div class="btns annonce__actions">${contacter}<a class="btn btn--nuit" href="#/rejoindre/${t.id}">${ico('personnes')}Rejoindre</a></div>`;
          if (ZEM.peutAppeler(t.id, m.id)) return `<div class="btns annonce__actions">${contacter.replace('btn--plein ', '').replace(` ${esc(o.prenom)}`, '')}<button class="btn btn--nuit" type="button" data-appeler data-trajet="${t.id}" data-avec="${m.id}">${ico('tel')}Appeler</button></div>`;
          return contacter;
        })() : ''}
        <div class="carte-geo" data-carte></div>
        <div class="carte carte--pad recap">
          <div><span>Moyen</span><b>${esc(mode)}</b></div>
          <div><span>Rendez-vous</span><b style="text-align:right">${esc(t.rdv)}</b></div>
          <div><span>Règlement</span><b>${t.paiements.map((x) => (x === 'momo' ? 'Mobile Money' : 'Espèces')).join(' ou ')}</b></div>
          ${t.description ? `<p style="margin:4px 0 0;color:var(--encre-2)">« ${esc(t.description)} »</p>` : ''}
        </div>
        <a class="carte ligne ligne--clic" href="#/membre/${o.id}" style="padding:16px 18px">${avatar(o)}<span class="ligne__corps"><span class="ligne__titre">${esc(o.prenom)} ${esc(o.nom)}</span> ${note(o.note)}<br><span class="ligne__sous">Organise ce trajet · ${o.nbTrajets} trajets</span></span>${o.telVerifie ? etiquette('Vérifié', 'e-vert', 'bouclier') : ''}</a>
        ${actions}
        ${estOrg ? `
          <div class="section-titre"><h2>Demandes (${attente.length})</h2></div>
          ${attente.length ? `<div class="carte liste">${attente.map((d) => { const pm = ZEM.membre(d.passager); return `<div class="ligne" style="flex-wrap:wrap">${avatar(pm, 'avatar--orange')}<span class="ligne__corps"><span class="ligne__titre">${esc(pm.prenom)} ${esc(pm.nom)}</span> ${note(pm.note)}<br><span class="ligne__sous">${d.places} place${d.places > 1 ? 's' : ''} · ${d.paiement === 'momo' ? 'Mobile Money' : 'Espèces'}${d.message ? ` · « ${esc(d.message)} »` : ''}</span></span>
            <a class="icone-btn icone-msg" href="#/discussion/${t.id}/${pm.id}" aria-label="Écrire à ${esc(pm.prenom)}">${ico('message')}${ZEM.nonLusDe(t.id, pm.id) ? `<i>${ZEM.nonLusDe(t.id, pm.id)}</i>` : ''}</a>
            <span class="btns" style="width:100%"><button class="btn btn--citron btn--petit" type="button" data-rep="${d.id}" data-ok="1">${ico('coche')}Accepter</button><button class="btn btn--clair btn--petit" type="button" data-rep="${d.id}" data-ok="0">Refuser</button></span></div>`; }).join('')}</div>` : `<div class="carte vide"><span>Aucune demande en attente.</span></div>`}
          <div class="section-titre"><h2>Passagers (${acceptees.reduce((s, d) => s + d.places, 0)})</h2></div>
          ${acceptees.length ? `<div class="carte liste">${acceptees.map((d) => { const pm = ZEM.membre(d.passager); const tx = ZEM.E.transactions.find((x) => x.demande === d.id); return `<div class="ligne">${avatar(pm, 'avatar--orange')}<span class="ligne__corps"><span class="ligne__titre">${esc(pm.prenom)} ${esc(pm.nom)}</span><br><span class="ligne__sous">${d.places} place${d.places > 1 ? 's' : ''} · ${d.paiement === 'momo' ? (tx ? `Mobile Money payé (${tx.statut === 'versee' ? 'versé' : 'versé à la fin'})` : 'Mobile Money, en attente') : `espèces : ${F(t.contribution * d.places)} au départ`}</span></span><a class="icone-btn icone-msg" href="#/discussion/${t.id}/${pm.id}" aria-label="Écrire à ${esc(pm.prenom)}">${ico('message')}${ZEM.nonLusDe(t.id, pm.id) ? `<i>${ZEM.nonLusDe(t.id, pm.id)}</i>` : ''}</a><button class="icone-btn icone-appel" type="button" data-appeler data-trajet="${t.id}" data-avec="${pm.id}" aria-label="Appeler ${esc(pm.prenom)} (WhatsApp ou téléphone)">${ico('tel')}</button></div>`; }).join('')}</div>` : `<div class="carte vide"><span>Pas encore de passager.</span></div>`}` : ''}
        <div class="encadre encadre--nuit">${ico('bouclier')}<span>${PRUDENCE}</span></div>
        <a class="lien" href="#/regles" style="text-align:center">Règles d’annulation et de partage des frais</a>
      </div>`,
      apres: (el) => {
        const mp = carte(el.querySelector('[data-carte]')); trace(mp, ZEM.coord(t.depart.ville, t.depart.lieu), ZEM.coord(t.arrivee.ville, t.arrivee.lieu));
        el.querySelectorAll('[data-rep]').forEach((b) => b.addEventListener('click', () => {
          const r = ZEM.repondre(b.dataset.rep, b.dataset.ok === '1');
          if (r.erreur) return toast('Plus assez de places libres.', 'alerte');
          toast(b.dataset.ok === '1' ? 'Demande acceptée. Le passager est prévenu.' : 'Demande refusée.'); APP.rendre();
        }));
        el.querySelector('[data-terminer]')?.addEventListener('click', () => feuille(`<h3>Trajet terminé ?</h3><p class="sous-titre" style="margin-bottom:18px">Les contributions payées par Mobile Money vous seront versées, et les passagers pourront donner leur avis.</p><div class="btns"><button class="btn btn--clair" data-fermer>Pas encore</button><button class="btn btn--citron" data-ok>Oui, terminé</button></div>`, {
          onOuvre: (f, fermer) => f.querySelector('[data-ok]').addEventListener('click', () => { ZEM.terminerTrajet(t.id); fermer(); toast('Trajet terminé. Merci !'); APP.rendre(); }),
        }));
        el.querySelector('[data-annuler-trajet]')?.addEventListener('click', () => feuille(`${image('annulation', 'illus-img illus-img--feuille')}<h3>Annuler le trajet ?</h3><p class="sous-titre" style="margin-bottom:14px">Les passagers sont prévenus et remboursés intégralement s’ils ont payé. Les annulations répétées font baisser votre note.</p><label class="champ"><span>Motif (envoyé aux passagers)</span><textarea class="saisie" data-motif placeholder="Ex. : imprévu familial"></textarea></label><div class="btns" style="margin-top:16px"><button class="btn btn--clair" data-fermer>Retour</button><button class="btn btn--rouge" data-ok>Annuler le trajet</button></div>`, {
          onOuvre: (f, fermer) => f.querySelector('[data-ok]').addEventListener('click', () => { ZEM.annulerTrajet(t.id, f.querySelector('[data-motif]').value); fermer(); toast('Trajet annulé. Les passagers sont prévenus.'); APP.rendre(); }),
        }));
        el.querySelector('[data-annuler-demande]')?.addEventListener('click', () => {
          const tardive = maDemande.statut === 'acceptee' && avant < ZEM.REGLES.annulationGratuiteH;
          feuille(`${image('annulation', 'illus-img illus-img--feuille')}<h3>Annuler ${maDemande.statut === 'acceptee' ? 'ma place' : 'ma demande'} ?</h3>
            <div class="encadre ${tardive ? 'encadre--jaune' : 'encadre--info'}" style="margin-top:12px">${ico(tardive ? 'alerte' : 'info')}<span>${tardive ? `Le départ est dans moins de ${ZEM.REGLES.annulationGratuiteH} h : ${Math.round(ZEM.REGLES.retenueAnnulationTardive * 100)} % de votre contribution reste à l’organisateur, qui a gardé votre place.` : 'Annulation sans frais : vous êtes à plus de 2 h du départ. Si vous avez payé, vous êtes remboursé intégralement.'}</span></div>
            <div class="btns" style="margin-top:16px"><button class="btn btn--clair" data-fermer>Garder</button><button class="btn btn--rouge" data-ok>Annuler</button></div>`, {
            onOuvre: (f, fermer) => f.querySelector('[data-ok]').addEventListener('click', () => { ZEM.annulerDemande(maDemande.id); fermer(); toast('C’est annulé. L’organisateur est prévenu.'); APP.rendre(); }),
          });
        });
        el.querySelector('[data-avis]')?.addEventListener('click', () => feuille(`${image('trajet-termine', 'illus-img illus-img--feuille')}<h3>Comment ça s’est passé ?</h3><p class="sous-titre">Votre trajet avec ${esc(o.prenom)}.</p>
          <div class="choix" data-notes style="justify-content:center;margin:16px 0">${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="n" value="${n}" ${n === 5 ? 'checked' : ''}><span>${n} ★</span></label>`).join('')}</div>
          <label class="champ"><span>Un mot (facultatif)</span><textarea class="saisie" data-t placeholder="Ponctuel, agréable…"></textarea></label>
          <button class="btn btn--nuit btn--plein" style="margin-top:16px" data-ok>Envoyer</button>`, {
          onOuvre: (f, fermer) => f.querySelector('[data-ok]').addEventListener('click', () => { ZEM.donnerAvis(t.id, +f.querySelector('[name=n]:checked').value, f.querySelector('[data-t]').value); fermer(); toast('Merci pour votre avis !'); APP.rendre(); }),
        }));
      } };
  };

  // rejoindre : trois questions (places, règlement, un mot)
  const rejoindre = (p, tid) => {
    const t = ZEM.trajet(tid); if (!t) return { redirige: '#/trajets' };
    if (!ZEM.identiteOk()) { ZEM.memoriserApres(`#/rejoindre/${tid}`); return { redirige: '#/identite' }; }
    const libres = ZEM.placesLibres(t), o = ZEM.membre(t.organisateur);
    const opt = (v, i, pastille, titre, sous, coche) => `<label class="option"><input type="radio" name="paiement" value="${v}" ${coche ? 'checked' : ''}><span class="pastille ${pastille}">${ico(i)}</span><span class="option__corps"><span><b>${titre}</b><small>${sous}</small></span></span></label>`;
    return { titre: 'Rejoindre', nav: false, plein: true, html: etapes([
      `<h1 class="question">Combien de places&nbsp;?</h1><p class="sous-titre">${esc(t.depart.ville)} → ${esc(t.arrivee.ville)} · ${esc(quand(t))}. Il reste ${libres} place${libres > 1 ? 's' : ''}.</p>
       <div class="carte"><div class="compteur"><button type="button" data-m aria-label="Une place de moins">−</button><b data-places>1</b><button type="button" data-p aria-label="Une place de plus">+</button></div></div>
       <div class="carte groupe" aria-live="polite">${image('rejoindre', 'illus-img groupe__illus')}<div class="groupe__tetes" data-groupe></div><p class="groupe__texte" data-groupe-txt></p></div>`,
      `<h1 class="question">Comment se passe le paiement&nbsp;?</h1><p class="sous-titre">Vous ne payez rien tant que ${esc(o.prenom)} n’a pas accepté.</p>
       <input type="hidden" name="paiement" value="momo">
       <div class="carte carte--pad sequestre">
         <div class="sequestre__etape"><span class="pastille pastille--rose">${ico('telephone')}</span><span><b>1. Vous payez à ZEM 2.0</b><small>Par Mobile Money (MTN ou Moov), une fois la demande acceptée.</small></span></div>
         <div class="sequestre__etape"><span class="pastille pastille--citron">${ico('bouclier')}</span><span><b>2. ZEM 2.0 garde l’argent</b><small>Le conducteur ne le reçoit pas encore. Trajet annulé : vous êtes remboursé.</small></span></div>
         <div class="sequestre__etape"><span class="pastille pastille--menthe">${ico('coche')}</span><span><b>3. Versé à la fin de la course</b><small>L’argent part au conducteur une fois le trajet terminé.</small></span></div>
       </div>`,
      `<h1 class="question">Un mot pour ${esc(o.prenom)}&nbsp;?</h1><p class="sous-titre">Facultatif, mais ça aide à se reconnaître au rendez-vous.</p>
       <textarea class="saisie" name="message" placeholder="Ex. : j’ai un petit sac, je serai au point de rendez-vous à l’heure."></textarea>
       <div class="carte carte--pad recap" data-recap></div>`,
    ], { fin: 'Envoyer ma demande' }),
      apres: (el) => {
        let n = 1; const f = el.querySelector('form');
        const moi_ = ZEM.moi(), monImage = moi_.photo ? '' : (moi_.avatar || UI.PORTRAITS[moi_.id] || '');
        const autres = UI.AVATARS.filter((a) => a !== monImage);
        const dessinerGroupe = () => {
          const zone = el.querySelector('[data-groupe]');
          while (zone.children.length > n) zone.lastElementChild.remove();
          while (zone.children.length < n) {
            const k = zone.children.length;
            const tete = document.createElement('span'); tete.className = 'groupe__tete';
            tete.innerHTML = k === 0 ? avatar(moi_) : avatar({ id: 'compagnon', avatar: autres[(k - 1) % autres.length], prenom: '', nom: '' });
            if (k === 0) tete.insertAdjacentHTML('beforeend', '<em>Vous</em>');
            zone.append(tete);
          }
          el.querySelector('[data-groupe-txt]').textContent = n === 1 ? 'Juste vous.' : `Vous + ${n - 1} personne${n > 2 ? 's' : ''} avec vous.`;
        };
        const maj = () => {
          el.querySelector('[data-places]').textContent = n;
          dessinerGroupe();
          const pay = 'momo', fr = ZEM.frais(t.contribution, n, pay);
          el.querySelector('[data-recap]').innerHTML = `<div><span>Contribution (${n} × ${F(t.contribution)})</span><b>${F(fr.base)}</b></div>
            <div><span>Frais de service ZEM ${pay === 'momo' ? `(${Math.round(ZEM.REGLES.commission * 100)} %)` : ''}</span><b>${pay === 'momo' ? F(fr.commission) : 'Aucun en espèces'}</b></div>
            <div class="total"><span>Total</span><b>${F(fr.total)}</b></div>`;
        };
        el.querySelector('[data-m]').addEventListener('click', () => { n = Math.max(1, n - 1); maj(); });
        el.querySelector('[data-p]').addEventListener('click', () => { n = Math.min(libres, n + 1); maj(); });
        f.addEventListener('change', maj); maj();
        assistant(el, {
          valider: () => '',
          finir: () => {
            const r = ZEM.demanderARejoindre(t.id, { places: n, paiement: 'momo', message: f.message.value.trim() });
            if (r.erreur === 'deja') return toast('Vous avez déjà une demande sur ce trajet.', 'alerte');
            if (r.erreur) return toast('Il n’y a plus assez de places.', 'alerte');
            toast('Demande envoyée. Vous serez prévenu de la réponse.'); location.hash = '#/mes-trajets?onglet=demandes';
          },
        });
      } };
  };

  // proposer : cinq questions, une par écran
  const publier = (p) => {
    const de = dec(p.get('de')), a = dec(p.get('a'));
    if (!ZEM.identiteOk()) { ZEM.memoriserApres(location.hash); return { redirige: '#/identite' }; }
    const jours = [0, 1, 2, 3, 4].map((j) => `<label><input type="radio" name="jours" value="${j}" ${j === 1 ? 'checked' : ''}><span>${esc(UI.jourRelatif(j))}</span></label>`).join('');
    const mode = (v, i, pastille, titre, sous, coche) => `<label class="option"><input type="radio" name="mode" value="${v}" ${coche ? 'checked' : ''}><span class="pastille ${pastille}">${ico(i)}</span><span class="option__corps"><span><b>${titre}</b><small>${sous}</small></span></span></label>`;
    return { titre: 'Proposer', nav: false, plein: true, html: etapes([
      `<h1 class="question">Vous allez où&nbsp;?</h1><p class="sous-titre">Vous faites ce trajet et cherchez des passagers pour partager les frais. ZEM 2.0 vous met en relation ; il ne fournit pas de chauffeur.</p>
       <div class="trajet-saisie">
         <div class="point" data-choisir="de"><span class="puce-de"></span><span><small>Départ</small><b class="${de ? '' : 'vide-val'}" data-v="de">${de ? esc(nomLieu(de)) : 'Lieu de départ'}</b></span></div><hr>
         <div class="point" data-choisir="a"><span class="puce-a"></span><span><small>Destination</small><b class="${a ? '' : 'vide-val'}" data-v="a">${a ? esc(nomLieu(a)) : 'Destination'}</b></span></div>
       </div>
       <div class="illus-bloc">${image('publier')}</div>`,
      `<h1 class="question">Vous partez quand&nbsp;?</h1>
       <div class="choix">${jours}</div>
       <label class="champ"><span>Heure de départ</span><input class="saisie" type="time" name="heure" value="07:30"></label>`,
      `<h1 class="question">Comment voyagez-vous&nbsp;?</h1>
       <div class="options">${mode('vehicule', 'voiture', 'pastille--citron', 'Mon véhicule', 'Je conduis, je prends des passagers', true)}${mode('taxi', 'taxi', 'pastille--peche', 'Un taxi à partager', 'Je cherche du monde pour le remplir')}${mode('bus', 'bus', 'pastille--ciel', 'Bus ou car', 'On voyage ensemble, chacun son billet')}</div>
       <div class="champ"><span>Places proposées</span><div class="carte"><div class="compteur"><button type="button" data-m aria-label="Une place de moins">−</button><b data-places>3</b><button type="button" data-p aria-label="Une place de plus">+</button></div></div></div>`,
      `<h1 class="question">Le prix par place</h1><p class="sous-titre">Il est calculé selon la distance : vous n’avez rien à fixer.</p>
       <div class="prix-calcule"><b data-prix>—</b><span>FCFA par place</span></div>
       <input type="hidden" name="contribution" value="0">
       <div class="encadre encadre--info" data-suggestion>${ico('info')}<span>Choisissez le départ et la destination pour voir le prix.</span></div>
       <div class="encadre encadre--vert">${ico('bouclier')}<span>Les passagers paient à ZEM 2.0 par Mobile Money. L’argent vous est versé <b>après la fin de la course</b>.</span></div>`,
      `<h1 class="question">On se retrouve où&nbsp;?</h1><p class="sous-titre">Un endroit précis et public, facile à trouver.</p>
       <div class="champ"><span>Points relais ZEM 2.0 (points d’attente) proches du départ</span><div class="choix" data-attente></div></div>
       <input class="saisie" name="rdv" placeholder="Ou un autre lieu : devant la pharmacie du carrefour…" aria-label="Point de rendez-vous">
       <label class="champ"><span>Un mot pour les passagers (facultatif)</span><textarea class="saisie" name="description" placeholder="Bagages acceptés, arrêts possibles…"></textarea></label>
       <div class="carte carte--pad recap" data-recap></div>`,
    ], { fin: 'Publier le trajet' }),
      apres: (el) => {
        const choix = { de, a }; let n = 3; const f = el.querySelector('form');
        const maj = () => {
          for (const k of ['de', 'a']) { const b = el.querySelector(`[data-v="${k}"]`); if (choix[k]) { b.textContent = nomLieu(choix[k]); b.classList.remove('vide-val'); } }
          el.querySelector('[data-places]').textContent = n;
          const sug = el.querySelector('[data-suggestion]');
          if (choix.de && choix.a) {
            const est = ZEM.estimer(coordLieu(choix.de), coordLieu(choix.a)), prix = ZEM.prixTrajet(est.km);
            f.contribution.value = prix; el.querySelector('[data-prix]').textContent = prix.toLocaleString('fr-FR');
            sug.querySelector('span').textContent = `${est.km} km (≈ ${duree(est.minutes)}) × ${ZEM.REGLES.tarifKm} F par km, arrondi : ${F(prix)} par place.`;
          }
          const c = +f.contribution.value || 0;
          el.querySelector('[data-recap]').innerHTML = `<div><span>Trajet</span><b style="text-align:right">${choix.de && choix.a ? `${esc(choix.de.ville)} → ${esc(choix.a.ville)}` : '—'}</b></div>
            <div><span>Départ</span><b>${esc(UI.jourRelatif(+f.jours.value))} · ${esc(UI.heure(f.heure.value || '07:30'))}</b></div>
            <div><span>Places</span><b>${n} × ${c ? F(c) : '—'}</b></div>
            <div class="total"><span>Si tout est pris</span><b>${F(c * n)}</b></div>`;
        };
        el.querySelectorAll('[data-choisir]').forEach((pt) => pt.addEventListener('click', () => choisirLieu(pt.dataset.choisir === 'de' ? 'Départ' : 'Destination', (l) => { choix[pt.dataset.choisir] = l.lieu === 'Ma position' ? { ville: l.ville, lieu: '' } : l; maj(); })));
        el.querySelector('[data-m]').addEventListener('click', () => { n = Math.max(1, n - 1); maj(); });
        el.querySelector('[data-p]').addEventListener('click', () => { n = Math.min(ZEM.REGLES.placesMax, n + 1); maj(); });
        f.addEventListener('input', maj); f.addEventListener('change', maj); maj();
        assistant(el, {
          valider: (i) => {
            const c = +f.contribution.value;
            if (i === 0) { if (!choix.de || !choix.a) return 'Choisissez le départ et la destination.'; if (choix.de.ville === choix.a.ville && (choix.de.lieu || '') === (choix.a.lieu || '')) return 'Le départ et la destination sont identiques.'; }
            if (i === 1 && !f.heure.value) return 'Indiquez l’heure de départ.';
            if (i === 3) {
              if (!c) return 'Choisissez d’abord le départ et la destination.';
            }
            if (i === 4 && !f.rdv.value.trim()) return 'Précisez le point de rendez-vous.';
            return '';
          },
          finir: () => {
            const paiements = ['momo'];
            const t = ZEM.publier({ depart: { ville: choix.de.ville, lieu: choix.de.lieu || choix.de.ville }, arrivee: { ville: choix.a.ville, lieu: choix.a.lieu || choix.a.ville },
              jours: +f.jours.value, heure: f.heure.value || '07:30', places: n, contribution: +f.contribution.value, mode: f.mode.value, rdv: f.rdv.value.trim(), paiements, description: f.description.value.trim() });
            toast('Trajet publié ! Vous serez prévenu à chaque demande.'); location.hash = `#/trajet/${t.id}`;
          },
          montre: (i) => {
            if (i !== 4 || !choix.de) return;
            const c = coordLieu(choix.de), proches = ZEM.E.gares.filter((g) => g.type === 'relais').sort((x, y) => ZEM.haversine(c, [x.lat, x.lng]) - ZEM.haversine(c, [y.lat, y.lng])).slice(0, 3);
            const z = el.querySelector('[data-attente]');
            z.innerHTML = proches.map((g) => `<label><input type="radio" name="attente" value="${esc(g.nom)}"><span>${ico('pin')}${esc(g.nom)}</span></label>`).join('');
            z.onchange = (e) => { f.rdv.value = `Point d’attente ZEM : ${e.target.value}`; maj(); };
          },
        });
      } };
  };

  // =====================================================================
  // ÉTAPE 5 : MES TRAJETS, NOTIFICATIONS, PROFIL
  // =====================================================================
  const mesTrajets = (p) => {
    const onglet = p.get('onglet') || 'demandes', m = ZEM.moi();
    const demandes = ZEM.E.demandes.filter((d) => d.passager === m.id).map((d) => ({ d, t: ZEM.trajet(d.trajet) })).filter((x) => x.t);
    const publies = ZEM.E.trajets.filter((t) => t.organisateur === m.id);
    const groupe = (titre, l) => (l.length ? `<div class="section-titre"><h3>${titre}</h3></div>${l.join('')}` : '');
    const aVenir = demandes.filter(({ d, t }) => ['en-attente', 'acceptee'].includes(d.statut) && !['termine', 'annule'].includes(t.statut));
    const passes = demandes.filter((x) => !aVenir.includes(x));
    const carteDemande = ({ d, t }, blanc) => carteTrajet(t, { badge: d.statut === 'acceptee' && d.paiement === 'momo' && !ZEM.E.transactions.some((x) => x.demande === d.id) && !['termine', 'annule'].includes(t.statut) ? ['À payer', 'e-orange'] : STATUT_D[d.statut], blanc });
    const pubActifs = publies.filter((t) => ['publie', 'complet', 'confirme'].includes(t.statut)), pubPasses = publies.filter((t) => !pubActifs.includes(t));
    const carteOrg = (t, blanc) => { const att = ZEM.E.demandes.filter((d) => d.trajet === t.id && d.statut === 'en-attente').length; return carteTrajet(t, { badge: att ? [`${att} demande${att > 1 ? 's' : ''}`, 'e-orange'] : null, blanc }); };
    return { titre: 'Mes trajets', html: `
      ${haut('', { retour: false, droite: cloche() })}
      ${titrePage('Mes<br><em>trajets.</em>')}
      <div class="contenu">
        <div class="onglets" role="tablist"><a role="tab" href="#/mes-trajets?onglet=demandes" aria-selected="${onglet === 'demandes'}">Où je vais</a><a role="tab" href="#/mes-trajets?onglet=publies" aria-selected="${onglet === 'publies'}">Ce que je propose</a></div>
        ${onglet === 'demandes'
          ? (demandes.length ? groupe('À venir', aVenir.map((x) => carteDemande(x))) + groupe('Historique', passes.map((x) => carteDemande(x, true))) : vide('vide-demandes', 'Aucune demande', 'Trouvez un trajet qui va dans votre sens et demandez à le rejoindre.', `<a class="btn btn--nuit btn--petit" href="#/trajets">Trouver un trajet</a>`))
          : (publies.length ? groupe('En cours', pubActifs.map((t) => carteOrg(t))) + groupe('Terminés et annulés', pubPasses.map((t) => carteOrg(t, true))) : vide('vide-proposes', 'Vous n’avez rien proposé', 'Vous faites un trajet régulier ? Proposez-le et partagez les frais.', `<a class="btn btn--citron btn--petit" href="#/publier">Proposer un trajet</a>`))}
      </div>` };
  };

  const notifications = () => {
    const l = ZEM.mesNotifs(), I = { demande: ['personnes', 'pastille--lilas'], acceptee: ['coche', 'pastille--citron'], refusee: ['croix', 'pastille--rose'], paiement: ['argent', 'pastille--menthe'], annule: ['alerte', 'pastille--peche'], termine: ['etoile', 'pastille--jaune'], info: ['info', 'pastille--ciel'], message: ['message', 'pastille--ciel'], appel: ['tel', 'pastille--peche'] };
    return { titre: 'Notifications', html: `
      ${haut('', { droite: l.some((n) => !n.lu) ? '<button class="btn btn--clair btn--petit" type="button" data-tout-lu>Tout lire</button>' : '' })}
      ${titrePage('Quoi<br><em>de neuf&nbsp;?</em>')}
      <div class="contenu">${l.length ? `<div class="notifs">${l.map((n) => { const [i, c] = I[n.type] || I.info; return `<a class="ligne ligne--clic ${n.lu ? '' : 'notif--nouvelle'}" href="${n.lien || '#/accueil'}" data-n="${n.id}">
          <span class="pastille ${n.lu ? '' : c}">${ico(i)}</span>
          <span class="ligne__corps"><span style="${n.lu ? 'color:var(--encre-2)' : 'font-weight:600'}">${esc(n.texte)}</span><br><span class="ligne__sous">${ilya(n.jours)}</span></span></a>`; }).join('')}</div>`
        : vide('vide-notifs', 'Rien de neuf', 'Vous serez prévenu ici des demandes, réponses et paiements.')}</div>`,
      apres: (el) => {
        el.querySelector('[data-tout-lu]')?.addEventListener('click', () => { ZEM.toutLu(); APP.rendre(); });
        el.querySelectorAll('[data-n]').forEach((a) => a.addEventListener('click', () => { const n = ZEM.E.notifs.find((x) => x.id === a.dataset.n); if (n) { n.lu = true; ZEM.sauver(); } }));
      } };
  };

  // Étape 6 : paiement de la contribution
  const paiement = (p, did) => {
    const dm = ZEM.demande(did); if (!dm) return { redirige: '#/mes-trajets' };
    const t = ZEM.trajet(dm.trajet), fr = ZEM.frais(t.contribution, dm.places, 'momo'), m = ZEM.moi();
    return { titre: 'Paiement', nav: false, html: `
      ${haut('')}
      <form class="contenu" novalidate style="padding-top:0">
        <h1 class="question">Payer ma part</h1>
        <div class="carte carte--pad recap" style="background:var(--rose)">
          <div><span style="color:var(--encre)">${esc(t.depart.ville)} → ${esc(t.arrivee.ville)} · ${esc(quand(t))}</span></div>
          <div><span>Contribution (${dm.places} × ${F(t.contribution)})</span><b>${F(fr.base)}</b></div>
          <div><span>Frais de service ZEM (10 %)</span><b>${F(fr.commission)}</b></div>
          <div class="total"><span>À payer</span><b>${F(fr.total)}</b></div>
        </div>
        <div class="operateurs">
          <label class="operateur"><input type="radio" name="op" value="MTN" checked><span class="logo-op logo-mtn">MTN</span>MTN MoMo</label>
          <label class="operateur"><input type="radio" name="op" value="Moov"><span class="logo-op logo-moov">moov</span>Moov Money</label></div>
        <label class="champ"><span>Numéro Mobile Money</span><input class="saisie" name="num" inputmode="tel" value="${esc(m.tel)}"></label>
        <div class="encadre encadre--vert">${ico('bouclier')}<span>Votre contribution est gardée par ZEM 2.0 et versée à l’organisateur <b>quand le trajet est terminé</b>. Trajet annulé par l’organisateur : remboursement intégral.</span></div>
        <p class="erreur" data-err hidden></p>
        <button class="btn btn--nuit btn--plein btn--fleche" type="submit">${fleche(`Payer ${F(fr.total)}`)}</button>
        <p class="aide" style="text-align:center;margin:0">Démonstration : aucun argent réel n’est débité.</p>
      </form>`,
      apres: (el) => {
        const f = el.querySelector('form');
        f.addEventListener('submit', (e) => {
          e.preventDefault();
          if (f.num.value.replace(/\D/g, '').length < 8) { const er = el.querySelector('[data-err]'); er.hidden = false; er.textContent = 'Numéro Mobile Money invalide.'; return; }
          const op = f.op.value, num = f.num.value;
          f.innerHTML = `<div class="carte attente-ussd">${image('paiement-attente', 'illus-img illus-img--petit')}<div class="anneau anneau--petit"></div><b class="question" style="font-size:26px">Validez sur votre téléphone</b><span class="sous-titre">Une demande de paiement ${esc(op)} de <b>${F(fr.total)}</b> a été envoyée au ${esc(num)}. Tapez votre code secret pour confirmer.</span></div>`;
          setTimeout(() => {
            const tx = ZEM.payerMomo(did, op, num);
            f.innerHTML = `<div class="carte attente-ussd">${image('paiement-reussi', 'illus-img illus-img--petit')}<b class="question" style="font-size:30px">C’est payé.</b><span class="sous-titre">${F(fr.total)} · ${esc(op)} · réf. <b>${esc(tx.ref)}</b><br>Versé à l’organisateur à la fin du trajet.</span><a class="btn btn--nuit btn--plein btn--fleche" href="#/trajet/${t.id}">${fleche('Voir mon trajet')}</a></div>`;
          }, 2600);
        });
      } };
  };

  const profil = () => {
    const m = ZEM.moi(), mesPub = ZEM.E.trajets.filter((t) => t.organisateur === m.id).length;
    const mesDem = ZEM.E.demandes.filter((d) => d.passager === m.id && d.statut === 'acceptee').length;
    const L_ = (h, i, c, t, s = '') => `<a class="ligne ligne--clic" href="${h}"><span class="pastille ${c}">${ico(i)}</span><span class="ligne__corps"><span class="ligne__titre">${t}</span>${s ? `<br><span class="ligne__sous">${s}</span>` : ''}</span>${ico('chevron', 'chevron')}</a>`;
    const B_ = (d, i, c, t, s = '', style = '') => `<button class="ligne ligne--clic liste-btn" type="button" ${d} style="${style}"><span class="pastille ${c}">${ico(i)}</span><span class="ligne__corps"><span class="ligne__titre">${t}</span>${s ? `<br><span class="ligne__sous">${s}</span>` : ''}</span></button>`;
    return { titre: 'Profil', html: `
      ${haut('', { retour: false, droite: cloche() })}
      <div class="contenu" style="padding-top:0">
        <div class="profil-tete">
          <a class="profil-tete__avatar" href="#/profil/modifier" aria-label="Changer mon avatar ou ma photo">${avatar(m, 'avatar--grand')}<span class="profil-tete__photo">${ico('photo')}</span></a><b>${esc(m.prenom)} ${esc(m.nom)}</b>${note(m.note)}
          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">${m.identite?.statut === 'verifiee' ? etiquette('Identité vérifiée', 'e-relais', 'bouclier') : ''}${m.telVerifie ? etiquette('Téléphone vérifié', 'e-citron', 'bouclier') : etiquette('Téléphone non vérifié', 'e-jaune', 'alerte')}${m.role === 'admin' ? etiquette('Administrateur', 'e-bleu') : ''}</div>
          <div class="chiffres"><div class="chiffre"><b>${mesPub}</b><small>Proposés</small></div><div class="chiffre"><b>${mesDem}</b><small>Rejoints</small></div><div class="chiffre"><b>${m.nbTrajets}</b><small>Effectués</small></div></div>
        </div>
        ${ZEM.membreEquipe() ? `<a class="acces-admin" href="#/admin">
          <span class="pastille">${ico('bouclier')}</span><span class="ligne__corps"><b>Espace administration</b><br><span>Vous faites partie de l’équipe · ${esc(ZEM.ROLES_EQUIPE[ZEM.membreEquipe().role].lib)}</span></span><span class="rond">${ico('fleche')}</span></a>` : ''}
        ${m.identite?.statut === 'verifiee' ? '' : `<a class="encadre ${m.identite?.statut === 'en-attente' ? 'encadre--info' : 'encadre--rouge'}" href="#/identite">${ico('bouclier')}<span>${m.identite?.statut === 'en-attente' ? '<b>Identité en cours de vérification</b> : vous serez prévenu dès que c’est validé.' : '<b>Vérifiez votre identité</b> : obligatoire pour réserver ou proposer un trajet.'}</span></a>`}
        ${m.telVerifie ? '' : `<a class="encadre encadre--jaune" href="#/verifier-tel">${ico('telephone')}<span><b>Vérifiez votre numéro</b> : les membres font davantage confiance aux profils vérifiés. ›</span></a>`}
        <div class="carte liste">
          ${L_('#/profil/modifier', 'modifier', 'pastille--citron', 'Modifier mon profil', esc(m.tel))}
          ${L_('#/mes-trajets?onglet=demandes', 'mes', 'pastille--ciel', 'Où je vais', 'Mes demandes')}
          ${L_('#/mes-trajets?onglet=publies', 'trajets', 'pastille--peche', 'Ce que je propose', 'Mes trajets publiés')}
          ${L_('#/gares', 'gare', 'pastille--menthe', 'Gares et points relais')}
          ${L_('#/politique', 'bouclier', 'pastille--citron', 'Notre politique de sécurité')}
          ${L_('#/discussions', 'message', 'pastille--ciel', 'Mes discussions', ZEM.messagesNonLus() ? `${ZEM.messagesNonLus()} message${ZEM.messagesNonLus() > 1 ? 's' : ''} non lu${ZEM.messagesNonLus() > 1 ? 's' : ''}` : '')}
          ${L_('#/notifications', 'cloche', 'pastille--lilas', 'Notifications')}
        </div>
        <div class="carte liste">
          ${L_('#/regles', 'regles', '', 'Règles de fonctionnement', 'Partage des frais, annulation, commission')}
          ${L_('#/signaler?cible=probleme', 'drapeau', '', 'Signaler un problème')}
        </div>
        <div class="carte liste">
          ${B_('data-reinit', 'inverser', '', 'Réinitialiser la démonstration')}
          ${B_('data-sortir', 'sortie', 'pastille--rose', 'Se déconnecter', '', 'color:var(--rouge)')}
        </div>
      </div>`,
      apres: (el) => {
        el.querySelector('[data-sortir]').addEventListener('click', () => feuille(`<h3>Se déconnecter ?</h3><p class="sous-titre" style="margin-bottom:16px">Vous pourrez revenir d’un appui sur ce téléphone, sans code, pendant 30 jours.</p>
          <div style="display:grid;gap:10px"><button class="btn btn--nuit btn--plein" data-ok>Se déconnecter</button><button class="btn btn--clair btn--plein" data-oubli>Se déconnecter et oublier ce téléphone</button><button class="btn btn--plein" style="background:none" data-fermer>Annuler</button></div>`, {
          onOuvre: (f, fermer) => {
            f.querySelector('[data-ok]').addEventListener('click', () => { fermer(); ZEM.deconnecter(); location.hash = '#/connexion?sortie=1'; });
            f.querySelector('[data-oubli]').addEventListener('click', () => { fermer(); ZEM.deconnecter(true); location.hash = '#/connexion?sortie=1'; });
          } }));
        el.querySelector('[data-reinit]').addEventListener('click', () => { ZEM.reinitialiser(); toast('Démonstration réinitialisée.'); APP.rendre(); });
      } };
  };

  // une photo importée est recadrée en carré et réduite (320 px) pour rester légère sur le téléphone
  const reduirePhoto = (fichier) => new Promise((ok, ko) => {
    if (!fichier || !/^image\//.test(fichier.type)) return ko(new Error('format'));
    if (fichier.size > 15e6) return ko(new Error('taille'));
    const url = URL.createObjectURL(fichier), img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'), T = 320, cote = Math.min(img.naturalWidth, img.naturalHeight);
      c.width = c.height = T;
      c.getContext('2d').drawImage(img, (img.naturalWidth - cote) / 2, (img.naturalHeight - cote) / 2, cote, cote, 0, 0, T, T);
      URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); ko(new Error('lecture')); };
    img.src = url;
  });

  const profilModifier = () => {
    const m = ZEM.moi();
    const NOMS = { afiavi: 'Afiavi', codjo: 'Codjo', nadege: 'Nadège', kossi: 'Kossi' };
    return { titre: 'Modifier', nav: false, html: `
      ${haut('')}
      <form class="contenu" novalidate style="padding-top:0">
        <h1 class="question">Mon profil</h1>
        <div class="carte carte--pad choix-avatar">
          <div class="choix-avatar__apercu" data-apercu>${avatar(m, 'avatar--grand')}</div>
          <span class="choix-avatar__titre">Choisissez un avatar</span>
          <div class="choix-avatar__liste" role="radiogroup" aria-label="Avatars" data-liste>
            ${UI.AVATARS.map((a) => `<button type="button" class="choix-avatar__item" data-av="${a}" role="radio" aria-label="Avatar ${NOMS[a]}"><img src="illustrations/avatar-${a}.webp" alt=""></button>`).join('')}
            <button type="button" class="choix-avatar__item choix-avatar__item--initiales" data-av="initiales" role="radio" aria-label="Mes initiales">${esc(UI.initiales(m))}</button>
          </div>
          <label class="btn btn--clair btn--plein choix-avatar__import">${ico('photo')}<span data-import-txt>${m.photo ? 'Changer de photo' : 'Importer une photo'}</span><input type="file" accept="image/*" data-fichier hidden></label>
          <p class="erreur" data-err-photo hidden></p>
        </div>
        <div class="deux"><label class="champ"><span>Prénom</span><input class="saisie" name="prenom" value="${esc(m.prenom)}"></label><label class="champ"><span>Nom</span><input class="saisie" name="nom" value="${esc(m.nom)}"></label></div>
        <label class="champ"><span>Téléphone</span><input class="saisie" name="tel" inputmode="tel" value="${esc(m.tel)}"><span class="aide">Changer de numéro demande une nouvelle vérification.</span></label>
        <label class="champ"><span>E-mail</span><input class="saisie" name="mail" inputmode="email" value="${esc(m.mail)}"></label>
        <button class="btn btn--nuit btn--plein btn--fleche" type="submit">${fleche('Enregistrer')}</button>
      </form>`,
      apres: (el) => {
        // choix en cours : photo importée (prioritaire) ou avatar dessiné / initiales
        const choix = { photo: m.photo || '', avatar: m.avatar || '' };
        const maj = () => {
          el.querySelector('[data-apercu]').innerHTML = avatar({ ...m, ...choix }, 'avatar--grand');
          const def = choix.photo ? '' : (choix.avatar || UI.PORTRAITS[m.id] || 'initiales');
          el.querySelectorAll('[data-av]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.av === def)));
          el.querySelector('[data-import-txt]').textContent = choix.photo ? 'Changer de photo' : 'Importer une photo';
        };
        el.querySelector('[data-liste]').addEventListener('click', (e) => { const b = e.target.closest('[data-av]'); if (!b) return; choix.avatar = b.dataset.av; choix.photo = ''; maj(); });
        el.querySelector('[data-fichier]').addEventListener('change', async (e) => {
          const er = el.querySelector('[data-err-photo]'); er.hidden = true;
          try { choix.photo = await reduirePhoto(e.target.files[0]); maj(); }
          catch (x) { er.hidden = false; er.textContent = x.message === 'taille' ? 'Cette image est trop lourde (15 Mo au plus).' : 'Ce fichier n’est pas une image lisible. Essayez une photo JPG ou PNG.'; }
          e.target.value = '';
        });
        maj();
        el.querySelector('form').addEventListener('submit', (e) => {
          e.preventDefault(); const f = e.target;
          ZEM.majProfil({ photo: choix.photo, avatar: choix.avatar, prenom: f.prenom.value.trim() || m.prenom, nom: (f.nom.value.trim() || m.nom).toUpperCase(), mail: f.mail.value.trim(), ...(f.tel.value.trim() !== m.tel ? { tel: f.tel.value.trim(), telVerifie: false } : {}) });
          toast('Profil enregistré.'); location.hash = '#/profil';
        });
      } };
  };

  const verifierTel = () => {
    const m = ZEM.moi(), code = String(Math.floor(100000 + Math.random() * 900000));
    return { titre: 'Vérifier', nav: false, html: `
      ${haut('')}
      <form class="contenu" novalidate style="padding-top:0">
        <h1 class="question">Vérifions votre numéro</h1>
        <p class="sous-titre">Un code a été envoyé par SMS au <b>${esc(m.tel)}</b>.</p>
        <div class="demo-code">Démonstration · votre code : <b>${code}</b></div>
        <input class="saisie" name="c" inputmode="numeric" maxlength="6" autocomplete="one-time-code" aria-label="Code reçu" placeholder="6 chiffres">
        <p class="erreur" data-err hidden></p>
        <button class="btn btn--nuit btn--plein btn--fleche" type="submit">${fleche('Vérifier')}</button>
      </form>`,
      apres: (el) => el.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (e.target.c.value.trim() !== code) { const er = el.querySelector('[data-err]'); er.hidden = false; er.textContent = 'Code incorrect.'; return; }
        ZEM.verifierTel(); toast('Numéro vérifié !'); location.hash = '#/profil';
      }) };
  };

  const membrePage = (p, uid) => {
    const o = ZEM.membre(uid); if (!o) return { redirige: '#/accueil' };
    const sesTrajets = ZEM.E.trajets.filter((t) => t.organisateur === uid && t.statut === 'publie' && ZEM.departDe(t) > new Date());
    return { titre: o.prenom, html: `
      ${haut('')}
      <div class="contenu" style="padding-top:0">
        <div class="profil-tete">${avatar(o, 'avatar--grand')}<b>${esc(o.prenom)} ${esc(o.nom)}</b>${note(o.note)}
          <div style="display:flex;gap:6px">${o.identite?.statut === 'verifiee' ? etiquette('Identité vérifiée', 'e-relais', 'bouclier') : etiquette('Identité non vérifiée', 'e-jaune')}${o.telVerifie ? etiquette('Téléphone vérifié', 'e-citron', 'bouclier') : etiquette('Non vérifié', 'e-jaune')}</div>
          <span style="color:#ffffffa6;font-size:14px">${o.nbTrajets} trajets · membre depuis ${new Date(o.depuis).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</span></div>
        ${sesTrajets.length ? `<div class="section-titre"><h2>Ses trajets</h2></div>${sesTrajets.map((t) => carteTrajet(t)).join('')}` : ''}
        ${uid !== ZEM.moi().id ? `<a class="btn btn--rouge btn--plein" href="#/signaler?cible=utilisateur&id=${uid}">${ico('drapeau')}Signaler ce membre</a>` : ''}
      </div>` };
  };

  const signaler = (p) => {
    const cible = p.get('cible') || 'probleme', cid = p.get('id') || '';
    const sujet = cible === 'utilisateur' ? `le membre ${ZEM.nomDe(cid)}` : cible === 'trajet' ? `le trajet ${ZEM.trajet(cid) ? ZEM.resume(ZEM.trajet(cid)) : ''}` : cible === 'gare' ? `la gare ${ZEM.gare(cid)?.nom || ''}` : cible === 'message' ? `la discussion du trajet ${ZEM.trajet(cid) ? ZEM.resume(ZEM.trajet(cid)) : ''}` : 'un problème';
    const MOTIFS = { utilisateur: ['Comportement inapproprié', 'Absent au rendez-vous', 'Conduite dangereuse', 'Demande d’argent en plus', 'Faux profil'], trajet: ['Trajet inexistant', 'Prix abusif', 'Informations trompeuses', 'Autre'], gare: ['Information erronée', 'Tarif changé', 'Gare fermée ou déplacée', 'Contact incorrect'], probleme: ['Paiement', 'Application', 'Mon compte', 'Autre'], message: ['Propos déplacés', 'Demande d’argent hors de l’app', 'Harcèlement', 'Arnaque ou faux profil'] }[cible] || ['Autre'];
    return { titre: 'Signaler', nav: false, html: `
      ${haut('')}
      <form class="contenu" novalidate style="padding-top:0">
        ${image('signalement', 'illus-img illus-img--tete')}<h1 class="question">Que se passe-t-il&nbsp;?</h1>
        <p class="sous-titre">Vous signalez <b>${esc(sujet)}</b>. L’équipe ZEM 2.0 traite chaque signalement ; il reste confidentiel.</p>
        <div class="choix">${MOTIFS.map((x, i) => `<label><input type="radio" name="motif" value="${esc(x)}" ${i ? '' : 'checked'}><span>${esc(x)}</span></label>`).join('')}</div>
        <label class="champ"><span>Racontez-nous</span><textarea class="saisie" name="texte" placeholder="Les faits, la date, le lieu…"></textarea></label>
        ${cible === 'utilisateur' ? `<div class="encadre encadre--rouge">${ico('alerte')}<span>En cas de danger immédiat, appelez la police : <b>117</b>.</span></div>` : ''}
        <p class="erreur" data-err hidden></p>
        <button class="btn btn--nuit btn--plein btn--fleche" type="submit">${fleche('Envoyer le signalement')}</button>
      </form>`,
      apres: (el) => el.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault(); const f = e.target;
        if (f.texte.value.trim().length < 10) { const er = el.querySelector('[data-err]'); er.hidden = false; er.textContent = 'Décrivez le problème en quelques mots (10 caractères au moins).'; return; }
        ZEM.signaler({ cible, cibleId: cid, motif: f.motif.value, texte: f.texte.value.trim() });
        toast('Signalement envoyé. Merci, l’équipe s’en occupe.'); history.back();
      }) };
  };

  // Étape 1 : les règles, lisibles par tous
  // vérification d'identité : obligatoire sur ZEM 2.0 avant de réserver ou de proposer un trajet
  const identite = (p) => {
    const m = ZEM.moi(), st = m.identite?.statut;
    if (st === 'verifiee') return { redirige: p.get('suite') ? ZEM.prendreApres() : '#/profil' };
    if (st === 'en-attente') return { titre: 'Identité', nav: false, plein: true, html: `
      <section class="formulaire-public">${haut('')}
        <div class="corps">${image('bienvenue', 'illus-img illus-img--tete')}<h1 class="question">Pièce reçue, vérification en cours.</h1>
          <p class="sous-titre">L’équipe ZEM 2.0 contrôle votre pièce et votre selfie. Vous êtes prévenu dès que c’est validé, puis vous pouvez réserver.</p>
          <div class="demo-code">Démonstration : la validation arrive en quelques secondes.</div>
          <a class="btn btn--clair btn--plein" href="#/accueil">Revenir à l’accueil</a></div></section>` };
    return { titre: 'Identité', nav: false, plein: true, html: `
    <section class="formulaire-public">${haut('')}
      <form class="corps" novalidate>
        <span class="etiquette e-nuit">${ico('bouclier')}Obligatoire pour tous les membres</span>
        <h1 class="question">Vérifions votre identité.</h1>
        <p class="sous-titre">Sur ZEM 2.0, chaque passager et chaque conducteur est vérifié. C’est ce qui permet de voyager avec des inconnus en confiance.${st === 'refusee' ? ` <b>Votre pièce précédente a été refusée${m.identite.motif ? ` : ${esc(m.identite.motif)}` : ''}.</b>` : ''}</p>
        <div class="champ"><span>Pièce d’identité</span><div class="choix">${['CNI', 'CIP', 'Passeport', 'Permis'].map((x, i) => `<label><input type="radio" name="type" value="${x}" ${i ? '' : 'checked'}><span>${x}</span></label>`).join('')}</div></div>
        <label class="champ"><span>Numéro de la pièce</span><input class="saisie" name="numero" autocomplete="off" placeholder="Ex. : 1234 5678 9012"></label>
        <label class="champ fichier-id"><span>Photo de la pièce (recto)</span><input type="file" name="recto" accept="image/*" capture="environment"></label>
        <label class="champ fichier-id"><span>Un selfie, visage bien visible</span><input type="file" name="selfie" accept="image/*" capture="user"></label>
        <p class="aide">Vos documents servent uniquement à la vérification. Les autres membres voient seulement le badge « Identité vérifiée ».</p>
        <p class="erreur" data-err hidden></p>
        <button class="btn btn--nuit btn--plein btn--fleche" type="submit">${fleche('Envoyer pour vérification')}</button>
        <a class="adm-demo" href="#/politique">Notre politique de sécurité</a>
      </form>
    </section>`,
      apres: (el) => el.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault(); const f = e.target, err = el.querySelector('[data-err]');
        if (f.numero.value.replace(/\s/g, '').length < 6) { err.hidden = false; err.textContent = 'Indiquez le numéro de votre pièce.'; return; }
        if (!f.recto.files.length || !f.selfie.files.length) { err.hidden = false; err.textContent = 'Ajoutez la photo de la pièce et un selfie.'; return; }
        ZEM.envoyerIdentite({ type: f.type.value, numero: f.numero.value.trim(), recto: f.recto.files[0].name, selfie: f.selfie.files[0].name });
        toast('Pièce envoyée. Vérification en cours.'); APP.rendre();
      }) };
  };

  // politique de sécurité : ce que ZEM 2.0 garantit pour que chacun se sente en sécurité
  const politique = () => {
    const bloc = (i, coul, titre, txt) => `<div class="carte carte--pad politique__bloc"><span class="pastille pastille--${coul}">${ico(i)}</span><div><b>${titre}</b><p>${txt}</p></div></div>`;
    return { titre: 'Sécurité', nav: false, plein: true, html: `
      ${haut('')}
      ${titrePage('Notre politique<br><em>de sécurité.</em>', 'Ce que ZEM 2.0 fait pour que chaque trajet se passe bien.')}
      <div class="contenu politique">
        ${bloc('bouclier', 'citron', 'Identité vérifiée pour tous', 'Personne ne réserve ni ne propose de trajet sans pièce d’identité et selfie contrôlés par l’équipe.')}
        ${bloc('argent', 'rose', 'L’argent est gardé par ZEM 2.0', 'Le passager paie à ZEM 2.0 ; le conducteur est payé après la fin de la course. Trajet annulé : remboursement.')}
        ${bloc('route', 'ciel', 'Prix fixé selon la distance', 'Le prix par place est calculé au kilomètre. Personne ne peut gonfler le tarif.')}
        ${bloc('pin', 'menthe', 'Des points d’attente publics', 'Les rendez-vous se font de préférence aux points d’attente ZEM 2.0, des lieux publics repérés.')}
        ${bloc('drapeau', 'peche', 'Signalement à tout moment', 'Un comportement, un trajet ou une info douteuse se signale en deux appuis. Un gestionnaire de votre zone traite chaque plainte.')}
        ${bloc('croix', 'rose', 'Blocage des comptes signalés', 'Après vérification, un compte signalé pour un comportement dangereux est bloqué : il ne peut plus se connecter.')}
        ${bloc('telephone', 'citron', 'Vos échanges restent chez vous', 'Les appels passent par WhatsApp ou votre téléphone, jamais par le site. Votre numéro n’est partagé qu’une fois la place acceptée.')}
        <a class="btn btn--nuit btn--plein" href="#/signaler?cible=probleme">${ico('drapeau')}Signaler un problème</a>
      </div>` };
  };

  const regles = () => {
    const R = ZEM.REGLES;
    const bloc = (i, fond, t, l) => `<div class="bloc-regle" style="background:var(--carte)"><span class="pastille pastille--peche" style="color:var(--orange)">${ico(i)}</span><b class="t">${t}</b><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
    return { titre: 'Règles', nav: false, html: `
      ${haut('')}
      ${titrePage('Les règles<br><em>du jeu.</em>', 'Simples, et les mêmes pour tout le monde.')}
      <div class="contenu">
        ${bloc('personnes', 'citron', 'Ce qu’est ZEM 2.0', ['Une plateforme qui <b>met en relation des passagers</b> qui font le même trajet, pour partager une course déjà prévue ou à organiser.', 'ZEM 2.0 <b>ne fournit pas de chauffeur</b> et ne garantit pas les trajets. Chaque membre reste responsable de ce qu’il propose.', 'Celui qui publie le trajet en est l’<b>organisateur</b> : son véhicule, ou un taxi qu’il partage.'])}
        ${bloc('argent', 'rose', 'Prix et paiement', [`Le <b>prix par place est calculé selon la distance</b> (${R.tarifKm} F par km, ${F(R.tarifMin)} minimum) : personne ne le fixe à la main.`, 'Le passager <b>paie à ZEM 2.0</b> par Mobile Money. ZEM 2.0 garde l’argent et le <b>verse au conducteur après la fin de la course</b>.', `Frais de service de ${Math.round(R.commission * 100)} % payés par le passager.`])}
        ${bloc('coche', 'ciel', 'Validation d’un trajet', [`L’organisateur accepte ou refuse chaque demande. Sans réponse sous <b>${R.expirationDemandeH} h</b> (ou au départ), elle expire.`, 'Une fois acceptée, la place est confirmée et le point de rendez-vous partagé.', 'Le paiement Mobile Money est gardé par ZEM 2.0 et <b>versé à l’organisateur à la fin du trajet</b>.', `En cas de litige, vous avez <b>${R.litigeH} h</b> après le trajet pour le signaler.`])}
        ${bloc('croix', 'peche', 'Annulation', [`Passager : <b>sans frais jusqu’à ${R.annulationGratuiteH} h avant le départ</b>, remboursement intégral.`, `Moins de ${R.annulationGratuiteH} h avant : <b>${Math.round(R.retenueAnnulationTardive * 100)} %</b> de la contribution reste à l’organisateur, qui a gardé la place.`, 'Organisateur : il peut annuler à tout moment ; les passagers sont prévenus et <b>remboursés intégralement</b>. Les annulations répétées baissent sa note.'])}
        ${bloc('bouclier', 'menthe', 'Confiance et sécurité', ['<b>Vérification d’identité obligatoire</b> pour réserver ou proposer un trajet.', 'Les appels se font par WhatsApp ou par téléphone, jamais dans le site.', 'Vérifiez le profil, la note et les avis avant de partir.', 'Retrouvez-vous à un lieu public : les <b>points relais ZEM</b> sont faits pour ça.', 'Un comportement inapproprié ? <a class="lien" href="#/signaler?cible=probleme">Signalez-le</a>. En cas de danger, appelez le 117.', '<a class="lien" href="#/politique">Lire notre politique de sécurité</a>'])}
      </div>` };
  };

  // =====================================================================
  // DISCUSSIONS : une conversation privée par annonce et par membre
  // =====================================================================
  const heureDe = (ms) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')} h ${String(d.getMinutes()).padStart(2, '0')}`; };
  const jourDe = (ms) => { const j = Math.round((new Date(ms).setHours(0, 0, 0, 0) - ZEM.aujourdhui()) / 864e5); return UI.jourRelatif(j); };
  const RAPIDES_AVANT = ['Il reste de la place ?', 'Je peux venir avec un sac ?', 'Où est le point de rendez-vous ?', 'Vous partez à l’heure ?'];
  const RAPIDES_ORGA = ['Oui, il reste de la place', 'Faites votre demande dans l’app', 'Départ à l’heure prévue', 'Bagages acceptés'];
  const RAPIDES_APRES = ['J’arrive dans 5 min', 'Je suis au point de rendez-vous', 'Je suis en retard, désolé', 'Vous êtes où ?'];

  const filHtml = (t, avec) => {
    const m = ZEM.moi(), l = ZEM.filDe(t.id, avec); let jour = '', prec = null;
    return l.map((x) => {
      const moi_ = x.auteur === m.id, a = ZEM.membre(x.auteur), j = jourDe(x.quand);
      const sep = j !== jour ? `<div class="chat__jour">${esc(j)}</div>` : ''; jour = j;
      if (x.type === 'appel') {
        prec = null; const rate = x.statut !== 'termine';
        const libelle = !rate ? `Appel · ${APPEL.dureeTexte(x.duree)}` : x.statut === 'refuse' ? (moi_ ? 'Appel refusé' : 'Vous avez refusé l’appel') : moi_ ? 'Pas de réponse' : 'Appel manqué';
        return `${sep}<div class="chat__appel ${rate ? 'chat__appel--rate' : ''}">${ico('tel')}<span>${esc(libelle)} · ${heureDe(x.quand)}</span>${rate && ZEM.peutAppeler(t.id, avec) ? `<button type="button" data-appeler data-trajet="${t.id}" data-avec="${avec}">Rappeler</button>` : ''}</div>`;
      }
      const suite = prec && prec.auteur === x.auteur && !sep && x.quand - prec.quand < 5 * 6e4; prec = x;
      return `${sep}<div class="bulle ${moi_ ? 'bulle--moi' : ''} ${suite ? 'bulle--suite' : ''}">
        ${moi_ ? '' : `<span class="bulle__tete">${suite ? '' : avatar(a)}</span>`}
        <div class="bulle__corps">${!moi_ && !suite ? `<small class="bulle__auteur">${esc(a.prenom)}${x.auteur === t.organisateur ? ' · organisateur' : ''}</small>` : ''}<p>${esc(x.texte)}</p><span class="bulle__heure">${heureDe(x.quand)}</span></div></div>`;
    }).join('') || `<div class="chat__vide">${image('demande-acceptee', 'illus-img illus-img--petit')}<b>Dites bonjour !</b><span>${t.organisateur === m.id ? 'Répondez aux questions, mettez-vous d’accord sur le rendez-vous.' : 'Posez vos questions à l’organisateur avant de réserver : bagages, horaire, point de rendez-vous.'}</span></div>`;
  };

  // #/discussion/:trajet (membre → organisateur) ou #/discussion/:trajet/:membre (organisateur → membre)
  const discussion = (p, tid, avecParam) => {
    const t = ZEM.trajet(tid); if (!t) return { redirige: '#/accueil' };
    const m = ZEM.moi(), estOrg = t.organisateur === m.id, avec = estOrg ? avecParam : m.id;
    if (estOrg && !ZEM.membre(avec)) return { redirige: '#/discussions' };
    if (!estOrg && !ZEM.peutContacter(tid) && !ZEM.filDe(tid, avec).length) return { redirige: `#/trajet/${tid}` };
    const autre = ZEM.membre(ZEM.interlocuteur(tid, avec)), ferme = ZEM.discussionFermee(tid), place = ZEM.accepte(tid, avec);
    ZEM.marquerLus(tid, avec);
    const statut = place ? 'Place confirmée' : estOrg ? 'Intéressé par votre trajet' : 'Avant de réserver';
    return { titre: 'Discussion', nav: false, plein: true, html: `
      <section class="chat">
        <header class="chat__haut">
          <button class="retour" type="button" data-retour aria-label="Retour">${ico('retour')}</button>
          <a class="chat__titre" href="${estOrg ? `#/membre/${autre.id}` : `#/trajet/${t.id}`}"><span class="chat__tetes">${avatar(autre)}</span>
            <span><b>${esc(autre.prenom)} ${esc(autre.nom)}</b><small>${esc(t.depart.ville)} → ${esc(t.arrivee.ville)} · ${esc(quand(t))}</small></span></a>
          ${ZEM.peutAppeler(tid, avec) ? `<button class="icone-btn icone-appel" type="button" data-appeler data-trajet="${t.id}" data-avec="${avec}" aria-label="Appeler ${esc(autre.prenom)} (WhatsApp ou téléphone)">${ico('tel')}</button>` : ''}
          <a class="icone-btn" href="#/signaler?cible=message&id=${t.id}" aria-label="Signaler cette discussion">${ico('drapeau')}</a>
        </header>
        <div class="chat__fil" data-fil>
          <div class="chat__annonce">
            <a href="#/trajet/${t.id}"><span><small>${esc(statut)}</small><b>${esc(t.depart.ville)} → ${esc(t.arrivee.ville)}</b><small>${esc(quand(t))} · ${F(t.contribution)} par place</small></span>${ico('chevron', 'chevron')}</a>
            ${!estOrg && !place && t.statut === 'publie' && ZEM.placesLibres(t) && !ZEM.E.demandes.some((d) => d.trajet === tid && d.passager === m.id && d.statut === 'en-attente') ? `<a class="btn btn--nuit btn--petit" href="#/rejoindre/${t.id}">Demander une place</a>` : ''}
          </div>
          <div class="chat__info">${ico('bouclier')}<span>${place ? 'Ne partagez jamais votre code secret Mobile Money.' : 'Restez dans l’app : ne payez jamais en dehors de ZEM 2.0, et ne partagez jamais votre code secret Mobile Money.'}</span></div>
          <div data-messages>${filHtml(t, avec)}</div>
          <div class="bulle bulle--ecrit" data-ecrit hidden><span class="bulle__tete"></span><div class="bulle__corps"><span class="points-ecrit"><i></i><i></i><i></i></span></div></div>
        </div>
        ${ferme ? `<div class="chat__ferme">${ico('info')}Discussion fermée : le trajet est ${t.statut === 'annule' ? 'annulé' : `terminé depuis plus de ${ZEM.REGLES.litigeH} h`}.</div>` : `
        <div class="chat__bas">
          <div class="chat__rapides" data-rapides>${(place ? RAPIDES_APRES : estOrg ? RAPIDES_ORGA : RAPIDES_AVANT).map((r) => `<button type="button" data-r="${esc(r)}">${esc(r)}</button>`).join('')}</div>
          <form class="chat__saisie" data-envoi novalidate>
            <textarea name="t" rows="1" maxlength="500" placeholder="Votre message…" enterkeyhint="send" aria-label="Votre message"></textarea>
            <button class="chat__envoyer" type="submit" aria-label="Envoyer" disabled>${ico('envoyer')}</button>
          </form>
        </div>`}
      </section>`,
      apres: (el) => {
        const fil = el.querySelector('[data-fil]'), bas = () => { fil.scrollTop = fil.scrollHeight; };
        // clavier ouvert (iPhone) : la discussion se rétrécit au-dessus du clavier
        const vv = window.visualViewport, chat = el.querySelector('.chat');
        if (vv && chat) {
          // seulement quand le clavier est vraiment ouvert (un champ a le focus et l'écran a rétréci de plus de 120 px)
          const ajuster = () => {
            if (!chat.isConnected) return vv.removeEventListener('resize', ajuster);
            const ecart = innerHeight - vv.height - vv.offsetTop, clavier = document.activeElement?.matches('textarea, input') && ecart > 120;
            chat.style.setProperty('--clavier', `${clavier ? ecart : 0}px`); bas();
          };
          chat.addEventListener('focusout', () => setTimeout(ajuster, 60));
          vv.addEventListener('resize', ajuster); vv.addEventListener('scroll', ajuster); ajuster();
        }
        const redessiner = () => { el.querySelector('[data-messages]').innerHTML = filHtml(t, avec); bas(); };
        bas();
        const ecrit = el.querySelector('[data-ecrit]'), ici = (d) => d.trajet === tid && d.avec === avec;
        const surEcrit = (e) => { if (!fil.isConnected) return window.removeEventListener('zem:ecrit', surEcrit); if (!ici(e.detail)) return; ecrit.querySelector('.bulle__tete').innerHTML = avatar(ZEM.membre(e.detail.auteur)); ecrit.hidden = false; bas(); };
        const surMessage = (e) => { if (!fil.isConnected) return window.removeEventListener('zem:message', surMessage); if (!ici(e.detail)) return; ecrit.hidden = true; ZEM.marquerLus(tid, avec); redessiner(); };
        window.addEventListener('zem:ecrit', surEcrit); window.addEventListener('zem:message', surMessage);
        const f = el.querySelector('[data-envoi]'); if (!f) return;
        const zone = f.t, bouton = f.querySelector('button');
        const ajuster = () => { zone.style.height = 'auto'; zone.style.height = `${Math.min(120, zone.scrollHeight)}px`; bouton.disabled = !zone.value.trim(); };
        const envoyer = (texte) => { texte = texte.trim(); if (!texte) return; ZEM.envoyerMessage(tid, avec, texte); zone.value = ''; ajuster(); redessiner(); };
        zone.addEventListener('input', ajuster);
        zone.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); envoyer(zone.value); } });
        f.addEventListener('submit', (e) => { e.preventDefault(); envoyer(zone.value); zone.focus(); });
        el.querySelector('[data-rapides]').addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (b) envoyer(b.dataset.r); });
      } };
  };

  const discussions = () => {
    const l = ZEM.mesDiscussions(), m = ZEM.moi();
    return { titre: 'Discussions', html: `
      ${haut('', { droite: cloche() })}
      ${titrePage('Mes<br><em>discussions.</em>')}
      <div class="contenu">${l.length ? `<div class="carte liste">${l.map(({ t, avec, dernier }) => { const autre = ZEM.membre(ZEM.interlocuteur(t.id, avec)), n = ZEM.nonLusDe(t.id, avec); return `
        <a class="ligne ligne--clic" href="${ZEM.lienDiscussion(t.id, avec, m.id)}">${avatar(autre)}
          <span class="ligne__corps"><span class="ligne__titre">${esc(autre.prenom)} · ${esc(t.depart.ville)} → ${esc(t.arrivee.ville)}</span><br>
          <span class="ligne__sous discussion__apercu ${n ? 'non-lu' : ''}">${dernier ? (dernier.type === 'appel' ? (dernier.statut === 'termine' ? `Appel · ${APPEL.dureeTexte(dernier.duree)}` : dernier.auteur === m.id ? 'Appel sans réponse' : 'Appel manqué') : `${dernier.auteur === m.id ? 'Vous : ' : ''}${esc(dernier.texte)}`) : 'Pas encore de message'}</span></span>
          <span class="discussion__droite">${dernier ? `<small>${esc(jourDe(dernier.quand) === 'Aujourd’hui' ? heureDe(dernier.quand) : jourDe(dernier.quand))}</small>` : ''}${n ? `<i class="pastille-compte">${n}</i>` : ''}</span></a>`; }).join('')}</div>`
        : vide('vide-notifs', 'Aucune discussion', 'Ouvrez une annonce et touchez « Contacter » pour écrire à l’organisateur.')}</div>` };
  };

  return { identite, politique, discussion, discussions, bienvenue, connexion, code, inscription, accueil, itineraire, gares, garePage, trajets, trajetPage, rejoindre, publier, mesTrajets, notifications, paiement, profil, profilModifier, verifierTel, membrePage, signaler, regles };
})();
