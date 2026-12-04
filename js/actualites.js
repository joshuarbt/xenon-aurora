/* Xenon — page Actualités : rendu de la dernière alerte (EVT06-C) et du journal de bord (EVT02-B)
   à partir de js/donnees/alertes.js et js/donnees/incidents.js. Retraduit à chaque changement de langue. */
(() => {
  "use strict";
  const P = window.XenonPage;
  const A = window.XENON_ALERTES;
  const I = window.XENON_INCIDENTS || [];
  if (!P || !A) return;
  const $ = (s, c = document) => c.querySelector(s);
  const echapper = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // État confidentiel / public : réglage du fichier de données, surchargeable par ?signal=
  let etat = A.etat === "confidentiel" ? "confidentiel" : "public";
  const force = new URLSearchParams(location.search).get("signal");
  if (force === "confidentiel" || force === "public") etat = force;

  // « 2026-12-03T18:31 » → date lisible, sans décalage de fuseau
  function dater(iso) {
    const [d, h] = iso.split("T");
    const [a, m, j] = d.split("-").map(Number);
    const [hh, mm] = h.split(":").map(Number);
    const date = new Date(Date.UTC(a, m - 1, j, hh, mm));
    const l = P.langue() === "en" ? "en-GB" : "fr-FR";
    const jour = new Intl.DateTimeFormat(l, { day: "numeric", month: "short", timeZone: "UTC" }).format(date);
    return `${jour} · ${h}`;
  }
  const temps = (iso) => `<time datetime="${iso}">${echapper(dater(iso))}</time>`;
  const caviarde = () =>
    `<span class="caviarde"><span aria-hidden="true">████████</span><span class="visuellement-cache">${echapper(P.t("actu.alerte.caviarde"))}</span></span>`;

  function rendreAlerte() {
    const veille = $(".veille");
    const pub = etat === "public";
    veille.dataset.etat = etat;
    const etiquette = $('[data-veille="etat"]');
    etiquette.textContent = P.t(pub ? "actu.alerte.public" : "actu.alerte.confidentiel");
    etiquette.classList.toggle("etiquette--plein", pub);
    $('[data-veille="statut"]').textContent = P.t(pub ? "actu.alerte.statutPublic" : "actu.alerte.statutConfidentiel");
    $('[data-veille="detection"]').innerHTML = `${echapper(P.t("actu.alerte.detection"))} ${temps(A.signal.detection)}`;

    const s = A.signal;
    const ligne = (cle, valeur) =>
      `<div class="donnee"><dt>${echapper(P.t(cle))}</dt><dd>${pub ? echapper(P.choisir(valeur)) : caviarde()}</dd></div>`;
    $('[data-veille="donnees"]').innerHTML =
      ligne("actu.alerte.source", s.source) + ligne("actu.alerte.duree", s.duree) +
      ligne("actu.alerte.frequence", s.frequence) + ligne("actu.alerte.origine", s.origine);

    // Mises à jour, de la plus récente à la plus ancienne
    const majs = A.majs.map((m) => ({ ...m, texte: pub ? m.public : m.confidentiel })).filter((m) => m.texte).reverse();
    $('[data-veille="majs"]').innerHTML = majs.length
      ? majs.map((m) => `
        <li class="maj">
          <p class="maj__meta"><span class="horodatage">${temps(m.date)}</span>${pub ? `<span class="etiquette etiquette--discret">${echapper(m.ref)}</span>` : ""}${m === majs[0] && recente(m.date) ? `<span class="maj__nouveau">${echapper(P.t("actu.alerte.nouveau"))}</span>` : ""}</p>
          <p class="maj__titre">${echapper(P.choisir(m.texte.titre))}</p>
          <p class="maj__texte">${echapper(P.choisir(m.texte.texte))}</p>
        </li>`).join("")
      : `<li class="maj"><p class="maj__texte">${echapper(P.t("actu.alerte.majsVide"))}</p></li>`;
    const note = $('[data-veille="note"]');
    note.textContent = pub ? P.t("actu.alerte.majsVide") : P.t("actu.alerte.noteConfidentiel");
    $('[data-veille="lien"]').hidden = !pub;
    animerMajs();
  }

  // « Nouveau » : la dernière mise à jour a moins de 24 h (heure de Paris, UTC+1 en hiver)
  function recente(iso) {
    const t = Date.parse(iso + ":00+01:00");
    return Date.now() - t < 864e5 && Date.now() >= t;
  }

  // Les mises à jour arrivent une par une quand la frise entre à l'écran (une seule fois par visite)
  let anime = false;
  function animerMajs() {
    const { gsap, ScrollTrigger } = window;
    if (anime || P.reduit || !gsap || !ScrollTrigger) return;
    anime = true;
    gsap.registerPlugin(ScrollTrigger);
    const liste = $('[data-veille="majs"]');
    const items = [...liste.children];
    gsap.set(items, { autoAlpha: 0, x: -24 });
    gsap.to(items, {
      autoAlpha: 1, x: 0, duration: 0.9, ease: "expo.out", stagger: 0.14,
      scrollTrigger: { trigger: liste, start: "top 88%", once: true },
    });
    // Filet de sécurité : jamais de mise à jour cachée si le déclencheur est manqué
    setTimeout(() => { if (liste.getBoundingClientRect().top < innerHeight) gsap.to(items, { autoAlpha: 1, x: 0, duration: 0.6, overwrite: true }); }, 3000);
  }

  function rendreJournal() {
    const ordre = [...I].sort((a, b) => b.debut.localeCompare(a.debut));
    const resolus = I.filter((x) => x.statut === "resolu").length;
    $('[data-journal="resume"]').textContent = P.t("actu.journal.resume").replace("{n}", I.length).replace("{r}", resolus);
    const col = (cle) => echapper(P.t(cle));
    $('[data-journal="lignes"]').innerHTML = ordre.map((x) => `
      <tr class="incident" data-statut="${x.statut}">
        <td data-label="${col("actu.journal.col.date")}"><span class="horodatage">${temps(x.debut)}</span><span class="incident__ref">${echapper(x.id)} · ${echapper(x.ref)}</span></td>
        <th scope="row" data-label="${col("actu.journal.col.nature")}"><span class="incident__nature">${echapper(P.choisir(x.nature))}</span>
          <span class="incident__impact"><strong>${col("actu.journal.impact")}</strong> ${echapper(P.choisir(x.impact))}</span></th>
        <td data-label="${col("actu.journal.col.gravite")}"><span class="gravite gravite--${x.gravite}"><span class="gravite__barres" aria-hidden="true"><i></i><i></i><i></i></span>${col("actu.gravite." + x.gravite)}</span></td>
        <td data-label="${col("actu.journal.col.statut")}"><span class="etiquette statut statut--${x.statut}">${x.statut === "resolu" ? "" : '<span class="voyant voyant--pulse" aria-hidden="true"></span>'}${col("actu.statut." + x.statut)}</span></td>
        <td data-label="${col("actu.journal.col.resolution")}"><p class="incident__resolution">${echapper(P.choisir(x.resolution))}</p>
          <ol class="incident__suivi" aria-label="${col("actu.journal.suivi")}">${x.suivi.map((s) => `<li>${temps(s.date)} ${echapper(P.choisir(s.texte))}</li>`).join("")}</ol></td>
      </tr>`).join("");
  }

  P.surLangue(() => { rendreAlerte(); rendreJournal(); });
})();
