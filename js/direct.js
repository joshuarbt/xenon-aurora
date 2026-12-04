/* Xenon — « En direct » : mise à jour automatique des transmissions, sur toutes les pages.
   Source unique : js/donnees/transmissions.json (ajouter un bloc, republier : c'est tout).
   - Le flux est relu toutes les 60 s, sans recharger la page.
   - Une transmission datée dans le futur reste cachée et apparaît d'elle-même à son heure
     (heure de Paris) : on peut préparer les prochaines à l'avance.
   - Pastille en bas à gauche : dernière transmission et temps écoulé. Un clic ouvre le fil des
     dernières transmissions ; les nouvelles sont signalées (point rouge + annonce lecteur d'écran).
   - Les autres scripts s'abonnent avec XenonDirect.surMaj(fn) (ex. la Chronologie). */
(() => {
  "use strict";
  const SOURCE = new URL("donnees/transmissions.json", document.currentScript.src).href;
  const RACINE_SITE = new URL("../", document.currentScript.src).href;
  const INTERVALLE = 60000;
  const racine = document.documentElement;
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const TXT = {
    fr: {
      direct: "En direct", ouvrir: "Ouvrir le fil des transmissions", fermer: "Fermer",
      titre: "Dernières transmissions", tout: "Toute la chronologie", nouveau: "Nouveau",
      annonce: "Nouvelle transmission : ", maj: "Mis à jour automatiquement",
      cat: { decouverte: "Découverte", information: "Information", emotion: "Émotion", alerte: "Alerte", respiration: "Respiration", mystere: "Mystère" },
    },
    en: {
      direct: "Live", ouvrir: "Open the transmission feed", fermer: "Close",
      titre: "Latest transmissions", tout: "Full timeline", nouveau: "New",
      annonce: "New transmission: ", maj: "Updated automatically",
      cat: { decouverte: "Discovery", information: "Information", emotion: "Emotion", alerte: "Alert", respiration: "Breather", mystere: "Mystery" },
    },
  };
  const langue = () => (racine.lang === "en" ? "en" : "fr");
  const t = (k) => TXT[langue()][k];
  const choisir = (o) => (o && typeof o === "object" ? o[langue()] ?? o.fr : o) || "";
  const echapper = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // « 2026-12-04T02:01 » = heure de Paris (UTC+1 en décembre, UTC+2 en été)
  function instant(iso) {
    const ete = Number(iso.slice(5, 7)) >= 4 && Number(iso.slice(5, 7)) <= 10;
    return Date.parse(iso + (ete ? ":00+02:00" : ":00+01:00"));
  }
  function depuis(iso) {
    const min = Math.max(0, Math.round((Date.now() - instant(iso)) / 60000));
    const rtf = new Intl.RelativeTimeFormat(langue(), { numeric: "auto", style: "short" });
    if (min < 60) return rtf.format(-min, "minute");
    if (min < 60 * 48) return rtf.format(-Math.floor(min / 60), "hour");
    return rtf.format(-Math.floor(min / 1440), "day");
  }
  const lisible = (iso) => { const [d, h] = iso.split("T"); const [, m, j] = d.split("-"); return `${j}/${m} · ${h}`; };

  /* ---------- Données ---------- */
  let tout = [];      // flux complet, tel que publié
  let visibles = [];  // transmissions dont l'heure est passée, de la plus récente à la plus ancienne
  const abonnes = [];
  let vu = null;
  try { vu = localStorage.getItem("xenon-direct-vu"); } catch (e) { /* rien */ }

  function calculer() {
    const maintenant = Date.now();
    const avant = visibles.map((d) => d.code).join();
    visibles = tout.filter((d) => d && d.code && d.quand && instant(d.quand) <= maintenant)
      .sort((a, b) => b.quand.localeCompare(a.quand));
    if (visibles.map((d) => d.code).join() === avant) return false;
    abonnes.forEach((fn) => fn(visibles.slice().reverse()));
    return true;
  }

  async function charger() {
    try {
      const r = await fetch(SOURCE + "?t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) return;
      tout = await r.json();
    } catch (e) { return; }
    const premier = !visibles.length;
    if (calculer()) majInterface(!premier);
  }

  window.XenonDirect = {
    // fn reçoit les transmissions visibles, de la plus ancienne à la plus récente
    surMaj(fn) { abonnes.push(fn); if (visibles.length) fn(visibles.slice().reverse()); },
    estNouvelle: (code) => !!vu && nouvelles().some((d) => d.code === code),
  };

  /* ---------- Interface ---------- */
  const boite = document.createElement("div");
  boite.className = "direct";
  boite.innerHTML = `
    <button type="button" class="direct__pastille" aria-expanded="false" aria-controls="direct-fil">
      <span class="direct__voyant" aria-hidden="true"></span>
      <span class="direct__libelle"></span>
      <span class="direct__resume"></span>
    </button>
    <section class="direct__fil" id="direct-fil" hidden aria-labelledby="direct-titre">
      <header class="direct__tete">
        <h2 id="direct-titre" class="direct__titre"></h2>
        <button type="button" class="direct__fermer"><span aria-hidden="true">×</span><span class="visuellement-cache"></span></button>
      </header>
      <ol class="direct__liste"></ol>
      <footer class="direct__pied"><span class="direct__maj"></span><a class="direct__tout" href="${RACINE_SITE}chronologie"></a></footer>
    </section>
    <p class="visuellement-cache direct__annonce" role="status" aria-live="polite"></p>`;
  const pastille = boite.querySelector(".direct__pastille");
  const fil = boite.querySelector(".direct__fil");
  const liste = boite.querySelector(".direct__liste");
  const annonce = boite.querySelector(".direct__annonce");

  const nouvelles = () => {
    if (!vu) return [];
    const i = visibles.findIndex((d) => d.code === vu);
    return i === -1 ? [] : visibles.slice(0, i);
  };

  function majInterface(arrivee) {
    if (!visibles.length) return;
    const derniere = visibles[0];
    if (!vu) { vu = derniere.code; memoriser(); }  // première visite : rien n'est « nouveau »
    const n = nouvelles();
    boite.classList.toggle("a-du-nouveau", n.length > 0);
    boite.querySelector(".direct__libelle").textContent = t("direct");
    boite.querySelector(".direct__resume").textContent = `${derniere.code} · ${depuis(derniere.quand)}`;
    pastille.setAttribute("aria-label", `${t("direct")} : ${derniere.code}, ${choisir(derniere.titre)}, ${depuis(derniere.quand)}. ${t("ouvrir")}`);
    boite.querySelector(".direct__titre").textContent = t("titre");
    boite.querySelector(".direct__fermer .visuellement-cache").textContent = t("fermer");
    boite.querySelector(".direct__maj").textContent = t("maj");
    boite.querySelector(".direct__tout").textContent = t("tout");
    liste.innerHTML = visibles.slice(0, 5).map((d) => {
      const neuf = n.some((x) => x.code === d.code);
      return `<li class="direct__item${neuf ? " est-nouveau" : ""}">
        <a href="${RACINE_SITE}chronologie#${d.code.toLowerCase()}">
          <span class="direct__meta">${neuf ? `<span class="direct__neuf">${t("nouveau")}</span>` : ""}<span>${echapper(t("cat")[d.categorie] || "")}</span><time datetime="${d.quand}">${d.code} · ${lisible(d.quand)}</time></span>
          <strong>${echapper(choisir(d.titre))}</strong>
          <span class="direct__texte">${echapper(choisir(d.resume))}</span>
        </a></li>`;
    }).join("");
    if (arrivee && n.length) {
      annonce.textContent = t("annonce") + choisir(derniere.titre);
      if (!reduit) { boite.classList.remove("vient-darriver"); void boite.offsetWidth; boite.classList.add("vient-darriver"); }
    }
  }
  function memoriser() { try { localStorage.setItem("xenon-direct-vu", vu); } catch (e) { /* rien */ } }

  function ouvrir(oui) {
    fil.hidden = !oui;
    pastille.setAttribute("aria-expanded", String(oui));
    boite.classList.toggle("est-ouvert", oui);
    if (oui) {
      boite.querySelector(".direct__fermer").focus();
    } else if (visibles.length && vu !== visibles[0].code) {
      // Fermer le fil = tout est lu
      vu = visibles[0].code; memoriser(); majInterface(false);
    }
  }
  pastille.addEventListener("click", () => ouvrir(fil.hidden));
  boite.querySelector(".direct__fermer").addEventListener("click", () => { ouvrir(false); pastille.focus(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !fil.hidden) { ouvrir(false); pastille.focus(); } });
  document.addEventListener("click", (e) => { if (!fil.hidden && !boite.contains(e.target)) ouvrir(false); });

  // Langue : main.js et page.js changent <html lang>
  new MutationObserver(() => majInterface(false)).observe(racine, { attributes: true, attributeFilter: ["lang"] });

  document.body.append(boite);
  charger();
  setInterval(charger, INTERVALLE);
  // Temps écoulé et transmissions programmées : recalcul chaque 30 s, sans réseau
  setInterval(() => { if (calculer()) majInterface(true); else majInterface(false); }, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) charger(); });
})();
