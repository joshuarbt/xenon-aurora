/* Xenon — système de veille / alerte « signal anormal » (mission EVT06-C).
   Faits repris des transmissions officielles EVT-06 à EVT-09 (voir MISSIONS-WEB.md).
   Vocabulaire du protocole NOVA : jamais « vie, extraterrestre, alien, organisme, créature ».

   ▶ UN SEUL RÉGLAGE pour passer de « confidentiel » à « public » : la ligne `etat` ci-dessous.
     - "confidentiel" : le site annonce seulement qu'un signal anormal est détecté, détails caviardés ;
     - "public"       : toutes les informations et mises à jour sont affichées.
     Pour une démonstration, l'adresse peut forcer l'état : actualites?signal=confidentiel (ou =public).

   ▶ Ajouter une mise à jour : copier un objet de `majs` (le plus récent en dernier).
     `public`       : texte affiché en mode public ;
     `confidentiel` : texte affiché en mode confidentiel (omettre la clé pour masquer la mise à jour). */
window.XENON_ALERTES = {
  etat: "public",

  signal: {
    detection: "2026-12-03T18:31",
    source: { fr: "Vallée d’Aurelia, secteur 7", en: "Aurelia Valley, sector 7" },
    duree: { fr: "3 min 42 s", en: "3 min 42 s" },
    frequence: { fr: "Non répertoriée", en: "Not catalogued" },
    // Origine : affichée uniquement en mode public
    origine: {
      fr: "Structure cristalline d’origine inconnue (protocole NOVA)",
      en: "Crystalline structure of unknown origin (NOVA protocol)",
    },
  },

  majs: [
    {
      date: "2026-12-03T18:31",
      ref: "EVT-06",
      public: {
        titre: { fr: "Détection automatique", en: "Automatic detection" },
        texte: {
          fr: "Signal électromagnétique anormal détecté. Source : vallée d’Aurelia, secteur 7. Durée : 3 min 42 s. Fréquence non répertoriée dans les bases de données connues. Équipage informé.",
          en: "Anomalous electromagnetic signal detected. Source: Aurelia Valley, sector 7. Duration: 3 min 42 s. Frequency not listed in any known database. Crew informed.",
        },
      },
      confidentiel: {
        titre: { fr: "Détection automatique", en: "Automatic detection" },
        texte: {
          fr: "Un signal anormal a été détecté. Analyse en cours.",
          en: "An anomalous signal has been detected. Analysis in progress.",
        },
      },
    },
    {
      date: "2026-12-03T19:46",
      ref: "EVT-07",
      public: {
        titre: { fr: "Briefing", en: "Briefing" },
        texte: {
          fr: "Aucune correspondance dans nos bases. Pour l’équipage, la fréquence est trop régulière pour être du bruit. Le Dr Patel demande une EVA d’investigation ; la commandante Ripley évalue les risques.",
          en: "No match in our databases. According to the crew, the frequency is too regular to be noise. Dr Patel requests an investigation EVA; Commander Ripley is assessing the risks.",
        },
      },
      confidentiel: {
        titre: { fr: "Briefing interne", en: "Internal briefing" },
        texte: { fr: "Diffusion restreinte.", en: "Restricted distribution." },
      },
    },
    {
      date: "2026-12-03T22:01",
      ref: "EVT-08",
      public: {
        titre: { fr: "EVA dans le secteur 7", en: "EVA in sector 7" },
        texte: {
          fr: "Laurent et Wong approchent du secteur 7. À 200 mètres : une formation cristalline translucide, haute d’environ 3 mètres, qui pulse faiblement et de manière régulière.",
          en: "Laurent and Wong approach sector 7. 200 metres away: a translucent crystalline formation, about 3 metres high, pulsing faintly and regularly.",
        },
      },
    },
    {
      date: "2026-12-04T00:01",
      ref: "EVT-09",
      public: {
        titre: { fr: "Découverte confirmée", en: "Discovery confirmed" },
        texte: {
          fr: "Structure cristalline bioluminescente de 3,2 mètres, qui émet de la lumière selon un cycle de 47 secondes. Le signal provenait de cette structure, qui génère un champ électromagnétique faible mais mesurable. Ce n’est ni un artefact, ni un bug : un phénomène naturel inexpliqué.",
          en: "A 3.2-metre bioluminescent crystalline structure emitting light on a 47-second cycle. The signal came from this structure, which generates a weak but measurable electromagnetic field. It is neither an artefact nor a bug: an unexplained natural phenomenon.",
        },
      },
    },
  ],
};
