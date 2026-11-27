// ZEM 2.0 — l'état de l'application et ses règles.
// Une seule source : localStorage (clé « zem-app »). Chaque action passe par ZEM.*, qui
// applique les règles de fonctionnement (étape 1) ; un serveur reprendra ces fonctions telles quelles.
window.ZEM = (() => {
  const CLE = 'zem-app';
  const D = window.ZEM_DONNEES;

  // ---------- Étape 1 : les règles de fonctionnement (modifiables ici, affichées dans l'app) ----------
  const REGLES = {
    commission: 0.10,                 // 10 % sur les contributions payées dans l'app (Mobile Money)
    commissionEspeces: false,         // V1 : pas de commission sur les règlements en espèces
    annulationGratuiteH: 2,           // un passager annule sans frais jusqu'à 2 h avant le départ
    retenueAnnulationTardive: 0.5,    // ensuite, 50 % de la contribution reste à l'organisateur
    expirationDemandeH: 3,            // une demande sans réponse expire au bout de 3 h (ou au départ)
    litigeH: 48,                      // 48 h pour contester après la fin du trajet
    placesMax: 6,
    contributionMax: 20000,           // plafond par place : on partage des frais, on ne vend pas un trajet
    tarifKm: 25,                      // correction du 17/11 : le prix par place est calculé selon la distance (F par km)
    tarifMin: 200,                    // prix minimum par place
  };
  // prix par place d'un trajet : fonction des kilomètres, arrondi à 50 F ; l'organisateur ne le choisit pas
  const prixTrajet = (km) => Math.min(REGLES.contributionMax, Math.max(REGLES.tarifMin, Math.round(km * REGLES.tarifKm / 50) * 50));
  // zones de gestion (départements) : chaque gestionnaire de zone traite les plaintes et signalements de sa zone
  const ZONES = { Littoral: ['Cotonou'], Atlantique: ['Abomey-Calavi', 'Ouidah', 'Allada'], 'Ouémé': ['Porto-Novo', 'Sèmè-Kpodji'], Mono: ['Comè', 'Grand-Popo', 'Lokossa'],
    Zou: ['Bohicon', 'Abomey'], Plateau: ['Pobè', 'Kétou'], Collines: ['Dassa-Zoumè', 'Savalou', 'Glazoué', 'Savè'], Borgou: ['Tchaourou', 'Parakou', 'Nikki', 'Bembèrèkè'],
    Donga: ['Djougou'], Atacora: ['Natitingou'], Alibori: ['Kandi', 'Malanville'] };
  const zoneDeVille = (v) => Object.keys(ZONES).find((z) => ZONES[z].includes(v)) || 'Littoral';

  const REGLES_DEPART = { ...REGLES };
  const JOUR = 864e5;
  const aujourdhui = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const dateDe = (jours, heure = '00:00') => { const [h, m] = heure.split(':').map(Number); const d = new Date(aujourdhui().getTime() + jours * JOUR); d.setHours(h, m, 0, 0); return d; };

  // ---------- stockage ----------
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || null; } catch { return null; } };
  const ecrire = (e) => { try { localStorage.setItem(CLE, JSON.stringify(e)); } catch {} window.dispatchEvent(new Event('zem:maj')); };
  const messagesDemo = () => D.MESSAGES.map(({ min, ...m }) => ({ ...m, lu: [...m.lu], quand: Date.now() + min * 6e4 }));
  const neuf = () => ({
    session: null, otp: null,
    membres: structuredClone(D.MEMBRES), gares: structuredClone(D.GARES), trajets: structuredClone(D.TRAJETS),
    demandes: structuredClone(D.DEMANDES), transactions: structuredClone(D.TRANSACTIONS),
    notifs: structuredClone(D.NOTIFS), signalements: structuredClone(D.SIGNALEMENTS),
    avis: [], journal: [], vu: false, messages: messagesDemo(),
  });
  let E = lire() || neuf();
  if (!E.messages || E.messages.some((m) => !m.avec)) E.messages = messagesDemo();
  // démonstration : une place acceptée et pas encore payée, pour voir le paiement Mobile Money
  if (!E.demandes.some((d) => d.id === 'd-211')) {
    E.demandes.unshift(structuredClone(D.DEMANDES.find((d) => d.id === 'd-211')));
    const n0 = D.NOTIFS.find((n) => n.id === 'n-0'); if (n0 && !E.notifs.some((n) => n.id === 'n-0')) E.notifs.unshift(structuredClone(n0));
  }
  // vérification d'identité obligatoire : les membres de démonstration sont déjà vérifiés
  for (const m of E.membres) if (m.identite === undefined) m.identite = { statut: 'verifiee', type: 'CNI', numero: '' };
  const sauver = () => ecrire(E);
  const id = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

  // ---------- lecture ----------
  const moi = () => E.session && E.membres.find((m) => m.id === E.session.uid);
  const membre = (uid) => E.membres.find((m) => m.id === uid);
  const trajet = (tid) => E.trajets.find((t) => t.id === tid);
  const gare = (gid) => E.gares.find((g) => g.id === gid);
  const demande = (did) => E.demandes.find((d) => d.id === did);
  const departDe = (t) => dateDe(t.jours, t.heure);
  const placesLibres = (t) => Math.max(0, t.places - t.placesPrises);
  const coord = (ville, lieu) => {
    const l = lieu && D.LIEUX.find((x) => x.nom === lieu);
    if (l) return [l.lat, l.lng];
    const g = lieu && E.gares.find((x) => x.nom === lieu);
    if (g) return [g.lat, g.lng];
    return D.VILLES[ville] || [6.37, 2.39];
  };

  // ---------- Étape 3 : distance et durée (estimation à vol d'oiseau, corrigée) ----------
  const haversine = ([a, b], [c, d]) => {
    const R = 6371, r = Math.PI / 180, dLat = (c - a) * r, dLng = (d - b) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  };
  const estimer = (de, a) => {
    const km = haversine(de, a) * 1.3;               // la route est ~30 % plus longue que la ligne droite
    const vitesse = km < 25 ? 22 : km < 80 ? 45 : 60; // ville, périurbain, route nationale
    return { km: Math.max(1, Math.round(km)), minutes: Math.max(5, Math.round(km / vitesse * 60)) };
  };

  // ---------- Étape 1 & 6 : le partage des frais ----------
  const frais = (contribution, places, paiement) => {
    const base = contribution * places;
    const commission = paiement === 'momo' || REGLES.commissionEspeces ? Math.round(base * REGLES.commission) : 0;
    return { base, commission, total: base + commission };
  };

  // ---------- notifications et journal ----------
  const notifier = (uid, type, texte, lien) => { E.notifs.unshift({ id: id('n'), uid, type, texte, lien, lu: false, jours: 0, quand: Date.now() }); };
  const noter = (action, texte) => { E.journal.unshift({ quand: Date.now(), uid: E.session?.uid, action, texte }); };
  const nomDe = (uid) => { const m = membre(uid); return m ? `${m.prenom} ${m.nom}` : 'Un membre'; };
  const resume = (t) => `${t.depart.lieu || t.depart.ville} → ${t.arrivee.lieu || t.arrivee.ville}`;

  // ---------- Étape 5 : comptes (le code est simulé : il s'affiche à l'écran) ----------
  const envoyerCode = (identifiant) => {
    const id_ = String(identifiant).trim().toLowerCase().replace(/\s+/g, '');
    const m = E.membres.find((x) => x.mail.toLowerCase() === id_ || x.tel.replace(/\s+/g, '') === id_ || x.tel.replace(/\s+/g, '').endsWith(id_));
    E.otp = { identifiant: String(identifiant).trim(), code: String(Math.floor(100000 + Math.random() * 900000)), uid: m ? m.id : null, quand: Date.now() };
    sauver();
    return E.otp;
  };
  const verifierCode = (code) => {
    if (!E.otp || String(code).trim() !== E.otp.code) return { erreur: 'code' };
    // l'adresse principale de ZEM 2.0 : directement au tableau de bord (pas de compte membre)
    if (E.otp.identifiant.trim().toLowerCase() === MAIL_PRINCIPAL) {
      const a = E.equipe.find((x) => x.mail === MAIL_PRINCIPAL);
      E.admin = { id: a.id, depuis: Date.now(), principal: true }; a.derniere = Date.now(); E.otp = null; E.vu = true;
      E.journal.unshift({ quand: Date.now(), uid: a.id, action: 'admin', texte: 'Connexion au tableau de bord avec l’adresse principale' }); sauver();
      return { ok: true, admin: true };
    }
    if (E.otp.uid) {
      const m = membre(E.otp.uid);
      if (m.statut === 'suspendu') return { erreur: 'suspendu' };
      E.session = { uid: m.id }; E.otp = null; E.vu = true; sauver(); return { ok: true, nouveau: false };
    }
    return { ok: true, nouveau: true };
  };
  const creerCompte = ({ prenom, nom, tel, mail }) => {
    const m = { id: id('u'), prenom, nom: nom.toUpperCase(), tel, mail, telVerifie: !!(E.otp && /^\+?\d/.test(E.otp.identifiant)), identite: { statut: null }, note: 5, nbTrajets: 0, depuis: new Date().toISOString().slice(0, 10), statut: 'actif', role: 'membre' };
    E.membres.push(m); E.session = { uid: m.id }; E.otp = null;
    notifier(m.id, 'info', 'Bienvenue sur ZEM 2.0 ! Proposez un trajet ou rejoignez-en un pour partager vos frais.', '#/trajets');
    noter('compte', `Nouveau compte : ${prenom} ${nom}`); sauver(); return m;
  };
  const connecterDemo = (uid = 'u-moi') => { E.session = { uid }; E.vu = true; sauver(); };
  // après une première connexion, l'onboarding ne revient plus : on retombe sur la connexion
  // Appareil de confiance : après un code validé sur ce téléphone, on se reconnecte d'un appui
  // pendant 30 jours. « Oublier cet appareil » (ou un autre numéro) redemande un code.
  const CONFIANCE_J = 30;
  const deconnecter = (oublier = false) => {
    const m = moi();
    if (m && !oublier) E.appareil = { uid: m.id, depuis: E.appareil?.uid === m.id ? E.appareil.depuis : Date.now() };
    if (oublier) E.appareil = null;
    E.session = null; E.vu = true; if (E.admin?.uid) E.admin = null; sauver();
  };
  const appareilConnu = () => {
    const a = E.appareil;
    if (!a || Date.now() - a.depuis > CONFIANCE_J * 864e5) return null;
    const m = E.membres.find((x) => x.id === a.uid);
    return m && m.statut !== 'suspendu' ? m : null;
  };
  const reconnecter = () => { const m = appareilConnu(); if (!m) return { erreur: 'expire' }; E.session = { uid: m.id }; sauver(); return { ok: true, membre: m }; };
  const oublierAppareil = () => { E.appareil = null; sauver(); };
  const dejaVenu = () => !!E.vu;

  // ---------- administration : une connexion à part, réservée à l'équipe ----------
  // Comptes de l'équipe (maquette : le vrai contrôle d'accès se fera côté serveur).
  // Rôles de l'équipe et pages de l'administration auxquelles chacun a droit
  const ROLES_EQUIPE = {
    admin: { lib: 'Administrateur', desc: 'Tout, y compris les paramètres, le journal, l’équipe et ses accès', pages: null },
    gestion: { lib: 'Gestionnaire', desc: 'Membres, gares, tarifs, trajets, paiements, réclamations et annonces', pages: ['', 'statistiques', 'utilisateurs', 'identites', 'gares', 'tarifs', 'trajets', 'transactions', 'annulations', 'reclamations', 'annonces'] },
    support: { lib: 'Support', desc: 'Membres, trajets, annulations et réclamations', pages: ['', 'utilisateurs', 'identites', 'trajets', 'annulations', 'reclamations'] },
    zone: { lib: 'Gestionnaire de zone', desc: 'Plaintes et signalements de sa zone ; peut bloquer un compte signalé', pages: ['', 'reclamations', 'utilisateurs', 'identites'] },
  };
  // Équipe de départ (maquette : les vrais comptes et mots de passe seront gérés côté serveur)
  // adresse principale de ZEM 2.0 : la seule qui ouvre directement le tableau de bord
  const MAIL_PRINCIPAL = 'admin@zem.bj';
  const EQUIPE_DEPART = [
    { id: 'a-1', nom: 'Emma DOSSOU', mail: 'admin@zem.bj', role: 'admin', mdp: 'Zem2026', statut: 'actif', ajoute: '2025-06-01', par: '' },
    { id: 'a-2', nom: 'Rodrigue AHOUANDJINOU', mail: 'rodrigue@zem.bj', role: 'support', mdp: 'Zem2026', statut: 'actif', ajoute: '2026-02-10', par: 'Emma DOSSOU' },
    { id: 'a-3', nom: 'Afiavi HOUNKPÈ', mail: 'afiavi.h@exemple.bj', role: 'gestion', mdp: 'Zem2026', statut: 'actif', ajoute: '2026-09-15', par: 'Emma DOSSOU' },
    { id: 'a-4', nom: 'Sèna KPOSSOU', mail: 'sena.k@exemple.bj', role: 'zone', zone: 'Littoral', mdp: 'Zem2026', statut: 'actif', ajoute: '2026-11-18', par: 'Emma DOSSOU' },
  ];
  if (!E.equipe) { E.equipe = structuredClone(EQUIPE_DEPART); }
  // anciens comptes génériques (« Équipe ZEM 2.0 ») : chaque compte porte le nom d'une vraie personne
  if (E.equipe.some((x) => /^(Équipe|Support) ZEM/.test(x.nom)) || !E.equipe.some((x) => x.mail === MAIL_PRINCIPAL)) { E.equipe = structuredClone(EQUIPE_DEPART); if (E.admin) E.admin = null; }
  if (!E.equipe.some((x) => x.role === 'zone')) E.equipe.push(structuredClone(EQUIPE_DEPART.find((x) => x.role === 'zone')));
  const EQUIPE = () => E.equipe;
  const peutVoir = (a, page) => { const r = ROLES_EQUIPE[a?.role]; return !!r && (!r.pages || r.pages.includes(page)); };
  // un membre de l'application qui fait aussi partie de l'équipe (même adresse e-mail)
  const membreEquipe = (m = moi()) => (m?.mail ? E.equipe.find((x) => x.mail === m.mail.toLowerCase() && x.statut === 'actif') : null);
  const motProvisoire = () => `Zem-${Math.random().toString(36).slice(2, 6).toUpperCase()}${Math.floor(10 + Math.random() * 89)}`;
  const equipe = {
    ajouter: ({ nom, mail, role, zone }) => {
      mail = mail.trim().toLowerCase();
      if (E.equipe.some((x) => x.mail === mail)) return { erreur: 'existe' };
      const x = { id: id('a'), nom: nom.trim(), mail, role, statut: 'invite', ajoute: new Date().toISOString().slice(0, 10), par: adminMoi()?.nom || '', ...(role === 'zone' ? { zone: zone || 'Littoral' } : {}) };
      E.equipe.push(x); E.journal.unshift({ quand: Date.now(), uid: adminMoi()?.id, action: 'equipe', texte: `${x.nom} (${x.mail}) ajouté·e à l’équipe : ${ROLES_EQUIPE[role].lib}` }); sauver(); return { ok: true, membre: x };
    },
    role: (aid, role) => {
      const x = E.equipe.find((y) => y.id === aid);
      if (x.role === 'admin' && role !== 'admin' && E.equipe.filter((y) => y.role === 'admin' && y.statut !== 'suspendu').length < 2) return { erreur: 'dernier' };
      x.role = role; sauver(); return { ok: true };
    },
    suspendre: (aid, oui) => {
      const x = E.equipe.find((y) => y.id === aid);
      if (aid === E.admin?.id) return { erreur: 'soi' };
      if (oui && x.role === 'admin' && E.equipe.filter((y) => y.role === 'admin' && y.statut !== 'suspendu').length < 2) return { erreur: 'dernier' };
      x.statut = oui ? 'suspendu' : 'actif'; sauver(); return { ok: true };
    },
    retirer: (aid) => {
      const x = E.equipe.find((y) => y.id === aid);
      if (aid === E.admin?.id) return { erreur: 'soi' };
      if (x.role === 'admin' && E.equipe.filter((y) => y.role === 'admin').length < 2) return { erreur: 'dernier' };
      E.equipe = E.equipe.filter((y) => y.id !== aid); sauver(); return { ok: true };
    },
    renommer: (aid, nom) => { const x = E.equipe.find((y) => y.id === aid); x.nom = nom.trim(); sauver(); return x; },
    renvoyer: (aid) => { const x = E.equipe.find((y) => y.id === aid); x.mdp = motProvisoire(); sauver(); return x; },
  };
  const DUREE_ADMIN = 8 * 36e5;          // la session de l'équipe expire après 8 h
  const ESSAIS_MAX = 5, BLOCAGE_MIN = 15; // 5 essais ratés : accès bloqué 15 minutes
  const adminMoi = () => {
    const a = E.admin;
    if (!a || Date.now() - a.depuis > DUREE_ADMIN) return null;
    const x = E.equipe.find((y) => y.id === a.id);
    if (a.uid && E.session?.uid !== a.uid) return null;
    return x && x.statut !== 'suspendu' ? x : null;
  };
  const adminConnecter = (mail, mdp) => {
    const v = (E.adminEssais ||= { n: 0, jusqua: 0 });
    if (v.jusqua > Date.now()) return { erreur: 'bloque', minutes: Math.ceil((v.jusqua - Date.now()) / 6e4) };
    const a = E.equipe.find((x) => x.mail === String(mail).trim().toLowerCase());
    if (a && a.statut === 'suspendu') return { erreur: 'suspendu' };
    if (!a || a.mdp !== mdp) {
      v.n += 1;
      if (v.n >= ESSAIS_MAX) { v.jusqua = Date.now() + BLOCAGE_MIN * 6e4; v.n = 0; sauver(); return { erreur: 'bloque', minutes: BLOCAGE_MIN }; }
      sauver(); return { erreur: a ? 'mdp' : 'mail', restants: ESSAIS_MAX - v.n };
    }
    E.adminEssais = { n: 0, jusqua: 0 }; E.admin = { id: a.id, depuis: Date.now() }; a.derniere = Date.now(); if (a.statut === 'invite') a.statut = 'actif';
    E.journal.unshift({ quand: Date.now(), uid: a.id, action: 'admin', texte: `Connexion à l’administration : ${a.nom}` });
    sauver(); return { ok: true, admin: a };
  };
  const adminDeconnecter = () => { E.admin = null; sauver(); };
  const adminDepuisMembre = () => {
    const x = membreEquipe(); if (!x) return null;
    E.admin = { id: x.id, depuis: Date.now(), uid: moi().id }; x.derniere = Date.now(); if (x.statut === 'invite') x.statut = 'actif';
    E.journal.unshift({ quand: Date.now(), uid: x.id, action: 'admin', texte: `Accès au tableau de bord depuis le profil : ${x.nom}` }); sauver(); return x;
  };
  const majProfil = (champs) => { Object.assign(moi(), champs); sauver(); };
  const verifierTel = () => { moi().telVerifie = true; notifier(moi().id, 'info', 'Votre numéro de téléphone est vérifié.', '#/profil'); sauver(); };

  // ---------- Étape 4 : covoiturage solidaire ----------
  // ---------- vérification d'identité (obligatoire avant de réserver ou de proposer un trajet) ----------
  const identiteOk = (m = moi()) => m?.identite?.statut === 'verifiee';
  const envoyerIdentite = ({ type, numero, recto, selfie }) => {
    const m = moi(); m.identite = { statut: 'en-attente', type, numero, recto: !!recto, selfie: !!selfie, envoyee: Date.now() };
    noter('identite', `${nomDe(m.id)} envoie sa pièce d’identité (${type})`); sauver();
    // démonstration : l'équipe valide au bout de quelques secondes
    setTimeout(() => { if (m.identite.statut !== 'en-attente') return; m.identite.statut = 'verifiee';
      notifier(m.id, 'info', 'Votre identité est vérifiée. Vous pouvez réserver et proposer des trajets.', '#/profil'); sauver();
      window.dispatchEvent(new CustomEvent('zem:identite')); }, 5000);
  };
  // retour après connexion : la page demandée avant de se connecter (ex. un trajet vu sur le site)
  const memoriserApres = (h) => { try { sessionStorage.setItem('zem-apres', h); } catch {} };
  const prendreApres = (defaut = '#/accueil') => { let h = null; try { h = sessionStorage.getItem('zem-apres'); sessionStorage.removeItem('zem-apres'); } catch {} return h || defaut; };
  // zone d'un signalement : la ville du trajet, de la gare ou du membre concerné
  const villeDeMembre = (uid) => { const t = E.trajets.find((x) => x.organisateur === uid) || E.trajets.find((x) => E.demandes.some((d) => d.trajet === x.id && d.passager === uid)); return t ? t.depart.ville : 'Cotonou'; };
  const zoneSignalement = (s) => zoneDeVille(s.cible === 'gare' ? gare(s.cibleId)?.ville : ['trajet', 'message'].includes(s.cible) ? trajet(s.cibleId)?.depart.ville : villeDeMembre(s.cible === 'utilisateur' ? s.cibleId : s.auteur));
  const signalementsContre = (uid) => E.signalements.filter((s) => s.cible === 'utilisateur' && s.cibleId === uid);

  const publier = (p) => {
    const t = { id: id('t'), organisateur: moi().id, depart: p.depart, arrivee: p.arrivee, jours: p.jours, heure: p.heure, places: p.places, placesPrises: 0,
      contribution: p.contribution, mode: p.mode, statut: 'publie', description: p.description || '', rdv: p.rdv, paiements: p.paiements, creeLe: 0 };
    E.trajets.unshift(t); noter('publication', `${nomDe(t.organisateur)} publie ${resume(t)}`); sauver(); return t;
  };
  const rechercher = ({ de, a, jours } = {}) => {
    const cDe = de ? coord(de.ville, de.lieu) : null, cA = a ? coord(a.ville, a.lieu) : null;
    return E.trajets.filter((t) => t.statut === 'publie' && departDe(t) > new Date() && t.organisateur !== E.session?.uid)
      .filter((t) => jours == null || t.jours === jours)
      .map((t) => {
        // un itinéraire « similaire » : départ et arrivée à moins de 8 km de ceux demandés
        const dDe = cDe ? haversine(cDe, coord(t.depart.ville, t.depart.lieu)) : 0;
        const dA = cA ? haversine(cA, coord(t.arrivee.ville, t.arrivee.lieu)) : 0;
        return { t, ecart: dDe + dA };
      })
      .filter((x) => (!de || x.ecart < 16))
      .sort((x, y) => x.ecart - y.ecart || departDe(x.t) - departDe(y.t))
      .map((x) => x.t);
  };
  const demanderARejoindre = (tid, { places, paiement, message }) => {
    const t = trajet(tid);
    if (placesLibres(t) < places) return { erreur: 'places' };
    if (E.demandes.some((d) => d.trajet === tid && d.passager === moi().id && ['en-attente', 'acceptee'].includes(d.statut))) return { erreur: 'deja' };
    const dm = { id: id('d'), trajet: tid, passager: moi().id, places, paiement, statut: 'en-attente', message, creeLe: 0 };
    E.demandes.unshift(dm);
    if (t.organisateur !== moi().id) setTimeout(() => {
      if (dm.statut !== 'en-attente') return;
      const r = repondre(dm.id, true); if (r.erreur) return;
      window.dispatchEvent(new CustomEvent('zem:acceptee', { detail: { demande: dm.id, organisateur: nomDe(t.organisateur).split(' ')[0], paiement: dm.paiement } }));
    }, 6000);
    notifier(t.organisateur, 'demande', `${nomDe(moi().id)} demande ${places > 1 ? places + ' places' : 'à rejoindre'} votre trajet ${resume(t)}.`, '#/mes-trajets?onglet=publies');
    noter('demande', `${nomDe(moi().id)} → ${resume(t)}`); sauver(); return { ok: true, demande: dm };
  };
  const repondre = (did, accepter) => {
    const dm = demande(did), t = trajet(dm.trajet);
    if (accepter && placesLibres(t) < dm.places) return { erreur: 'places' };
    dm.statut = accepter ? 'acceptee' : 'refusee';
    if (accepter) { t.placesPrises += dm.places; if (!placesLibres(t)) t.statut = 'complet'; }
    notifier(dm.passager, accepter ? 'acceptee' : 'refusee', accepter
      ? `${nomDe(t.organisateur)} a accepté votre demande pour ${resume(t)}. Rendez-vous : ${t.rdv}.`
      : `${nomDe(t.organisateur)} n’a pas pu accepter votre demande pour ${resume(t)}.`, accepter ? `#/trajet/${t.id}` : '#/trajets');
    sauver(); return { ok: true };
  };
  // Étape 6 : paiement simulé (Mobile Money) — la contribution reste bloquée jusqu'à la fin du trajet
  const payerMomo = (did, operateur, numero) => {
    const dm = demande(did), t = trajet(dm.trajet), f = frais(t.contribution, dm.places, 'momo');
    const tx = { id: id('tx'), demande: did, trajet: t.id, payeur: dm.passager, beneficiaire: t.organisateur, montant: f.base, commission: f.commission,
      operateur, numero, statut: 'bloquee', ref: `${operateur.toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`, jours: 0 };
    E.transactions.unshift(tx); dm.paye = tx.id;
    notifier(dm.passager, 'paiement', `Contribution de ${(f.total).toLocaleString('fr-FR')} F payée par ${operateur} (réf. ${tx.ref}). Elle sera versée à la fin du trajet.`, '#/mes-trajets?onglet=demandes');
    notifier(t.organisateur, 'paiement', `${nomDe(dm.passager)} a réglé sa contribution par ${operateur}.`, '#/mes-trajets?onglet=publies');
    noter('paiement', `${tx.ref} · ${f.total} F`); sauver(); return tx;
  };
  const annulerDemande = (did) => {
    const dm = demande(did), t = trajet(dm.trajet), h = (departDe(t) - Date.now()) / 36e5;
    const tardive = dm.statut === 'acceptee' && h < REGLES.annulationGratuiteH;
    if (dm.statut === 'acceptee') { t.placesPrises -= dm.places; if (t.statut === 'complet') t.statut = 'publie'; }
    dm.statut = 'annulee';
    const tx = E.transactions.find((x) => x.demande === did && x.statut === 'bloquee');
    if (tx) tx.statut = tardive ? 'retenue-partielle' : 'remboursee';
    notifier(t.organisateur, 'annule', `${nomDe(dm.passager)} a annulé sa place sur ${resume(t)}.`, '#/mes-trajets?onglet=publies');
    noter('annulation', `${nomDe(dm.passager)} annule (${tardive ? 'tardive' : 'sans frais'})`); sauver(); return { tardive };
  };
  const annulerTrajet = (tid, motif) => {
    const t = trajet(tid); t.statut = 'annule'; t.motifAnnulation = motif;
    for (const dm of E.demandes.filter((d) => d.trajet === tid && ['en-attente', 'acceptee'].includes(d.statut))) {
      dm.statut = 'annulee';
      const tx = E.transactions.find((x) => x.demande === dm.id && x.statut === 'bloquee'); if (tx) tx.statut = 'remboursee';
      notifier(dm.passager, 'annule', `Le trajet ${resume(t)} a été annulé par son organisateur${tx ? ' : votre contribution vous est remboursée' : ''}.`, '#/mes-trajets?onglet=demandes');
    }
    noter('annulation', `Trajet annulé : ${resume(t)}`); sauver();
  };
  const terminerTrajet = (tid) => {
    const t = trajet(tid); t.statut = 'termine';
    for (const tx of E.transactions.filter((x) => x.trajet === tid && x.statut === 'bloquee')) tx.statut = 'versee';
    for (const dm of E.demandes.filter((d) => d.trajet === tid && d.statut === 'acceptee'))
      notifier(dm.passager, 'termine', `Le trajet ${resume(t)} est terminé. Donnez votre avis sur ${nomDe(t.organisateur)}.`, `#/trajet/${t.id}`);
    const o = membre(t.organisateur); o.nbTrajets++;
    noter('fin', `Trajet terminé : ${resume(t)}`); sauver();
  };
  const donnerAvis = (tid, note, texte) => { E.avis.push({ trajet: tid, auteur: moi().id, note, texte }); sauver(); };

  // ---------- signalements ----------
  const signaler = ({ cible, cibleId, motif, texte }) => {
    const s = { id: id('s'), auteur: moi().id, cible, cibleId, motif, texte, statut: 'ouvert', jours: 0 };
    E.signalements.unshift(s); noter('signalement', `${motif} (${cible})`); sauver(); return s;
  };

  // ---------- notifications ----------
  const mesNotifs = () => E.notifs.filter((n) => n.uid === E.session?.uid);
  const nonLues = () => mesNotifs().filter((n) => !n.lu).length;
  const toutLu = () => { mesNotifs().forEach((n) => { n.lu = true; }); sauver(); };

  // ---------- administration ----------
  // ---------- gestion du site par l'équipe : chaque action est inscrite au journal, avec son auteur ----------
  const nA = (texte, cible = '') => { const a = adminMoi(); E.journal.unshift({ quand: Date.now(), uid: a?.id, auteur: a?.nom || 'Équipe', action: 'gestion', texte, cible }); };
  const auj = () => new Date().toISOString().slice(0, 10);
  const admin = {
    // membres
    suspendre: (uid, oui, motif = '') => {
      const m = membre(uid); m.statut = oui ? 'suspendu' : 'actif'; m.motifSuspension = oui ? motif : '';
      if (oui) for (const t of E.trajets.filter((t) => t.organisateur === uid && ['publie', 'complet'].includes(t.statut))) annulerTrajet(t.id, 'Compte de l’organisateur suspendu');
      notifier(uid, 'info', oui ? `Votre compte est suspendu${motif ? ` : ${motif}` : ''}. Contactez l’équipe ZEM 2.0.` : 'Votre compte est réactivé. Bon retour sur ZEM 2.0 !', '#/profil');
      nA(`${oui ? 'Suspension' : 'Réactivation'} de ${nomDe(uid)}${motif ? ` — ${motif}` : ''}`, uid); sauver();
    },
    majMembre: (uid, champs) => { Object.assign(membre(uid), champs); nA(`Profil modifié : ${nomDe(uid)}`, uid); sauver(); },
    identite: (uid, ok, motif = '') => { const m = membre(uid); m.identite = { ...m.identite, statut: ok ? 'verifiee' : 'refusee', motif };
      notifier(uid, 'info', ok ? 'Votre identité est vérifiée. Vous pouvez réserver et proposer des trajets.' : `Votre pièce d’identité n’a pas pu être validée${motif ? ` : ${motif}` : ''}. Envoyez-en une nouvelle depuis votre profil.`, '#/profil');
      nA(`Identité ${ok ? 'validée' : 'refusée'} : ${nomDe(uid)}`, uid); sauver(); },
    verifierTel: (uid) => { membre(uid).telVerifie = true; nA(`Téléphone vérifié par l’équipe : ${nomDe(uid)}`, uid); sauver(); },
    supprimerMembre: (uid) => {
      const m = membre(uid), nom = nomDe(uid);
      for (const t of E.trajets.filter((t) => t.organisateur === uid && ['publie', 'complet'].includes(t.statut))) annulerTrajet(t.id, 'Compte supprimé');
      for (const d of E.demandes.filter((d) => d.passager === uid && ['en-attente', 'acceptee'].includes(d.statut))) d.statut = 'annulee';
      Object.assign(m, { prenom: 'Compte', nom: 'supprimé', tel: '', mail: '', photo: '', statut: 'supprime', role: 'supprime' });
      nA(`Compte supprimé : ${nom}`, uid); sauver();
    },
    message: (uids, texte) => { [].concat(uids).forEach((u) => notifier(u, 'info', `Équipe ZEM 2.0 : ${texte}`, '#/notifications')); nA(`Message envoyé à ${[].concat(uids).length === 1 ? nomDe([].concat(uids)[0]) : `${[].concat(uids).length} membres`}`); sauver(); },
    // annonces à tous les membres (ou à une ville)
    annoncer: ({ texte, ville }) => {
      const cibles = E.membres.filter((m) => m.role === 'membre' && m.statut === 'actif' && (!ville || E.trajets.some((t) => t.organisateur === m.id && (t.depart.ville === ville || t.arrivee.ville === ville)) || E.demandes.some((d) => d.passager === m.id && [trajet(d.trajet)?.depart.ville, trajet(d.trajet)?.arrivee.ville].includes(ville))));
      cibles.forEach((m) => notifier(m.id, 'info', `📣 ${texte}`, '#/notifications'));
      (E.annonces ||= []).unshift({ id: id('an'), texte, ville: ville || '', n: cibles.length, quand: Date.now(), auteur: adminMoi()?.nom || '' });
      nA(`Annonce envoyée à ${cibles.length} membre${cibles.length > 1 ? 's' : ''}${ville ? ` (${ville})` : ''}`); sauver(); return cibles.length;
    },
    // gares et destinations
    majGare: (gid, champs) => { Object.assign(gare(gid), champs, { maj: auj() }); nA(`Gare modifiée : ${gare(gid).nom}`); sauver(); },
    confirmerGare: (gid, oui = true) => { Object.assign(gare(gid), { confirme: oui, maj: auj() }); nA(`${oui ? 'Informations confirmées' : 'Marquée à confirmer'} : ${gare(gid).nom}`); sauver(); },
    creerGare: (champs) => { const g = { id: id('g'), destinations: [], contacts: [], services: [], confirme: false, type: 'gare', ...champs, maj: auj() }; E.gares.push(g); nA(`Gare ajoutée : ${g.nom}`); sauver(); return g; },
    supprimerGare: (gid) => { const n = gare(gid)?.nom; E.gares = E.gares.filter((g) => g.id !== gid); nA(`Gare supprimée : ${n}`); sauver(); },
    majDestination: (gid, i, d) => { const g = gare(gid); if (i === null || i === undefined || i < 0) g.destinations.push(d); else g.destinations[i] = d; g.maj = auj(); nA(`Destination ${i < 0 || i == null ? 'ajoutée' : 'modifiée'} : ${g.nom} → ${d.ville}`); sauver(); },
    supprimerDestination: (gid, i) => { const g = gare(gid), d = g.destinations[i]; g.destinations.splice(i, 1); g.maj = auj(); nA(`Destination retirée : ${g.nom} → ${d.ville}`); sauver(); },
    majTarif: (gid, i, j, v) => { const g = gare(gid); g.destinations[i].tarif[j] = v; g.maj = auj(); nA(`Tarif modifié : ${g.nom} → ${g.destinations[i].ville} (${j ? 'max' : 'min'} ${v} F)`); sauver(); },
    // trajets
    annulerTrajet: (tid, motif) => { annulerTrajet(tid, motif); notifier(trajet(tid).organisateur, 'annule', `L’équipe ZEM 2.0 a annulé votre trajet ${resume(trajet(tid))} : ${motif}`, `#/trajet/${tid}`); nA(`Trajet annulé : ${resume(trajet(tid))} — ${motif}`, tid); sauver(); },
    terminerTrajet: (tid) => { terminerTrajet(tid); nA(`Trajet marqué terminé : ${resume(trajet(tid))}`, tid); sauver(); },
    // paiements
    verser: (txid) => { const x = E.transactions.find((y) => y.id === txid); x.statut = 'versee'; notifier(x.beneficiaire, 'paiement', `${x.montant} F vous ont été versés (réf. ${x.ref}).`, '#/mes-trajets?onglet=publies'); nA(`Versement à ${nomDe(x.beneficiaire)} : ${x.ref}`, txid); sauver(); },
    rembourser: (txid) => { const x = E.transactions.find((y) => y.id === txid); x.statut = 'remboursee'; notifier(x.payeur, 'paiement', `Votre paiement ${x.ref} vous est remboursé (${x.montant + x.commission} F).`, '#/notifications'); nA(`Remboursement à ${nomDe(x.payeur)} : ${x.ref}`, txid); sauver(); },
    // réclamations
    statutSignalement: (sid, statut) => { const x = E.signalements.find((y) => y.id === sid); x.statut = statut; nA(`Réclamation « ${x.motif} » : ${statut === 'resolu' ? 'résolue' : statut === 'en-cours' ? 'en cours' : 'ouverte'}`, sid); sauver(); },
    repondre: (sid, texte) => {
      const x = E.signalements.find((y) => y.id === sid); (x.reponses ||= []).push({ texte, quand: Date.now(), auteur: adminMoi()?.nom || 'Équipe' });
      if (x.statut === 'ouvert') x.statut = 'en-cours';
      notifier(x.auteur, 'info', `Équipe ZEM 2.0, à propos de votre signalement « ${x.motif} » : ${texte}`, '#/notifications'); nA(`Réponse à la réclamation « ${x.motif} »`, sid); sauver();
    },
    // règles de fonctionnement
    majRegles: (champs) => { Object.assign(REGLES, champs); E.regles = { ...REGLES }; nA('Règles de fonctionnement modifiées'); sauver(); },
  };
  if (E.regles) Object.assign(REGLES, E.regles);

  const reinitialiser = () => { const s = E.session, ad = E.admin; E = neuf(); Object.assign(REGLES, REGLES_DEPART); E.session = s; E.admin = ad; E.equipe = structuredClone(EQUIPE_DEPART); sauver(); };

  // ---------- discussions : une conversation privée par trajet et par membre ----------
  // tout membre peut écrire à l'organisateur d'une annonce, avant même de réserver.
  // « avec » désigne le membre qui n'organise pas ; l'organisateur voit une conversation par membre.
  const discussionFermee = (tid) => { const t = trajet(tid); return t.statut === 'annule' || (t.statut === 'termine' && Date.now() - departDe(t) > REGLES.litigeH * 36e5); };
  const filDe = (tid, avec) => E.messages.filter((m) => m.trajet === tid && m.avec === avec).sort((a, b) => a.quand - b.quand);
  // l'autre personne d'une conversation, vue par le membre connecté
  const interlocuteur = (tid, avec) => (moi().id === trajet(tid).organisateur ? avec : trajet(tid).organisateur);
  const peutContacter = (tid) => { const t = trajet(tid), m = moi(); return !!t && !!m && t.organisateur !== m.id && !discussionFermee(tid); };
  const accepte = (tid, uid) => E.demandes.some((d) => d.trajet === tid && d.passager === uid && d.statut === 'acceptee');
  const nonLusDe = (tid, avec) => (moi() ? filDe(tid, avec).filter((m) => m.auteur !== moi().id && !m.lu.includes(moi().id)).length : 0);
  const mesDiscussions = () => {
    const m = moi(); if (!m) return [];
    const cles = new Set();
    E.messages.forEach((x) => { const t = trajet(x.trajet); if (t && (x.avec === m.id || t.organisateur === m.id)) cles.add(`${x.trajet}|${x.avec}`); });
    // une conversation prête pour chaque place acceptée sur un trajet à venir
    E.demandes.filter((d) => d.statut === 'acceptee').forEach((d) => { const t = trajet(d.trajet); if (t && ['publie', 'complet', 'confirme'].includes(t.statut) && (d.passager === m.id || t.organisateur === m.id)) cles.add(`${d.trajet}|${d.passager}`); });
    return [...cles].map((k) => { const [tid, avec] = k.split('|'); return { t: trajet(tid), avec, dernier: filDe(tid, avec).at(-1) }; })
      .sort((a, b) => (b.dernier?.quand || 0) - (a.dernier?.quand || 0));
  };
  const messagesNonLus = () => mesDiscussions().reduce((s, x) => s + nonLusDe(x.t.id, x.avec), 0);
  const marquerLus = (tid, avec) => { let n = 0; filDe(tid, avec).forEach((x) => { if (!x.lu.includes(moi().id)) { x.lu.push(moi().id); n++; } }); if (n) sauver(); };
  const lienDiscussion = (tid, avec, pour) => (pour === trajet(tid).organisateur ? `#/discussion/${tid}/${avec}` : `#/discussion/${tid}`);
  // appels par internet : seulement entre l'organisateur et un passager accepté, jusqu'à 48 h après le trajet
  const peutAppeler = (tid, avec) => { const m = moi(), t = trajet(tid); return !!m && !!t && accepte(tid, avec) && !discussionFermee(tid) && (m.id === avec || m.id === t.organisateur); };
  const noterAppel = (tid, avec, { auteur, statut, duree = 0 }) => {
    const msg = { id: id('m'), trajet: tid, avec, auteur, type: 'appel', statut, duree, texte: '', quand: Date.now(), lu: [moi().id] };
    E.messages.push(msg); sauver(); return msg;
  };
  const REPONSES = [[/retard/i, 'Pas de souci, je vous attends.'], [/arriv|min\b/i, 'D’accord, à tout de suite !'], [/suis (au|là|la)|point de rendez/i, 'Je vous vois, j’arrive.'],
    [/bagage|sac|valise/i, 'Oui, il y a de la place dans le coffre.'], [/place|dispo/i, 'Oui, il reste de la place. Faites votre demande dans l’app, je l’accepte.'], [/prix|combien|n[ée]goci/i, 'Le prix couvre juste les frais, c’est le même pour tout le monde.'],
    [/merci/i, 'Avec plaisir, bonne route !'], [/\?/, 'Oui, pas de problème.']];
  const envoyerMessage = (tid, avec, texte) => {
    const m = moi(), msg = { id: id('m'), trajet: tid, avec, auteur: m.id, texte, quand: Date.now(), lu: [m.id] };
    E.messages.push(msg);
    const autre = interlocuteur(tid, avec);
    notifier(autre, 'message', `${m.prenom} : ${texte.slice(0, 70)}`, lienDiscussion(tid, avec, autre));
    sauver();
    // démonstration : l'autre personne répond au bout de quelques secondes
    setTimeout(() => window.dispatchEvent(new CustomEvent('zem:ecrit', { detail: { trajet: tid, avec, auteur: autre } })), 1200);
    setTimeout(() => {
      const rep = (REPONSES.find(([r]) => r.test(texte)) || [0, 'Bien reçu, merci !'])[1];
      E.messages.push({ id: id('m'), trajet: tid, avec, auteur: autre, texte: rep, quand: Date.now(), lu: [autre] });
      notifier(m.id, 'message', `${membre(autre).prenom} : ${rep}`, lienDiscussion(tid, avec, m.id)); sauver();
      window.dispatchEvent(new CustomEvent('zem:message', { detail: { trajet: tid, avec, auteur: autre, texte: rep } }));
    }, 3600);
    return msg;
  };

  return {
    peutAppeler, noterAppel, discussionFermee, filDe, interlocuteur, peutContacter, accepte, nonLusDe, mesDiscussions, messagesNonLus, marquerLus, envoyerMessage, lienDiscussion,
    REGLES, D, get E() { return E; }, prixTrajet, ZONES, zoneDeVille, zoneSignalement, signalementsContre, identiteOk, envoyerIdentite, memoriserApres, prendreApres, sauver, dateDe, departDe, aujourdhui,
    moi, membre, trajet, gare, demande, placesLibres, coord, estimer, haversine, frais, nomDe, resume,
    envoyerCode, verifierCode, creerCompte, connecterDemo, deconnecter, majProfil, verifierTel,
    publier, rechercher, demanderARejoindre, repondre, payerMomo, annulerDemande, annulerTrajet, terminerTrajet, donnerAvis,
    appareilConnu, reconnecter, oublierAppareil, dejaVenu, EQUIPE, ROLES_EQUIPE, equipe, peutVoir, membreEquipe, adminMoi, adminConnecter, adminDeconnecter, adminDepuisMembre, MAIL_PRINCIPAL,
    signaler, mesNotifs, nonLues, toutLu, admin, reinitialiser,
  };
})();
