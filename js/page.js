/* Xenon — script commun des pages intérieures (et de la 404).
   Langue FR / EN (mémorisée), menu burger, échelle du fond, titres « décodés »,
   en-tête qui se cache au défilement, retour tout en haut.
   Les scripts de page s'abonnent au changement de langue avec XenonPage.surLangue(fn)
   et traduisent leurs contenus dynamiques avec XenonPage.t(cle) ou XenonPage.choisir({fr, en}). */
(() => {
  "use strict";
  const racine = document.documentElement;
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TEXTES = window.XENON_TEXTES || {};
  let langue = "fr";
  try {
    const l = new URLSearchParams(location.search).get("lang") || localStorage.getItem("xenon-langue");
    if (l && TEXTES[l]) langue = l;
  } catch (e) { /* stockage indisponible */ }
  const t = (k) => (TEXTES[langue] && TEXTES[langue][k]) ?? (TEXTES.fr && TEXTES.fr[k]) ?? "";
  const abonnes = [];

  /* ---------- Titres « décodés » ---------- */
  const SIGNES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_-+*";
  const minuteurs = new WeakMap();
  function decoder(el, cible = el.textContent, duree = 850) {
    if (reduit) { el.textContent = cible; return; }
    clearTimeout(minuteurs.get(el));
    const debut = performance.now();
    el.setAttribute("aria-label", cible);
    const pas = () => {
      const p = Math.min(1, (performance.now() - debut) / duree);
      const fixes = Math.floor(p * cible.length);
      let txt = cible.slice(0, fixes);
      for (let i = fixes; i < cible.length; i++) txt += /\s/.test(cible[i]) ? cible[i] : SIGNES[(Math.random() * SIGNES.length) | 0];
      el.textContent = txt;
      if (p < 1) minuteurs.set(el, setTimeout(pas, 40));
      else { el.textContent = cible; el.removeAttribute("aria-label"); }
    };
    pas();
  }

  /* ---------- Langue ---------- */
  function appliquer(l, animer) {
    if (!TEXTES[l]) return;
    langue = l;
    racine.lang = l;
    const cleTitre = document.body.dataset.titreCle;
    if (cleTitre && t(cleTitre)) document.title = t(cleTitre);
    document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const v = t(el.dataset.i18n);
      if (animer && el.classList.contains("decode")) decoder(el, v); else el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
    document.querySelectorAll("[data-i18n-title]").forEach((el) => el.setAttribute("title", t(el.dataset.i18nTitle)));
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === l)));
    const burger = document.querySelector(".burger");
    if (burger) burger.setAttribute("aria-label", t(burger.getAttribute("aria-expanded") === "true" ? "menu.fermer" : "menu.ouvrir"));
    try { localStorage.setItem("xenon-langue", l); } catch (e) { /* rien */ }
    abonnes.forEach((fn) => fn(l));
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang]");
    if (b && b.dataset.lang !== langue) appliquer(b.dataset.lang, true);
  });

  window.XenonPage = {
    t,
    langue: () => langue,
    choisir: (o) => (o == null ? "" : typeof o === "string" ? o : (o[langue] ?? o.fr ?? "")),
    surLangue(fn) { abonnes.push(fn); fn(langue); },
    decoder,
    reduit,
  };

  /* ---------- Échelle du fond (taches rouges) ---------- */
  const mesurer = () => racine.style.setProperty("--s", Math.max(innerWidth / 1280, innerHeight / 832).toFixed(4));
  addEventListener("resize", mesurer);
  mesurer();

  /* ---------- Menu burger ---------- */
  const burger = document.querySelector(".burger");
  const menu = document.getElementById("menu");
  function basculer(ouvrir) {
    burger.setAttribute("aria-expanded", String(ouvrir));
    burger.setAttribute("aria-label", t(ouvrir ? "menu.fermer" : "menu.ouvrir"));
    menu.hidden = !ouvrir;
    document.body.style.overflow = ouvrir ? "hidden" : "";
    if (ouvrir) menu.querySelector("a")?.focus();
  }
  if (burger && menu) {
    burger.addEventListener("click", () => basculer(burger.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (e) => { if (e.target.closest("a") || e.target === menu) basculer(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { basculer(false); burger.focus(); } });
    matchMedia("(min-width: 861px)").addEventListener("change", (e) => { if (e.matches && !menu.hidden) basculer(false); });
  }

  /* ---------- En-tête : verre dépoli après 80 px, se cache en descendant ---------- */
  const entete = document.querySelector(".entete");
  let yPrecedent = scrollY;
  function majEntete() {
    if (!entete) return;
    const y = scrollY;
    entete.classList.toggle("verre", y > 80);
    if (y < 80 || (menu && !menu.hidden)) entete.classList.remove("masque");
    else if (y > yPrecedent + 6) entete.classList.add("masque");
    else if (y < yPrecedent - 6) entete.classList.remove("masque");
    if (Math.abs(y - yPrecedent) > 6 || y < 80) yPrecedent = y;
  }
  addEventListener("scroll", majEntete, { passive: true });
  entete?.addEventListener("focusin", () => entete.classList.remove("masque"));

  /* ---------- Retour tout en haut : au rechargement et sur « Retour en haut » ---------- */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const nav = performance.getEntriesByType?.("navigation")[0];
  if (!location.hash || nav?.type === "reload") {
    if (location.hash && nav?.type === "reload") history.replaceState(null, "", location.pathname + location.search);
    scrollTo(0, 0);
  } else {
    // Ancre (ex. actualites#journal) : recalée une fois les contenus dynamiques rendus
    addEventListener("load", () => setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView(), 60), { once: true });
  }
  document.addEventListener("click", (e) => {
    const lien = e.target.closest('a[href="#haut"]');
    if (!lien || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    history.replaceState(null, "", location.pathname + location.search);
    scrollTo({ top: 0, behavior: reduit ? "auto" : "smooth" });
  });

  appliquer(langue, false);
  // Titre principal décodé à l'arrivée
  // (sauf le titre de page quand effets.js le révèle lettre par lettre avec GSAP)
  const parGsap = !reduit && window.gsap && window.SplitText;
  document.querySelectorAll("main .decode").forEach((el) => { if (!(parGsap && el.classList.contains("page__titre"))) decoder(el, el.textContent); });
  majEntete();
})();
