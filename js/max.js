/* Xenon MAX — version « tout en relief » (toutes les pages).
   1. Tunnel d'étoiles en 3D qui s'étire avec la vitesse du défilement ; saut en hyperespace au changement de page.
   2. Cristaux 3D qui traversent l'écran et sortent vers le spectateur.
   3. Traînée lumineuse derrière le curseur.
   4. Parallaxe de profondeur : titres et fiches flottent à des distances différentes (souris + défilement).
   5. Titres inclinés par la vitesse de défilement, lettres du grand titre qui s'écartent du pointeur.
   6. Bandeaux de mots géants qui défilent en sens contraires, accélérés par le défilement.
   7. Navigation en anneau 3D : toutes les pages sur un carrousel à faire tourner.
   Désactivé avec « réduire les animations » ; bouton FX pour couper, ?max=0 dans l'adresse. */
(() => {
  "use strict";
  const R = document.documentElement;
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduit || document.querySelector("main.page.sans-effets")) return; /* page sobre (centre de crise) : aucun effet */
  const { gsap } = window;
  const P = window.XenonPage;
  const lire = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* rien */ } };
  const param = (() => { try { return new URLSearchParams(location.search).get("max"); } catch (e) { return null; } })();
  if (param === "0") ecrire("xenon-max", "0");
  if (param === "1") ecrire("xenon-max", "1");
  const actif = lire("xenon-max") !== "0";

  /* ---------- Bouton FX ---------- */
  const fx = document.createElement("button");
  fx.type = "button";
  fx.className = "max__fx";
  fx.setAttribute("aria-pressed", String(actif));
  fx.title = actif ? "Couper les effets MAX" : "Activer les effets MAX";
  fx.innerHTML = `<span aria-hidden="true">FX</span><span class="visuellement-cache">${actif ? "Effets MAX activés, couper" : "Effets MAX coupés, activer"}</span>`;
  fx.addEventListener("click", () => { ecrire("xenon-max", actif ? "0" : "1"); location.href = location.pathname + location.hash; });
  document.body.append(fx);
  if (!actif) return;
  R.classList.add("max");

  const rand = (a, b) => a + Math.random() * (b - a);
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const FIN = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const FAIBLE = (navigator.hardwareConcurrency || 8) <= 4;

  /* ---------- Toile ---------- */
  const cv = document.createElement("canvas");
  cv.className = "max__toile";
  cv.setAttribute("aria-hidden", "true");
  document.body.append(cv);
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1;
  function taille() {
    dpr = Math.min(devicePixelRatio || 1, FAIBLE ? 1 : 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + "px"; cv.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  taille();
  addEventListener("resize", taille);

  /* ---------- Étoiles ---------- */
  const etoiles = Array.from({ length: FAIBLE ? 80 : 170 }, () => ({ x: rand(-1.8, 1.8), y: rand(-1.8, 1.8), z: rand(0.03, 1), t: Math.random() }));
  const TEINTES = ["200,60,90", "230,90,110", "170,40,80", "150,70,150"];

  /* ---------- Cristaux ---------- */
  const SOMMETS = [[0, -1.8, 0], [0.6, 0, 0], [0, 0, 0.6], [-0.6, 0, 0], [0, 0, -0.6], [0, 1.1, 0]];
  const FACES = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1], [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]];
  const nouveauCristal = (loin) => {
    const cote = Math.random() < 0.5 ? -1 : 1;
    return { x: cote * rand(0.5, 2.6), y: rand(-1.6, 1.6), z: loin ? rand(4, 10) : rand(0.6, 10), rx: rand(0, 6), ry: rand(0, 6), rz: rand(-0.5, 0.5), vx: rand(-0.8, 0.8), vy: rand(-0.8, 0.8), vz: rand(-0.3, 0.3), s: rand(0.28, 0.5), teinte: Math.random() };
  };
  const cristaux = []; /* cristaux 3D retirés à la demande : remettre { length: 6 } pour les réactiver */

  /* ---------- Pointeur, défilement ---------- */
  let sx = innerWidth / 2, sy = innerHeight / 2, mx = 0, my = 0, mxl = 0, myl = 0;
  const traine = [];
  addEventListener("pointermove", (e) => {
    sx = e.clientX; sy = e.clientY;
    mx = (e.clientX / innerWidth - 0.5) * 2; my = (e.clientY / innerHeight - 0.5) * 2;
    if (FIN) { traine.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (traine.length > 28) traine.shift(); }
  }, { passive: true });
  let dernierY = scrollY, vit = 0, boost = R.classList.contains("arrivee") ? 9 : 0;
  addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (a && a.origin === location.origin && !(a.pathname === location.pathname && a.search === location.search)) boost = 14;
  }, true);
  window.XenonMax = { saut() { boost = 14; } };

  /* ---------- Éléments en profondeur ---------- */
  const PROFONDEUR = [[".page__titre", 18]];
  let flottants = [];
  const reperer = () => {
    flottants = [];
    PROFONDEUR.forEach(([sel, d]) => document.querySelectorAll(`main ${sel}`).forEach((el) => flottants.push({ el, d, ty: 0, vu: true })));
  };
  reperer();
  const vuObs = "IntersectionObserver" in window ? new IntersectionObserver((l) => l.forEach((en) => { const f = flottants.find((q) => q.el === en.target); if (f) f.vu = en.isIntersecting; }), { rootMargin: "120px" }) : null;
  flottants.forEach((f) => vuObs?.observe(f.el));
  setTimeout(() => { reperer(); flottants.forEach((f) => vuObs?.observe(f.el)); }, 1200);
  const titres = () => [...document.querySelectorAll("main .section__titre")];

  /* ---------- Bandeaux géants ---------- */
  const MOTS = ["XENON", "SECTEUR 7", "47 S", "4,7 S", "ODYSSEY IV", "AURORA", "KEPLER-452C", "NOVA"];
  const bandes = [];
  function creerBande(inverse) {
    const b = document.createElement("div");
    b.className = "max__bande";
    b.setAttribute("aria-hidden", "true");
    const ligne = MOTS.map((m) => `<span>${m}</span><i>✦</i>`).join("");
    b.innerHTML = `<div class="max__piste">${ligne}${ligne}</div>`;
    bandes.push({ el: b, piste: b.firstChild, x: 0, sens: inverse ? -1 : 1, larg: 0 });
    return b;
  }
  const main = document.querySelector("main.page");
  if (main) {
    const tete = main.querySelector(".page__tete");
    const dernier = main.querySelector(".suite") || main.lastElementChild;
    if (tete) tete.after(creerBande(false));
    if (dernier) dernier.before(creerBande(true));
    if (main.querySelectorAll(".section").length > 3) { const mid = main.querySelectorAll(".section")[Math.floor(main.querySelectorAll(".section").length / 2)]; mid?.before(creerBande(false)); }
  }
  const mesurer = () => bandes.forEach((b) => { b.larg = b.piste.scrollWidth / 2; });
  addEventListener("load", mesurer); setTimeout(mesurer, 800); addEventListener("resize", mesurer);

  /* ---------- Boucle ---------- */
  let t0 = performance.now(), cache = false;
  document.addEventListener("visibilitychange", () => { cache = document.hidden; t0 = performance.now(); if (!cache) requestAnimationFrame(boucle); });

  function rotation(v, rx, ry, rz) {
    let [x, y, z] = v;
    let c = Math.cos(ry), s = Math.sin(ry); [x, z] = [x * c + z * s, -x * s + z * c];
    c = Math.cos(rx); s = Math.sin(rx); [y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(rz); s = Math.sin(rz); [x, y] = [x * c - y * s, x * s + y * c];
    return [x, y, z];
  }

  function boucle(now) {
    if (cache) return;
    const dt = Math.min(0.05, (now - t0) / 1000);
    t0 = now;
    // Vitesse de défilement lissée
    const dy = scrollY - dernierY; dernierY = scrollY;
    vit += (dy - vit) * 0.18;
    boost *= 0.94;
    const rapide = borne(Math.abs(vit) * 0.035, 0, 3) + boost;
    const sens = vit < 0 ? -1 : 1;
    mxl += (mx - mxl) * 0.07; myl += (my - myl) * 0.07;

    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";
    const f = Math.max(W, H) * 0.55;
    const cx = W / 2 + mxl * -40, cy = H / 2 + myl * -26;

    // Étoiles : elles viennent vers nous (ou s'éloignent quand on remonte)
    for (const s of etoiles) {
      const avance = (0.035 + rapide * 0.55) * dt * (rapide > 0.05 ? sens : 1);
      const zPrec = s.z;
      s.z -= avance;
      if (s.z < 0.02 || s.z > 1.05) { s.x = rand(-1.8, 1.8); s.y = rand(-1.8, 1.8); s.z = s.z < 0.02 ? 1 : 0.03; continue; }
      const x2 = cx + (s.x / s.z) * f * 0.5, y2 = cy + (s.y / s.z) * f * 0.5;
      const zq = zPrec + (s.z - zPrec) * -Math.min(6, 1 + rapide * 5);
      const x1 = cx + (s.x / Math.max(0.02, zq)) * f * 0.5, y1 = cy + (s.y / Math.max(0.02, zq)) * f * 0.5;
      if (x2 < -50 || x2 > W + 50 || y2 < -50 || y2 > H + 50) { s.x = rand(-1.8, 1.8); s.y = rand(-1.8, 1.8); s.z = 1; continue; }
      const a = borne((1 - s.z) * 0.6, 0.04, 0.5);
      ctx.strokeStyle = `rgba(${TEINTES[(s.t * 4) | 0]},${a})`;
      ctx.lineWidth = borne(0.25 / s.z, 0.3, 1.8);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }

    // Cristaux 3D qui sortent de l'écran
    const L = [0.4, -0.6, 0.7];
    for (const c of cristaux) {
      c.z -= (0.5 + rapide * 4.5) * dt * (rapide > 0.05 ? sens : 1);
      c.x += c.vx * dt * 0.2; c.y += c.vy * dt * 0.2;
      c.rx += 0.5 * dt + rapide * 0.5 * dt; c.ry += 0.7 * dt; c.rz = Math.sin(now / 2000 + c.teinte * 9) * 0.5;
      if (c.z < 0.28) Object.assign(c, nouveauCristal(true));
      else if (c.z > 10.5) Object.assign(c, nouveauCristal(false), { z: 0.5 });
      const faces = [];
      const pts = SOMMETS.map((v) => {
        const r = rotation(v, c.rx, c.ry, c.rz);
        const X = c.x + mxl * -0.25 + r[0] * c.s * 1.9, Y = c.y + r[1] * c.s * 1.9, Z = c.z + r[2] * c.s * 1.9;
        return { X, Y, Z, px: cx + (X / Math.max(0.05, Z)) * f, py: cy + (Y / Math.max(0.05, Z)) * f };
      });
      for (const fa of FACES) {
        const [A, B, C] = fa.map((i) => pts[i]);
        if (A.Z < 0.1 || B.Z < 0.1 || C.Z < 0.1) continue;
        const ux = B.X - A.X, uy = B.Y - A.Y, uz = B.Z - A.Z, vx = C.X - A.X, vy = C.Y - A.Y, vz = C.Z - A.Z;
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const n = Math.hypot(nx, ny, nz) || 1; nx /= n; ny /= n; nz /= n;
        const ombre = 0.5 + 0.5 * Math.abs(nx * L[0] + ny * L[1] + nz * L[2]);
        faces.push({ pts: [A, B, C], z: (A.Z + B.Z + C.Z) / 3, ombre });
      }
      faces.sort((p, q) => q.z - p.z);
      const proche = borne((6 - c.z) / 5, 0.15, 1) * borne((c.z - 0.28) / 0.8, 0, 1) * 0.6; // plus il est près, plus il est visible
      for (const fa of faces) {
        ctx.beginPath();
        ctx.moveTo(fa.pts[0].px, fa.pts[0].py); ctx.lineTo(fa.pts[1].px, fa.pts[1].py); ctx.lineTo(fa.pts[2].px, fa.pts[2].py); ctx.closePath();
        ctx.fillStyle = `rgba(${(110 + fa.ombre * 90) | 0},${(15 + fa.ombre * 25) | 0},${(40 + fa.ombre * 40) | 0},${(0.1 + 0.25 * fa.ombre) * proche})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(200,60,90,${0.4 * proche})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // Traînée du curseur
    if (FIN && traine.length > 1) {
      while (traine.length && now - traine[0].t > 420) traine.shift();
      for (let i = 1; i < traine.length; i++) {
        const a = traine[i], p = traine[i - 1];
        const k = 1 - (now - a.t) / 420;
        ctx.strokeStyle = `rgba(200,60,90,${0.45 * k})`;
        ctx.lineWidth = 1 + 3 * k;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(a.x, a.y); ctx.stroke();
      }
    }

    // Parallaxe de profondeur (propriété « translate » : indépendante des transformations GSAP)
    for (const q of flottants) {
      if (!q.vu) continue;
      const r = q.el.getBoundingClientRect();
      const centre = r.top + r.height / 2 - q.ty;
      const ty = borne(((centre - H / 2) / H) * -q.d * 2.2, -q.d * 1.6, q.d * 1.6) + myl * -q.d * 0.45;
      q.ty = ty;
      q.el.style.translate = `${(mxl * -q.d * 0.7).toFixed(1)}px ${ty.toFixed(1)}px`;
    }

    // Titres de section inclinés par la vitesse
    if (false && gsap && Math.abs(vit) > 0.3) {
      const inc = borne(vit * 0.12, -9, 9);
      gsap.set(titres(), { skewY: inc, transformOrigin: "left center" });
      skewActif = true;
    } else if (gsap && skewActif) { gsap.to(titres(), { skewY: 0, duration: 0.6, ease: "power3.out", overwrite: true }); skewActif = false; }

    // Bandeaux
    for (const b of bandes) {
      if (!b.larg) continue;
      b.x += (0.6 + rapide * 14) * b.sens * (sens === -1 && rapide > 0.05 ? -1 : 1) * 60 * dt;
      const m = ((b.x % b.larg) + b.larg) % b.larg;
      b.piste.style.transform = `translate3d(${b.sens > 0 ? -m : m - b.larg}px,0,0)`;
    }

    requestAnimationFrame(boucle);
  }
  let skewActif = false;
  requestAnimationFrame(boucle);

  /* ---------- Lettres du grand titre qui s'écartent du pointeur ---------- */
  if (gsap && FIN) {
    let attente = false;
    addEventListener("pointermove", () => {
      if (attente) return;
      attente = true;
      requestAnimationFrame(() => {
        attente = false;
        document.querySelectorAll(".max__c").forEach((c) => {
          const r = c.getBoundingClientRect();
          const dx = sx - (r.left + r.width / 2), dy2 = sy - (r.top + r.height / 2);
          const d = Math.hypot(dx, dy2);
          const k = d < 170 ? 1 - d / 170 : 0;
          gsap.to(c, { x: -dx * 0.18 * k, scale: 1 + k * 0.15, rotationZ: (dx / 170) * -6 * k, duration: 0.5, ease: "power3.out", overwrite: "auto" });
        });
      });
    }, { passive: true });
  }

  /* ---------- Anneau de navigation 3D ---------- */
  const PAGES = [
    ["./", "Accueil"], ["chronologie", "Chronologie"], ["actualites", "Actualités"], ["eva", "Suivi EVA"], ["decouverte", "La découverte"],
    ["pedagogie", "Comprendre"], ["centre-de-crise", "Centre de crise"], ["tableau-de-bord", "Tableau de bord"], ["decodeur", "Le message"],
  ];
  const local = /^(localhost|127\.)/.test(location.hostname);
  const lien = (h) => (local && h !== "./" && !/\.\w+$/.test(h) ? h + ".html" : h);
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "max__nav";
  bouton.innerHTML = '<span aria-hidden="true">◎</span><span>Naviguer</span>';
  bouton.setAttribute("aria-haspopup", "dialog");
  document.body.append(bouton);

  let anneau = null, angle = 0, courantIdx = 0, glisse = null;
  const N = PAGES.length, PAS = 360 / N;
  const actuelle = () => { const f = location.pathname.split("/").pop().replace(/\.html$/, ""); const i = PAGES.findIndex(([h]) => h === f); return i < 0 ? 0 : i; };

  function appliquer(anim) {
    const ring = anneau.querySelector(".max__ring");
    ring.style.transition = anim ? "transform 0.9s cubic-bezier(.2,.8,.2,1)" : "none";
    ring.style.transform = `translateZ(calc(var(--rayon) * -1)) rotateY(${angle}deg)`;
    courantIdx = (((Math.round(-angle / PAS)) % N) + N) % N;
    anneau.querySelectorAll("a").forEach((a, i) => { a.classList.toggle("est-actif", i === courantIdx); a.tabIndex = i === courantIdx ? 0 : -1; });
    anneau.querySelector(".max__nom").textContent = PAGES[courantIdx][1];
  }
  function ouvrir() {
    if (anneau) return;
    anneau = document.createElement("div");
    anneau.className = "max__anneau";
    anneau.setAttribute("role", "dialog");
    anneau.setAttribute("aria-label", "Navigation en anneau 3D");
    anneau.innerHTML = `<button type="button" class="max__ferme" aria-label="Fermer">✕</button>
      <div class="max__scene"><div class="max__ring">${PAGES.map(([h, nom], i) => `<a href="${lien(h)}" style="--i:${i}"><b>${String(i).padStart(2, "0")}</b><span>${nom}</span></a>`).join("")}</div></div>
      <p class="max__nom" aria-live="polite"></p>
      <p class="max__aide">Glissez, utilisez la molette ou les flèches ← → · Entrée pour y aller · Échap pour fermer</p>
      <div class="max__fleches"><button type="button" data-d="-1" aria-label="Page précédente">←</button><button type="button" data-d="1" aria-label="Page suivante">→</button></div>`;
    document.body.append(anneau);
    angle = -actuelle() * PAS;
    requestAnimationFrame(() => { anneau.classList.add("est-ouvert"); appliquer(false); anneau.querySelector("a.est-actif")?.focus(); });
    boost = Math.max(boost, 6);
    document.body.classList.add("max--ouvert");

    const aller = (d) => { angle -= d * PAS; appliquer(true); };
    anneau.querySelector(".max__ferme").addEventListener("click", fermer);
    anneau.querySelectorAll(".max__fleches button").forEach((b) => b.addEventListener("click", () => aller(+b.dataset.d)));
    anneau.addEventListener("wheel", (e) => { e.preventDefault(); if (Math.abs(e.deltaY) + Math.abs(e.deltaX) > 8) { clearTimeout(ouvrir.m); if (!ouvrir.m2) { aller(Math.sign(e.deltaY || e.deltaX)); ouvrir.m2 = true; setTimeout(() => (ouvrir.m2 = false), 350); } } }, { passive: false });
    anneau.addEventListener("click", (e) => {
      const a = e.target.closest("a");
      if (!a) { if (e.target === anneau || e.target.classList.contains("max__scene")) fermer(); return; }
      if (glisse && glisse.bouge) { e.preventDefault(); return; }
      const i = +a.style.getPropertyValue("--i");
      if (i !== courantIdx) { e.preventDefault(); let d = i - courantIdx; if (d > N / 2) d -= N; if (d < -N / 2) d += N; aller(d); }
    });
    anneau.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; glisse = { x: e.clientX, a: angle, bouge: false }; });
    addEventListener("pointermove", surGlisse);
    addEventListener("pointerup", finGlisse);
    document.addEventListener("keydown", clavier);
  }
  function surGlisse(e) { if (!glisse) return; const dx = e.clientX - glisse.x; if (Math.abs(dx) > 4) glisse.bouge = true; if (glisse.bouge) { angle = glisse.a + dx * 0.25; appliquer(false); } }
  function finGlisse() { if (!glisse) return; if (glisse.bouge) { angle = Math.round(angle / PAS) * PAS; appliquer(true); setTimeout(() => (glisse = null), 0); } else glisse = null; }
  function clavier(e) {
    if (!anneau) return;
    if (e.key === "Escape") fermer();
    if (e.key === "ArrowRight") { angle -= PAS; appliquer(true); anneau.querySelector("a.est-actif")?.focus(); e.preventDefault(); }
    if (e.key === "ArrowLeft") { angle += PAS; appliquer(true); anneau.querySelector("a.est-actif")?.focus(); e.preventDefault(); }
  }
  function fermer() {
    if (!anneau) return;
    removeEventListener("pointermove", surGlisse); removeEventListener("pointerup", finGlisse); document.removeEventListener("keydown", clavier);
    const a = anneau; anneau = null; glisse = null;
    a.classList.remove("est-ouvert"); document.body.classList.remove("max--ouvert");
    setTimeout(() => a.remove(), 500);
    bouton.focus();
  }
  bouton.addEventListener("click", ouvrir);
})();
