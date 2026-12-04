/* Xenon — mise à jour automatique des transmissions (page Chronologie).
   Source unique : js/donnees/transmissions.json (ajouter un bloc, republier : c'est tout).
   - Le flux est relu toutes les 60 s, sans recharger la page.
   - Une transmission datée dans le futur reste cachée et apparaît d'elle-même à son heure
     (heure de Paris) : on peut préparer les prochaines à l'avance.
   - Les scripts s'abonnent avec XenonDirect.surMaj(fn) ; une transmission arrivée pendant la
     visite est marquée « nouvelle » (XenonDirect.estNouvelle). */
(() => {
  "use strict";
  const SOURCE = new URL("donnees/transmissions.json", document.currentScript.src).href;

  // « 2026-12-04T02:01 » = heure de Paris (UTC+1 en hiver, UTC+2 en été)
  function instant(iso) {
    const m = Number(iso.slice(5, 7));
    return Date.parse(iso + (m >= 4 && m <= 10 ? ":00+02:00" : ":00+01:00"));
  }

  let tout = [];
  let visibles = [];
  let premiers = null; // codes présents au premier chargement
  const abonnes = [];

  function calculer() {
    const maintenant = Date.now();
    const avant = visibles.map((d) => d.code).join();
    visibles = tout.filter((d) => d && d.code && d.quand && instant(d.quand) <= maintenant)
      .sort((a, b) => a.quand.localeCompare(b.quand));
    if (!premiers) premiers = new Set(visibles.map((d) => d.code));
    if (visibles.map((d) => d.code).join() === avant) return;
    abonnes.forEach((fn) => fn(visibles.slice()));
  }

  async function charger() {
    try {
      const r = await fetch(SOURCE + "?t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) return;
      tout = await r.json();
    } catch (e) { return; }
    calculer();
  }

  window.XenonDirect = {
    // fn reçoit les transmissions visibles, de la plus ancienne à la plus récente
    surMaj(fn) { abonnes.push(fn); if (visibles.length) fn(visibles.slice()); },
    estNouvelle: (code) => !!premiers && !premiers.has(code),
  };

  charger();
  setInterval(charger, 60000);
  setInterval(calculer, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) charger(); });
})();
