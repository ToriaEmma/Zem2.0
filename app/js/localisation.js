// ZEM 2.0 — position de l'utilisateur et carte hors ligne (correction du 17/11/2026).
// • Position : un seul point d'entrée, plusieurs fournisseurs. Aujourd'hui le GPS du téléphone
//   en haute précision ; demain l'API de gps-local.com (Hamid Kpetre), pour des adresses plus précises
//   au Bénin, dès que l'accès sera discuté avec lui (clé et documentation à obtenir).
// • Carte : téléchargée une seule fois, puis disponible sans connexion (cache « zem-carte », jamais vidé
//   par les mises à jour). Dans l'application mobile, la même carte sera embarquée dans l'application.
window.LOCALISATION = (() => {
  const FOURNISSEUR = 'navigateur';          // 'gps-local' quand l'API sera branchée
  const CACHE_CARTE = 'zem-carte-v1';
  const TUILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  const BENIN = { nord: 12.42, sud: 6.2, ouest: 0.77, est: 3.86 };

  // GPS du téléphone, en haute précision : renvoie { lat, lng, precision (mètres) }
  const navigateur = () => new Promise((ok, ko) => {
    if (!navigator.geolocation) return ko(new Error('indisponible'));
    navigator.geolocation.getCurrentPosition((p) => ok({ lat: p.coords.latitude, lng: p.coords.longitude, precision: Math.round(p.coords.accuracy) }),
      ko, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  });
  // gps-local.com : emplacement prévu. Il affinera la position et renverra une adresse locale précise.
  const gpsLocal = async () => { const p = await navigateur(); return p; };
  const position = () => (FOURNISSEUR === 'gps-local' ? gpsLocal() : navigateur());

  // ---------- carte hors ligne ----------
  const tuile = (lat, lng, z) => {
    const n = 2 ** z, x = Math.floor((lng + 180) / 360 * n), r = lat * Math.PI / 180;
    return [x, Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n)];
  };
  // le Bénin entier, du zoom 6 au zoom 10 (vue des villes et des grands axes) : une centaine d'images
  const adresses = (zMin = 6, zMax = 10) => {
    const l = [];
    for (let z = zMin; z <= zMax; z++) {
      const [x1, y1] = tuile(BENIN.nord, BENIN.ouest, z), [x2, y2] = tuile(BENIN.sud, BENIN.est, z);
      for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) l.push(TUILES.replace('{z}', z).replace('{x}', x).replace('{y}', y));
    }
    return l;
  };
  const carteGardee = () => { try { return localStorage.getItem('zem-carte') === 'ok'; } catch { return false; } };
  const telechargerCarte = async (progres = () => {}) => {
    if (!('caches' in window)) throw new Error('indisponible');
    const c = await caches.open(CACHE_CARTE), l = adresses(); let fait = 0;
    const suivant = async () => {
      while (l.length) {
        const u = l.shift();
        if (!(await c.match(u))) { const r = await fetch(u, { mode: 'cors' }); if (r.ok) await c.put(u, r); }
        progres(++fait, fait + l.length);
      }
    };
    await Promise.all([suivant(), suivant(), suivant()]);   // 3 à la fois, pour ménager le serveur de cartes
    try { localStorage.setItem('zem-carte', 'ok'); } catch {}
  };

  return { position, telechargerCarte, carteGardee, TUILES, FOURNISSEUR };
})();
