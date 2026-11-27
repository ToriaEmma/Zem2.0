// ZEM 2.0 — tableau de bord de l'équipe (étape 6) : écran large, menu latéral.
window.ADMIN = (() => {
  const { esc, F, ico, quand, ilya, avatar, etiquette, feuille, toast, STATUT_T } = UI;
  const MENU = [['', 'tableau', 'Tableau de bord'], ['statistiques', 'route', 'Statistiques'], ['utilisateurs', 'personnes', 'Utilisateurs'], ['identites', 'bouclier', 'Identités'], ['gares', 'gare', 'Gares'], ['tarifs', 'route', 'Itinéraires et tarifs'],
    ['trajets', 'trajets', 'Trajets'], ['transactions', 'transactions', 'Transactions'], ['annulations', 'croix', 'Annulations'], ['reclamations', 'drapeau', 'Plaintes et signalements'], ['annonces', 'cloche', 'Annonces'], ['parametres', 'regles', 'Paramètres'], ['journal', 'mes', 'Journal'], ['equipe', 'bouclier', 'Équipe et accès']];
  const cadre = (actif, titre, sous, corps) => `<div class="admin-grille">
    <header class="admin-barre"><img src="icones/logo-zem.png" alt="ZEM 2.0"><span class="admin-barre__titre">${esc(titre)}</span>
      <span class="avatar admin-barre__av" title="${esc(ZEM.adminMoi().nom)}">${esc(ZEM.adminMoi().nom.split(' ').map((m) => m[0]).join('').slice(0, 2))}</span>
      <button class="admin-barre__sortie" type="button" data-admin-sortie aria-label="Se déconnecter">${ico('sortie')}</button></header>
    <nav class="admin-menu" aria-label="Administration"><img src="icones/logo-zem.png" alt="ZEM 2.0">
      ${MENU.filter(([k]) => ZEM.peutVoir(ZEM.adminMoi(), k)).map(([k, i, t]) => { const n = k === 'reclamations' ? mesSignalements().filter((x) => x.statut !== 'resolu').length : k === 'identites' ? ZEM.E.membres.filter((m) => m.identite?.statut === 'en-attente').length : 0; return `<a href="#/admin${k ? '/' + k : ''}" ${k === actif ? 'aria-current="page"' : ''}>${ico(i)}${t}${n ? `<i class="menu-nb">${n}</i>` : ''}</a>`; }).join('')}
      <div class="bas admin-qui" data-mon-compte role="button" tabindex="0" title="Mon compte"><span class="avatar">${esc(ZEM.adminMoi().nom.split(' ').map((m) => m[0]).join('').slice(0, 2))}</span><span><b>${esc(ZEM.adminMoi().nom)}</b><small>${esc(ZEM.ROLES_EQUIPE[ZEM.adminMoi().role].lib)} · ${esc(ZEM.adminMoi().mail)}</small></span></div>
      <button class="admin-sortie" type="button" data-admin-sortie>${ico('sortie')}${ZEM.moi() ? 'Retour à l’application' : 'Se déconnecter'}</button></nav>
    <main class="admin-corps"><h1>${esc(titre)}</h1>${sous ? `<p>${sous}</p>` : ''}${corps}</main></div>`;
  const E = () => ZEM.E;
  // gestionnaire de zone : ne voit que les plaintes et signalements de sa zone
  const maZone = () => (ZEM.adminMoi()?.role === 'zone' ? ZEM.adminMoi().zone || 'Littoral' : null);
  const mesSignalements = () => ZEM.E.signalements.filter((x) => !maZone() || ZEM.zoneSignalement(x) === maZone());
  const STATUT_TX = { bloquee: ['Gardée', 'e-jaune'], versee: ['Versée', 'e-vert'], remboursee: ['Remboursée', 'e-gris'], 'retenue-partielle': ['Retenue 50 %', 'e-orange'] };
  const STATUT_S = { ouvert: ['Ouverte', 'e-rouge'], 'en-cours': ['En cours', 'e-jaune'], resolu: ['Résolue', 'e-vert'] };

  // ---------- tableau de bord ----------
  const tableau = () => {
    const membres = E().membres.filter((m) => m.role === 'membre');
    const actifs = E().trajets.filter((t) => ['publie', 'complet', 'confirme'].includes(t.statut));
    const tx = E().transactions.filter((x) => x.statut !== 'remboursee');
    const volume = tx.reduce((s, x) => s + x.montant + x.commission, 0), commission = tx.reduce((s, x) => s + x.commission, 0);
    const annul = E().demandes.filter((d) => d.statut === 'annulee').length + E().trajets.filter((t) => t.statut === 'annule').length;
    const ouverts = E().signalements.filter((s) => s.statut !== 'resolu').length;
    const parVille = {}; E().trajets.forEach((t) => { parVille[t.depart.ville] = (parVille[t.depart.ville] || 0) + 1; });
    const villes = Object.entries(parVille).sort((a, b) => b[1] - a[1]).slice(0, 6), max = Math.max(1, ...villes.map((v) => v[1]));
    return cadre('', 'Tableau de bord', 'Vue d’ensemble de la plateforme · données de démonstration', `
      <div class="kpis">
        <div class="kpi"><small>Membres</small><b>${membres.length}</b><span>${membres.filter((m) => m.telVerifie).length} téléphones vérifiés</span></div>
        <div class="kpi"><small>Trajets en cours</small><b>${actifs.length}</b><span>${E().trajets.filter((t) => t.statut === 'termine').length} terminés au total</span></div>
        <div class="kpi"><small>Volume Mobile Money</small><b>${F(volume)}</b><span>${tx.length} transactions</span></div>
        <div class="kpi kpi--orange"><small>Commissions (10 %)</small><b>${F(commission)}</b><span>sur les paiements Mobile Money</span></div>
      </div>
      <div class="admin-deux">
        <section class="carte carte--pad"><div class="section-titre" style="margin:0 0 14px"><h3>Trajets par ville de départ</h3></div>
          <div class="barres">${villes.map(([v, n]) => `<div class="barre"><span>${esc(v)}</span><div><i style="width:${n / max * 100}%"></i></div><b>${n}</b></div>`).join('')}</div></section>
        <section class="carte carte--pad" style="display:grid;gap:10px"><div class="section-titre" style="margin:0"><h3>À traiter</h3></div>
          <a class="ligne ligne--clic" href="#/admin/reclamations" style="padding:10px 0"><span class="avatar" style="background:var(--rouge-doux);color:var(--rouge)">${ico('drapeau')}</span><span class="ligne__corps"><span class="ligne__titre">${ouverts} réclamation${ouverts > 1 ? 's' : ''} ouverte${ouverts > 1 ? 's' : ''}</span></span>${ico('chevron', 'chevron')}</a>
          <a class="ligne ligne--clic" href="#/admin/gares" style="padding:10px 0"><span class="avatar" style="background:var(--jaune-doux);color:#8a6400">${ico('gare')}</span><span class="ligne__corps"><span class="ligne__titre">${E().gares.filter((g) => !g.confirme).length} gares à confirmer</span></span>${ico('chevron', 'chevron')}</a>
          <a class="ligne ligne--clic" href="#/admin/annulations" style="padding:10px 0"><span class="avatar" style="background:var(--fond);color:var(--bleu)">${ico('croix')}</span><span class="ligne__corps"><span class="ligne__titre">${annul} annulations</span></span>${ico('chevron', 'chevron')}</a>
          <a class="ligne ligne--clic" href="#/admin/transactions" style="padding:10px 0"><span class="avatar" style="background:var(--jaune-doux);color:#8a6400">${ico('argent')}</span><span class="ligne__corps"><span class="ligne__titre">${F(E().transactions.filter((x) => x.statut === 'bloquee').reduce((s, x) => s + x.montant, 0))} gardés</span><br><span class="ligne__sous">à verser à la fin des trajets</span></span>${ico('chevron', 'chevron')}</a>
        </section>
      </div>
      <section class="carte"><div class="section-titre" style="margin:0;padding:16px 16px 0"><h3>Activité récente</h3></div>
        <div class="liste">${(E().journal.length ? E().journal.slice(0, 8).map((j) => `<div class="ligne"><span class="ligne__corps">${esc(j.texte)}</span><span class="ligne__sous">${new Date(j.quand).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</span></div>`).join('')
          : E().trajets.slice(0, 6).map((t) => `<div class="ligne"><span class="ligne__corps">${esc(ZEM.nomDe(t.organisateur))} a publié <b>${esc(ZEM.resume(t))}</b></span><span class="ligne__sous">${esc(quand(t))}</span></div>`).join(''))}</div></section>`);
  };

  // ---------- utilisateurs ----------
  const ID_ST = { verifiee: ['Identité vérifiée', 'e-vert'], 'en-attente': ['Identité à vérifier', 'e-jaune'], refusee: ['Identité refusée', 'e-rouge'] };
  const identiteEtiq = (m) => etiquette(...(ID_ST[m.identite?.statut] || ['Identité non envoyée', 'e-gris']));
  // ---------- vérification des pièces d'identité (obligatoire pour réserver ou proposer) ----------
  const identites = (p) => {
    const f = p.get('statut') ?? 'en-attente';
    const l = E().membres.filter((m) => m.role === 'membre' && m.statut !== 'supprime' && (f === '' || (m.identite?.statut || 'aucune') === f));
    return cadre('identites', 'Vérification d’identité', `${E().membres.filter((m) => m.identite?.statut === 'en-attente').length} pièce(s) à vérifier · obligatoire pour réserver ou proposer un trajet`, `
      <div class="filtres">${[['en-attente', 'À vérifier'], ['verifiee', 'Vérifiées'], ['refusee', 'Refusées'], ['aucune', 'Pas encore envoyées'], ['', 'Tous']].map(([k, t]) => `<a class="btn btn--petit ${k === f ? 'btn--bleu' : 'btn--clair'}" href="#/admin/identites?statut=${k}">${t}</a>`).join('')}</div>
      <div class="carte tableau-defile"><table class="tableau"><thead><tr><th>Membre</th><th>Pièce</th><th>Numéro</th><th>Documents</th><th>Statut</th><th></th></tr></thead><tbody>
      ${l.map((m) => `<tr><td><div style="display:flex;gap:10px;align-items:center">${avatar(m)}<a class="lien-admin" href="#/admin/membre/${m.id}"><b>${esc(m.prenom)} ${esc(m.nom)}</b></a></div></td>
        <td>${esc(m.identite?.type || '—')}</td><td>${esc(m.identite?.numero || '—')}</td>
        <td>${m.identite?.recto ? etiquette('Pièce', 'e-gris') : ''} ${m.identite?.selfie ? etiquette('Selfie', 'e-gris') : ''}</td><td>${identiteEtiq(m)}</td>
        <td>${m.identite?.statut === 'en-attente' ? `<div class="btns-equipe"><button class="btn btn--vert btn--petit" type="button" data-id-ok="${m.id}">${ico('coche')}Valider</button><button class="btn btn--clair btn--petit" type="button" data-id-ko="${m.id}">Refuser</button></div>` : ''}</td></tr>`).join('') || '<tr><td colspan="6"><div class="vide">Aucun membre ici.</div></td></tr>'}
      </tbody></table></div>
      <div class="encadre encadre--info">${ico('info')}<span>Comparez la photo de la pièce et le selfie, puis le nom du compte. Démonstration : les pièces envoyées sont validées seules au bout de quelques secondes.</span></div>`);
  };

  const utilisateurs = (p) => {
    const q = p.get('q') || '';
    const gere = ZEM.peutVoir(ZEM.adminMoi(), 'equipe');   // seuls les administrateurs donnent l'accès
    const l = E().membres.filter((m) => m.role === 'membre' && m.statut !== 'supprime');
    const eq = (m) => ZEM.EQUIPE().find((x) => x.mail === (m.mail || '').toLowerCase());
    return cadre('utilisateurs', 'Utilisateurs', `${l.length} membres · un même compte peut proposer et rejoindre des trajets`, `
      <div class="outils">
        <label class="recherche-admin">${ico('loupe')}<input class="saisie" type="search" placeholder="Rechercher : nom, téléphone, e-mail" value="${esc(q)}" data-recherche autocomplete="off"></label>
        ${exporter('utilisateurs')}
        <div class="filtres" data-filtre-u><button type="button" data-fu="" aria-pressed="true">Tous</button><button type="button" data-fu="equipe" aria-pressed="false">Dans l’équipe</button><button type="button" data-fu="nonverif" aria-pressed="false">Identité non vérifiée</button><button type="button" data-fu="signale" aria-pressed="false">Signalés</button><button type="button" data-fu="suspendu" aria-pressed="false">Bloqués</button></div>
      </div>
      ${gere ? `<div class="barre-selection" data-barre-sel hidden><b data-nb-sel>0 sélectionné</b><button class="btn btn--orange btn--petit" type="button" data-ajouter-sel>${ico('bouclier')}Ajouter à l’équipe</button><button class="btn btn--clair btn--petit" type="button" data-vider-sel>Annuler</button></div>` : ''}
      <p class="ligne__sous" data-compte-u></p>
      <div class="carte tableau-defile"><table class="tableau"><thead><tr>${gere ? '<th class="col-case"><input type="checkbox" data-tout-sel aria-label="Tout sélectionner"></th>' : ''}<th>Membre</th><th>Contact</th><th>Note</th><th class="num">Proposés</th><th class="num">Rejoints</th><th>Statut</th><th></th></tr></thead><tbody>
      ${l.map((m) => { const pub = E().trajets.filter((t) => t.organisateur === m.id).length, rej = E().demandes.filter((d) => d.passager === m.id && d.statut === 'acceptee').length, sig = E().signalements.filter((s) => s.cibleId === m.id).length, x = eq(m);
        return `<tr data-u="${m.id}" data-cherche="${esc(`${m.prenom} ${m.nom} ${m.tel} ${m.tel.replace(/\s/g, '')} ${m.mail}`.toLowerCase())}" data-equipe="${x ? 1 : 0}" data-verif="${m.identite?.statut === 'verifiee' ? 1 : 0}" data-sig="${sig}" data-statut="${m.statut}">
          ${gere ? `<td class="col-case" data-l="">${x ? '' : `<input type="checkbox" data-sel="${m.id}" aria-label="Sélectionner ${esc(m.prenom)}">`}</td>` : ''}
          <td><div style="display:flex;gap:10px;align-items:center">${avatar(m)}<span><a class="lien-admin" href="#/admin/membre/${m.id}"><b>${esc(m.prenom)} ${esc(m.nom)}</b></a>${x ? ` ${etiquette(`Équipe · ${ZEM.ROLES_EQUIPE[x.role].lib}`, 'e-nuit')}` : ''}<br><span class="ligne__sous">depuis ${esc(m.depuis.split('-').reverse().join('/'))}</span></span></div></td>
          <td>${esc(m.tel)}<br>${identiteEtiq(m)}<br><span class="ligne__sous">${esc(m.mail)}</span></td>
          <td>${UI.note(m.note)}${sig ? `<br>${etiquette(`${sig} signalement${sig > 1 ? 's' : ''}`, 'e-rouge')}` : ''}</td><td class="num">${pub}</td><td class="num">${rej}</td>
          <td>${m.statut === 'actif' ? etiquette('Actif', 'e-vert') : etiquette('Bloqué', 'e-rouge')}</td>
          <td><div class="btns-equipe">${gere ? (x ? `<a class="btn btn--clair btn--petit" href="#/admin/equipe">Voir dans l’équipe</a>` : `<button class="btn btn--nuit btn--petit" type="button" data-ajouter="${m.id}">${ico('bouclier')}Ajouter à l’équipe</button>`) : ''}
            <a class="btn btn--clair btn--petit" href="#/admin/membre/${m.id}">Fiche</a><button class="btn btn--petit ${m.statut === 'actif' ? 'btn--rouge' : 'btn--clair'}" type="button" data-susp="${m.id}" data-oui="${m.statut === 'actif' ? 1 : 0}">${m.statut === 'actif' ? 'Bloquer' : 'Débloquer'}</button></div></td></tr>`; }).join('')}
      </tbody></table><div class="vide" data-vide-u hidden><span>Aucun membre ne correspond à « <b data-q-u></b> ».</span></div></div>`);
  };
  // donner l'accès au tableau de bord à un ou plusieurs membres de la plateforme
  const ajouterEquipe = (ids) => {
    const ms = ids.map((i) => ZEM.membre(i)).filter((m) => m && m.mail);
    const sansMail = ids.length - ms.length;
    feuille(`<h3>Ajouter à l’équipe</h3>
      <p class="sous-titre" style="margin-bottom:12px">${ms.length === 1 ? `<b>${esc(ms[0].prenom)} ${esc(ms[0].nom)}</b> (${esc(ms[0].mail)}) pourra se connecter au tableau de bord et le verra dans son profil.` : `${ms.length} membres pourront se connecter au tableau de bord.`}</p>
      ${ms.length > 1 ? `<div class="sel-liste">${ms.map((m) => `<span>${avatar(m)}${esc(m.prenom)} ${esc(m.nom)}</span>`).join('')}</div>` : ''}
      ${sansMail ? `<p class="encadre encadre--jaune" style="margin:0 0 12px">${ico('alerte')}<span>${sansMail} membre${sansMail > 1 ? 's' : ''} sans adresse e-mail ne peu${sansMail > 1 ? 'vent' : 't'} pas être ajouté${sansMail > 1 ? 's' : ''}.</span></p>` : ''}
      <form class="champs-feuille" novalidate><div class="champ"><span>Rôle</span><div class="options">${Object.entries(ZEM.ROLES_EQUIPE).map(([k, r]) => `<label class="option"><input type="radio" name="role" value="${k}" ${k === 'support' ? 'checked' : ''}><span class="pastille">${ico(k === 'admin' ? 'bouclier' : k === 'gestion' ? 'tableau' : k === 'zone' ? 'pin' : 'message')}</span><span class="option__corps"><span><b>${r.lib}</b><small>${r.desc}</small></span></span></label>`).join('')}</div></div>
      <label class="champ"><span>Zone, si gestionnaire de zone</span><select class="saisie" name="zone">${Object.keys(ZEM.ZONES).map((z) => `<option>${z}</option>`).join('')}</select></label>
      <div class="btns"><button class="btn btn--clair" type="button" data-fermer>Annuler</button><button class="btn btn--nuit" type="submit" ${ms.length ? '' : 'disabled'}>Donner l’accès</button></div></form>`, {
      onOuvre: (f, fermer) => f.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault(); const role = e.target.role.value, zone = e.target.zone.value;
        const faits = ms.map((m) => ZEM.equipe.ajouter({ nom: `${m.prenom} ${m.nom}`, mail: m.mail, role, zone })).filter((r) => r.ok).map((r) => r.membre);
        fermer();
        if (faits.length === 1) invitationEnvoyee(faits[0]);
        else { toast(`${faits.length} membres ajoutés à l’équipe (${ZEM.ROLES_EQUIPE[role].lib}). Invitations envoyées.`); APP.rendre(); }
      }),
    });
  };

  // ---------- petits outils communs ----------
  const sa = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const date = (iso) => String(iso || '').split('-').reverse().join('/');
  const quandMs = (ms) => new Date(ms).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const recherche = (place, val = '') => `<label class="recherche-admin">${ico('loupe')}<input class="saisie" type="search" placeholder="${place}" value="${esc(val)}" data-filtre-texte autocomplete="off"></label>`;
  const exporter = (nom) => `<button class="btn btn--clair btn--petit" type="button" data-export="${nom}">${ico('transactions')}Exporter (CSV)</button>`;
  const lien = (href, txt) => `<a class="lien-admin" href="${href}">${txt}</a>`;
  const membreLien = (uid) => (ZEM.membre(uid) ? lien(`#/admin/membre/${uid}`, esc(ZEM.nomDe(uid))) : '—');
  const trajetLien = (tid) => (ZEM.trajet(tid) ? lien(`#/admin/trajet/${tid}`, esc(ZEM.resume(ZEM.trajet(tid)))) : '—');
  const pastilleStat = (lib, n, cls = '') => `<div class="mini-stat ${cls}"><b>${n}</b><span>${lib}</span></div>`;
  const motifFeuille = (titre, texte, bouton, cls, rappel, defaut = '') => feuille(`<h3>${titre}</h3><p class="sous-titre" style="margin-bottom:14px">${texte}</p>
    <form class="champs-feuille" novalidate><label class="champ"><span>Motif (envoyé au membre)</span><textarea class="saisie" name="motif" placeholder="Ex. : comportement signalé à plusieurs reprises">${esc(defaut)}</textarea></label>
    <p class="erreur" data-err hidden></p><div class="btns"><button class="btn btn--clair" type="button" data-fermer>Annuler</button><button class="btn ${cls}" type="submit">${bouton}</button></div></form>`, {
    onOuvre: (f, fermer) => f.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const m = e.target.motif.value.trim(); if (m.length < 4) { const er = f.querySelector('[data-err]'); er.hidden = false; er.textContent = 'Indiquez le motif en quelques mots.'; return; } fermer(); rappel(m); }),
  });
  const messageFeuille = (uids, titre) => feuille(`<h3>${titre}</h3><p class="sous-titre" style="margin-bottom:14px">Le message arrive dans les notifications du membre, signé « Équipe ZEM 2.0 ».</p>
    <form class="champs-feuille" novalidate><textarea class="saisie" name="t" placeholder="Votre message…"></textarea><p class="erreur" data-err hidden></p>
    <div class="btns"><button class="btn btn--clair" type="button" data-fermer>Annuler</button><button class="btn btn--nuit" type="submit">${ico('message')}Envoyer</button></div></form>`, {
    onOuvre: (f, fermer) => f.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const t = e.target.t.value.trim(); if (t.length < 4) { const er = f.querySelector('[data-err]'); er.hidden = false; er.textContent = 'Écrivez votre message.'; return; } ZEM.admin.message(uids, t); fermer(); toast('Message envoyé.'); APP.rendre(); }),
  });

  // ---------- fiche d'un membre ----------
  const membre = (p, uid) => {
    const m = ZEM.membre(uid); if (!m) return cadre('utilisateurs', 'Membre introuvable', '', `<a class="btn btn--clair" href="#/admin/utilisateurs">← Utilisateurs</a>`);
    const pub = E().trajets.filter((t) => t.organisateur === uid), dem = E().demandes.filter((d) => d.passager === uid);
    const tx = E().transactions.filter((x) => x.payeur === uid || x.beneficiaire === uid);
    const sigRecus = E().signalements.filter((x) => x.cible === 'utilisateur' && x.cibleId === uid), sigEnvoyes = E().signalements.filter((x) => x.auteur === uid);
    const avis = E().avis.filter((a) => ZEM.trajet(a.trajet)?.organisateur === uid);
    const eq = ZEM.EQUIPE().find((x) => x.mail === (m.mail || '').toLowerCase());
    return cadre('utilisateurs', `${m.prenom} ${m.nom}`, `Membre depuis le ${date(m.depuis)}${eq ? ` · dans l’équipe (${ZEM.ROLES_EQUIPE[eq.role].lib})` : ''}`, `
      <a class="retour-admin" href="#/admin/utilisateurs">${ico('retour')}Utilisateurs</a>
      <div class="fiche-admin">
        <section class="carte carte--pad fiche-admin__id">${avatar(m, 'avatar--grand')}
          <div><b>${esc(m.prenom)} ${esc(m.nom)}</b><span>${esc(m.tel || '—')} ${m.telVerifie ? etiquette('vérifié', 'e-vert') : etiquette('non vérifié', 'e-jaune')}</span><span>${esc(m.mail || '—')}</span>
          <span>${m.statut === 'actif' ? etiquette('Actif', 'e-vert') : m.statut === 'supprime' ? etiquette('Supprimé', 'e-gris') : etiquette('Suspendu', 'e-rouge')} ${UI.note(m.note)}</span>
          ${m.motifSuspension ? `<span class="ligne__sous">Motif : ${esc(m.motifSuspension)}</span>` : ''}</div>
          ${m.statut === 'supprime' ? '' : `<div class="fiche-admin__actions">
            <button class="btn btn--clair btn--petit" type="button" data-modifier-membre="${uid}">${ico('modifier')}Modifier</button>
            <button class="btn btn--clair btn--petit" type="button" data-message="${uid}">${ico('message')}Envoyer un message</button>
            ${m.telVerifie ? '' : `<button class="btn btn--clair btn--petit" type="button" data-verifier="${uid}">${ico('coche')}Marquer le téléphone vérifié</button>`}
            <button class="btn btn--petit ${m.statut === 'actif' ? 'btn--rouge' : 'btn--clair'}" type="button" data-susp="${uid}" data-oui="${m.statut === 'actif' ? 1 : 0}">${m.statut === 'actif' ? 'Suspendre' : 'Réactiver'}</button>
            ${ZEM.peutVoir(ZEM.adminMoi(), 'equipe') ? `<button class="btn btn--rouge btn--petit" type="button" data-supprimer-membre="${uid}">${ico('poubelle')}Supprimer le compte</button>` : ''}</div>`}
        </section>
        <div class="mini-stats">${pastilleStat('trajets proposés', pub.length)}${pastilleStat('places demandées', dem.length)}${pastilleStat('paiements', tx.length)}${pastilleStat('signalements reçus', sigRecus.length, sigRecus.length ? 'rouge' : '')}${pastilleStat('avis reçus', avis.length)}</div>
      </div>
      <section class="carte carte--pad"><div class="section-titre" style="margin:0 0 10px"><h3>Trajets proposés</h3></div>
        ${pub.length ? `<div class="liste">${pub.map((t) => `<a class="ligne ligne--clic" href="#/admin/trajet/${t.id}"><span class="ligne__corps"><b>${esc(ZEM.resume(t))}</b><br><span class="ligne__sous">${esc(quand(t))} · ${t.placesPrises}/${t.places} places · ${F(t.contribution)}</span></span>${etiquette(...STATUT_T[t.statut])}</a>`).join('')}</div>` : '<p class="ligne__sous">Aucun.</p>'}</section>
      <section class="carte carte--pad"><div class="section-titre" style="margin:0 0 10px"><h3>Places demandées</h3></div>
        ${dem.length ? `<div class="liste">${dem.map((d) => { const t = ZEM.trajet(d.trajet); return `<a class="ligne ligne--clic" href="#/admin/trajet/${d.trajet}"><span class="ligne__corps"><b>${t ? esc(ZEM.resume(t)) : '—'}</b><br><span class="ligne__sous">${d.places} place${d.places > 1 ? 's' : ''} · ${d.paiement === 'momo' ? 'Mobile Money' : 'Espèces'}</span></span>${etiquette(...UI.STATUT_D[d.statut])}</a>`; }).join('')}</div>` : '<p class="ligne__sous">Aucune.</p>'}</section>
      <section class="carte carte--pad"><div class="section-titre" style="margin:0 0 10px"><h3>Signalements</h3></div>
        ${sigRecus.length + sigEnvoyes.length ? `<div class="liste">${[...sigRecus.map((x) => [x, 'reçu']), ...sigEnvoyes.map((x) => [x, 'envoyé'])].map(([x, sens]) => `<a class="ligne ligne--clic" href="#/admin/reclamation/${x.id}"><span class="ligne__corps"><b>${esc(x.motif)}</b> ${etiquette(sens === 'reçu' ? 'reçu' : 'envoyé', sens === 'reçu' ? 'e-rouge' : 'e-gris')}<br><span class="ligne__sous">${esc(x.texte)}</span></span>${etiquette(...STATUT_S[x.statut])}</a>`).join('')}</div>` : '<p class="ligne__sous">Aucun.</p>'}</section>`);
  };
  const modifierMembre = (m) => feuille(`<h3>Modifier le membre</h3>
    <form class="champs-feuille" novalidate style="margin-top:10px"><div class="deux"><label class="champ"><span>Prénom</span><input class="saisie" name="prenom" value="${esc(m.prenom)}"></label><label class="champ"><span>Nom</span><input class="saisie" name="nom" value="${esc(m.nom)}"></label></div>
      <label class="champ"><span>Téléphone</span><input class="saisie" name="tel" value="${esc(m.tel)}"></label><label class="champ"><span>E-mail</span><input class="saisie" name="mail" value="${esc(m.mail)}"></label>
      <p class="erreur" data-err hidden></p><div class="btns"><button class="btn btn--clair" type="button" data-fermer>Annuler</button><button class="btn btn--nuit" type="submit">Enregistrer</button></div></form>`, {
    onOuvre: (f, fermer) => f.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault(); const x = e.target, er = f.querySelector('[data-err]');
      if (!x.prenom.value.trim() || !x.nom.value.trim()) { er.hidden = false; er.textContent = 'Prénom et nom sont nécessaires.'; return; }
      if (x.mail.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.mail.value.trim())) { er.hidden = false; er.textContent = 'Adresse e-mail invalide.'; return; }
      const champs = { prenom: x.prenom.value.trim(), nom: x.nom.value.trim().toUpperCase(), mail: x.mail.value.trim() };
      if (x.tel.value.trim() !== m.tel) Object.assign(champs, { tel: x.tel.value.trim(), telVerifie: false });
      ZEM.admin.majMembre(m.id, champs); fermer(); toast('Membre modifié.'); APP.rendre();
    }),
  });

  // ---------- gares ----------
  const gares = (p) => {
    const f = p.get('f') || '';
    const l = E().gares.filter((g) => !f || (f === 'aconfirmer' ? !g.confirme : g.type === f));
    return cadre('gares', 'Gares et points relais', `${E().gares.length} lieux · ${E().gares.filter((g) => !g.confirme).length} à confirmer`, `
      <div class="outils">${recherche('Rechercher : nom, ville, quartier')}<button class="btn btn--orange btn--petit" type="button" data-nouvelle-gare>${ico('plus')}Ajouter une gare</button>${exporter('gares')}</div>
      <div class="filtres">${[['', 'Toutes'], ['aconfirmer', 'À confirmer'], ['gare', 'Gares routières'], ['relais', 'Points relais']].map(([k, t]) => `<a class="btn btn--petit ${k === f ? 'btn--bleu' : 'btn--clair'}" href="#/admin/gares${k ? '?f=' + k : ''}">${t}</a>`).join('')}</div>
      <div class="carte tableau-defile"><table class="tableau"><thead><tr><th>Nom</th><th>Ville</th><th>Type</th><th class="num">Destinations</th><th>Contacts</th><th>Données</th><th>Mise à jour</th><th></th></tr></thead><tbody>
      ${l.map((g) => `<tr data-cherche="${esc(sa(`${g.nom} ${g.ville} ${g.quartier}`))}"><td><b>${esc(g.nom)}</b><br><span class="ligne__sous">${esc(g.quartier)}</span></td><td>${esc(g.ville)}</td><td>${g.type === 'relais' ? etiquette('Point relais', 'e-vert') : etiquette('Gare routière', 'e-bleu')}</td>
        <td class="num">${g.destinations.length}</td><td>${g.contacts.length ? g.contacts.map(esc).join('<br>') : '<span class="ligne__sous">—</span>'}</td>
        <td>${g.confirme ? etiquette('Confirmées', 'e-vert') : etiquette('À confirmer', 'e-jaune')}</td><td>${date(g.maj)}</td>
        <td><div class="btns-equipe">${g.confirme ? '' : `<button class="btn btn--vert btn--petit" type="button" data-confirmer="${g.id}">${ico('coche')}Confirmer</button>`}<button class="btn btn--clair btn--petit" type="button" data-gare="${g.id}">${ico('modifier')}Modifier</button></div></td></tr>`).join('')}
      </tbody></table><div class="vide" data-vide-filtre hidden>Aucune gare ne correspond.</div></div>`);
  };
  const MODES = ['Bus', 'Taxi collectif', 'Minibus', 'Zémidjan', 'Trajet partagé'];
  const editerDestination = (g, i) => {
    const d = i >= 0 ? g.destinations[i] : { ville: '', modes: ['Taxi collectif'], horaires: '', duree: 60, tarif: [500, 1000] };
    feuille(`<h3>${i >= 0 ? 'Modifier la destination' : 'Nouvelle destination'}</h3><p class="sous-titre" style="margin-bottom:12px">Depuis ${esc(g.nom)}</p>
      <form class="champs-feuille" novalidate>
        <label class="champ"><span>Ville de destination</span><select class="saisie" name="ville">${Object.keys(ZEM.D.VILLES).filter((v) => v !== g.ville).map((v) => `<option ${v === d.ville ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <div class="champ"><span>Moyens de transport</span><div class="choix">${MODES.map((mo) => `<label><input type="checkbox" name="modes" value="${mo}" ${d.modes.includes(mo) ? 'checked' : ''}><span>${mo}</span></label>`).join('')}</div></div>
        <label class="champ"><span>Horaires</span><input class="saisie" name="horaires" value="${esc(d.horaires)}" placeholder="Ex. : départs de 6 h à 20 h"></label>
        <div class="deux"><label class="champ"><span>Durée (minutes)</span><input class="saisie" type="number" name="duree" min="5" value="${d.duree}"></label><span></span></div>
        <div class="deux"><label class="champ"><span>Tarif min. (F)</span><input class="saisie" type="number" name="tmin" step="50" value="${d.tarif[0]}"></label><label class="champ"><span>Tarif max. (F)</span><input class="saisie" type="number" name="tmax" step="50" value="${d.tarif[1]}"></label></div>
        <p class="erreur" data-err hidden></p>
        <div class="btns">${i >= 0 ? '<button class="btn btn--rouge" type="button" data-suppr-dest>Retirer</button>' : '<button class="btn btn--clair" type="button" data-fermer>Annuler</button>'}<button class="btn btn--nuit" type="submit">Enregistrer</button></div></form>`, {
      onOuvre: (f, fermer) => {
        f.querySelector('form').addEventListener('submit', (e) => {
          e.preventDefault(); const x = e.target, er = f.querySelector('[data-err]'), modes = [...x.querySelectorAll('[name=modes]:checked')].map((c) => c.value);
          const tmin = +x.tmin.value, tmax = +x.tmax.value;
          if (!modes.length) { er.hidden = false; er.textContent = 'Choisissez au moins un moyen de transport.'; return; }
          if (!tmin || !tmax || tmin > tmax) { er.hidden = false; er.textContent = 'Vérifiez les tarifs : le minimum doit être inférieur au maximum.'; return; }
          ZEM.admin.majDestination(g.id, i, { ville: x.ville.value, modes, horaires: x.horaires.value.trim() || 'À préciser', duree: Math.max(5, +x.duree.value || 60), tarif: [tmin, tmax] });
          fermer(); toast('Destination enregistrée.'); editerGare(ZEM.gare(g.id));
        });
        f.querySelector('[data-suppr-dest]')?.addEventListener('click', () => { ZEM.admin.supprimerDestination(g.id, i); fermer(); toast('Destination retirée.'); editerGare(ZEM.gare(g.id)); });
      },
    });
  };
  const editerGare = (g) => feuille(`<h3>${g ? 'Modifier la gare' : 'Nouvelle gare'}</h3>
    <form class="champs-feuille" novalidate style="margin-top:10px">
      <label class="champ"><span>Nom</span><input class="saisie" name="nom" value="${esc(g?.nom || '')}"></label>
      <div class="deux"><label class="champ"><span>Ville</span><select class="saisie" name="ville">${Object.keys(ZEM.D.VILLES).map((v) => `<option ${v === (g?.ville || 'Cotonou') ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="champ"><span>Quartier</span><input class="saisie" name="quartier" value="${esc(g?.quartier || '')}"></label></div>
      <div class="deux"><label class="champ"><span>Type</span><select class="saisie" name="type"><option value="gare" ${g?.type !== 'relais' ? 'selected' : ''}>Gare routière</option><option value="relais" ${g?.type === 'relais' ? 'selected' : ''}>Point relais ZEM</option></select></label>
      <label class="champ"><span>Ouverture</span><input class="saisie" name="ouverture" value="${esc(g?.ouverture || '6 h – 20 h')}"></label></div>
      <label class="champ"><span>Contacts (un par ligne)</span><textarea class="saisie" name="contacts" placeholder="+229 01 …">${esc((g?.contacts || []).join('\n'))}</textarea></label>
      <label class="champ"><span>Services (séparés par des virgules)</span><input class="saisie" name="services" value="${esc((g?.services || []).join(', '))}" placeholder="Toilettes, parking, restauration"></label>
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" name="confirme" ${g?.confirme ? 'checked' : ''} style="width:20px;height:20px"> Informations vérifiées sur place</label>
      ${g ? `<div class="champ"><span>Destinations (${g.destinations.length})</span><div class="carte liste dest-liste">${g.destinations.map((x, i) => `<button type="button" class="ligne ligne--clic liste-btn" data-dest="${i}"><span class="ligne__corps"><b>${esc(x.ville)}</b><br><span class="ligne__sous">${esc(x.modes.join(', '))} · ${UI.duree(x.duree)} · ${F(x.tarif[0])} à ${F(x.tarif[1])}</span></span>${ico('chevron', 'chevron')}</button>`).join('') || '<p class="ligne__sous" style="padding:12px 16px;margin:0">Aucune destination.</p>'}</div>
        <button class="btn btn--clair btn--petit" type="button" data-dest="-1" style="justify-self:start">${ico('plus')}Ajouter une destination</button></div>` : '<p class="aide">Les destinations s’ajoutent une fois la gare enregistrée.</p>'}
      <p class="erreur" data-err hidden></p>
      <div class="btns">${g ? '<button class="btn btn--rouge" type="button" data-suppr>Supprimer</button>' : '<button class="btn btn--clair" type="button" data-fermer>Annuler</button>'}<button class="btn btn--nuit" type="submit">Enregistrer</button></div>
    </form>`, {
    onOuvre: (f, fermer) => {
      f.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault(); const x = e.target; if (!x.nom.value.trim()) { const er = f.querySelector('[data-err]'); er.hidden = false; er.textContent = 'Le nom est nécessaire.'; return; }
        const [lat, lng] = ZEM.D.VILLES[x.ville.value];
        const champs = { nom: x.nom.value.trim(), ville: x.ville.value, quartier: x.quartier.value.trim(), type: x.type.value, ouverture: x.ouverture.value.trim(), contacts: x.contacts.value.split('\n').map((c) => c.trim()).filter(Boolean), services: x.services.value.split(',').map((c) => c.trim()).filter(Boolean), confirme: x.confirme.checked };
        let gg = g; if (g) ZEM.admin.majGare(g.id, champs); else gg = ZEM.admin.creerGare({ ...champs, lat, lng });
        fermer(); toast('Gare enregistrée.'); APP.rendre(); if (!g) editerGare(ZEM.gare(gg.id));
      });
      f.querySelector('[data-suppr]')?.addEventListener('click', () => feuille(`<h3>Supprimer ${esc(g.nom)} ?</h3><p class="sous-titre" style="margin-bottom:16px">La gare et ses ${g.destinations.length} destinations disparaissent de l’application.</p><div class="btns"><button class="btn btn--clair" data-fermer>Garder</button><button class="btn btn--rouge" data-ok>Supprimer</button></div>`, {
        onOuvre: (f2, fermer2) => f2.querySelector('[data-ok]').addEventListener('click', () => { ZEM.admin.supprimerGare(g.id); fermer2(); fermer(); toast('Gare supprimée.'); APP.rendre(); }),
      }));
      f.querySelectorAll('[data-dest]').forEach((b) => b.addEventListener('click', () => { fermer(); editerDestination(g, +b.dataset.dest); }));
    },
  });

  // ---------- itinéraires et tarifs ----------
  const tarifs = () => {
    const lignes = E().gares.flatMap((g) => g.destinations.map((x, i) => ({ g, x, i })));
    return cadre('tarifs', 'Itinéraires et tarifs', `${lignes.length} liaisons · les tarifs affichés aux membres, par gare et destination (FCFA)`, `
      <div class="outils">${recherche('Rechercher : gare, ville de départ ou d’arrivée')}${exporter('tarifs')}</div>
      <div class="carte tableau-defile"><table class="tableau"><thead><tr><th>Départ</th><th>Destination</th><th>Moyens</th><th>Horaires</th><th class="num">Durée</th><th class="num">Tarif min.</th><th class="num">Tarif max.</th><th></th></tr></thead><tbody>
      ${lignes.map(({ g, x, i }) => `<tr data-cherche="${esc(sa(`${g.nom} ${g.ville} ${x.ville}`))}"><td><b>${esc(g.nom)}</b><br><span class="ligne__sous">${esc(g.ville)}</span></td><td>${esc(x.ville)}</td><td>${esc(x.modes.join(', '))}</td><td>${esc(x.horaires)}</td><td class="num">${UI.duree(x.duree)}</td>
        <td class="num"><input class="saisie tarif-saisie" type="number" step="50" min="0" value="${x.tarif[0]}" data-t="${g.id}|${i}|0"></td>
        <td class="num"><input class="saisie tarif-saisie" type="number" step="50" min="0" value="${x.tarif[1]}" data-t="${g.id}|${i}|1"></td>
        <td><button class="btn btn--clair btn--petit" type="button" data-dest-edit="${g.id}|${i}">${ico('modifier')}</button></td></tr>`).join('')}
      </tbody></table><div class="vide" data-vide-filtre hidden>Aucune liaison ne correspond.</div></div><p class="aide">Une modification est enregistrée dès que vous quittez la case ; la date de mise à jour de la gare change.</p>`);
  };

  // ---------- trajets ----------
  const trajets = (p) => {
    const f = p.get('statut') || '';
    const l = E().trajets.filter((t) => !f || t.statut === f);
    return cadre('trajets', 'Trajets', `${E().trajets.length} trajets publiés par les membres`, `
      <div class="outils">${recherche('Rechercher : ville, lieu, organisateur')}${exporter('trajets')}</div>
      <div class="filtres">${[['', 'Tous'], ['publie', 'Places disponibles'], ['complet', 'Complets'], ['termine', 'Terminés'], ['annule', 'Annulés']].map(([k, t]) => `<a class="btn btn--petit ${k === f ? 'btn--bleu' : 'btn--clair'}" href="#/admin/trajets${k ? '?statut=' + k : ''}">${t} <b>${E().trajets.filter((x) => !k || x.statut === k).length}</b></a>`).join('')}</div>
      <div class="carte tableau-defile"><table class="tableau"><thead><tr><th>Trajet</th><th>Organisateur</th><th>Départ</th><th class="num">Places</th><th class="num">Contribution</th><th>Statut</th><th></th></tr></thead><tbody>
      ${l.map((t) => `<tr data-cherche="${esc(sa(`${ZEM.resume(t)} ${t.depart.ville} ${t.arrivee.ville} ${ZEM.nomDe(t.organisateur)}`))}"><td>${trajetLien(t.id)}<br><span class="ligne__sous">${esc(t.depart.ville)} → ${esc(t.arrivee.ville)} · ${esc(UI.MODES[t.mode][0])}</span></td><td>${membreLien(t.organisateur)}</td><td>${esc(quand(t))}</td>
        <td class="num">${t.placesPrises}/${t.places}</td><td class="num">${F(t.contribution)}</td><td>${etiquette(STATUT_T[t.statut][0], STATUT_T[t.statut][1])}</td>
        <td><a class="btn btn--clair btn--petit" href="#/admin/trajet/${t.id}">Ouvrir</a></td></tr>`).join('')}
      </tbody></table><div class="vide" data-vide-filtre hidden>Aucun trajet ne correspond.</div></div>`);
  };
  const trajetFiche = (p, tid) => {
    const t = ZEM.trajet(tid); if (!t) return cadre('trajets', 'Trajet introuvable', '', `<a class="btn btn--clair" href="#/admin/trajets">← Trajets</a>`);
    const dem = E().demandes.filter((d) => d.trajet === tid), tx = E().transactions.filter((x) => x.trajet === tid), sig = E().signalements.filter((x) => (x.cible === 'trajet' || x.cible === 'message') && x.cibleId === tid);
    const actif = ['publie', 'complet', 'confirme'].includes(t.statut);
    return cadre('trajets', ZEM.resume(t), `${esc(quand(t))} · organisé par ${esc(ZEM.nomDe(t.organisateur))}`, `
      <a class="retour-admin" href="#/admin/trajets">${ico('retour')}Trajets</a>
      <div class="fiche-admin">
        <section class="carte carte--pad fiche-admin__id"><div><b>${esc(t.depart.lieu || t.depart.ville)} → ${esc(t.arrivee.lieu || t.arrivee.ville)}</b>
          <span>${esc(t.depart.ville)} → ${esc(t.arrivee.ville)} · ${esc(UI.MODES[t.mode][0])} · ${F(t.contribution)} par place</span>
          <span>Rendez-vous : ${esc(t.rdv)}</span><span>${etiquette(...STATUT_T[t.statut])} ${t.motifAnnulation ? `<span class="ligne__sous">Motif : ${esc(t.motifAnnulation)}</span>` : ''}</span></div>
          <div class="fiche-admin__actions"><button class="btn btn--clair btn--petit" type="button" data-message="${t.organisateur}">${ico('message')}Écrire à l’organisateur</button>
            ${actif ? `<button class="btn btn--vert btn--petit" type="button" data-terminer-trajet="${tid}">${ico('coche')}Marquer terminé</button><button class="btn btn--rouge btn--petit" type="button" data-annuler-trajet="${tid}">Annuler le trajet</button>` : ''}</div></section>
        <div class="mini-stats">${pastilleStat('places prises', `${t.placesPrises}/${t.places}`)}${pastilleStat('demandes', dem.length)}${pastilleStat('paiements', tx.length)}${pastilleStat('signalements', sig.length, sig.length ? 'rouge' : '')}</div>
      </div>
      <section class="carte carte--pad"><div class="section-titre" style="margin:0 0 10px"><h3>Passagers et demandes</h3></div>
        ${dem.length ? `<div class="liste">${dem.map((d) => `<div class="ligne"><span class="ligne__corps">${membreLien(d.passager)}<br><span class="ligne__sous">${d.places} place${d.places > 1 ? 's' : ''} · ${d.paiement === 'momo' ? 'Mobile Money' : 'Espèces'}${d.message ? ` · « ${esc(d.message)} »` : ''}</span></span>${etiquette(...UI.STATUT_D[d.statut])}</div>`).join('')}</div>` : '<p class="ligne__sous">Aucune demande.</p>'}</section>
      <section class="carte carte--pad"><div class="section-titre" style="margin:0 0 10px"><h3>Paiements</h3></div>
        ${tx.length ? `<div class="liste">${tx.map((x) => `<div class="ligne"><span class="ligne__corps"><b>${esc(x.ref)}</b> · ${esc(ZEM.nomDe(x.payeur))}<br><span class="ligne__sous">${F(x.montant)} + ${F(x.commission)} de commission · ${esc(x.operateur)}</span></span>${etiquette(...STATUT_TX[x.statut])}</div>`).join('')}</div>` : '<p class="ligne__sous">Aucun paiement Mobile Money.</p>'}</section>`);
  };

  // ---------- transactions ----------
  const transactions = (p) => {
    const f = p.get('statut') || '';
    const l = E().transactions.filter((x) => !f || x.statut === f), ok = E().transactions.filter((x) => x.statut !== 'remboursee');
    return cadre('transactions', 'Transactions', 'Contributions payées par Mobile Money, gardées jusqu’à la fin du trajet', `
      <div class="kpis"><div class="kpi"><small>Volume</small><b>${F(ok.reduce((s, x) => s + x.montant + x.commission, 0))}</b></div><div class="kpi kpi--orange"><small>Commissions ZEM</small><b>${F(ok.reduce((s, x) => s + x.commission, 0))}</b></div>
        <div class="kpi"><small>Gardés (à verser)</small><b>${F(E().transactions.filter((x) => x.statut === 'bloquee').reduce((s, x) => s + x.montant, 0))}</b></div><div class="kpi"><small>Remboursés</small><b>${F(E().transactions.filter((x) => x.statut === 'remboursee').reduce((s, x) => s + x.montant + x.commission, 0))}</b></div></div>
      <div class="outils">${recherche('Rechercher : référence, membre')}${exporter('transactions')}</div>
      <div class="filtres">${[['', 'Toutes'], ['bloquee', 'Gardées'], ['versee', 'Versées'], ['remboursee', 'Remboursées']].map(([k, t]) => `<a class="btn btn--petit ${k === f ? 'btn--bleu' : 'btn--clair'}" href="#/admin/transactions${k ? '?statut=' + k : ''}">${t}</a>`).join('')}</div>
      <div class="carte tableau-defile"><table class="tableau"><thead><tr><th>Référence</th><th>Payé par</th><th>Pour</th><th>Opérateur</th><th class="num">Contribution</th><th class="num">Commission</th><th>Statut</th><th></th></tr></thead><tbody>
      ${l.map((x) => `<tr data-cherche="${esc(sa(`${x.ref} ${ZEM.nomDe(x.payeur)} ${ZEM.nomDe(x.beneficiaire)}`))}"><td><b>${esc(x.ref)}</b><br><span class="ligne__sous">${ilya(x.jours ?? 0)}</span></td><td>${membreLien(x.payeur)}</td><td>${membreLien(x.beneficiaire)}<br><span class="ligne__sous">${trajetLien(x.trajet)}</span></td>
        <td>${etiquette(x.operateur, x.operateur === 'MTN' ? 'e-jaune' : 'e-bleu')}</td><td class="num">${F(x.montant)}</td><td class="num">${F(x.commission)}</td><td>${etiquette(...STATUT_TX[x.statut])}</td>
        <td>${x.statut === 'bloquee' ? `<div class="btns-equipe"><button class="btn btn--vert btn--petit" type="button" data-verser="${x.id}">Verser</button><button class="btn btn--clair btn--petit" type="button" data-rembourser="${x.id}">Rembourser</button></div>` : ''}</td></tr>`).join('')}
      </tbody></table><div class="vide" data-vide-filtre hidden>Aucune transaction ne correspond.</div></div>`);
  };

  // ---------- annulations ----------
  const annulations = () => {
    const tr = E().trajets.filter((t) => t.statut === 'annule'), dm = E().demandes.filter((d) => d.statut === 'annulee');
    return cadre('annulations', 'Annulations', `${tr.length} trajets annulés · ${dm.length} places annulées par des passagers`, `
      <div class="outils">${recherche('Rechercher : membre, trajet')}${exporter('annulations')}</div>
      <div class="carte tableau-defile"><table class="tableau"><thead><tr><th>Qui</th><th>Trajet</th><th>Type</th><th>Motif / effet</th></tr></thead><tbody>
      ${tr.map((t) => `<tr data-cherche="${esc(sa(`${ZEM.nomDe(t.organisateur)} ${ZEM.resume(t)}`))}"><td>${membreLien(t.organisateur)}</td><td>${trajetLien(t.id)}<br><span class="ligne__sous">${esc(quand(t))}</span></td><td>${etiquette('Trajet entier', 'e-rouge')}</td><td>${esc(t.motifAnnulation || '—')}</td></tr>`).join('')}
      ${dm.map((d) => { const t = ZEM.trajet(d.trajet), tx = E().transactions.find((x) => x.demande === d.id); return `<tr data-cherche="${esc(sa(`${ZEM.nomDe(d.passager)} ${t ? ZEM.resume(t) : ''}`))}"><td>${membreLien(d.passager)}</td><td>${trajetLien(d.trajet)}</td><td>${etiquette('Place', 'e-gris')}</td><td>${tx ? etiquette(STATUT_TX[tx.statut][0], STATUT_TX[tx.statut][1]) : 'Sans paiement'}</td></tr>`; }).join('')}
      </tbody></table><div class="vide" data-vide-filtre hidden>Aucune annulation ne correspond.</div></div>`);
  };

  // ---------- réclamations ----------
  const cibleDe = (x) => (x.cible === 'utilisateur' ? `Membre : ${membreLien(x.cibleId)}` : x.cible === 'gare' ? `Gare : ${esc(ZEM.gare(x.cibleId)?.nom || '—')}` : x.cible === 'trajet' ? `Trajet : ${trajetLien(x.cibleId)}` : x.cible === 'message' ? `Discussion : ${trajetLien(x.cibleId)}` : 'Problème général');
  const reclamations = (p) => {
    const f = p.get('statut') ?? 'actives';
    const l = mesSignalements().filter((x) => f === '' || (f === 'actives' ? x.statut !== 'resolu' : x.statut === f));
    return cadre('reclamations', maZone() ? `Plaintes et signalements · ${maZone()}` : 'Plaintes et signalements', `${mesSignalements().filter((x) => x.statut !== 'resolu').length} à traiter${maZone() ? ` dans votre zone (${maZone()})` : ' · chaque plainte est confiée au gestionnaire de sa zone'}`, `
      <div class="outils">${recherche('Rechercher : motif, membre, message')}${exporter('reclamations')}</div>
      <div class="filtres">${[['actives', 'À traiter'], ['ouvert', 'Ouvertes'], ['en-cours', 'En cours'], ['resolu', 'Résolues'], ['', 'Toutes']].map(([k, t]) => `<a class="btn btn--petit ${k === f ? 'btn--bleu' : 'btn--clair'}" href="#/admin/reclamations?statut=${k}">${t}</a>`).join('')}</div>
      <div class="carte tableau-defile"><table class="tableau"><thead><tr><th>Motif</th><th>Zone</th><th>Auteur</th><th>Concerne</th><th>Message</th><th>Date</th><th>Statut</th><th></th></tr></thead><tbody>
      ${l.map((x) => `<tr data-cherche="${esc(sa(`${x.motif} ${ZEM.nomDe(x.auteur)} ${x.texte}`))}"><td><b>${esc(x.motif)}</b>${x.reponses?.length ? `<br><span class="ligne__sous">${x.reponses.length} réponse${x.reponses.length > 1 ? 's' : ''}</span>` : ''}</td><td>${etiquette(ZEM.zoneSignalement(x), 'e-gris')}</td><td>${membreLien(x.auteur)}</td><td>${cibleDe(x)}</td><td style="max-width:260px">${esc(x.texte)}</td><td>${x.quand ? quandMs(x.quand) : ilya(x.jours)}</td>
        <td>${etiquette(...STATUT_S[x.statut])}</td><td><a class="btn btn--nuit btn--petit" href="#/admin/reclamation/${x.id}">Traiter</a></td></tr>`).join('')}
      </tbody></table><div class="vide" data-vide-filtre hidden>Aucune réclamation.</div></div>`);
  };
  const reclamationFiche = (p, sid) => {
    const x = E().signalements.find((y) => y.id === sid); if (!x) return cadre('reclamations', 'Réclamation introuvable', '', `<a class="btn btn--clair" href="#/admin/reclamations">← Réclamations</a>`);
    const cm = x.cible === 'utilisateur' ? ZEM.membre(x.cibleId) : null, ct = ['trajet', 'message'].includes(x.cible) ? ZEM.trajet(x.cibleId) : null, cg = x.cible === 'gare' ? ZEM.gare(x.cibleId) : null;
    return cadre('reclamations', x.motif, `Signalé par ${esc(ZEM.nomDe(x.auteur))} · ${x.quand ? quandMs(x.quand) : ilya(x.jours)}`, `
      <a class="retour-admin" href="#/admin/reclamations">${ico('retour')}Réclamations</a>
      <div class="admin-deux">
        <section class="carte carte--pad" style="display:grid;gap:14px">
          <div class="fil-recl"><div class="fil-recl__msg"><small>${membreLien(x.auteur)} · signalement</small><p>${esc(x.texte)}</p></div>
            ${(x.reponses || []).map((r) => `<div class="fil-recl__msg fil-recl__msg--equipe"><small>${esc(r.auteur)} · ${quandMs(r.quand)}</small><p>${esc(r.texte)}</p></div>`).join('')}</div>
          <form class="champs-feuille" data-repondre novalidate><label class="champ"><span>Répondre à ${esc(ZEM.nomDe(x.auteur).split(' ')[0])} (arrive dans ses notifications)</span><textarea class="saisie" name="t" placeholder="Merci pour votre signalement. Nous avons…"></textarea></label>
            <p class="erreur" data-err hidden></p><button class="btn btn--nuit" type="submit" style="justify-self:start">${ico('message')}Envoyer la réponse</button></form>
        </section>
        <section class="carte carte--pad" style="display:grid;gap:12px">
          <div><small class="ligne__sous">Concerne</small><p style="margin:4px 0 0">${cibleDe(x)}</p></div>
          <label class="champ"><span>Statut</span><select class="saisie" data-sig="${x.id}">${Object.entries(STATUT_S).map(([k, v]) => `<option value="${k}" ${k === x.statut ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></label>
          <div class="champ"><span>Actions</span><div class="actions-recl">
            ${cm && cm.statut === 'actif' ? `<button class="btn btn--rouge btn--petit" type="button" data-susp="${cm.id}" data-oui="1" data-motif-defaut="${esc(x.motif)}">Bloquer le compte de ${esc(cm.prenom)}</button>` : ''}
            ${cm ? `<a class="btn btn--clair btn--petit" href="#/admin/membre/${cm.id}">Voir le membre</a>` : ''}
            ${ct && ['publie', 'complet', 'confirme'].includes(ct.statut) ? `<button class="btn btn--rouge btn--petit" type="button" data-annuler-trajet="${ct.id}">Annuler le trajet</button>` : ''}
            ${ct ? `<a class="btn btn--clair btn--petit" href="#/admin/trajet/${ct.id}">Voir le trajet</a>` : ''}
            ${cg ? `<button class="btn btn--clair btn--petit" type="button" data-gare="${cg.id}">${ico('modifier')}Corriger la gare</button>` : ''}
            <button class="btn btn--vert btn--petit" type="button" data-resoudre="${x.id}">${ico('coche')}Marquer résolue</button></div></div>
        </section>
      </div>`);
  };

  // ---------- annonces à tous les membres ----------
  const annonces = () => {
    const l = E().annonces || [], villes = Object.keys(ZEM.D.VILLES);
    return cadre('annonces', 'Annonces', 'Un message dans les notifications de tous les membres, ou de ceux d’une ville', `
      <section class="carte carte--pad"><form class="champs-feuille" data-annonce novalidate>
        <label class="champ"><span>Message</span><textarea class="saisie" name="t" maxlength="240" placeholder="Ex. : la gare de Dantokpa ferme exceptionnellement samedi 18 octobre."></textarea><span class="aide" data-compteur>0 / 240</span></label>
        <div class="deux"><label class="champ"><span>Destinataires</span><select class="saisie" name="ville"><option value="">Tous les membres</option>${villes.map((v) => `<option value="${v}">Membres qui voyagent depuis ou vers ${v}</option>`).join('')}</select></label><span></span></div>
        <p class="erreur" data-err hidden></p><button class="btn btn--orange" type="submit" style="justify-self:start">📣 Envoyer l’annonce</button></form></section>
      <section class="carte carte--pad"><div class="section-titre" style="margin:0 0 10px"><h3>Annonces envoyées</h3></div>
        ${l.length ? `<div class="liste">${l.map((a) => `<div class="ligne"><span class="ligne__corps"><b>${esc(a.texte)}</b><br><span class="ligne__sous">${quandMs(a.quand)} · ${esc(a.auteur)} · ${a.ville ? esc(a.ville) : 'tous les membres'} · ${a.n} destinataire${a.n > 1 ? 's' : ''}</span></span></div>`).join('')}</div>` : '<p class="ligne__sous">Aucune annonce pour l’instant.</p>'}</section>`);
  };

  // ---------- paramètres : les règles de fonctionnement ----------
  const parametres = () => {
    const R = ZEM.REGLES;
    const champ = (k, lib, aide, suffixe, val, attrs = '') => `<label class="champ param"><span>${lib}</span><span class="param__saisie"><input class="saisie" name="${k}" type="number" value="${val}" ${attrs}><em>${suffixe}</em></span><small>${aide}</small></label>`;
    return cadre('parametres', 'Paramètres', 'Les règles de fonctionnement appliquées dans l’application et affichées aux membres', `
      <form class="carte carte--pad params" data-params novalidate>
        <h3>Frais de service</h3>
        ${champ('commission', 'Commission sur Mobile Money', 'Payée par le passager, prélevée par ZEM 2.0.', '%', Math.round(R.commission * 100), 'min="0" max="30" step="1"')}
        <label class="param-case"><input type="checkbox" name="commissionEspeces" ${R.commissionEspeces ? 'checked' : ''}><span><b>Appliquer aussi la commission aux paiements en espèces</b><small>Désactivé en V1 : les espèces se règlent entre membres.</small></span></label>
        <h3>Annulations et litiges</h3>
        ${champ('annulationGratuiteH', 'Annulation gratuite jusqu’à', 'Avant le départ, pour le passager.', 'h', R.annulationGratuiteH, 'min="0" max="48"')}
        ${champ('retenueAnnulationTardive', 'Retenue en cas d’annulation tardive', 'Part de la contribution gardée par l’organisateur.', '%', Math.round(R.retenueAnnulationTardive * 100), 'min="0" max="100" step="5"')}
        ${champ('expirationDemandeH', 'Une demande sans réponse expire après', 'L’organisateur doit répondre dans ce délai.', 'h', R.expirationDemandeH, 'min="1" max="48"')}
        ${champ('litigeH', 'Délai pour contester après le trajet', 'Les discussions restent ouvertes pendant ce délai.', 'h', R.litigeH, 'min="12" max="168"')}
        <h3>Trajets</h3>
        ${champ('placesMax', 'Places maximum par trajet', '', 'places', R.placesMax, 'min="1" max="20"')}
        ${champ('contributionMax', 'Contribution maximum par place', 'On partage des frais, on ne vend pas un trajet.', 'F', R.contributionMax, 'min="500" step="500"')}
        <p class="erreur" data-err hidden></p>
        <div class="btns" style="justify-content:flex-start"><button class="btn btn--nuit" type="submit">Enregistrer les règles</button></div>
      </form>`);
  };

  // ---------- journal : qui a fait quoi ----------
  const journal = (p) => {
    const f = p.get('f') || '';
    const l = E().journal.filter((j) => !f || (f === 'gestion' ? ['gestion', 'admin', 'equipe'].includes(j.action) : !['gestion', 'admin', 'equipe'].includes(j.action)));
    return cadre('journal', 'Journal', 'Les actions de l’équipe et les événements importants, du plus récent au plus ancien', `
      <div class="outils">${recherche('Rechercher dans le journal')}${exporter('journal')}</div>
      <div class="filtres">${[['', 'Tout'], ['gestion', 'Actions de l’équipe'], ['membres', 'Activité des membres']].map(([k, t]) => `<a class="btn btn--petit ${k === f ? 'btn--bleu' : 'btn--clair'}" href="#/admin/journal${k ? '?f=' + k : ''}">${t}</a>`).join('')}</div>
      <div class="carte tableau-defile"><table class="tableau"><thead><tr><th>Quand</th><th>Qui</th><th>Action</th></tr></thead><tbody>
      ${l.slice(0, 300).map((j) => { const qui = j.auteur || (j.uid && ZEM.membre(j.uid) ? ZEM.nomDe(j.uid) : ZEM.EQUIPE().find((x) => x.id === j.uid)?.nom) || 'Système'; return `<tr data-cherche="${esc(sa(`${qui} ${j.texte}`))}"><td>${j.quand ? quandMs(j.quand) : '—'}</td><td>${esc(qui)}${['gestion', 'admin', 'equipe'].includes(j.action) ? ` ${etiquette('équipe', 'e-nuit')}` : ''}</td><td>${esc(j.texte)}</td></tr>`; }).join('')}
      </tbody></table><div class="vide" data-vide-filtre hidden>${l.length ? 'Rien ne correspond.' : 'Le journal est vide.'}</div></div>`);
  };

  // ---------- statistiques : la croissance de la plateforme ----------
  // Les semaines récentes viennent des vraies données de l'app ; l'historique plus ancien est un
  // historique de démonstration, stable (même graine), en attendant les données du serveur.
  const SEM = 7 * 864e5;
  const debutSemaine = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
  const graine = (n) => { let x = Math.sin(n * 9301 + 49297) * 233280; return x - Math.floor(x); };
  // historique de démonstration (26 semaines, croissance régulière) + l'activité réelle de l'app, additionnée
  const serie = (nb) => {
    const TOTAL = 26, fin = debutSemaine(Date.now()), sem = Array.from({ length: TOTAL }, (_, i) => fin - (TOTAL - 1 - i) * SEM);
    const membres = E().membres.filter((m) => m.role === 'membre' && m.statut !== 'supprime');
    let cumul = 180;
    const tout = sem.map((t, i) => {
      const k = i / (TOTAL - 1), r = (n) => 0.85 + graine(t + n) * 0.3;    // k : 0 → 1 au fil des semaines
      const reelTrajets = E().trajets.filter((x) => debutSemaine(ZEM.departDe(x)) === t);
      const reelPlaces = E().demandes.filter((d) => d.statut === 'acceptee' && ZEM.trajet(d.trajet) && debutSemaine(ZEM.departDe(ZEM.trajet(d.trajet))) === t).reduce((s2, d) => s2 + d.places, 0);
      const reelVolume = E().transactions.filter((x) => x.statut !== 'remboursee' && debutSemaine(Date.now() + (x.jours || 0) * 864e5) === t).reduce((s2, x) => s2 + x.montant + x.commission, 0);
      const inscrits = Math.round((12 + 48 * k * k) * r(3)) + membres.filter((m) => debutSemaine(new Date(m.depuis).getTime()) === t).length;
      const trajets = Math.round((8 + 34 * k) * r(1)) + reelTrajets.length;
      const places = Math.round(trajets * (1.7 + 0.8 * k) * r(2)) + reelPlaces;
      const offertes = Math.round(places / (0.52 + 0.22 * k * r(4))) + reelTrajets.reduce((s2, x) => s2 + x.places, 0);
      const volume = Math.round((places * (1000 + 300 * k) * r(5)) / 50) * 50 + reelVolume;
      cumul += inscrits;
      return { t, lib: new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }), trajets, places, offertes, volume, commission: Math.round(volume * ZEM.REGLES.commission / (1 + ZEM.REGLES.commission)), inscrits, total: cumul };
    });
    return tout.slice(-nb);
  };
  const barres = (pts, cle, fmt, coul = 'var(--encre)') => {
    const W = 640, H = 200, g = 8, max = Math.max(1, ...pts.map((x) => x[cle])), bw = (W - g * (pts.length + 1)) / pts.length;
    return `<svg class="graphe" viewBox="0 0 ${W} ${H + 26}" role="img" aria-label="${pts.map((x) => `${x.lib} : ${fmt(x[cle])}`).join(', ')}">
      <line x1="0" x2="${W}" y1="${H}" y2="${H}" class="graphe__axe"/>
      ${pts.map((x, i) => { const h = Math.max(4, (x[cle] / max) * (H - 24)), xx = g + i * (bw + g); return `<g class="graphe__barre"><title>${x.lib} : ${fmt(x[cle])}</title>
        <rect x="${xx}" y="${H - h}" width="${bw}" height="${h}" rx="${Math.min(6, bw / 3)}" fill="${i === pts.length - 1 ? 'var(--orange)' : coul}" />
        ${i === pts.length - 1 || x[cle] === max ? `<text x="${xx + bw / 2}" y="${H - h - 7}" text-anchor="middle" class="graphe__val">${fmt(x[cle])}</text>` : ''}
        ${pts.length <= 12 || i % 2 === pts.length % 2 ? `<text x="${xx + bw / 2}" y="${H + 18}" text-anchor="middle" class="graphe__lib">${x.lib}</text>` : ''}</g>`; }).join('')}
    </svg>`;
  };
  const courbe = (pts, cle, fmt) => {
    const W = 640, H = 200, max = Math.max(1, ...pts.map((x) => x[cle])), X = (i) => 10 + (i * (W - 20)) / (pts.length - 1), Y = (v) => H - 10 - (v / max) * (H - 34);
    const d = pts.map((x, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(x[cle]).toFixed(1)}`).join(' ');
    return `<svg class="graphe" viewBox="0 0 ${W} ${H + 26}" role="img" aria-label="${pts.map((x) => `${x.lib} : ${fmt(x[cle])}`).join(', ')}">
      <line x1="0" x2="${W}" y1="${H - 10}" y2="${H - 10}" class="graphe__axe"/>
      <path d="${d} L${X(pts.length - 1)},${H - 10} L${X(0)},${H - 10} Z" class="graphe__aire"/><path d="${d}" class="graphe__ligne"/>
      ${pts.map((x, i) => `<g class="graphe__point"><title>${x.lib} : ${fmt(x[cle])}</title><circle cx="${X(i)}" cy="${Y(x[cle])}" r="${i === pts.length - 1 ? 6 : 3.5}"/>${i === pts.length - 1 ? `<text x="${X(i) - 8}" y="${Y(x[cle]) - 12}" text-anchor="end" class="graphe__val">${fmt(x[cle])}</text>` : ''}
        ${pts.length <= 12 || i % 2 === pts.length % 2 ? `<text x="${X(i)}" y="${H + 18}" text-anchor="middle" class="graphe__lib">${x.lib}</text>` : ''}</g>`).join('')}
    </svg>`;
  };
  const statistiques = (p) => {
    const nb = +(p.get('semaines') || 12), pts = serie(nb), moitie = Math.floor(nb / 2);
    const somme = (cle, l = pts) => l.reduce((s2, x) => s2 + x[cle], 0);
    const evo = (cle) => { const a = somme(cle, pts.slice(moitie)), b = somme(cle, pts.slice(0, moitie)); return b ? Math.round(((a - b) / b) * 100) : 0; };
    const fl = (v) => `<span class="evo ${v >= 0 ? 'evo--hausse' : 'evo--baisse'}">${v >= 0 ? '▲' : '▼'} ${Math.abs(v)} %</span>`;
    const remplissage = Math.round((somme('places') / Math.max(1, somme('offertes'))) * 100);
    const villes = {}; E().trajets.forEach((t) => { [t.depart.ville, t.arrivee.ville].forEach((v) => { villes[v] = (villes[v] || 0) + 1; }); });
    const topVilles = Object.entries(villes).sort((a, b) => b[1] - a[1]).slice(0, 6), maxV = Math.max(1, ...topVilles.map((v) => v[1]));
    const liaisons = {}; E().trajets.forEach((t) => { const k = `${t.depart.ville} → ${t.arrivee.ville}`; liaisons[k] = (liaisons[k] || 0) + 1; });
    const topLiaisons = Object.entries(liaisons).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const dem = E().demandes.filter((d) => d.statut === 'acceptee'), momo = dem.filter((d) => d.paiement === 'momo').length, pm = Math.round((momo / Math.max(1, dem.length)) * 100);
    const actifs = new Set([...E().trajets.map((t) => t.organisateur), ...E().demandes.map((d) => d.passager)]).size;
    const nbMembres = E().membres.filter((m) => m.role === 'membre' && m.statut !== 'supprime').length;
    return cadre('statistiques', 'Statistiques', 'La croissance de ZEM 2.0, semaine après semaine', `
      <div class="outils"><div class="filtres">${[[4, '4 semaines'], [12, '12 semaines'], [26, '6 mois']].map(([k, t]) => `<a class="btn btn--petit ${k === nb ? 'btn--bleu' : 'btn--clair'}" href="#/admin/statistiques?semaines=${k}">${t}</a>`).join('')}</div>
        <span class="ligne__sous">Évolution : les ${nb - moitie} dernières semaines comparées aux ${moitie} précédentes</span></div>
      <div class="kpis kpis--stats">
        <div class="kpi"><small>Membres</small><b>${pts.at(-1).total.toLocaleString('fr-FR')}</b><span>+${somme('inscrits')} inscrits sur la période ${fl(evo('inscrits'))}</span></div>
        <div class="kpi"><small>Trajets publiés</small><b>${somme('trajets')}</b><span>${fl(evo('trajets'))} sur la période</span></div>
        <div class="kpi"><small>Places réservées</small><b>${somme('places')}</b><span>remplissage ${remplissage} % ${fl(evo('places'))}</span></div>
        <div class="kpi"><small>Argent échangé (Mobile Money)</small><b>${F(somme('volume'))}</b><span>dont ${F(somme('commission'))} de commission ${fl(evo('volume'))}</span></div>
      </div>
      <div class="admin-deux admin-deux--egal">
        <section class="carte carte--pad"><div class="section-titre" style="margin:0 0 6px"><h3>Membres inscrits (cumul)</h3></div>${courbe(pts, 'total', (v) => v.toLocaleString('fr-FR'))}</section>
        <section class="carte carte--pad"><div class="section-titre" style="margin:0 0 6px"><h3>Trajets publiés par semaine</h3></div>${barres(pts, 'trajets', (v) => `${v}`)}</section>
        <section class="carte carte--pad"><div class="section-titre" style="margin:0 0 6px"><h3>Places réservées par semaine</h3></div>${barres(pts, 'places', (v) => `${v}`)}</section>
        <section class="carte carte--pad"><div class="section-titre" style="margin:0 0 6px"><h3>Argent échangé par semaine</h3></div>${barres(pts, 'volume', (v) => (v >= 1000 ? `${Math.round(v / 1000)} k` : `${v}`))}</section>
      </div>
      <div class="admin-deux admin-deux--egal">
        <section class="carte carte--pad"><div class="section-titre" style="margin:0 0 14px"><h3>Villes les plus actives</h3></div>
          <div class="barres">${topVilles.map(([v, n]) => `<div class="barre"><span>${esc(v)}</span><div><i style="width:${(n / maxV) * 100}%"></i></div><b>${n}</b></div>`).join('')}</div></section>
        <section class="carte carte--pad" style="display:grid;gap:14px;align-content:start"><div class="section-titre" style="margin:0"><h3>Liaisons les plus demandées</h3></div>
          <div class="liste">${topLiaisons.map(([k, n], i) => `<div class="ligne"><span class="rang">${i + 1}</span><span class="ligne__corps"><b>${esc(k)}</b></span><b>${n} trajet${n > 1 ? 's' : ''}</b></div>`).join('')}</div>
          <div class="mini-stats">${pastilleStat('taux de remplissage', `${remplissage} %`)}${pastilleStat('payées par Mobile Money', `${pm} %`)}${pastilleStat('payées en espèces', `${100 - pm} %`)}</div></section>
      </div>
      <p class="aide">Démonstration : un historique de six mois, auquel s’ajoute l’activité réelle faite dans l’application. Une fois le serveur branché, toutes les courbes viendront des vraies données. Survolez une barre pour voir sa valeur.</p>`);
  };

  // ---------- exports CSV ----------
  const CSV = {
    gares: () => [['Nom', 'Ville', 'Quartier', 'Type', 'Destinations', 'Contacts', 'Confirmée', 'Mise à jour'], ...E().gares.map((g) => [g.nom, g.ville, g.quartier, g.type === 'relais' ? 'Point relais' : 'Gare routière', g.destinations.length, g.contacts.join(' / '), g.confirme ? 'oui' : 'non', g.maj])],
    tarifs: () => [['Gare', 'Ville', 'Destination', 'Moyens', 'Horaires', 'Durée (min)', 'Tarif min', 'Tarif max'], ...E().gares.flatMap((g) => g.destinations.map((x) => [g.nom, g.ville, x.ville, x.modes.join(' / '), x.horaires, x.duree, x.tarif[0], x.tarif[1]]))],
    trajets: () => [['Trajet', 'Organisateur', 'Départ', 'Places', 'Contribution', 'Statut'], ...E().trajets.map((t) => [ZEM.resume(t), ZEM.nomDe(t.organisateur), quand(t), `${t.placesPrises}/${t.places}`, t.contribution, STATUT_T[t.statut][0]])],
    transactions: () => [['Référence', 'Payé par', 'Pour', 'Opérateur', 'Contribution', 'Commission', 'Statut'], ...E().transactions.map((x) => [x.ref, ZEM.nomDe(x.payeur), ZEM.nomDe(x.beneficiaire), x.operateur, x.montant, x.commission, STATUT_TX[x.statut][0]])],
    annulations: () => [['Qui', 'Trajet', 'Type', 'Motif'], ...E().trajets.filter((t) => t.statut === 'annule').map((t) => [ZEM.nomDe(t.organisateur), ZEM.resume(t), 'Trajet entier', t.motifAnnulation || '']), ...E().demandes.filter((d) => d.statut === 'annulee').map((d) => [ZEM.nomDe(d.passager), ZEM.trajet(d.trajet) ? ZEM.resume(ZEM.trajet(d.trajet)) : '', 'Place', ''])],
    reclamations: () => [['Motif', 'Auteur', 'Concerne', 'Message', 'Statut', 'Réponses'], ...E().signalements.map((x) => [x.motif, ZEM.nomDe(x.auteur), x.cible, x.texte, STATUT_S[x.statut][0], (x.reponses || []).length])],
    journal: () => [['Quand', 'Qui', 'Action'], ...E().journal.map((j) => [j.quand ? new Date(j.quand).toLocaleString('fr-FR') : '', j.auteur || (j.uid ? ZEM.nomDe(j.uid) : ''), j.texte])],
    utilisateurs: () => [['Prénom', 'Nom', 'Téléphone', 'Vérifié', 'E-mail', 'Note', 'Statut', 'Membre depuis'], ...E().membres.filter((m) => m.role === 'membre').map((m) => [m.prenom, m.nom, m.tel, m.telVerifie ? 'oui' : 'non', m.mail, m.note, m.statut, m.depuis])],
  };
  const telecharger = (nom) => {
    const rows = CSV[nom](), csv = '﻿' + rows.map((r) => r.map((x) => `"${String(x ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })), download: `zem-${nom}-${new Date().toISOString().slice(0, 10)}.csv` });
    a.click(); URL.revokeObjectURL(a.href); toast(`${rows.length - 1} ligne${rows.length > 2 ? 's' : ''} exportée${rows.length > 2 ? 's' : ''}.`);
  };

  // ---------- équipe : qui a accès au tableau de bord, avec quel rôle ----------
  const equipe = () => {
    const moi = ZEM.adminMoi(), l = ZEM.EQUIPE(), RO = ZEM.ROLES_EQUIPE;
    const ST = { actif: ['Actif', 'e-vert'], invite: ['Pas encore venu·e', 'e-jaune'], suspendu: ['Suspendu', 'e-rouge'] };
    const date = (iso) => iso.split('-').reverse().join('/');
    return cadre('equipe', 'Équipe et accès', `${l.length} personne${l.length > 1 ? 's' : ''} ont accès au tableau de bord · chacun se connecte avec son adresse e-mail`, `
      <div class="outils"><button class="btn btn--orange" type="button" data-inviter>${ico('plus')}Donner l’accès à quelqu’un</button></div>
      <div class="roles-equipe">${Object.entries(RO).map(([k, r]) => `<div class="carte carte--pad"><b>${r.lib}</b><small>${r.desc}</small><span class="etiquette e-gris">${l.filter((x) => x.role === k).length}</span></div>`).join('')}</div>
      <div class="carte tableau-defile"><table class="tableau"><thead><tr><th>Personne</th><th>Rôle</th><th>Statut</th><th>Dernière connexion</th><th>Ajoutée</th><th></th></tr></thead><tbody>
      ${l.map((x) => `<tr><td><div style="display:flex;gap:10px;align-items:center"><span class="avatar" style="background:var(--teinte-orange)">${esc(x.nom.split(' ').map((m) => m[0]).join('').slice(0, 2))}</span><span><b>${esc(x.nom)}</b>${x.id === moi.id ? ' <span class="etiquette e-nuit">vous</span>' : ''}<br><span class="ligne__sous">${esc(x.mail)}</span></span></div></td>
        <td><select class="saisie select-role" data-role="${x.id}" ${x.id === moi.id ? 'disabled title="Vous ne pouvez pas changer votre propre rôle"' : ''}>${Object.entries(RO).map(([k, r]) => `<option value="${k}" ${x.role === k ? 'selected' : ''}>${r.lib}</option>`).join('')}</select></td>
        <td>${etiquette(...ST[x.statut])}${x.role === 'zone' ? `<br><span class="ligne__sous">Zone : ${esc(x.zone || 'Littoral')}</span>` : ''}</td>
        <td>${x.derniere ? new Date(x.derniere).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '<span class="ligne__sous">Jamais</span>'}</td>
        <td>${date(x.ajoute)}${x.par ? `<br><span class="ligne__sous">par ${esc(x.par)}</span>` : ''}</td>
        <td>${x.id === moi.id || x.mail === ZEM.MAIL_PRINCIPAL ? (x.mail === ZEM.MAIL_PRINCIPAL ? '<span class="etiquette e-orange">Adresse principale</span>' : '') : `<div class="btns-equipe">${x.statut === 'invite' ? '' : ''}
          <button class="btn btn--clair btn--petit" type="button" data-susp-eq="${x.id}" data-oui="${x.statut === 'suspendu' ? 0 : 1}">${x.statut === 'suspendu' ? 'Réactiver' : 'Suspendre'}</button>
          <button class="btn btn--rouge btn--petit" type="button" data-retirer="${x.id}">Retirer l’accès</button></div>`}</td></tr>`).join('')}
      </tbody></table></div>
      <div class="encadre encadre--info">${ico('info')}<span>Chaque personne de l’équipe se connecte à l’application avec son adresse, puis ouvre le tableau de bord depuis son profil. Seule l’adresse principale (${esc(ZEM.MAIL_PRINCIPAL)}) ouvre directement le tableau de bord.</span></div>`);
  };
  const inviter = () => feuille(`<h3>Donner l’accès</h3><p class="sous-titre" style="margin-bottom:14px">La personne se connecte à l’application avec cette adresse : « Espace administration » apparaît dans son profil.</p>
    <form class="champs-feuille" novalidate>
      <label class="champ"><span>Nom et prénom</span><input class="saisie" name="nom" placeholder="Ex. : Codjo ZANNOU"></label>
      <label class="champ"><span>Adresse e-mail</span><input class="saisie" name="mail" type="email" placeholder="prenom@zem.bj"></label>
      <div class="champ"><span>Rôle</span><div class="options">${Object.entries(ZEM.ROLES_EQUIPE).map(([k, r], i) => `<label class="option"><input type="radio" name="role" value="${k}" ${k === 'support' ? 'checked' : ''}><span class="pastille">${ico(k === 'admin' ? 'bouclier' : k === 'gestion' ? 'tableau' : k === 'zone' ? 'pin' : 'message')}</span><span class="option__corps"><span><b>${r.lib}</b><small>${r.desc}</small></span></span></label>`).join('')}</div></div>
      <label class="champ"><span>Zone, si gestionnaire de zone</span><select class="saisie" name="zone">${Object.keys(ZEM.ZONES).map((z) => `<option>${z}</option>`).join('')}</select></label>
      <p class="erreur" data-err hidden></p>
      <div class="btns"><button class="btn btn--clair" type="button" data-fermer>Annuler</button><button class="btn btn--nuit" type="submit">Donner l’accès</button></div>
    </form>`, {
    onOuvre: (f, fermer) => f.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault(); const fo = e.target, err = f.querySelector('[data-err]');
      if (fo.nom.value.trim().length < 3) { err.hidden = false; err.textContent = 'Indiquez le nom de la personne.'; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fo.mail.value.trim())) { err.hidden = false; err.textContent = 'Adresse e-mail invalide.'; return; }
      const r = ZEM.equipe.ajouter({ nom: fo.nom.value, mail: fo.mail.value, role: fo.role.value, zone: fo.zone.value });
      if (r.erreur) { err.hidden = false; err.textContent = 'Cette adresse a déjà accès au tableau de bord.'; return; }
      fermer(); invitationEnvoyee(r.membre);
    }),
  });
  const invitationEnvoyee = (x) => feuille(`<div class="coche-ok" style="margin:6px auto 14px">${ico('coche')}</div><h3 style="text-align:center">Accès donné</h3>
    <p class="sous-titre" style="text-align:center">${esc(x.nom)} est prévenu·e à <b>${esc(x.mail)}</b>. En se connectant à l’application avec cette adresse, ${esc(x.nom.split(' ')[0])} verra « Espace administration » dans son profil.</p>
    <p class="aide" style="text-align:center">Démonstration : aucun e-mail réel n’est envoyé.</p>
    <button class="btn btn--nuit btn--plein" type="button" data-fermer style="margin-top:12px">Compris</button>`, { onOuvre: () => APP.rendre() });

  const ECRANS = { equipe, statistiques, '': tableau, utilisateurs, identites, membre, gares, tarifs, trajets, trajet: trajetFiche, transactions, annulations, reclamations, reclamation: reclamationFiche, annonces, parametres, journal };
  const PARENT = { membre: 'utilisateurs', trajet: 'trajets', reclamation: 'reclamations' };
  const rendre = (sous, p, id) => (!ZEM.peutVoir(ZEM.adminMoi(), PARENT[sous] || sous) ? { redirige: '#/admin', html: '' } : { html: (ECRANS[sous] || tableau)(p, id), nav: false, admin: true,
    apres: (el) => {
      el.querySelectorAll('.tableau').forEach((t) => { const tete = [...t.querySelectorAll('thead th')].map((th) => th.textContent.trim());
        t.querySelectorAll('tbody tr').forEach((tr) => [...tr.children].forEach((td, i) => { if (tete[i]) td.dataset.l = tete[i]; })); });
      el.querySelector('.admin-menu [aria-current="page"]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
      el.querySelectorAll('[data-admin-sortie]').forEach((b) => b.addEventListener('click', () => { const membre = !!ZEM.moi(); ZEM.adminDeconnecter(); location.replace(membre ? '#/profil' : '#/connexion?sortie=1'); }));
      const champ = el.querySelector('[data-recherche]');
      if (champ) {
        let fu = '';
        const sa = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
        const filtrer = () => {
          const q = sa(champ.value.trim()); let n = 0;
          el.querySelectorAll('tr[data-u]').forEach((tr) => {
            const ok = (!q || sa(tr.dataset.cherche).includes(q) || tr.dataset.cherche.includes(q.replace(/\s/g, '')))
              && (!fu || (fu === 'equipe' ? tr.dataset.equipe === '1' : fu === 'nonverif' ? tr.dataset.verif === '0' : fu === 'signale' ? tr.dataset.sig !== '0' : tr.dataset.statut === 'suspendu'));
            tr.hidden = !ok; if (ok) n++;
          });
          el.querySelector('[data-compte-u]').textContent = `${n} membre${n > 1 ? 's' : ''} affiché${n > 1 ? 's' : ''}`;
          el.querySelector('[data-vide-u]').hidden = n > 0; el.querySelector('[data-q-u]').textContent = champ.value;
          history.replaceState(null, '', `#/admin/utilisateurs${champ.value ? `?q=${encodeURIComponent(champ.value)}` : ''}`);
        };
        champ.addEventListener('input', filtrer);
        el.querySelector('[data-filtre-u]').addEventListener('click', (e) => { const b = e.target.closest('[data-fu]'); if (!b) return; fu = b.dataset.fu; el.querySelectorAll('[data-fu]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); filtrer(); });
        filtrer();
        // sélection pour ajouter à l'équipe
        const sel = () => [...el.querySelectorAll('[data-sel]:checked')].filter((c) => !c.closest('tr').hidden).map((c) => c.dataset.sel);
        const majSel = () => { const n = sel().length, b = el.querySelector('[data-barre-sel]'); if (!b) return; b.hidden = !n; el.querySelector('[data-nb-sel]').textContent = `${n} sélectionné${n > 1 ? 's' : ''}`; el.querySelectorAll('tr[data-u]').forEach((tr) => tr.classList.toggle('choisi', !!tr.querySelector('[data-sel]:checked'))); };
        el.querySelector('.tableau').addEventListener('change', (e) => { if (e.target.matches('[data-sel]')) majSel(); if (e.target.matches('[data-tout-sel]')) { el.querySelectorAll('tr[data-u]:not([hidden]) [data-sel]').forEach((c) => { c.checked = e.target.checked; }); majSel(); } });
        el.querySelector('[data-ajouter-sel]')?.addEventListener('click', () => ajouterEquipe(sel()));
        el.querySelector('[data-vider-sel]')?.addEventListener('click', () => { el.querySelectorAll('[data-sel], [data-tout-sel]').forEach((c) => { c.checked = false; }); majSel(); });
        el.querySelectorAll('[data-ajouter]').forEach((b) => b.addEventListener('click', () => ajouterEquipe([b.dataset.ajouter])));
        champ.focus({ preventScroll: true }); champ.setSelectionRange(champ.value.length, champ.value.length);
      }
      el.querySelector('[data-quitter]')?.addEventListener('click', () => ZEM.connecterDemo('u-moi'));
      el.querySelectorAll('[data-mon-compte], .admin-barre__av').forEach((b) => b.addEventListener('click', () => {
        const moi = ZEM.adminMoi();
        feuille(`<h3>Mon compte</h3><p class="sous-titre" style="margin-bottom:14px">${esc(moi.mail)} · ${esc(ZEM.ROLES_EQUIPE[moi.role].lib)}</p>
          <form class="champs-feuille" novalidate><label class="champ"><span>Nom et prénom affichés</span><input class="saisie" name="nom" value="${esc(moi.nom)}"></label>
          <p class="erreur" data-err hidden></p><div class="btns"><button class="btn btn--clair" type="button" data-fermer>Annuler</button><button class="btn btn--nuit" type="submit">Enregistrer</button></div></form>`, {
          onOuvre: (f, fermer) => f.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const n = e.target.nom.value.trim(); if (n.length < 3) { const er = f.querySelector('[data-err]'); er.hidden = false; er.textContent = 'Indiquez votre nom.'; return; } ZEM.equipe.renommer(moi.id, n); fermer(); toast('Nom enregistré.'); APP.rendre(); }),
        });
      }));
      // ---------- toutes les actions de gestion ----------
      const conf = (titre, texte, bouton, cls, ok) => feuille(`<h3>${titre}</h3><p class="sous-titre" style="margin-bottom:16px">${texte}</p><div class="btns"><button class="btn btn--clair" data-fermer>Annuler</button><button class="btn ${cls}" data-ok>${bouton}</button></div>`, { onOuvre: (f, fermer) => f.querySelector('[data-ok]').addEventListener('click', () => { fermer(); ok(); }) });
      // une seule écoute pour toute l'administration (le conteneur reste le même d'un écran à l'autre)
      if (!el.__gestion) el.__gestion = true, el.addEventListener('click', (e) => {
        if (!document.body.classList.contains('admin')) return;
        const b = e.target.closest('button[data-susp], [data-id-ok], [data-id-ko], [data-gare], [data-nouvelle-gare], [data-confirmer], [data-dest-edit], [data-message], [data-verifier], [data-modifier-membre], [data-supprimer-membre], [data-annuler-trajet], [data-terminer-trajet], [data-verser], [data-rembourser], [data-resoudre], [data-export]');
        if (!b) return;
        const d = b.dataset;
        if (d.susp) {
          const m = ZEM.membre(d.susp);
          if (d.oui === '1') return motifFeuille(`Bloquer le compte de ${esc(m.prenom)} ?`, 'Ses trajets à venir sont annulés et ses passagers prévenus. Il ne peut plus se connecter.', 'Bloquer le compte', 'btn--rouge', (motif) => { ZEM.admin.suspendre(m.id, true, motif); toast('Compte suspendu.'); APP.rendre(); }, d.motifDefaut || '');
          ZEM.admin.suspendre(m.id, false); toast('Compte réactivé.'); return APP.rendre();
        }
        if (d.gare) return editerGare(ZEM.gare(d.gare));
        if ('nouvelleGare' in d) return editerGare(null);
        if (d.confirmer) { ZEM.admin.confirmerGare(d.confirmer); toast('Informations confirmées.'); return APP.rendre(); }
        if (d.destEdit) { const [gid, i] = d.destEdit.split('|'); return editerDestination(ZEM.gare(gid), +i); }
        if (d.message) return messageFeuille(d.message, `Écrire à ${esc(ZEM.nomDe(d.message))}`);
        if (d.idOk) { ZEM.admin.identite(d.idOk, true); toast('Identité validée.'); return APP.rendre(); }
        if (d.idKo) return motifFeuille('Refuser cette pièce ?', 'Le membre est prévenu et peut en envoyer une nouvelle depuis son profil.', 'Refuser', 'btn--rouge', (motif) => { ZEM.admin.identite(d.idKo, false, motif); toast('Pièce refusée.'); APP.rendre(); });
        if (d.verifier) { ZEM.admin.verifierTel(d.verifier); toast('Téléphone marqué vérifié.'); return APP.rendre(); }
        if (d.modifierMembre) return modifierMembre(ZEM.membre(d.modifierMembre));
        if (d.supprimerMembre) return conf('Supprimer ce compte ?', 'Le nom, le téléphone et l’e-mail sont effacés, ses trajets à venir annulés. L’historique des paiements est gardé. C’est définitif.', 'Supprimer le compte', 'btn--rouge', () => { ZEM.admin.supprimerMembre(d.supprimerMembre); toast('Compte supprimé.'); location.hash = '#/admin/utilisateurs'; });
        if (d.annulerTrajet) return motifFeuille('Annuler ce trajet ?', 'Les passagers sont prévenus et remboursés s’ils ont payé. L’organisateur reçoit le motif.', 'Annuler le trajet', 'btn--rouge', (motif) => { ZEM.admin.annulerTrajet(d.annulerTrajet, motif); toast('Trajet annulé, passagers prévenus.'); APP.rendre(); });
        if (d.terminerTrajet) return conf('Marquer le trajet terminé ?', 'Les contributions gardées sont versées à l’organisateur et les passagers peuvent donner leur avis.', 'Marquer terminé', 'btn--vert', () => { ZEM.admin.terminerTrajet(d.terminerTrajet); toast('Trajet terminé, paiements versés.'); APP.rendre(); });
        if (d.verser) { const x = ZEM.E.transactions.find((y) => y.id === d.verser); return conf(`Verser ${F(x.montant)} ?`, `À ${esc(ZEM.nomDe(x.beneficiaire))}, sans attendre la fin du trajet. À faire seulement si le trajet a bien eu lieu.`, 'Verser', 'btn--vert', () => { ZEM.admin.verser(x.id); toast('Versement effectué.'); APP.rendre(); }); }
        if (d.rembourser) { const x = ZEM.E.transactions.find((y) => y.id === d.rembourser); return conf(`Rembourser ${F(x.montant + x.commission)} ?`, `À ${esc(ZEM.nomDe(x.payeur))}, commission comprise.`, 'Rembourser', 'btn--nuit', () => { ZEM.admin.rembourser(x.id); toast('Remboursement effectué.'); APP.rendre(); }); }
        if (d.resoudre) { ZEM.admin.statutSignalement(d.resoudre, 'resolu'); toast('Réclamation résolue.'); location.hash = '#/admin/reclamations'; return; }
        if (d.export) return telecharger(d.export);
      });
      el.querySelector('[data-sig]')?.addEventListener('change', (e) => { ZEM.admin.statutSignalement(e.target.dataset.sig, e.target.value); toast('Statut mis à jour.'); APP.rendre(); });
      el.querySelectorAll('[data-t]').forEach((i) => i.addEventListener('change', () => { const [gid, k, j] = i.dataset.t.split('|'); const v = Math.max(0, +i.value || 0); ZEM.admin.majTarif(gid, +k, +j, v); toast('Tarif enregistré.'); }));
      // filtre texte des tableaux (gares, tarifs, trajets, paiements, annulations, réclamations, journal)
      const ft = el.querySelector('[data-filtre-texte]');
      if (ft) { const sa2 = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); const go = () => { const q = sa2(ft.value.trim()); let n = 0; el.querySelectorAll('tr[data-cherche]').forEach((tr) => { const ok = !q || tr.dataset.cherche.includes(q); tr.hidden = !ok; if (ok) n++; }); const v = el.querySelector('[data-vide-filtre]'); if (v) v.hidden = n > 0; }; ft.addEventListener('input', go); go(); }
      // réponse à une réclamation
      el.querySelector('[data-repondre]')?.addEventListener('submit', (e) => { e.preventDefault(); const t = e.target.t.value.trim(); if (t.length < 4) { const er = e.target.querySelector('[data-err]'); er.hidden = false; er.textContent = 'Écrivez votre réponse.'; return; } const sid = location.hash.split('/').pop(); ZEM.admin.repondre(sid, t); toast('Réponse envoyée au membre.'); APP.rendre(); });
      // annonce
      const fa = el.querySelector('[data-annonce]');
      if (fa) {
        fa.t.addEventListener('input', () => { el.querySelector('[data-compteur]').textContent = `${fa.t.value.length} / 240`; });
        fa.addEventListener('submit', (e) => { e.preventDefault(); const t = fa.t.value.trim(); if (t.length < 8) { const er = fa.querySelector('[data-err]'); er.hidden = false; er.textContent = 'Écrivez votre annonce (8 caractères au moins).'; return; }
          conf('Envoyer l’annonce ?', `« ${esc(t)} » ${fa.ville.value ? `aux membres liés à ${esc(fa.ville.value)}` : 'à tous les membres'}.`, 'Envoyer', 'btn--orange', () => { const n = ZEM.admin.annoncer({ texte: t, ville: fa.ville.value }); toast(`Annonce envoyée à ${n} membre${n > 1 ? 's' : ''}.`); APP.rendre(); }); });
      }
      // paramètres
      el.querySelector('[data-params]')?.addEventListener('submit', (e) => {
        e.preventDefault(); const x = e.target, er = x.querySelector('[data-err]'), v = (k) => +x[k].value;
        const champs = { commission: v('commission') / 100, commissionEspeces: x.commissionEspeces.checked, annulationGratuiteH: v('annulationGratuiteH'), retenueAnnulationTardive: v('retenueAnnulationTardive') / 100, expirationDemandeH: v('expirationDemandeH'), litigeH: v('litigeH'), placesMax: v('placesMax'), contributionMax: v('contributionMax') };
        if (champs.commission < 0 || champs.commission > 0.3) { er.hidden = false; er.textContent = 'La commission doit être entre 0 et 30 %.'; return; }
        if (champs.retenueAnnulationTardive < 0 || champs.retenueAnnulationTardive > 1) { er.hidden = false; er.textContent = 'La retenue doit être entre 0 et 100 %.'; return; }
        if (!champs.placesMax || champs.placesMax < 1 || !champs.contributionMax || champs.contributionMax < 500) { er.hidden = false; er.textContent = 'Vérifiez les places et la contribution maximum.'; return; }
        ZEM.admin.majRegles(champs); toast('Règles enregistrées : elles s’appliquent tout de suite dans l’application.'); APP.rendre();
      });
      // équipe et accès
      const refus = { soi: 'Vous ne pouvez pas faire ça sur votre propre compte.', dernier: 'Il faut garder au moins un administrateur actif.' };
      el.querySelector('[data-inviter]')?.addEventListener('click', inviter);
      el.querySelectorAll('[data-role]').forEach((s) => s.addEventListener('change', () => { const r = ZEM.equipe.role(s.dataset.role, s.value); if (r.erreur) { toast(refus[r.erreur], 'alerte'); APP.rendre(); return; } toast(`Rôle changé : ${ZEM.ROLES_EQUIPE[s.value].lib}.`); APP.rendre(); }));
      el.querySelectorAll('[data-susp-eq]').forEach((b) => b.addEventListener('click', () => { const r = ZEM.equipe.suspendre(b.dataset.suspEq, b.dataset.oui === '1'); if (r.erreur) return toast(refus[r.erreur], 'alerte'); toast(b.dataset.oui === '1' ? 'Accès suspendu.' : 'Accès réactivé.'); APP.rendre(); }));
      el.querySelectorAll('[data-renvoyer]').forEach((b) => b.addEventListener('click', () => invitationEnvoyee(ZEM.equipe.renvoyer(b.dataset.renvoyer))));
      el.querySelectorAll('[data-retirer]').forEach((b) => b.addEventListener('click', () => {
        const x = ZEM.EQUIPE().find((y) => y.id === b.dataset.retirer);
        feuille(`<h3>Retirer l’accès ?</h3><p class="sous-titre" style="margin-bottom:16px">${esc(x.nom)} (${esc(x.mail)}) ne pourra plus se connecter au tableau de bord. Son compte membre de l’application, s’il en a un, n’est pas touché.</p>
          <div class="btns"><button class="btn btn--clair" data-fermer>Garder</button><button class="btn btn--rouge" data-ok>Retirer l’accès</button></div>`, {
          onOuvre: (f, fermer) => f.querySelector('[data-ok]').addEventListener('click', () => { const r = ZEM.equipe.retirer(x.id); fermer(); if (r.erreur) return toast(refus[r.erreur], 'alerte'); toast('Accès retiré.'); APP.rendre(); }),
        });
      }));
    } });
  // ---------- connexion de l'équipe (à part de celle des membres) ----------
  const connexion = (p) => {
    // un aperçu vivant de ce qui attend l'équipe, tiré des données
    const membres = E().membres.filter((m) => m.role === 'membre').length;
    const actifs = E().trajets.filter((t) => ['publie', 'complet', 'confirme'].includes(t.statut)).length;
    const ouverts = E().signalements.filter((x) => x.statut !== 'resolu').length;
    const aConfirmer = E().gares.filter((g) => !g.confirme).length;
    return { titre: 'Connexion', html: `
    <div class="adm-onb">
      <div class="adm-onb__carte">
        <div class="adm-onb__haut"><span class="adm-onb__puce">${ico('bouclier')}Administration ZEM 2.0</span><a href="../">Retour au site</a></div>
        <div class="adm-onb__texte"><h1>L’espace<br>de l’équipe.</h1>
          <p>${ouverts ? `${ouverts} réclamation${ouverts > 1 ? 's' : ''} et ${aConfirmer} gare${aConfirmer > 1 ? 's' : ''} attendent l’équipe.` : 'Membres, gares, trajets et paiements : tout se gère ici.'}</p></div>
        <div class="adm-onb__illus"><img src="illustrations/signalement.webp" alt=""></div>
      </div>
      <div class="adm-onb__bande">
        <form novalidate data-cnx>
          ${p.get('sortie') ? `<p class="adm-cnx__info">${ico('coche')}Vous êtes bien déconnecté.</p>` : ''}
          <label class="adm-champ"><span>E-mail professionnel</span><span class="adm-saisie"><input name="mail" type="email" autocomplete="username" placeholder="prenom@zem.bj" required></span></label>
          <label class="adm-champ"><span class="adm-champ__tete">Mot de passe<button type="button" class="adm-oubli" data-oubli>Oublié ?</button></span>
            <span class="adm-saisie"><input name="mdp" type="password" autocomplete="current-password" placeholder="••••••••" required><button type="button" data-voir aria-label="Afficher le mot de passe">${ico('oeil')}</button></span></label>
          <p class="adm-maj" data-maj hidden>${ico('alerte')}Majuscules activées</p>
          <p class="adm-aide" data-aide hidden>Le mot de passe est réinitialisé par l’administrateur principal : écrivez à un administrateur de l’équipe.</p>
          <p class="erreur" data-err role="alert" hidden></p>
          <button class="adm-go" type="submit"><span class="adm-go__roue" aria-hidden="true"></span><span data-go>Se connecter</span><span class="adm-go__rond">${ico('fleche')}</span></button>
          <button class="adm-demo" type="button" data-demo>Explorer avec le compte de démonstration</button>
        </form>
      </div>
    </div>`,
    apres: (el) => {
      const f = el.querySelector('[data-cnx]'), err = el.querySelector('[data-err]'), go = f.querySelector('.adm-go');
      if (p.get('mail')) { f.mail.value = p.get('mail'); f.mdp.focus(); } else f.mail.focus();
      el.querySelector('[data-voir]').addEventListener('click', (e) => { const v = f.mdp.type === 'password'; f.mdp.type = v ? 'text' : 'password'; e.currentTarget.setAttribute('aria-label', v ? 'Masquer le mot de passe' : 'Afficher le mot de passe'); e.currentTarget.classList.toggle('actif', v); });
      el.querySelector('[data-oubli]').addEventListener('click', () => { const a = el.querySelector('[data-aide]'); a.hidden = !a.hidden; });
      el.querySelector('[data-demo]').addEventListener('click', () => { f.mail.value = 'emma@zem.bj'; f.mdp.value = 'Zem2026'; f.mdp.focus(); });
      f.mdp.addEventListener('keyup', (e) => { el.querySelector('[data-maj]').hidden = !e.getModifierState?.('CapsLock'); });
      f.addEventListener('submit', (e) => {
        e.preventDefault(); err.hidden = true; f.querySelectorAll('.adm-saisie').forEach((x) => x.classList.remove('ko'));
        const mail = f.mail.value.trim(), mdp = f.mdp.value;
        const ko = (champ, txt) => { err.textContent = txt; err.hidden = false; champ.closest('.adm-saisie').classList.add('ko'); champ.focus(); };
        if (!mail) return ko(f.mail, 'Indiquez votre e-mail professionnel.');
        if (!mdp) return ko(f.mdp, 'Indiquez votre mot de passe.');
        go.classList.add('charge'); go.disabled = true; el.querySelector('[data-go]').textContent = 'Vérification…';
        setTimeout(() => {
          const r = ZEM.adminConnecter(mail, mdp);
          if (r.ok) { el.querySelector('[data-go]').textContent = `Bienvenue, ${r.admin.nom.split(' ')[0]}`; go.classList.add('ok'); setTimeout(() => location.replace(p.get('suite') || '#/admin'), 450); return; }
          go.classList.remove('charge'); go.disabled = false; el.querySelector('[data-go]').textContent = 'Se connecter';
          if (r.erreur === 'suspendu') { err.textContent = 'Votre accès au tableau de bord est suspendu. Contactez un administrateur.'; err.hidden = false; return; }
          if (r.erreur === 'bloque') { err.textContent = `Trop d’essais. Réessayez dans ${r.minutes} minute${r.minutes > 1 ? 's' : ''}.`; err.hidden = false; return; }
          const reste = `${r.restants} essai${r.restants > 1 ? 's' : ''} restant${r.restants > 1 ? 's' : ''}.`;
          r.erreur === 'mail' ? ko(f.mail, `Aucun compte de l’équipe avec cet e-mail. ${reste}`) : ko(f.mdp, `Mot de passe incorrect. ${reste}`);
        }, 600);
      });
    } };
  };

  return { connexion, rendre };
})();
