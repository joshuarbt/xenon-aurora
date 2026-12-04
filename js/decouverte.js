/* Xenon — page « La découverte » (missions EVT09-D et EVT09-F).
   1. Fil des mises à jour : il suffit d'ajouter une entrée en tête de MISES_A_JOUR.
   2. Visualiseur du signal : pulsation calée sur l'horloge réelle, un cycle toutes les 47 s
      depuis la confirmation EVT-09 (04/12/2026 à 00:01, heure de Paris).
      Seule la période de 47 s est une donnée officielle ; la forme de la courbe est un modèle d'affichage.
   Protocole NOVA : vocabulaire prudent, aucune conclusion hâtive. */
(() => {
  "use strict";
  const P = window.XenonPage;
  if (!P) return;
  const { t, choisir } = P;
  const reduit = P.reduit;

  /* =========================================================
     1. Mises à jour (les plus récentes en premier)
     ========================================================= */
  const MISES_A_JOUR = [
    {
      date: "2026-12-04T00:01:00+01:00",
      source: "EVT-09",
      titre: { fr: "Découverte confirmée, protocole NOVA activé", en: "Discovery confirmed, NOVA protocol activated" },
      texte: {
        fr: "Structure cristalline bioluminescente de 3,2 m, cycle lumineux de 47 s, champ électromagnétique faible mais mesurable. Le signal capté à 18:31 venait de la structure.",
        en: "Bioluminescent crystalline structure, 3.2 m high, 47 s light cycle, weak but measurable electromagnetic field. The signal captured at 18:31 came from the structure.",
      },
    },
    {
      date: "2026-12-03T22:01:00+01:00",
      source: "EVT-08",
      titre: { fr: "EVA dans le secteur 7 : une formation cristalline repérée", en: "EVA in sector 7: a crystalline formation spotted" },
      texte: {
        fr: "Laurent et Wong repèrent un reflet à 200 m, puis une formation cristalline translucide d'environ 3 m qui pulse faiblement et régulièrement.",
        en: "Laurent and Wong spot a reflection 200 m away, then a translucent crystalline formation about 3 m high, pulsing faintly and regularly.",
      },
    },
  ];

  const listeMaj = document.querySelector("[data-maj]");
  function rendreMaj(langue) {
    if (!listeMaj) return;
    const format = new Intl.DateTimeFormat(langue === "en" ? "en-GB" : "fr-FR", {
      day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris",
    });
    listeMaj.innerHTML = "";
    for (const m of MISES_A_JOUR) {
      const li = document.createElement("li");
      li.className = "deco-maj__item panneau";
      const quand = document.createElement("time");
      quand.className = "horodatage";
      quand.dateTime = m.date;
      quand.textContent = format.format(new Date(m.date));
      const corps = document.createElement("div");
      const h = document.createElement("h3");
      h.textContent = choisir(m.titre);
      const p = document.createElement("p");
      p.textContent = choisir(m.texte);
      const src = document.createElement("p");
      src.className = "source";
      src.textContent = `${t("deco.maj.source")}${langue === "fr" ? " :" : ":"} ${m.source}`;
      corps.append(h, p, src);
      li.append(quand, corps);
      listeMaj.append(li);
    }
  }

  /* =========================================================
     2. Visualiseur du signal
     ========================================================= */
  const PERIODE = 47; // secondes : donnée officielle (EVT-09)
  const ORIGINE = Date.parse("2026-12-04T00:01:00+01:00"); // confirmation EVT-09, heure de Paris
  const FENETRE = PERIODE * 2; // la courbe montre les deux derniers cycles

  // Modèle d'affichage : montée rapide puis décroissance lente, entre 12 % et 100 %
  function intensite(tSec) {
    const phase = (((tSec % PERIODE) + PERIODE) % PERIODE) / PERIODE;
    const monte = 0.08;
    const v = phase < monte ? Math.sin((phase / monte) * Math.PI / 2) ** 2 : Math.exp(-(phase - monte) / 0.18);
    return 0.12 + 0.88 * v;
  }
  // Bruit déterministe (mode dégradé) : la liaison perturbée brouille la courbe, pas le compteur
  function bruit(tSec) {
    const n = Math.sin(Math.floor(tSec * 4) * 12.9898) * 43758.5453;
    return (n - Math.floor(n) - 0.5) * 0.22;
  }
  const degrade = () => document.documentElement.classList.contains("degrade");
  const secondesReelles = () => (Date.now() - ORIGINE) / 1000;

  const zone = document.querySelector(".signal__zone");
  const canvas = document.querySelector(".signal__canvas");
  const bulle = document.querySelector(".signal__bulle");
  const page = document.querySelector(".page--decouverte");
  const champ = (nom) => document.querySelector(`[data-signal="${nom}"]`);
  const elIntensite = champ("intensite"), elCompteur = champ("compteur"), elProchaine = champ("prochaine");
  const btPause = champ("pause"), annonce = champ("annonce");
  const btVitesses = [...document.querySelectorAll("[data-vitesse]")];
  if (!canvas) { P.surLangue(rendreMaj); return; }
  const ctx = canvas.getContext("2d");

  let langue = P.langue();
  let vitesse = 1;
  let enPause = false;
  let tVue = secondesReelles(); // temps affiché (avance à la vitesse choisie)
  let dernier = performance.now();
  let curseur = null; // position x survolée (en px CSS), ou null
  let fige = false; // valeur lue épinglée au clic / toucher
  let visible = true;
  let boucle = 0;
  let largeur = 0, hauteur = 0, dpr = 1;
  const nombre = () => new Intl.NumberFormat(langue === "en" ? "en-GB" : "fr-FR");

  function dimensionner() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    largeur = Math.max(1, Math.round(r.width));
    hauteur = Math.max(1, Math.round(r.height));
    canvas.width = Math.round(largeur * dpr);
    canvas.height = Math.round(hauteur * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const MARGE = { g: 8, d: 8, h: 16, b: 26 };
  const xVersSecondes = (x) => ((x - MARGE.g) / (largeur - MARGE.g - MARGE.d)) * FENETRE - FENETRE; // ≤ 0
  const valeurA = (tSec) => {
    let v = intensite(tSec);
    if (degrade()) v = Math.min(1, Math.max(0, v + bruit(tSec)));
    return v;
  };
  const yPour = (v) => MARGE.h + (1 - v) * (hauteur - MARGE.h - MARGE.b);

  function dessiner() {
    const w = largeur, h = hauteur;
    ctx.clearRect(0, 0, w, h);
    const css = getComputedStyle(document.documentElement);
    const blanc = css.getPropertyValue("--blanc").trim() || "#e4e4e4";
    const rouge = css.getPropertyValue("--rouge").trim() || "#b31515";
    const zoneL = w - MARGE.g - MARGE.d;

    // Grille : un trait par cycle, graduations toutes les 15 s
    ctx.lineWidth = 1;
    ctx.font = `11px ${css.getPropertyValue("--f-texte") || "sans-serif"}`;
    ctx.fillStyle = "rgba(228,228,228,0.55)";
    ctx.textBaseline = "alphabetic";
    const pasGrad = w < 520 ? 30 : 15;
    for (let s = 0; s <= FENETRE; s += pasGrad) {
      const x = MARGE.g + zoneL - (s / FENETRE) * zoneL;
      ctx.strokeStyle = "rgba(255,255,255,0.07)";
      ctx.beginPath(); ctx.moveTo(x, MARGE.h); ctx.lineTo(x, h - MARGE.b); ctx.stroke();
      const lib = s === 0 ? t("deco.s.maintenant") : `−${s} s`;
      ctx.textAlign = s === 0 ? "right" : "center";
      // pas de libellé collé au bord gauche ni à « maintenant »
      if (s === 0 || (x > 30 && x < w - MARGE.d - 90)) ctx.fillText(lib, x, h - 8);
    }
    for (const v of [0.25, 0.5, 0.75, 1]) {
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.beginPath(); ctx.moveTo(MARGE.g, yPour(v)); ctx.lineTo(w - MARGE.d, yPour(v)); ctx.stroke();
    }

    // Courbe + remplissage
    const pas = 2;
    const grad = ctx.createLinearGradient(0, MARGE.h, 0, h - MARGE.b);
    grad.addColorStop(0, "rgba(255,200,230,0.35)");
    grad.addColorStop(1, "rgba(179,21,21,0)");
    ctx.beginPath();
    for (let x = MARGE.g; x <= w - MARGE.d; x += pas) {
      const v = valeurA(tVue + xVersSecondes(x));
      const y = yPour(v);
      if (x === MARGE.g) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.lineTo(w - MARGE.d, h - MARGE.b); ctx.lineTo(MARGE.g, h - MARGE.b); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();
    ctx.beginPath();
    for (let x = MARGE.g; x <= w - MARGE.d; x += pas) {
      const y = yPour(valeurA(tVue + xVersSecondes(x)));
      if (x === MARGE.g) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = blanc; ctx.lineWidth = 2; ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(255,190,225,0.8)"; ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Point « maintenant »
    const vNow = valeurA(tVue);
    ctx.fillStyle = rouge;
    ctx.beginPath(); ctx.arc(w - MARGE.d, yPour(vNow), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = blanc; ctx.lineWidth = 1.5; ctx.stroke();

    // Lecture au survol / toucher
    if (curseur != null && curseur >= MARGE.g && curseur <= w - MARGE.d) {
      const dt = xVersSecondes(curseur);
      const v = valeurA(tVue + dt);
      ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(curseur, MARGE.h); ctx.lineTo(curseur, h - MARGE.b); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = blanc;
      ctx.beginPath(); ctx.arc(curseur, yPour(v), 4, 0, Math.PI * 2); ctx.fill();
      const ilya = Math.round(-dt * 10) / 10;
      const quand = ilya < 0.5 ? t("deco.s.maintenant") : t("deco.s.ilya").replace("{s}", nombre().format(Math.round(ilya)));
      bulle.textContent = `${Math.round(v * 100)} % · ${quand}`;
      bulle.style.left = `${Math.min(Math.max(curseur, 70), w - 70)}px`;
      bulle.hidden = false;
    } else if (bulle) {
      bulle.hidden = true;
    }
  }

  function majDonnees() {
    const reel = secondesReelles();
    const vVue = valeurA(tVue);
    elIntensite.textContent = Math.round(vVue * 100);
    elCompteur.textContent = nombre().format(Math.max(0, Math.floor(reel / PERIODE)));
    const reste = PERIODE - (((reel % PERIODE) + PERIODE) % PERIODE);
    elProchaine.textContent = Math.ceil(reste);
    page?.style.setProperty("--eclat", reduit ? "0.45" : vVue.toFixed(3));
  }

  function image(maintenant) {
    const dt = Math.min(0.25, (maintenant - dernier) / 1000);
    dernier = maintenant;
    if (!enPause) {
      // à ×1, la vue reste collée à l'horloge réelle ; aux autres vitesses elle avance plus vite
      tVue = vitesse === 1 ? secondesReelles() : tVue + dt * vitesse;
    }
    dessiner();
    majDonnees();
    boucle = visible && !document.hidden ? requestAnimationFrame(image) : 0;
  }
  function demarrer() {
    if (reduit) return; // pas d'animation : mise à jour lente (voir plus bas)
    if (!boucle && visible && !document.hidden) { dernier = performance.now(); boucle = requestAnimationFrame(image); }
  }
  function arreter() { cancelAnimationFrame(boucle); boucle = 0; }

  // Réduire les animations : courbe fixe, valeurs rafraîchies toutes les 5 s
  if (reduit) {
    const lent = () => { if (!enPause) tVue = secondesReelles(); if (!document.hidden) { dessiner(); majDonnees(); } };
    setInterval(lent, 5000);
  }

  // Pause quand l'onglet est caché ou que le module sort de l'écran
  document.addEventListener("visibilitychange", () => (document.hidden ? arreter() : demarrer()));
  new IntersectionObserver((entrees) => {
    visible = entrees.some((e) => e.isIntersecting);
    if (visible) demarrer(); else arreter();
  }, { rootMargin: "100px" }).observe(canvas);

  /* ---------- Interactions ---------- */
  function dire(msg) { if (annonce) { annonce.textContent = ""; setTimeout(() => (annonce.textContent = msg), 50); } }

  btPause?.addEventListener("click", () => {
    enPause = !enPause;
    btPause.setAttribute("aria-pressed", String(enPause));
    btPause.querySelector("span").textContent = t(enPause ? "deco.s.reprendre" : "deco.s.pause");
    btPause.querySelector("span").dataset.i18n = enPause ? "deco.s.reprendre" : "deco.s.pause";
    if (!enPause && vitesse === 1) tVue = secondesReelles();
    dire(t(enPause ? "deco.s.annoncePause" : "deco.s.annonceReprise"));
    if (reduit) { dessiner(); majDonnees(); }
  });
  btVitesses.forEach((b) => b.addEventListener("click", () => {
    vitesse = Number(b.dataset.vitesse);
    btVitesses.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    if (vitesse === 1) tVue = secondesReelles();
    dire(t("deco.s.annonceVitesse").replace("{v}", vitesse));
    if (reduit) { dessiner(); majDonnees(); }
  }));

  const xLocal = (e) => e.clientX - canvas.getBoundingClientRect().left;
  canvas.addEventListener("pointermove", (e) => { if (!fige) { curseur = xLocal(e); if (reduit || !boucle) dessiner(); } });
  canvas.addEventListener("pointerleave", () => { if (!fige) { curseur = null; if (reduit || !boucle) dessiner(); } });
  canvas.addEventListener("click", (e) => {
    const x = xLocal(e);
    fige = !(fige && Math.abs(x - curseur) < 12);
    curseur = fige ? x : null;
    if (reduit || !boucle) dessiner();
  });

  /* ---------- Langue et taille ---------- */
  P.surLangue((l) => {
    langue = l;
    rendreMaj(l);
    if (btPause) btPause.querySelector("span").textContent = t(enPause ? "deco.s.reprendre" : "deco.s.pause");
    if (largeur) { dessiner(); majDonnees(); }
  });
  new ResizeObserver(() => { dimensionner(); dessiner(); }).observe(zone || canvas);

  dimensionner();
  dessiner();
  majDonnees();
  demarrer();
})();
