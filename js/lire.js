/* Xenon — lecture allégée (toutes les pages).
   1. Les longs paragraphes sont réduits à 3 lignes avec « Lire la suite » (bouton, clavier, lecteur d'écran).
   2. Les chiffres et unités clés (47 s, 3,2 m, EVT-09…) sont mis en valeur dans la police des titres.
   3. Le chapô de chaque page s'allume mot à mot, une seule fois (sauf page sobre et « réduire les animations »). */
(() => {
  "use strict";
  const main = document.querySelector("main");
  if (!main) return;
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sobre = !!main.classList.contains("sans-effets");
  const en = () => document.documentElement.lang === "en";

  /* ---------- 1. Lire la suite ---------- */
  const CANDIDATS = "main .section p, main .membre__profil";
  const EXCLUS = ".faq, .citation, .donnee, .horodatage, .section__intro, .etiquette, figcaption, .suite, footer, .guide, .alerte";
  let compteur = 0;
  function alleger(p) {
    if (p.closest(EXCLUS) || p.textContent.trim().length < 120) return;
    if (p._lu === p.textContent) return;
    p._lu = p.textContent;
    p.classList.remove("lire-court");
    p.nextElementSibling?.classList.contains("lire-plus") && p.nextElementSibling.remove();
    p.classList.add("lire-court");
    if (p.scrollHeight <= p.clientHeight + 2) { p.classList.remove("lire-court"); return; }
    if (!p.id) p.id = `lire-${++compteur}`;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "lire-plus";
    b.setAttribute("aria-expanded", "false");
    b.setAttribute("aria-controls", p.id);
    b.textContent = en() ? "Read more" : "Lire la suite";
    b.addEventListener("click", () => {
      const ouvert = p.classList.toggle("lire-court") === false;
      b.setAttribute("aria-expanded", String(ouvert));
      b.textContent = ouvert ? (en() ? "Show less" : "Réduire") : (en() ? "Read more" : "Lire la suite");
    });
    p.after(b);
  }

  /* ---------- 2. Chiffres mis en valeur ---------- */
  const CHIFFRE = /(\d+(?:[.,]\d+)?(?:[  ](?:s|m|min|h|%|km)(?![\p{L}\d]))?|EVT-\d+)/gu;
  function valoriser(el) {
    if (el._nb === el.textContent || el.closest(".page__chapo, .faq, .horodatage, .donnee, button, a, h1, h2, h3, .guide")) return;
    el._nb = el.textContent;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const noeuds = [];
    while (walker.nextNode()) noeuds.push(walker.currentNode);
    noeuds.forEach((n) => {
      if (n.parentElement.closest(".nb") || !CHIFFRE.test(n.nodeValue)) { CHIFFRE.lastIndex = 0; return; }
      CHIFFRE.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let dernier = 0;
      n.nodeValue.replace(CHIFFRE, (m, _g, i) => {
        frag.append(n.nodeValue.slice(dernier, i));
        const b = document.createElement("b");
        b.className = "nb";
        b.textContent = m;
        frag.append(b);
        dernier = i + m.length;
      });
      frag.append(n.nodeValue.slice(dernier));
      n.replaceWith(frag);
    });
  }

  function passe() {
    document.querySelectorAll(".section p, .section__intro, .fait p, .membre__profil").forEach((p) => {
      if (!p.matches(".section__intro")) valoriser(p);
    });
    document.querySelectorAll(CANDIDATS).forEach(alleger);
  }
  let t = null;
  const planifier = () => { clearTimeout(t); t = setTimeout(passe, 350); };
  const demarrer = () => {
    passe();
    new MutationObserver(planifier).observe(main, { childList: true, subtree: true, characterData: true });
    addEventListener("resize", () => { document.querySelectorAll(CANDIDATS).forEach((p) => { p._lu = null; }); planifier(); });
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(demarrer, 500));

  /* ---------- 3. Chapô qui s'allume ---------- */
  const { gsap, SplitText } = window;
  const chapo = main.querySelector(".page__chapo");
  if (chapo && gsap && SplitText && !reduit && !sobre) {
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(() => {
      try {
        const st = SplitText.create(chapo, { type: "words", aria: "auto" });
        gsap.fromTo(st.words, { opacity: 0.18 }, { opacity: 1, duration: 0.5, ease: "power1.out", stagger: 0.035, delay: 0.2 });
      } catch (e) { /* le texte reste affiché tel quel */ }
    }, 1400));
  }
})();
