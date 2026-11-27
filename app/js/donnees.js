// ZEM 2.0 — données de démonstration.
// Tout ce qui suit vit dans le navigateur (aucun serveur) : c'est la maquette fonctionnelle.
// Le jour où une base de données est branchée, ces tableaux deviennent ses tables, champ pour champ.
// Les gares, tarifs, horaires et contacts sont des EXEMPLES : `confirme: false` les affiche
// « à confirmer » dans l'application, comme le demande le cahier des charges (étape 2).
window.ZEM_DONNEES = (() => {
  // ---------- villes (coordonnées approximatives du centre) ----------
  const VILLES = {
    'Cotonou': [6.3703, 2.3912], 'Abomey-Calavi': [6.4485, 2.3557], 'Porto-Novo': [6.4969, 2.6283],
    'Sèmè-Kpodji': [6.3667, 2.6167], 'Ouidah': [6.3667, 2.0833], 'Allada': [6.6650, 2.1514],
    'Comè': [6.4078, 1.8811], 'Grand-Popo': [6.2833, 1.8167], 'Lokossa': [6.6387, 1.7167],
    'Bohicon': [7.1782, 2.0667], 'Abomey': [7.1829, 1.9912], 'Pobè': [6.9800, 2.6700],
    'Kétou': [7.3600, 2.6000], 'Dassa-Zoumè': [7.7500, 2.1833], 'Savalou': [7.9281, 1.9756],
    'Glazoué': [7.9700, 2.2400], 'Savè': [8.0300, 2.4800], 'Tchaourou': [8.8800, 2.6000],
    'Parakou': [9.3372, 2.6303], 'Nikki': [9.9400, 3.2100], 'Bembèrèkè': [10.2300, 2.6600],
    'Djougou': [9.7085, 1.6660], 'Natitingou': [10.3042, 1.3796], 'Kandi': [11.1342, 2.9386],
    'Malanville': [11.8618, 3.3862],
  };

  // ---------- quelques lieux de départ courants (pour la saisie) ----------
  const LIEUX = [
    ['Carrefour Étoile Rouge', 'Cotonou', 6.3713, 2.4108], ['Marché Dantokpa', 'Cotonou', 6.3686, 2.4336],
    ['Carrefour Saint-Michel', 'Cotonou', 6.3653, 2.4228], ['Université d’Abomey-Calavi (UAC)', 'Abomey-Calavi', 6.4142, 2.3428],
    ['Carrefour Godomey', 'Abomey-Calavi', 6.4026, 2.3376], ['Kpota, Calavi', 'Abomey-Calavi', 6.4483, 2.3555],
    ['Aéroport de Cotonou', 'Cotonou', 6.3573, 2.3843], ['Place de l’Indépendance', 'Porto-Novo', 6.4950, 2.6150],
    ['Ouando', 'Porto-Novo', 6.5136, 2.6203], ['Route des Esclaves', 'Ouidah', 6.3420, 2.0840],
    ['Carrefour Zou', 'Bohicon', 7.1790, 2.0680], ['Gare d’Arzéké', 'Parakou', 9.3500, 2.6200],
  ].map(([nom, ville, lat, lng]) => ({ nom, ville, lat, lng }));

  // ---------- gares routières et points relais ----------
  // destinations : [ville, tarif min, tarif max (FCFA), modes, horaires, durée (min)]
  const g = (id, nom, ville, quartier, lat, lng, type, confirme, ouverture, contacts, services, dest) => ({
    id, nom, ville, quartier, lat, lng, type, confirme, ouverture, contacts, services,
    destinations: dest.map(([v, min, max, modes, horaires, duree]) => ({ ville: v, tarif: [min, max], modes, horaires, duree })),
    maj: '2026-09-28',
  });
  const GARES = [
    g('g-dantokpa', 'Gare routière de Dantokpa', 'Cotonou', 'Dantokpa', 6.3672, 2.4352, 'gare', true, '5 h – 21 h',
      ['+229 01 90 00 00 11'], ['Guichets', 'Consigne bagages', 'Restauration'],
      [['Porto-Novo', 600, 1000, ['Taxi collectif', 'Minibus'], 'Départs continus de 6 h à 20 h', 50],
       ['Bohicon', 2500, 3500, ['Bus', 'Taxi collectif'], '6 h, 8 h, 11 h, 14 h, 17 h', 150],
       ['Parakou', 7000, 9000, ['Bus'], '6 h 30, 8 h, 20 h (nuit)', 420],
       ['Lokossa', 2000, 2800, ['Taxi collectif', 'Minibus'], 'Départs dès le remplissage', 120]]),
    g('g-jonquet', 'Gare de Jonquet', 'Cotonou', 'Jonquet', 6.3644, 2.4231, 'gare', false, '6 h – 20 h',
      ['+229 01 90 00 00 12'], ['Guichets'],
      [['Ouidah', 800, 1200, ['Taxi collectif'], 'Départs dès le remplissage', 60],
       ['Grand-Popo', 1500, 2000, ['Taxi collectif'], 'Matin surtout', 100],
       ['Comè', 1200, 1700, ['Taxi collectif', 'Minibus'], 'Départs dès le remplissage', 80]]),
    g('g-etoile', 'Gare de l’Étoile Rouge', 'Cotonou', 'Étoile Rouge', 6.3716, 2.4103, 'gare', true, '5 h 30 – 22 h',
      ['+229 01 90 00 00 13'], ['Guichets', 'Restauration', 'Toilettes'],
      [['Abomey-Calavi', 300, 500, ['Taxi collectif', 'Zémidjan'], 'Continu', 30],
       ['Allada', 1000, 1500, ['Taxi collectif'], 'Départs dès le remplissage', 70],
       ['Dassa-Zoumè', 4000, 5000, ['Bus'], '7 h, 13 h', 240],
       ['Natitingou', 10000, 12000, ['Bus'], '6 h, 19 h (nuit)', 600]]),
    g('g-godomey', 'Gare de Godomey', 'Abomey-Calavi', 'Godomey', 6.4030, 2.3365, 'gare', false, '5 h – 21 h',
      [], ['Restauration'],
      [['Ouidah', 700, 1000, ['Taxi collectif'], 'Continu', 45],
       ['Bohicon', 2500, 3200, ['Taxi collectif'], 'Matin et après-midi', 140]]),
    g('g-calavi', 'Gare de Calavi Kpota', 'Abomey-Calavi', 'Kpota', 6.4490, 2.3560, 'gare', false, '6 h – 20 h',
      ['+229 01 90 00 00 15'], ['Guichets'],
      [['Cotonou', 300, 500, ['Taxi collectif', 'Zémidjan'], 'Continu', 30],
       ['Allada', 800, 1200, ['Taxi collectif'], 'Départs dès le remplissage', 50]]),
    g('g-ouando', 'Gare de Ouando', 'Porto-Novo', 'Ouando', 6.5140, 2.6210, 'gare', true, '5 h – 21 h',
      ['+229 01 90 00 00 16'], ['Guichets', 'Consigne bagages'],
      [['Cotonou', 600, 1000, ['Taxi collectif', 'Minibus'], 'Départs continus', 50],
       ['Pobè', 1500, 2000, ['Taxi collectif'], 'Matin surtout', 90],
       ['Kétou', 2000, 2500, ['Taxi collectif'], 'Matin', 120]]),
    g('g-bohicon', 'Gare routière de Bohicon', 'Bohicon', 'Centre', 7.1775, 2.0700, 'gare', true, '5 h – 21 h',
      ['+229 01 90 00 00 17'], ['Guichets', 'Restauration'],
      [['Cotonou', 2500, 3500, ['Bus', 'Taxi collectif'], '6 h, 9 h, 12 h, 15 h, 18 h', 150],
       ['Abomey', 300, 500, ['Taxi collectif', 'Zémidjan'], 'Continu', 20],
       ['Parakou', 5000, 6500, ['Bus'], '8 h, 14 h', 270]]),
    g('g-parakou', 'Gare d’Arzéké', 'Parakou', 'Arzéké', 9.3505, 2.6195, 'gare', true, '5 h – 22 h',
      ['+229 01 90 00 00 18'], ['Guichets', 'Consigne bagages', 'Restauration', 'Toilettes'],
      [['Cotonou', 7000, 9000, ['Bus'], '6 h, 8 h 30, 20 h (nuit)', 420],
       ['Djougou', 2500, 3500, ['Taxi collectif', 'Minibus'], 'Matin et midi', 120],
       ['Kandi', 4000, 5000, ['Bus', 'Taxi collectif'], '7 h, 13 h', 180],
       ['Malanville', 6000, 7500, ['Bus'], '7 h', 300]]),
    g('g-djougou', 'Gare de Djougou', 'Djougou', 'Centre', 9.7080, 1.6650, 'gare', false, '6 h – 20 h',
      [], [],
      [['Natitingou', 2000, 2500, ['Taxi collectif'], 'Matin', 90],
       ['Parakou', 2500, 3500, ['Taxi collectif', 'Minibus'], 'Matin et midi', 120]]),
    g('g-natitingou', 'Gare de Natitingou', 'Natitingou', 'Centre', 10.3060, 1.3800, 'gare', false, '6 h – 20 h',
      ['+229 01 90 00 00 20'], ['Guichets'],
      [['Cotonou', 10000, 12000, ['Bus'], '6 h, 18 h (nuit)', 600],
       ['Djougou', 2000, 2500, ['Taxi collectif'], 'Matin', 90]]),
    g('g-lokossa', 'Gare de Lokossa', 'Lokossa', 'Centre', 6.6400, 1.7180, 'gare', false, '6 h – 19 h',
      [], [],
      [['Cotonou', 2000, 2800, ['Taxi collectif', 'Minibus'], 'Départs dès le remplissage', 120]]),
    g('g-malanville', 'Gare de Malanville', 'Malanville', 'Centre', 11.8620, 3.3870, 'gare', false, '6 h – 19 h',
      [], [],
      [['Parakou', 6000, 7500, ['Bus'], '6 h 30', 300]]),
    // points relais ZEM 2.0 : lieux de rendez-vous repérés pour les trajets partagés
    g('r-uac', 'Point relais ZEM — UAC', 'Abomey-Calavi', 'Campus d’Abomey-Calavi', 6.4142, 2.3428, 'relais', true, '6 h – 20 h',
      ['+229 01 97 00 00 01'], ['Point de rendez-vous éclairé', 'Abri'],
      [['Cotonou', 400, 700, ['Trajet partagé'], 'Trajets publiés par les membres', 35],
       ['Porto-Novo', 1000, 1500, ['Trajet partagé'], 'Trajets publiés par les membres', 60]]),
    g('r-stmichel', 'Point relais ZEM — Saint-Michel', 'Cotonou', 'Saint-Michel', 6.3653, 2.4228, 'relais', true, '6 h – 21 h',
      ['+229 01 97 00 00 02'], ['Point de rendez-vous éclairé'],
      [['Abomey-Calavi', 400, 700, ['Trajet partagé'], 'Trajets publiés par les membres', 35],
       ['Ouidah', 900, 1300, ['Trajet partagé'], 'Trajets publiés par les membres', 60]]),
  ];

  // ---------- membres ----------
  const MEMBRES = [
    ['u-moi', 'Afiavi', 'HOUNKPÈ', '+229 01 97 12 34 56', 'afiavi.h@exemple.bj', true, 4.8, 14, '2026-03-02'],
    ['u-kossi', 'Kossi', 'AGBODJAN', '+229 01 96 22 41 10', 'kossi.a@exemple.bj', true, 4.9, 37, '2025-11-15'],
    ['u-fifame', 'Fifamè', 'DOSSOU', '+229 01 95 31 07 88', 'fifame.d@exemple.bj', true, 4.7, 22, '2026-01-20'],
    ['u-senan', 'Sènan', 'ADJOVI', '+229 01 94 10 55 23', 'senan.adjovi@exemple.bj', false, 4.5, 6, '2026-06-11'],
    ['u-ismael', 'Ismaël', 'BIO SAKA', '+229 01 66 45 90 12', 'ismael.bs@exemple.bj', true, 4.9, 51, '2025-09-08'],
    ['u-aicha', 'Aïcha', 'MOUMOUNI', '+229 01 61 77 20 34', 'aicha.m@exemple.bj', true, 4.6, 12, '2026-04-17'],
    ['u-codjo', 'Codjo', 'ZANNOU', '+229 01 67 03 88 41', 'codjo.z@exemple.bj', true, 4.2, 9, '2026-02-28'],
    ['u-nadege', 'Nadège', 'KPADONOU', '+229 01 90 14 62 75', 'nadege.k@exemple.bj', true, 5.0, 18, '2026-05-03'],
    ['u-mahougnon', 'Mahougnon', 'TOSSOU', '+229 01 51 39 26 02', 'mahougnon.t@exemple.bj', false, 3.9, 4, '2026-08-21'],
    ['u-admin', 'Équipe', 'ZEM 2.0', '+229 01 97 00 00 00', 'admin@zem.bj', true, 5.0, 0, '2025-06-01'],
  ].map(([id, prenom, nom, tel, mail, telVerifie, note, nbTrajets, depuis]) => ({
    id, prenom, nom, tel, mail, telVerifie, note, nbTrajets, depuis, statut: 'actif',
    role: id === 'u-admin' ? 'admin' : 'membre',
  }));
  MEMBRES.find((m) => m.id === 'u-mahougnon').statut = 'suspendu';

  // ---------- trajets partagés (dates relatives à aujourd'hui) ----------
  // jours : décalage en jours ; heure : « HH:MM »
  const t = (id, org, de, lieuDe, a, lieuA, jours, heure, places, prises, contribution, mode, statut, desc, rdv) => ({
    id, organisateur: org, depart: { ville: de, lieu: lieuDe }, arrivee: { ville: a, lieu: lieuA },
    jours, heure, places, placesPrises: prises, contribution, mode, statut, description: desc, rdv,
    paiements: ['especes', 'momo'], creeLe: -3,
  });
  const TRAJETS = [
    t('t-101', 'u-kossi', 'Cotonou', 'Carrefour Étoile Rouge', 'Abomey-Calavi', 'UAC, entrée principale', 0, '17:30', 3, 1, 500, 'vehicule', 'publie',
      'Je rentre au campus après le travail, voiture climatisée. Arrêt possible à Godomey.', 'Devant la pharmacie de l’Étoile Rouge'),
    t('t-102', 'u-fifame', 'Abomey-Calavi', 'Kpota, Calavi', 'Porto-Novo', 'Place de l’Indépendance', 1, '07:15', 2, 0, 1200, 'taxi', 'publie',
      'On partage un taxi jusqu’à Porto-Novo, je cherche 2 personnes pour diviser le prix.', 'Station-service de Kpota'),
    t('t-103', 'u-ismael', 'Cotonou', 'Carrefour Saint-Michel', 'Parakou', 'Gare d’Arzéké', 2, '06:00', 3, 2, 6500, 'vehicule', 'publie',
      'Départ tôt pour Parakou, pause à Dassa. Bagages moyens acceptés.', 'Point relais ZEM — Saint-Michel'),
    t('t-104', 'u-aicha', 'Porto-Novo', 'Ouando', 'Cotonou', 'Marché Dantokpa', 0, '09:00', 3, 3, 700, 'taxi', 'complet',
      'Taxi partagé pour le marché.', 'Gare de Ouando, côté taxis'),
    t('t-105', 'u-nadege', 'Cotonou', 'Aéroport de Cotonou', 'Ouidah', 'Route des Esclaves', 1, '10:30', 3, 1, 1000, 'vehicule', 'publie',
      'Sortie à Ouidah pour la journée, retour le soir possible.', 'Parking de l’aéroport'),
    t('t-106', 'u-codjo', 'Bohicon', 'Carrefour Zou', 'Cotonou', 'Carrefour Saint-Michel', 3, '14:00', 4, 1, 3000, 'vehicule', 'publie',
      'Retour sur Cotonou en fin de semaine.', 'Carrefour Zou, devant la banque'),
    t('t-107', 'u-moi', 'Abomey-Calavi', 'Université d’Abomey-Calavi (UAC)', 'Cotonou', 'Carrefour Saint-Michel', 1, '18:00', 3, 1, 500, 'taxi', 'publie',
      'Après les cours, on partage un taxi vers Saint-Michel.', 'Point relais ZEM — UAC'),
    t('t-108', 'u-kossi', 'Cotonou', 'Carrefour Étoile Rouge', 'Abomey-Calavi', 'UAC, entrée principale', -2, '17:30', 3, 3, 500, 'vehicule', 'termine',
      'Trajet du soir.', 'Devant la pharmacie de l’Étoile Rouge'),
    t('t-109', 'u-senan', 'Cotonou', 'Marché Dantokpa', 'Lokossa', 'Gare de Lokossa', -1, '08:00', 2, 0, 2200, 'taxi', 'annule',
      'Annulé : changement de programme.', 'Gare routière de Dantokpa'),
  ];

  // ---------- demandes pour rejoindre ----------
  const d = (id, trajet, passager, places, paiement, statut, message, jours) => ({ id, trajet, passager, places, paiement, statut, message, creeLe: jours });
  const DEMANDES = [
    d('d-201', 't-101', 'u-moi', 1, 'momo', 'acceptee', 'Bonsoir, je descends à l’UAC aussi. Merci !', -1),
    d('d-202', 't-103', 'u-moi', 1, 'especes', 'en-attente', 'Je voyage avec un petit sac. Est-ce possible ?', 0),
    d('d-203', 't-107', 'u-aicha', 1, 'especes', 'acceptee', 'Je serai là à 17 h 50.', -1),
    d('d-204', 't-107', 'u-codjo', 1, 'momo', 'en-attente', 'Bonjour, une place pour moi s’il vous plaît.', 0),
    d('d-205', 't-107', 'u-senan', 2, 'especes', 'en-attente', 'Nous sommes deux, ça vous va ?', 0),
    d('d-206', 't-108', 'u-moi', 1, 'momo', 'acceptee', 'Merci pour le trajet !', -3),
    d('d-207', 't-109', 'u-moi', 1, 'especes', 'annulee', '', -2),
    d('d-208', 't-103', 'u-nadege', 1, 'momo', 'acceptee', '', -1),
    d('d-209', 't-103', 'u-fifame', 1, 'especes', 'acceptee', '', -1),
    d('d-210', 't-105', 'u-kossi', 1, 'momo', 'acceptee', '', 0),
    d('d-211', 't-106', 'u-moi', 1, 'momo', 'acceptee', 'Je vous attends au carrefour Zou.', 0),
  ];

  // ---------- transactions Mobile Money ----------
  const TRANSACTIONS = [
    { id: 'tx-301', demande: 'd-206', trajet: 't-108', payeur: 'u-moi', beneficiaire: 'u-kossi', montant: 500, commission: 50, operateur: 'MTN', numero: '+229 01 97 12 34 56', statut: 'versee', ref: 'MTN-8F2K19', jours: -3 },
    { id: 'tx-302', demande: 'd-201', trajet: 't-101', payeur: 'u-moi', beneficiaire: 'u-kossi', montant: 500, commission: 50, operateur: 'MTN', numero: '+229 01 97 12 34 56', statut: 'bloquee', ref: 'MTN-3QX7A2', jours: -1 },
    { id: 'tx-303', demande: 'd-208', trajet: 't-103', payeur: 'u-nadege', beneficiaire: 'u-ismael', montant: 6500, commission: 650, operateur: 'Moov', numero: '+229 01 90 14 62 75', statut: 'bloquee', ref: 'MOOV-77LD04', jours: -1 },
    { id: 'tx-304', demande: 'd-210', trajet: 't-105', payeur: 'u-kossi', beneficiaire: 'u-nadege', montant: 1000, commission: 100, operateur: 'MTN', numero: '+229 01 96 22 41 10', statut: 'bloquee', ref: 'MTN-5RT8C1', jours: 0 },
  ];

  // ---------- notifications (pour le membre connecté) ----------
  const NOTIFS = [
    { id: 'n-0', uid: 'u-moi', type: 'acceptee', texte: 'Codjo ZANNOU a accepté votre demande pour Bohicon → Cotonou. Payez votre part par Mobile Money pour garder la place.', lien: '#/paiement/d-211', lu: false, jours: 0 },
    { id: 'n-1', uid: 'u-moi', type: 'demande', texte: 'Codjo ZANNOU demande à rejoindre votre trajet UAC → Saint-Michel.', lien: '#/mes-trajets?onglet=publies', lu: false, jours: 0 },
    { id: 'n-2', uid: 'u-moi', type: 'demande', texte: 'Sènan ADJOVI demande 2 places sur votre trajet UAC → Saint-Michel.', lien: '#/mes-trajets?onglet=publies', lu: false, jours: 0 },
    { id: 'n-3', uid: 'u-moi', type: 'acceptee', texte: 'Kossi AGBODJAN a accepté votre demande pour Étoile Rouge → UAC, ce soir à 17 h 30.', lien: '#/trajet/t-101', lu: false, jours: -1 },
    { id: 'n-4', uid: 'u-moi', type: 'paiement', texte: 'Contribution de 550 F payée par MTN MoMo (réf. MTN-3QX7A2). Elle sera versée à la fin du trajet.', lien: '#/mes-trajets?onglet=demandes', lu: true, jours: -1 },
    { id: 'n-5', uid: 'u-moi', type: 'annule', texte: 'Le trajet Dantokpa → Lokossa a été annulé par son organisateur. Rien ne vous est dû.', lien: '#/mes-trajets?onglet=demandes', lu: true, jours: -1 },
  ];

  // ---------- signalements ----------
  const SIGNALEMENTS = [
    { id: 's-401', auteur: 'u-aicha', cible: 'utilisateur', cibleId: 'u-mahougnon', motif: 'Comportement inapproprié', texte: 'Propos déplacés pendant le trajet.', statut: 'en-cours', jours: -4 },
    { id: 's-402', auteur: 'u-codjo', cible: 'gare', cibleId: 'g-godomey', motif: 'Information erronée', texte: 'Le tarif vers Bohicon est plutôt 3 000 F.', statut: 'ouvert', jours: -2 },
    { id: 's-403', auteur: 'u-fifame', cible: 'probleme', cibleId: '', motif: 'Paiement', texte: 'Ma contribution n’apparaît pas dans l’historique.', statut: 'resolu', jours: -6 },
  ];

  // ---------- discussions : une par trajet et par membre (« avec » = celui qui n'organise pas) ;
  // min = il y a combien de minutes ; lu = qui l'a lu ----------
  const MESSAGES = [
    { id: 'm-1', avec: 'u-moi', trajet: 't-101', auteur: 'u-kossi', texte: 'Bonjour Afiavi ! Je pars bien à 17 h 30 de l’Étoile Rouge.', min: -95, lu: ['u-kossi', 'u-moi'] },
    { id: 'm-2', avec: 'u-moi', trajet: 't-101', auteur: 'u-moi', texte: 'Super, merci Kossi. Je serai devant la pharmacie.', min: -90, lu: ['u-moi', 'u-kossi'] },
    { id: 'm-3', avec: 'u-moi', trajet: 't-101', auteur: 'u-kossi', texte: 'Parfait. Voiture grise, je vous fais signe en arrivant.', min: -88, lu: ['u-kossi', 'u-moi'] },
    { id: 'm-4', avec: 'u-moi', trajet: 't-106', auteur: 'u-codjo', texte: 'Bonjour, j’ai bien accepté votre place. Départ du carrefour Zou à 14 h, devant la station.', min: -20, lu: ['u-codjo'] },
    { id: 'm-5', avec: 'u-aicha', trajet: 't-107', auteur: 'u-aicha', texte: 'Bonsoir, je serai là à 17 h 50 comme prévu. Je porte un foulard orange.', min: -300, lu: ['u-aicha'] },
  ];

  return { VILLES, LIEUX, GARES, MEMBRES, TRAJETS, DEMANDES, TRANSACTIONS, NOTIFS, SIGNALEMENTS, MESSAGES };
})();
