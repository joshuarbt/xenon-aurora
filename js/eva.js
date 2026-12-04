/* Xenon — page « Suivi de l'EVA » (missions EVT08-C et EVT08-D).
   Rendu à partir de js/donnees/eva.js : statut, carte (tracé, points d'intérêt, position des astronautes),
   panneau de détail, fil des transmissions, données publiées au fil de l'eau.
   Cliquer une étape du fil sélectionne son point sur la carte ; cliquer un point sélectionne sa dernière étape. */
(() => {
  "use strict";
  const D = window.XENON_EVA;
  const P = window.XenonPage;
  if (!D || !P) return;
  const { t, choisir } = P;
  const $ = (id) => document.getElementById(id);
  const LARGEUR = 1000, HAUTEUR = 640;

  const pointParId = Object.fromEntries(D.points.map((p) => [p.id, p]));
  const etapeParId = Object.fromEntries(D.etapes.map((e) => [e.id, e]));
  const derniereEtape = D.etapes[D.etapes.length - 1];
  const etapesDuPoint = (id) => D.etapes.filter((e) => e.point === id);

  let selPoint = D.position;
  let selEtape = etapesDuPoint(D.position).pop()?.id || derniereEtape.id;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const horo = (e) => `${e.date} · ${e.heure} · ${e.source}`;

  /* ---------- Tracé du parcours (courbe lissée entre les points) ---------- */
  function tracer() {
    const pts = D.points.filter((p) => p.trace);
    if (pts.length < 2) return;
    let d = `M${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const mx = (a.x + b.x) / 2;
      d += ` C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
    }
    $("eva-trace").setAttribute("d", d);
    $("eva-trace-fond").setAttribute("d", d);
    const trace = $("eva-trace");
    const long = trace.getTotalLength();
    trace.style.setProperty("--long", long.toFixed(0));
  }

  /* ---------- Points d'intérêt (boutons positionnés en %) ---------- */
  function rendrePoints() {
    $("eva-points").innerHTML = D.points.map((p) => `
      <button type="button" class="eva-point eva-point--${p.type}" data-point="${p.id}"
        style="left:${(p.x / LARGEUR) * 100}%;top:${(p.y / HAUTEUR) * 100}%"
        aria-pressed="${p.id === selPoint}" aria-controls="eva-detail">
        <span class="eva-point__pastille" aria-hidden="true"></span>
        <span class="eva-point__nom">${esc(choisir(p.nom))}</span>
        <span class="visuellement-cache"> — ${esc(t("eva.type." + p.type))}</span>
      </button>`).join("");
    const ici = pointParId[D.position];
    if (ici) {
      $("eva-ici").style.left = `${(ici.x / LARGEUR) * 100}%`;
      $("eva-ici").style.top = `${(ici.y / HAUTEUR) * 100}%`;
    }
  }

  /* ---------- Panneau de détail ---------- */
  function rendreDetail() {
    const p = pointParId[selPoint];
    if (!p) return;
    const liees = etapesDuPoint(p.id).slice().reverse();
    $("eva-detail").innerHTML = `
      <div class="eva-detail__etiquettes">
        <span class="etiquette eva-etiquette--${p.type}">${esc(t("eva.type." + p.type))}</span>
        ${p.id === D.position ? `<span class="etiquette etiquette--rouge"><span class="voyant voyant--pulse" aria-hidden="true"></span>${esc(t("eva.detail.ici"))}</span>` : ""}
      </div>
      <h3>${esc(choisir(p.nom))}</h3>
      <p>${esc(choisir(p.texte))}</p>
      ${liees.length ? `<h4 class="eva-detail__sous">${esc(t("eva.detail.etapes"))}</h4>
      <ul class="eva-detail__liste">${liees.map((e) => `<li><button type="button" class="eva-lien-etape" data-etape="${e.id}" aria-current="${e.id === selEtape}"><span class="horodatage">${esc(horo(e))}</span><span>${esc(choisir(e.titre))}</span></button></li>`).join("")}</ul>` : ""}`;
  }

  /* ---------- Fil des transmissions (le plus récent en haut) ---------- */
  function rendreFil() {
    const liste = D.etapes.slice().reverse();
    $("eva-fil").innerHTML = liste.map((e, i) => {
      const suivante = liste[i + 1];
      const meme = suivante && suivante.source === e.source;
      const p = pointParId[e.point];
      return `<li class="eva-fil__item${e.id === selEtape ? " est-choisi" : ""}${meme ? " eva-fil__item--meme" : ""}">
        <button type="button" class="eva-fil__etape" data-etape="${e.id}" aria-current="${e.id === selEtape}">
          <span class="horodatage">${esc(horo(e))}</span>
          <span class="eva-fil__titre">${esc(choisir(e.titre))}</span>
          <span class="eva-fil__texte">${esc(choisir(e.texte))}</span>
          <span class="eva-fil__lieu">${p ? `<span class="eva-fil__pastille eva-point--${p.type}" aria-hidden="true"></span>${esc(choisir(p.nom))} · ` : ""}<span class="eva-fil__voir">${esc(t("eva.fil.voir"))}</span></span>
        </button>
      </li>`;
    }).join("");
  }

  /* ---------- Statut et données ---------- */
  function rendreStatut() {
    const enCours = D.statut === "en-cours";
    $("eva-etat").innerHTML = `<span class="etiquette ${enCours ? "etiquette--rouge" : "etiquette--plein"}">${enCours ? '<span class="voyant voyant--pulse" aria-hidden="true"></span>' : ""}${esc(t(enCours ? "eva.statut.encours" : "eva.statut.terminee"))}</span>`;
    $("eva-equipe").textContent = D.equipe.join(" · ");
    $("eva-derniere").innerHTML = `${esc(derniereEtape.heure)} <small>${esc(derniereEtape.date)} · ${esc(derniereEtape.source)}</small>`;
    $("eva-position").textContent = choisir(pointParId[D.position]?.nom);
  }
  function rendreMesures() {
    const ordre = D.etapes.map((e) => e.id);
    const connues = D.donnees.filter((d) => ordre.includes(d.depuis));
    $("eva-mesures").innerHTML = connues.map((d) => {
      const e = etapeParId[d.depuis];
      return `<div class="donnee"><dt>${esc(choisir(d.libelle))}</dt><dd>${esc(choisir(d.valeur))}</dd>
        <dd class="eva-mesures__depuis horodatage">${esc(t("eva.donnees.depuis"))} ${esc(e.date)} · ${esc(e.heure)}</dd></div>`;
    }).join("");
  }

  /* ---------- Sélection synchronisée carte ⇄ fil ---------- */
  function choisirPoint(id, depuisEtape) {
    selPoint = id;
    if (!depuisEtape) selEtape = etapesDuPoint(id).pop()?.id || selEtape;
    document.querySelectorAll(".eva-point").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.point === selPoint)));
    document.querySelectorAll(".eva-fil__item").forEach((li) => {
      const b = li.querySelector("[data-etape]");
      const ok = b.dataset.etape === selEtape;
      li.classList.toggle("est-choisi", ok);
      b.setAttribute("aria-current", String(ok));
    });
    rendreDetail();
  }
  document.addEventListener("click", (e) => {
    const bp = e.target.closest(".eva-point");
    if (bp) { choisirPoint(bp.dataset.point); return; }
    const be = e.target.closest("[data-etape]");
    if (be) {
      const etape = etapeParId[be.dataset.etape];
      selEtape = etape.id;
      choisirPoint(etape.point, true);
      // Depuis le fil, on ramène la carte à l'écran pour voir le point mis en évidence
      if (be.classList.contains("eva-fil__etape")) {
        const carte = document.querySelector(".eva-plan");
        const r = carte.getBoundingClientRect();
        if (r.bottom < 80 || r.top > innerHeight - 80) carte.scrollIntoView({ behavior: P.reduit ? "auto" : "smooth", block: "center" });
        document.querySelector(`.eva-point[data-point="${etape.point}"]`)?.classList.add("eva-point--eclair");
        setTimeout(() => document.querySelector(".eva-point--eclair")?.classList.remove("eva-point--eclair"), 1200);
      }
    }
  });
  // Flèches gauche / droite entre les points de la carte
  $("eva-points").addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
    const boutons = [...document.querySelectorAll(".eva-point")];
    const i = boutons.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const n = boutons[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : boutons.length - 1)) % boutons.length];
    n.focus();
    choisirPoint(n.dataset.point);
  });

  function tout() {
    rendreStatut();
    rendrePoints();
    rendreDetail();
    rendreFil();
    rendreMesures();
  }
  tracer();
  P.surLangue(tout);
  // Le tracé se dessine quand la carte entre à l'écran
  const plan = document.querySelector(".eva-plan");
  if ("IntersectionObserver" in window && !P.reduit) {
    const obs = new IntersectionObserver((entrees) => {
      if (entrees.some((x) => x.isIntersecting)) { plan.classList.add("est-visible"); obs.disconnect(); }
    }, { threshold: 0.35 });
    obs.observe(plan);
  } else plan.classList.add("est-visible");
})();
