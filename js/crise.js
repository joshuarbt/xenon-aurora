/* Xenon — page « Centre de crise » (missions EVT11-D et EVT11-E).
   Démenti, faits vérifiés et questions fréquentes : js/donnees/crise.js et js/donnees/rumeurs.js.
   Statut de l'équipage : js/donnees/equipage.json (séparé du code d'affichage : modifier le JSON suffit).
   Page sobre, sans effet : aucun mouvement, de la clarté. */
(() => {
  "use strict";
  const P = window.XenonPage;
  const C = window.XENON_CRISE;
  const R = window.XENON_RUMEURS || [];
  if (!P || !C) return;
  const { t, choisir } = P;
  const SOURCE_EQUIPAGE = new URL("donnees/equipage.json", document.currentScript.src).href;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const NB = " ";
  const lisible = (iso) => { const [d, h] = iso.split("T"); const [, m, j] = d.split("-"); return `${j}/${m}${NB}·${NB}${h}`; };

  function rendreDementi() {
    const d = C.dementi;
    $("crise-dementi").innerHTML = `
      <p class="horodatage"><span>${esc(t("crise.publie"))}</span> ${esc(lisible(d.quand))} · ${esc(t("crise.sources"))}${NB}: ${esc(d.sources.join(", "))}</p>
      <h3>${esc(choisir(d.titre))}</h3>
      ${d.paragraphes.map((p) => `<p>${esc(choisir(p))}</p>`).join("")}
      <blockquote class="citation"><p>« ${esc(choisir(d.citation.texte))} »</p><footer>${esc(choisir(d.citation.auteur))}</footer></blockquote>`;
  }

  function rendreFaits() {
    $("crise-faits").innerHTML = C.faits.map((f) => `
      <li class="fait">
        <p class="horodatage">${esc(lisible(f.quand))} · ${esc(f.source)}</p>
        <p>${esc(choisir(f.texte))}</p>
      </li>`).join("");
  }

  let equipage = null;
  function rendreEquipage() {
    if (!equipage) return;
    $("crise-maj").textContent = `${t("crise.equipage.maj")} ${lisible(equipage.maj)}`;
    $("crise-equipage").innerHTML = equipage.membres.map((m) => `
      <li class="membre membre--${esc(m.statut)}">
        ${m.photo ? `<img class="membre__photo" src="${esc(m.photo)}" alt="${esc(t("crise.equipage.portrait"))} ${esc(m.nom)}" width="480" height="640" loading="lazy" decoding="async">` : ""}
        <div class="membre__corps">
        <h3>${esc(m.nom)}</h3>
        <p class="membre__role">${esc(choisir(m.role))}</p>
        ${m.devise ? `<p class="membre__devise">${esc(choisir(m.devise))}</p>` : ""}
        ${m.profil ? `<p class="membre__profil">${esc(choisir(m.profil))}</p>` : ""}
        ${m.habitude ? `<p class="membre__habitude"><span>${esc(t("crise.equipage.habitude"))}</span> ${esc(choisir(m.habitude))}</p>` : ""}
        <dl class="membre__infos">
          <div><dt>${esc(t("crise.equipage.statut"))}</dt><dd><span class="statut statut--${esc(m.statut)}"><span class="voyant" aria-hidden="true"></span>${esc(t("crise.statut." + m.statut))}</span></dd></div>
          ${m.lieu ? `<div><dt>${esc(t("crise.equipage.lieu"))}</dt><dd>${esc(choisir(m.lieu))}</dd></div>` : ""}
          <div><dt>${esc(t("crise.equipage.signe"))}</dt><dd class="horodatage">${m.signe ? `${esc(lisible(m.signe.quand))} · ${esc(m.signe.code)}` : esc(t("crise.equipage.aucun"))}</dd></div>
        </dl>
        </div>
      </li>`).join("");
  }

  function rendreFaq() {
    $("crise-faq").innerHTML = R.map((r) => `
      <details class="faq" id="faq-${esc(r.id)}">
        <summary><span class="etiquette etiquette--verdict verdict--${esc(r.verdict)}">${esc(t("crise.verdict." + r.verdict))}</span><span class="faq__question">${esc(choisir(r.affirmation))}</span></summary>
        <div class="faq__reponse">
          <p>${esc(choisir(r.explication))}</p>
          <p class="source">${esc(t("crise.sources"))}${NB}: ${r.sources.map((s) => `${esc(s.code)} · ${esc(s.date)}`).join(" ; ")}</p>
        </div>
      </details>`).join("");
  }

  async function chargerEquipage() {
    try {
      const r = await fetch(SOURCE_EQUIPAGE + "?t=" + Date.now(), { cache: "no-store" });
      if (r.ok) { equipage = await r.json(); rendreEquipage(); }
    } catch (e) { /* le reste de la page reste lisible */ }
  }

  P.surLangue(() => { rendreDementi(); rendreFaits(); rendreFaq(); rendreEquipage(); });
  chargerEquipage();
})();
