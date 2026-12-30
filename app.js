/* =====================================================================
   Mon espace GBH — V3 du 12/12/2026 (nouveau classeur GBH : notes de frais, congés et heures dans une seule base)
   V3.24 du 29/12/2026 : aide en ukrainien (ua.js) : traduction sous le français pour un salarié qui apprend la langue.
   V3.23 du 29/12/2026 : tablette de l'atelier en MODE TEST : bouton « Scanner avec l'appareil photo » pour essayer sans douchette.
   V3.22 du 29/12/2026 : texte surligné des notes de service affiché.
   V3.21 du 29/12/2026 : notes de service : la note à signer s'ouvre et bloque l'appli (sauf arrêt maladie et pointage) jusqu'à la signature
     ou au refus ; tuile et liste « Notes de service » ; tablette de l'atelier (#tab=…) : le badge ouvre l'espace du salarié, fermé après 2 min.
   V3.20 du 29/12/2026 : note de frais « Restaurant » : midi ou soir ; le midi, collègues présents (panier et ticket retirés ce jour-là).
   V3.19 du 29/12/2026 : cartes à l'ouverture avec le prénom (anniversaire, vœux de janvier, bienvenue) sur le fond de la société, une fois chacune.
   V3.15 du 23/12/2026 : « Pointer un chantier » pour les salariés « Chantier » (productifs) : scan du QR code de la fiche de tâche
                          Gerexia (appareil photo, ou code tapé), « J'ai fini », relevé du soir (pause du midi habituelle retirée,
                          corrigeable) envoyé à Gerexia « à valider » ; « J'ai fini » oublié : heure de départ demandée à l'ouverture.
   V3.14 du 23/12/2026 : congés validés en deux temps (ex. AUSTRAL : Aymen puis Emmanuel) : « Mes demandes » montre l'étape en cours.
   V3.13 du 22/12/2026 : ouverture plus rapide (« Mes heures » demandé en même temps que l'accueil, sans attendre sa réponse) ;
                          envois longs (note, frais avec photo, ticket, arrêt, congés, acompte, profil…) : fenêtre bloquante avec barre et pourcentage,
                          l'écran se libère quand c'est fini ; congés : le formulaire s'ouvre avec « Nouvelle demande de congés ».
   V3.12 du 18/12/2026 : demande d'acompte sur salaire (tuile, écran, liste de mes demandes).
   V3.11 du 18/12/2026 : congés restants — les jours « sans solde » d'une demande (saisis au classeur) ne sont pas retirés et sont indiqués.
   V3.10 du 18/12/2026 : actualiser la page (ou la tirer vers le bas) garde l'écran où l'on était au lieu de revenir au menu principal.
   - Accueil : boutons selon les cases cochées du salarié (onglet « Salariés » des notes de frais).
   - Mes heures : journée pré-remplie (horaire habituel) à confirmer d'un geste, ou à corriger au quart d'heure ;
     chantier(s) tapés à la main (l'appli retient les derniers) ; panier / ticket restaurant si le salarié y a droit ;
     un mot pour le bureau. Serveur : outil « Déclaration des heures » V2 (lien signé donné par les notes de frais).
   - Arrêt maladie : photo(s) + dates obligatoires → PDF au directeur, à la secrétaire et à Virginia ; aucune copie gardée.
   - Congés : même écran que l'appli test (V9.6).
   - Profil : e-mail. Note de frais et carte : ouvrent l'appli actuelle (en attendant la migration).
   - Sans réseau : heures et congés gardés sur le téléphone, envoyés au retour du réseau (jeton = jamais de doublon).
   - config.js « simulation: true » = MODE TEST : tout est contrôlé, rien n'est enregistré ni envoyé.
   V3.16 (26/12/2026) — réglages PAR TÉLÉPHONE, à ajouter à la fin du lien : #test=1 (mode test sur ce téléphone seulement) / #test=0,
     #serveur=nouveau (ce téléphone utilise le nouveau serveur, base Firestore) / #serveur=ancien ; bandeau orange + « Quitter ».
     Écran « Mise à jour en cours » (barre) quand une nouvelle version arrive, puis « Appli à jour ». Villes des chantiers
     cherchées directement par le téléphone (plus rapide) ; ville enregistrée en arrière-plan.
   V3.18 (28/12/2026) — « Pointer un chantier » : la liste « Aujourd'hui » affiche la durée SANS la pause du midi (comme le relevé
   et Gerexia), avec la mention « pause retirée ».
   V3.17 (28/12/2026) — congés d'UN SEUL jour (Du = Au) : une seule liste « Ce jour-là » (journée entière / matin seulement /
     après-midi seulement) au lieu de « Premier jour » et « Dernier jour ». Même envoi au serveur qu'avant.
   ===================================================================== */
window.APP_VERSION = "3.24";   // doit être égal au numéro « ?v= » de index.html
(function () {
  "use strict";
  // adresse du serveur pas encore collée dans config.js : message clair au lieu de « Pas de réseau »
  var CFG = window.CONFIG || {}, API = /^https:\/\//.test(CFG.api || "") ? CFG.api : "", VERSION = CFG.version || "", SIMULATION = CFG.simulation === true;
  function $(id) { return document.getElementById(id); }
  /* V3.16 — réglages de CE téléphone (#test=1/0, #serveur=nouveau/ancien), gardés sur le téléphone */
  var SERVEUR_NOUVEAU = /^https:\/\//.test(CFG.apiNouveau || "") ? CFG.apiNouveau : "https://europe-west9-gbh-outils.cloudfunctions.net/api", REGLAGE_NOUVEAU = "";
  (function () {
    var h = String(location.hash || ""), t = /[#&]test=([01])/.exec(h), sv = /[#&]serveur=(nouveau|ancien)/.exec(h);
    try {
      if (t) { if (t[1] === "1") { if (localStorage.getItem("modeTest") !== "1") REGLAGE_NOUVEAU = "test"; localStorage.setItem("modeTest", "1"); } else localStorage.removeItem("modeTest"); }
      if (sv) { if (sv[1] === "nouveau") { if (localStorage.getItem("serveur") !== "nouveau") REGLAGE_NOUVEAU = REGLAGE_NOUVEAU || "serveur"; localStorage.setItem("serveur", "nouveau"); } else localStorage.removeItem("serveur"); }
      if (localStorage.getItem("modeTest") === "1") SIMULATION = true;
      if (localStorage.getItem("serveur") === "nouveau") API = SERVEUR_NOUVEAU;
    } catch (e) {}
    if (t || sv) try { history.replaceState(history.state, "", location.pathname + location.search + h.replace(/[#&](test|serveur)=[a-z0-9]+/g, "").replace(/^&/, "#")); } catch (e) {}
  })();
  var TEST_TEL = (function () { try { return localStorage.getItem("modeTest") === "1"; } catch (e) { return false; } })(),
      NOUVEAU_TEL = (function () { try { return localStorage.getItem("serveur") === "nouveau"; } catch (e) { return false; } })();
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function msg(id, t, c) { $(id).textContent = t || ""; $(id).className = "note " + (c || ""); }
  function lire(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ecrire(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lireJson(k, def) { try { var v = JSON.parse(lire(k) || "null"); return v == null ? def : v; } catch (e) { return def; } }
  function nouveauJeton() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 12); }
  var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var INSTALLEE = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;

  /* ---------- clé personnelle ---------- */
  function cleDans(txt) { var m = /[?#&]k=([A-Za-z0-9_-]{20,})/.exec(String(txt || "")); return m ? m[1] : ""; }
  /* V3.21 — tablette de l'atelier : lien #tab=<jeton> gardé ; la clé du salarié (donnée par son badge) reste seulement dans l'onglet */
  var TAB = (function () { var m = /[#&]tab=([A-Za-z0-9]{10,})/.exec(String(location.hash || "")); if (m) { ecrire("tablette", m[1]); try { history.replaceState(null, "", location.pathname); } catch (e) {} } return lire("tablette") || ""; })();
  var CLE = TAB ? ((function () { try { return sessionStorage.getItem("tabCle") || ""; } catch (e) { return ""; } })()) : (cleDans(location.hash) || cleDans(location.search) || lire("cle") || "");
  if (CLE && !TAB) {
    ecrire("cle", CLE);
    if (IOS && !INSTALLEE && !cleDans(location.search)) {   // iPhone : l'icône reprend l'adresse affichée, on y laisse la clé
      try { history.replaceState(null, "", location.pathname + "?k=" + CLE + "#k=" + CLE); } catch (e) {}
      var man = $("manifeste"); if (man) man.parentNode.removeChild(man);
    }
  }
  window.addEventListener("hashchange", function () { var k = cleDans(location.hash); if (k && k !== CLE && !TAB) { ecrire("cle", k); location.reload(); }
    if (/[#&](test|serveur)=/.test(location.hash)) location.reload(); });
  function K(n) { return n + "-" + CLE; }

  /* ---------- serveurs ---------- */
  function poster(url, corps) {
    return fetch(url, {method: "POST", headers: {"Content-Type": "text/plain;charset=utf-8"}, redirect: "follow", body: JSON.stringify(corps)})
      .then(function (r) { return r.json(); }, function () { var e = new Error("Pas de réseau."); e.reseau = true; throw e; })
      .then(function (r) { if (!r || !r.ok) throw new Error((r && r.err) || "Erreur du serveur."); return r.v; });
  }
  function api(action, d) { return poster(API, {a: action, k: CLE, d: d}); }                                   // notes de frais
  function apiH(action, d) {                                                                                     // outil des heures
    if (!ACC || !ACC.heures) return Promise.reject(new Error("« Mes heures » n'est pas ouvert pour votre profil."));
    return poster(ACC.heures.api, {a: action, ctx: ACC.heures.ctx, d: d});
  }

  /* ---------- écrans (le bouton « retour » du téléphone revient en arrière) ---------- */
  var ECRANS = ["ecran-cle", "accueil", "heures", "jour", "arret", "arret-ok", "conges", "profil", "carte", "ndf", "trajet", "frais", "acompte",
                "pointer", "pt-ville", "pt-depart", "pt-releve", "ns", "ns-sig", "ns-liste", "tab-scan"], ECRAN = "";   // V3.15 ; V3.21 : notes de service, tablette
  var PT_BLOQUE = false;   // V3.15 : « J'ai fini » oublié un jour précédent → seule la question de l'heure de départ (et l'arrêt maladie)
  var NSV = {a: [], total: 0, cur: null}, NS_BLOQUE = false;   // V3.21 : notes de service à signer (d'après le serveur, jamais d'après le téléphone)
  var NS_OK = ["ns", "ns-sig", "ns-liste", "accueil", "arret", "arret-ok", "pointer", "pt-ville", "pt-depart", "pt-releve", "ecran-cle", "tab-scan"];
  function montrer(id) {
    if (PT_BLOQUE && ["pt-depart", "pt-releve", "arret", "arret-ok", "ecran-cle"].indexOf(id) < 0) id = "pt-depart";
    else if (NS_BLOQUE && NS_OK.indexOf(id) < 0) { id = "ns"; if (!NSV.cur || NSV.cur.etat !== "a_signer") setTimeout(function () { chargerNs(NSV.a[0].id); }, 0); }   // V3.21
    ECRANS.forEach(function (e) { $(e).hidden = e !== id; });
    ECRAN = id; window.scrollTo(0, 0);
    if (id === "conges") setTimeout(tailleSig, 0);
  }
  function aller(id) {
    if (id === ECRAN) return;
    try { history.pushState({e: id}, ""); } catch (e) {}
    entrer(id); montrer(id);
  }
  function entrer(id) {
    if (id === "heures") { HS = SEM_LUNDI ? (HS && HS.lundi === SEM_LUNDI ? HS : cacheSem(SEM_LUNDI)) : HC; afficherHeures(); chargerHeures(SEM_LUNDI); }
    if (id === "arret") preparerArret();
    if (id === "conges") { $("cj-ok").hidden = true; fermerFormConges(); }
    if (id === "profil") preparerProfil();
    if (id === "carte") preparerCarte();
    if (id === "acompte") preparerAcompte();   // V3.12
    if (id === "ndf") { afficherNote(); chargerNdf(afficherNote); }
    if (id === "pointer") { afficherPt(); chargerPt(); if (TAB && CLE) setTimeout(function () { if ($("pt-taper") && !$("pt-taper").hidden) $("pt-taper").click(); }, 300); }   // V3.15 ; V3.21 : tablette → champ prêt pour la douchette
    if (id === "ns-liste") listeNs();   // V3.21
    if (id === "ns-sig") preparerSigNs();
  }
  window.addEventListener("popstate", function (ev) { if (ENVOI) { try { history.pushState({e: ECRAN}, ""); } catch (e) {} return; }   // V3.13 : pas de retour pendant un envoi
    if (CAM_POP) { var txt = CAM_POP; CAM_POP = null; if (typeof txt === "function") txt(); return; }   // V3.15 : appareil photo fermé par l'appli (QR lu, Annuler…)
    if (CAM) { fermerCamera(); if (ev.state && ev.state.e === ECRAN) return; }   // V3.15 : « retour » du téléphone ferme l'appareil photo
    if (FEUILLE) { fermerFeuille(); if (ev.state && ev.state.e === ECRAN) return; }
    if (ev.state && (ev.state.e === "pt-ville" || ev.state.e === "pt-releve") && !(ev.state.e === "pt-releve" ? PR : VILLE)) { entrer("pointer"); montrer("pointer"); return; }
    if (REVENIR_PT) { REVENIR_PT = false; if (!ev.state || ev.state.e !== "pointer") { try { history.replaceState({e: "pointer"}, ""); } catch (e) {} } entrer("pointer"); montrer("pointer"); return; }
    var id = (ev.state && ev.state.e) || "accueil"; if (id === "jour" && !EDIT) id = "heures"; if ((id === "trajet" || id === "frais") && !N) id = "ndf"; entrer(id); montrer(id); });
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-go],[data-retour],[data-accueil],[data-ext]");
    if (!b) return;
    if (b.hasAttribute("data-go")) aller(b.getAttribute("data-go"));
    else if (b.hasAttribute("data-retour")) history.back();
    else if (b.hasAttribute("data-accueil")) { try { history.replaceState({e: "accueil"}, ""); } catch (e) {} entrer("accueil"); montrer("accueil"); afficherAccueil(); }
    else if (b.hasAttribute("data-ext")) ouvrirAncienne();
  });
  function ouvrirAncienne() {
    if (!ACC || !ACC.ancienneAppli) return;
    if (navigator.onLine === false) { msg("acc-msg", "Pas de réseau : la note de frais et la carte s'ouvrent seulement avec du réseau.", "err"); return; }
    window.open(ACC.ancienneAppli, "_blank", "noopener");
  }

  /* ---------- réseau / installation ---------- */
  function majReseau() { $("horsligne").hidden = navigator.onLine !== false; }
  window.addEventListener("online", function () { majReseau(); actualiser(); viderFile(); });
  window.addEventListener("offline", majReseau);
  var INVITE = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); INVITE = e; montrerInstall(); });
  function montrerInstall() {
    if (INSTALLEE || lire("installPlusTard") === "1" || !CLE || !ACC) return;
    var t = $("installer-txt");
    if (IOS) t.innerHTML = "<b>Installer l'appli sur l'iPhone :</b> dans Safari, touchez <b>Partager</b> (le carré avec une flèche vers le haut), puis <b>« Sur l'écran d'accueil »</b>.";
    else if (INVITE) { t.innerHTML = "<b>Installez l'appli</b> sur votre téléphone : elle s'ouvrira d'un geste, même sans réseau."; $("installer-btn").hidden = false; }
    else t.innerHTML = "<b>Installer l'appli :</b> menu <b>⋮</b> du navigateur, puis <b>« Installer l'application »</b> ou <b>« Ajouter à l'écran d'accueil »</b>.";
    $("installer").hidden = false;
  }
  $("installer-btn").addEventListener("click", function () { if (!INVITE) return; INVITE.prompt(); INVITE.userChoice.then(function () { INVITE = null; $("installer").hidden = true; }); });
  $("installer-x").addEventListener("click", function () { ecrire("installPlusTard", "1"); $("installer").hidden = true; });
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").then(function (reg) { reg.update(); }).catch(function () {}); });
    // V3.2 : nouvelle version installée → l'écran se recharge une fois tout seul (plus besoin de fermer / rouvrir)
    var dejaControle = !!navigator.serviceWorker.controller, recharge = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () { if (dejaControle && !recharge) { recharge = true; ecranMaj(100); setTimeout(function () { location.reload(); }, 300); } });
    // V3.16 : nouvelle version en cours de téléchargement → écran « Mise à jour en cours » (barre) jusqu'au redémarrage
    navigator.serviceWorker.getRegistration && navigator.serviceWorker.getRegistration().then(function (reg) {
      if (reg) reg.addEventListener("updatefound", function () { if (navigator.serviceWorker.controller) ecranMaj(0); });
    }).catch(function () {});
  }

  /* ---------- V3.16 — MISE À JOUR EN COURS (barre), puis « Appli à jour » au redémarrage ---------- */
  var MAJ = null;
  function ecranMaj(p) {
    if (!MAJ) {
      var v = el("div", "envoi-voile"), bx = el("div", "envoi-boite"), ic = el("div", "ic"), barre = el("div", "envoi-barre"), i = el("i"), et = el("div", "envoi-etape"), lib = el("span", "", "Installation"), pc = el("span", "", "0 %");
      ic.style.color = "#1e6b4c"; ic.style.background = "#e1f0e8"; i.style.background = "#1e6b4c";
      ic.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"></path><path d="M21 3v6h-6"></path></svg>';
      bx.appendChild(ic); bx.appendChild(el("b", "", "Mise à jour en cours")); bx.appendChild(el("p", "", "Nouvelle version de l'appli"));
      barre.appendChild(i); bx.appendChild(barre); et.appendChild(lib); et.appendChild(pc); bx.appendChild(et);
      bx.appendChild(el("div", "envoi-garde", "Quelques secondes : l'appli redémarre toute seule.")); v.appendChild(bx); v.setAttribute("role", "alertdialog");
      document.body.appendChild(v); document.body.classList.add("envoi-on");
      MAJ = {v: v, i: i, pc: pc, p: 0, t: setInterval(function () { if (MAJ.p < 95) poserMaj(MAJ.p + Math.max(1, (95 - MAJ.p) / 12)); }, 200)};
      setTimeout(function () { if (MAJ && MAJ.p < 100) location.reload(); }, 20000);   // garde-fou : jamais bloqué plus de 20 s
    }
    if (p) poserMaj(p);
  }
  function poserMaj(p) { MAJ.p = Math.min(100, p); MAJ.i.style.width = Math.floor(MAJ.p) + "%"; MAJ.pc.textContent = Math.floor(MAJ.p) + " %"; }
  (function () {
    var vue = lire("versionVue");
    if (vue && vue !== window.APP_VERSION) setTimeout(function () { toastGlobal("✓ Appli à jour : V" + window.APP_VERSION, "#1e6b4c"); }, 400);
    ecrire("versionVue", window.APP_VERSION);
  })();
  function toastGlobal(t, couleur, enBas) {
    var o = el("div", "", t); o.setAttribute("role", "status");
    o.style.cssText = "position:fixed;left:16px;right:16px;" + (enBas ? "bottom:18px" : "top:calc(12px + env(safe-area-inset-top))") + ";z-index:120;background:" + couleur + ";color:#fff;border-radius:14px;padding:12px 14px;font-weight:700;font-size:15px;box-shadow:0 6px 20px rgba(0,0,0,.18);max-width:528px;margin:0 auto";
    document.body.appendChild(o); setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); }, 5000);
  }
  /* ---------- V3.16 — bandeau des réglages de ce téléphone (mode test, nouveau serveur) ---------- */
  function bandeauTel() {
    if (!TEST_TEL && !NOUVEAU_TEL) return;
    var b = el("div"); b.id = "bandeauTel";
    b.style.cssText = "position:sticky;top:0;z-index:60;background:#b45309;color:#fff;padding:9px 14px;display:flex;align-items:center;gap:10px;font-size:14px;line-height:1.3;box-shadow:0 2px 8px rgba(0,0,0,.2)";
    var tag = el("span", "", TEST_TEL ? "TEST" : "ESSAI"); tag.style.cssText = "font-weight:800;background:#fff;color:#b45309;border-radius:99px;padding:2px 9px;font-size:12px";
    var txt = el("span"); txt.style.flex = "1";
    txt.innerHTML = "<b>" + (TEST_TEL ? "Mode test sur ce téléphone" : "Nouveau serveur sur ce téléphone") + "</b><br>" +
      (TEST_TEL ? "Rien n'est enregistré ni envoyé." + (NOUVEAU_TEL ? " Nouveau serveur." : "") : "Vos actions sont enregistrées dans la nouvelle base.");
    var q = el("button", "", "Quitter"); q.type = "button"; q.style.cssText = "background:rgba(255,255,255,.18);color:#fff;border:1px solid rgba(255,255,255,.6);border-radius:10px;padding:7px 10px;font-weight:700;font-size:13px";
    q.addEventListener("click", function () { try { localStorage.removeItem("modeTest"); localStorage.removeItem("serveur"); } catch (e) {} ecrire("quitteTel", "1"); location.reload(); });
    b.appendChild(tag); b.appendChild(txt); b.appendChild(q); document.body.insertBefore(b, document.body.firstChild);
    if (REGLAGE_NOUVEAU) setTimeout(function () { toastGlobal(REGLAGE_NOUVEAU === "test" ? "Mode test activé sur ce téléphone uniquement. Les autres salariés utilisent l'appli normalement."
      : "Nouveau serveur activé sur ce téléphone uniquement. Les autres salariés restent sur l'ancien.", "#b45309", true); }, 300);
  }
  if (lire("quitteTel") === "1") { try { localStorage.removeItem("quitteTel"); } catch (e) {} setTimeout(function () { toastGlobal("Ce téléphone utilise de nouveau l'appli normale.", "#1e6b4c", true); }, 300); }

  /* ---------- V3.13 — ENVOI EN COURS : fenêtre bloquante, barre et pourcentage ----------
     Le serveur ne dit pas où il en est : la barre avance selon la durée habituelle de l'envoi (elle ralentit et attend à 95 %
     si c'est plus long), puis passe à 100 % à la réponse. Rien ne peut être touché pendant ce temps ; l'écran se libère à la fin. */
  var ENVOI = null;
  var ICO_ENVOI = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13"></path><path d="M22 2l-7 20-4-9-9-4 20-7z"></path></svg>';
  var ETAPES = {
    note: [[0, "Envoi des lignes"], [20, "Création du PDF"], [70, "Envoi du mail"]],
    pdf: [[0, "Lecture de la note"], [25, "Création du PDF"], [85, "Téléchargement"]],
    photo: [[0, "Envoi de la photo"], [55, "Enregistrement"]],
    mail: [[0, "Envoi des photos"], [35, "Création du PDF"], [75, "Envoi du mail"]],
    demande: [[0, "Envoi de la demande"], [40, "Création du PDF"], [75, "Envoi du mail"]],
    simple: [[0, "Envoi"], [60, "Enregistrement"]]
  };
  /** o : {titre, sous, duree (secondes habituelles), etapes (clé de ETAPES), couleur}. f : fonction qui lance l'envoi (promesse).
      Renvoie une promesse : réussite après la barre à 100 % et la fenêtre fermée, échec dès la fermeture de la fenêtre. */
  function envoiAvec(o, f) {
    var v = el("div", "envoi-voile"), bx = el("div", "envoi-boite"), ic = el("div", "ic"), barre = el("div", "envoi-barre"), i = el("i"), et = el("div", "envoi-etape"), lib = el("span"), pc = el("span");
    v.setAttribute("role", "alertdialog"); v.setAttribute("aria-live", "polite"); v.setAttribute("aria-label", o.titre);
    ic.innerHTML = ICO_ENVOI; if (o.couleur) { ic.style.color = o.couleur; i.style.background = o.couleur; }
    bx.appendChild(ic); bx.appendChild(el("b", "", o.titre)); if (o.sous) bx.appendChild(el("p", "", o.sous));
    barre.appendChild(i); bx.appendChild(barre); et.appendChild(lib); et.appendChild(pc); bx.appendChild(et);
    bx.appendChild(el("div", "envoi-garde", "Gardez l'appli ouverte jusqu'à la fin.")); v.appendChild(bx);
    document.body.appendChild(v); document.body.classList.add("envoi-on");
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
    var E = ETAPES[o.etapes] || ETAPES.simple, ecoule = 0, tau = Math.max(1, o.duree || 6) * 1000 / 2.3, fini = false;   // temps compté par l'horloge de la barre
    function poser(p) {
      p = Math.max(0, Math.min(100, Math.floor(p))); i.style.width = p + "%"; pc.textContent = p + " %";
      var t = E[0][1]; E.forEach(function (x) { if (p >= x[0]) t = x[1]; }); lib.textContent = p >= 100 ? "Terminé" : t;
    }
    function avance() { if (fini) return; ecoule += 150; poser(95 * (1 - Math.exp(-ecoule / tau))); }
    poser(0); var tm = setInterval(avance, 150);
    ENVOI = {v: v};
    function fermer() { clearInterval(tm); fini = true; if (v.parentNode) v.parentNode.removeChild(v); document.body.classList.remove("envoi-on"); ENVOI = null; }
    var pr; try { pr = Promise.resolve(f()); } catch (e) { pr = Promise.reject(e); }
    return pr.then(function (r) {
      fini = true; clearInterval(tm); poser(100); v.classList.add("fin");
      return new Promise(function (ok) { setTimeout(function () { fermer(); ok(r); }, 450); });
    }, function (e) { fermer(); throw e; });
  }

  /* ---------- dates ---------- */
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  function dUTC(s) { return new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10))); }
  function isoD(d) { return d.toISOString().slice(0, 10); }
  function ajout(s, n) { var d = dUTC(s); d.setUTCDate(d.getUTCDate() + n); return isoD(d); }
  function lundiDe(s) { var d = dUTC(s), w = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - w); return isoD(d); }
  function fr(s) { return s ? s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4) : ""; }
  function frCourt(s) { return s.slice(8, 10) + "/" + s.slice(5, 7); }
  function nomJour(s) { return JOURS[dUTC(s).getUTCDay()]; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function ajd() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }

  /* ---------- heures : affichage des nombres ---------- */
  function num(x) { var n = Number(String(x == null ? "" : x).replace(",", ".")); return isFinite(n) ? n : 0; }
  function hTxt(n) { return String(Math.round(n * 100) / 100).replace(".", ",") + " h"; }
  function hmTxt(n) { var h = Math.floor(n + 1e-9), m = Math.round((n - h) * 60); return h + " h" + (m ? " " + ("0" + m).slice(-2) : ""); }

  /* =====================================================================
     ACCUEIL
     ===================================================================== */
  var ACC = null;
  function afficherAccueil() {
    if (!ACC) return;
    var s = ACC.salarie, a = ACC.acces || {};
    $("qui").innerHTML = "";
    $("qui").appendChild(document.createTextNode(s.prenom + " " + s.nom + " · " + (s.societeNom || s.societe) + " "));
    $("qui").insertAdjacentHTML("beforeend", '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M9 5l7 7-7 7"></path></svg>');
    if (ACC.logo) { $("logo").src = ACC.logo; $("logo").hidden = false; }
    $("go-heures").hidden = !a.heures; $("go-conges").hidden = !a.conges; $("go-arret").hidden = !a.arret;
    $("go-ndf").hidden = !a.ndf; $("go-carte").hidden = !a.carte; $("go-acompte").hidden = !a.acompte; $("pf-veh").hidden = !a.ndf;
    majTuilePt();   // V3.15
    if (!a.heures && !a.conges && !a.ndf && !a.carte && !a.arret) msg("acc-msg", "Aucun accès pour le moment : contactez Alexandre.", "err");
    majOubli();
    montrerInstall();
    decorerTitres();
    majTuileNs();   // V3.21
    if (TAB && CLE) majBarreTab();
  }
  /* V3.7 — bandeau de chaque écran : sous-titre + grande icône de la tuile d'accueil en transparence */
  var PERSO_SVG = '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"></path></svg>';
  function decorerTitres() {
    var s = ACC && ACC.salarie; if (!s) return;
    var soc = s.societeNom || s.societe, cja = ($("cj-a") && $("cj-a").textContent) || "";
    var SOUS = {heures: s.prenom + " · " + soc, jour: s.prenom + " · " + soc, pointer: s.prenom + " · " + soc, conges: cja ? cap(cja) : "",
                arret: ACC.arret && ACC.arret.destinataires && ACC.arret.destinataires.length ? "Envoyé à " + ACC.arret.destinataires.join(", ") : "",
                trajet: "Véhicule personnel", frais: "Avec justificatif", profil: soc,
                acompte: ACC.acompte ? (ACC.acompte.direct ? "Acceptée tout de suite (responsable)" : ACC.acompte.responsable ? "Envoyée à " + ACC.acompte.responsable : "") : ""};
    var ICO = {pointer: "go-pointer", heures: "go-heures", jour: "go-heures", conges: "go-conges", arret: "go-arret", "arret-ok": "go-arret", ndf: "go-ndf", trajet: "go-ndf", frais: "go-ndf", carte: "go-carte", profil: "", acompte: "go-acompte"};
    Object.keys(ICO).forEach(function (id) {
      var t = document.querySelector("#" + id + " > .titre"); if (!t) return;
      var h1 = t.querySelector("h1"); if (!h1) return;
      var box = h1.parentElement;
      if (box === t) { box = el("div"); t.insertBefore(box, h1); box.appendChild(h1); }
      if (SOUS[id] !== undefined && !box.querySelector(".note")) {
        var sp = box.querySelector(".sous"); if (!sp) { sp = el("span", "sous"); box.appendChild(sp); }
        sp.textContent = SOUS[id]; sp.hidden = !SOUS[id];
      }
      if (!t.querySelector(".ico")) {
        var i = el("span", "ico"), src = ICO[id] && document.querySelector("#" + ICO[id] + " svg");
        if (src) { var c = src.cloneNode(true); c.setAttribute("width", 56); c.setAttribute("height", 56); c.setAttribute("stroke", "#fff"); i.appendChild(c); } else i.innerHTML = PERSO_SVG;
        t.appendChild(i);
      }
    });
  }
  /** Bandeau rouge des journées pas encore confirmées + texte du bouton « Mes heures ». */
  function majOubli() {
    var L = joursAConfirmer(), t = "";
    if (L.length === 1) t = cap(nomJour(L[0])) + " " + frCourt(L[0]) + " pas encore confirmé";
    else if (L.length > 1) t = L.length + " jours pas encore confirmés : " + L.slice(0, 3).map(function (d) { return nomJour(d).slice(0, 3) + " " + frCourt(d); }).join(", ") + (L.length > 3 ? "…" : "");
    ["acc-oubli", "h-oubli"].forEach(function (id) { $(id).hidden = !t; });
    $("acc-oubli-t").textContent = t; $("h-oubli-t").textContent = t + " — touchez pour le faire";
    var sous = "Ma journée à confirmer", J = HC && jourDe(HC.aujourdhui || ajd(), HC);
    if (HC && HC.forfait) sous = "Forfait jours : rien à déclarer";
    else if (J && etat(J).k === "ok") sous = "Aujourd'hui confirmé : " + hTxt(num(J.h));
    else if (J && etat(J).k === "todo") sous = "Aujourd'hui : " + hTxt(propose(J)) + " à confirmer";
    else if (J && J.code && !J.demi) sous = "Aujourd'hui : " + J.code;
    $("go-heures-t").textContent = sous;
  }
  /* V3.19 — cartes à l'ouverture (anniversaire, vœux de janvier, bienvenue) : fond de la société (cartes/fond_<société>.jpg),
     texte et prénom écrits par l'appli (police Montserrat, cartes/montserrat.woff2) ; une seule fois chacune (id retenu sur le téléphone). */
  var FETES = {
    anniversaire: {t1: function () { return "Joyeux anniversaire"; }, t3: "Toute l'équipe {gbh}te souhaite une excellente journée.", bouton: "Merci !"},
    voeux: {t1: function (c) { return "Bonne année " + (c.annee || new Date().getFullYear()); }, t3: "Toute l'équipe {gbh}te souhaite une très belle année pleine de santé, de succès et de beaux projets.", bouton: "Belle année !", feux: true},
    bienvenue: {t1: function () { return "Bienvenue"; }, t3: "Toute l'équipe {gbh}est ravie de t'accueillir. Nous te souhaitons une excellente intégration parmi nous !", bouton: "C'est parti !"}
  };
  function feuArtifice(x, y, r, n) {   // petit feu d'artifice doré, fin (vœux)
    var s = '<svg class="cf-feu" style="left:calc(' + x + '% - ' + r + 'px);top:calc(' + y + '% - ' + r + 'px)" width="' + 2 * r + '" height="' + 2 * r + '">';
    for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n, r1 = r * .32, r2 = r * (i % 2 ? .78 : .95), f = function (v) { return Math.round(v * 10) / 10; };
      s += '<line x1="' + f(r + r1 * Math.cos(a)) + '" y1="' + f(r + r1 * Math.sin(a)) + '" x2="' + f(r + r2 * Math.cos(a)) + '" y2="' + f(r + r2 * Math.sin(a)) + '" stroke="#c9a646" stroke-width="1.3" stroke-linecap="round" opacity=".75"/>' +
           '<circle cx="' + f(r + (r2 + 3) * Math.cos(a)) + '" cy="' + f(r + (r2 + 3) * Math.sin(a)) + '" r="1.3" fill="#d9b54a" opacity=".8"/>'; }
    return s + "</svg>";
  }
  function cartes(L) {
    if (!L || !L.length || document.getElementById("cartefete")) return;
    var c = L.filter(function (x) { return x && x.id && FETES[x.type] && lire(K("carte-" + x.id)) !== "vue"; })[0]; if (!c) return;
    var T = FETES[c.type], im = new Image(), police = null;
    try { if (window.FontFace && document.fonts) { police = new FontFace("CarteM", "url(cartes/montserrat.woff2)", {weight: "100 900"}); document.fonts.add(police); police = police.load(); } } catch (e) { police = null; }
    im.onload = function () { Promise.resolve(police).catch(function () {}).then(montrer); };
    im.src = "cartes/fond_" + encodeURIComponent(c.societe || "GBH") + ".jpg";
    function montrer() {
      if (document.getElementById("cartefete")) return;
      ecrire(K("carte-" + c.id), "vue");
      var v = document.createElement("div"); v.id = "cartefete";
      v.innerHTML = '<style>#cartefete{position:fixed;inset:0;z-index:999;background:#f7f8fa;animation:cfIn .35s ease-out;font-family:CarteM,"Segoe UI",Arial,sans-serif}' +
        '#cartefete>img{width:100%;height:100%;object-fit:cover;display:block}#cartefete .cf-feu{position:absolute;pointer-events:none}' +
        '#cartefete .cf-t{position:absolute;left:7%;right:7%;top:46%;text-align:center;color:#24507f}' +
        '#cartefete .cf-1,#cartefete .cf-2{font-weight:800;white-space:nowrap;overflow:hidden;line-height:1.12}#cartefete .cf-2{margin-top:2px}' +
        '#cartefete .cf-3{font-weight:500;color:#4a5563;font-size:16px;line-height:1.42;margin-top:16px}' +
        '#cartefete button{position:absolute;left:22px;right:22px;bottom:max(20px,env(safe-area-inset-bottom));border:0;background:#1f4e80;color:#fff;border-radius:12px;padding:14px;font:800 16px CarteM,"Segoe UI",Arial,sans-serif;box-shadow:0 4px 14px rgba(31,78,128,.3)}' +
        '@keyframes cfIn{from{opacity:0;transform:scale(.97)}}</style>' +
        (T.feux ? feuArtifice(16, 9, 26, 14) + feuArtifice(31, 19, 11, 10) + feuArtifice(12, 41, 16, 12) + feuArtifice(80, 42, 13, 10) : "") +
        '<div class="cf-t"><div class="cf-1"></div><div class="cf-2"></div><div class="cf-3"></div></div><button type="button"></button>';
      v.insertBefore(im, v.firstChild.nextSibling); im.alt = "";
      v.querySelector(".cf-1").textContent = T.t1(c);
      v.querySelector(".cf-2").textContent = (c.prenom || "").trim() + " !";
      v.querySelector(".cf-3").textContent = T.t3.replace("{gbh}", c.societe === "GBH" ? "GB Holding " : "");
      var b = v.querySelector("button"); b.textContent = T.bouton; b.onclick = function () { v.remove(); };
      document.body.appendChild(v);
      var ajuste = function (e, max, min) { var f = max; e.style.fontSize = f + "px"; while (e.scrollWidth > e.clientWidth && f > min) { f--; e.style.fontSize = f + "px"; } };
      ajuste(v.querySelector(".cf-1"), 30, 18); ajuste(v.querySelector(".cf-2"), 44, 22);
    }
  }
  function actualiser() {
    if (!CLE) return;
    return api("accueil", SIMULATION ? {simulation: true} : undefined).then(function (d) {   // V3.21 : MODE TEST → notes d'essai visibles
      var avantH = ACC && ACC.heures ? JSON.stringify(ACC.heures) : "";
      ACC = d; ecrire(K("acc"), JSON.stringify(d)); $("maj").hidden = true; msg("acc-msg", "");
      if (window.UA) UA.activer(!!d.ua);   // V3.24 : aide en ukrainien (case de la fiche)
      recevoirNs(d.ns);   // V3.21 : avant l'accueil (tuiles grisées si une note est à signer)
      afficherAccueil(); afficherListe(); if (CJ_PRET === false) preparerConges();
      cartes(d.cartes);   // V3.19
      if (ECRAN === "acompte") afficherAcomptes();   // V3.12
      // V3.13 : la semaine a déjà été demandée au démarrage avec le lien gardé ; on ne la redemande que si ce lien a changé ou s'il n'y en avait pas
      if (d.heures) { var neuf = JSON.stringify(d.heures) !== avantH; chargerHeures("", neuf); if (SEM_LUNDI) chargerHeures(SEM_LUNDI, neuf); }
    }, function (e) {
      if (e.reseau) { if (!ACC) { montrer("accueil"); $("qui").textContent = "Pas de réseau. Réessayez quand le téléphone capte."; } return; }
      if (!ACC) { montrer("accueil"); $("qui").textContent = e.message; } else { $("maj").textContent = e.message; $("maj").hidden = false; }
    });
  }

  /* =====================================================================
     MES HEURES
     ===================================================================== */
  var HC = null, HS = null, SEM_LUNDI = "", EDIT = null;   // HC : semaine en cours (accueil, oublis) ; HS : semaine affichée
  function lundiVoulu() { return SEM_LUNDI || lundiDe(ajd()); }
  function jourDe(d, X) { X = X || HS; return X && (X.jours || []).filter(function (x) { return x.date === d; })[0]; }
  /** Réponse du serveur des heures : semaine en cours gardée sur le téléphone ; la liste des oublis vaut pour toutes. */
  function recevoir(s) {
    if (s && s.chantier !== undefined) activerPt(!!s.chantier);   // V3.15 : salarié « Chantier » → tuile « Pointer un chantier »
    garderSem(s); s = appliquerFile(s);
    if (s.lundi === lundiDe(s.aujourdhui || ajd())) { HC = s; ecrire(K("heures"), JSON.stringify(s)); }
    else if (HC && s.aConfirmer) HC.aConfirmer = s.aConfirmer;
    if ((SEM_LUNDI || lundiDe(s.aujourdhui || ajd())) === s.lundi) HS = s;
    return s;
  }
  function enFile(d) { return file().filter(function (x) { return x.svc === "h" && x.d.date === d; })[0]; }
  function joursAConfirmer() {
    if (!HC || HC.forfait) return [];
    return (HC.aConfirmer || []).filter(function (d) { return !enFile(d); });
  }
  function propose(j) { return j.h !== "" && j.h != null ? num(j.h) : num(j.habituel); }
  function chantiersDe(j) { return String(j.ch || "").split(" ; ").filter(String); }
  /** État d'une journée : ok (confirmée), todo (à confirmer), abs (absence entière / férié), futur, file (attend le réseau). */
  function etat(j) {
    if (enFile(j.date)) return {k: "file"};
    if (j.ferie) return {k: "abs", t: "Férié"};
    if (j.code && !j.demi) return {k: "abs", t: j.code};
    if (j.futur) return {k: "futur"};
    if (j.val) return {k: "ok"};
    return {k: "todo"};
  }
  function modifiable(j) { var e = etat(j).k; return HS && !HS.bloquee && !HS.forfait && e !== "abs" && e !== "futur"; }
  /* V3.4 — semaines passées gardées sur le téléphone (affichage immédiat) et 3 semaines précédentes chargées d'avance. */
  function addJ(d, n) { var x = dUTC(d); x.setUTCDate(x.getUTCDate() + n); return isoD(x); }
  function semNormale(s) {   // semaine gardée un autre jour : « aujourd'hui », jours à venir et flèche › recalculés
    var a = ajd(); s.aujourdhui = a; (s.jours || []).forEach(function (j) { j.futur = j.date > a; });
    s.suivant = s.lundi < lundiDe(a) ? addJ(s.lundi, 7) : ""; return s;
  }
  function garderSem(s) {
    if (!s || !s.lundi || s.simulation || s.lundi === lundiDe(ajd())) return;
    var o = JSON.parse(JSON.stringify(s)); delete o.aConfirmer; o._le = Date.now(); ecrire(K("sem-" + s.lundi), JSON.stringify(o));
    var L = lireJson(K("semL"), []).filter(function (x) { return x !== s.lundi; }); L.unshift(s.lundi);
    L.slice(12).forEach(function (x) { try { localStorage.removeItem(K("sem-" + x)); } catch (e) {} });
    ecrire(K("semL"), JSON.stringify(L.slice(0, 12)));
  }
  function cacheSem(l) { var s = lireJson(K("sem-" + l), null); return s ? appliquerFile(semNormale(s)) : null; }
  var EN_COURS = {}, PRE = false, RECU = {}, NUM_H = {};   // V3.13 : RECU = heure de la dernière réponse par semaine, NUM_H = numéro de la dernière demande
  function majCharge() { var l = $("h-nav-l"); if (l) l.classList.toggle("maj", !!EN_COURS[SEM_LUNDI || "c"]); }
  /** force (V3.13) : redemander même si la même semaine est déjà en route ou vient d'arriver (lien des heures changé). */
  function chargerHeures(lundi, force) {
    if (!ACC || !ACC.heures) return;
    var cle = lundi || "c";
    if (!force && (EN_COURS[cle] || Date.now() - (RECU[cle] || 0) < 20000)) return;   // V3.13 : pas de double demande
    var n = NUM_H[cle] = (NUM_H[cle] || 0) + 1;
    EN_COURS[cle] = (EN_COURS[cle] || 0) + 1; majCharge();
    function fin() { if (!--EN_COURS[cle]) delete EN_COURS[cle]; majCharge(); }
    apiH("semaine", lundi ? {lundi: lundi} : {}).then(function (s) {
      fin(); RECU[cle] = Date.now(); recevoir(s); afficherHeures(); majOubli(); msg("h-msg", ""); precharger(s.lundi);
    }, function (e) {
      fin();
      if (n !== NUM_H[cle]) return;   // une demande plus récente est partie (ex. lien des heures mis à jour) : on attend sa réponse
      if (e.reseau) { if (ECRAN === "heures" && lundi && (SEM_LUNDI || "") === lundi) msg("h-msg", HS ? "Pas de réseau : semaine gardée sur le téléphone (elle peut ne pas être à jour)." : "Pas de réseau : cette semaine n'est pas encore gardée sur le téléphone."); return; }
      msg("h-msg", e.message, "err");
    });
  }
  function precharger(L) {
    if (PRE || !ACC || !ACC.heures || !L) return;
    var V = [1, 2, 3].map(function (i) { return addJ(L, -7 * i); }).filter(function (l) { var c = lireJson(K("sem-" + l), null); return !c || Date.now() - (c._le || 0) > 15 * 60000; });
    if (!V.length) return;
    PRE = true;
    apiH("semaines", {lundis: V}).then(function (T) {
      PRE = false;
      (T || []).forEach(function (x) { garderSem(x); if (!HS && SEM_LUNDI === x.lundi) { HS = cacheSem(x.lundi); if (ECRAN === "heures") afficherHeures(); } });
    }, function () { PRE = false; });   // ancien serveur ou pas de réseau : rien de grave, la semaine se charge à la demande
  }
  /** Les journées gardées sans réseau sont montrées comme saisies. */
  function appliquerFile(s) {
    file().forEach(function (x) {
      if (x.svc !== "h") return;
      (s.jours || []).forEach(function (j) { if (j.date === x.d.date) { j.h = String(x.d.h).replace(".", ","); j.ch = (x.d.ch || []).join(" ; "); j.mot = x.d.mot || ""; j.p = !!x.d.p; j.tk = !!x.d.tk; } });
    });
    return s;
  }
  function afficherHeures() {
    var P = $("h-jour"), S = $("h-sem"), HE = $("h-hero"), NV = $("h-nav"), DO = $("h-dots");
    P.innerHTML = ""; S.innerHTML = ""; HE.innerHTML = ""; NV.innerHTML = ""; DO.innerHTML = ""; P.hidden = true;
    var info = function (t) { P.appendChild(el("div", "etat-j gris", t)); P.hidden = false; };
    if (!ACC || !ACC.heures) { HE.hidden = NV.hidden = DO.hidden = true; info("« Mes heures » n'est pas ouvert pour votre profil : contactez Alexandre."); return; }
    HE.hidden = NV.hidden = DO.hidden = false;
    var auj = ajd(), L = HS ? HS.lundi : (SEM_LUNDI || lundiDe(auj)), courante = L === lundiDe(auj);
    // ----- navigation entre semaines (marche même pendant le chargement)
    var bp = el("button", "fl", "‹"), bs = el("button", "fl", "›"), lab = el("span", "lab");
    bp.type = bs.type = "button"; bp.setAttribute("aria-label", "Semaine précédente"); bs.setAttribute("aria-label", "Semaine suivante");
    var suiv = L < lundiDe(auj) ? addJ(L, 7) : "";
    bp.addEventListener("click", function () { changerSemaine(addJ(L, -7)); });
    bs.disabled = !suiv; bs.addEventListener("click", function () { if (suiv) changerSemaine(suiv === lundiDe(auj) ? "" : suiv); });
    lab.id = "h-nav-l"; lab.appendChild(el("b", "", courante ? "Cette semaine" : "Semaine du " + frCourt(L)));
    lab.appendChild(el("small", "", "du " + frCourt(L) + " au " + frCourt(addJ(L, 4))));
    NV.appendChild(bp); NV.appendChild(lab); NV.appendChild(bs); majCharge();
    // ----- anneau : heures confirmées sur les heures prévues
    var ring = el("div", "ring"), rin = el("div"), tx = el("div", "tx"), tot = 0, prevu = 0, todo = 0, ajdTodo = false;
    if (HS) (HS.jours || []).forEach(function (j) {
      var e = etat(j).k;
      if (e !== "abs") prevu += j.code && j.demi ? num(j.habituel) / 2 : num(j.habituel);
      if (e === "ok" || e === "file") tot += num(j.h);
      if (e === "todo") { if (j.date === auj) ajdTodo = true; else todo++; }
    });
    var pct = HS && prevu ? Math.min(100, Math.round(tot / prevu * 100)) : 0;
    ring.style.background = "conic-gradient(var(--h2) 0 " + pct + "%, var(--h-r) " + pct + "% 100%)";
    rin.appendChild(el("b", "", HS ? hTxt(tot) : "…")); rin.appendChild(el("small", "", HS ? "sur " + hTxt(prevu) : ""));
    ring.appendChild(rin); HE.appendChild(ring);
    var t1, t2, pre = (ACC.salarie && ACC.salarie.prenom) || "";
    if (!HS) { t1 = "Chargement…"; t2 = "Vos heures arrivent."; }
    else if (HS.forfait) { t1 = "Forfait jours"; t2 = "Rien à déclarer ici."; }
    else if (HS.bloquee) { t1 = "Semaine validée"; t2 = "Validée par le bureau : prévenez-le s'il faut corriger."; }
    else if (todo) { t1 = todo + (todo > 1 ? " jours" : " jour") + " à confirmer"; t2 = "Cochez un jour quand il est juste, touchez-le pour le corriger."; }
    else if (ajdTodo) { t1 = "Bonjour " + pre + " !"; t2 = "Pensez à confirmer votre journée ce soir."; }
    else if (courante) { t1 = "Tout est à jour, merci !"; t2 = "Bonne semaine " + pre + "."; }
    else { t1 = "Semaine complète"; t2 = "Toutes les journées sont confirmées."; }
    tx.appendChild(el("b", "", t1)); tx.appendChild(el("span", "", t2)); HE.appendChild(tx);
    HE.classList.toggle("fini", !!HS && !todo && !ajdTodo && !HS.forfait);
    // ----- pastilles L M M J V
    for (var i = 0; i < 5; i++) {
      var d = addJ(L, i), j = HS && jourDe(d), e = j ? etat(j) : {k: "vide"}, b = el("button", "dot");
      b.type = "button"; b.appendChild(document.createTextNode("LMMJV".charAt(i)));
      b.appendChild(el("span", "", e.k === "abs" ? (j.ferie ? "Férié" : String(e.t).slice(0, 6)) : d.slice(8, 10)));
      var k = e.k === "todo" && d === auj ? "auj" : e.k; b.classList.add(k);
      if (d === auj) b.classList.add("ajd");
      b.setAttribute("aria-label", cap(nomJour(d)) + " " + frCourt(d));
      if (j && modifiable(j)) (function (dd) { b.addEventListener("click", function () { ouvrirJour(dd); }); })(d); else b.disabled = true;
      DO.appendChild(b);
    }
    if (!HS) { for (var n = 0; n < 4; n++) S.appendChild(el("div", "jl squel")); return; }
    if (HS.forfait) return;
    (HS.jours || []).forEach(function (j) { S.appendChild(ligneJour(j, auj)); });
  }
  var COCHE_SVG = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>';
  /** Chantiers proposés pour un jour pas encore confirmé : ceux déjà notés, sinon ceux du dernier jour confirmé. */
  function chantiersProposes(j) { return etat(j).k === "todo" && !chantiersDe(j).length ? lireJson(K("derniersCh"), []).slice(0, 6) : chantiersDe(j); }
  function ligneJour(j, auj) {
    var e = etat(j), mod = modifiable(j), row = el("div", "jl " + e.k), c = el("button", "coche"), t = el("button", "jl-t");
    c.type = t.type = "button";
    var nom = cap(nomJour(j.date)) + " " + frCourt(j.date), g = el("span", "j"), d = el("span", "d");
    g.appendChild(el("b", "", nom));
    var sous = "", ch = chantiersProposes(j), pill = function (cl, tx) { d.appendChild(el("span", "pill " + cl, tx)); };
    if (e.k === "abs") { c.classList.add("vide"); c.disabled = true; c.tabIndex = -1; pill("abs", e.t); sous = j.ferie ? "Jour férié" : "Absence"; }
    else if (e.k === "futur") { c.disabled = true; sous = hTxt(num(j.habituel)) + " prévues"; }
    else {
      sous = hTxt(e.k === "todo" ? propose(j) : num(j.h)) + (ch.length ? " · " + ch.join(", ") : "") + (j.code && j.demi ? " · ½ " + j.code : "") + (j.mot ? " · ✉" : "") + (j.repas ? " · repas payé" : "");
      if (e.k === "ok") { c.classList.add("on"); c.innerHTML = COCHE_SVG; c.setAttribute("aria-label", nom + " confirmé : modifier"); if (j.date === auj) pill("auj", "aujourd'hui"); }
      else if (e.k === "file") { c.classList.add("att"); c.innerHTML = COCHE_SVG; c.setAttribute("aria-label", nom + " en attente de réseau : modifier"); pill("att", "attend le réseau"); }
      else { c.setAttribute("aria-label", "Confirmer " + nom + " : " + hTxt(propose(j))); if (j.date !== auj) pill("todo", "à confirmer"); else { row.classList.add("auj"); pill("auj", "aujourd'hui"); } }
    }
    if (ENVOI_J[j.date]) {   // V3.8 : journée en cours d'envoi — l'état « enregistrement… » survit aux rafraîchissements de la semaine
      c.classList.add("envoi"); c.innerHTML = ""; c.disabled = true; row.classList.add("envoi"); d.innerHTML = ""; pill("envoi", "enregistrement…");
    }
    if (sous) g.appendChild(el("small", "", sous));
    if (j.date === auj) row.classList.add("ajd");
    t.appendChild(g); t.appendChild(d);
    if (!mod) { t.disabled = true; if (!c.classList.contains("vide")) c.disabled = true; }
    else if (ENVOI_J[j.date]) { t.disabled = true; }
    else {
      t.addEventListener("click", function () { ouvrirJour(j.date); });
      c.addEventListener("click", function () {
        if (e.k !== "todo") return ouvrirJour(j.date);   // déjà confirmé : on ouvre pour modifier
        envoyerJour({date: j.date, h: propose(j), ch: ch.slice(), p: HS.options && HS.options.panier ? j.p !== false : false, tk: !!j.tk, mot: j.mot || ""}, c);
      });
    }
    row.appendChild(c); row.appendChild(t);
    return row;
  }
  function changerSemaine(l) { SEM_LUNDI = l || ""; $("h-ok").hidden = true; msg("h-msg", ""); HS = l ? cacheSem(l) : HC; afficherHeures(); chargerHeures(SEM_LUNDI); }
  $("h-oubli").addEventListener("click", function () { var L = joursAConfirmer(); if (!L.length) return; var l = lundiDe(L[0]); if (HS && HS.lundi === l) ouvrirJour(L[0]); else changerSemaine(l === lundiDe((HS && HS.aujourdhui) || ajd()) ? "" : l); });
  $("acc-oubli").addEventListener("click", function () { aller("heures"); var L = joursAConfirmer(); if (L.length && HS && HS.lundi !== lundiDe(L[0])) changerSemaine(lundiDe(L[0])); });

  /* ----- chantiers : pastilles + ajout tapé à la main (l'appli retient les derniers) ----- */
  function dessinerChips(pu, L, apres) {
    pu.innerHTML = "";
    if (!L.length) pu.appendChild(el("span", "note", "Aucun chantier indiqué."));
    L.forEach(function (c, i) {
      var s = el("span", "chip"); s.appendChild(el("span", "", c));
      var x = el("button", "", "✕"); x.type = "button"; x.setAttribute("aria-label", "Retirer " + c);
      x.addEventListener("click", function () { L.splice(i, 1); apres(); });
      s.appendChild(x); pu.appendChild(s);
    });
  }
  function dessinerAjout(z, L, apres, replie) {
    z.innerHTML = "";
    if (L.length >= 6) return;
    var ouvert = !replie || z.dataset.ouvert === "1";
    if (!ouvert) {
      var b = el("button", "ajout-ch", "+ Ajouter un chantier"); b.type = "button";
      b.addEventListener("click", function () { z.dataset.ouvert = "1"; dessinerAjout(z, L, apres, replie); var i = z.querySelector("input"); if (i) i.focus(); });
      z.appendChild(b); return;
    }
    var l = el("div", "l"), i = el("input"), ok = el("button", "b-h", "Ajouter");
    i.placeholder = "nom ou code du chantier"; i.maxLength = 80; i.setAttribute("aria-label", "Nom ou code du chantier"); ok.type = "button";
    function ajouter(v) { v = String(v || "").replace(/\s+/g, " ").trim(); if (!v) return; if (!L.some(function (x) { return x.toLowerCase() === v.toLowerCase(); })) L.push(v.slice(0, 80)); z.dataset.ouvert = replie ? "0" : "1"; apres(); }
    ok.addEventListener("click", function () { ajouter(i.value); });
    i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ajouter(i.value); } });
    l.appendChild(i); l.appendChild(ok); z.appendChild(l);
    var R = lireJson(K("chantiers"), []).filter(function (c) { return !L.some(function (x) { return x.toLowerCase() === c.toLowerCase(); }); }).slice(0, 8);
    if (R.length) {
      z.appendChild(el("span", "lib", "Mes derniers chantiers :"));
      var p = el("div", "puces"); R.forEach(function (c) { var s = el("button", "sugg", "+ " + c); s.type = "button"; s.addEventListener("click", function () { ajouter(c); }); p.appendChild(s); });
      z.appendChild(p);
    }
  }
  function retenirChantiers(L) {
    if (!L.length) return;
    ecrire(K("derniersCh"), JSON.stringify(L));
    var R = lireJson(K("chantiers"), []);
    L.slice().reverse().forEach(function (c) { R = R.filter(function (x) { return x.toLowerCase() !== c.toLowerCase(); }); R.unshift(c); });
    ecrire(K("chantiers"), JSON.stringify(R.slice(0, 15)));
  }

  /* ----- écran « Corriger une journée » ----- */
  function ouvrirJour(date, pre) {
    var J = jourDe(date); if (!J || !modifiable(J)) return;
    pre = pre || {};
    EDIT = {date: date, h: propose(J), hab: num(J.habituel), ch: (pre.ch || chantiersProposes(J)).slice(),
            p: pre.p !== undefined ? pre.p : (etat(J).k === "todo" ? J.p !== false : !!J.p), tk: pre.tk !== undefined ? pre.tk : !!J.tk, mot: J.mot || ""};
    $("j-titre").textContent = "Corriger " + nomJour(date) + " " + frCourt(date);
    $("j-hab").textContent = "Par quart d'heure · habituel : " + hTxt(EDIT.hab);
    var R = $("j-racc"); R.innerHTML = "";
    [0, 4, 7, EDIT.hab].filter(function (v, i, a) { return a.indexOf(v) === i; }).slice(0, 4).forEach(function (v) {
      var b = el("button", "", hTxt(v)); b.type = "button"; b.dataset.v = v; b.addEventListener("click", function () { EDIT.h = v; majCompteur(); }); R.appendChild(b);
    });
    $("j-p-l").hidden = !(HS.options && HS.options.panier); $("j-p").checked = !!EDIT.p;
    $("j-tk-l").hidden = !(HS.options && HS.options.tickets); $("j-tk").checked = !!EDIT.tk;
    var rp = String(J.repas || "").replace(/^Repas du midi payé \((.*)\)$/, "$1");   // V3.20 : restaurant payé par une note de frais
    $("j-p").disabled = $("j-tk").disabled = !!J.repas; if (J.repas) { EDIT.p = false; EDIT.tk = false; $("j-p").checked = $("j-tk").checked = false; }
    $("j-p-l").style.opacity = $("j-tk-l").style.opacity = J.repas ? ".45" : "";
    $("j-repas").hidden = !J.repas; $("j-repas").textContent = J.repas ? "Repas du midi payé par la société (" + rp + ") : pas de " + (HS.options && HS.options.tickets ? "ticket restaurant" : "panier") + " ce jour-là." : "";
    $("j-mot").value = EDIT.mot; msg("j-msg", "");
    $("j-ajout").dataset.ouvert = "1";
    EDIT.pt = !!J.pt;   // V3.15 : journée pointée sur des chantiers : heures et chantiers viennent des pointages
    majChantiersEdit(); majCompteur();
    if (EDIT.pt) { R.innerHTML = ""; $("j-hab").textContent = "D'après vos pointages : seul votre chef peut corriger ces heures."; $("j-ajout").innerHTML = ""; $("j-ch").querySelectorAll("button").forEach(function (b) { b.hidden = true; }); }
    aller("jour");
  }
  function majChantiersEdit() { dessinerChips($("j-ch"), EDIT.ch, majChantiersEdit); dessinerAjout($("j-ajout"), EDIT.ch, majChantiersEdit, false); }
  function majCompteur() {
    $("j-h").textContent = hTxt(EDIT.h); $("j-hm").textContent = hmTxt(EDIT.h);
    $("j-ok").textContent = "Enregistrer " + hTxt(EDIT.h);
    $("j-moins").disabled = EDIT.h <= 0 || EDIT.pt; $("j-plus").disabled = EDIT.h >= 16 || EDIT.pt;
    $("j-racc").querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", Number(b.dataset.v) === EDIT.h); });
    var a = (HS && HS.alerte) || 11; $("j-11").hidden = EDIT.h <= a; $("j-11").textContent = "Plus de " + a + " h : le bureau sera prévenu.";
  }
  $("j-moins").addEventListener("click", function () { EDIT.h = Math.max(0, (Math.ceil(EDIT.h * 4 - 1e-9) - 1) / 4); majCompteur(); });   // V3.5 : quart d'heure précédent (7,6 → 7,5)
  $("j-plus").addEventListener("click", function () { EDIT.h = Math.min(16, (Math.floor(EDIT.h * 4 + 1e-9) + 1) / 4); majCompteur(); });   // V3.5 : quart d'heure suivant (7,6 → 7,75)
  $("j-ok").addEventListener("click", function () {
    var i = $("j-ajout").querySelector("input"); if (i && i.value.trim()) { var v = i.value.replace(/\s+/g, " ").trim(); if (!EDIT.ch.some(function (x) { return x.toLowerCase() === v.toLowerCase(); })) EDIT.ch.push(v); }
    envoyerJour({date: EDIT.date, h: EDIT.h, ch: EDIT.ch.slice(0, 6), p: $("j-p").checked, tk: $("j-tk").checked, mot: $("j-mot").value.trim()}, this, true);
  });

  /** Envoi d'une journée (confirmation ou correction). Sans réseau : gardée sur le téléphone. */
  var ENVOI_J = {};   // V3.8 : journées cochées dont la réponse du serveur n'est pas encore arrivée
  function envoyerJour(d, bouton, depuisEdit) {
    d.simulation = SIMULATION;
    if (!depuisEdit) ENVOI_J[d.date] = 1;
    var cible = depuisEdit ? "j-msg" : "h-msg";
    bouton.disabled = true; msg(cible, depuisEdit ? "Enregistrement…" : "");
    if (!depuisEdit && bouton.classList.contains("coche")) {   // V3.7 : on voit tout de suite que la coche est prise en compte
      var row = bouton.parentElement, pl = row && row.querySelector(".pill");
      bouton.classList.add("envoi"); if (row) row.classList.add("envoi");
      if (pl) { pl.className = "pill envoi"; pl.textContent = "enregistrement…"; }
      else if (row && row.querySelector(".d")) row.querySelector(".d").appendChild(el("span", "pill envoi", "enregistrement…"));
    }
    apiH("confirmer", d).then(function (s) {
      delete ENVOI_J[d.date];
      bouton.disabled = false; msg(cible, "");
      retenirChantiers(d.ch);
      SEM_LUNDI = s.lundi === lundiDe(s.aujourdhui || ajd()) ? "" : s.lundi; recevoir(s);
      fini((s.simulation ? "✓ TEST réussi : " : "✓ ") + cap(nomJour(d.date)) + " " + frCourt(d.date) + " : " + hTxt(d.h) + (s.simulation ? " vérifié par le serveur, mais rien n'a été enregistré." : " enregistré."), depuisEdit);
    }, function (e) {
      delete ENVOI_J[d.date];
      bouton.disabled = false; bouton.classList.remove("envoi"); if (bouton.parentElement) bouton.parentElement.classList.remove("envoi");
      if (e.reseau) {
        var F = file().filter(function (x) { return !(x.svc === "h" && x.d.date === d.date); }); F.push({svc: "h", d: d, le: new Date().toISOString()}); ecrireFile(F);
        retenirChantiers(d.ch); if (HS) HS = appliquerFile(HS); if (HC && HC !== HS) HC = appliquerFile(HC); msg(cible, "");
        fini("📵 Pas de réseau : " + nomJour(d.date) + " " + frCourt(d.date) + " (" + hTxt(d.h) + ") est gardé sur le téléphone et partira tout seul au retour du réseau.", depuisEdit, true);
      } else { afficherHeures(); msg(cible, e.message || "Enregistrement impossible : réessayez.", "err"); }
    });
  }
  var T_TOAST = 0;
  function fini(texte, depuisEdit, att) {
    EDIT = null; afficherHeures(); majOubli();
    var o = $("h-ok"); o.className = "ok-envoi toast" + (att ? " att" : ""); o.textContent = texte; o.hidden = false;   // V3.7 : message posé en haut de l'écran
    try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) {}
    clearTimeout(T_TOAST); T_TOAST = setTimeout(function () { o.hidden = true; }, att ? 6000 : 4000);
    if (depuisEdit) history.back();
  }

  /* =====================================================================
     FILE D'ATTENTE (sans réseau) : heures (svc h) et congés (svc ndf)
     ===================================================================== */
  function file() { return lireJson(K("file"), []); }
  function ecrireFile(F) { return ecrire(K("file"), JSON.stringify(F)); }
  var VIDAGE = false;
  function viderFile() {
    var F = file(); if (!F.length || VIDAGE || !CLE || !ACC) return;
    var x = F[0]; VIDAGE = true;
    var p = x.svc === "h" ? apiH("confirmer", x.d) : x.svc === "pt" ? apiH(x.a, x.d) : api(x.a, x.d);   // V3.15 : pt = pointage gardé sans réseau
    function retirer() { ecrireFile(file().filter(function (y) { return !(y.svc === x.svc && (x.svc === "h" || x.svc === "pt" ? y.le === x.le && (x.svc === "pt" || y.d.date === x.d.date) : y.d.jeton === x.d.jeton)); })); }
    p.then(function (v) {
      retirer(); VIDAGE = false;
      if (x.svc === "pt") { recevoirPt(v, false); afficherPt(); toastPt(v && v.simulation ? "✓ TEST : pointage gardé sans réseau vérifié (rien d'enregistré)." : "✓ Pointage gardé sans réseau : envoyé."); viderFile(); return; }
      if (x.svc === "h") { recevoir(v); afficherHeures(); majOubli(); $("h-ok").textContent = "✓ Journée gardée sans réseau : envoyée" + (v.simulation ? " (TEST : rien d'enregistré)." : "."); $("h-ok").hidden = false; }
      else { if (v && !v.simulation && ACC) { ACC.conges = v; ecrire(K("acc"), JSON.stringify(ACC)); } afficherListe(); $("cj-ok").textContent = v && v.simulation ? "✓ TEST : la demande gardée sans réseau est partie au serveur (rien n'a été enregistré)." : "✓ Demande gardée sans réseau : envoyée."; $("cj-ok").hidden = false; }
      viderFile();
    }, function (e) {
      VIDAGE = false;
      if (e.reseau) return;   // toujours pas de réseau : on réessaiera
      retirer();
      if (x.svc === "pt") { afficherPt(); msg("pt-msg", "Un pointage gardé sans réseau a été refusé : " + e.message, "err"); chargerPt(); viderFile(); return; }
      if (x.svc === "h") { msg("h-msg", "Une journée gardée sans réseau a été refusée (" + frCourt(x.d.date) + ") : " + e.message, "err"); afficherHeures(); majOubli(); }
      else { afficherListe(); msg("cj-msg", "Une demande gardée sans réseau a été refusée : " + e.message, "err"); }
      viderFile();
    });
  }

  /* =====================================================================
     ARRÊT MALADIE
     ===================================================================== */
  var PAGES = [], AR_JETON = "";
  function preparerArret() {
    var N = (ACC && ACC.arret && ACC.arret.destinataires) || [];
    $("ar-dest").innerHTML = "";
    if (N.length) {
      $("ar-dest").appendChild(document.createTextNode("Envoyé à "));
      N.forEach(function (n, i) { if (i) $("ar-dest").appendChild(document.createTextNode(i === N.length - 1 ? " et " : ", ")); $("ar-dest").appendChild(el("b", "", n)); });
      $("ar-dest").appendChild(document.createTextNode(". Aucune copie n'est gardée dans l'appli."));
    }
    dessinerPages();
  }
  function dessinerPages() {
    var Z = $("ar-pages"); Z.innerHTML = "";
    PAGES.forEach(function (p, i) {
      var d = el("div", "pg"), im = el("img"); im.src = p.url; im.alt = "Page " + (i + 1);
      var x = el("button", "", "✕"); x.type = "button"; x.setAttribute("aria-label", "Retirer la page " + (i + 1));
      x.addEventListener("click", function () { PAGES.splice(i, 1); dessinerPages(); });
      d.appendChild(im); d.appendChild(x); d.appendChild(el("i", "", "page " + (i + 1))); Z.appendChild(d);
    });
    Z.hidden = !PAGES.length; $("ar-vide").hidden = !!PAGES.length;
    $("ar-photo").textContent = PAGES.length ? "+ Photo d'une autre page" : "Prendre une photo";
    $("ar-photo").disabled = $("ar-galerie").disabled = PAGES.length >= 6;
  }
  $("ar-photo").addEventListener("click", function () { $("ar-in-photo").click(); });
  $("ar-galerie").addEventListener("click", function () { $("ar-in-galerie").click(); });
  ["ar-in-photo", "ar-in-galerie"].forEach(function (id) {
    $(id).addEventListener("change", function () {
      var fichiers = Array.prototype.slice.call(this.files || []).slice(0, 6 - PAGES.length), inp = this;
      if (!fichiers.length) return;
      msg("ar-msg", "Préparation de la photo…");
      fichiers.reduce(function (pr, f) { return pr.then(function () { return reduire(f).then(function (u) { PAGES.push({url: u}); }); }); }, Promise.resolve())
        .then(function () { msg("ar-msg", ""); dessinerPages(); AR_JETON = ""; }, function () { msg("ar-msg", "Photo illisible : reprenez-la.", "err"); dessinerPages(); })
        .then(function () { inp.value = ""; });
    });
  });
  /** Photo réduite sur le téléphone (1600 px, JPEG) : envoi rapide même avec peu de réseau. */
  function reduire(f) {
    return new Promise(function (ok, ko) {
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        var M = 1600, w = im.naturalWidth, h = im.naturalHeight, r = Math.min(1, M / Math.max(w, h));
        var c = document.createElement("canvas"); c.width = Math.round(w * r); c.height = Math.round(h * r);
        var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", 0.72));
      };
      im.onerror = function () { URL.revokeObjectURL(u); ko(new Error("illisible")); };
      im.src = u;
    });
  }
  $("ar-du").addEventListener("change", function () { if (this.value && (!$("ar-au").value || $("ar-au").value < this.value)) $("ar-au").value = this.value; AR_JETON = ""; msg("ar-msg", ""); });
  $("ar-au").addEventListener("change", function () { AR_JETON = ""; msg("ar-msg", ""); });
  $("ar-envoyer").addEventListener("click", function () {
    var du = $("ar-du").value, au = $("ar-au").value;
    if (!PAGES.length) return msg("ar-msg", "Prenez votre arrêt en photo avant de l'envoyer.", "err");
    if (!du || !au) return msg("ar-msg", "Indiquez les dates de l'arrêt (du … au …).", "err");
    if (au < du) return msg("ar-msg", "La date de fin est avant la date de début.", "err");
    if (navigator.onLine === false) return msg("ar-msg", "Pas de réseau : l'arrêt part avec ses photos, réessayez dès que le téléphone capte.", "err");
    if (!AR_JETON) AR_JETON = nouveauJeton();   // même jeton si on réessaie : jamais deux mails
    var d = {pages: PAGES.map(function (p) { return {mime: "image/jpeg", base64: p.url.split(",")[1]}; }), du: du, au: au, jeton: AR_JETON, simulation: SIMULATION};
    var b = this; b.disabled = true; msg("ar-msg", "");
    envoiAvec({titre: "Envoi de votre arrêt…", sous: PAGES.length + (PAGES.length > 1 ? " pages" : " page") + " · du " + fr(du) + " au " + fr(au), duree: 6 + 1.5 * PAGES.length, etapes: "mail"},
      function () { return api("arret", d); }).then(function (r) {
      b.disabled = false; msg("ar-msg", "");
      var N = r.destinataires || [];
      $("ao-t").textContent = r.simulation ? "TEST réussi : rien n'a été envoyé" : "Arrêt envoyé";
      $("ao-d").textContent = (r.simulation ? "En réel, la photo partirait à " : "Photo transmise à ") + N.join(", ").replace(/, ([^,]*)$/, " et $1") + ". Du " + fr(du) + " au " + fr(au) + (r.simulation ? "." : " : ajouté à vos heures.");
      PAGES = []; AR_JETON = ""; $("ar-du").value = ""; $("ar-au").value = "";
      try { history.replaceState({e: "arret-ok"}, ""); } catch (e) {}
      montrer("arret-ok");
      if (!r.simulation && ACC && ACC.heures) chargerHeures("", true);
    }, function (e) {
      b.disabled = false;
      msg("ar-msg", e.reseau ? "Le réseau a coupé pendant l'envoi : touchez à nouveau « Envoyer mon arrêt » (il ne partira qu'une fois)." : e.message, "err");
    });
  });

  /* =====================================================================
     V3.3 — NOTE DE FRAIS et CARTE DE LA SOCIÉTÉ (mêmes fonctions serveur que l'application actuelle)
     ===================================================================== */
  var N = null, CH = [], CH_DEMANDE = false;
  function eur(n) { return Number(n || 0).toLocaleString("fr-FR", {minimumFractionDigits: 2, maximumFractionDigits: 2}) + " €"; }
  function nbFr(n) { return Number(n || 0).toLocaleString("fr-FR", {maximumFractionDigits: 1}); }
  function vrai(v) { return v === true || v === "TRUE" || v === "Oui"; }
  function reseauMsg(id, e) { msg(id, e.reseau ? "Pas de réseau : réessayez quand le téléphone capte." : (e.message || "Erreur : réessayez."), "err"); }
  function enTest(id) { if (!SIMULATION) return false; msg(id, "MODE TEST : rien n'est enregistré ni envoyé pour les notes de frais et la carte.", "err"); return true; }
  /** Données des notes de frais (lignes, véhicules, tickets…) : gardées sur le téléphone, rafraîchies à chaque ouverture. */
  function chargerNdf(apres) {
    if (!N) N = lireJson(K("ndf"), null);
    if (N && apres) apres();
    api("ndfInit").then(function (d) { N = d; ecrire(K("ndf"), JSON.stringify(d)); if (apres) apres(); }, function (e) { if (!N) { msg("n-msg", e.reseau ? "Pas de réseau : la note de frais s'ouvre seulement avec du réseau la première fois." : e.message, "err"); msg("cb-msg", $("n-msg").textContent, "err"); } });
    if (!CH_DEMANDE) {
      CH_DEMANDE = true; CH = lireJson(K("chantiersListe"), []);
      api("chantiers").then(function (L) { CH = (L || []).map(function (c) { return c.filter(Boolean).join(" - "); }); ecrire(K("chantiersListe"), JSON.stringify(CH)); }, function () {});
    }
  }
  function nomSociete() { var s = ((N && N.societes) || []).filter(function (x) { return x.code === (N && N.salarie.societe); })[0]; return s ? s.nom : ((ACC && ACC.salarie.societeNom) || ""); }

  /* ---------- listes de propositions (chantiers, adresses) ---------- */
  function sansAccent(x) { return String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function chercherChantier(q, cb) {
    var mots = sansAccent(q).split(/\s+/).filter(Boolean), recents = lireJson(K("chantiers"), []);
    var L = recents.concat(CH.filter(function (c) { return recents.indexOf(c) < 0; }));
    cb(L.filter(function (c) { var t = sansAccent(c); return mots.every(function (m) { return t.indexOf(m) !== -1; }); }).slice(0, 8));
  }
  var IGN = "https://data.geopf.fr/geocodage/search?limit=5&autocomplete=1&q=", IGN_KO = false;
  function chercherAdresses(q, cb) {
    function serveur() { api("suggestions", {q: q}).then(function (L) { cb(L || []); }, function () { cb([]); }); }
    if (IGN_KO) return serveur();
    fetch(IGN + encodeURIComponent(q)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { var L = (j.features || []).map(function (f) { return f.properties && f.properties.label; }).filter(Boolean); if (L.length) cb(L); else serveur(); })
      .catch(function () { IGN_KO = true; serveur(); });
  }
  var SEQ = 0;
  function autoListe(inp, chercher, mini, delai) {
    var ul = el("ul", "propos"), t = null, sel = -1; ul.hidden = true; ul.setAttribute("role", "listbox");
    inp.parentNode.insertBefore(ul, inp.nextSibling);
    function fermer() { ul.hidden = true; ul.innerHTML = ""; sel = -1; }
    function choisir(v) { inp.value = v; fermer(); inp.dispatchEvent(new Event("change")); }
    inp.addEventListener("input", function () {
      clearTimeout(t); var q = inp.value.trim(); if (q.length < mini) return fermer();
      t = setTimeout(function () { var n = ++SEQ; chercher(q, function (L) {
        if (n !== SEQ || document.activeElement !== inp) return; ul.innerHTML = ""; sel = -1;
        if (!L.length) return fermer();
        L.forEach(function (v) { var li = el("li", "", v); li.setAttribute("role", "option"); li.addEventListener("mousedown", function (e) { e.preventDefault(); choisir(v); }); li.addEventListener("click", function () { choisir(v); }); ul.appendChild(li); });
        ul.hidden = false;
      }); }, delai);
    });
    inp.addEventListener("keydown", function (e) {
      if (ul.hidden) return; var li = ul.querySelectorAll("li");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + li.length) % li.length; Array.prototype.forEach.call(li, function (x, i) { x.classList.toggle("on", i === sel); }); }
      else if (e.key === "Enter" && sel >= 0) { e.preventDefault(); choisir(li[sel].textContent); }
      else if (e.key === "Escape") fermer();
    });
    inp.addEventListener("blur", function () { setTimeout(fermer, 200); });
  }
  ["cb-ch", "t-ch", "f-ch"].forEach(function (id) { autoListe($(id), chercherChantier, 1, 120); });
  autoListe($("t-dep-txt"), chercherAdresses, 4, 300); autoListe($("t-arr-txt"), chercherAdresses, 4, 300);

  /* ---------- fichiers : photo réduite (justificatifs, cartes grises) ou d'origine (tickets carte) ---------- */
  function lireFichier(f, ok) {   // justificatif : 1600 px JPEG, PDF tel quel
    if (f.type === "application/pdf") { var r = new FileReader(); r.onload = function () { ok({base64: r.result.split(",")[1], mime: "application/pdf"}, null); }; r.readAsDataURL(f); return; }
    reduire(f).then(function (u) { ok({base64: u.split(",")[1], mime: "image/jpeg"}, u); }, function () { ok(null, null); });
  }
  function telecharger(r) {
    var bin = atob(r.b64), u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([u], {type: "application/pdf"})), a = document.createElement("a");
    a.href = url; a.download = r.nom; a.target = "_blank"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }
  /* Ticket carte : le JPEG de l'appareil est mis tel quel dans le PDF (aucune recompression), comme dans l'application actuelle. */
  function lireOriginal(f, ok) {
    function octets(cb) { var r = new FileReader(); r.onload = function () { cb(new Uint8Array(r.result)); }; r.onerror = function () { ok(null); }; r.readAsArrayBuffer(f); }
    if (f.type === "application/pdf") return octets(function (b) { ok({bytes: b, mime: "application/pdf"}); });
    if (f.type === "image/jpeg") return octets(function (b) { ok(infosJpeg(b) ? {bytes: b, mime: "image/jpeg", url: URL.createObjectURL(f)} : null); });
    var img = new Image(), url = URL.createObjectURL(f);
    img.onload = function () {
      var c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext("2d").drawImage(img, 0, 0);
      c.toBlob(function (bl) { if (!bl) return ok(null); var r = new FileReader(); r.onload = function () { ok({bytes: new Uint8Array(r.result), mime: "image/jpeg", url: url}); }; r.readAsArrayBuffer(bl); }, "image/jpeg", 0.95);
    };
    img.onerror = function () { ok(null); }; img.src = url;
  }
  function infosJpeg(b) {
    var i = 2, o = 1, w = 0, h = 0, comp = 3;
    if (b[0] !== 0xFF || b[1] !== 0xD8) return null;
    while (i + 4 < b.length) {
      if (b[i] !== 0xFF) { i++; continue; }
      var m = b[i + 1], len = (b[i + 2] << 8) | b[i + 3];
      if (m === 0xE1 && b[i + 4] === 0x45 && b[i + 5] === 0x78 && b[i + 6] === 0x69 && b[i + 7] === 0x66) {
        var t = i + 10, le = b[t] === 0x49, u16 = function (p) { return le ? b[p] | (b[p + 1] << 8) : (b[p] << 8) | b[p + 1]; };
        var u32 = function (p) { return le ? (b[p] | (b[p + 1] << 8) | (b[p + 2] << 16)) + b[p + 3] * 16777216 : b[p] * 16777216 + ((b[p + 1] << 16) | (b[p + 2] << 8) | b[p + 3]); };
        var ifd = t + u32(t + 4), n = u16(ifd);
        for (var k = 0; k < n; k++) { var e = ifd + 2 + k * 12; if (u16(e) === 0x0112) { o = u16(e + 8); break; } }
      }
      if ((m >= 0xC0 && m <= 0xCF) && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) { h = (b[i + 5] << 8) | b[i + 6]; w = (b[i + 7] << 8) | b[i + 8]; comp = b[i + 9]; break; }
      if (m === 0xD9 || m === 0xDA) break;
      i += 2 + len;
    }
    return w && h ? {w: w, h: h, comp: comp, orient: [3, 6, 8].indexOf(o) !== -1 ? o : 1} : null;
  }
  function pdfDepuisPhotos(pages) {
    var morceaux = [], taille = 0, offsets = [], enc = new TextEncoder();
    function ecrireB(x) { var b = typeof x === "string" ? enc.encode(x) : x; morceaux.push(b); taille += b.length; }
    function objet(n, corps, flux) { offsets[n] = taille; ecrireB(n + " 0 obj\n" + corps); if (flux) { ecrireB("\nstream\n"); ecrireB(flux); ecrireB("\nendstream"); } ecrireB("\nendobj\n"); }
    var n = pages.length, kids = [];
    for (var i = 0; i < n; i++) kids.push((3 + i * 3) + " 0 R");
    ecrireB("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    objet(1, "<< /Type /Catalog /Pages 2 0 R >>");
    objet(2, "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + n + " >>");
    pages.forEach(function (p, i) {
      var J = infosJpeg(p.bytes), tourne = J.orient === 6 || J.orient === 8;
      var lw = tourne ? J.h : J.w, lh = tourne ? J.w : J.h, k = 842 / Math.max(lw, lh);
      var W = Math.round(lw * k * 100) / 100, H = Math.round(lh * k * 100) / 100;
      var m = J.orient === 3 ? [-W, 0, 0, -H, W, H] : J.orient === 6 ? [0, -H, W, 0, 0, H] : J.orient === 8 ? [0, H, -W, 0, W, 0] : [W, 0, 0, H, 0, 0];
      var cs = J.comp === 1 ? "/DeviceGray" : J.comp === 4 ? "/DeviceCMYK /Decode [1 0 1 0 1 0 1 0]" : "/DeviceRGB";
      var contenu = "q " + m.join(" ") + " cm /Im" + i + " Do Q", o = 3 + i * 3;
      objet(o, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + W + " " + H + "] /Resources << /XObject << /Im" + i + " " + (o + 2) + " 0 R >> >> /Contents " + (o + 1) + " 0 R >>");
      objet(o + 1, "<< /Length " + enc.encode(contenu).length + " >>", contenu);
      objet(o + 2, "<< /Type /XObject /Subtype /Image /Width " + J.w + " /Height " + J.h + " /ColorSpace " + cs + " /BitsPerComponent 8 /Filter /DCTDecode /Length " + p.bytes.length + " >>", p.bytes);
    });
    var xref = taille, nb = 3 + n * 3, x = "xref\n0 " + nb + "\n0000000000 65535 f \n";
    for (var j = 1; j < nb; j++) x += ("000000000" + offsets[j]).slice(-10) + " 00000 n \n";
    ecrireB(x + "trailer\n<< /Size " + nb + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF\n");
    var out = new Uint8Array(taille), pos = 0;
    morceaux.forEach(function (b) { out.set(b, pos); pos += b.length; });
    return out;
  }
  function enBase64(b) { var s = "", t = 0x8000; for (var i = 0; i < b.length; i += t) s += String.fromCharCode.apply(null, b.subarray(i, i + t)); return btoa(s); }

  /* ---------- CARTE DE LA SOCIÉTÉ ---------- */
  var PAGES_CB = [], JETON_CB = "", CB_MAX = 20 * 1024 * 1024;
  function preparerCarte() { $("cb-ok").hidden = true; dessinerPagesCb(); chargerNdf(afficherTickets); afficherTickets(); }
  function dessinerPagesCb() {
    var Z = $("cb-pages"); Z.innerHTML = "";
    PAGES_CB.forEach(function (p, i) {
      var d = el("div", "pg"), v;
      if (p.url) { v = el("img"); v.src = p.url; v.alt = "Page " + (i + 1); } else v = el("div", "pdfp", "PDF");
      var x = el("button", "", "✕"); x.type = "button"; x.setAttribute("aria-label", "Retirer la page " + (i + 1));
      x.addEventListener("click", function () { PAGES_CB.splice(i, 1); dessinerPagesCb(); });
      d.appendChild(v); d.appendChild(x); d.appendChild(el("i", "", "page " + (i + 1))); Z.appendChild(d);
    });
    var pdf = PAGES_CB.length === 1 && PAGES_CB[0].mime === "application/pdf";
    Z.hidden = !PAGES_CB.length; $("cb-vide").hidden = !!PAGES_CB.length;
    $("cb-photo").textContent = PAGES_CB.length ? "+ Photo d'une autre page" : "Prendre une photo";
    $("cb-photo").disabled = $("cb-fichier").disabled = pdf || PAGES_CB.length >= 10;
    $("cb-fichier").textContent = PAGES_CB.length ? "+ Depuis la galerie" : "Choisir un fichier";
  }
  $("cb-photo").addEventListener("click", function () { $("cb-in-photo").click(); });
  $("cb-fichier").addEventListener("click", function () { $("cb-in-fichier").click(); });
  ["cb-in-photo", "cb-in-fichier"].forEach(function (id) {
    $(id).addEventListener("change", function () {
      var f = this.files[0], inp = this; if (!f) return;
      if (f.type === "application/pdf" && PAGES_CB.length) { inp.value = ""; return msg("cb-msg", "Un PDF s'envoie seul : retirez d'abord les photos.", "err"); }
      msg("cb-msg", "Lecture de la photo…");
      lireOriginal(f, function (c) {
        inp.value = "";
        if (!c) return msg("cb-msg", "Photo illisible : reprenez-la.", "err");
        var total = PAGES_CB.reduce(function (t, p) { return t + p.bytes.length; }, 0) + c.bytes.length;
        if (total > CB_MAX) return msg("cb-msg", "Trop lourd pour un seul envoi (20 Mo au maximum) : envoyez ce ticket en deux fois.", "err");
        msg("cb-msg", ""); if (!PAGES_CB.length) JETON_CB = nouveauJeton();
        PAGES_CB.push(c); dessinerPagesCb();
      });
    });
  });
  $("cb-envoyer").addEventListener("click", function () {
    if (!PAGES_CB.length) return msg("cb-msg", "Prenez d'abord le ticket en photo.", "err");
    if (enTest("cb-msg")) return;
    var pdf; try { pdf = PAGES_CB[0].mime === "application/pdf" ? PAGES_CB[0].bytes : pdfDepuisPhotos(PAGES_CB); } catch (e) { return msg("cb-msg", "Impossible de préparer le PDF : reprenez les photos.", "err"); }
    var ch = $("cb-ch").value.trim(), b = this; b.disabled = true; msg("cb-msg", "");
    envoiAvec({titre: "Envoi du ticket…", sous: PAGES_CB.length + (PAGES_CB.length > 1 ? " pages" : " page") + (ch ? " · " + ch : ""), duree: 5 + 0.8 * PAGES_CB.length, etapes: "mail", couleur: "var(--cb)"},
      function () { return api("ticket", {jeton: JETON_CB, chantier: ch, nbPages: PAGES_CB.length, pages: [{base64: enBase64(pdf), mime: "application/pdf"}]}); }).then(function (L) {
      b.disabled = false; msg("cb-msg", ""); if (ch) retenirChantiers([ch]);
      if (N) { N.tickets = L || []; ecrire(K("ndf"), JSON.stringify(N)); }
      PAGES_CB = []; JETON_CB = ""; $("cb-ch").value = ""; dessinerPagesCb(); afficherTickets();
      $("cb-ok").textContent = "✓ Ticket envoyé à la comptabilité de " + nomSociete() + ". Rien d'autre à faire."; $("cb-ok").hidden = false; window.scrollTo(0, 0);
    }, function (e) { b.disabled = false; reseauMsg("cb-msg", e); });   // même jeton si on réessaie : pas de doublon
  });
  function afficherTickets() {
    var L = $("cb-liste"); L.innerHTML = "";
    var T = (N && N.tickets) || [];
    if (!T.length) { L.appendChild(el("p", "vide", N ? "Aucun ticket envoyé pour le moment." : "Chargement…")); return; }
    T.forEach(function (x) {
      var r = el("div", "ln"), g = el("span", "j");
      g.appendChild(el("b", "", String(x.le).slice(0, 10) + " · " + (x.chantier || "Sans chantier")));
      r.appendChild(g); r.appendChild(el("span", "note", x.pages + " page" + (x.pages > 1 ? "s" : ""))); L.appendChild(r);
    });
  }

  /* ---------- NOTE DE FRAIS : calcul des IK (barème officiel, cumul de l'année par véhicule) ---------- */
  function montantAnnuel(d, cv, elec) {
    var b = N.bareme.cv[Math.max(3, Math.min(7, Number(cv) || 3))], m;
    if (d <= 5000) m = d * b.a; else if (d <= 20000) m = d * b.b + b.c; else m = d * b.e;
    return elec ? m * N.bareme.majorationElectrique : m;
  }
  function calculIK(lignes) {
    var cum = JSON.parse(JSON.stringify(N.cumuls || {}));
    lignes.filter(function (l) { return l.type === "IK"; })
      .sort(function (a, b) { return String(a.date).localeCompare(String(b.date)) || String(a.id).localeCompare(String(b.id)); })
      .forEach(function (l) {
        var k = String(l.date).slice(0, 4) + "|" + l.vehicule, av = cum[k] || 0, km = num(l.km);
        l.montantIK = Math.round((montantAnnuel(av + km, l.cv, vrai(l.electrique)) - montantAnnuel(av, l.cv, vrai(l.electrique))) * 100) / 100;
        l.seuil = N.seuils.filter(function (s) { return av <= s && av + km > s; })[0] || 0;
        l.cumulApres = av + km; cum[k] = av + km;
      });
    return cum;
  }
  function totaux() {
    calculIK(N.lignes);
    var ik = N.lignes.filter(function (l) { return l.type === "IK"; }), fr2 = N.lignes.filter(function (l) { return l.type === "Frais"; });
    var s = function (L, c) { return Math.round(L.reduce(function (t, l) { return t + num(l[c]); }, 0) * 100) / 100; };
    return {ik: ik, frais: fr2, km: s(ik, "km"), totIK: s(ik, "montantIK"), totFrais: s(fr2, "ttc"), tva: s(fr2, "tva")};
  }
  function vehicule(id) { return ((N && N.vehicules) || []).filter(function (v) { return v.id === id; })[0]; }
  function vehiculesOK() { return ((N && N.vehicules) || []).filter(function (v) { return v.carteId; }); }
  function kmEnCours(v, an) { return N.lignes.filter(function (l) { return l.type === "IK" && l.vehicule === v && String(l.date).slice(0, 4) === an; }).reduce(function (t, l) { return t + num(l.km); }, 0); }
  function compteur(v, an, enCours) {
    var c = num((N.cumuls || {})[an + "|" + v.id]) + (enCours || 0), s = N.seuils.filter(function (x) { return c < x; })[0] || null, b = el("div", "cpt-km");
    b.appendChild(el("div", "", v.nom + " · " + an + " : " + nbFr(c) + " km" + (enCours ? " (dont " + nbFr(enCours) + " km dans la note en cours)" : "")));
    if (s) {
      var bas = N.seuils.filter(function (x) { return x < s; }).pop() || 0, pct = Math.max(0, Math.min(100, (c - bas) / (s - bas) * 100));
      var bar = el("div", "barre" + (s - c <= 500 ? " proche" : "")), i = el("i"); i.style.width = pct + "%"; bar.appendChild(i); b.appendChild(bar);
      b.appendChild(el("span", "note", "Encore " + nbFr(s - c) + " km avant le changement de tranche des " + nbFr(s) + " km."));
    } else b.appendChild(el("span", "note", "Au-delà de 20 000 km : dernière tranche du barème."));
    return b;
  }

  /* ---------- NOTE DE FRAIS : écran principal ---------- */
  function afficherNote() {
    if (!N) { $("n-liste").innerHTML = ""; $("n-liste").appendChild(el("p", "vide", "Chargement de votre note…")); return; }
    var t = totaux(), L = $("n-liste"); L.innerHTML = "";
    var rf = N.refus; $("n-refus").hidden = !rf;
    if (rf) $("n-refus").textContent = "Votre note du " + rf.periode + " a été refusée par " + rf.par + " le " + rf.le + " : « " + rf.motif + " ». Ses lignes sont revenues ci-dessous : corrigez-les puis renvoyez la note.";
    $("n-nb").textContent = N.lignes.length ? N.lignes.length + " ligne" + (N.lignes.length > 1 ? "s" : "") : "";
    if (!N.lignes.length) L.appendChild(el("p", "vide", "Aucune ligne pour le moment : ajoutez un trajet ou un frais."));
    N.lignes.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }).forEach(function (l) {
      var r = el("button", "ln"), g = el("span", "j"); r.type = "button";
      var ik = l.type === "IK";
      g.appendChild(el("b", "", (ik ? "Trajet" : l.categorie) + " · " + fr(String(l.date)).slice(0, 5)));
      g.appendChild(el("small", "", ik ? [l.depart].concat(l.etapes ? [l.etapes] : [], [l.arrivee]).join(" → ") + (vrai(l.allerRetour) ? " → retour" : "") + " · " + nbFr(l.km) + " km" + (l.chantier ? " · " + l.chantier : "")
                                       : [l.description, l.chantier, l.tva ? "TVA " + eur(l.tva) : ""].filter(Boolean).join(" · ") || "Justificatif en photo"));
      if (l.seuil) g.appendChild(el("span", "al", "Passage des " + nbFr(l.seuil) + " km : changement de tranche du barème."));
      r.appendChild(g); r.appendChild(el("span", "m", eur(ik ? l.montantIK : l.ttc)));
      r.addEventListener("click", function () { if (ik) ouvrirTrajet(l); else ouvrirFrais(l); });
      L.appendChild(r);
    });
    var T = $("n-tot"); T.innerHTML = "";
    function ln(a, b, c) { var d = el("div", "tot-l" + (c ? " " + c : "")); d.appendChild(el("span", "", a)); d.appendChild(el("span", "", b)); T.appendChild(d); }
    if (t.ik.length) ln("Indemnités kilométriques (" + nbFr(t.km) + " km)", eur(t.totIK));
    if (t.frais.length) ln("Frais TTC (dont TVA récupérable " + eur(t.tva) + ")", eur(t.totFrais));
    if (N.lignes.length) ln("Total à rembourser", eur(t.totIK + t.totFrais), "big");
    var C = $("n-cpt"), an = String(new Date().getFullYear()); C.innerHTML = "";
    var vs = (N.vehicules || []).filter(function (v) { return num((N.cumuls || {})[an + "|" + v.id]) || kmEnCours(v.id, an); });
    C.hidden = !vs.length;
    if (vs.length) { C.appendChild(el("b", "", "Kilomètres " + an + " par véhicule")); vs.forEach(function (v) { C.appendChild(compteur(v, an, kmEnCours(v.id, an))); }); }
    var soc = (N.societes || []).filter(function (s) { return s.code === N.salarie.societe; })[0];
    $("n-dest").textContent = soc ? "Envoyée " + (N.valideur ? "à " + N.valideur + " " : "") + "(comptabilité " + soc.nom + ") pour validation" + (N.salarie.email ? ", copie à " + N.salarie.email : "") + ". Gardez vos tickets papier jusqu'au remboursement." : "Société non renseignée : prévenez Alexandre.";
    $("n-envoi").disabled = $("n-apercu").disabled = !N.lignes.length || !soc;
    afficherDerniere();
  }
  $("b-trajet").addEventListener("click", function () { ouvrirTrajet(null); });
  $("b-frais").addEventListener("click", function () { ouvrirFrais(null); });
  $("n-apercu").addEventListener("click", function () {
    var b = this; b.disabled = true; msg("n-msg", "");
    envoiAvec({titre: "Création de l'aperçu…", sous: "Rien n'est envoyé", duree: 6, etapes: "pdf"}, function () { return api("apercu"); }).then(function (r) { b.disabled = false; telecharger(r); msg("n-msg", "Aperçu ouvert (rien n'a été envoyé)." + (r.joints ? " " + r.joints + " justificatif(s) PDF seront joints au mail en plus." : ""), "ok"); },
      function (e) { b.disabled = false; reseauMsg("n-msg", e); });
  });
  var T_CONF = 0;
  $("n-envoi").addEventListener("click", function () {
    var b = this;
    if (!b.dataset.c) { b.dataset.c = "1"; b.classList.add("b-ar"); b.textContent = "Confirmer l'envoi"; clearTimeout(T_CONF); T_CONF = setTimeout(function () { delete b.dataset.c; b.classList.remove("b-ar"); b.textContent = "Envoyer ma note"; }, 8000); return; }
    clearTimeout(T_CONF); delete b.dataset.c; b.classList.remove("b-ar"); b.textContent = "Envoyer ma note";
    if (enTest("n-msg")) return;
    var t = totaux(), nj = t.frais.length;
    b.disabled = $("n-apercu").disabled = true; msg("n-msg", "");
    envoiAvec({titre: "Envoi de votre note…", sous: "Note de " + eur(t.totIK + t.totFrais) + (nj ? " · " + nj + (nj > 1 ? " justificatifs" : " justificatif") : "") + (t.ik.length ? " · " + t.ik.length + (t.ik.length > 1 ? " trajets" : " trajet") : ""),
               duree: 8 + 1.5 * nj, etapes: "note"}, function () { return api("envoyerNote"); }).then(function (r) {
      msg("n-msg", ""); $("n-ok").textContent = "✓ Note de " + eur(r.total) + " envoyée à " + r.a + " pour validation" + (r.copie ? " (copie à " + r.copie + ")" : "") + ". La note repart à zéro.";
      $("n-ok").hidden = false; window.scrollTo(0, 0); chargerNdf(afficherNote);
    }, function (e) { reseauMsg("n-msg", e); afficherNote(); });
  });
  function afficherDerniere() {
    var b = $("n-derniere"), d = N.derniere; b.innerHTML = ""; b.hidden = !d; if (!d) return;
    var valide = d.statut === "Validée";
    b.appendChild(el("b", "", "Dernière note envoyée"));
    b.appendChild(el("span", "note", "Le " + d.envoyeLe + " · période du " + d.periode + " · " + eur(d.total)));
    b.appendChild(el("span", valide ? "badge-ok" : "badge-ko", valide ? "Validée par " + d.par + " le " + d.le : d.statut === "À valider" ? "En attente de validation" : d.statut));
    var dl = el("button", "sec b-nf2", "Télécharger son PDF"); dl.type = "button";
    dl.addEventListener("click", function () { dl.disabled = true; envoiAvec({titre: "Préparation du PDF…", duree: 5, etapes: "pdf"}, function () { return api("pdfDerniere"); }).then(function (r) { dl.disabled = false; telecharger(r); }, function (e) { dl.disabled = false; reseauMsg("n-msg", e); }); });
    var bx = el("div", "deux"); bx.appendChild(dl);
    if (!valide) {
      var r = el("button", "sec rouge-sec", "Rouvrir pour corriger"); r.type = "button";
      r.addEventListener("click", function () {
        if (!r.dataset.c) { r.dataset.c = "1"; r.classList.add("conf"); r.textContent = "Confirmer : rouvrir"; setTimeout(function () { delete r.dataset.c; r.classList.remove("conf"); r.textContent = "Rouvrir pour corriger"; }, 8000); return; }
        if (enTest("n-msg")) return;
        r.disabled = true; msg("n-msg", "");
        envoiAvec({titre: "Réouverture de la note…", sous: "La comptabilité est prévenue", duree: 5, etapes: "simple"}, function () { return api("rouvrir"); }).then(function (d2) { d2.valideur = N.valideur; N = d2; $("n-ok").hidden = true; ecrire(K("ndf"), JSON.stringify(N)); afficherNote(); msg("n-msg", "Note rouverte : la comptabilité est prévenue. Corrigez les lignes puis renvoyez-la.", "ok"); },
          function (e) { r.disabled = false; reseauMsg("n-msg", e); });
      });
      bx.appendChild(r);
      b.appendChild(el("span", "note", "Une erreur ? Rouvrez-la : ses lignes reviennent ici, la comptabilité est prévenue qu'une version corrigée va suivre."));
    }
    b.appendChild(bx);
  }

  /* ---------- TRAJET ---------- */
  var EDIT_T = null, CALC = "";
  function remplirSites(s) {
    s.innerHTML = ""; s.appendChild(new Option("—", ""));
    (N.sites || []).forEach(function (x) { s.appendChild(new Option(x.nom, x.adresse)); });
    s.appendChild(new Option("Autre adresse…", "*"));
  }
  function adresse(id) { var v = $(id).value; return v === "*" ? $(id + "-txt").value.trim() : v; }
  function libAdresse(id) { var s = $(id); return s.value === "*" ? $(id + "-txt").value.trim() : (s.value ? s.options[s.selectedIndex].text : ""); }
  function choisirAdresse(id, lib) {
    var s = $(id), i = Array.prototype.findIndex.call(s.options, function (o) { return o.text === lib; });
    if (i > 0) { s.selectedIndex = i; $(id + "-txt").hidden = true; } else { s.value = lib ? "*" : ""; $(id + "-txt").hidden = !lib; $(id + "-txt").value = lib || ""; }
  }
  ["t-dep", "t-arr"].forEach(function (id) { $(id).addEventListener("change", function () { $(id + "-txt").hidden = $(id).value !== "*"; if ($(id).value === "*") $(id + "-txt").focus(); majTrajet(); }); });
  var nE = 0;
  function ajouterEtape(lib) {
    if ($("t-etapes").children.length >= 8) return msg("t-msg", "8 étapes au maximum.", "err");
    var i = ++nE, b = el("div", "etape ac");
    b.innerHTML = "<div class='tete'><label for='t-e" + i + "'>Étape</label><button type='button' class='sec mini'>Retirer</button></div><select id='t-e" + i + "'></select><input id='t-e" + i + "-txt' placeholder=\"Adresse de l'étape\" hidden autocomplete='off'>";
    var s = b.querySelector("select"); remplirSites(s); autoListe(b.querySelector("input"), chercherAdresses, 4, 300);
    s.addEventListener("change", function () { $(s.id + "-txt").hidden = s.value !== "*"; if (s.value === "*") $(s.id + "-txt").focus(); majTrajet(); });
    b.querySelector("button").addEventListener("click", function () { b.remove(); numeroter(); majTrajet(); });
    $("t-etapes").appendChild(b); if (lib) choisirAdresse(s.id, lib); numeroter();
  }
  function numeroter() { Array.prototype.forEach.call($("t-etapes").children, function (b, i) { b.querySelector("label").textContent = "Étape " + (i + 1); }); }
  function etapes() { return Array.prototype.map.call($("t-etapes").querySelectorAll("select"), function (s) { return {adr: adresse(s.id), lib: libAdresse(s.id)}; }).filter(function (x) { return x.adr; }); }
  function signatureT() { return [adresse("t-dep")].concat(etapes().map(function (x) { return x.adr; }), [adresse("t-arr")]).join("|"); }
  $("t-add").addEventListener("click", function () { ajouterEtape(""); });
  function ouvrirTrajet(l) {
    if (!N) return;
    EDIT_T = l ? l.id : null; CALC = ""; msg("t-msg", ""); msg("t-info", "");
    var s = $("t-veh"); s.innerHTML = "";
    vehiculesOK().forEach(function (v) { s.appendChild(new Option(v.nom + (vrai(v.electrique) ? " (élec.)" : ""), v.id)); });
    if (!vehiculesOK().length) s.appendChild(new Option((N.vehicules || []).length ? "Ajoutez la carte grise dans Mon profil" : "Ajoutez un véhicule dans Mon profil", ""));
    remplirSites($("t-dep")); remplirSites($("t-arr")); $("t-etapes").innerHTML = "";
    $("t-date").value = l ? l.date : ajd(); $("t-ar").checked = l ? vrai(l.allerRetour) : false; $("t-km").value = l ? String(l.km).replace(".", ",") : "";
    $("t-ch").value = l ? l.chantier || "" : ""; $("t-mot").value = l ? l.description || "" : "";
    choisirAdresse("t-dep", l ? l.depart : ""); choisirAdresse("t-arr", l ? l.arrivee : "");
    if (l) { s.value = l.vehicule; String(l.etapes || "").split(" → ").filter(Boolean).forEach(ajouterEtape); }
    $("t-titre").textContent = l ? "Trajet du " + fr(String(l.date)).slice(0, 5) : "Trajet en véhicule personnel";
    $("t-ok").textContent = l ? "Enregistrer la modification" : "Ajouter le trajet"; $("t-suppr").hidden = !l; $("t-suppr").classList.remove("conf"); delete $("t-suppr").dataset.c; $("t-suppr").textContent = "Supprimer ce trajet";
    if (!vehiculesOK().length) msg("t-msg", "Ajoutez votre véhicule et sa carte grise dans « Mon profil » (touchez votre nom sur l'accueil).", "err");
    majTrajet(); aller("trajet");
  }
  $("t-calc").addEventListener("click", function () {
    var a = adresse("t-dep"), b = adresse("t-arr"), et = etapes(), ar = $("t-ar").checked;
    if (!a || !b) return msg("t-msg", "Choisissez le départ et l'arrivée.", "err");
    msg("t-msg", ""); msg("t-info", "Calcul de la distance…"); var bt = this; bt.disabled = true;
    api("distance", {depart: a, arrivee: b, etapes: et.map(function (x) { return x.adr; }), retour: ar}).then(function (r) {
      bt.disabled = false; CALC = signatureT(); $("t-km").value = String(r.total).replace(".", ",");
      var pts = [libAdresse("t-dep")].concat(et.map(function (x) { return x.lib; }), [libAdresse("t-arr")]).concat(ar ? [libAdresse("t-dep")] : []);
      msg("t-info", nbFr(r.total) + " km par la route : " + pts.map(function (p, i) { return i ? "→ " + p + (r.legs[i - 1] != null ? " (" + nbFr(r.legs[i - 1]) + " km)" : "") : p; }).join(" ") + "." +
        (r.adresses && r.adresses.length ? " Adresses comprises par Google Maps : " + r.adresses.join(" → ") + "." : ""), "ok");
      majTrajet();
    }, function (e) { bt.disabled = false; msg("t-info", ""); reseauMsg("t-msg", e); });
  });
  $("t-ar").addEventListener("change", function () {
    if (CALC && CALC === signatureT()) return $("t-calc").click();
    var k = num($("t-km").value); if (!k) return;
    if (etapes().length) return msg("t-msg", "Touchez « Calculer » pour mettre à jour les kilomètres.", "err");
    $("t-km").value = String(Math.round(($("t-ar").checked ? k * 2 : k / 2) * 10) / 10).replace(".", ","); majTrajet();
  });
  ["t-km", "t-veh", "t-date"].forEach(function (id) { $(id).addEventListener("input", majTrajet); $(id).addEventListener("change", majTrajet); });
  function majTrajet() {
    var v = vehicule($("t-veh").value), km = num($("t-km").value); $("t-seuil").hidden = true;
    if (!N || !v || !km || !$("t-date").value) { $("t-res").hidden = true; return; }
    var essai = N.lignes.filter(function (l) { return l.id !== EDIT_T; }).concat([{id: "zzzz", type: "IK", date: $("t-date").value, km: km, vehicule: v.id, cv: v.cv, electrique: v.electrique}]);
    calculIK(essai); var x = essai[essai.length - 1];
    $("t-res").hidden = false; $("t-res").textContent = nbFr(km) + " km → " + eur(x.montantIK) + " d'indemnités";
    if (x.seuil) { $("t-seuil").hidden = false; $("t-seuil").textContent = "Avec ce trajet, « " + v.nom + " » dépasse " + nbFr(x.seuil) + " km en " + String(x.date).slice(0, 4) + " (" + nbFr(x.cumulApres) + " km) : le barème change de tranche, le montant par km est plus bas à partir de maintenant, c'est normal."; }
  }
  $("t-ok").addEventListener("click", function () {
    var v = vehicule($("t-veh").value), km = num($("t-km").value);
    if (!v) return msg("t-msg", "Ajoutez votre véhicule et sa carte grise dans « Mon profil ».", "err");
    if (!v.carteId) return msg("t-msg", "Ajoutez la carte grise de ce véhicule dans « Mon profil ».", "err");
    if (!$("t-date").value || !adresse("t-dep") || !adresse("t-arr") || !km) return msg("t-msg", "Date, départ, arrivée et kilomètres sont obligatoires.", "err");
    if (enTest("t-msg")) return;
    var l = {id: EDIT_T || undefined, type: "IK", date: $("t-date").value, depart: libAdresse("t-dep"), arrivee: libAdresse("t-arr"),
             etapes: etapes().map(function (x) { return x.lib; }).join(" → "), allerRetour: $("t-ar").checked, km: km,
             vehicule: v.id, vehiculeNom: v.nom, cv: v.cv, electrique: vrai(v.electrique), description: $("t-mot").value.trim(), chantier: $("t-ch").value.trim()};
    var b = this, ed = !!EDIT_T, alerte = $("t-seuil").hidden ? "" : " " + $("t-seuil").textContent; b.disabled = true; msg("t-msg", "Enregistrement…");
    api("ligne", {ligne: l}).then(function (L) {
      b.disabled = false; N.lignes = L; ecrire(K("ndf"), JSON.stringify(N)); if (l.chantier) retenirChantiers([l.chantier]);
      $("n-ok").textContent = (ed ? "✓ Trajet modifié." : "✓ Trajet ajouté à la note.") + alerte; $("n-ok").hidden = false; history.back();
    }, function (e) { b.disabled = false; reseauMsg("t-msg", e); });
  });

  /* ---------- FRAIS ---------- */
  var EDIT_F = null, PHOTO = null;
  function categorie() { return ((N && N.categories) || []).filter(function (c) { return c.nom === $("f-cat").value; })[0] || {tva: true}; }
  function majTva() {
    var t = $("f-taux").value, ttc = num($("f-ttc").value), r = {"20 %": 0.2, "10 %": 0.1, "5,5 %": 0.055, "0 %": 0}[t];
    if (t === "plusieurs") { $("f-tva").value = ""; $("f-tva").placeholder = "total de TVA du ticket"; return; }
    $("f-tva").placeholder = ""; $("f-tva").value = ttc ? String(Math.round((ttc - ttc / (1 + r)) * 100) / 100).replace(".", ",") : "";
  }
  $("f-taux").addEventListener("change", majTva); $("f-ttc").addEventListener("input", majTva);
  /* V3.20 — restaurant : midi / soir, collègues présents (choisis dans la liste des salariés du groupe) */
  var RP = {moment: "", avec: "", ids: []};
  function rpMaj() {
    var resto = $("f-cat").value === "Restaurant"; $("f-repas").hidden = !resto;
    [["f-rp-moment", RP.moment], ["f-rp-avec", RP.avec]].forEach(function (x) { [].forEach.call($(x[0]).children, function (b) { b.classList.toggle("on", b.dataset.v === x[1]); }); });
    $("f-rp-midi").hidden = RP.moment !== "midi"; $("f-rp-liste").hidden = RP.avec !== "oui";
    var C = (N && N.collegues) || [], nom = function (id) { var c = C.filter(function (x) { return x.id === id; })[0]; return c ? c.nom : id; }, ch = $("f-rp-chips"); ch.innerHTML = "";
    RP.ids.forEach(function (id) { var sp = el("span"); sp.appendChild(document.createTextNode(nom(id))); var x = el("i"); x.textContent = "×"; x.setAttribute("aria-label", "Retirer"); x.onclick = function () { RP.ids = RP.ids.filter(function (y) { return y !== id; }); rpMaj(); }; sp.appendChild(x); ch.appendChild(sp); });
    $("f-rp-info").textContent = "Repas payé par la société : pas de panier ce midi pour vous" + (RP.avec === "oui" && RP.ids.length ? " et pour " + (RP.ids.length > 1 ? "eux" : "lui / elle") : "") + ".";
  }
  [["f-rp-moment", "moment"], ["f-rp-avec", "avec"]].forEach(function (x) { [].forEach.call($(x[0]).children, function (b) { b.addEventListener("click", function () { RP[x[1]] = b.dataset.v; if (x[1] === "avec" && b.dataset.v === "oui" && !RP.ids.length) rpOuvrir(); rpMaj(); }); }); });
  function nomSoc(c) { var x = ((N && N.societes) || []).filter(function (s) { return s.code === c; })[0]; return x ? x.nom : c; }
  function rpListe() {
    var C = (N && N.collegues) || [], q = $("f-rp-rech").value.trim().toLowerCase(), moi = (ACC && ACC.salarie && ACC.salarie.societe) || "", L = $("f-rp-l"); L.innerHTML = "";
    var nos = C.filter(function (c) { return c.societe === moi && (!q || c.nom.toLowerCase().indexOf(q) > -1); }), autres = q ? C.filter(function (c) { return c.societe !== moi && c.nom.toLowerCase().indexOf(q) > -1; }) : [];
    var ligne = function (c, soc) { var lb = el("label"), cb = el("input"); cb.type = "checkbox"; cb.checked = RP.ids.indexOf(c.id) > -1; cb.onchange = function () { if (cb.checked) { if (RP.ids.indexOf(c.id) < 0) RP.ids.push(c.id); } else RP.ids = RP.ids.filter(function (y) { return y !== c.id; }); $("f-rp-ok").textContent = "Valider (" + RP.ids.length + " collègue" + (RP.ids.length > 1 ? "s" : "") + ")"; };
      lb.appendChild(cb); lb.appendChild(document.createTextNode(c.nom)); if (soc) { var s = el("span", "rp-s"); s.textContent = nomSoc(c.societe); lb.appendChild(s); } L.appendChild(lb); };
    var g = el("div", "rp-g"); g.textContent = "Votre société · " + nomSoc(moi); L.appendChild(g);
    nos.forEach(function (c) { ligne(c, false); }); if (!nos.length) { var v = el("p", "note"); v.textContent = q ? "Personne avec ce nom." : "Aucun autre salarié dans votre société."; L.appendChild(v); }
    var g2 = el("div", "rp-g"); g2.textContent = "Autres sociétés du groupe"; L.appendChild(g2);
    if (!q) { var a = el("p", "note"); a.textContent = "Tapez le nom dans la recherche (ex. un salarié d'une autre société sur le même chantier)."; L.appendChild(a); }
    autres.forEach(function (c) { ligne(c, true); });
    $("f-rp-ok").textContent = "Valider (" + RP.ids.length + " collègue" + (RP.ids.length > 1 ? "s" : "") + ")";
  }
  function rpOuvrir() { $("f-rp-rech").value = ""; $("f-rp-sous").textContent = ($("f-date").value ? fr($("f-date").value) + " · " : "") + "midi"; rpListe(); $("f-rp-voile").hidden = false; }
  $("f-rp-rech").addEventListener("input", rpListe);
  $("f-rp-ajout").addEventListener("click", rpOuvrir);
  $("f-rp-ok").addEventListener("click", function () { $("f-rp-voile").hidden = true; if (!RP.ids.length) RP.avec = "non"; rpMaj(); });
  $("f-rp-voile").addEventListener("click", function (e) { if (e.target === this) { this.hidden = true; if (!RP.ids.length) RP.avec = "non"; rpMaj(); } });
  $("f-cat").addEventListener("change", function () {
    rpMaj();
    var c = categorie(); $("f-taux-bloc").hidden = $("f-tva-bloc").hidden = !c.tva;
    if (c.taux) $("f-taux").value = c.taux;
    var n = c.note || (c.tva ? "" : "TVA non récupérable : seul le montant TTC est saisi.");
    $("f-catnote").hidden = !n; $("f-catnote").textContent = n; majTva();
  });
  function apercuFrais(texte, url) {
    var A = $("f-apercu"); A.innerHTML = "";
    if (url) { var im = el("img"); im.src = url; im.alt = "Justificatif"; im.style.maxWidth = "100%"; im.style.maxHeight = "100%"; im.style.objectFit = "contain"; A.appendChild(im); } else A.textContent = texte;
  }
  $("f-photo").addEventListener("click", function () { $("f-in-photo").click(); });
  $("f-fichier").addEventListener("click", function () { $("f-in-fichier").click(); });
  ["f-in-photo", "f-in-fichier"].forEach(function (id) {
    $(id).addEventListener("change", function () {
      var f = this.files[0], inp = this; if (!f) return; apercuFrais("Préparation…");
      lireFichier(f, function (c, data) { inp.value = ""; if (!c) return apercuFrais("Fichier illisible : reprenez la photo."); PHOTO = c; apercuFrais("PDF prêt : " + f.name, data); });
    });
  });
  function ouvrirFrais(l) {
    if (!N) return;
    EDIT_F = l ? l.id : null; PHOTO = null; msg("f-msg", "");
    var S = $("f-cat"); if (S.options.length < 2) (N.categories || []).forEach(function (c) { S.appendChild(new Option(c.nom, c.nom)); });
    var ids0 = l && l.collegues ? String(l.collegues).split(",").filter(String) : [];   // V3.20
    RP = {moment: l ? String(l.repas || "") : "", avec: ids0.length ? "oui" : (l && l.repas === "midi" ? "non" : ""), ids: ids0}; $("f-rp-voile").hidden = true;
    $("f-date").value = l ? l.date : ajd(); S.value = l ? l.categorie : ""; S.dispatchEvent(new Event("change"));
    $("f-desc").value = l ? l.description || "" : ""; $("f-ch").value = l ? l.chantier || "" : ""; $("f-ttc").value = l ? String(l.ttc).replace(".", ",") : "";
    if (l && /%/.test(l.tauxTva)) $("f-taux").value = l.tauxTva; else if (l && l.tauxTva === "plusieurs taux") $("f-taux").value = "plusieurs";
    $("f-tva").value = l ? String(l.tva || "").replace(".", ",") : "";
    apercuFrais(l ? "Justificatif déjà enregistré : reprenez une photo seulement pour le remplacer." : "Prenez le ticket en photo (ou choisissez un PDF).");
    $("f-titre").textContent = l ? l.categorie + " du " + fr(String(l.date)).slice(0, 5) : "Frais";
    $("f-ok").textContent = l ? "Enregistrer la modification" : "Ajouter le frais"; $("f-suppr").hidden = !l; $("f-suppr").classList.remove("conf"); delete $("f-suppr").dataset.c; $("f-suppr").textContent = "Supprimer ce frais";
    aller("frais");
  }
  $("f-ok").addEventListener("click", function () {
    var ttc = num($("f-ttc").value), c = categorie();
    if (!$("f-cat").value || !ttc || !$("f-date").value) return msg("f-msg", "Date, nature et montant TTC sont obligatoires.", "err");
    if (!PHOTO && !EDIT_F) return msg("f-msg", "Prenez la photo du justificatif.", "err");
    if ($("f-cat").value === "Restaurant" && !RP.moment) return msg("f-msg", "Restaurant : indiquez si c'était le midi ou le soir.", "err");   // V3.20
    if ($("f-cat").value === "Restaurant" && RP.moment === "midi" && !RP.avec) return msg("f-msg", "Indiquez si des collègues de la société ont mangé avec vous.", "err");
    if (enTest("f-msg")) return;
    var l = {id: EDIT_F || undefined, type: "Frais", date: $("f-date").value, categorie: $("f-cat").value, description: $("f-desc").value.trim(), chantier: $("f-ch").value.trim(),
             ttc: ttc, tauxTva: !c.tva ? "non récupérable" : $("f-taux").value === "plusieurs" ? "plusieurs taux" : $("f-taux").value, tva: c.tva ? num($("f-tva").value) : 0,
             repas: $("f-cat").value === "Restaurant" ? RP.moment : "", collegues: $("f-cat").value === "Restaurant" && RP.moment === "midi" && RP.avec === "oui" ? RP.ids.join(",") : ""};   // V3.20
    var b = this, ed = !!EDIT_F, ph = PHOTO; b.disabled = true; msg("f-msg", ph ? "" : "Enregistrement…");
    var envoi = function () { return api("ligne", {ligne: l, photo: ph}); };
    (ph ? envoiAvec({titre: "Enregistrement du frais…", sous: l.categorie + " · " + eur(ttc) + " · avec la photo du justificatif", duree: 5, etapes: "photo"}, envoi) : envoi()).then(function (L) {
      b.disabled = false; N.lignes = L; ecrire(K("ndf"), JSON.stringify(N)); if (l.chantier) retenirChantiers([l.chantier]); PHOTO = null;
      $("n-ok").textContent = ed ? "✓ Frais modifié." : "✓ Frais ajouté à la note."; $("n-ok").hidden = false; history.back();
    }, function (e) { b.disabled = false; reseauMsg("f-msg", e); });
  });
  function boutonSupprimer(id, getId, cible) {
    $(id).addEventListener("click", function () {
      var b = this;
      if (!b.dataset.c) { b.dataset.c = "1"; b.classList.add("conf"); b.textContent = "Confirmer la suppression"; setTimeout(function () { delete b.dataset.c; b.classList.remove("conf"); b.textContent = id === "t-suppr" ? "Supprimer ce trajet" : "Supprimer ce frais"; }, 6000); return; }
      if (enTest(cible)) return;
      b.disabled = true; msg(cible, "Suppression…");
      api("supprimerLigne", {id: getId()}).then(function (L) { b.disabled = false; N.lignes = L; ecrire(K("ndf"), JSON.stringify(N)); $("n-ok").textContent = "✓ Ligne supprimée."; $("n-ok").hidden = false; history.back(); },
        function (e) { b.disabled = false; reseauMsg(cible, e); });
    });
  }
  boutonSupprimer("t-suppr", function () { return EDIT_T; }, "t-msg");
  boutonSupprimer("f-suppr", function () { return EDIT_F; }, "f-msg");

  /* ---------- MON PROFIL : véhicules (carte grise obligatoire pour les trajets) ---------- */
  var CARTES = {}, nV = 0;
  function preparerVehicules() {
    if (!ACC || !ACC.acces || !ACC.acces.ndf) return;
    var Z = $("pf-vehs"); Z.innerHTML = ""; CARTES = {};
    if (!N) { Z.appendChild(el("p", "vide", "Chargement de vos véhicules…")); chargerNdf(preparerVehicules); return; }
    (N.vehicules || []).forEach(ajouterVehicule);
    if (!(N.vehicules || []).length) ajouterVehicule({});
  }
  function ajouterVehicule(v) {
    var b = el("div", "veh"), i = ++nV;
    b.dataset.id = v.id || ("V" + Date.now() + Math.floor(Math.random() * 1000));
    b.innerHTML = "<div class='ligne2'><div class='champ'><label for='v-nom" + i + "'>Véhicule</label><input id='v-nom" + i + "' data-k='nom' placeholder='ex. Clio grise'></div>" +
      "<div class='champ'><label for='v-imm" + i + "'>Immatriculation</label><input id='v-imm" + i + "' data-k='immat' placeholder='AB-123-CD'></div></div>" +
      "<div class='ligne2'><div class='champ'><label for='v-cv" + i + "'>Puissance (case P.6)</label><select id='v-cv" + i + "' data-k='cv'><option value=''>—</option><option value='3'>3 CV et moins</option><option value='4'>4 CV</option><option value='5'>5 CV</option><option value='6'>6 CV</option><option value='7'>7 CV et plus</option></select></div>" +
      "<label class='case cnf' style='align-self:end'><input type='checkbox' data-k='electrique'><span>Électrique (+20 %)</span></label></div>" +
      "<span data-k='etat'></span>" +
      "<div class='deux'><button type='button' class='sec b-nf2' data-k='cg'>Photo de la carte grise</button><button type='button' class='sec rouge-sec' data-k='retirer'>Retirer</button></div>" +
      "<input type='file' accept='image/*,application/pdf' data-k='fic' hidden>";
    var q = function (k) { return b.querySelector("[data-k=" + k + "]"); };
    q("nom").value = v.nom || ""; q("immat").value = v.immat || ""; q("cv").value = v.cv || ""; q("electrique").checked = vrai(v.electrique);
    var etat = q("etat");
    function majEtat(ok, t) { etat.className = ok ? "badge-ok" : "badge-ko"; etat.textContent = t; }
    if (v.carteId) majEtat(true, "Carte grise ✓"); else majEtat(false, "Carte grise manquante : obligatoire pour les trajets");
    q("cg").addEventListener("click", function () { q("fic").click(); });
    q("fic").addEventListener("change", function () {
      var f = this.files[0], inp = this; if (!f) return; majEtat(true, "Préparation…");
      lireFichier(f, function (c) { inp.value = ""; if (!c) return majEtat(false, "Fichier illisible : reprenez la photo."); CARTES[b.dataset.id] = c; majEtat(true, "Carte grise prête : touchez « Enregistrer »"); });
    });
    var x = q("retirer");
    x.addEventListener("click", function () {
      if (!x.dataset.c) { x.dataset.c = "1"; x.classList.add("conf"); x.textContent = "Confirmer"; setTimeout(function () { delete x.dataset.c; x.classList.remove("conf"); x.textContent = "Retirer"; }, 5000); return; }
      delete CARTES[b.dataset.id]; b.remove(); msg("pf-msg", "Véhicule retiré : touchez « Enregistrer ».", "");
    });
    $("pf-vehs").appendChild(b);
  }
  $("pf-add").addEventListener("click", function () { ajouterVehicule({}); });
  function vehiculesSaisis() {
    return Array.prototype.map.call($("pf-vehs").querySelectorAll(".veh"), function (b) {
      var q = function (k) { return b.querySelector("[data-k=" + k + "]"); };
      return {id: b.dataset.id, nom: q("nom").value.trim(), immat: q("immat").value.trim(), cv: q("cv").value, electrique: q("electrique").checked};
    }).filter(function (v) { return v.nom || v.cv || CARTES[v.id]; });
  }
  $("go-ndf").addEventListener("click", function () { $("n-ok").hidden = true; msg("n-msg", ""); });
  $("go-carte").addEventListener("click", function () { $("cb-ok").hidden = true; msg("cb-msg", ""); });

  /* =====================================================================
     PROFIL
     ===================================================================== */
  function preparerProfil() {
    if (!ACC) return;
    $("pf-nom").textContent = ACC.salarie.prenom + " " + ACC.salarie.nom;
    $("pf-soc").textContent = ACC.salarie.societeNom || ACC.salarie.societe;
    $("pf-email").value = ACC.salarie.email || ""; msg("pf-msg", "");
    preparerVehicules();
  }
  $("pf-ok").addEventListener("click", function () {
    var m = $("pf-email").value.trim();
    if (m && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(m)) return msg("pf-msg", "Adresse e-mail non valable.", "err");
    var ndf = ACC && ACC.acces && ACC.acces.ndf && N, V = ndf ? vehiculesSaisis() : [];
    if (V.some(function (v) { return !v.nom || !v.cv; })) return msg("pf-msg", "Indiquez le nom et la puissance (CV) de chaque véhicule.", "err");
    if (SIMULATION) return msg("pf-msg", "MODE TEST : vérifié, mais pas enregistré.", "ok");
    var b = this; b.disabled = true; msg("pf-msg", "Enregistrement…");
    var nbc = Object.keys(CARTES).length;
    if (ndf) return (nbc ? envoiAvec({titre: "Enregistrement de votre profil…", sous: nbc + (nbc > 1 ? " cartes grises" : " carte grise"), duree: 4 + 2 * nbc, etapes: "photo"}, function () { return api("profil", {profil: {email: m, vehicules: V}, cartes: CARTES}); })
                       : api("profil", {profil: {email: m, vehicules: V}, cartes: CARTES})).then(function (d) {
      b.disabled = false; d.valideur = N.valideur; N = d; ecrire(K("ndf"), JSON.stringify(N));
      ACC.salarie.email = d.salarie.email; ecrire(K("acc"), JSON.stringify(ACC)); preparerVehicules(); msg("pf-msg", "✓ Enregistré.", "ok");
    }, function (e) { b.disabled = false; msg("pf-msg", e.reseau ? "Pas de réseau : réessayez plus tard." : e.message, "err"); });
    api("email", {email: m}).then(function (r) {
      b.disabled = false; ACC.salarie.email = r.email; ecrire(K("acc"), JSON.stringify(ACC)); msg("pf-msg", "✓ Enregistré.", "ok");
    }, function (e) { b.disabled = false; msg("pf-msg", e.reseau ? "Pas de réseau : réessayez plus tard." : e.message, "err"); });
  });

  /* =====================================================================
     CONGÉS (même fonctionnement que l'appli test V9.6)
     ===================================================================== */
  function paques(a) {
    var b = a % 19, c = Math.floor(a / 100), d = a % 100, e = Math.floor(c / 4), f = c % 4, g = Math.floor((c + 8) / 25), h = Math.floor((c - g + 1) / 3),
        i = (19 * b + c - e - h + 15) % 30, k = Math.floor(d / 4), l = d % 4, m = (32 + 2 * f + 2 * k - i - l) % 7, n = Math.floor((b + 11 * i + 22 * m) / 451),
        mois = Math.floor((i + m - 7 * n + 114) / 31), jour = ((i + m - 7 * n + 114) % 31) + 1;
    return Date.UTC(a, mois - 1, jour);
  }
  var FERIES = {};
  function ferie(t) {
    var a = new Date(t).getUTCFullYear();
    if (!FERIES[a]) {
      var p = paques(a), J = 86400000, L = {};
      [[1, 1], [5, 1], [5, 8], [7, 14], [8, 15], [11, 1], [11, 11], [12, 25]].forEach(function (x) { L[Date.UTC(a, x[0] - 1, x[1])] = 1; });
      [1, 39, 50].forEach(function (x) { L[p + x * J] = 1; });
      FERIES[a] = L;
    }
    return !!FERIES[a][t];
  }
  function ouvre(t) { var j = new Date(t).getUTCDay(); return j !== 0 && j !== 6 && !ferie(t); }
  function ouvrable(t) { return new Date(t).getUTCDay() !== 0 && !ferie(t); }
  function iso(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ""));
    if (!m) return null;
    var t = Date.UTC(+m[1], +m[2] - 1, +m[3]), d = new Date(t);
    return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? t : null;
  }
  function joursOuvres(du, au, debut, fin) {
    var a = iso(du), b = iso(au), n = 0;
    if (a === null || b === null || b < a) return 0;
    for (var t = a; t <= b; t += 86400000) if (ouvre(t)) n++;
    if (debut === "AM" && ouvre(a)) n -= 0.5;
    if (fin === "M" && ouvre(b)) n -= 0.5;
    return Math.max(0, n);
  }
  function joursOuvrables(du, au, debut, fin) {
    var a = iso(du), b = iso(au), J = 86400000, n = 0;
    if (a === null || b === null || b < a) return 0;
    var deb = a; while (deb <= b && !ouvre(deb)) deb += J;
    if (deb > b) return 0;
    var der = b;
    if (fin !== "M") { var rep = b + J; while (!ouvre(rep)) rep += J; der = rep - J; }
    for (var t = deb; t <= der; t += J) if (ouvrable(t)) n++;
    if (debut === "AM" && deb === a) n -= 0.5;
    if (fin === "M" && ouvre(b)) n -= 0.5;
    return Math.max(0, n);
  }
  function reprise(p) {
    var b = iso(p.au); if (b === null) return "";
    if (p.fin === "M" && ouvre(b)) return fr(p.au) + " après-midi";
    var t = b + 86400000; while (!ouvre(t)) t += 86400000;
    return fr(new Date(t).toISOString().slice(0, 10));
  }
  function nb(n) { return String(n).replace(".", ","); }
  function unite(ouvrables, n) { return (n > 1 ? " jours " : " jour ") + (ouvrables ? "ouvrable" : "ouvré") + (n > 1 ? "s" : ""); }

  var MOTIF = "", JETON = "", SIGNE = false, CJ_PRET = false;
  function typesActifs() { return !!(ACC && ACC.typesCp) && MOTIF === "Congés payés"; }
  function ouvrablesActifs() { return !!(ACC && ACC.congesOuvrables) && MOTIF === "Congés payés"; }
  function joursP(p) { return ouvrablesActifs() ? joursOuvrables(p.du, p.au, p.debut, p.fin) : joursOuvres(p.du, p.au, p.debut, p.fin); }
  function preparerConges() {
    if (!ACC || !ACC.acces || !ACC.acces.conges || CJ_PRET) return;
    CJ_PRET = true;
    $("cj-a").textContent = ACC.congesDirect ? "responsable : acceptée tout de suite, transmise à " + ACC.responsableConges + " le vendredi"
                                             : ACC.responsableConges ? "envoyée à " + ACC.responsableConges : "";
    var M = $("cj-motifs"); M.innerHTML = "";
    (ACC.motifsConges || []).forEach(function (x) {
      var b = el("button", "puce", x); b.type = "button"; b.dataset.m = x;
      b.addEventListener("click", function () { MOTIF = x; majMotifs(); majTotal(); if (x === "Autre") $("cj-prec").focus(); });
      M.appendChild(b);
    });
    vider(); afficherListe(); decorerTitres();
  }
  function vider() { $("cj-per").innerHTML = ""; ajouterPeriode(); MOTIF = ""; $("cj-prec").value = ""; majMotifs(); effacerSig(); JETON = ""; }
  function majMotifs() {
    document.querySelectorAll("#cj-motifs .puce").forEach(function (b) { b.classList.toggle("on", b.dataset.m === MOTIF); });
    $("cj-prec-b").hidden = MOTIF !== "Autre";
    var on = typesActifs();
    document.querySelectorAll("#cj-per .types-cp").forEach(function (x) { x.hidden = !on; });
    $("cj-nb").hidden = !on; $("cj-nb").textContent = (ACC && ACC.nbTypesCp) || "";
  }
  function ajouterPeriode() {
    if ($("cj-per").children.length >= 3) return;
    var b = el("div", "per");
    b.innerHTML = "<div class='tete'><span data-k='num'></span><button type='button' class='sec mini' data-k='x'>Retirer</button></div>" +
      "<div class='ligne2'><div class='champ'><label>Du</label><input type='date' data-k='du'></div><div class='champ'><label>Au</label><input type='date' data-k='au'></div></div>" +
      "<div class='ligne2'><div class='champ'><label>Premier jour</label><select data-k='debut'><option value='J'>Journée entière</option><option value='AM'>Après-midi seulement</option></select></div>" +
      "<div class='champ'><label>Dernier jour</label><select data-k='fin'><option value='J'>Journée entière</option><option value='M'>Matin seulement</option></select></div></div>" +
      "<div class='ligne2' data-k='unjour' hidden><div class='champ' style='grid-column:1/-1'><label>Ce jour-là</label><select data-k='jour'><option value='J'>Journée entière</option>" +
      "<option value='M'>Matin seulement</option><option value='AM'>Après-midi seulement</option></select></div></div>" +
      "<div class='types-cp' data-k='types' hidden><span class='tt'>Type de congés (facultatif)</span>" +
      ((ACC && ACC.typesCpListe) || []).map(function (x) {
        return "<div class='ty'><label><input type='checkbox' data-t='" + x + "'><span>" + x + "</span></label>" +
               "<input type='number' min='0.5' step='0.5' inputmode='decimal' data-j='" + x + "' disabled aria-label='Jours de " + x + "'><span>j</span></div>";
      }).join("") + "<span class='reste' data-k='reste'></span></div>";
    var du = b.querySelector("[data-k=du]"), au = b.querySelector("[data-k=au]");
    var deux = b.querySelectorAll(".ligne2")[1], un = b.querySelector("[data-k=unjour]");
    var unJour = function () {   // V3.17 : Du = Au → une seule liste « Ce jour-là »
      var seul = !!du.value && (!au.value || au.value === du.value);
      if (seul === !un.hidden) return;
      un.hidden = !seul; deux.hidden = seul;
      b.querySelector("[data-k=debut]").value = "J"; b.querySelector("[data-k=fin]").value = "J"; b.querySelector("[data-k=jour]").value = "J";
    };
    var surDu = function () { if (du.value && (!au.value || au.value < du.value)) au.value = du.value; unJour(); majTotal(); };
    du.addEventListener("change", surDu); du.addEventListener("input", surDu);
    au.addEventListener("change", function () { unJour(); majTotal(); }); au.addEventListener("input", function () { unJour(); majTotal(); });
    b.querySelectorAll("select").forEach(function (s) { s.addEventListener("change", majTotal); });
    b.querySelector("[data-k=x]").addEventListener("click", function () { b.remove(); majTotal(); });
    b.querySelectorAll("[data-t]").forEach(function (c) {
      c.addEventListener("change", function () {
        var j = b.querySelector("[data-j='" + c.dataset.t + "']");
        j.disabled = !c.checked;
        if (c.checked && !j.value) { var r = reste(b); if (r > 0) j.value = String(r); }
        if (!c.checked) j.value = "";
        majTotal(); if (c.checked) j.focus();
      });
    });
    b.querySelectorAll("[data-j]").forEach(function (j) { j.addEventListener("input", majTotal); });
    $("cj-per").appendChild(b); majMotifs(); majTotal();
  }
  $("cj-ajout").addEventListener("click", ajouterPeriode);
  /* V3.13 — le formulaire de demande ne s'ouvre qu'avec « Nouvelle demande de congés » ; « Annuler » le referme (et l'efface) */
  function ouvrirFormConges() {
    $("cj-saisie").hidden = false; $("cj-nouv").hidden = true; $("cj-ok").hidden = true; msg("cj-msg", "");
    setTimeout(function () { tailleSig(); var f = $("cj-saisie"); if (f.scrollIntoView) f.scrollIntoView({behavior: "smooth", block: "start"}); }, 0);
  }
  function fermerFormConges() { $("cj-saisie").hidden = true; $("cj-nouv").hidden = false; }
  $("cj-nouv").addEventListener("click", ouvrirFormConges);
  $("cj-annuler").addEventListener("click", function () { vider(); msg("cj-msg", ""); fermerFormConges(); window.scrollTo(0, 0); });
  function valeurs(b) {
    var v = function (k) { return b.querySelector("[data-k=" + k + "]").value; }, o = {du: v("du"), au: v("au") || v("du"), debut: v("debut"), fin: v("fin")};
    var un = b.querySelector("[data-k=unjour]");
    if (un && !un.hidden) { var j = v("jour"); o.debut = j === "AM" ? "AM" : "J"; o.fin = j === "M" ? "M" : "J"; }   // V3.17 : même envoi qu'avant
    return o;
  }
  function typesBloc(b) {
    return Array.prototype.filter.call(b.querySelectorAll("[data-t]"), function (c) { return c.checked; }).map(function (c) {
      return {t: c.dataset.t, j: Number(String(b.querySelector("[data-j='" + c.dataset.t + "']").value).replace(",", "."))};
    });
  }
  function reste(b) { var p = valeurs(b); return (p.du ? joursP(p) : 0) - typesBloc(b).reduce(function (s, x) { return s + (x.j > 0 ? x.j : 0); }, 0); }
  function periodes() {
    var on = typesActifs();
    return Array.prototype.map.call(document.querySelectorAll("#cj-per .per"), function (b) { var p = valeurs(b); if (on) p.types = typesBloc(b); return p; });
  }
  function controle(P) {
    var vues = [];
    for (var i = 0; i < P.length; i++) {
      var p = P[i], a = iso(p.du), b = iso(p.au), q = P.length > 1 ? "Période " + (i + 1) + " : " : "";
      if (a === null) return q + "indiquez la date de début.";
      if (b === null || b < a) return q + "la date de fin est avant la date de début.";
      if ((b - a) / 86400000 > 92) return q + "plus de 3 mois : faites plusieurs demandes.";
      if (a === b && p.debut === "AM" && p.fin === "M") return q + "une demi-journée ne peut pas être à la fois le matin et l'après-midi.";
      if (!joursP(p)) return q + "aucun jour ouvré (week-end ou jour férié).";
      if (p.types) {
        for (var k = 0; k < p.types.length; k++) { var y = p.types[k];
          if (!(y.j > 0) || Math.round(y.j * 2) !== y.j * 2) return q + "indiquez le nombre de jours de « " + y.t + " » (par demi-journée : 1 ; 1,5 ; 2…)."; }
        var s = p.types.reduce(function (x, y) { return x + y.j; }, 0), jp = joursP(p);
        if (s > jp) return q + "les types cochés font " + nb(s) + " j pour " + nb(jp) + " j de congés.";
      }
      for (var j = 0; j < vues.length; j++) if (a <= vues[j][1] && b >= vues[j][0]) return "Deux périodes se chevauchent.";
      vues.push([a, b]);
    }
    return "";
  }
  function majTotal() {
    var blocs = document.querySelectorAll("#cj-per .per"), n = blocs.length;
    Array.prototype.forEach.call(blocs, function (b, i) {
      b.querySelector("[data-k=num]").textContent = n > 1 ? "Période " + (i + 1) : "Période";
      b.querySelector("[data-k=x]").hidden = n < 2;
      if (typesActifs()) {
        var r = reste(b), T = typesBloc(b), p = valeurs(b);
        b.querySelector("[data-k=reste]").textContent = !p.du ? "" : !T.length ? "Rien de coché : congés principaux." : r > 0 ? "Reste " + nb(r) + " j : congés principaux." : r < 0 ? "Trop de jours cochés." : "";
      }
    });
    $("cj-ajout").hidden = n >= 3;
    var P = periodes().filter(function (p) { return p.du; }), t = $("cj-tot");
    if (!P.length) { t.hidden = true; return; }
    var e = controle(P);
    t.hidden = false; t.className = "tot" + (e ? " err" : "");
    if (e) { t.textContent = e; return; }
    var tot = P.reduce(function (s, p) { return s + joursP(p); }, 0), ouv = ouvrablesActifs();
    t.textContent = nb(tot) + unite(ouv, tot) + " · reprise le " + P.map(reprise).join(" / ");
  }
  /* signature au doigt */
  var CAN = $("cj-can"), CTX = CAN.getContext("2d"), TRACE = false;
  function tailleSig() {
    var r = CAN.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (!r.width) return;
    var w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (CAN.width === w && CAN.height === h) return;
    var ancien = SIGNE ? CAN.toDataURL("image/png") : null;
    CAN.width = w; CAN.height = h;
    CTX.setTransform(dpr, 0, 0, dpr, 0, 0); CTX.lineWidth = 2.4; CTX.lineCap = "round"; CTX.lineJoin = "round"; CTX.strokeStyle = "#13202a";
    if (ancien) { var im = new Image(); im.onload = function () { CTX.drawImage(im, 0, 0, r.width, r.height); }; im.src = ancien; }
  }
  window.addEventListener("resize", tailleSig);
  function pos(e) { var r = CAN.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; }
  CAN.addEventListener("pointerdown", function (e) { e.preventDefault(); tailleSig(); msg("cj-msg", ""); TRACE = true; try { CAN.setPointerCapture(e.pointerId); } catch (x) {} var p = pos(e); CTX.beginPath(); CTX.moveTo(p.x, p.y); CTX.lineTo(p.x + 0.1, p.y + 0.1); CTX.stroke(); });
  CAN.addEventListener("pointermove", function (e) { if (!TRACE) return; e.preventDefault(); var p = pos(e); CTX.lineTo(p.x, p.y); CTX.stroke(); SIGNE = true; $("cj-vide").hidden = true; });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { CAN.addEventListener(ev, function () { TRACE = false; }); });
  function effacerSig() { CTX.setTransform(1, 0, 0, 1, 0, 0); CTX.clearRect(0, 0, CAN.width, CAN.height); var dpr = window.devicePixelRatio || 1; CTX.setTransform(dpr, 0, 0, dpr, 0, 0); SIGNE = false; $("cj-vide").hidden = false; }
  $("cj-eff").addEventListener("click", effacerSig);
  function signature() {
    var w = CAN.width, h = CAN.height, px = CTX.getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return "";
    var m = 12, c = document.createElement("canvas"); x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(w - 1, x1 + m); y1 = Math.min(h - 1, y1 + m);
    c.width = x1 - x0 + 1; c.height = y1 - y0 + 1;
    var k = c.getContext("2d"); k.fillStyle = "#fff"; k.fillRect(0, 0, c.width, c.height); k.drawImage(CAN, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
    return c.toDataURL("image/png");
  }
  $("cj-envoyer").addEventListener("click", function () {
    $("cj-ok").hidden = true;
    var P = periodes().filter(function (p) { return p.du || p.au; });
    if (!P.length) return msg("cj-msg", "Indiquez la date de début de votre absence.", "err");
    var e = controle(P); if (e) return msg("cj-msg", e, "err");
    if (!MOTIF) return msg("cj-msg", "Choisissez le motif de l'absence.", "err");
    if (MOTIF === "Autre" && $("cj-prec").value.trim().length < 3) return msg("cj-msg", "Précisez le motif « Autre ».", "err");
    var sig = SIGNE ? signature() : ""; if (!sig) return msg("cj-msg", "Signez la demande dans le cadre avant de l'envoyer.", "err");
    if (!JETON) JETON = nouveauJeton();
    var d = {periodes: P, motif: MOTIF, precision: $("cj-prec").value.trim(), signature: sig, jeton: JETON, simulation: SIMULATION};
    var bouton = this; bouton.disabled = true; msg("cj-msg", "");
    var tot = P.reduce(function (s, p) { return s + joursP(p); }, 0);
    envoiAvec({titre: "Envoi de votre demande…", sous: MOTIF + " · " + nb(tot) + unite(ouvrablesActifs(), tot), duree: 6, etapes: "demande", couleur: "var(--cj)"},
      function () { return api("envoyerConges", d); }).then(function (L) {
      bouton.disabled = false; msg("cj-msg", "");
      if (L && L.simulation) { vider(); fermerFormConges(); $("cj-ok").textContent = "✓ TEST réussi (" + nb(L.total) + " j) : demande vérifiée et PDF fabriqué sur le serveur, mais rien n'a été enregistré ni envoyé."; $("cj-ok").hidden = false; window.scrollTo(0, 0); return; }
      ACC.conges = L || []; ecrire(K("acc"), JSON.stringify(ACC)); vider(); fermerFormConges(); afficherListe();
      $("cj-ok").textContent = ACC.congesDirect ? "✓ Demande enregistrée et acceptée (pas de validation pour les responsables)." : "✓ Demande envoyée" + (ACC.responsableConges ? " à " + ACC.responsableConges : "") + ".";
      $("cj-ok").hidden = false; window.scrollTo(0, 0);
    }, function (err) {
      bouton.disabled = false;
      if (err.reseau) {
        var F = file(); if (!F.some(function (x) { return x.svc === "ndf" && x.d.jeton === d.jeton; })) F.push({svc: "ndf", a: "envoyerConges", d: d, le: new Date().toISOString()});
        if (!ecrireFile(F)) return msg("cj-msg", "Pas de réseau et plus de place sur le téléphone : réessayez quand le téléphone capte.", "err");
        vider(); fermerFormConges(); afficherListe(); msg("cj-msg", "");
        $("cj-ok").textContent = "📵 Pas de réseau : la demande est gardée sur le téléphone. Elle partira toute seule dès que le réseau revient (appli ouverte).";
        $("cj-ok").hidden = false; window.scrollTo(0, 0);
      } else msg("cj-msg", err.message || "Envoi impossible : réessayez.", "err");
    });
  });
  /* V3.6 — congés restants (ACC.droits : solde de la caisse ou de la paie − congés validés que la caisse ne connaît pas encore) */
  function afficherDroits() {
    var B = $("cj-droits"), D = ACC && ACC.droits;
    if (!B) return;
    B.innerHTML = "";
    if (!D) { B.hidden = true; return; }
    B.hidden = false;
    var ouv = D.unite === "ouvrables", J = function (n) { return nb(Math.round(n * 100) / 100) + " j"; };
    var info = el("p", "dr-info", (D.source === "CIBTP" ? "Situation CIBTP au " : "Solde de la paie au ") + fr(D.situation) + (D.source !== "CIBTP" && D.tauxMois ? ", puis + " + nb(D.tauxMois) + " j à la fin de chaque mois" : "") + "." +
      (D.source === "CIBTP" && D.campagne ? " Les droits de la campagne " + (D.campagne + 1) + " arriveront en mai " + (D.campagne + 1) + ", le fractionnement en novembre." : ""));
    if (!D.soldeCaisse && !D.acquisDepuis && !(D.source === "CIBTP" && D.acquis) && !(D.appli || []).length) {
      var v = el("div", "panneau dr-vide"); v.appendChild(el("div", "g", "🌱")); v.appendChild(el("b", null, "Droits en cours d'acquisition"));
      v.appendChild(el("p", null, D.source === "CIBTP" ? "Tu cumules tes congés depuis ton arrivée. Ils seront utilisables à partir de mai " + ((D.campagne || 0) + 1) + " et apparaîtront ici."
        : "Tu cumules " + nb(D.tauxMois || 2.5) + " jours par mois : ils s'ajoutent ici à la fin de chaque mois."));
      B.appendChild(v); B.appendChild(info); boutonCaisse(B); return;
    }
    var c1 = el("div", "panneau"), hero = el("div", "dr-hero"), an = el("div", "dr-anneau" + (D.restant < 0 ? " neg" : "")), base = D.acquis || ((D.soldeCaisse || 0) + (D.acquisDepuis || 0)) || 1;
    an.style.setProperty("--p", Math.max(0, Math.min(100, Math.round(100 * D.restant / base))));
    var ai = el("div"), sp = el("span"); sp.appendChild(el("b", null, nb(D.restant))); sp.appendChild(el("small", null, Math.abs(D.restant) > 1 ? "jours" : "jour")); ai.appendChild(sp); an.appendChild(ai);
    var tx = el("div"); tx.appendChild(el("h2", null, "Congés restants"));
    tx.appendChild(el("p", null, "jours " + (ouv ? "ouvrables" : "ouvrés") + (D.fin ? ", à prendre avant le " + fr(D.fin) : ", selon la paie")));
    hero.appendChild(an); hero.appendChild(tx); c1.appendChild(hero);
    var ks = Object.keys(D.detail || {});
    if (ks.length > 1) { var ch = el("div", "dr-chips"); ks.forEach(function (k) { ch.appendChild(el("span", "dr-chip", k + " " + nb(D.detail[k]))); }); c1.appendChild(ch); }
    if (D.restant < 0) c1.appendChild(el("p", "note err", "Plus de congés que de droits : parles-en à ton responsable."));
    B.appendChild(c1);
    var att = ((ACC && ACC.conges) || []).filter(function (x) { return x.statut === "En attente" && String(x.motif).indexOf("Congés payés") === 0; });
    if (att.length) {
      var a1 = el("div", "dr-att"); a1.appendChild(el("span", "dr-hach"));
      a1.appendChild(el("span", null, (att.length > 1 ? att.length + " demandes en attente : " : "Demande en attente : ") + att.map(function (x) { return String(x.periodes).replace(/ ; /g, " · "); }).join(" · ") + ". Pas encore déduite" + (att.length > 1 ? "s" : "") + "."));
      B.appendChild(a1);
    }
    var c2 = el("div", "panneau"); c2.appendChild(el("h2", null, "D'où vient ce chiffre"));
    var lg = function (t, s, v, cl, scl) { var l = el("div", "dr-l" + (cl ? " " + cl : "")), g = el("span", null, t); if (s) g.appendChild(el("small", scl || null, s)); l.appendChild(g); l.appendChild(el("b", null, v)); c2.appendChild(l); };
    var nbApp = (D.appli || []).reduce(function (n, p) { return n + p.jours - (p.sansSolde || 0); }, 0);
    var ss = function (p) { return p.sansSolde ? " · dont " + J(p.sansSolde) + " sans solde, non décomptés" : ""; };   // V3.11
    var per = function (p) { return p.au && p.au !== p.du ? "du " + fr(p.du) + " au " + fr(p.au) : "le " + fr(p.du); };
    if (D.source === "CIBTP" && D.acquis != null) {
      lg("Droits acquis", (D.detailAcquis || []).map(function (x) { return nb(x[1]) + " " + x[0].toLowerCase(); }).join(" · "), J(D.acquis));
      if (D.acquis - D.soldeCaisse) lg("Déjà comptés par la caisse", (D.historique || []).length + " période" + ((D.historique || []).length > 1 ? "s" : "") + ", voir l'historique", "− " + J(D.acquis - D.soldeCaisse));
    } else lg(D.source === "CIBTP" ? "Solde de la caisse" : "Solde de la paie", "au " + fr(D.situation), J(D.soldeCaisse));
    if (D.acquisDepuis) lg("Acquis depuis", nb(D.tauxMois) + " j par mois · " + D.moisAcquis + " mois", "+ " + J(D.acquisDepuis));   // V3.8
    if ((D.appli || []).length) lg("Validés dans l'appli, pas encore comptés", D.appli.map(function (p) { return per(p) + ss(p); }).join(" · "), "− " + J(nbApp));
    lg("Restant estimé", "", J(D.restant), "tot");
    B.appendChild(c2);
    var H = (D.historique || []).slice().sort(function (x, y) { return (y.du || "") < (x.du || "") ? -1 : 1; });
    if (H.length || nbApp) {
      var c3 = el("div", "panneau"); c3.appendChild(el("h2", null, D.source === "CIBTP" ? "Historique de la campagne" : "Congés déduits"));
      var l3 = function (t, s, v, scl) { var l = el("div", "dr-l"), g = el("span", null, t); g.appendChild(el("small", scl || null, s)); l.appendChild(g); l.appendChild(el("b", null, v)); c3.appendChild(l); };
      (D.appli || []).forEach(function (p) { l3(per(p).replace(/^./, function (c) { return c.toUpperCase(); }), "validé dans l'appli" + (p.sansSolde ? " · " + J(p.jours) + " dont " + J(p.sansSolde) + " sans solde" : "") + " · pas encore transmis " + (D.source === "CIBTP" ? "à la caisse" : "à la paie"), J(p.jours - (p.sansSolde || 0)), "app"); });
      H.forEach(function (h) {
        if (!h.du) { l3("Congés pris chez un autre employeur", "repris par la caisse", J(h.jours)); return; }
        l3(per(h).replace(/^./, function (c) { return c.toUpperCase(); }), (h.etat ? h.etat.charAt(0).toLowerCase() + h.etat.slice(1) : "") + (h.du > ajd() ? " · à venir" : ""), J(h.jours));
      });
      B.appendChild(c3);
    }
    B.appendChild(info);
    boutonCaisse(B);   // V3.13 : le bouton « Nouvelle demande de congés » est sous ce bloc, pour tous les salariés
  }
  /* =====================================================================
     V3.12 — DEMANDE D'ACOMPTE SUR SALAIRE
     ===================================================================== */
  var JETON_AC = "";
  function preparerAcompte() {
    $("ac-ok").hidden = true; msg("ac-msg", "");
    var I = (ACC && ACC.acompte) || {}, C = $("ac-circuit"); C.innerHTML = "";
    var etape = function (n, qui, txt) { var d = el("div"), i = el("i", null, String(n)), sp = el("span"); if (qui) sp.appendChild(el("b", null, qui)); sp.appendChild(document.createTextNode(txt)); d.appendChild(i); d.appendChild(sp); C.appendChild(d); };
    var n = 1;
    if (!I.direct) etape(n++, I.responsable || "Ton responsable", " accepte ou refuse ta demande.");
    etape(n++, "", (I.direct ? "Ta demande est acceptée tout de suite : " : "Si elle est acceptée : ")); C.lastChild.lastChild.appendChild(el("b", null, I.paiement || "Fabien SALAGNAC")); C.lastChild.lastChild.appendChild(document.createTextNode(" fait le virement."));
    etape(n++, I.paie || "Virginia DA COSTA", " le déduit de ta prochaine paie.");
    $("ac-date").min = ajd();
    afficherAcomptes();
  }
  function afficherAcomptes() {
    var L = $("ac-liste"); L.innerHTML = "";
    var A = (ACC && ACC.acomptes) || [];
    if (!A.length) { L.appendChild(el("p", "vide", "Aucune demande envoyée pour le moment.")); return; }
    A.forEach(function (x) {
      var it = el("div", "item"), st = x.statut === "Acceptée" ? "acc" : x.statut === "Refusée" ? "ref" : "att";
      it.appendChild(el("div", "t", eur(x.montant) + " · souhaité le " + x.souhaite));
      var s = el("div"); s.appendChild(el("span", "st " + st, x.statut)); it.appendChild(s);
      it.appendChild(el("div", "d", "envoyée le " + String(x.envoyeLe).slice(0, 10) + (x.statut !== "En attente" && x.par ? " · " + x.statut.toLowerCase() + " par " + x.par + " le " + String(x.le).slice(0, 10) : "") +
        (x.statut === "Acceptée" && ACC.acompte && ACC.acompte.paiement ? " · virement par " + ACC.acompte.paiement : "")));
      if (x.statut === "Refusée" && x.motifRefus) it.appendChild(el("div", "d", "Motif du refus : " + x.motifRefus));
      L.appendChild(it);
    });
  }
  $("ac-envoyer").addEventListener("click", function () {
    var mt = parseFloat(String($("ac-mt").value).replace(/[\s\u00a0\u202f€]/g, "").replace(",", ".")), dt = $("ac-date").value, b = this;
    if (!isFinite(mt) || mt <= 0) return msg("ac-msg", "Indique le montant demandé.", "err");
    if (!dt) return msg("ac-msg", "Indique la date à laquelle tu souhaites le recevoir.", "err");
    if (dt < ajd()) return msg("ac-msg", "La date souhaitée ne peut pas être passée.", "err");
    if (!JETON_AC) JETON_AC = nouveauJeton();
    b.disabled = true; msg("ac-msg", "");
    envoiAvec({titre: "Envoi de votre demande d'acompte…", sous: eur(mt) + " souhaité le " + fr(dt), duree: 4, etapes: "demande", couleur: "var(--ac)"},
      function () { return api("envoyerAcompte", {montant: mt, date: dt, jeton: JETON_AC, simulation: SIMULATION}); }).then(function (L) {
      b.disabled = false; msg("ac-msg", ""); JETON_AC = "";
      if (SIMULATION) { msg("ac-msg", "MODE TEST : demande contrôlée, rien n'est enregistré ni envoyé.", "err"); return; }
      if (ACC) { ACC.acomptes = L || []; ecrire(K("acc"), JSON.stringify(ACC)); }
      var I = (ACC && ACC.acompte) || {};
      $("ac-ok").textContent = "✓ Demande de " + eur(mt) + (I.direct ? " acceptée : " + (I.paiement || "Fabien SALAGNAC") + " et " + (I.paie || "Virginia") + " sont prévenus." : " envoyée à " + (I.responsable || "ton responsable") + ". Tu recevras sa réponse par mail.");
      $("ac-ok").hidden = false; $("ac-mt").value = ""; $("ac-date").value = ""; afficherAcomptes(); window.scrollTo(0, 0);
    }, function (e) { b.disabled = false; reseauMsg("ac-msg", e); });   // même jeton si on réessaie : pas de doublon
  });
  /* V3.9 — espace salarié de la caisse des congés (lien propre à chaque société) */
  function boutonCaisse(B) {
    var D = ACC && ACC.droits; if (!D || !D.lienCaisse) return;
    var a = el("a", "dr-caisse", "Voir mon espace CIBTP"); a.href = D.lienCaisse; a.target = "_blank"; a.rel = "noopener";
    B.appendChild(a);
  }
  function afficherListe() {
    afficherDroits();
    var L = $("cj-liste"); L.innerHTML = "";
    var F = file().filter(function (x) { return x.svc === "ndf" && x.a === "envoyerConges"; });
    F.forEach(function (x) {
      var it = el("div", "item");
      it.appendChild(el("div", "t", x.d.periodes.map(function (p) { return fr(p.du) + (p.au && p.au !== p.du ? " au " + fr(p.au) : ""); }).join(" · ")));
      var s = el("div"); s.appendChild(el("span", "st file", "En attente de réseau")); it.appendChild(s);
      it.appendChild(el("div", "d", x.d.motif + " · remplie le " + fr(x.le.slice(0, 10))));
      L.appendChild(it);
    });
    var C = (ACC && ACC.conges) || [];
    if (!C.length && !F.length) { L.appendChild(el("p", "vide", "Aucune demande envoyée pour le moment.")); return; }
    C.forEach(function (x) {
      var it = el("div", "item"), st = x.statut === "Acceptée" ? "acc" : x.statut === "Refusée" ? "ref" : "att", lib = x.statut, n1 = x.n1;
      if (n1) {   // V3.14 : validation en deux temps (ex. AUSTRAL : Aymen puis Emmanuel)
        var dir = x.dir || "la direction";
        if (x.statut === "En attente" && n1.statut === "Acceptée") { st = "mid"; lib = "Validée par " + n1.prenom + " · en attente " + de(dir); }
        else if (x.statut === "En attente") lib = "En attente " + de(n1.prenom);
        else if (x.statut === "Refusée") lib = "Refusée par " + (n1.statut === "Refusée" ? n1.prenom : dir);
      }
      it.appendChild(el("div", "t", String(x.periodes).replace(/ ; /g, " · ")));
      var s = el("div"); s.appendChild(el("span", "st " + st, lib)); it.appendChild(s);
      if (n1 && n1.statut !== "Refusée") {
        var e = el("div", "etapes"), un = n1.statut === "Acceptée", deux = x.statut === "Acceptée";
        e.appendChild(el("i", un ? "on" : "")); e.appendChild(document.createTextNode(n1.prenom));
        e.appendChild(el("i", deux ? "on" : x.statut === "Refusée" ? "non" : "")); e.appendChild(document.createTextNode(x.dir || "Direction"));
        it.appendChild(e);
      }
      it.appendChild(el("div", "d", x.motif + " · " + nb(Number(x.jours) || 0) + unite(x.unite === "ouvrables", Number(x.jours) || 0) + (Number(x.sansSolde) ? " dont " + nb(Number(x.sansSolde)) + " sans solde" : "") + " · envoyée le " + String(x.envoyeLe).slice(0, 10) +
        (x.statut !== "En attente" && x.par ? " · " + x.statut.toLowerCase() + " par " + x.par + " le " + String(x.le).slice(0, 10) :
         n1 && n1.statut === "Acceptée" ? " · validée par " + n1.prenom + " le " + String(n1.le).slice(0, 10) : "")));
      if (x.statut === "Refusée" && x.motifRefus) it.appendChild(el("div", "d", "Motif du refus : " + x.motifRefus));
      L.appendChild(it);
    });
  }
  function de(p) { return /^[aeiouyhéèêàâîôû]/i.test(String(p)) ? "d'" + p : "de " + p; }   // V3.14 : « d'Aymen », « d'Emmanuel », « de Paul »


  /* =====================================================================
     V3.15 — POINTER UN CHANTIER (salariés « Chantier » : scan des fiches de tâches Gerexia)
     Le serveur des heures lit la fiche dans Gerexia (la clé Gerexia ne vient jamais sur le téléphone), garde les pointages
     et envoie le relevé du soir. Sans réseau : scans, « J'ai fini » et relevé gardés sur le téléphone (file « pt »).
     ===================================================================== */
  var CAM_POP = null, REVENIR_PT = false, PT = null, PT_ACTIF = false, PR = null, PAUSE = null, VILLE = null, CAM = null, FEUILLE = null, T_PT = 0, PT_ATT = false;
  ETAPES.fiche = [[0, "Lecture du QR code"], [30, "Lecture de la fiche dans Gerexia"], [80, "Enregistrement"]];
  ETAPES.gx = [[0, "Envoi des heures à Gerexia"], [70, "Enregistrement de la journée"]];
  function hmin(t) { var m = /^(\d{1,2}):(\d{2})$/.exec(String(t || "")); return m ? +m[1] * 60 + +m[2] : -1; }
  function hhmm(m) { return ("0" + Math.floor(m / 60)).slice(-2) + ":" + ("0" + (m % 60)).slice(-2); }
  function hH(t) { return String(t || "").replace(":", "h"); }
  function maint() { var d = new Date(); return hhmm(d.getHours() * 60 + d.getMinutes()); }
  function hMin(m) { return hTxt(Math.round(m / 60 * 100) / 100); }
  function codeDe(t) {   // même règle que le serveur : « GRXT-… », ou l'adresse du QR « …/rh/scan?fiche=GRXT-… »
    t = String(t || "").trim(); var m = /[?&]fiche=([^&#\s]+)/i.exec(t);
    if (m) { try { t = decodeURIComponent(m[1]); } catch (e) { t = m[1]; } }
    m = /GRXT-[A-Za-z0-9_-]{3,80}/i.exec(t); return m ? "GRXT" + m[0].slice(4) : "";
  }
  function plageC(t) { if (t === "aucune") return {aucune: true}; var m = /^(\d{2}:\d{2})-(\d{2}:\d{2})$/.exec(String(t || "")); return m ? {a: hmin(m[1]), b: hmin(m[2])} : null; }
  function plageT(p) { return !p ? "" : p.aucune ? "aucune" : hhmm(p.a) + "-" + hhmm(p.b); }
  function activerPt(oui) {
    if (oui === PT_ACTIF) return;
    PT_ACTIF = oui; ecrire(K("ptActif"), oui ? "1" : "0");
    if (!oui) { PT = null; PT_BLOQUE = false; try { localStorage.removeItem(K("pt")); } catch (e) {} }
    majTuilePt(); if (oui) chargerPt();
  }
  function majTuilePt() {
    var b = $("go-pointer"); if (!b) return;
    b.hidden = !(PT_ACTIF && ACC && ACC.heures);
    var t = "Je scanne la fiche de tâche", e = PT && PT.enCours;
    if (e) t = "En cours : " + e.chantier + " depuis " + hH(e.debut);
    else if (PT && PT.aEnvoyer && PT.aEnvoyer.length) t = "Relevé de la journée à envoyer";
    $("go-pointer-t").textContent = t;
  }
  /** Réponse du serveur : état gardé sur le téléphone (sauf en mode test). ouvrir = afficher le relevé s'il y en a un. */
  function recevoirPt(e, ouvrir) {
    if (!e) return;
    if (ouvrir) { msg("pt-msg", ""); $("pt-saisie").hidden = true; $("pt-taper").hidden = false; }
    PT = e; if (!e.simulation) ecrire(K("pt"), JSON.stringify(e));
    activerPt(true); majTuilePt();
    if (e.aFinir) bloquerPt(); else if (PT_BLOQUE) { PT_BLOQUE = false; if (ECRAN === "pt-depart" && !e.releve) { try { history.replaceState({e: "pointer"}, ""); } catch (x) {} entrer("pointer"); montrer("pointer"); } }
    if (ECRAN === "pointer") afficherPt();
    if (ouvrir && e.releve && e.releve.termine && !e.releve.envoye) ouvrirReleve(e.releve);
    else if (ouvrir && e.villeAsk) ouvrirVille(e.villeAsk);
  }
  var PT_EN = false;
  function chargerPt() {
    if (!ACC || !ACC.heures || !PT_ACTIF || PT_EN) return;
    PT_EN = true;
    apiH("ptEtat", {}).then(function (e) { PT_EN = false; recevoirPt(e, false); }, function (e) {
      PT_EN = false; if (e.reseau) return;
      if (/n'est pas ouvert pour votre profil/.test(e.message)) activerPt(false);
      else if (ECRAN === "pointer") msg("pt-msg", e.message, "err");
    });
  }
  /** Pointages gardés sans réseau : appliqués à l'affichage en attendant le serveur. */
  function filePt() { return file().filter(function (x) { return x.svc === "pt"; }); }
  function etatAffiche() {
    var E = PT ? JSON.parse(JSON.stringify(PT)) : {enCours: null, jour: [], aEnvoyer: [], refus: []}, a = ajd();
    filePt().forEach(function (x) {
      if (x.a === "ptScan" && x.d.date === a) {
        if (E.enCours) { E.jour.forEach(function (j) { if (j.id === E.enCours.id) j.fin = x.d.heure; }); }
        E.enCours = {id: x.le, fiche: x.d.code, chantier: "Fiche " + x.d.code, ouvrage: "", tache: "", debut: x.d.heure, attente: true};
        E.jour = (E.jour || []).concat([E.enCours]);
      }
      if (x.a === "ptFin" && x.d.date === a && E.enCours) { var id = E.enCours.id; E.jour.forEach(function (j) { if (j.id === id) j.fin = x.d.heure; }); E.enCours = null; }
    });
    return E;
  }
  function toastPt(t, att) { var o = $("pt-ok"); o.className = "ok-envoi toast" + (att ? " att" : ""); o.textContent = t; o.hidden = false; clearTimeout(T_PT); T_PT = setTimeout(function () { o.hidden = true; }, att ? 7000 : 5000); }
  function afficherPt() {
    var E = etatAffiche(), e = E.enCours, a = ajd();
    $("pt-scan-t").textContent = e ? "Scanner un autre chantier" : "Scanner un chantier";
    $("pt-encours-l").hidden = $("pt-encours").hidden = $("pt-fini").hidden = !e;
    var C = $("pt-encours"); C.innerHTML = "";
    if (e) {
      C.appendChild(el("span", "pt-pt")); var d = el("div");
      d.appendChild(el("b", "ch", e.chantier)); if (e.ouvrage || e.tache) d.appendChild(el("span", "ouv", [e.ouvrage, e.tache].filter(String).join(" · ")));
      d.appendChild(el("span", "note", "Depuis " + e.debut + (e.attente ? " · attend le réseau" : ""))); C.appendChild(d);
    }
    var J = $("pt-jour"); J.innerHTML = ""; J.hidden = !(E.jour || []).length;
    if (!J.hidden) {
      J.appendChild(el("span", "lib", "Aujourd'hui, " + nomJour(a) + " " + frCourt(a)));
      E.jour.forEach(function (x) {
        // V3.18 : durée sans la pause du midi (celle du relevé envoyé, sinon la pause habituelle), comme dans le relevé et dans Gerexia
        var pz = plageC(x.pause) || plageC(E.pauseHab), mo = x.fin ? morceauxC(x, pz) : [], du = mo.reduce(function (n, m) { return n + m[1] - m[0]; }, 0);
        var sansP = x.fin && du < hmin(x.fin) - hmin(x.debut);
        var l = el("div", "pt-l"), g = el("div"); g.appendChild(el("b", "", x.chantier));
        g.appendChild(el("span", "note", [x.tache, x.debut + (x.fin ? " → " + x.fin : ""), sansP ? "pause retirée" : ""].filter(String).join(" · ")));
        l.appendChild(g); l.appendChild(el("span", "d" + (x.fin ? "" : " en"), x.fin ? hMin(du) : "en cours")); J.appendChild(l);
      });
    }
    var AE = (E.aEnvoyer || []).filter(function (d) { return !(d === a && e); }), B = $("pt-aenv");
    B.hidden = !AE.length;
    if (AE.length) { B.textContent = "Relevé du " + nomJour(AE[0]) + " " + frCourt(AE[0]) + " à vérifier et envoyer — touchez ici"; B.dataset.date = AE[0]; }
    var RF = $("pt-refus"); RF.innerHTML = ""; RF.hidden = !(E.refus || []).length;
    (E.refus || []).slice(0, 3).forEach(function (x) { RF.appendChild(el("div", "", "Refusé par Gerexia — " + nomJour(x.date) + " " + frCourt(x.date) + ", " + x.chantier + " : " + (x.message || "") + " Prévenez votre chef.")); });
    if (E.enAttente && !PT_ATT) { PT_ATT = true; toastPt("Gerexia ne répond pas pour le moment : vos heures sont gardées et repartiront toutes seules.", true); }
    majTuilePt();
  }
  $("pt-aenv").addEventListener("click", function () {
    var d = this.dataset.date; if (!d) return; msg("pt-msg", "Chargement du relevé…");
    apiH("ptReleve", {date: d}).then(function (R) { msg("pt-msg", ""); ouvrirReleve(R); }, function (e) { msg("pt-msg", e.reseau ? "Pas de réseau : le relevé s'affichera au retour du réseau." : e.message, "err"); });
  });

  /* ----- scan : appareil photo (BarcodeDetector, sinon jsQR) ou code tapé ----- */
  $("pt-taper").addEventListener("click", function () { $("pt-saisie").hidden = false; $("pt-taper").hidden = true; $("pt-code").focus(); });
  $("pt-code-ok").addEventListener("click", function () { envoyerScan($("pt-code").value); });
  $("pt-code").addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); envoyerScan($("pt-code").value); } });
  $("pt-scan").addEventListener("click", ouvrirCamera);
  var JSQR = null;
  function chargerJsqr() {
    if (window.jsQR) return Promise.resolve(window.jsQR);
    if (JSQR) return JSQR;
    JSQR = new Promise(function (ok, ko) { var sc = document.createElement("script"); sc.src = "jsqr.js?v=" + window.APP_VERSION; sc.onload = function () { window.jsQR ? ok(window.jsQR) : ko(); }; sc.onerror = function () { JSQR = null; ko(); }; document.head.appendChild(sc); });
    return JSQR;
  }
  /** o (V3.23, facultatif) : {titre, code(txt), echec(message)} pour lire un autre QR code que les fiches de tâches (badge sur la tablette en MODE TEST). */
  function ouvrirCamera(o) {
    o = o && o.code ? o : null;
    var echec = o ? o.echec : function (t) { $("pt-taper").click(); msg("pt-msg", t, /refusé|impossible/.test(t) ? "err" : ""); };
    if (!o) msg("pt-msg", "");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { echec(o ? "Pas d'appareil photo ici." : "Pas d'appareil photo ici : tapez le code imprimé sous le QR code."); return; }
    var box = el("div", "pt-cam"), v = el("video"), vise = el("div", "vise"), bas = el("div", "bas"), an = el("button", "", "Annuler"), tp = el("button", "", "Taper le code de la fiche");
    v.setAttribute("playsinline", ""); v.setAttribute("muted", ""); v.muted = true; an.type = tp.type = "button";
    bas.appendChild(el("p", "", o ? o.titre : "Visez le QR code de la fiche de tâche")); if (!o) bas.appendChild(tp); bas.appendChild(an);
    box.appendChild(v); box.appendChild(vise); box.appendChild(bas); document.body.appendChild(box);
    CAM = {box: box, v: v, flux: null, fin: false, code: o ? o.code : envoyerScan, echec: echec};
    try { history.pushState({e: ECRAN, cam: 1}, ""); } catch (e) {}
    an.addEventListener("click", function () { quitterCamera(); });
    tp.addEventListener("click", function () { quitterCamera(function () { $("pt-taper").click(); }); });
    navigator.mediaDevices.getUserMedia({video: {facingMode: "environment"}, audio: false}).then(function (flux) {
      if (!CAM || CAM.fin) { flux.getTracks().forEach(function (t) { t.stop(); }); return; }
      CAM.flux = flux; v.srcObject = flux; var p = v.play(); if (p && p.catch) p.catch(function () {});
      lireQr();
    }, function () { quitterCamera(); echec(o ? "Appareil photo refusé : autorisez-le dans les réglages du navigateur." : "Appareil photo refusé : autorisez-le dans les réglages du navigateur, ou tapez le code imprimé sous le QR code."); });
  }
  /** Ferme l'appareil photo tout de suite, retire son étape de l'historique, puis lance « ensuite » (une fois l'historique à jour). */
  function quitterCamera(ensuite) { if (!CAM) { if (ensuite) ensuite(); return; } fermerCamera(); CAM_POP = ensuite || function () {}; history.back(); }
  function fermerCamera() {
    if (!CAM) return; CAM.fin = true;
    if (CAM.flux) CAM.flux.getTracks().forEach(function (t) { t.stop(); });
    if (CAM.box.parentNode) CAM.box.parentNode.removeChild(CAM.box); CAM = null;
  }
  function lireQr() {
    var cam = CAM; if (!cam) return;
    var trouve = function (txt) { if (!CAM || CAM !== cam || cam.fin) return; try { if (navigator.vibrate) navigator.vibrate(40); } catch (e) {} var f = cam.code || envoyerScan; quitterCamera(function () { f(txt); }); };
    if ("BarcodeDetector" in window) {
      var det; try { det = new window.BarcodeDetector({formats: ["qr_code"]}); } catch (e) { det = null; }
      if (det) {
        var tour = function () { if (!CAM || CAM !== cam || cam.fin) return; if (cam.v.readyState < 2) return setTimeout(tour, 200);
          det.detect(cam.v).then(function (L) { if (L && L.length && L[0].rawValue) trouve(L[0].rawValue); else setTimeout(tour, 250); }, function () { setTimeout(tour, 400); }); };
        return tour();
      }
    }
    chargerJsqr().then(function (jsQR) {
      var cv = document.createElement("canvas"), cx = cv.getContext("2d", {willReadFrequently: true});
      var tour = function () {
        if (!CAM || CAM !== cam || cam.fin) return;
        var w = cam.v.videoWidth, h = cam.v.videoHeight; if (!w || !h) return setTimeout(tour, 200);
        var k = Math.min(1, 640 / Math.max(w, h)); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
        cx.drawImage(cam.v, 0, 0, cv.width, cv.height);
        var r = null; try { var im = cx.getImageData(0, 0, cv.width, cv.height); r = jsQR(im.data, im.width, im.height, {inversionAttempts: "dontInvert"}); } catch (e) {}
        if (r && r.data) trouve(r.data); else setTimeout(tour, 250);
      };
      tour();
    }, function () { var e = cam.echec; quitterCamera(); e(cam.code !== envoyerScan ? "Lecture du QR code impossible sur cet appareil." : "Lecture du QR code impossible sur ce téléphone : tapez le code imprimé sous le QR code."); });
  }
  function envoyerScan(txt) {
    var code = codeDe(txt);
    if (!code) { msg("pt-msg", "Ce n'est pas un QR code de fiche de tâche Gerexia (le code commence par GRXT-).", "err"); return; }
    msg("pt-msg", ""); $("pt-code").value = ""; $("pt-saisie").hidden = true; $("pt-taper").hidden = false;
    var d = {code: code, jeton: nouveauJeton(), simulation: SIMULATION};
    if (navigator.onLine === false) return garderPt("ptScan", d);
    envoiAvec({titre: "Lecture de la fiche…", sous: code, duree: 3, etapes: "fiche", couleur: "var(--pt)"}, function () { return apiH("ptScan", d); }).then(function (e) {
      recevoirPt(e, true);
      toastPt(e.deja ? "Vous êtes déjà sur cette fiche : rien ne change." : (e.simulation ? "✓ TEST : " : "✓ ") + "Pointé sur " + (e.enCours ? e.enCours.chantier + " depuis " + hH(e.enCours.debut) : "la fiche") + (e.simulation ? " (rien d'enregistré)." : "."));
    }, function (e) { if (e.reseau) return garderPt("ptScan", d); msg("pt-msg", e.message, "err"); if (/Indiquez d'abord/.test(e.message)) chargerPt(); });
  }
  /** Sans réseau : l'action est gardée avec son heure et partira toute seule au retour du réseau. */
  function garderPt(a, d) {
    d.date = d.date || ajd(); d.heure = d.heure || maint();
    var F = file(); F.push({svc: "pt", a: a, d: d, le: new Date().toISOString() + Math.random().toString(36).slice(2, 6)}); ecrireFile(F);
    afficherPt(); majTuilePt();
    toastPt("📵 Pas de réseau : " + (a === "ptScan" ? "pointage gardé (" + d.heure + ")" : a === "ptFin" ? "fin gardée (" + d.heure + ")" : "relevé gardé") + " sur le téléphone. Il partira tout seul au retour du réseau.", true);
  }
  $("pt-fini").addEventListener("click", function () {
    var b = this, d = {simulation: SIMULATION};
    if (navigator.onLine === false) return garderPt("ptFin", d);
    b.disabled = true;
    apiH("ptFin", d).then(function (e) { b.disabled = false; recevoirPt(e, true); }, function (e) { b.disabled = false; if (e.reseau) return garderPt("ptFin", d); msg("pt-msg", e.message, "err"); });
  });

  /* ----- ville du chantier (une seule fois par chantier) ----- */
  var T_VILLE = 0, NUM_V = 0;
  function ouvrirVille(v) { VILLE = v; $("pv-ch").textContent = v.chantier || v.code; $("pv-q").value = ""; $("pv-props").innerHTML = ""; msg("pv-msg", ""); aller("pt-ville"); setTimeout(function () { $("pv-q").focus(); }, 100); }
  $("pv-q").addEventListener("input", function () {
    var q = this.value.trim(), n = ++NUM_V; clearTimeout(T_VILLE);
    if (q.length < 2) { $("pv-props").innerHTML = ""; return; }
    T_VILLE = setTimeout(function () {
      villes(q).then(function (L) {
        if (n !== NUM_V) return; var P = $("pv-props"); P.innerHTML = "";
        if (!L.length) P.appendChild(el("p", "note", "Aucune ville trouvée."));
        L.slice(0, 6).forEach(function (v) { var b = el("button", "pt-sug", v.nom + (v.cp ? " (" + v.cp + ")" : "")); b.type = "button"; b.addEventListener("click", function () { choisirVille(v, false); }); P.appendChild(b); });
      }, function (e) { if (n === NUM_V) msg("pv-msg", e.reseau ? "Pas de réseau : réessayez plus tard." : e.message, "err"); });
    }, 300);
  });
  /** V3.16 : villes cherchées directement par le téléphone (geo.api.gouv.fr) ; si ça échoue, par le serveur comme avant. */
  var VILLES = {};
  function villes(q) {
    var k = q.toLowerCase(); if (VILLES[k]) return Promise.resolve(VILLES[k]);
    var u = "https://geo.api.gouv.fr/communes?" + (/^\d{2,5}$/.test(q) ? "codePostal=" + q : "nom=" + encodeURIComponent(q)) + "&fields=nom,codesPostaux,centre&boost=population&limit=12";
    return fetch(u).then(function (r) { if (!r.ok) throw new Error("geo"); return r.json(); }).then(function (L) {
      return (VILLES[k] = L.filter(function (x) { return x.centre && x.centre.coordinates; }).map(function (x) { return {nom: x.nom, cp: (x.codesPostaux || [])[0] || "", lat: x.centre.coordinates[1], lng: x.centre.coordinates[0]}; }));
    }).catch(function () { return apiH("ptVilles", {q: q}); });
  }
  $("pv-inconnue").addEventListener("click", function () { choisirVille(null, true); });
  function choisirVille(v, inconnue) {
    if (!VILLE) return;
    var d = {code: VILLE.code, chantier: VILLE.chantier, ville: v, inconnue: inconnue, simulation: SIMULATION};
    VILLE = null; msg("pv-msg", ""); history.back();   // V3.16 : on revient tout de suite, la ville part en arrière-plan
    toastPt(inconnue ? "Merci : le bureau complétera la ville." : "✓ Ville enregistrée : " + v.nom + ".");
    apiH("ptVille", d).then(function (e) { PT = e; if (!e.simulation) ecrire(K("pt"), JSON.stringify(e)); if (typeof afficherPt === "function") afficherPt(); },
      function (e) { toastPt(e.reseau ? "Pas de réseau : la ville sera redemandée au prochain scan." : "Ville non enregistrée : " + e.message, true); });
  }

  /* ----- « J'ai fini » oublié : heure de départ (écran bloquant) ----- */
  function bloquerPt() {
    PT_BLOQUE = true; var x = PT && PT.aFinir; if (!x) return;
    $("pd-jour").textContent = cap(nomJour(x.date)) + " " + frCourt(x.date); $("pd-ch").textContent = x.chantier;
    $("pd-ouv").textContent = [x.ouvrage, x.tache].filter(String).join(" · "); $("pd-deb").textContent = "Arrivé à " + hH(x.debut);
    var hab = PT.departHabituel || "17:00"; $("pd-hab").textContent = hH(hab); $("pd-hab").hidden = hmin(hab) <= hmin(x.debut);
    $("pd-saisie").hidden = true; msg("pd-msg", "");
    if (ECRAN && ECRAN !== "pt-depart" && ECRAN !== "arret" && ECRAN !== "arret-ok") { try { history.replaceState({e: "pt-depart"}, ""); } catch (e) {} montrer("pt-depart"); }
  }
  function finOubliee(h) {
    var x = PT && PT.aFinir; if (!x) return;
    if (hmin(h) <= hmin(x.debut)) return msg("pd-msg", "L'heure de départ doit être après l'arrivée (" + hH(x.debut) + ").", "err");
    msg("pd-msg", "Enregistrement…");
    apiH("ptFin", {date: x.date, heure: h, simulation: SIMULATION}).then(function (e) {
      msg("pd-msg", ""); PT_BLOQUE = false; recevoirPt(e, false);
      if (e.releve && !e.releve.envoye) { try { history.replaceState({e: "accueil"}, ""); } catch (z) {} ECRAN = "accueil"; ouvrirReleve(e.releve); }
      else { try { history.replaceState({e: "accueil"}, ""); } catch (z) {} montrer("accueil"); afficherAccueil(); }
    }, function (e) { msg("pd-msg", e.reseau ? "Pas de réseau : réessayez quand le téléphone capte." : e.message, "err"); });
  }
  $("pd-hab").addEventListener("click", function () { finOubliee((PT && PT.departHabituel) || "17:00"); });
  $("pd-autre").addEventListener("click", function () { $("pd-saisie").hidden = false; $("pd-h").focus(); });
  $("pd-ok").addEventListener("click", function () { var h = $("pd-h").value; if (!/^\d{2}:\d{2}$/.test(h)) return msg("pd-msg", "Indiquez l'heure.", "err"); finOubliee(h); });
  $("pd-arret").addEventListener("click", function () { aller("arret"); });

  /* ----- relevé de la journée : pause du midi retirée, corrigeable ----- */
  function morceauxC(p, pause) {
    var a = hmin(p.debut), b = hmin(p.fin), o = [];
    if (a < 0 || b <= a) return o;
    if (!pause || pause.aucune || b <= pause.a || a >= pause.b) o.push([a, b]); else { if (a < pause.a) o.push([a, pause.a]); if (b > pause.b) o.push([pause.b, b]); }
    return o;
  }
  function ouvrirReleve(R) { PR = R; PAUSE = R.pauseChoisie ? plageC(R.pause) : null; msg("pr-msg", ""); dessinerReleve(); if (ECRAN !== "pt-releve") aller("pt-releve"); }
  function dessinerReleve() {
    var R = PR, pause = PAUSE || plageC(R.pause) || plageC(R.pauseHab), hab = plageC(R.pauseHab), L = $("pr-liste"), tot = 0, lignes = [], retiree = false;
    $("pr-sous").textContent = cap(nomJour(R.date)) + " " + frCourt(R.date) + " · à vérifier puis envoyer";
    var plusieurs = (R.pointages || []).map(function (p) { return p.chantier; }).filter(function (c, i, T) { return T.indexOf(c) === i; }).length > 1;
    var taches = (R.pointages || []).map(function (p) { return p.fiche; }).filter(function (c, i, T) { return T.indexOf(c) === i; }).length > 1;   // plusieurs fiches : on montre la tâche
    (R.pointages || []).forEach(function (p) {
      if (pause && !pause.aucune && hmin(p.debut) < pause.b && hmin(p.fin) > pause.a) retiree = true;
      morceauxC(p, pause).forEach(function (m) {
        tot += m[1] - m[0];
        var moment = pause && !pause.aucune ? (m[0] >= pause.b ? "après-midi" : m[1] <= pause.a ? "matin" : "") : "";
        lignes.push({t: m[0], deb: hhmm(m[0]), fin: hhmm(m[1]), x: plusieurs ? p.chantier : taches ? (p.tache || p.fiche) : moment, h: m[1] - m[0]});
      });
    });
    lignes.sort(function (a, b) { return a.t - b.t; });
    L.innerHTML = ""; var P = el("div", "panneau"); P.style.gap = "0";
    var chs = (R.pointages || []).map(function (p) { return p.chantier; }).filter(function (c, i, T) { return T.indexOf(c) === i; });
    P.appendChild(el("span", "lib", chs.join(" · ")));
    var modif = !!PAUSE && plageT(PAUSE) !== R.pauseHab, ligneP = function () {
      var l = el("div", "pt-jr pa"), c = el("button", "corr", "Corriger"); c.type = "button"; c.addEventListener("click", ouvrirFeuille);
      if (pause.aucune) { l.appendChild(el("span", "t", "—")); var x0 = el("span", "x", "pas de pause"); if (modif) x0.appendChild(el("span", "pt-modif", "modifiée")); l.appendChild(x0); }
      else { l.appendChild(el("span", "t", hhmm(pause.a) + " – " + hhmm(pause.b))); var x1 = el("span", "x", modif ? "pause de " + hmTxt((pause.b - pause.a) / 60).replace(/^0 h /, "") : "pause habituelle"); if (modif) x1.appendChild(el("span", "pt-modif", "modifiée")); l.appendChild(x1); }
      l.appendChild(c); return l;
    };
    var posee = false;
    lignes.forEach(function (x, i) {
      if (!posee && retiree && pause && !pause.aucune && x.t >= pause.b) { P.appendChild(ligneP()); posee = true; }
      var l = el("div", "pt-jr"); if (i === 0) l.style.borderTop = "0";
      l.appendChild(el("span", "t", x.deb + " – " + x.fin)); l.appendChild(el("span", "x", x.x)); l.appendChild(el("b", "", hMin(x.h))); P.appendChild(l);
    });
    if (!posee) {
      if (retiree || (pause && pause.aucune) || modif) P.appendChild(ligneP());
      else { var n = el("div", "pt-jr pa"), x2 = el("span", "x", "Aucune pause retirée (pas de travail pendant la pause habituelle)"); x2.style.gridColumn = "1 / 3"; n.appendChild(x2);
        var c2 = el("button", "corr", "Corriger"); c2.type = "button"; c2.addEventListener("click", ouvrirFeuille); n.appendChild(c2); P.appendChild(n); }
    }
    L.appendChild(P);
    $("pr-total").textContent = hMin(tot); PR._tot = tot;
    $("pr-ok").disabled = tot <= 0;
  }
  /* volet « Ma pause du midi aujourd'hui » */
  var SEL = null;
  function ouvrirFeuille() {
    var hab = plageC(PR.pauseHab) || {a: 720, b: 780}, cur = PAUSE || plageC(PR.pause) || hab;
    SEL = cur.aucune ? {aucune: true, a: hab.a, b: hab.b} : {a: cur.a, b: cur.b};
    var v = el("div", "pt-voile"), f = el("div", "pt-feuille");
    f.setAttribute("role", "dialog"); f.setAttribute("aria-label", "Ma pause du midi aujourd'hui");
    f.appendChild(el("div", "poi")); f.appendChild(el("b", "", "Ma pause du midi aujourd'hui")); f.lastChild.style.fontSize = "20px";
    f.appendChild(el("p", "note", "Votre pause habituelle : " + (hab.aucune ? "aucune" : hhmm(hab.a) + " – " + hhmm(hab.b))));
    var chips = el("div", "pt-chips"), sel = el("div", "pt-sel"), mk = function (lib, k) {
      var b = el("div", "pt-pick"), r = el("div", "row"), m = el("button", "", "−"), p = el("button", "", "+"), val = el("span", "v");
      m.type = p.type = "button"; m.setAttribute("aria-label", lib + " : un quart d'heure plus tôt"); p.setAttribute("aria-label", lib + " : un quart d'heure plus tard");
      m.addEventListener("click", function () { SEL.aucune = false; SEL[k] = Math.max(0, SEL[k] - 15); if (SEL.b <= SEL.a) { if (k === "a") SEL.a = SEL.b - 15; else SEL.b = SEL.a + 15; } majF(); });
      p.addEventListener("click", function () { SEL.aucune = false; SEL[k] = Math.min(23 * 60 + 45, SEL[k] + 15); if (SEL.b <= SEL.a) { if (k === "a") SEL.b = SEL.a + 15; else SEL.a = SEL.b - 15; } majF(); });
      r.appendChild(m); r.appendChild(val); r.appendChild(p); b.appendChild(el("div", "l", lib)); b.appendChild(r); sel.appendChild(b); return val;
    };
    var DUR = [["Pas de pause", 0], ["30 min", 30], ["45 min", 45], ["1 h", 60], ["1 h 30", 90]];
    DUR.forEach(function (x) { var b = el("button", "", x[0]); b.type = "button"; b.dataset.d = x[1]; b.addEventListener("click", function () { if (!x[1]) SEL.aucune = true; else { SEL.aucune = false; SEL.b = SEL.a + x[1]; } majF(); }); chips.appendChild(b); });
    f.appendChild(chips); var vA = mk("Début", "a"), vB = mk("Fin", "b"); f.appendChild(sel);
    f.appendChild(el("p", "note", "Les boutons − et + changent l'heure d'un quart d'heure.")); f.lastChild.style.textAlign = "center";
    var ok = el("button", "pt-gros", "Enregistrer"), an = el("button", "pt-lien", "Annuler"); ok.type = an.type = "button"; ok.style.background = "var(--pa)"; ok.style.borderColor = "var(--pa)"; ok.style.fontSize = "18px";
    f.appendChild(ok); f.appendChild(an);
    function majF() {
      vA.textContent = SEL.aucune ? "—" : hhmm(SEL.a); vB.textContent = SEL.aucune ? "—" : hhmm(SEL.b);
      chips.querySelectorAll("button").forEach(function (b) { var d = +b.dataset.d; b.classList.toggle("on", SEL.aucune ? d === 0 : d === SEL.b - SEL.a); });
    }
    majF();
    ok.addEventListener("click", function () { PAUSE = SEL.aucune ? {aucune: true} : {a: SEL.a, b: SEL.b}; history.back(); dessinerReleve(); });
    an.addEventListener("click", function () { history.back(); });
    v.addEventListener("click", function () { history.back(); });
    document.body.appendChild(v); document.body.appendChild(f); FEUILLE = {v: v, f: f};
    try { history.pushState({e: ECRAN, feuille: 1}, ""); } catch (e) {}
  }
  function fermerFeuille() { if (!FEUILLE) return; [FEUILLE.v, FEUILLE.f].forEach(function (x) { if (x.parentNode) x.parentNode.removeChild(x); }); FEUILLE = null; }
  $("pr-ok").addEventListener("click", function () {
    if (!PR) return;
    var d = {date: PR.date, simulation: SIMULATION}; if (PAUSE) d.pause = plageT(PAUSE);
    if (navigator.onLine === false) { garderPt("ptEnvoyer", d); PR = null; history.back(); return; }
    var tot = PR._tot;
    envoiAvec({titre: "Envoi de votre journée…", sous: hMin(tot) + " · " + cap(nomJour(PR.date)) + " " + frCourt(PR.date), duree: 4, etapes: "gx", couleur: "var(--pt)"}, function () { return apiH("ptEnvoyer", d); }).then(function (e) {
      var r = e.resultat || {}; PR = null; recevoirPt(e, false); msg("pt-msg", "");
      if (history.length > 1 && history.state && history.state.e === "pt-releve") { REVENIR_PT = true; history.back(); } else { entrer("pointer"); montrer("pointer"); }   // l'écran précédent reprend sa place
      if (e.dejaEnvoye) toastPt("Cette journée était déjà envoyée.");
      else if (r.refus && r.refus.length) msg("pt-msg", "Gerexia a refusé une partie de la journée : " + r.refus.join(" ; ") + " Prévenez votre chef.", "err");
      else if (r.attente) toastPt("Gerexia ne répond pas pour le moment : votre journée est gardée et repartira toute seule.", true);
      else toastPt((e.simulation ? "✓ TEST réussi : " : "✓ ") + "Journée envoyée : " + hMin(tot) + (e.simulation ? " vérifiées, rien n'a été envoyé." : ", à valider par votre chef."));
      if (!e.simulation && ACC && ACC.heures) chargerHeures("", true);
    }, function (e) { if (e.reseau) { garderPt("ptEnvoyer", d); PR = null; history.back(); return; } msg("pr-msg", e.message, "err"); });
  });

  /* =====================================================================
     DÉMARRAGE
     ===================================================================== */
  $("cleOk").addEventListener("click", function () {
    var k = cleDans($("cleTexte").value);
    if (!k) return msg("cleMsg", "Lien non reconnu : collez le lien complet reçu par SMS.", "err");
    CLE = k; ecrire("cle", k); demarrer();
  });
  // V3.10 : écran à rouvrir après une actualisation ; un écran de détail revient à sa liste, un écran non ouvert au salarié revient à l'accueil
  function reprendreEcran(id) {
    if (id === "jour") id = "heures";
    if (id === "trajet" || id === "frais") id = "ndf";
    if (id === "arret-ok") id = "arret";
    if (id === "pt-ville" || id === "pt-releve" || id === "pt-depart") id = "pointer";   // V3.15
    var DROIT = {heures: "heures", conges: "conges", arret: "arret", ndf: "ndf", carte: "carte", profil: "", acompte: "acompte", pointer: "pointer"};
    var permis = ACC && ACC.salarie && DROIT.hasOwnProperty(id) && (DROIT[id] === "" || !$("go-" + id) || !$("go-" + id).hidden);
    if (!permis) { try { history.replaceState({e: "accueil"}, ""); } catch (e) {} return; }
    try { history.replaceState({e: id}, ""); } catch (e) {}
    entrer(id); montrer(id);
  }

  /* =====================================================================
     V3.21 — NOTES DE SERVICE
     ===================================================================== */
  function recevoirNs(ns) {
    NSV.a = (ns && ns.aSigner) || []; NSV.total = (ns && ns.total) || 0; NS_BLOQUE = NSV.a.length > 0;
    majTuileNs();
    if (NS_BLOQUE && !PT_BLOQUE && (ECRAN === "accueil" || NS_OK.indexOf(ECRAN) < 0)) ouvrirNs(NSV.a[0].id);
  }
  function majTuileNs() {
    var t = $("go-ns"); if (!t) return;
    t.hidden = !(NSV.total || NSV.a.length);
    $("go-ns-t").textContent = NSV.a.length ? NSV.a.length + " note" + (NSV.a.length > 1 ? "s" : "") + " à signer" : NSV.total + " note" + (NSV.total > 1 ? "s" : "") + " · toutes traitées";
    [].forEach.call(document.querySelectorAll("#accueil .gros"), function (x) { x.classList.toggle("ns-off", NS_BLOQUE && ["go-arret", "go-pointer", "go-ns"].indexOf(x.id) < 0); });
    $("acc-ns").hidden = !NS_BLOQUE;
  }
  $("acc-ns").addEventListener("click", function () { if (NSV.a.length) ouvrirNs(NSV.a[0].id); });
  function ouvrirNs(id) { if (ECRAN === "ns" && NSV.cur && NSV.cur.id === id) return; aller("ns"); chargerNs(id); }
  function chargerNs(id) {
    NSV.cur = {id: id, etat: "chargement"}; ["ns-num", "ns-t", "ns-m", "ns-txt", "ns-img"].forEach(function (x) { $(x).innerHTML = ""; }); $("ns-t").textContent = "Chargement…";
    $("ns-act").hidden = true; $("ns-info").hidden = true; $("ns-etat").hidden = true; $("ns-pdf").hidden = true; msg("ns-msg", "");
    api("nsNote", {id: id, simulation: SIMULATION}).then(afficherNs, function (e) { $("ns-t").textContent = ""; reseauMsg("ns-msg", e); });
  }
  function afficherNs(n) {
    NSV.cur = n;
    $("ns-num").textContent = n.numero + (n.essai ? " · ESSAI" : ""); $("ns-t").textContent = n.objet;
    $("ns-m").textContent = "Date d'effet : " + n.date_fr + " · " + n.signataire + (n.qualite ? ", " + n.qualite : "");
    $("ns-txt").innerHTML = n.html || "";   // texte nettoyé par le serveur (titres, gras, listes)
    $("ns-img").innerHTML = ""; (n.images || []).forEach(function (u) { var i = el("img"); i.src = u; i.alt = "Page de la note"; $("ns-img").appendChild(i); });
    $("ns-pdf").hidden = false;
    var a = n.etat === "a_signer"; $("ns-act").hidden = !a; $("ns-info").hidden = !(a && NS_BLOQUE); $("ns-sous").textContent = a ? "À lire et signer" : n.etat === "refuse" ? "Refusée" : "Signée";
    $("ns-etat").hidden = a; $("ns-etat").textContent = n.etat === "signe" ? "Vous avez signé cette note le " + n.le + "." : n.etat === "refuse" ? "Vous avez refusé de signer cette note le " + n.le + "." : "";
  }
  $("ns-pdf").addEventListener("click", function () { if (!NSV.cur || !NSV.cur.id) return; var b = this; b.disabled = true;
    api("nsPdf", {id: NSV.cur.id, simulation: SIMULATION}).then(function (r) { b.disabled = false; telecharger(r); }, function (e) { b.disabled = false; reseauMsg("ns-msg", e); }); });
  $("ns-lire").addEventListener("click", function () { aller("ns-sig"); });
  /* signature au doigt (même principe que les congés) */
  var NCAN = $("ns-can"), NCTX = NCAN.getContext("2d"), NTRACE = false, NSIGNE = false;
  function tailleSigNs() { var r = NCAN.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; if (!r.width) return; var w = Math.round(r.width * dpr), h = Math.round(r.height * dpr); if (NCAN.width === w && NCAN.height === h) return;
    NCAN.width = w; NCAN.height = h; NCTX.setTransform(dpr, 0, 0, dpr, 0, 0); NCTX.lineWidth = 2.4; NCTX.lineCap = "round"; NCTX.lineJoin = "round"; NCTX.strokeStyle = "#13202a"; NSIGNE = false; $("ns-vide").hidden = false; }
  function posNs(e) { var r = NCAN.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; }
  NCAN.addEventListener("pointerdown", function (e) { e.preventDefault(); tailleSigNs(); NTRACE = true; try { NCAN.setPointerCapture(e.pointerId); } catch (x) {} var p = posNs(e); NCTX.beginPath(); NCTX.moveTo(p.x, p.y); });
  NCAN.addEventListener("pointermove", function (e) { if (!NTRACE) return; e.preventDefault(); var p = posNs(e); NCTX.lineTo(p.x, p.y); NCTX.stroke(); NSIGNE = true; $("ns-vide").hidden = true; majSignerNs(); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { NCAN.addEventListener(ev, function () { NTRACE = false; }); });
  function effacerSigNs() { NCTX.setTransform(1, 0, 0, 1, 0, 0); NCTX.clearRect(0, 0, NCAN.width, NCAN.height); var dpr = window.devicePixelRatio || 1; NCTX.setTransform(dpr, 0, 0, dpr, 0, 0); NSIGNE = false; $("ns-vide").hidden = false; majSignerNs(); }
  $("ns-eff").addEventListener("click", effacerSigNs);
  function imageSigNs() {
    var w = NCAN.width, h = NCAN.height, px = NCTX.getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return "";
    var m = 12, c = document.createElement("canvas"); x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(w - 1, x1 + m); y1 = Math.min(h - 1, y1 + m);
    c.width = x1 - x0 + 1; c.height = y1 - y0 + 1; var k = c.getContext("2d"); k.fillStyle = "#fff"; k.fillRect(0, 0, c.width, c.height); k.drawImage(NCAN, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
    return c.toDataURL("image/png");
  }
  function majSignerNs() { $("ns-signer").disabled = !($("ns-coche").checked && NSIGNE); }
  $("ns-coche").addEventListener("change", majSignerNs);
  function preparerSigNs() {
    if (!NSV.cur || NSV.cur.etat !== "a_signer") { setTimeout(function () { history.back(); }, 0); return; }
    $("ns-snum").textContent = NSV.cur.numero; $("ns-coche").checked = false; $("ns-refbox").hidden = true; $("ns-motif").value = ""; msg("ns-smsg", ""); NSIGNE = false; majSignerNs();
    setTimeout(function () { tailleSigNs(); effacerSigNs(); }, 0);
  }
  function apresReponseNs(r, txt) {
    var id = NSV.cur.id; NSV.a = NSV.a.filter(function (x) { return x.id !== id; }); NS_BLOQUE = NSV.a.length > 0; NSV.cur.etat = r.etat; NSV.cur.le = r.le;
    toastGlobal(r.simulation ? "MODE TEST : " + txt.toLowerCase() + " contrôlé, rien n'est enregistré." : txt, "#1e6b4c", true);
    majTuileNs();
    if (NSV.a.length) { try { history.replaceState({e: "accueil"}, ""); } catch (e) {} ECRAN = ""; ouvrirNs(NSV.a[0].id); return; }
    try { history.replaceState({e: "accueil"}, ""); } catch (e) {} entrer("accueil"); montrer("accueil"); afficherAccueil();
  }
  $("ns-signer").addEventListener("click", function () {
    var im = imageSigNs(); if (!$("ns-coche").checked) return msg("ns-smsg", "Cochez « J'ai pris connaissance de cette note de service ».", "err"); if (!im) return msg("ns-smsg", "Signez avec le doigt dans le cadre.", "err");
    var b = this; b.disabled = true; msg("ns-smsg", "Envoi…");
    api("nsSigner", {id: NSV.cur.id, coche: true, signature: im, tab: TAB || "", simulation: SIMULATION}).then(function (r) { b.disabled = false; apresReponseNs(r, "Note signée. Merci !"); }, function (e) { b.disabled = false; reseauMsg("ns-smsg", e); });
  });
  $("ns-refuser").addEventListener("click", function () { $("ns-refbox").hidden = false; $("ns-motif").focus(); });
  $("ns-ref-non").addEventListener("click", function () { $("ns-refbox").hidden = true; });
  $("ns-ref-ok").addEventListener("click", function () {
    var b = this; b.disabled = true; msg("ns-smsg", "Envoi…");
    api("nsRefuser", {id: NSV.cur.id, motif: $("ns-motif").value.trim(), tab: TAB || "", simulation: SIMULATION}).then(function (r) { b.disabled = false; apresReponseNs(r, "Refus enregistré : le bureau est prévenu."); }, function (e) { b.disabled = false; reseauMsg("ns-smsg", e); });
  });
  function listeNs() {
    var L = $("ns-l"); L.innerHTML = '<p class="note">Chargement…</p>';
    api("nsListe", {simulation: SIMULATION}).then(function (T) {
      L.innerHTML = ""; if (!T.length) { L.innerHTML = '<p class="note">Aucune note de service en vigueur.</p>'; return; }
      T.forEach(function (n) { var d = el("div", "ns-l"), g = el("div"); g.appendChild(el("b", "", n.numero)); g.appendChild(el("small", "", n.objet + " · effet " + n.date_fr)); d.appendChild(g);
        d.appendChild(el("span", "ns-p " + (n.etat === "signe" ? "ns-ok" : n.etat === "refuse" ? "ns-ko" : "ns-at"), n.etat === "signe" ? "Signée le " + n.le.slice(0, 5) : n.etat === "refuse" ? "Refusée le " + n.le.slice(0, 5) : "À signer"));
        d.addEventListener("click", function () { ouvrirNs(n.id); }); L.appendChild(d); });
    }, function (e) { L.innerHTML = ""; var p = el("p", "note err"); p.id = "ns-lmsg"; L.appendChild(p); reseauMsg("ns-lmsg", e); });
  }

  /* =====================================================================
     V3.21 — TABLETTE DE L'ATELIER : badge (douchette) → espace du salarié ; rien n'est gardé
     ===================================================================== */
  var TAB_FIN = 0, TAB_MINUTEUR = null;
  function finTablette() {
    try { Object.keys(localStorage).forEach(function (k) { if (CLE && k.slice(-CLE.length - 1) === "-" + CLE) localStorage.removeItem(k); }); sessionStorage.removeItem("tabCle"); } catch (e) {}
    try { history.replaceState(null, "", location.pathname); } catch (e) {} location.reload();
  }
  function majBarreTab() {
    var s = ACC && ACC.salarie; $("tab-barre").hidden = false; $("tab-nom").textContent = "Espace de " + (s ? s.prenom + " " + s.nom : "…");
    if (!TAB_MINUTEUR) { TAB_FIN = Date.now() + 120000; var tic = function () { var r = Math.max(0, Math.round((TAB_FIN - Date.now()) / 1000)); $("tab-temps").textContent = "Fermeture automatique dans " + Math.floor(r / 60) + ":" + ("0" + r % 60).slice(-2); if (!r && !ENVOI) finTablette(); };
      tic(); TAB_MINUTEUR = setInterval(tic, 1000);
      ["pointerdown", "keydown", "scroll", "touchstart"].forEach(function (ev) { document.addEventListener(ev, function () { TAB_FIN = Date.now() + 120000; }, true); }); }
  }
  $("tab-fini").addEventListener("click", finTablette);
  function ecranTablette() {
    montrer("tab-scan"); var inp = $("tab-in"), garder = function () { if (ECRAN === "tab-scan") setTimeout(function () { inp.focus(); }, 50); };
    inp.addEventListener("blur", garder); document.addEventListener("click", garder); garder();
    poster(API, {a: "tabVerif", d: {t: TAB}}).then(function (v) { $("tab-soc").textContent = v.nom + " · " + v.societeNom; }, function (e) { msg("tab-msg", e.message, "err"); });
    function envoyerBadge(b) {
      b = String(b || "").trim(); if (!b) return; msg("tab-msg", "Ouverture…");
      poster(API, {a: "tabBadge", d: {t: TAB, badge: b}}).then(function (v) { try { sessionStorage.setItem("tabCle", v.k); } catch (e) {} location.reload(); },
        function (e) { msg("tab-msg", e.reseau ? "Pas de réseau : réessayez." : e.message, "err"); });
    }
    inp.addEventListener("keydown", function (ev) { if (ev.key !== "Enter") return; ev.preventDefault(); var b = inp.value; inp.value = ""; envoyerBadge(b); });
    if (SIMULATION) {   // V3.23 : MODE TEST seulement (essai sans douchette) : badge lu avec l'appareil photo
      var bc = el("button", "sec", "Pas de douchette ? Scanner avec l'appareil photo (essai)"); bc.type = "button"; bc.id = "tab-cam"; bc.style.cssText = "margin-top:22px;min-height:50px;font-size:16px;color:#455a64;border-color:#455a64";
      $("tab-msg").parentNode.insertBefore(bc, $("tab-msg"));
      bc.addEventListener("click", function () { ouvrirCamera({titre: "Visez le QR code de votre badge", code: envoyerBadge, echec: function (t) { msg("tab-msg", t, "err"); }}); });
    }
  }
  function demarrer() {
    majReseau(); $("modeTest").hidden = !SIMULATION || TEST_TEL || NOUVEAU_TEL; bandeauTel();
    $("version").textContent = "Mon espace GBH · V" + window.APP_VERSION + (SIMULATION ? (TEST_TEL ? " · MODE TEST (ce téléphone)" : " · MODE TEST") : "") + (NOUVEAU_TEL ? " · NOUVEAU SERVEUR" : "") + (INSTALLEE ? " · appli installée" : "");
    if (!API) { montrer("accueil"); $("qui").textContent = "Adresse du serveur absente (config.js)."; return; }
    if (TAB && !CLE) { ecranTablette(); return; }   // V3.21
    if (!CLE) { montrer("ecran-cle"); return; }
    // V3.10 : une actualisation de la page garde l'écran où l'on était (l'historique du navigateur s'en souvient)
    var revenir = "";
    try { revenir = (history.state && history.state.e) || ""; } catch (e) {}
    if (!revenir) try { history.replaceState({e: "accueil"}, ""); } catch (e) {}
    ACC = lireJson(K("acc"), null); HC = lireJson(K("heures"), null);
    if (window.UA && ACC && ACC.ua) UA.activer(true);   // V3.24
    if (HC && HC.lundi !== lundiDe(ajd())) { garderSem(HC); HC = null; }   // semaine passée : on attend la nouvelle
    if (HC && HC.aujourdhui !== ajd()) {   // gardée d'un autre jour de la semaine : « aujourd'hui » avance tout de suite
      var a0 = HC.aujourdhui; HC.aujourdhui = ajd();
      (HC.jours || []).forEach(function (j) { if (j.date <= HC.aujourdhui) j.futur = false; if (j.date >= a0 && j.date < HC.aujourdhui && !j.val && !j.code && !j.ferie && (HC.aConfirmer || []).indexOf(j.date) < 0) HC.aConfirmer.push(j.date); });
    }
    if (HC) HC = appliquerFile(HC); HS = HC;
    PT = lireJson(K("pt"), null); PT_ACTIF = lire(K("ptActif")) === "1";   // V3.15
    if (PT && PT.aFinir && PT_ACTIF) bloquerPt();
    montrer("accueil");
    if (ACC && ACC.salarie) { afficherAccueil(); preparerConges(); afficherHeures(); }   // tout de suite : les dernières informations gardées
    if (ACC && ACC.heures) chargerHeures("");   // V3.13 : la semaine part en même temps que l'accueil (lien des heures gardé sur le téléphone)
    if (ACC && ACC.heures && PT_ACTIF) chargerPt();   // V3.15
    else $("qui").textContent = "Chargement…";
    if (revenir) reprendreEcran(revenir);
    actualiser();
    viderFile();
  }
  demarrer();
})();
