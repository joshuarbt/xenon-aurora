/* Xenon — mode dégradé (mission EVT04-C « Mode dégradé : interface glitch »).
   Tempête solaire de classe M4 : débit réduit à 10 %, protocole COM-DEGRAD (transmission EVT-04).
   - La classe « degrade » sur <html> active les effets (posée dès le <head> pour éviter un flash).
   - Le bouton du bandeau bascule entre mode dégradé et retour à la normale ; le choix est mémorisé.
   - ?com=normal ou ?com=degrade dans l'adresse force un mode.
   - Texte corrompu : quelques lettres d'un libellé sont brouillées 0,15 s puis rétablies,
     jamais pendant le focus, jamais avec « réduire les animations ». */
(() => {
  "use strict";
  const racine = document.documentElement;
  const bouton = document.querySelector("[data-com]");
  const annonce = document.querySelector(".alerte__annonce");
  const reduit = matchMedia("(prefers-reduced-motion: reduce)");

  const estDegrade = () => racine.classList.contains("degrade");

  function regler(degrade, annoncer) {
    racine.classList.toggle("degrade", degrade);
    try { localStorage.setItem("xenon-com", degrade ? "degrade" : "normal"); } catch (e) { /* rien */ }
    if (annoncer && annonce) {
      // Annonce l'état visible du bandeau aux lecteurs d'écran
      const etat = document.querySelector(degrade ? ".alerte__etat--degrade" : ".alerte__etat--normal");
      annonce.textContent = etat ? etat.textContent : "";
    }
    if (degrade) planifierCorruption(); else clearTimeout(minuteur);
  }

  bouton?.addEventListener("click", () => regler(!estDegrade(), true));

  /* ---------- Texte corrompu ---------- */
  const CIBLES = ".entete__nav a, .accueil__surtitre, .pied__marque p, .pied__col h2, .erreur__texte, .alerte__detail";
  const GLYPHES = "█▓▒░#%&@/\\<>_?¤§";
  let minuteur = 0;

  function corrompre() {
    if (!estDegrade() || reduit.matches || document.hidden) return planifierCorruption();
    const candidats = [...document.querySelectorAll(CIBLES)].filter((el) => {
      if (el.childElementCount || el.contains(document.activeElement)) return false;
      const r = el.getBoundingClientRect();
      return r.width && r.bottom > 0 && r.top < innerHeight;
    });
    const el = candidats[Math.floor(Math.random() * candidats.length)];
    if (el) {
      const original = el.textContent;
      const lettres = [...original];
      const n = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        const k = Math.floor(Math.random() * lettres.length);
        if (lettres[k].trim()) lettres[k] = GLYPHES[Math.floor(Math.random() * GLYPHES.length)];
      }
      const brouille = lettres.join("");
      if (!el.hasAttribute("aria-label") && el.tagName === "A") el.setAttribute("aria-label", original);
      el.textContent = brouille;
      setTimeout(() => {
        // Si la langue a changé entre-temps, le nouveau texte est déjà en place : on n'y touche pas
        if (el.textContent === brouille) el.textContent = original;
        if (el.getAttribute("aria-label") === original) el.removeAttribute("aria-label");
      }, 110 + Math.random() * 120);
    }
    planifierCorruption();
  }
  function planifierCorruption() {
    clearTimeout(minuteur);
    if (estDegrade()) minuteur = setTimeout(corrompre, 1400 + Math.random() * 2600);
  }

  regler(estDegrade(), false);
})();
