/* Xenon — page « Tableau de bord » (mission EVT12-A).
   Chiffres clés (transmissions officielles), frise filtrable (js/donnees/transmissions.json via js/direct.js)
   et plan du secteur 7 (points de js/donnees/eva.js). Éléments dynamiques : compteur de durée en direct,
   chiffres qui montent à l'affichage, filtre par catégorie, points cliquables.
   Aucun chiffre n'est inventé : « distance » et « jours en orbite » ne figurent dans aucune transmission, ils sont donc absents. */
(() => {
  "use strict";
  const P = window.XenonPage;
  const E = window.XENON_EVA;
  if (!P) return;
  const { t, choisir } = P;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const NB = " ";
  const lisible = (iso) => { const [d, h] = iso.split("T"); const [, m, j] = d.split("-"); return `${j}/${m}${NB}·${NB}${h}`; };
  const instant = (iso) => Date.parse(iso + ":00+01:00"); // décembre : heure de Paris = UTC+1
  const DEBUT = "2026-12-03T09:45";
  const CATEGORIES = ["decouverte", "information", "emotion", "alerte", "respiration", "mystere", "conclusion"];
  const catNom = (c) => (window.XENON_TEXTES[document.documentElement.lang] || window.XENON_TEXTES.fr)["chrono.cat." + c] || c;

  let visibles = [];
  let filtre = "toutes";
  let dejaAnime = false;

  /* ---------- Chiffres clés ---------- */
  const CHIFFRES = [
    { id: "transmissions", val: () => visibles.length || 0, aff: (v) => String(v) },
    { id: "duree", val: () => dureeMinutes(), aff: (v) => `${Math.floor(v / 60)}${NB}${t("bord.duree.h")} ${String(v % 60).padStart(2, "0")}${NB}${t("bord.duree.min")}` },
    { id: "equipage", val: () => 6, aff: (v) => String(v) },
    { id: "signal", val: () => 222, aff: () => `3${NB}min 42${NB}s` },
    { id: "hauteur", val: () => 3.2, aff: () => `3,2${NB}m` },
    { id: "cycle", val: () => 4.7, aff: () => `4,7${NB}s` },
  ];
  function dureeMinutes() {
    const fin = visibles.find((d) => d.code === "EVT-14");
    const jusque = fin ? instant(fin.quand) : Date.now();
    return Math.max(0, Math.round((jusque - instant(DEBUT)) / 60000));
  }
  function rendreChiffres(animer) {
    CHIFFRES.forEach((c) => {
      const el = $("chiffre-" + c.id);
      if (!el) return;
      el.querySelector("dt").textContent = t("bord.c." + c.id);
      el.querySelector(".donnee__sous").textContent = t("bord.c." + c.id + ".sub");
      const dd = el.querySelector("dd:not(.donnee__sous)");
      const v = c.val();
      if (animer && !P.reduit && typeof v === "number" && ["transmissions", "equipage"].includes(c.id)) {
        const t0 = performance.now();
        const pas = () => { const p = Math.min(1, (performance.now() - t0) / 900); dd.textContent = c.aff(Math.round(v * p)); if (p < 1) requestAnimationFrame(pas); };
        pas();
      } else dd.textContent = c.aff(v);
    });
  }

  /* ---------- Frise filtrable ---------- */
  function rendreFiltres() {
    const cats = ["toutes", ...CATEGORIES.filter((c) => visibles.some((d) => d.categorie === c))];
    $("bord-filtres").innerHTML = cats.map((c) => `<button type="button" class="bouton filtre" data-filtre="${c}" aria-pressed="${c === filtre}">${c === "toutes" ? esc(t("bord.frise.toutes")) : esc(catNom(c))}</button>`).join("");
  }
  function rendreFrise() {
    const liste = visibles.filter((d) => filtre === "toutes" || d.categorie === filtre);
    $("bord-frise").innerHTML = liste.length ? liste.map((d) => `
      <li class="etape cat--${esc(d.categorie)}">
        <p class="horodatage">${esc(lisible(d.quand))} · ${esc(d.code)} · ${esc(catNom(d.categorie))}</p>
        <h3>${esc(choisir(d.titre))}</h3>
        <p>${esc(choisir(d.resume))}</p>
      </li>`).join("") : `<li class="etape etape--vide">${esc(t("bord.frise.vide"))}</li>`;
    $("bord-compte").textContent = t("bord.frise.compte").replace("{n}", liste.length);
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("#bord-filtres [data-filtre]");
    if (b) { filtre = b.dataset.filtre; rendreFiltres(); rendreFrise(); $("bord-filtres").querySelector(`[data-filtre="${filtre}"]`)?.focus(); }
  });

  /* ---------- Plan du secteur 7 ---------- */
  const L = 1000, H = 640;
  let selPoint = null;
  function tracer() {
    const pts = E.points.filter((p) => p.trace);
    if (pts.length < 2) return;
    let d = `M${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], mx = (a.x + b.x) / 2; d += ` C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`; }
    $("bord-trace").setAttribute("d", d);
    $("bord-trace-fond").setAttribute("d", d);
  }
  function rendrePoints() {
    $("bord-points").innerHTML = E.points.map((p) => `
      <button type="button" class="eva-point eva-point--${p.type}" data-point="${p.id}" style="left:${(p.x / L) * 100}%;top:${(p.y / H) * 100}%" aria-pressed="${p.id === selPoint}" aria-controls="bord-detail">
        <span class="eva-point__pastille" aria-hidden="true"></span>
        <span class="eva-point__nom">${esc(choisir(p.nom))}</span>
        <span class="visuellement-cache"> — ${esc(t("bord.type." + p.type))}</span>
      </button>`).join("");
    const ici = E.points.find((p) => p.id === E.position);
    if (ici) { $("bord-ici").style.left = `${(ici.x / L) * 100}%`; $("bord-ici").style.top = `${(ici.y / H) * 100}%`; }
  }
  function rendreDetail() {
    const p = E.points.find((q) => q.id === selPoint);
    $("bord-detail").innerHTML = p ? `
      <div class="eva-detail__etiquettes"><span class="etiquette">${esc(t("bord.type." + p.type))}</span>${p.id === E.position ? `<span class="etiquette etiquette--rouge">${esc(t("bord.carte.ici"))}</span>` : ""}</div>
      <h3>${esc(choisir(p.nom))}</h3>
      <p>${esc(choisir(p.texte))}</p>
      <a class="lien-fleche" href="eva">${esc(t("bord.carte.eva"))}</a>` : `<p>${esc(t("bord.carte.intro"))}</p>`;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("#bord-points .eva-point");
    if (!b) return;
    selPoint = b.dataset.point;
    document.querySelectorAll("#bord-points .eva-point").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.point === selPoint)));
    rendreDetail();
  });

  /* ---------- Démarrage ---------- */
  function toutRendre() {
    rendreChiffres(!dejaAnime);
    rendreFiltres(); rendreFrise();
    if (E) { rendrePoints(); rendreDetail(); }
  }
  if (E) tracer();
  P.surLangue(() => { if (visibles.length) toutRendre(); else { rendreChiffres(false); if (E) { rendrePoints(); rendreDetail(); } } });
  if (window.XenonDirect) window.XenonDirect.surMaj((liste) => { visibles = liste; toutRendre(); dejaAnime = true; });
  setInterval(() => rendreChiffres(false), 30000);
})();
