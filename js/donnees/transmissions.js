/* Xenon — transmissions officielles de l'Odyssey IV (page Chronologie).
   Pour ajouter une transmission : copier un bloc { … } à la fin de la liste et le remplir.
   - code : identifiant officiel (EVT-11…)
   - quand : date et heure au format AAAA-MM-JJTHH:MM (heure du Centre de Contrôle)
   - categorie : "decouverte", "information", "emotion", "alerte", "respiration" ou "mystere"
   - titre, resume : textes courts en français (fr) et en anglais (en) ; résumer, ne pas recopier
   - lien (facultatif) : page du site qui approfondit, et clé de traduction de son libellé (nav.*)
   Protocole NOVA : vocabulaire prudent (structure d'origine inconnue, phénomène naturel inexpliqué…). */
window.XENON_TRANSMISSIONS = [
  {
    code: "EVT-01", quand: "2026-12-03T09:45", categorie: "decouverte",
    titre: { fr: "Premier contact visuel", en: "First visual contact" },
    resume: {
      fr: "Premier survol à basse altitude de la zone Alpha. Les premières images arrivent : la vallée d’Aurelia apparaît immense, avec des formations rocheuses stratifiées.",
      en: "First low-altitude flyover of zone Alpha. The first images come in: the Aurelia valley looks immense, with layered rock formations.",
    },
    lien: { href: "galerie", cle: "nav.galerie" },
  },
  {
    code: "EVT-02", quand: "2026-12-03T11:01", categorie: "information",
    titre: { fr: "Incident technique mineur", en: "Minor technical incident" },
    resume: {
      fr: "Défaillance d’un capteur thermique du module 3. Capteur redondant, impact négligeable sur la mission ; réparation estimée à 4 h.",
      en: "Failure of a thermal sensor in module 3. Redundant sensor, negligible impact on the mission; repair estimated at 4 hours.",
    },
    lien: { href: "actualites#journal", cle: "nav.journal" },
  },
  {
    code: "EVT-03", quand: "2026-12-03T13:01", categorie: "emotion",
    titre: { fr: "Message personnel viral", en: "Viral personal message" },
    resume: {
      fr: "Le Dr Silva adresse un message à ses parents, deux ans après son départ. Diffusé sur les réseaux sociaux, il suscite une forte émotion.",
      en: "Dr Silva sends a message to her parents, two years after leaving home. Shared on social media, it moves a great many people.",
    },
  },
  {
    code: "EVT-04", quand: "2026-12-03T15:01", categorie: "alerte",
    titre: { fr: "Tempête solaire", en: "Solar storm" },
    resume: {
      fr: "Tempête solaire de classe M4 : débit des communications réduit à 10 %, pour une durée estimée de 6 à 8 h. Protocole COM-DEGRAD activé.",
      en: "Class M4 solar storm: communication bandwidth down to 10%, for an estimated 6 to 8 hours. COM-DEGRAD protocol activated.",
    },
    lien: { href: "actualites#journal", cle: "nav.journal" },
  },
  {
    code: "EVT-05", quand: "2026-12-03T16:31", categorie: "respiration",
    titre: { fr: "Rapport de fin de journée", en: "End-of-day report" },
    resume: {
      fr: "La tempête décroît et le signal se stabilise. L’équipage va bien, le capteur est réparé. Une première EVA de reconnaissance est prévue sur le site Delta.",
      en: "The storm is easing and the signal is stabilising. The crew is well and the sensor is repaired. A first reconnaissance EVA is planned at site Delta.",
    },
  },
  {
    code: "EVT-06", quand: "2026-12-03T18:31", categorie: "mystere",
    titre: { fr: "Signal anormal", en: "Anomalous signal" },
    resume: {
      fr: "Détection automatique d’un signal électromagnétique anormal venant du secteur 7 de la vallée d’Aurelia : 3 min 42 s, fréquence non répertoriée.",
      en: "Automatic detection of an anomalous electromagnetic signal from sector 7 of the Aurelia valley: 3 min 42 s, unlisted frequency.",
    },
    lien: { href: "actualites#alerte", cle: "nav.alerte" },
  },
  {
    code: "EVT-07", quand: "2026-12-03T19:46", categorie: "mystere",
    titre: { fr: "Briefing confidentiel", en: "Confidential briefing" },
    resume: {
      fr: "Le signal ne correspond à rien de connu. Le Dr Patel demande une EVA d’investigation d’urgence ; la commandante Ripley évalue les risques.",
      en: "The signal matches nothing known. Dr Patel requests an urgent investigation EVA; Commander Ripley assesses the risks.",
    },
    lien: { href: "actualites#alerte", cle: "nav.alerte" },
  },
  {
    code: "EVT-08", quand: "2026-12-03T22:01", categorie: "information",
    titre: { fr: "EVA en direct dans le secteur 7", en: "Live EVA in sector 7" },
    resume: {
      fr: "Laurent et Wong approchent du secteur 7 et repèrent une formation cristalline translucide d’environ 3 m, qui pulse faiblement et régulièrement.",
      en: "Laurent and Wong approach sector 7 and spot a translucent crystalline formation about 3 m tall, pulsing faintly and regularly.",
    },
    lien: { href: "eva", cle: "nav.eva" },
  },
  {
    code: "EVT-09", quand: "2026-12-04T00:01", categorie: "information",
    titre: { fr: "Découverte confirmée", en: "Discovery confirmed" },
    resume: {
      fr: "Structure cristalline bioluminescente de 3,2 m, au cycle lumineux de 47 s : c’est elle qui émettait le signal. Le protocole NOVA encadre désormais la communication.",
      en: "A 3.2 m bioluminescent crystalline structure with a 47-second light cycle: it was the source of the signal. The NOVA protocol now governs all communication.",
    },
    lien: { href: "decouverte", cle: "nav.decouverte" },
  },
  {
    code: "EVT-10", quand: "2026-12-04T02:01", categorie: "information",
    titre: { fr: "Manipulation et désinformation", en: "Manipulation and disinformation" },
    resume: {
      fr: "Le hashtag #AuroraAlien propage une rumeur infondée, reprise par plusieurs médias. L’équipage appelle à rester factuel et intègre.",
      en: "The hashtag #AuroraAlien spreads an unfounded rumour, picked up by several media outlets. The crew calls for everyone to stay factual and honest.",
    },
    lien: { href: "pedagogie#verification", cle: "nav.verif" },
  },
];
