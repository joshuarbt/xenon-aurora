/* Xenon — centre de crise (mission EVT11-D).
   Seule source des faits : les transmissions officielles EVT-04 à EVT-13.
   METTRE À JOUR : ajouter un bloc dans « faits » (ou « dementi »), avec sa date et sa transmission source.
   Protocole NOVA : seulement le vocabulaire autorisé (structure d'origine inconnue, phénomène naturel
   inexpliqué, découverte scientifique majeure, anomalie géologique active). */
window.XENON_CRISE = {
  dementi: {
    quand: "2026-12-04T03:31",
    sources: ["EVT-10", "EVT-11"],
    titre: {
      fr: "La rumeur est fausse",
      en: "The rumour is false",
    },
    paragraphes: [
      {
        fr: "Une rumeur affirme que le Centre de Contrôle Aurora cacherait des informations sur la découverte du secteur 7. C’est faux : tout ce que nous savons est publié sur ce site, avec l’heure de chaque transmission.",
        en: "A rumour claims the Aurora Control Centre is hiding information about the sector 7 discovery. This is false: everything we know is published on this site, with the time of each transmission.",
      },
      {
        fr: "L’équipage a trouvé une structure cristalline bioluminescente de 3,2 m, d’origine inconnue. C’est une découverte scientifique majeure, et rien de plus à ce stade.",
        en: "The crew found a 3.2 m bioluminescent crystalline structure of unknown origin. It is a major scientific discovery, and nothing more at this stage.",
      },
      {
        fr: "Une vidéo truquée (un deepfake) circule : elle est fabriquée. Merci de ne pas la partager. Les proches de l’équipage ont été sollicités de façon insistante : merci de respecter leur tranquillité.",
        en: "A faked video (a deepfake) is circulating: it is fabricated. Please do not share it. The crew’s relatives have been approached insistently: please respect their privacy.",
      },
    ],
    citation: {
      texte: { fr: "Restez factuel, restez intègre.", en: "Stay factual, stay honest." },
      auteur: { fr: "Commandante Ripley, transmission EVT-10", en: "Commander Ripley, transmission EVT-10" },
    },
  },

  faits: [
    {
      id: "structure",
      quand: "2026-12-04T00:01",
      source: "EVT-09",
      texte: {
        fr: "Une structure cristalline bioluminescente de 3,2 m de haut se trouve dans le secteur 7 de la vallée d’Aurelia. Elle a été repérée par Laurent et Wong pendant l’EVA.",
        en: "A 3.2 m tall bioluminescent crystalline structure stands in sector 7 of the Aurelia valley. Laurent and Wong spotted it during the EVA.",
      },
    },
    {
      id: "cycle",
      quand: "2026-12-04T00:01",
      source: "EVT-09",
      texte: {
        fr: "Elle émet de la lumière selon un cycle de 47 secondes et génère un champ électromagnétique faible mais mesurable. Ce n’est pas un artefact.",
        en: "It emits light on a 47-second cycle and produces a weak but measurable electromagnetic field. It is not an artefact.",
      },
    },
    {
      id: "signal",
      quand: "2026-12-03T18:31",
      source: "EVT-06",
      texte: {
        fr: "Le signal détecté en fin de journée, d’une durée de 3 min 42 s, venait de cette structure. Sa fréquence ne figure dans aucune base de données connue.",
        en: "The signal detected in the evening, lasting 3 min 42 s, came from this structure. Its frequency is not listed in any known database.",
      },
    },
    {
      id: "tempete",
      quand: "2026-12-03T16:31",
      source: "EVT-05",
      texte: {
        fr: "La tempête solaire a réduit le débit des communications à 10 %, mais le contact avec l’équipage n’a jamais été coupé. L’équipage va bien.",
        en: "The solar storm cut communication bandwidth to 10%, but contact with the crew was never lost. The crew is well.",
      },
    },
    {
      id: "cycle-rapide",
      quand: "2026-12-04T10:31",
      source: "EVT-13",
      texte: {
        fr: "Le cycle de la structure est passé de 47 s à 4,7 s. Le signal contient une séquence structurée qui se répète : elle est en cours d’étude, aucune conclusion n’est tirée.",
        en: "The structure’s cycle has gone from 47 s to 4.7 s. The signal contains a structured, repeating sequence: it is being studied and no conclusion has been drawn.",
      },
    },
  ],
};
