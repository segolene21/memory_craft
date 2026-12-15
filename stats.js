/* =====================================================================
   STATISTIQUES MEMORY CRAFT
   Compteurs anonymes stockés dans la base Firebase de Memory Craft
   (Realtime Database, formule gratuite), sans cookie publicitaire.
   Aucune donnée personnelle n'est envoyée : seulement des compteurs (+1).
   Les règles de la base n'autorisent que +1 : impossible d'effacer
   ou de modifier les chiffres depuis le site.
   - stats/      : les compteurs, depuis le passage à Firebase (15/12/2026)
   - historique/ : les chiffres de l'ancien service (Abacus) au moment du
                   passage, écrits une seule fois puis verrouillés.
   Le chiffre affiché = historique + stats.
   ===================================================================== */

window.MC_STATS = (function () {

  var DB = "https://memory-craft-stats-default-rtdb.europe-west1.firebasedatabase.app";

  /* On ne compte que le vrai site en ligne : pas le fichier ouvert sur l'ordinateur,
     pas l'ancienne adresse .../Projet, pas les robots. */
  function vraiSite() {
    return location.hostname === "segolene21.github.io" && /^\/memory_craft(\/|$)/i.test(location.pathname);
  }
  function robot() {
    var ua = navigator.userAgent || "";
    return !!navigator.webdriver || /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|whatsapp/i.test(ua);
  }

  function slug(txt) {
    var s = String(txt).toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9_.-]+/g, "-").replace(/^-+|-+$/g, "")
      .slice(0, 60);
    return s.length < 3 ? (s + "___").slice(0, 3) : s;
  }

  function jour(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function store(type) {
    try { return type === "local" ? window.localStorage : window.sessionStorage; } catch (e) { return null; }
  }

  function estProprietaire() {
    var s = store("local");
    try { return !!s && s.getItem("mc_owner") === "1"; } catch (e) { return false; }
  }

  /* Firebase n'accepte pas le point dans un nom de compteur */
  function cleBase(cle) { return slug(cle).replace(/\./g, "_"); }

  function hit(cle) {
    if (estProprietaire() || !vraiSite() || robot()) return;
    var url = DB + "/stats/" + cleBase(cle) + ".json", corps = '{".sv":{"increment":1}}';
    try {
      fetch(url, { method: "PUT", body: corps, keepalive: true })
        .catch(function () { return fetch(url, { method: "PUT", body: corps }); })
        .catch(function () {});
    } catch (e) {}
  }

  /* Lit tous les chiffres en une fois. Renvoie { compteur: nombre } (historique + stats),
     ou null si la base ne répond pas. */
  function lireTout() {
    function get(chemin) {
      var ctrl = window.AbortController ? new AbortController() : null;
      var t = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
      return fetch(DB + "/" + chemin + ".json", { cache: "no-store", signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
    }
    return Promise.all([get("stats"), get("historique")]).then(function (res) {
      var v = {};
      res.forEach(function (o) {
        for (var k in (o || {})) if (typeof o[k] === "number") v[k] = (v[k] || 0) + o[k];
      });
      return v;
    }).catch(function () { return null; });
  }

  /* Une visite = une session de navigation ; un visiteur = un appareil */
  function compterVisite() {
    var ses = store("session"), loc = store("local");
    try {
      if (!ses || !ses.getItem("mc_visit")) {
        hit("visites"); hit("visites-" + jour());
        if (ses) ses.setItem("mc_visit", "1");
      }
      if (!loc || !loc.getItem("mc_visitor")) {
        hit("visiteurs");
        if (loc) loc.setItem("mc_visitor", "1");
      }
    } catch (e) { hit("visites"); }
  }

  function compterCommande(catalogueId, articleId) {
    hit("commandes");
    hit("commandes-" + jour());
    hit("cmd-" + catalogueId);
    hit("cmd-" + articleId);
  }

  function compterVueCatalogue(catalogueId) {
    var ses = store("session"), k = "mc_vue_" + catalogueId;
    try { if (ses && ses.getItem(k)) return; if (ses) ses.setItem(k, "1"); } catch (e) {}
    hit("vues-" + catalogueId);
  }

  function articleId(catalogueId, titre) { return slug(catalogueId + "-" + titre); }

  /* Lien « c'est moi » : .../memory_craft/?moi  (et ?pasmoi pour annuler) */
  (function () {
    var q = location.search, oui = /[?&]moi(=|&|$)/.test(q), non = /[?&]pasmoi(=|&|$)/.test(q);
    if (!oui && !non) return;
    var s = store("local");
    try { if (s) { oui ? s.setItem("mc_owner", "1") : s.removeItem("mc_owner"); } } catch (e) {}
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {}
    setTimeout(function () {
      alert(oui ? "C'est noté : tes visites sur cet appareil ne seront plus comptées dans les statistiques."
                : "C'est noté : les visites de cet appareil sont de nouveau comptées.");
    }, 300);
  })();

  return {
    slug: slug, cleBase: cleBase, jour: jour, lireTout: lireTout, articleId: articleId,
    compterVisite: compterVisite, compterCommande: compterCommande, compterVueCatalogue: compterVueCatalogue,
    estProprietaire: estProprietaire,
    setProprietaire: function (oui) {
      var s = store("local");
      try { if (s) { oui ? s.setItem("mc_owner", "1") : s.removeItem("mc_owner"); } } catch (e) {}
    }
  };
})();
