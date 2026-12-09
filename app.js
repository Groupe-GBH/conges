/* =====================================================================
   Appli installable « Congés GBH » — TEST V1 du 10/12/2026
   Même serveur que l'appli actuelle : Apps Script Notes de frais (V9.6, doPost), même classeur, mêmes règles.
   - ouverture immédiate : fichiers gardés sur le téléphone (sw.js) + dernières données affichées tout de suite ;
   - demande remplie sans réseau : gardée sur le téléphone, envoyée dès que le réseau revient (appli ouverte) ;
     le jeton évite tout doublon si un envoi est rejoué ;
   - clé personnelle : dans l'adresse (#k=…), gardée ensuite sur le téléphone ;
   - mesures de vitesse affichées en bas de l'écran (pour le test).
   ===================================================================== */
(function () {
  "use strict";
  var T0 = 0;   // mesures depuis le début du chargement de la page
  var API = (window.CONFIG || {}).api || "";
  var VERSION = (window.CONFIG || {}).version || "";
  var SIMULATION = (window.CONFIG || {}).simulation === true;   // mode test : rien n'est enregistré ni envoyé
  function $(id) { return document.getElementById(id); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function msg(id, t, c) { $(id).textContent = t || ""; $(id).className = "note " + (c || ""); }
  function ms() { return Math.round(((window.performance && performance.now) ? performance.now() : 0) - T0); }
  function lire(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ecrire(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function nouveauJeton() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 12); }
  var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var INSTALLEE = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;

  /* ---------- mesures (test) ---------- */
  var MES = {ecran: null, donnees: null, envoi: null};
  function majMesures() {
    var t = [];
    if (MES.ecran != null) t.push("écran " + MES.ecran + " ms");
    if (MES.donnees != null) t.push("données à jour " + MES.donnees + " ms");
    if (MES.envoi != null) t.push("dernier envoi " + MES.envoi + " ms");
    $("mesures").textContent = "⏱ " + t.join(" · ") + " — " + (INSTALLEE ? "appli installée" : "navigateur") + " · " + VERSION + (SIMULATION ? " · MODE TEST" : "");
  }

  /* ---------- clé personnelle ---------- */
  function cleDans(txt) { var m = /[?#&]k=([A-Za-z0-9_-]{20,})/.exec(String(txt || "")); return m ? m[1] : ""; }
  var CLE = cleDans(location.hash) || cleDans(location.search) || lire("cle") || "";
  if (CLE) {
    ecrire("cle", CLE);
    // iPhone : l'icône « Sur l'écran d'accueil » reprend l'adresse affichée ; on y laisse la clé pour que l'appli installée
    // reconnaisse le salarié (sur iPhone, l'appli installée ne voit pas la mémoire de Safari).
    if (IOS && !INSTALLEE && !cleDans(location.search)) {
      try { history.replaceState(null, "", location.pathname + "?k=" + CLE + "#k=" + CLE); } catch (e) {}
      var man = $("manifeste"); if (man) man.parentNode.removeChild(man);   // sinon l'iPhone repartirait de « ./ » sans la clé
    }
  }

  window.addEventListener("hashchange", function () { var k = cleDans(location.hash); if (k && k !== CLE) { ecrire("cle", k); location.reload(); } });   // autre lien ouvert

  /* ---------- appel du serveur (Apps Script) ---------- */
  function api(action, donnees) {
    return fetch(API, {method: "POST", headers: {"Content-Type": "text/plain;charset=utf-8"}, redirect: "follow",
                       body: JSON.stringify({a: action, k: CLE, d: donnees})})
      .then(function (r) { return r.json(); }, function () { var e = new Error("Pas de réseau."); e.reseau = true; throw e; })
      .then(function (r) { if (!r || !r.ok) throw new Error((r && r.err) || "Erreur du serveur."); return r.v; });
  }

  /* ---------- réseau ---------- */
  function majReseau() { $("horsligne").hidden = navigator.onLine !== false; }
  window.addEventListener("online", function () { majReseau(); actualiser(); viderFile(); });
  window.addEventListener("offline", majReseau);

  /* ---------- installation ---------- */
  var INVITE = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); INVITE = e; montrerInstall(); });
  function montrerInstall() {
    if (INSTALLEE || lire("installPlusTard") === "1" || !CLE) return;
    var b = $("installer"), t = $("installer-txt");
    if (IOS) t.innerHTML = "<b>Installer l'appli sur l'iPhone :</b> dans Safari, touchez <b>Partager</b> (le carré avec une flèche vers le haut), puis <b>« Sur l'écran d'accueil »</b>.";
    else if (INVITE) { t.innerHTML = "<b>Installez l'appli</b> sur votre téléphone : elle s'ouvrira d'un geste, même sans réseau."; $("installer-btn").hidden = false; }
    else t.innerHTML = "<b>Installer l'appli :</b> menu <b>⋮</b> du navigateur, puis <b>« Installer l'application »</b> ou <b>« Ajouter à l'écran d'accueil »</b>.";
    b.hidden = false;
  }
  $("installer-btn").addEventListener("click", function () {
    if (!INVITE) return;
    INVITE.prompt(); INVITE.userChoice.then(function () { INVITE = null; $("installer").hidden = true; });
  });
  $("installer-x").addEventListener("click", function () { ecrire("installPlusTard", "1"); $("installer").hidden = true; });
  if ("serviceWorker" in navigator) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });

  /* ---------- jours ouvrés / ouvrables (mêmes règles que le serveur) ---------- */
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
  function fr(s) { return s ? s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4) : ""; }
  function reprise(p) {
    var b = iso(p.au); if (b === null) return "";
    if (p.fin === "M" && ouvre(b)) return fr(p.au) + " après-midi";
    var t = b + 86400000; while (!ouvre(t)) t += 86400000;
    return fr(new Date(t).toISOString().slice(0, 10));
  }
  function nb(n) { return String(n).replace(".", ","); }
  function unite(ouvrables, n) { return (n > 1 ? " jours " : " jour ") + (ouvrables ? "ouvrable" : "ouvré") + (n > 1 ? "s" : ""); }

  /* ---------- données ---------- */
  var D = null, MOTIF = "", JETON = "", SIGNE = false;
  var CLE_DONNEES = function () { return "donnees-" + CLE; }, CLE_FILE = function () { return "file-" + CLE; };
  function file() { try { return JSON.parse(lire(CLE_FILE()) || "[]"); } catch (e) { return []; } }
  function ecrireFile(F) { ecrire(CLE_FILE(), JSON.stringify(F)); }
  function typesActifs() { return !!(D && D.typesCp) && MOTIF === "Congés payés"; }
  function ouvrablesActifs() { return !!(D && D.congesOuvrables) && MOTIF === "Congés payés"; }
  function joursP(p) { return ouvrablesActifs() ? joursOuvrables(p.du, p.au, p.debut, p.fin) : joursOuvres(p.du, p.au, p.debut, p.fin); }

  function afficher(d, depuisCache) {
    var premier = !D;
    D = d;
    $("qui").textContent = d.salarie.prenom + " " + d.salarie.nom + " · " + d.salarie.societe;
    if (d.logo) { $("logo").src = d.logo; $("logo").hidden = false; }
    $("cj-a").textContent = d.congesDirect ? "responsable : acceptée tout de suite, transmise à " + d.responsableConges + " le vendredi"
                                           : d.responsableConges ? "envoyée à " + d.responsableConges : "";
    if (premier) {
      var M = $("cj-motifs"); M.innerHTML = "";
      (d.motifsConges || []).forEach(function (x) {
        var b = el("button", "puce", x); b.type = "button"; b.dataset.m = x;
        b.addEventListener("click", function () { MOTIF = x; majMotifs(); majTotal(); if (x === "Autre") $("cj-prec").focus(); });
        M.appendChild(b);
      });
      vider();
      $("cj").hidden = false; $("accueilCle").hidden = true;
      if (MES.ecran == null) MES.ecran = ms();
      setTimeout(tailleSig, 0);
    }
    afficherListe();
    $("maj").hidden = !depuisCache;
    if (depuisCache) $("maj").textContent = "Mise à jour de vos demandes…";
    majMesures(); montrerInstall();
  }
  function actualiser() {
    if (!CLE) return;
    var t = ms();
    api("congesInit").then(function (d) {
      ecrire(CLE_DONNEES(), JSON.stringify(d));
      afficher(d, false); MES.donnees = ms(); majMesures();
    }, function (e) {
      if (e.reseau) { $("maj").textContent = "Pas de réseau : vos dernières informations sont affichées."; $("maj").hidden = !D; if (!D) pasDeDonnees("Pas de réseau. Réessayez quand le téléphone capte."); return; }
      if (!D) pasDeDonnees(e.message); else { $("maj").textContent = e.message; $("maj").hidden = false; }
    });
    return t;
  }
  function pasDeDonnees(texte) { $("qui").textContent = texte; }

  /* ---------- périodes, motifs, types ---------- */
  function vider() {
    $("cj-per").innerHTML = ""; ajouterPeriode();
    MOTIF = ""; $("cj-prec").value = ""; majMotifs(); effacerSig(); JETON = "";
  }
  function majMotifs() {
    document.querySelectorAll("#cj-motifs .puce").forEach(function (b) { b.classList.toggle("on", b.dataset.m === MOTIF); });
    $("cj-prec-b").hidden = MOTIF !== "Autre";
    var on = typesActifs();
    document.querySelectorAll("#cj-per .types-cp").forEach(function (x) { x.hidden = !on; });
    $("cj-nb").hidden = !on; $("cj-nb").textContent = (D && D.nbTypesCp) || "";
  }
  function ajouterPeriode() {
    if ($("cj-per").children.length >= 3) return;
    var b = el("div", "per");
    b.innerHTML = "<div class='tete'><span data-k='num'></span><button type='button' class='sec mini' data-k='x'>Retirer</button></div>" +
      "<div class='ligne2'><div class='champ'><label>Du</label><input type='date' data-k='du'></div><div class='champ'><label>Au</label><input type='date' data-k='au'></div></div>" +
      "<div class='ligne2'><div class='champ'><label>Premier jour</label><select data-k='debut'><option value='J'>Journée entière</option><option value='AM'>Après-midi seulement</option></select></div>" +
      "<div class='champ'><label>Dernier jour</label><select data-k='fin'><option value='J'>Journée entière</option><option value='M'>Matin seulement</option></select></div></div>" +
      "<div class='types-cp' data-k='types' hidden><span class='tt'>Type de congés (facultatif)</span>" +
      ((D && D.typesCpListe) || []).map(function (x) {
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

  /* ---------- signature au doigt ---------- */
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

  /* ---------- envoi (direct, ou gardé sur le téléphone sans réseau) ---------- */
  $("cj-envoyer").addEventListener("click", function () {
    $("cj-ok").hidden = true;
    var P = periodes().filter(function (p) { return p.du || p.au; });
    if (!P.length) return msg("cj-msg", "Indiquez la date de début de votre absence.", "err");
    var e = controle(P); if (e) return msg("cj-msg", e, "err");
    if (!MOTIF) return msg("cj-msg", "Choisissez le motif de l'absence.", "err");
    if (MOTIF === "Autre" && $("cj-prec").value.trim().length < 3) return msg("cj-msg", "Précisez le motif « Autre ».", "err");
    var sig = SIGNE ? signature() : ""; if (!sig) return msg("cj-msg", "Signez la demande dans le cadre avant de l'envoyer.", "err");
    if (!JETON) JETON = nouveauJeton();   // même jeton si on réessaie : jamais de doublon
    var d = {periodes: P, motif: MOTIF, precision: $("cj-prec").value.trim(), signature: sig, jeton: JETON, simulation: SIMULATION};
    var bouton = this, t = ms(); bouton.disabled = true; msg("cj-msg", "Envoi en cours…");
    api("envoyerConges", d).then(function (L) {
      bouton.disabled = false; msg("cj-msg", ""); MES.envoi = ms() - t; majMesures();
      if (L && L.simulation) {   // mode test
        vider(); $("cj-ok").textContent = "✓ TEST réussi (" + nb(L.total) + " j) : demande vérifiée et PDF fabriqué sur le serveur, mais rien n'a été enregistré ni envoyé.";
        $("cj-ok").hidden = false; window.scrollTo(0, 0); return;
      }
      D.conges = L || []; ecrire(CLE_DONNEES(), JSON.stringify(D)); vider(); afficherListe();
      $("cj-ok").textContent = D.congesDirect ? "✓ Demande enregistrée et acceptée (pas de validation pour les responsables)." : "✓ Demande envoyée" + (D.responsableConges ? " à " + D.responsableConges : "") + ".";
      $("cj-ok").hidden = false; window.scrollTo(0, 0);
    }, function (err) {
      bouton.disabled = false;
      if (err.reseau) {   // pas de réseau : gardée sur le téléphone
        var F = file(); if (!F.some(function (x) { return x.d.jeton === d.jeton; })) F.push({d: d, le: new Date().toISOString()});
        ecrireFile(F); vider(); afficherListe(); msg("cj-msg", "");
        $("cj-ok").textContent = "📵 Pas de réseau : la demande est gardée sur le téléphone. Elle partira toute seule dès que le réseau revient (appli ouverte).";
        $("cj-ok").hidden = false; window.scrollTo(0, 0);
      } else msg("cj-msg", err.message || "Envoi impossible : réessayez.", "err");
    });
  });
  var VIDAGE = false;
  function viderFile() {
    var F = file(); if (!F.length || VIDAGE || !CLE) return;
    VIDAGE = true;
    var x = F[0];
    api("envoyerConges", x.d).then(function (L) {
      ecrireFile(file().filter(function (y) { return y.d.jeton !== x.d.jeton; }));
      if (L && L.simulation) { afficherListe(); $("cj-ok").textContent = "✓ TEST : la demande gardée sans réseau est partie au serveur dès le retour du réseau (rien n'a été enregistré)."; $("cj-ok").hidden = false; VIDAGE = false; viderFile(); return; }
      if (D) { D.conges = L || []; ecrire(CLE_DONNEES(), JSON.stringify(D)); afficherListe(); }
      $("cj-ok").textContent = "✓ Demande gardée sans réseau : envoyée."; $("cj-ok").hidden = false;
      VIDAGE = false; viderFile();
    }, function (e) {
      VIDAGE = false;
      if (e.reseau) return;   // toujours pas de réseau : on réessaiera
      ecrireFile(file().filter(function (y) { return y.d.jeton !== x.d.jeton; }));   // refusée par le serveur : on prévient
      afficherListe(); msg("cj-msg", "Une demande gardée sans réseau a été refusée : " + e.message, "err");
      viderFile();
    });
  }
  function afficherListe() {
    var L = $("cj-liste"); L.innerHTML = "";
    file().forEach(function (x) {
      var it = el("div", "item");
      it.appendChild(el("div", "t", x.d.periodes.map(function (p) { return fr(p.du) + (p.au && p.au !== p.du ? " au " + fr(p.au) : ""); }).join(" · ")));
      var s = el("div"); s.appendChild(el("span", "st file", "En attente de réseau")); it.appendChild(s);
      it.appendChild(el("div", "d", x.d.motif + " · remplie le " + fr(x.le.slice(0, 10))));
      L.appendChild(it);
    });
    var C = (D && D.conges) || [];
    if (!C.length && !file().length) { L.appendChild(el("p", "vide", "Aucune demande envoyée pour le moment.")); return; }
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

  /* ---------- premier lien (appli installée sans clé) ---------- */
  $("cleOk").addEventListener("click", function () {
    var k = cleDans($("cleTexte").value);
    if (!k) return msg("cleMsg", "Lien non reconnu : collez le lien complet reçu par SMS.", "err");
    CLE = k; ecrire("cle", k); demarrer();
  });

  /* ---------- démarrage ---------- */
  function demarrer() {
    majReseau(); $("modeTest").hidden = !SIMULATION;
    if (!API) { $("qui").textContent = "Adresse du serveur absente (config.js)."; return; }
    if (!CLE) { $("qui").textContent = ""; $("accueilCle").hidden = false; MES.ecran = ms(); majMesures(); return; }
    var c = null; try { c = JSON.parse(lire(CLE_DONNEES()) || "null"); } catch (e) { c = null; }
    if (c && c.salarie) afficher(c, true);   // tout de suite : les dernières informations gardées sur le téléphone
    actualiser();
    viderFile();
  }
  demarrer();
})();
