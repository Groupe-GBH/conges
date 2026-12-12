/* =====================================================================
   Mon espace GBH — V3 du 12/12/2026 (nouveau classeur GBH : notes de frais, congés et heures dans une seule base)
   - Accueil : boutons selon les cases cochées du salarié (onglet « Salariés » des notes de frais).
   - Mes heures : journée pré-remplie (horaire habituel) à confirmer d'un geste, ou à corriger au quart d'heure ;
     chantier(s) tapés à la main (l'appli retient les derniers) ; panier / ticket restaurant si le salarié y a droit ;
     un mot pour le bureau. Serveur : outil « Déclaration des heures » V2 (lien signé donné par les notes de frais).
   - Arrêt maladie : photo(s) + dates obligatoires → PDF au directeur, à la secrétaire et à Virginia ; aucune copie gardée.
   - Congés : même écran que l'appli test (V9.6).
   - Profil : e-mail. Note de frais et carte : ouvrent l'appli actuelle (en attendant la migration).
   - Sans réseau : heures et congés gardés sur le téléphone, envoyés au retour du réseau (jeton = jamais de doublon).
   - config.js « simulation: true » = MODE TEST : tout est contrôlé, rien n'est enregistré ni envoyé.
   ===================================================================== */
(function () {
  "use strict";
  // adresse du serveur pas encore collée dans config.js : message clair au lieu de « Pas de réseau »
  var CFG = window.CONFIG || {}, API = /^https:\/\//.test(CFG.api || "") ? CFG.api : "", VERSION = CFG.version || "", SIMULATION = CFG.simulation === true;
  function $(id) { return document.getElementById(id); }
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
  var CLE = cleDans(location.hash) || cleDans(location.search) || lire("cle") || "";
  if (CLE) {
    ecrire("cle", CLE);
    if (IOS && !INSTALLEE && !cleDans(location.search)) {   // iPhone : l'icône reprend l'adresse affichée, on y laisse la clé
      try { history.replaceState(null, "", location.pathname + "?k=" + CLE + "#k=" + CLE); } catch (e) {}
      var man = $("manifeste"); if (man) man.parentNode.removeChild(man);
    }
  }
  window.addEventListener("hashchange", function () { var k = cleDans(location.hash); if (k && k !== CLE) { ecrire("cle", k); location.reload(); } });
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
  var ECRANS = ["ecran-cle", "accueil", "heures", "jour", "arret", "arret-ok", "conges", "profil"], ECRAN = "";
  function montrer(id) {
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
    if (id === "heures") { if (!SEM_LUNDI) HS = HC; afficherHeures(); chargerHeures(SEM_LUNDI); }
    if (id === "arret") preparerArret();
    if (id === "conges") $("cj-ok").hidden = true;
    if (id === "profil") preparerProfil();
  }
  window.addEventListener("popstate", function (ev) { var id = (ev.state && ev.state.e) || "accueil"; if (id === "jour" && !EDIT) id = "heures"; entrer(id); montrer(id); });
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
  if ("serviceWorker" in navigator) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });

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
    $("go-ndf").hidden = !a.ndf; $("go-carte").hidden = !a.carte; $("acc-ext").hidden = !(a.ndf || a.carte); $("pf-veh").hidden = !a.ndf;
    if (!a.heures && !a.conges && !a.ndf && !a.carte && !a.arret) msg("acc-msg", "Aucun accès pour le moment : contactez Alexandre.", "err");
    majOubli();
    montrerInstall();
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
  function actualiser() {
    if (!CLE) return;
    return api("accueil").then(function (d) {
      ACC = d; ecrire(K("acc"), JSON.stringify(d)); $("maj").hidden = true; msg("acc-msg", "");
      afficherAccueil(); afficherListe(); if (CJ_PRET === false) preparerConges();
      if (d.heures) { chargerHeures(""); if (SEM_LUNDI) chargerHeures(SEM_LUNDI); }
    }, function (e) {
      if (e.reseau) { if (!ACC) { montrer("accueil"); $("qui").textContent = "Pas de réseau. Réessayez quand le téléphone capte."; } return; }
      if (!ACC) { montrer("accueil"); $("qui").textContent = e.message; } else { $("maj").textContent = e.message; $("maj").hidden = false; }
    });
  }

  /* =====================================================================
     MES HEURES
     ===================================================================== */
  var HC = null, HS = null, SEM_LUNDI = "", EDIT = null, BROUILLON = {};   // HC : semaine en cours (accueil, oublis) ; HS : semaine affichée
  function lundiVoulu() { return SEM_LUNDI || lundiDe(ajd()); }
  function jourDe(d, X) { X = X || HS; return X && (X.jours || []).filter(function (x) { return x.date === d; })[0]; }
  /** Réponse du serveur des heures : semaine en cours gardée sur le téléphone ; la liste des oublis vaut pour toutes. */
  function recevoir(s) {
    s = appliquerFile(s);
    if (s.lundi === lundiDe(s.aujourdhui || ajd())) { HC = s; ecrire(K("heures"), JSON.stringify(s)); }
    else if (HC) HC.aConfirmer = s.aConfirmer;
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
  function chargerHeures(lundi) {
    if (!ACC || !ACC.heures) return;
    apiH("semaine", lundi ? {lundi: lundi} : {}).then(function (s) {
      recevoir(s); afficherHeures(); majOubli(); msg("h-msg", "");
    }, function (e) {
      if (e.reseau) { if (ECRAN === "heures" && lundi) msg("h-msg", "Pas de réseau : seule la semaine en cours est gardée sur le téléphone."); return; }
      msg("h-msg", e.message, "err");
    });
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
    var P = $("h-jour"), S = $("h-sem"); P.innerHTML = ""; S.innerHTML = "";
    if (!HS) { P.appendChild(el("p", "note", ACC && ACC.heures ? "Chargement de vos heures…" : "« Mes heures » n'est pas ouvert pour votre profil : contactez Alexandre.")); return; }
    var auj = HS.aujourdhui || ajd(), courante = HS.lundi === lundiDe(auj);
    // ----- carte du jour : aujourd'hui (semaine en cours) ou le 1er jour à confirmer de la semaine affichée
    var J = courante ? jourDe(auj) : null;
    if (!courante) J = (HS.jours || []).filter(function (j) { return etat(j).k === "todo"; })[0] || null;
    if (HS.forfait) P.appendChild(el("div", "etat-j gris", "Vous êtes au forfait jours : rien à déclarer ici."));
    else if (!J) {
      var w = dUTC(auj).getUTCDay();
      P.appendChild(el("span", "lib", courante ? "Aujourd'hui · " + nomJour(auj) + " " + fr(auj) : "Semaine du " + fr(HS.lundi)));
      P.appendChild(el("div", "etat-j gris", courante && (w === 0 || w === 6) ? "Week-end : rien à déclarer." : "Rien à confirmer sur cette semaine."));
    } else carteJour(P, J, J.date === auj);
    // ----- semaine
    var tete = el("div", "sem-t"), tot = 0;
    var nav = el("span", "nav"), bp = el("button", "", "‹"), bs = el("button", "", "›");
    bp.type = bs.type = "button"; bp.setAttribute("aria-label", "Semaine précédente"); bs.setAttribute("aria-label", "Semaine suivante");
    bp.addEventListener("click", function () { changerSemaine(HS.precedent); });
    bs.disabled = !HS.suivant; bs.addEventListener("click", function () { if (HS.suivant) changerSemaine(HS.suivant === lundiDe(auj) ? "" : HS.suivant); });
    nav.appendChild(bp); nav.appendChild(el("span", "", courante ? "Cette semaine" : "Semaine du " + frCourt(HS.lundi))); nav.appendChild(bs);
    (HS.jours || []).forEach(function (j) { if (!j.futur && (j.val || enFile(j.date))) tot += num(j.h); });
    var tt = el("span", "", hTxt(tot)); tt.style.color = "var(--h)";
    tete.appendChild(nav); tete.appendChild(tt); S.appendChild(tete);
    if (HS.bloquee) { var bq = el("div", "etat-j gris", "Semaine validée par le bureau : plus de modification possible (prévenez le bureau s'il faut corriger)."); bq.style.margin = "0 0 6px"; S.appendChild(bq); }
    (HS.jours || []).forEach(function (j) {
      var e = etat(j), b = el("button", "jl"); b.type = "button";
      b.appendChild(el("span", "", cap(nomJour(j.date)).slice(0, 3) + " " + frCourt(j.date)));
      var d = el("span", "d");
      if (e.k === "abs") d.appendChild(el("span", "abs", e.t));
      else if (e.k === "futur") { b.classList.add("futur"); d.textContent = hTxt(num(j.habituel)) + " prévues"; }
      else if (e.k === "file") { d.appendChild(document.createTextNode(hTxt(num(j.h)) + " ")); d.appendChild(el("span", "att", "· attend le réseau")); }
      else if (e.k === "ok") {
        var n = chantiersDe(j).length;
        d.appendChild(document.createTextNode(hTxt(num(j.h)) + (n ? " · " + n + " chantier" + (n > 1 ? "s" : "") : "") + (j.code ? " · " + j.code : "") + (j.mot ? " · ✉" : "") + " "));
        d.appendChild(el("span", "v", "✓"));
      } else if (j.date === auj) d.textContent = "aujourd'hui";
      else { b.classList.add("rouge"); d.textContent = "à confirmer"; }
      if (j.date === auj) b.classList.add("ajd");
      b.appendChild(d);
      if (modifiable(j)) b.addEventListener("click", function () { ouvrirJour(j.date); }); else b.disabled = true;
      S.appendChild(b);
    });
  }
  function changerSemaine(l) { SEM_LUNDI = l || ""; $("h-ok").hidden = true; HS = l ? null : HC; afficherHeures(); chargerHeures(SEM_LUNDI); }
  $("h-oubli").addEventListener("click", function () { var L = joursAConfirmer(); if (!L.length) return; var l = lundiDe(L[0]); if (HS && HS.lundi === l) ouvrirJour(L[0]); else changerSemaine(l === lundiDe((HS && HS.aujourdhui) || ajd()) ? "" : l); });
  $("acc-oubli").addEventListener("click", function () { aller("heures"); var L = joursAConfirmer(); if (L.length && HS && HS.lundi !== lundiDe(L[0])) changerSemaine(lundiDe(L[0])); });

  /** Carte « Aujourd'hui » : heures proposées, chantiers, panier/ticket, Corriger / Confirmer. */
  function carteJour(P, J, estAuj) {
    var e = etat(J), h = propose(J);
    P.appendChild(el("span", "lib", (estAuj ? "Aujourd'hui · " : "À confirmer · ") + nomJour(J.date) + " " + fr(J.date)));
    if (e.k === "abs") { P.appendChild(el("div", "etat-j abs", e.t + " : rien à confirmer.")); return; }
    var l = el("div", "jour-h"); l.appendChild(el("span", "grand", hTxt(h)));
    l.appendChild(el("span", "", hmTxt(h) + (e.k === "ok" ? " · confirmé ✓" : e.k === "file" ? " · attend le réseau" : num(J.habituel) === h ? " · horaire habituel" : "")));
    P.appendChild(l);
    if (J.code && J.demi) P.appendChild(el("div", "etat-j abs", "Demi-journée : " + J.code));
    var B = BROUILLON[J.date];   // ce qui a été touché sur la carte reste en place quand les données se rafraîchissent
    if (!B) B = BROUILLON[J.date] = {L: e.k === "todo" && !chantiersDe(J).length ? lireJson(K("derniersCh"), []).slice(0, 6) : chantiersDe(J),
                                    p: e.k === "todo" ? J.p !== false : !!J.p, tk: !!J.tk};
    var zone = el("div", "champ"); zone.appendChild(el("span", "", "Chantier(s) du jour"));
    var pu = el("div", "puces"); zone.appendChild(pu);
    var aj = el("div", "ajout-zone"); zone.appendChild(aj);
    P.appendChild(zone);
    var etatCh = B;
    function redessiner() { dessinerChips(pu, etatCh.L, redessiner); dessinerAjout(aj, etatCh.L, redessiner, true); }
    redessiner();
    var cp = null, ct = null;
    if (HS.options && HS.options.panier) { var lp = el("label", "case"); cp = el("input"); cp.type = "checkbox"; cp.checked = B.p; cp.addEventListener("change", function () { B.p = cp.checked; }); lp.appendChild(cp); lp.appendChild(el("span", "", "Panier repas")); P.appendChild(lp); }
    if (HS.options && HS.options.tickets) { var lt = el("label", "case"); ct = el("input"); ct.type = "checkbox"; ct.checked = B.tk; ct.addEventListener("change", function () { B.tk = ct.checked; }); lt.appendChild(ct); lt.appendChild(el("span", "", "Ticket restaurant")); P.appendChild(lt); }
    var dd = el("div", "deux"), bc = el("button", "b-h2", "Corriger"), bo = el("button", "b-h", e.k === "ok" ? "Reconfirmer" : "Confirmer " + hTxt(h));
    bc.type = bo.type = "button";
    bc.addEventListener("click", function () { ouvrirJour(J.date, {ch: etatCh.L, p: cp ? cp.checked : undefined, tk: ct ? ct.checked : undefined}); });
    bo.addEventListener("click", function () {
      envoyerJour({date: J.date, h: h, ch: etatCh.L.slice(), p: cp ? cp.checked : false, tk: ct ? ct.checked : false, mot: J.mot || ""}, bo);
    });
    dd.appendChild(bc); dd.appendChild(bo); P.appendChild(dd);
  }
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
    EDIT = {date: date, h: propose(J), hab: num(J.habituel), ch: (pre.ch || (etat(J).k === "todo" && !chantiersDe(J).length ? lireJson(K("derniersCh"), []).slice(0, 6) : chantiersDe(J))).slice(),
            p: pre.p !== undefined ? pre.p : (etat(J).k === "todo" ? J.p !== false : !!J.p), tk: pre.tk !== undefined ? pre.tk : !!J.tk, mot: J.mot || ""};
    $("j-titre").textContent = "Corriger " + nomJour(date) + " " + frCourt(date);
    $("j-hab").textContent = "Par quart d'heure · habituel : " + hTxt(EDIT.hab);
    var R = $("j-racc"); R.innerHTML = "";
    [0, 4, 7, EDIT.hab].filter(function (v, i, a) { return a.indexOf(v) === i; }).slice(0, 4).forEach(function (v) {
      var b = el("button", "", hTxt(v)); b.type = "button"; b.dataset.v = v; b.addEventListener("click", function () { EDIT.h = v; majCompteur(); }); R.appendChild(b);
    });
    $("j-p-l").hidden = !(HS.options && HS.options.panier); $("j-p").checked = !!EDIT.p;
    $("j-tk-l").hidden = !(HS.options && HS.options.tickets); $("j-tk").checked = !!EDIT.tk;
    $("j-mot").value = EDIT.mot; msg("j-msg", "");
    $("j-ajout").dataset.ouvert = "1";
    majChantiersEdit(); majCompteur();
    aller("jour");
  }
  function majChantiersEdit() { dessinerChips($("j-ch"), EDIT.ch, majChantiersEdit); dessinerAjout($("j-ajout"), EDIT.ch, majChantiersEdit, false); }
  function majCompteur() {
    $("j-h").textContent = hTxt(EDIT.h); $("j-hm").textContent = hmTxt(EDIT.h);
    $("j-ok").textContent = "Enregistrer " + hTxt(EDIT.h);
    $("j-moins").disabled = EDIT.h <= 0; $("j-plus").disabled = EDIT.h >= 16;
    $("j-racc").querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", Number(b.dataset.v) === EDIT.h); });
    var a = (HS && HS.alerte) || 11; $("j-11").hidden = EDIT.h <= a; $("j-11").textContent = "Plus de " + a + " h : le bureau sera prévenu.";
  }
  $("j-moins").addEventListener("click", function () { EDIT.h = Math.max(0, EDIT.h - 0.25); majCompteur(); });
  $("j-plus").addEventListener("click", function () { EDIT.h = Math.min(16, EDIT.h + 0.25); majCompteur(); });
  $("j-ok").addEventListener("click", function () {
    var i = $("j-ajout").querySelector("input"); if (i && i.value.trim()) { var v = i.value.replace(/\s+/g, " ").trim(); if (!EDIT.ch.some(function (x) { return x.toLowerCase() === v.toLowerCase(); })) EDIT.ch.push(v); }
    envoyerJour({date: EDIT.date, h: EDIT.h, ch: EDIT.ch.slice(0, 6), p: $("j-p").checked, tk: $("j-tk").checked, mot: $("j-mot").value.trim()}, this, true);
  });

  /** Envoi d'une journée (confirmation ou correction). Sans réseau : gardée sur le téléphone. */
  function envoyerJour(d, bouton, depuisEdit) {
    d.simulation = SIMULATION;
    var cible = depuisEdit ? "j-msg" : "h-msg";
    bouton.disabled = true; msg(cible, "Enregistrement…");
    apiH("confirmer", d).then(function (s) {
      bouton.disabled = false; msg(cible, "");
      retenirChantiers(d.ch); delete BROUILLON[d.date];
      SEM_LUNDI = s.lundi === lundiDe(s.aujourdhui || ajd()) ? "" : s.lundi; recevoir(s);
      fini((s.simulation ? "✓ TEST réussi : " : "✓ ") + cap(nomJour(d.date)) + " " + frCourt(d.date) + " : " + hTxt(d.h) + (s.simulation ? " vérifié par le serveur, mais rien n'a été enregistré." : " enregistré."), depuisEdit);
    }, function (e) {
      bouton.disabled = false;
      if (e.reseau) {
        var F = file().filter(function (x) { return !(x.svc === "h" && x.d.date === d.date); }); F.push({svc: "h", d: d, le: new Date().toISOString()}); ecrireFile(F);
        retenirChantiers(d.ch); delete BROUILLON[d.date]; if (HS) HS = appliquerFile(HS); if (HC && HC !== HS) HC = appliquerFile(HC); msg(cible, "");
        fini("📵 Pas de réseau : " + nomJour(d.date) + " " + frCourt(d.date) + " (" + hTxt(d.h) + ") est gardé sur le téléphone et partira tout seul au retour du réseau.", depuisEdit);
      } else msg(cible, e.message || "Enregistrement impossible : réessayez.", "err");
    });
  }
  function fini(texte, depuisEdit) {
    EDIT = null; afficherHeures(); majOubli();
    $("h-ok").textContent = texte; $("h-ok").hidden = false;
    if (depuisEdit) history.back(); else window.scrollTo(0, 0);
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
    var p = x.svc === "h" ? apiH("confirmer", x.d) : api(x.a, x.d);
    function retirer() { ecrireFile(file().filter(function (y) { return !(y.svc === x.svc && (x.svc === "h" ? y.d.date === x.d.date && y.le === x.le : y.d.jeton === x.d.jeton)); })); }
    p.then(function (v) {
      retirer(); VIDAGE = false;
      if (x.svc === "h") { recevoir(v); afficherHeures(); majOubli(); $("h-ok").textContent = "✓ Journée gardée sans réseau : envoyée" + (v.simulation ? " (TEST : rien d'enregistré)." : "."); $("h-ok").hidden = false; }
      else { if (v && !v.simulation && ACC) { ACC.conges = v; ecrire(K("acc"), JSON.stringify(ACC)); } afficherListe(); $("cj-ok").textContent = v && v.simulation ? "✓ TEST : la demande gardée sans réseau est partie au serveur (rien n'a été enregistré)." : "✓ Demande gardée sans réseau : envoyée."; $("cj-ok").hidden = false; }
      viderFile();
    }, function (e) {
      VIDAGE = false;
      if (e.reseau) return;   // toujours pas de réseau : on réessaiera
      retirer();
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
    var b = this; b.disabled = true; msg("ar-msg", "Envoi en cours… (gardez l'appli ouverte)");
    api("arret", d).then(function (r) {
      b.disabled = false; msg("ar-msg", "");
      var N = r.destinataires || [];
      $("ao-t").textContent = r.simulation ? "TEST réussi : rien n'a été envoyé" : "Arrêt envoyé";
      $("ao-d").textContent = (r.simulation ? "En réel, la photo partirait à " : "Photo transmise à ") + N.join(", ").replace(/, ([^,]*)$/, " et $1") + ". Du " + fr(du) + " au " + fr(au) + (r.simulation ? "." : " : ajouté à vos heures.");
      PAGES = []; AR_JETON = ""; $("ar-du").value = ""; $("ar-au").value = "";
      try { history.replaceState({e: "arret-ok"}, ""); } catch (e) {}
      montrer("arret-ok");
      if (!r.simulation && ACC && ACC.heures) chargerHeures("");
    }, function (e) {
      b.disabled = false;
      msg("ar-msg", e.reseau ? "Le réseau a coupé pendant l'envoi : touchez à nouveau « Envoyer mon arrêt » (il ne partira qu'une fois)." : e.message, "err");
    });
  });

  /* =====================================================================
     PROFIL
     ===================================================================== */
  function preparerProfil() {
    if (!ACC) return;
    $("pf-nom").textContent = ACC.salarie.prenom + " " + ACC.salarie.nom;
    $("pf-soc").textContent = ACC.salarie.societeNom || ACC.salarie.societe;
    $("pf-email").value = ACC.salarie.email || ""; msg("pf-msg", "");
  }
  $("pf-ok").addEventListener("click", function () {
    var m = $("pf-email").value.trim();
    if (m && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(m)) return msg("pf-msg", "Adresse e-mail non valable.", "err");
    if (SIMULATION) return msg("pf-msg", "MODE TEST : adresse vérifiée, mais pas enregistrée.", "ok");
    var b = this; b.disabled = true; msg("pf-msg", "Enregistrement…");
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
    vider(); afficherListe();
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
      "<div class='types-cp' data-k='types' hidden><span class='tt'>Type de congés (facultatif)</span>" +
      ((ACC && ACC.typesCpListe) || []).map(function (x) {
        return "<div class='ty'><label><input type='checkbox' data-t='" + x + "'><span>" + x + "</span></label>" +
               "<input type='number' min='0.5' step='0.5' inputmode='decimal' data-j='" + x + "' disabled aria-label='Jours de " + x + "'><span>j</span></div>";
      }).join("") + "<span class='reste' data-k='reste'></span></div>";
    var du = b.querySelector("[data-k=du]"), au = b.querySelector("[data-k=au]");
    var surDu = function () { if (du.value && (!au.value || au.value < du.value)) au.value = du.value; majTotal(); };
    du.addEventListener("change", surDu); du.addEventListener("input", surDu);
    au.addEventListener("change", majTotal); au.addEventListener("input", majTotal);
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
  function valeurs(b) { var v = function (k) { return b.querySelector("[data-k=" + k + "]").value; }; return {du: v("du"), au: v("au") || v("du"), debut: v("debut"), fin: v("fin")}; }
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
    var bouton = this; bouton.disabled = true; msg("cj-msg", "Envoi en cours…");
    api("envoyerConges", d).then(function (L) {
      bouton.disabled = false; msg("cj-msg", "");
      if (L && L.simulation) { vider(); $("cj-ok").textContent = "✓ TEST réussi (" + nb(L.total) + " j) : demande vérifiée et PDF fabriqué sur le serveur, mais rien n'a été enregistré ni envoyé."; $("cj-ok").hidden = false; window.scrollTo(0, 0); return; }
      ACC.conges = L || []; ecrire(K("acc"), JSON.stringify(ACC)); vider(); afficherListe();
      $("cj-ok").textContent = ACC.congesDirect ? "✓ Demande enregistrée et acceptée (pas de validation pour les responsables)." : "✓ Demande envoyée" + (ACC.responsableConges ? " à " + ACC.responsableConges : "") + ".";
      $("cj-ok").hidden = false; window.scrollTo(0, 0);
    }, function (err) {
      bouton.disabled = false;
      if (err.reseau) {
        var F = file(); if (!F.some(function (x) { return x.svc === "ndf" && x.d.jeton === d.jeton; })) F.push({svc: "ndf", a: "envoyerConges", d: d, le: new Date().toISOString()});
        if (!ecrireFile(F)) return msg("cj-msg", "Pas de réseau et plus de place sur le téléphone : réessayez quand le téléphone capte.", "err");
        vider(); afficherListe(); msg("cj-msg", "");
        $("cj-ok").textContent = "📵 Pas de réseau : la demande est gardée sur le téléphone. Elle partira toute seule dès que le réseau revient (appli ouverte).";
        $("cj-ok").hidden = false; window.scrollTo(0, 0);
      } else msg("cj-msg", err.message || "Envoi impossible : réessayez.", "err");
    });
  });
  function afficherListe() {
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
      var it = el("div", "item"), st = x.statut === "Acceptée" ? "acc" : x.statut === "Refusée" ? "ref" : "att";
      it.appendChild(el("div", "t", String(x.periodes).replace(/ ; /g, " · ")));
      var s = el("div"); s.appendChild(el("span", "st " + st, x.statut)); it.appendChild(s);
      it.appendChild(el("div", "d", x.motif + " · " + nb(Number(x.jours) || 0) + unite(x.unite === "ouvrables", Number(x.jours) || 0) + " · envoyée le " + String(x.envoyeLe).slice(0, 10) +
        (x.statut !== "En attente" && x.par ? " · " + x.statut.toLowerCase() + " par " + x.par + " le " + String(x.le).slice(0, 10) : "")));
      if (x.statut === "Refusée" && x.motifRefus) it.appendChild(el("div", "d", "Motif du refus : " + x.motifRefus));
      L.appendChild(it);
    });
  }

  /* =====================================================================
     DÉMARRAGE
     ===================================================================== */
  $("cleOk").addEventListener("click", function () {
    var k = cleDans($("cleTexte").value);
    if (!k) return msg("cleMsg", "Lien non reconnu : collez le lien complet reçu par SMS.", "err");
    CLE = k; ecrire("cle", k); demarrer();
  });
  function demarrer() {
    majReseau(); $("modeTest").hidden = !SIMULATION;
    $("version").textContent = "Mon espace GBH · " + VERSION + (SIMULATION ? " · MODE TEST" : "") + (INSTALLEE ? " · appli installée" : "");
    if (!API) { montrer("accueil"); $("qui").textContent = "Adresse du serveur absente (config.js)."; return; }
    if (!CLE) { montrer("ecran-cle"); return; }
    try { history.replaceState({e: "accueil"}, ""); } catch (e) {}
    ACC = lireJson(K("acc"), null); HC = lireJson(K("heures"), null);
    if (HC && HC.lundi !== lundiDe(ajd())) HC = null;   // semaine passée : on attend la nouvelle
    if (HC && HC.aujourdhui !== ajd()) {   // gardée d'un autre jour de la semaine : « aujourd'hui » avance tout de suite
      var a0 = HC.aujourdhui; HC.aujourdhui = ajd();
      (HC.jours || []).forEach(function (j) { if (j.date <= HC.aujourdhui) j.futur = false; if (j.date >= a0 && j.date < HC.aujourdhui && !j.val && !j.code && !j.ferie && (HC.aConfirmer || []).indexOf(j.date) < 0) HC.aConfirmer.push(j.date); });
    }
    if (HC) HC = appliquerFile(HC); HS = HC;
    montrer("accueil");
    if (ACC && ACC.salarie) { afficherAccueil(); preparerConges(); afficherHeures(); }   // tout de suite : les dernières informations gardées
    else $("qui").textContent = "Chargement…";
    actualiser();
    viderFile();
  }
  demarrer();
})();
