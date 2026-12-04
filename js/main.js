/* Xenon — animations reconstituées à partir de la maquette Figma « Maquette Xénon Dev ».
   Toutes les coordonnées sont celles des écrans 1280 × 832 de la maquette. */
(() => {
  "use strict";

  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const racine = document.documentElement;
  const corps = document.body;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const plage = (v, a, b) => clamp((v - a) / (b - a));
  const lisse = (t) => t * t * (3 - 2 * t);
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeIn = (t) => t * t * t;

  /* Retour tout en haut : au rechargement de la page (le navigateur ne restaure plus la position)
     et au clic sur le logo ou sur « Retour en haut ». Un lien /#objectif venant d'une autre page reste respecté. */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const nav = performance.getEntriesByType?.("navigation")[0];
  const allerEnHaut = !location.hash || nav?.type === "reload";
  if (allerEnHaut) {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    // ScrollTrigger mémorise la position et la restaure : on lui fait oublier
    window.ScrollTrigger?.clearScrollMemory?.("manual");
    scrollTo(0, 0);
  }
  document.addEventListener("click", (e) => {
    const lien = e.target.closest('a[href="#accueil"]');
    if (!lien || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    history.replaceState(null, "", location.pathname + location.search);
    scrollTo({ top: 0, behavior: reduit ? "auto" : "smooth" });
  });

  let vw = innerWidth, vh = innerHeight, s = 1;
  const tactile = matchMedia("(pointer: coarse)").matches;
  // Onglet en arrière-plan : requestAnimationFrame est suspendu, on passe par un minuteur.
  const planifier = (fn) => (document.hidden ? setTimeout(() => fn(performance.now()), 16) : requestAnimationFrame(fn));

  function mesurer() {
    vw = innerWidth;
    vh = innerHeight;
    s = Math.max(vw / 1280, vh / 832);
    racine.style.setProperty("--s", s.toFixed(4));
    if (planete3d) { planete3d.taille(tailleRendu()); planete3d.dessiner(angle); }
    demander();
  }

  /* =========================================================
     Langue FR / EN
     ========================================================= */
  const TEXTES = window.XENON_TEXTES || {};
  let langue = "fr";
  try {
    const demandee = new URLSearchParams(location.search).get("lang") || localStorage.getItem("xenon-langue");
    if (demandee && TEXTES[demandee]) langue = demandee;
  } catch (e) { /* stockage indisponible : on reste en français */ }
  const t = (cle) => (TEXTES[langue] && TEXTES[langue][cle]) ?? (TEXTES.fr && TEXTES.fr[cle]) ?? "";

  function appliquerLangue(nouvelle, animer = false) {
    if (!TEXTES[nouvelle]) return;
    langue = nouvelle;
    racine.lang = langue;
    document.title = t("meta.titre");
    const meta = $('meta[name="description"]');
    if (meta) meta.content = t("meta.description");
    construireRecit.defaire?.();
    $$("[data-i18n-html]").forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    $$("[data-i18n]").forEach((el) => {
      const v = t(el.dataset.i18n);
      if (animer && el.classList.contains("decode") && estVisible(el)) decoder(el, v);
      else el.textContent = v;
    });
    $$("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
    $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === langue)));
    majBurger();
    construireRecit();
    try { localStorage.setItem("xenon-langue", langue); } catch (e) { /* rien */ }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang]");
    if (b && b.dataset.lang !== langue) appliquerLangue(b.dataset.lang, true);
  });

  /* =========================================================
     Effet de texte « décodage » (titres Anta)
     ========================================================= */
  const SIGNES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_-+*";
  const decodages = new WeakMap();
  function decoder(el, cible = el.textContent, duree = 750) {
    if (reduit) { el.textContent = cible; return; }
    clearTimeout(decodages.get(el));
    const debut = performance.now();
    el.setAttribute("aria-label", cible);
    const pas = () => {
      const p = clamp((performance.now() - debut) / duree);
      const fixes = Math.floor(p * cible.length);
      let txt = cible.slice(0, fixes);
      for (let i = fixes; i < cible.length; i++) {
        txt += cible[i] === " " ? " " : SIGNES[(Math.random() * SIGNES.length) | 0];
      }
      el.textContent = txt;
      if (p < 1) decodages.set(el, setTimeout(pas, 40));
      else { el.textContent = cible; el.removeAttribute("aria-label"); }
    };
    pas();
  }
  function estVisible(el) {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < vh && getComputedStyle(el.closest(".bloc") || el).opacity !== "0";
  }
  const obsTitres = new IntersectionObserver((entrees) => {
    entrees.forEach((e) => { if (e.isIntersecting) { decoder(e.target, e.target.textContent); obsTitres.unobserve(e.target); } });
  }, { threshold: 0.6 });

  /* =========================================================
     Titre d'accueil lettre par lettre
     ========================================================= */
  const titreAccueil = $(".accueil__titre");
  // Les lettres sont regroupées par mot pour que le titre ne se coupe jamais au milieu d'un mot
  let indexLettre = 0;
  titreAccueil.innerHTML = titreAccueil.textContent.split(" ")
    .map((mot) => `<span class="mot">${[...mot].map((c) => `<span class="lettre" aria-hidden="true" style="--i:${indexLettre++}">${c}</span>`).join("")}</span>`)
    .join(" ");

  /* =========================================================
     Chargement : l'étoile sort, navigue, file à gauche,
     revient à droite en révélant « Xen n » et se place dans le « o ».
     ========================================================= */
  const chargement = $(".chargement");
  const etoile = $(".chargement__logo .logo-etoile");
  const revelation = $(".chargement .revelation");
  const accueil = $(".accueil");
  const entete = $(".entete");
  const fond = $(".fond");
  const MAISON = [1112, 507]; // centre de l'étoile dans le « o » (repère du logo)

  // [x, y, rotation°, échelle, largeur révélée] à l'instant tps (secondes)
  // Chargement court et droit : l'étoile apparaît à gauche du logo, file en ligne droite
  // en révélant « Xenon », puis se pose dans le « o » (≈ 1,6 s au total).
  const DUREE_CHARGEMENT = 1.75;
  const DEPART_X = -90;
  function etatEtoile(tps) {
    if (tps < 0.3) { // elle apparaît
      const k = easeOut(tps / 0.3);
      return [DEPART_X, MAISON[1], lerp(-90, 0, k), k, 0];
    }
    if (tps < 1.2) { // elle file tout droit vers la droite et révèle le texte
      const k = easeInOut((tps - 0.3) / 0.9);
      const x = lerp(DEPART_X, MAISON[0], k);
      return [x, MAISON[1], lerp(0, 360, k), 1, x];
    }
    // elle se pose dans le « o », la fin du mot apparaît
    const k = easeOut(clamp((tps - 1.2) / 0.4));
    return [MAISON[0], MAISON[1], 360, 1 + Math.sin(k * Math.PI) * 0.08, lerp(MAISON[0], 1700, k)];
  }
  function poserEtoile([x, y, r, k, w]) {
    etoile.style.transform = `translate(${x - MAISON[0]}px, ${y - MAISON[1]}px) rotate(${r}deg) scale(${k})`;
    revelation.setAttribute("width", Math.max(0, w + 60).toFixed(1));
  }

  let chargementFini = false, pagePreteOk = false;
  function terminerChargement() {
    if (corps.classList.contains("charge")) return;
    corps.classList.add("charge");
    corps.classList.remove("en-chargement");
    lancerIntro();
    setTimeout(() => chargement.remove(), 900);
    // Arrivée par un lien « /#objectif » : on recale sur la section une fois l'écran de chargement levé
    if (!allerEnHaut) {
      const cible = document.getElementById(location.hash.slice(1));
      if (cible) setTimeout(() => { window.ScrollTrigger?.refresh(); scrollTo(0, cible.getBoundingClientRect().top + scrollY); }, 350);
    }
  }
  const verifierFin = () => { if (chargementFini && pagePreteOk) terminerChargement(); };

  Promise.all([
    new Promise((r) => (document.readyState === "complete" ? r() : addEventListener("load", r, { once: true }))),
    document.fonts ? document.fonts.ready : Promise.resolve(),
  ]).then(() => { pagePreteOk = true; verifierFin(); });

  if (reduit) {
    poserEtoile([MAISON[0], MAISON[1], 0, 1, 1700]);
    setTimeout(() => { chargementFini = true; verifierFin(); }, 500);
  } else {
    const t0 = performance.now();
    const pas = (now) => {
      const tps = (now - t0) / 1000;
      poserEtoile(etatEtoile(Math.min(tps, 1.6)));
      if (tps < DUREE_CHARGEMENT) planifier(pas);
      else { chargementFini = true; verifierFin(); }
    };
    poserEtoile(etatEtoile(0));
    planifier(pas);
  }
  setTimeout(terminerChargement, 9000); // sécurité

  function lancerIntro() {
    planifier(() => {
      accueil.classList.add("intro");
      fond.classList.add("intro");
    });
    $$(".decode").forEach((el) => obsTitres.observe(el));
  }

  /* =========================================================
     Menu burger (mobile) — le burger devient une croix pour fermer
     ========================================================= */
  const burger = $(".burger");
  const menu = $("#menu");
  function majBurger() {
    const ouvert = burger.getAttribute("aria-expanded") === "true";
    burger.setAttribute("aria-label", t(ouvert ? "menu.fermer" : "menu.ouvrir"));
  }
  function basculerMenu(ouvrir) {
    burger.setAttribute("aria-expanded", String(ouvrir));
    majBurger();
    menu.hidden = !ouvrir;
    corps.style.overflow = ouvrir ? "hidden" : "";
    if (ouvrir) $("a", menu).focus();
  }
  burger.addEventListener("click", () => basculerMenu(burger.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a") || e.target === menu) basculerMenu(false);
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) { basculerMenu(false); burger.focus(); }
  });
  matchMedia("(min-width: 861px)").addEventListener("change", (e) => { if (e.matches && !menu.hidden) basculerMenu(false); });

  /* =========================================================
     Taches rouges
     ========================================================= */
  const taches = [$(".fond .tache--1"), $(".fond .tache--2")];
  const TACHES = {
    accueil: [[678, -279, 1], [769, -268, 0]],
    objectif: [[-486, 182, 0.35], [769, -268, 0]], // fond plus sobre dans L'objectif (maquette)
  };
  let tachesActuelles = "";
  function placerTaches(nom) {
    if (nom === tachesActuelles) return;
    tachesActuelles = nom;
    TACHES[nom].forEach(([x, y, o], i) => {
      taches[i].style.setProperty("--x", x + "px");
      taches[i].style.setProperty("--y", y + "px");
      taches[i].style.opacity = o === 1 ? "" : String(o * 0.65);
    });
  }

  /* =========================================================
     La planète : de l'accueil (grande, à moitié visible en bas) à L'objectif
     (à droite, maquette « MacBook Air - 15 »). C'est le modèle Blender rendu en 3D
     temps réel (js/planete3d.js) : elle tourne sur son axe vers la gauche, comme la Terre,
     plus vite quand on défile, et gonfle légèrement quand on défile vite.
     ========================================================= */
  const PLANETE = {
    accueil: [641, 1137, 1398],  // grande, en bas de l'écran
    objectif: [1360, 566, 1125], // à droite, coupée par le bord (maquette)
  };
  let planete = $(".planete");
  let demiHaut = 458.7; // demi-hauteur de la boîte de l'image fixe (1000 × 917,4)
  let planete3d = null, angle = 0, tourneActif = false, planeteVisible = true, vitesseSpin = 0;
  let souris = [0, 0], sourisLisse = [0, 0], gonfle = 0;

  // Sur un écran en portrait, la scène est rognée sur les côtés : la planète se cale dans le coin bas-droit visible
  function pointObjectif() {
    if (vw / vh >= 0.9) return PLANETE.objectif;
    const demiVisible = vw / (2 * s);
    return [640 + demiVisible * 0.95, 830, 700];
  }
  function poserPlanete([cx, cy, w], decalageY = 0, echelle = 1) {
    // Profondeur : la planète glisse légèrement à l'opposé de la souris
    const px = -sourisLisse[0] * 22, py = -sourisLisse[1] * 14;
    planete.style.transform = `translate(${cx - 500 + px}px, ${cy - demiHaut + decalageY + py}px) scale(${(w / 1000) * echelle})`;
  }

  // Taille de rendu de la planète 3D : sa plus grande taille à l'écran (accueil) × densité de pixels
  const tailleRendu = () => PLANETE.accueil[2] * 0.917 * s * Math.min(devicePixelRatio || 1, 2) * (tactile ? 0.8 : 1);

  // Rotation continue vers la gauche (un tour en 90 s), accélérée par le défilement
  const TOUR = (2 * Math.PI) / 90;
  let dernierSpin = 0;
  function tourner(now) {
    if (!planete3d || !planeteVisible || document.hidden) { tourneActif = false; dernierSpin = 0; return; }
    const dt = Math.min(0.05, (now - (dernierSpin || now)) / 1000);
    dernierSpin = now;
    angle += dt * (TOUR + vitesseSpin);
    planete3d.dessiner(angle);
    planifier(tourner);
  }
  function relancerRotation() {
    if (reduit || tourneActif || !planete3d) return;
    tourneActif = true;
    planifier(tourner);
  }
  document.addEventListener("visibilitychange", relancerRotation);

  if (window.XenonPlanete3D) {
    window.XenonPlanete3D({ surface: "assets/3d/planete-surface.jpg", lave: "assets/3d/planete-lave.jpg", taille: tailleRendu() })
      .then((p3d) => {
        if (!p3d) return; // pas de WebGL : on garde l'image fixe
        p3d.canvas.className = "planete planete--3d";
        p3d.canvas.setAttribute("aria-hidden", "true");
        const ancienne = planete.closest("picture") || planete;
        ancienne.replaceWith(p3d.canvas);
        planete = p3d.canvas;
        demiHaut = 500;
        planete3d = p3d;
        p3d.dessiner(angle);
        demander();
        relancerRotation();
      })
      .catch(() => { /* textures indisponibles : on garde l'image fixe */ });
  }

  const objectif = $(".objectif");
  const texteAccueil = $(".accueil__texte");

  let yLisse = scrollY;
  let demandeA = 0;
  function demander() {
    const now = performance.now();
    if (demandeA && now - demandeA < 120) return;
    demandeA = now;
    planifier(() => { demandeA = 0; boucle(); });
  }
  document.addEventListener("visibilitychange", demander);

  function boucle() {
    yLisse = reduit || document.hidden ? scrollY : lerp(yLisse, scrollY, 0.16);
    if (Math.abs(yLisse - scrollY) < 0.5) yLisse = scrollY;
    sourisLisse = sourisLisse.map((v, i) => lerp(v, souris[i], 0.08));
    const ecart = scrollY - yLisse;
    // Réaction à la vitesse : l'écart entre le défilement réel et lissé grandit quand on défile vite
    gonfle = lerp(gonfle, reduit ? 0 : clamp(Math.abs(ecart) / vh, 0, 1), 0.2);

    const ra = accueil.getBoundingClientRect();
    const ro = objectif.getBoundingClientRect();
    const debut = ro.top + ecart;
    const cible = pointObjectif();
    // Le défilement accélère la rotation (toujours vers la gauche, comme une planète)
    vitesseSpin = reduit ? 0 : Math.min(2.5, (Math.abs(ecart) / vh) * 6);
    const echelle = 1 + gonfle * 0.06;

    if (debut > 0) {
      const m = easeInOut(clamp(1 - debut / vh));
      poserPlanete(PLANETE.accueil.map((v, i) => lerp(v, cible[i], m)), 0, echelle);
    } else {
      const fin = ro.bottom + ecart - vh;
      // En sortie de section, la planète remonte pour libérer l'écran suivant
      poserPlanete(cible, fin < 0 ? (fin / s) * 2.4 : 0, echelle);
    }
    // La planète ne tourne que tant qu'elle est à l'écran
    const visible = ro.bottom + ecart > -vh * 0.3;
    if (visible !== planeteVisible) { planeteVisible = visible; if (visible) relancerRotation(); }
    texteAccueil.style.transform = `translate(${sourisLisse[0] * 10}px, ${sourisLisse[1] * 6}px)`;

    if (ra.bottom > vh * 0.5) placerTaches("accueil");
    else placerTaches("objectif");

    const bouge = yLisse !== scrollY || gonfle > 0.002 || Math.abs(sourisLisse[0] - souris[0]) + Math.abs(sourisLisse[1] - souris[1]) > 0.002;
    if (bouge) demander();
  }

  /* =========================================================
     Le récit de L'objectif (GSAP + ScrollTrigger + SplitText) :
     chaque chapitre grandit en prenant la place du précédent, ses mots
     se révèlent un à un, la barre blanche sous le titre suit la progression.
     ========================================================= */
  const recit = $(".recit");
  const chapitres = $$(".recit__chapitre");
  const barre = $(".progression__barre");
  const jauge = $(".progression");
  let tlRecit = null, decoupes = [];
  function construireRecit() {
    construireRecit.defaire();
    if (reduit || !window.gsap || !window.ScrollTrigger) { barre.style.transform = "none"; return; }
    gsap.registerPlugin(ScrollTrigger);
    recit.classList.add("js-recit");
    const flou = tactile ? 0 : 6; // pas de flou sur téléphone (coûteux)
    decoupes = window.SplitText ? chapitres.map((el) => new SplitText(el, { type: "words", wordsClass: "mot-recit" })) : [];
    const n = chapitres.length;
    tlRecit = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: objectif, start: "top top", end: "bottom bottom", scrub: 0.6,
        onUpdate: (st) => jauge.setAttribute("aria-valuenow", String(Math.min(n, Math.floor(st.progress * n) + 1))),
      },
    });
    chapitres.forEach((el, i) => {
      tlRecit.fromTo(el, { autoAlpha: 0, scale: 0.78, y: 40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.35, ease: "power2.out" }, i);
      const mots = decoupes[i] ? decoupes[i].words : [];
      if (mots.length) {
        tlRecit.fromTo(mots, { opacity: 0.1, filter: `blur(${flou}px)` }, { opacity: 1, filter: "blur(0px)", duration: 0.2, stagger: 0.3 / mots.length }, i + 0.05);
      }
      tlRecit.to(barre, { scaleX: (i + 1) / n, duration: 0.35, ease: "power2.out" }, i);
      if (i < n - 1) tlRecit.to(el, { autoAlpha: 0, scale: 1.12, y: -40, filter: `blur(${flou}px)`, duration: 0.3, ease: "power2.in" }, i + 0.72);
    });
    tlRecit.to({}, { duration: 0.4 }); // le dernier chapitre reste affiché avant de quitter la section
  }
  construireRecit.defaire = () => {
    if (tlRecit) { tlRecit.scrollTrigger?.kill(); tlRecit.kill(); tlRecit = null; }
    decoupes.forEach((d) => d.revert());
    decoupes = [];
    chapitres?.forEach?.((el) => { el.removeAttribute("style"); });
  };
  addEventListener("load", () => {
    if (allerEnHaut) { window.ScrollTrigger?.clearScrollMemory?.("manual"); scrollTo(0, 0); }
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    if (allerEnHaut) { scrollTo(0, 0); setTimeout(() => scrollTo(0, 0), 50); }
  });

  if (!reduit && matchMedia("(pointer: fine)").matches) {
    addEventListener("pointermove", (e) => {
      souris = [e.clientX / vw - 0.5, e.clientY / vh - 0.5];
      demander();
    }, { passive: true });
  }

  /* ========================================================= */
  appliquerLangue(langue);
  // L'en-tête disparaît quand on descend, réapparaît dès qu'on remonte
  let yPrecedent = scrollY;
  function majEntete() {
    const y = scrollY;
    entete.classList.toggle("verre", y > 80);
    if (y < 80 || !menu.hidden) entete.classList.remove("masque");
    else if (y > yPrecedent + 6) entete.classList.add("masque");
    else if (y < yPrecedent - 6) entete.classList.remove("masque");
    if (Math.abs(y - yPrecedent) > 6 || y < 80) yPrecedent = y;
  }
  addEventListener("scroll", () => { demander(); majEntete(); }, { passive: true });
  entete.addEventListener("focusin", () => entete.classList.remove("masque"));
  addEventListener("resize", mesurer);
  mesurer();
})();
