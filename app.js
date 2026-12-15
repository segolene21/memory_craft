/* Memory Craft : ouverture, chapitres, galeries horizontales, magazines, emballages, commande */
(function () {
  "use strict";

  var DATA = window.MEMORY_CRAFT || { catalogues: [] };
  var STATS = window.MC_STATS;
  var CATS = DATA.catalogues || [];
  var WA = DATA.whatsapp || "22947765652";
  var ROMAINS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  /* Miniature légère (images/mini/...) pour la galerie ; si elle manque, on reprend la grande photo */
  function versMini(p) { return /^images\/(?!mini\/)/.test(p) ? p.replace(/^images\//, "images/mini/") : p; }
  function miniature(im, p) {
    var m = versMini(p);
    if (m !== p) im.onerror = function () { im.onerror = null; im.src = p; };
    im.decoding = "async";
    im.src = m;
  }

  if (STATS) STATS.compterVisite();
  $("#annee").textContent = new Date().getFullYear();

  /* ---------------- Ouverture (une fois par visite) ---------------- */
  var intro = $("#intro");
  if (document.documentElement.classList.contains("no-intro") || reduce || location.hash.length > 1) {
    intro.remove();
    document.documentElement.classList.add("no-intro");
  } else {
    try { sessionStorage.setItem("mc_intro", "1"); } catch (e) {}
    var fin = function () {
      if (!intro.parentNode) return;
      intro.classList.add("out");
      document.documentElement.classList.add("intro-done");
      setTimeout(function () { intro.remove(); }, 1200);
    };
    setTimeout(fin, 2400);
    intro.addEventListener("click", fin);
  }

  /* ---------------- En-tête ---------------- */
  var bar = $("#top-bar");
  function onScroll() { bar.classList.toggle("solid", window.scrollY > 30); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var burger = $(".burger"), menu = $("#menu");
  burger.addEventListener("click", function () {
    var open = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
  });
  menu.addEventListener("click", function (e) {
    if (e.target.closest("a")) { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  });

  var menuEnd = menu.firstElementChild, footLinks = $("#footer-links");
  function lienMenu(id, nom) {
    var li = el("li"), a = el("a", null, nom); a.href = "#" + id; a.dataset.id = id;
    li.appendChild(a); menu.insertBefore(li, menuEnd);
    var fa = el("a", null, nom); fa.href = "#" + id; footLinks.appendChild(fa);
  }

  /* ---------------- Galerie horizontale ---------------- */
  /* items : [{ img, titre, prix, nb, invitation, onClick }] — renvoie { node, boutons } */
  function galerie(items) {
    var g = el("div", "galerie reveal");
    var track = el("div", "gal-track");
    track.setAttribute("tabindex", "0");
    track.setAttribute("aria-label", "Galerie, faites défiler horizontalement");

    items.forEach(function (it, i) {
      var c = el("button", "g-card");
      c.type = "button";
      c.style.setProperty("--i", i);
      if (it.titre) c.setAttribute("aria-label", it.titre + (it.prix ? ", " + it.prix : ""));
      var ph = el("div", "g-photo");
      var im = el("img"); im.loading = "lazy"; im.alt = it.titre || ""; im.draggable = false; miniature(im, it.img);
      ph.appendChild(im);
      if (it.invitation) {
        ph.classList.add("avec-invitation");
        ph.appendChild(el("span", "g-invitation", it.invitation));
      } else {
        if (it.nb > 1) ph.appendChild(el("span", "g-nb", it.nb + " photos"));
        ph.appendChild(el("span", "g-voir", "Voir"));
      }
      c.appendChild(ph);
      if (it.titre) {
        var cap = el("div", "g-cap");
        cap.appendChild(el("h4", null, it.titre));
        if (it.prix) cap.appendChild(el("p", "g-prix", it.prix));
        c.appendChild(cap);
      }
      c.addEventListener("click", function (e) {
        if (track.dataset.drag === "1") { e.preventDefault(); return; }
        it.onClick();
      });
      track.appendChild(c);
    });
    g.appendChild(track);

    var btns = el("div", "gal-btns");
    var prev = el("button", "gal-btn", "←"), next = el("button", "gal-btn", "→");
    prev.type = next.type = "button";
    prev.setAttribute("aria-label", "Précédent"); next.setAttribute("aria-label", "Suivant");
    btns.appendChild(prev); btns.appendChild(next);

    function pas() { return Math.max(260, track.clientWidth * 0.75); }
    prev.addEventListener("click", function () { track.scrollBy({ left: -pas(), behavior: reduce ? "auto" : "smooth" }); });
    next.addEventListener("click", function () { track.scrollBy({ left: pas(), behavior: reduce ? "auto" : "smooth" }); });

    function maj() {
      var max = track.scrollWidth - track.clientWidth;
      var deborde = max > 4;
      g.classList.toggle("statique", !deborde);
      btns.classList.toggle("off", !deborde);
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft > max - 4;
    }
    track.addEventListener("scroll", maj, { passive: true });
    window.addEventListener("resize", maj);
    track.querySelectorAll("img").forEach(function (im) { im.addEventListener("load", maj); });
    setTimeout(maj, 50);

    /* glisser à la souris (sur téléphone, le doigt fait défiler naturellement) */
    var down = false, sx = 0, sl = 0;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; sx = e.clientX; sl = track.scrollLeft; track.dataset.drag = "0";
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 6) { track.dataset.drag = "1"; track.classList.add("drag"); }
      if (track.dataset.drag === "1") track.scrollLeft = sl - dx;
    });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false; track.classList.remove("drag");
      setTimeout(function () { track.dataset.drag = "0"; }, 30);
    });

    return { node: g, boutons: btns };
  }

  /* En-tête de chapitre commun (catalogues et emballages) */
  function enTete(kicker, titre, accroche, message, tarifs) {
    var head = el("div", "wrap chap-head");
    var gauche = el("div", "chap-left reveal");
    gauche.appendChild(el("p", "kicker", kicker));
    gauche.appendChild(el("h2", null, titre));
    head.appendChild(gauche);
    var droite = el("div", "chap-right reveal");
    if (accroche) droite.appendChild(el("p", "chap-accroche", accroche));
    if (message) droite.appendChild(el("p", "chap-message", message));
    if (tarifs && tarifs.length) {
      var ul = el("ul", "chap-tarifs");
      tarifs.forEach(function (t) {
        var r = el("li");
        r.appendChild(el("span", null, t.libelle));
        r.appendChild(el("strong", null, t.prix));
        ul.appendChild(r);
      });
      droite.appendChild(ul);
    }
    head.appendChild(droite);
    return head;
  }

  /* ---------------- Chapitres du catalogue ---------------- */
  var zone = $("#catalogues");

  CATS.forEach(function (cat, ci) {
    lienMenu(cat.id, cat.nom);
    var sec = el("section", "chapitre grain" + (ci % 2 ? " alt" : ""));
    sec.id = cat.id;
    sec.appendChild(enTete("Chapitre " + (ROMAINS[ci] || ci + 1), cat.nom, cat.accroche, cat.message, cat.tarifs));

    var cols = (cat.collections && cat.collections.length) ? cat.collections : [null];
    cols.forEach(function (col) {
      var arts = cat.articles.filter(function (a) { return !col || a.collection === col.id; });
      if (!arts.length) return;

      var bloc = el("div", "collection");
      var ch = el("div", "wrap col-head reveal");
      var info = el("div", "col-info");
      if (col) {
        var t = el("h3", "col-titre");
        t.appendChild(el("span", null, col.titre));
        if (col.prix) t.appendChild(el("span", "col-prix", col.prix));
        info.appendChild(t);
        if (col.texte) info.appendChild(el("p", "col-texte", col.texte));
      }
      ch.appendChild(info);

      var gal = galerie(arts.map(function (a) {
        return {
          img: a.photos[0], titre: a.titre, nb: a.photos.length,
          prix: a.prix || (col && col.prix) || "",
          invitation: cat.invitation || "",
          onClick: function () { ouvrir({ cat: cat, art: a, col: col, mode: cat.invitation ? "pages" : "commande" }); }
        };
      }));
      ch.appendChild(gal.boutons);
      bloc.appendChild(ch);
      bloc.appendChild(gal.node);
      sec.appendChild(bloc);
    });

    if (cat.delai) {
      var d = el("div", "wrap chap-delai reveal");
      d.appendChild(el("p", null, cat.delai));
      sec.appendChild(d);
    }
    zone.appendChild(sec);
  });

  /* ---------------- Emballages : même structure, consultation seulement ---------------- */
  var EMB = DATA.emballages;
  if (EMB && EMB.photos && EMB.photos.length) {
    var es = $("#emballages");
    es.hidden = false;
    es.className = "chapitre grain" + (CATS.length % 2 ? " alt" : "");
    lienMenu("emballages", "Emballages");
    es.appendChild(enTete(EMB.accroche || "La touche finale", EMB.titre || "Nos emballages", "", EMB.message, EMB.prix ? [{ libelle: "Emballage", prix: EMB.prix }] : []));
    var embCat = { id: "emballages", nom: EMB.titre || "Nos emballages" };
    var embArt = { titre: EMB.titre || "Nos emballages", photos: EMB.photos };
    var eg = galerie(EMB.photos.map(function (p, i) {
      return { img: p, onClick: function () { ouvrir({ cat: embCat, art: embArt, depart: i, mode: "vue" }); } };
    }));
    var bloc = el("div", "collection");
    var ch = el("div", "wrap col-head reveal");
    ch.appendChild(el("div"));
    ch.appendChild(eg.boutons);
    bloc.appendChild(ch);
    bloc.appendChild(eg.node);
    es.appendChild(bloc);
  }

  /* ---------------- Menu : chapitre en cours ---------------- */
  if ("IntersectionObserver" in window) {
    var liens = menu.querySelectorAll("a[data-id]");
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return;
        liens.forEach(function (l) { l.classList.toggle("actif", l.dataset.id === x.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll(".chapitre, #hero, #message").forEach(function (s) { spy.observe(s); });
  }

  /* ---------------- Fiche : commande / feuilleteur de magazine / simple vue ---------------- */
  var modal = $("#modal"), mImg = $("#m-img"), thumbs = $("#m-thumbs");
  var cur = null, idx = 0, lastFocus = null;

  /* o = { cat, art, col, depart, mode: "commande" | "pages" | "vue" } */
  function ouvrir(o) {
    cur = o; lastFocus = document.activeElement;
    var a = o.art, cat = o.cat, col = o.col;
    modal.classList.toggle("vue-seule", o.mode === "vue");
    modal.classList.toggle("pages", o.mode === "pages");
    modal.classList.toggle("single", a.photos.length < 2);

    if (o.mode !== "vue") {
      $("#m-cat").textContent = cat.nom + (col ? " · " + col.titre : "");
      $("#m-titre").textContent = a.titre;
      $("#m-prix").textContent = a.prix || (col && col.prix) || "";
      $("#m-message").textContent = a.message || "";
      $("#m-delai").textContent = cat.delai || "";
      $("#m-form").reset();
    }

    /* miniatures : sous la photo pour les pages de magazine, sinon dans la fiche */
    thumbs.innerHTML = "";
    (o.mode === "pages" ? $(".m-gallery") : $(".m-info")).appendChild(thumbs);
    if (o.mode !== "pages") $(".m-info").insertBefore(thumbs, $("#m-form"));
    a.photos.forEach(function (p, i) {
      var b = el("button", "thumb"); b.type = "button";
      b.setAttribute("aria-label", o.mode === "pages" ? (i === 0 ? "Couverture" : "Page " + (i + 1)) : "Photo " + (i + 1));
      var im = el("img"); im.alt = ""; miniature(im, p); b.appendChild(im);
      if (o.mode === "pages") b.appendChild(el("span", null, i === 0 ? "Couverture" : String(i + 1)));
      b.addEventListener("click", function () { photo(i); });
      thumbs.appendChild(b);
    });

    photo(o.depart || 0);
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    $(".modal-close").focus();
    if (STATS && o.mode !== "vue") STATS.compterVueCatalogue(cat.id);
  }
  function fermer() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  }
  function photo(i) {
    var n = cur.art.photos.length;
    idx = (i + n) % n;
    var art = cur.art, ici = idx, src = art.photos[idx];
    mImg.classList.remove("in"); void mImg.offsetWidth;
    mImg.alt = art.titre;
    /* 1. la miniature (déjà chargée) s'affiche tout de suite ;
       2. la photo nette la remplace dès qu'elle est arrivée ;
       3. ensuite seulement, on prépare la page suivante et la précédente */
    var nette = new Image();
    nette.onload = function () {
      if (cur && cur.art === art && idx === ici) { mImg.onerror = null; mImg.src = src; }
      if (n > 1) [ici + 1, ici - 1].forEach(function (k) { new Image().src = art.photos[(k + n) % n]; });
    };
    nette.src = src;
    if (!nette.complete) miniature(mImg, src); else { mImg.onerror = null; mImg.src = src; }
    mImg.classList.add("in");
    var lib = "";
    if (n > 1) lib = cur.mode === "pages" ? (idx === 0 ? "Couverture" : "Page " + (idx + 1)) + " · " + (idx + 1) + " / " + n : (idx + 1) + " / " + n;
    $("#m-count").textContent = lib;
    Array.prototype.forEach.call(thumbs.children, function (t, k) {
      t.classList.toggle("active", k === idx);
      if (k === idx && t.scrollIntoView && modal.classList.contains("open")) t.scrollIntoView({ block: "nearest", inline: "center" });
    });
  }

  modal.addEventListener("click", function (e) { if (e.target.hasAttribute("data-close")) fermer(); });
  $(".m-nav.prev").addEventListener("click", function () { photo(idx - 1); });
  $(".m-nav.next").addEventListener("click", function () { photo(idx + 1); });
  document.addEventListener("keydown", function (e) {
    if (!modal.classList.contains("open")) return;
    if (e.key === "Escape") fermer();
    if (e.key === "ArrowLeft") photo(idx - 1);
    if (e.key === "ArrowRight") photo(idx + 1);
  });
  var tx = null;
  mImg.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
  mImg.addEventListener("touchend", function (e) {
    if (tx == null) return;
    var dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 40) photo(idx + (dx < 0 ? 1 : -1));
    tx = null;
  });

  /* ---------------- Commande WhatsApp ---------------- */
  $("#m-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!cur || cur.mode === "vue") return;
    var a = cur.art, cat = cur.cat, col = cur.col;
    var occ = ($("#m-form input[name=occasion]:checked") || {}).value || "", date = $("#f-date").value;
    var prix = a.prix || (col && col.prix) || "";
    var lignes = ["Bonjour Memory Craft,", "Je souhaite commander : " + a.titre + " (" + cat.nom + (col ? ", " + col.titre : "") + ")"];
    if (prix) lignes.push("Prix indiqué : " + prix);
    if (occ) lignes.push("Occasion : " + occ);
    if (date) lignes.push("Date d'anniversaire : " + date.split("-").reverse().join("/"));
    /* lien vers la photo que le client regardait, pour savoir exactement quelle création il a choisie */
    var vue = a.photos[idx] || a.photos[0];
    if (vue) { try { lignes.push("Photo : " + new URL(vue, location.href).href); } catch (er) {} }
    if (STATS) STATS.compterCommande(cat.id, STATS.articleId(cat.id, a.titre));
    window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(lignes.join("\n")), "_blank", "noopener");
  });

  /* ---------------- Apparition douce au défilement ---------------- */
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return;
        x.target.classList.add("visible"); io.unobserve(x.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (n) { io.observe(n); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (n) { n.classList.add("visible"); });
  }

  /* Arrivée directe sur un chapitre (lien partagé #cadres, #magazines…) */
  if (location.hash.length > 1) {
    var c = document.getElementById(location.hash.slice(1));
    if (c) setTimeout(function () { c.scrollIntoView(); }, 60);
  }
})();
