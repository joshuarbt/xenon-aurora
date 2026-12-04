/* Xenon — page « Le message » (mission EVT13-C) : décodeur interactif de la séquence du secteur 7.
   Données : js/donnees/decodeur.js. Quatre étapes (répétition, bloc, symboles, lecture), au clic ou au clavier.
   Tout est présenté comme représentation illustrative et hypothèse de lecture (protocole NOVA). */
(() => {
  "use strict";
  const P = window.XenonPage;
  const D = window.XENON_DECODEUR;
  if (!P || !D) return;
  const { t, choisir } = P;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ETAPES = 4;
  const NB_IMPULSIONS = D.symboles.length * 3;
  let etape = 1;
  let minuteur = null;

  const dit = (cle, n) => t(cle).replace("{n}", n).replace("{m}", ETAPES);

  /* ---------- Les deux cycles sur 47 secondes ---------- */
  function rendreCycles() {
    const total = D.cycles.avant;
    const nb = Math.round(total / D.cycles.apres);
    const piste = (n) => `<div class="piste__ticks" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<span style="left:${(i / n) * 100}%"></span>`).join("")}<i class="piste__tete"></i></div>`;
    $("deco-pistes").innerHTML = `
      <div class="piste"><p class="piste__nom">${esc(t("deco.cycle.avant"))}</p>${piste(1)}<p class="piste__compte horodatage">${esc(dit("deco.cycle.impulsions", 1))}</p></div>
      <div class="piste"><p class="piste__nom">${esc(t("deco.cycle.apres"))}</p>${piste(nb)}<p class="piste__compte horodatage">${esc(dit("deco.cycle.impulsions", nb))}</p></div>`;
    $("deco-pistes").setAttribute("aria-label", t("deco.cycle.aria"));
  }

  /* ---------- Séquence ---------- */
  function rendreSequence() {
    const blocs = [];
    for (let r = 0; r < D.repetitions; r++) {
      blocs.push(`<div class="seq__bloc seq__bloc--${r === 0 ? "a" : "b"}">${D.symboles.map((s, i) => `
        <span class="groupe">
          <span class="groupe__imp">${[...s.bits].map((b) => `<i class="imp imp--${b}" title="${esc(t(b === "1" ? "deco.long" : "deco.court"))}"></i>`).join("")}</span>
          <span class="groupe__num" aria-hidden="true">${i + 1}</span>
          <span class="groupe__mot">${r === 0 ? esc(choisir(s.mot)) : ""}</span>
        </span>`).join("")}</div>`);
    }
    $("deco-seq").innerHTML = blocs.join("");
    const lecture = D.symboles.map((s) => `${[...s.bits].map((b) => t(b === "1" ? "deco.long" : "deco.court")).join(", ")}`);
    $("deco-seq").setAttribute("aria-label", `${t("deco.seq.aria")} — ${lecture.length} × 3`);
  }

  /* ---------- Étapes ---------- */
  function rendreEtape(animerMessage) {
    $("deco-seq").dataset.etape = String(etape);
    $("deco-progression").textContent = dit("deco.etape", etape);
    $("deco-barre").style.setProperty("--avance", String(etape / ETAPES));
    $("deco-titre-etape").textContent = t(`deco.e${etape}.titre`);
    $("deco-texte-etape").textContent = dit(`deco.e${etape}.texte`, etape === 3 ? D.symboles.length : NB_IMPULSIONS);
    $("deco-prec").disabled = etape === 1;
    const suiv = $("deco-suiv");
    const fin = etape === ETAPES;
    suiv.textContent = fin ? t("deco.recommencer") : t("deco.suiv");
    suiv.dataset.action = fin ? "recommencer" : "suivante";
    document.querySelectorAll("#deco-points li").forEach((li, i) => li.setAttribute("aria-current", i + 1 === etape ? "step" : "false"));

    const msg = $("deco-message");
    msg.hidden = etape < ETAPES;
    if (etape === ETAPES) {
      const texte = choisir(D.message);
      clearInterval(minuteur);
      if (animerMessage && !P.reduit) {
        let i = 0;
        $("deco-phrase").textContent = "";
        minuteur = setInterval(() => { i++; $("deco-phrase").textContent = texte.slice(0, i); if (i >= texte.length) clearInterval(minuteur); }, 38);
      } else $("deco-phrase").textContent = texte;
    } else clearInterval(minuteur);
  }

  function aller(n, animer = true) {
    etape = Math.max(1, Math.min(ETAPES, n));
    rendreEtape(animer);
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("#deco-prec, #deco-suiv");
    if (!b) return;
    if (b.id === "deco-prec") aller(etape - 1);
    else if (b.dataset.action === "recommencer") aller(1);
    else aller(etape + 1);
  });
  document.addEventListener("keydown", (e) => {
    if (!e.target.closest("#decodage")) return;
    if (e.key === "ArrowRight") { aller(etape + 1); e.preventDefault(); }
    if (e.key === "ArrowLeft") { aller(etape - 1); e.preventDefault(); }
  });

  /* ---------- Démarrage ---------- */
  function ecrireMessageLibelle() {
    $("deco-points").innerHTML = Array.from({ length: ETAPES }, (_, i) => `<li aria-current="${i + 1 === etape ? "step" : "false"}"><span class="visuellement-cache">${esc(dit("deco.etape", i + 1))}</span></li>`).join("");
  }
  P.surLangue(() => { rendreCycles(); rendreSequence(); ecrireMessageLibelle(); rendreEtape(false); });
})();
