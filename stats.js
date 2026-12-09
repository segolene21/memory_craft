/* =====================================================================
   STATISTIQUES MEMORY CRAFT
   Compteurs anonymes stockés sur un service gratuit (Abacus), sans
   compte à créer et sans cookie publicitaire. Aucune donnée
   personnelle n'est envoyée : seulement des compteurs (+1).
   ===================================================================== */

window.MC_STATS = (function () {

  var API = "https://abacus.jasoncameron.dev";
  var NS  = "memorycraft-bj-site";   // ne pas changer, sinon les compteurs repartent à zéro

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

  function hit(cle) {
    if (estProprietaire()) return;
    try { fetch(API + "/hit/" + NS + "/" + slug(cle), { keepalive: true }).catch(function () {}); } catch (e) {}
  }

  /* Renvoie le nombre, 0 si le compteur n'existe pas encore, null si le service ne répond pas */
  function lire(cle) {
    var ctrl = window.AbortController ? new AbortController() : null;
    var t = ctrl ? setTimeout(function () { ctrl.abort(); }, 8000) : null;
    return fetch(API + "/get/" + NS + "/" + slug(cle), ctrl ? { signal: ctrl.signal } : {})
      .then(function (r) {
        clearTimeout(t);
        if (r.status === 404) return 0;
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json().then(function (j) { return j.value || 0; });
      })
      .catch(function () { return null; });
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

  return {
    slug: slug, jour: jour, lire: lire, articleId: articleId,
    compterVisite: compterVisite, compterCommande: compterCommande, compterVueCatalogue: compterVueCatalogue,
    estProprietaire: estProprietaire,
    setProprietaire: function (oui) {
      var s = store("local");
      try { if (s) { oui ? s.setItem("mc_owner", "1") : s.removeItem("mc_owner"); } } catch (e) {}
    }
  };
})();
