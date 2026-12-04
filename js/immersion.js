/* Xenon — immersion et lecture guidée (toutes les pages intérieures).
   1. Chiffres : les nombres des fiches « donnée » se comptent de 0 à leur valeur quand ils arrivent à l'écran.
   2. Relief 3D : les fiches s'inclinent légèrement vers le pointeur (souris uniquement).
   3. Lecture guidée des longs textes : sommaire « Dans cette page » avec temps de lecture et avancement,
      pastille « Partie 2/6 » sur petit écran, repère sur le paragraphe en cours de lecture.
   Tout reste lisible sans JavaScript ; « réduire les animations » coupe les mouvements (le sommaire reste). */
(() => {
  "use strict";
  const page = document.querySelector("main.page");
  if (!page) return;
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches || page.classList.contains("sans-effets");
  const P = window.XenonPage;
  const FIN = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- 1. Chiffres qui se comptent ---------- */
  const NOMBRE = /\d+(?:[.,]\d+)?/g;
  function compter(el) {
    const final = el.textContent;
    const nombres = final.match(NOMBRE);
    if (!nombres || /\d{1,2}:\d{2}/.test(final)) return;
    const cibles = nombres.map((n) => ({ v: parseFloat(n.replace(",", ".")), dec: (n.split(/[.,]/)[1] || "").length, virgule: n.includes(",") }));
    const t0 = performance.now();
    const duree = 1100;
    const pas = (now) => {
      const p = Math.min(1, (now - t0) / duree);
      const e = 1 - Math.pow(1 - p, 4);
      let i = 0;
      el.textContent = final.replace(NOMBRE, () => {
        const c = cibles[i++];
        const s = (c.v * e).toFixed(c.dec);
        return c.virgule ? s.replace(".", ",") : s;
      });
      if (p < 1) requestAnimationFrame(pas);
      else el.textContent = final;
    };
    requestAnimationFrame(pas);
  }
  const chiffres = [...page.querySelectorAll(".donnee dd:not(.donnee__sous):not(.signal__aide), [data-compte]")]
    .filter((el) => !el.closest(".chiffres") && !el.querySelector("*"));
  if (chiffres.length && !reduit && "IntersectionObserver" in window) {
    const vu = new IntersectionObserver((liste) => liste.forEach((en) => {
      if (!en.isIntersecting) return;
      vu.unobserve(en.target);
      compter(en.target);
    }), { threshold: 0.6 });
    chiffres.forEach((el) => vu.observe(el));
  }

  /* ---------- 2. Relief 3D des fiches ---------- */
  const { gsap } = window;
  if (!reduit && FIN && gsap) {
    page.querySelectorAll(".chiffres .donnee, .deco-donnees .donnee, .eva-carte, .membre").forEach((carte) => {
      carte.classList.add("relief");
      const rx = gsap.quickTo(carte, "rotationX", { duration: 0.5, ease: "power3" });
      const ry = gsap.quickTo(carte, "rotationY", { duration: 0.5, ease: "power3" });
      gsap.set(carte, { transformPerspective: 900, transformOrigin: "50% 50%" });
      carte.addEventListener("pointermove", (e) => {
        const r = carte.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        ry(x * 9);
        rx(-y * 9);
        carte.style.setProperty("--lx", `${(x + 0.5) * 100}%`);
        carte.style.setProperty("--ly", `${(y + 0.5) * 100}%`);
      });
      carte.addEventListener("pointerleave", () => { rx(0); ry(0); });
    });
  }

  /* ---------- 3. Lecture guidée ---------- */
  const sections = [...page.querySelectorAll(".section")].filter((s) => s.querySelector(".section__titre"));
  const mots = (el) => (el.textContent.trim().match(/\S+/g) || []).length;
  if (sections.length < 3 || mots(page) < 350) return;

  const rail = document.createElement("nav");
  rail.className = "guide";
  rail.setAttribute("aria-label", "Dans cette page");
  const pastille = document.createElement("div");
  pastille.className = "guide__pastille";
  pastille.setAttribute("aria-hidden", "true");
  document.body.append(rail, pastille);

  const titreDe = (s) => {
    const h = s.querySelector(".section__titre");
    const cle = h.dataset.i18n;
    return (cle && P ? P.t(cle) : h.textContent).replace(/\s+/g, " ").trim();
  };
  const minutes = sections.map((s) => Math.max(1, Math.round(mots(s) / 200)));
  const langueEn = () => document.documentElement.lang === "en";

  function construire() {
    rail.innerHTML = `<p class="guide__nom">${langueEn() ? "On this page" : "Dans cette page"}</p><ol>${sections.map((s, i) => {
      if (!s.id) s.id = `partie-${i + 1}`;
      return `<li><a href="#${s.id}" data-i="${i}"><span class="guide__num">${String(i + 1).padStart(2, "0")}</span><span class="guide__titre">${titreDe(s).replace(/[<&]/g, (c) => (c === "<" ? "&lt;" : "&amp;"))}</span><span class="guide__min">${minutes[i]} min</span><i class="guide__barre"></i></a></li>`;
    }).join("")}</ol>`;
    miseAJour(true);
  }

  let courant = -1;
  let marque = null;
  function miseAJour(force) {
    const ligne = innerHeight * 0.4;
    let i = 0;
    sections.forEach((s, k) => { if (s.getBoundingClientRect().top <= ligne) i = k; });
    const s = sections[i];
    const r = s.getBoundingClientRect();
    const av = Math.max(0, Math.min(1, (ligne - r.top) / Math.max(1, r.height)));
    if (i !== courant || force) {
      courant = i;
      rail.querySelectorAll("a").forEach((a, k) => {
        a.classList.toggle("est-ici", k === i);
        a.classList.toggle("est-lu", k < i);
        if (k === i) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        a.style.setProperty("--av", k < i ? "1" : "0");
      });
      pastille.textContent = `${i + 1}/${sections.length} · ${titreDe(s)}`;
    }
    const a = rail.querySelector(`a[data-i="${i}"]`);
    if (a) a.style.setProperty("--av", av.toFixed(3));
    rail.classList.toggle("est-visible", scrollY > innerHeight * 0.35 && r.bottom > 0);
    pastille.classList.toggle("est-visible", scrollY > innerHeight * 0.35);

    // Paragraphe en cours de lecture : le plus proche de la ligne de lecture
    let meilleur = null;
    let ecart = Infinity;
    page.querySelectorAll(".section p").forEach((p) => {
      if (p.textContent.length < 140 || p.closest(".frise, .faq, .membre, .donnee, footer")) return;
      const b = p.getBoundingClientRect();
      if (b.bottom < 0 || b.top > innerHeight) return;
      const d = Math.abs(b.top + Math.min(b.height, 160) / 2 - ligne);
      if (d < ecart) { ecart = d; meilleur = p; }
    });
    if (meilleur !== marque) {
      marque?.classList.remove("lu-ici");
      meilleur?.classList.add("lu-ici");
      marque = meilleur;
    }
  }

  let attente = false;
  const surDefilement = () => { if (attente) return; attente = true; requestAnimationFrame(() => { attente = false; miseAJour(false); }); };
  addEventListener("scroll", surDefilement, { passive: true });
  addEventListener("resize", surDefilement);
  rail.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-i]");
    if (!a) return;
    e.preventDefault();
    sections[+a.dataset.i].scrollIntoView({ behavior: reduit ? "auto" : "smooth", block: "start" });
  });
  if (P) P.surLangue(construire); else construire();
})();
