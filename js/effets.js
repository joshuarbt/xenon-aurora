/* Xenon — effets de mise en scène (GSAP), communs à toutes les pages.
   - Transition entre les pages : un rideau violet nuit monte, la page suivante se découvre.
   - Pages intérieures : titre révélé lettre par lettre (comme « MISSION AURORA » sur l'accueil),
     parcours et chapô qui suivent, titres de section révélés ligne par ligne au défilement,
     blocs qui montent en douceur, grand lien « Étape suivante » qui se dévoile et suit la souris.
   - Filet de progression de lecture en haut de l'écran.
   Tout est désactivé avec « réduire les animations » ; sans GSAP, le contenu reste affiché tel quel. */
(() => {
  "use strict";
  const racine = document.documentElement;
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { gsap, ScrollTrigger, SplitText } = window;

  /* ---------- Transition entre les pages ---------- */
  function finArrivee() {
    if (!racine.classList.contains("arrivee")) return;
    // Minuteur plutôt que requestAnimationFrame : le rideau doit toujours se lever, même onglet en arrière-plan
    setTimeout(() => {
      racine.classList.add("partir");
      setTimeout(() => racine.classList.remove("arrivee", "partir"), 850);
    }, 60);
  }
  try { sessionStorage.removeItem("xenon-transition"); } catch (e) { /* rien */ }
  finArrivee();
  // Retour arrière (cache du navigateur) : la page revient sans rideau
  addEventListener("pageshow", (e) => { if (e.persisted) racine.classList.remove("sortie", "arrivee", "partir"); });

  if (!reduit) {
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== "_self") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // ancre sur la même page
      e.preventDefault();
      try { sessionStorage.setItem("xenon-transition", "1"); } catch (err) { /* rien */ }
      racine.classList.add("sortie");
      setTimeout(() => { location.href = url.href; }, 520);
    });
  }

  /* ---------- Progression de lecture ---------- */
  const lecture = document.createElement("div");
  lecture.className = "lecture";
  lecture.setAttribute("aria-hidden", "true");
  document.body.append(lecture);
  const majLecture = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    lecture.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  addEventListener("scroll", majLecture, { passive: true });
  addEventListener("resize", majLecture);
  majLecture();

  /* ---------- Mise en scène des pages intérieures ---------- */
  const page = document.querySelector("main.page");
  if (!page || reduit || page.classList.contains("sans-effets") || !gsap || !ScrollTrigger || !SplitText) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  racine.classList.add("js-effets");

  const EASE = "expo.out";
  const tete = page.querySelector(".page__tete");
  const titre = tete?.querySelector(".page__titre");
  const parcours = page.querySelector(".parcours");
  const autres = tete ? [...tete.children].filter((el) => el !== titre && el !== parcours) : [];

  // Avant les polices : on cache juste ce qui va être révélé (pas de saut visible)
  gsap.set([titre, ...autres, parcours].filter(Boolean), { autoAlpha: 0 });

  const blocs = [...page.querySelectorAll(".section > *:not(.section__tete), .section__tete > *:not(.section__titre), .section__tete > div > *:not(.section__titre), .grille > *")]
    .filter((el, i, tous) => !tous.some((autre) => autre !== el && autre.contains(el)) && !el.matches(".frise"));
  gsap.set(blocs, { autoAlpha: 0, y: 60, z: -260, rotationX: 12, rotationY: (i) => (i % 2 ? -8 : 8), transformPerspective: 1100 }); /* MAX : les blocs arrivent du fond */

  const suite = page.querySelector(".suite");
  const prets = document.fonts ? document.fonts.ready : Promise.resolve();
  prets.then(() => {
    // 1. En-tête de page
    const tl = gsap.timeline({ delay: racine.classList.contains("arrivee") ? 0.45 : 0.1 });
    if (parcours) tl.to(parcours, { autoAlpha: 1, duration: 0.8, onComplete: () => parcours.classList.add("est-visible") }, 0);
    if (titre) {
      gsap.set(titre, { autoAlpha: 1 });
      const st = SplitText.create(titre, { type: "lines,words,chars", mask: "lines", aria: "auto", charsClass: "max__c" });
      tl.from(st.chars, { yPercent: 115, duration: 1.2, ease: EASE, stagger: 0.028 }, 0.05);
    }
    if (autres.length) tl.to(autres, { autoAlpha: 1, y: 0, duration: 1, ease: EASE, stagger: 0.1, startAt: { y: 24 } }, 0.45);

    // 2. Titres de section : ligne par ligne
    page.querySelectorAll(".section__titre").forEach((h) => {
      const st = SplitText.create(h, { type: "lines", mask: "lines", aria: "auto" });
      gsap.from(st.lines, { yPercent: 110, duration: 1.1, ease: EASE, stagger: 0.08, scrollTrigger: { trigger: h, start: "top 88%", once: true } });
    });

    // 3. Blocs : montent par petits groupes
    ScrollTrigger.batch(blocs, {
      start: "top 90%", once: true,
      onEnter: (lot) => gsap.to(lot, { autoAlpha: 1, y: 0, z: 0, rotationX: 0, rotationY: 0, duration: 1.5, ease: EASE, stagger: 0.1, overwrite: true }),
    });

    // 4. « Étape suivante » : le titre se dévoile, la flèche suit la souris
    if (suite) {
      const t2 = suite.querySelector(".suite__titre");
      const fl = suite.querySelector(".suite__fleche");
      const st = SplitText.create(t2, { type: "words,chars", mask: "words", aria: "auto" });
      gsap.timeline({ scrollTrigger: { trigger: suite, start: "top 85%", once: true } })
        .from(suite.querySelector(".suite__libelle"), { autoAlpha: 0, y: 16, duration: 0.8, ease: EASE })
        .from(st.chars, { yPercent: 110, duration: 1.1, ease: EASE, stagger: 0.03 }, 0.1)
        .from(fl, { xPercent: -60, autoAlpha: 0, duration: 1.1, ease: EASE }, 0.35);
      const lien = suite.querySelector(".suite__lien");
      const vx = gsap.quickTo(fl, "x", { duration: 0.6, ease: "power3" });
      const vy = gsap.quickTo(fl, "y", { duration: 0.6, ease: "power3" });
      lien.addEventListener("pointermove", (e) => {
        const r = fl.getBoundingClientRect();
        vx(Math.max(-40, Math.min(40, (e.clientX - (r.left + r.width / 2)) * 0.25)));
        vy(Math.max(-24, Math.min(24, (e.clientY - (r.top + r.height / 2)) * 0.25)));
      });
      lien.addEventListener("pointerleave", () => { vx(0); vy(0); });
    }

    // Sécurité : tout bloc déjà passé à l'écran est affiché, même si un déclencheur a été manqué
    const filet = () => blocs.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight && getComputedStyle(el).visibility === "hidden") gsap.to(el, { autoAlpha: 1, y: 0, z: 0, rotationX: 0, rotationY: 0, duration: 0.8, ease: EASE }); });
    setTimeout(filet, 2500);
    addEventListener("scroll", () => { clearTimeout(filet.t); filet.t = setTimeout(filet, 400); }, { passive: true });

    // Les contenus chargés après coup (frise, rumeurs, journal) changent la hauteur de la page
    setTimeout(() => ScrollTrigger.refresh(), 600);
  });
})();
