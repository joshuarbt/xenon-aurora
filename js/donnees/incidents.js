/* Xenon — journal de bord technique (mission EVT02-B).
   Faits repris des transmissions officielles EVT-02, EVT-04 et EVT-05 (voir MISSIONS-WEB.md).

   ▶ Ajouter un incident : copier un objet ci-dessous (le plus récent en dernier) et remplir :
     id        : identifiant court (INC-03…)
     ref       : transmission source (EVT-xx)
     debut     : date et heure de détection, "AAAA-MM-JJTHH:MM" (heure du Centre de Contrôle)
     gravite   : "faible" | "moyenne" | "haute"
     statut    : "en-cours" | "surveillance" | "resolu"   (le statut évolue : modifier cette ligne)
     nature, impact, resolution : textes { fr, en }
     suivi     : étapes horodatées { date, texte: { fr, en } } */
window.XENON_INCIDENTS = [
  {
    id: "INC-01",
    ref: "EVT-02",
    debut: "2026-12-03T11:01",
    gravite: "faible", // « Impact mission : négligeable », capteur redondant
    statut: "resolu",
    nature: { fr: "Défaillance du capteur thermique du module 3", en: "Thermal sensor failure, module 3" },
    impact: {
      fr: "Négligeable : le capteur est redondant.",
      en: "Negligible: the sensor is redundant.",
    },
    resolution: {
      fr: "Réparation prise en charge par l’équipage, dont Davis (estimée à 4 h au diagnostic). Capteur réparé.",
      en: "Repair handled by the crew, including Davis (estimated at 4 h at diagnosis). Sensor repaired.",
    },
    suivi: [
      { date: "2026-12-03T11:01", texte: { fr: "Défaillance détectée, diagnostic en cours.", en: "Failure detected, diagnosis in progress." } },
      { date: "2026-12-03T16:31", texte: { fr: "Rapport de fin de journée : capteur réparé.", en: "End-of-day report: sensor repaired." } },
    ],
  },
  {
    id: "INC-02",
    ref: "EVT-04",
    debut: "2026-12-03T15:01",
    gravite: "moyenne", // communications réduites à 10 %, équipage en sécurité (EVT-05 : « l'équipage va bien »)
    statut: "surveillance", // EVT-05 : « en décroissance, signal qui se stabilise » ; fin non encore confirmée
    nature: { fr: "Tempête solaire de classe M4", en: "Class M4 solar storm" },
    impact: {
      fr: "Communications perturbées : débit réduit à 10 %, durée estimée de 6 à 8 h. Protocole COM-DEGRAD activé.",
      en: "Communications disrupted: bandwidth down to 10%, estimated duration 6 to 8 h. COM-DEGRAD protocol activated.",
    },
    resolution: {
      fr: "Tempête en décroissance, signal qui se stabilise. Équipage en bonne santé.",
      en: "Storm decreasing, signal stabilising. Crew doing well.",
    },
    suivi: [
      { date: "2026-12-03T15:01", texte: { fr: "Tempête détectée : impact sur les communications dans 45 minutes.", en: "Storm detected: impact on communications within 45 minutes." } },
      { date: "2026-12-03T16:31", texte: { fr: "En décroissance, le signal se stabilise.", en: "Decreasing, the signal is stabilising." } },
    ],
  },
];
