/* Xenon — page Chronologie : frise des transmissions officielles de l'Odyssey IV.
   Données : js/donnees/transmissions.json, lues et relues en direct par js/direct.js
   (une nouvelle transmission s'ajoute à la frise sans recharger la page). Filtres par catégorie (un seul actif à la fois),
   apparition douce au défilement (désactivée avec « réduire les animations »). */
(() => {
  "use strict";
  const P = window.XenonPage;
  let DONNEES = [];
  const frise = document.querySelector(".frise");
  const filtres = document.querySelector(".filtres");
  const compte = document.querySelector(".filtres__compte");
  if (!P || !frise || !filtres) return;

  const CATEGORIES = ["decouverte", "information", "emotion", "alerte", "respiration", "mystere", "conclusion"];
  let filtre = "toutes";
  const echapper = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // Date lisible : « 03/12 · 09:45 »
  const lisible = (iso) => { const [d, h] = iso.split("T"); const [, m, j] = d.split("-"); return `${j}/${m} · ${h}`; };

  const anime = !P.reduit && "IntersectionObserver" in window;
  const obs = anime ? new IntersectionObserver((entrees) => {
    entrees.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("est-visible"); obs.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }) : null;
  if (anime) frise.classList.add("frise--anime");

  function rendreFiltres() {
    const boutons = ["toutes", ...CATEGORIES.filter((c) => DONNEES.some((d) => d.categorie === c))];
    filtres.innerHTML = boutons.map((c) => `
      <button type="button" class="bouton filtre filtre--${c}" data-filtre="${c}" aria-pressed="${c === filtre}">
        ${c === "toutes" ? P.t("chrono.toutes") : P.t("chrono.cat." + c)}
      </button>`).join("");
  }

  function rendreFrise() {
    frise.innerHTML = DONNEES.map((d, i) => `
      <li class="frise__item cat--${d.categorie}${window.XenonDirect?.estNouvelle(d.code) ? " est-nouveau" : ""}" data-categorie="${d.categorie}" id="${d.code.toLowerCase()}" style="--i:${i % 3}">
        <span class="frise__point" aria-hidden="true"></span>
        <article class="panneau frise__carte" aria-labelledby="titre-${d.code}">
          <p class="frise__meta">
            <span class="etiquette frise__cat">${P.t("chrono.cat." + d.categorie)}</span>
            <span class="horodatage"><span class="visuellement-cache">${P.t("chrono.transmission")} </span>${echapper(d.code)} · <time datetime="${d.quand}">${lisible(d.quand)}</time></span>
          </p>
          <h3 id="titre-${d.code}">${echapper(P.choisir(d.titre))}</h3>
          <p>${echapper(P.choisir(d.resume))}</p>
          ${d.lien ? `<p class="frise__lien"><a href="${d.lien.href}"><span class="visuellement-cache">${P.t("chrono.approfondir")}</span>${P.t(d.lien.cle)}<span aria-hidden="true"> →</span></a></p>` : ""}
        </article>
      </li>`).join("");
    appliquerFiltre(false);
    if (anime) frise.querySelectorAll(".frise__item").forEach((li) => obs.observe(li));
  }

  function appliquerFiltre(annoncer) {
    let n = 0;
    frise.querySelectorAll(".frise__item").forEach((li) => {
      const ok = filtre === "toutes" || li.dataset.categorie === filtre;
      li.hidden = !ok;
      if (ok) { n++; li.classList.add("est-visible"); }
    });
    if (!annoncer && anime) frise.querySelectorAll(".frise__item").forEach((li) => {
      // Au premier rendu, seules les cartes hors écran attendent le défilement
      const r = li.getBoundingClientRect();
      if (r.top > innerHeight) li.classList.remove("est-visible");
    });
    filtres.querySelectorAll("[data-filtre]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filtre === filtre)));
    const texte = n === 1 ? P.t("chrono.compte.un") : P.t("chrono.compte.plusieurs").replace("{n}", n);
    compte.textContent = texte;
  }

  filtres.addEventListener("click", (e) => {
    const b = e.target.closest("[data-filtre]");
    if (!b) return;
    filtre = b.dataset.filtre;
    appliquerFiltre(true);
  });

  let pret = false;
  P.surLangue(() => { if (pret) { rendreFiltres(); rendreFrise(); } });
  // js/direct.js est chargé après ce script : on s'abonne une fois toute la page prête
  document.addEventListener("DOMContentLoaded", () => {
    window.XenonDirect?.surMaj((liste) => {
      const premier = !pret;
      DONNEES = liste;
      pret = true;
      rendreFiltres(); rendreFrise();
      // Arrivée à partir d'un lien du fil (#evt-10) : on recale sur la carte
      if (premier && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    });
  });
})();
