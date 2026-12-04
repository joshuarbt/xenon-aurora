/* Xenon — page Rejoignez-nous : partage du site et liste des réseaux de la cellule. */
(() => {
  "use strict";
  const P = window.XenonPage;
  const retour = document.querySelector(".rej-retour");
  const accueil = new URL("./", location.href).href;

  document.querySelector(".rej-partager")?.addEventListener("click", async () => {
    const donnees = { title: P.t("rej.partageTitre"), text: P.t("rej.partageTexte"), url: accueil };
    try {
      if (navigator.share) { await navigator.share(donnees); return; }
      await navigator.clipboard.writeText(accueil);
      retour.textContent = P.t("rej.copie");
    } catch (e) {
      if (e && e.name === "AbortError") return;
      retour.textContent = P.t("rej.copieEchec") + " " + accueil;
    }
    setTimeout(() => { retour.textContent = ""; }, 4000);
  });

  // Réseaux : la section n'apparaît que si des comptes sont renseignés
  const reseaux = (window.XENON_RESEAUX || []).filter((r) => r && r.url);
  const section = document.querySelector(".rej-reseaux");
  if (section && reseaux.length) {
    const liste = section.querySelector("ul");
    reseaux.forEach((r) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "lien-fleche";
      a.href = r.url;
      a.rel = "noopener";
      a.target = "_blank";
      a.textContent = r.compte ? `${r.nom} · ${r.compte}` : r.nom;
      li.append(a);
      liste.append(li);
    });
    section.hidden = false;
  }
})();
