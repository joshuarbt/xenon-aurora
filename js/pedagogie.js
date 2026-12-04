/* Xenon — page Pédagogie : cartes « Vrai / Faux / Trompeur » (mission EVT10-D).
   Données : js/donnees/rumeurs.js. Chaque carte se révèle au clic (bouton aria-expanded),
   se partage (partage natif, sinon copie du lien pedagogie#rumeur-<id>),
   et s'ouvre directement si l'adresse contient son ancre. */
(() => {
  "use strict";
  const P = window.XenonPage;
  const RUMEURS = window.XENON_RUMEURS || [];
  const liste = document.querySelector(".rumeurs");
  if (!P || !liste) return;

  const ouvertes = new Set();
  const ancre = () => decodeURIComponent(location.hash.replace(/^#rumeur-/, ""));
  if (location.hash.startsWith("#rumeur-")) ouvertes.add(ancre());

  const echapper = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const CLASSES = { vrai: "etiquette--plein", faux: "etiquette--rouge", trompeur: "rumeur__verdict--trompeur" };

  function carte(r) {
    const ouverte = ouvertes.has(r.id);
    const sources = r.sources.map((s) =>
      `${P.t("peda.transmission")} ${echapper(s.code)} (${echapper(s.date)}, ${P.t("peda.guil.o")}${echapper(P.choisir(s.titre))}${P.t("peda.guil.f")})`
    ).join(" · ");
    const libSources = P.t(r.sources.length > 1 ? "peda.sources.pluriel" : "peda.sources");
    return `
      <li class="rumeur panneau${ouverte ? " est-ouverte" : ""}" id="rumeur-${r.id}" data-verdict="${r.verdict}">
        <p class="rumeur__type"><span class="etiquette etiquette--discret">${P.t("peda.rumeur")}</span></p>
        <p class="rumeur__affirmation">${echapper(P.choisir(r.affirmation))}</p>
        <div class="rumeur__actions">
          <button type="button" class="bouton rumeur__reveler" aria-expanded="${ouverte}" aria-controls="reponse-${r.id}">
            ${P.t(ouverte ? "peda.masquer" : "peda.reveler")}
          </button>
          <button type="button" class="bouton rumeur__partager" aria-label="${echapper(P.t("peda.partager.aria") + P.choisir(r.affirmation))}">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>
            <span>${P.t("peda.partager")}</span>
          </button>
          <span class="rumeur__retour" role="status" aria-live="polite"></span>
        </div>
        <div class="rumeur__reponse" id="reponse-${r.id}"${ouverte ? "" : " hidden"}>
          <p class="rumeur__verdict"><span class="visuellement-cache">${P.t("peda.verdict")}</span><span class="etiquette ${CLASSES[r.verdict] || ""}">${P.t("peda.verdict." + r.verdict)}</span></p>
          <p>${echapper(P.choisir(r.explication))}</p>
          <p class="source">${libSources} ${sources}</p>
        </div>
      </li>`;
  }

  function rendre() { liste.innerHTML = RUMEURS.map(carte).join(""); }
  P.surLangue(rendre);

  function basculer(li, ouvrir) {
    const id = li.id.replace("rumeur-", "");
    const bouton = li.querySelector(".rumeur__reveler");
    const reponse = li.querySelector(".rumeur__reponse");
    if (ouvrir) ouvertes.add(id); else ouvertes.delete(id);
    bouton.setAttribute("aria-expanded", String(ouvrir));
    bouton.textContent = P.t(ouvrir ? "peda.masquer" : "peda.reveler");
    reponse.hidden = !ouvrir;
    li.classList.toggle("est-ouverte", ouvrir);
  }

  async function partager(li) {
    const r = RUMEURS.find((x) => "rumeur-" + x.id === li.id);
    const url = location.origin + location.pathname + "#" + li.id;
    const retour = li.querySelector(".rumeur__retour");
    const dire = (cle) => { retour.textContent = P.t(cle); clearTimeout(retour._m); retour._m = setTimeout(() => (retour.textContent = ""), 2600); };
    if (navigator.share) {
      try { await navigator.share({ title: document.title, text: P.choisir(r.affirmation), url }); return; }
      catch (e) { if (e && e.name === "AbortError") return; /* sinon : copie du lien */ }
    }
    try { await navigator.clipboard.writeText(url); dire("peda.copie"); }
    catch (e) { history.replaceState(null, "", "#" + li.id); dire("peda.copie.echec"); }
  }

  liste.addEventListener("click", (e) => {
    const li = e.target.closest(".rumeur");
    if (!li) return;
    if (e.target.closest(".rumeur__reveler")) basculer(li, li.querySelector(".rumeur__reveler").getAttribute("aria-expanded") !== "true");
    else if (e.target.closest(".rumeur__partager")) partager(li);
  });

  // Lien partagé : ouvrir la carte visée (aussi quand l'ancre change sur la page)
  addEventListener("hashchange", () => {
    const li = location.hash.startsWith("#rumeur-") && document.getElementById(location.hash.slice(1));
    if (li) { basculer(li, true); li.scrollIntoView({ block: "start", behavior: P.reduit ? "auto" : "smooth" }); }
  });
})();
