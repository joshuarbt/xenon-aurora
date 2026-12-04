/* Xenon — Galerie (mission EVT01-C) : grille responsive + visionneuse (<dialog>) au clavier et au toucher.
   Pour ajouter une image : ajouter une entrée dans IMAGES (fichiers dans assets/images/galerie/,
   une version 1600 px et une version -800). */
(() => {
  "use strict";
  const { t, choisir, surLangue, reduit } = window.XenonPage;
  const IMAGES = [
    {
      fichier: "galerie-1-approche",
      titre: { fr: "L’horizon de Kepler-452c", en: "The horizon of Kepler-452c" },
      alt: { fr: "Le bord de Kepler-452c, rouge sombre, se courbe sous un ciel noir étoilé.", en: "The dark red edge of Kepler-452c curves beneath a black, starry sky." },
      lieu: { fr: "Zone Alpha, survol basse altitude", en: "Zone Alpha, low-altitude flyover" },
      date: { fr: "03/12, 09:45", en: "3 Dec, 09:45" },
      astronaute: "Laurent",
    },
    {
      fichier: "galerie-2-disque",
      titre: { fr: "Le disque entier", en: "The full disc" },
      alt: { fr: "Kepler-452c en entier : une sphère rouge striée de bandes et de fines veines claires.", en: "Kepler-452c in full: a red sphere streaked with bands and thin bright veins." },
      lieu: { fr: "Orbite de Kepler-452c", en: "Kepler-452c orbit" },
      date: { fr: "03/12, 09:45", en: "3 Dec, 09:45" },
      astronaute: "Laurent",
    },
    {
      fichier: "galerie-3-hemisphere",
      titre: { fr: "L’autre hémisphère", en: "The other hemisphere" },
      alt: { fr: "L’autre face de Kepler-452c, aux bandes rouges plus sombres, sur fond d’étoiles.", en: "The other side of Kepler-452c, with darker red bands, against the stars." },
      lieu: { fr: "Orbite de Kepler-452c", en: "Kepler-452c orbit" },
      date: { fr: "03/12, 09:45", en: "3 Dec, 09:45" },
      astronaute: "Patel",
    },
  ];
  const src = (im, petit) => `assets/images/galerie/${im.fichier}${petit ? "-800" : ""}.jpg`;
  const liste = document.querySelector(".galerie");
  const dlg = document.querySelector(".visionneuse");
  const img = dlg.querySelector(".visionneuse__image");
  const legende = dlg.querySelector(".visionneuse__legende");
  const compteur = dlg.querySelector(".visionneuse__compteur");
  let courant = 0, declencheur = null;

  const legendeHtml = (im) => `
    <strong class="galerie__titre">${choisir(im.titre)}</strong>
    <span class="galerie__meta"><span>${t("gal.lieu")}&nbsp;: ${choisir(im.lieu)}</span>
    <span>${t("gal.date")}&nbsp;: ${choisir(im.date)}</span>
    <span>${t("gal.astronaute")}&nbsp;: ${im.astronaute}</span></span>`;

  function rendre() {
    liste.innerHTML = IMAGES.map((im, i) => `
      <li>
        <figure class="galerie__carte panneau">
          <button type="button" class="galerie__bouton" data-i="${i}" aria-label="${t("gal.agrandir")}${choisir(im.titre)}">
            <img src="${src(im, true)}" srcset="${src(im, true)} 800w, ${src(im)} 1600w" sizes="(max-width: 860px) 100vw, 33vw"
                 alt="${choisir(im.alt)}" width="1600" height="1000" loading="${i ? "lazy" : "eager"}" decoding="async">
          </button>
          <figcaption>${legendeHtml(im)}</figcaption>
        </figure>
      </li>`).join("");
    if (dlg.open) montrer(courant);
  }
  function montrer(i) {
    courant = (i + IMAGES.length) % IMAGES.length;
    const im = IMAGES[courant];
    img.src = src(im);
    img.alt = choisir(im.alt);
    legende.innerHTML = legendeHtml(im);
    compteur.textContent = `${courant + 1} / ${IMAGES.length}`;
  }
  function ouvrir(i, bouton) {
    declencheur = bouton;
    montrer(i);
    dlg.showModal();
    dlg.querySelector(".visionneuse__fermer").focus();
  }
  liste.addEventListener("click", (e) => {
    const b = e.target.closest(".galerie__bouton");
    if (b) ouvrir(+b.dataset.i, b);
  });
  dlg.querySelector(".visionneuse__prec").addEventListener("click", () => montrer(courant - 1));
  dlg.querySelector(".visionneuse__suiv").addEventListener("click", () => montrer(courant + 1));
  dlg.querySelector(".visionneuse__fermer").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); // clic sur le fond
  dlg.addEventListener("close", () => declencheur?.focus());
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); montrer(courant - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); montrer(courant + 1); }
  });
  // Glisser du doigt pour changer d'image
  let x0 = null;
  dlg.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  dlg.addEventListener("touchend", (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) montrer(courant + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  surLangue(rendre);
})();
