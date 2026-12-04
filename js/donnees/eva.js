/* Xenon — données du suivi de l'EVA (missions EVT08-C et EVT08-D).
   Seule source des faits : les transmissions officielles EVT-05 à EVT-09 (voir MISSIONS-WEB.md).
   Aucun horaire n'est inventé : chaque étape porte l'horodatage de la transmission qui la rapporte ;
   plusieurs étapes peuvent partager la même transmission.

   METTRE À JOUR
   - Nouvelle étape : ajouter un objet EN FIN du tableau « etapes » (le fil s'affiche du plus récent au plus ancien)
     avec id unique, date, heure, source (n° de transmission), point (id d'un point de la carte), titre et texte FR/EN.
   - Nouveau lieu : ajouter un objet à « points » (x, y en coordonnées du plan 1000 × 640) ; il est relié au tracé
     dans l'ordre du tableau si « trace: true ».
   - Fin de sortie : passer « statut » à "terminee" et « position » sur le point de retour.
   - Nouvelle donnée : ajouter un objet à « donnees » avec l'étape à partir de laquelle elle est connue. */
window.XENON_EVA = {
  statut: "en-cours", // "en-cours" | "terminee" — aucune transmission n'annonce encore la fin de la sortie
  equipe: ["Laurent", "Wong"],
  position: "structure", // id du point où se trouvent les astronautes (dernière position rapportée)

  points: [
    {
      id: "delta", type: "depart", x: 150, y: 470, trace: true,
      nom: { fr: "Site Delta", en: "Site Delta" },
      texte: {
        fr: "Point prévu pour la première EVA de reconnaissance, annoncé dans le rapport de fin de journée.",
        en: "Planned location of the first reconnaissance EVA, announced in the end-of-day report.",
      },
    },
    {
      id: "approche", type: "observation", x: 470, y: 380, trace: true,
      nom: { fr: "Entrée du secteur 7", en: "Sector 7 entry" },
      texte: {
        fr: "Laurent et Wong en approche du secteur 7 : visibilité correcte, sol stable.",
        en: "Laurent and Wong approaching sector 7: fair visibility, stable ground.",
      },
    },
    {
      id: "reflet", type: "image", x: 640, y: 290, trace: true,
      nom: { fr: "Reflet à 200 m", en: "Reflection at 200 m" },
      texte: {
        fr: "Quelque chose reflète la lumière à environ 200 mètres. « Ce n’est pas rocheux. » L’équipage continue et transmet des images.",
        en: "Something reflects the light about 200 metres away. “It’s not rock.” The crew keeps going and sends images.",
      },
    },
    {
      id: "structure", type: "signal", x: 800, y: 205, trace: true,
      nom: { fr: "Structure cristalline", en: "Crystalline structure" },
      texte: {
        fr: "Structure cristalline bioluminescente de 3,2 m, qui émet de la lumière selon un cycle de 47 secondes. Le signal anormal détecté à 18:31 venait de là. Structure d’origine inconnue, étudiée sous protocole NOVA.",
        en: "A 3.2 m bioluminescent crystalline structure that emits light on a 47-second cycle. The anomalous signal detected at 18:31 came from here. Structure of unknown origin, studied under the NOVA protocol.",
      },
    },
  ],

  etapes: [
    {
      id: "e1", date: "03/12", heure: "16:31", source: "EVT-05", point: "delta",
      titre: { fr: "EVA de reconnaissance annoncée", en: "Reconnaissance EVA announced" },
      texte: {
        fr: "Rapport de fin de journée : première EVA de reconnaissance sur le site Delta prévue ce soir. Laurent et Wong sont impatients.",
        en: "End-of-day report: first reconnaissance EVA on Site Delta planned for tonight. Laurent and Wong can’t wait.",
      },
    },
    {
      id: "e2", date: "03/12", heure: "18:31", source: "EVT-06", point: "structure",
      titre: { fr: "Signal anormal détecté", en: "Anomalous signal detected" },
      texte: {
        fr: "Log automatique : signal électromagnétique anormal en provenance de la vallée d’Aurelia, secteur 7. Durée : 3 min 42 s. Fréquence non répertoriée. Équipage informé.",
        en: "Automatic log: anomalous electromagnetic signal from the Aurelia valley, sector 7. Duration: 3 min 42 s. Unlisted frequency. Crew informed.",
      },
    },
    {
      id: "e3", date: "03/12", heure: "19:46", source: "EVT-07", point: "delta",
      titre: { fr: "EVA d’investigation demandée", en: "Investigation EVA requested" },
      texte: {
        fr: "Le Dr Patel demande une EVA d’investigation d’urgence vers le secteur 7. La commandante Ripley évalue les risques.",
        en: "Dr Patel requests an urgent investigation EVA to sector 7. Commander Ripley assesses the risks.",
      },
    },
    {
      id: "e4", date: "03/12", heure: "22:01", source: "EVT-08", point: "approche",
      titre: { fr: "Approche du secteur 7", en: "Approaching sector 7" },
      texte: {
        fr: "Laurent et Wong en approche du secteur 7. Visibilité correcte, sol stable.",
        en: "Laurent and Wong approaching sector 7. Fair visibility, stable ground.",
      },
    },
    {
      id: "e5", date: "03/12", heure: "22:01", source: "EVT-08", point: "reflet",
      titre: { fr: "Un reflet à 200 mètres", en: "A reflection 200 metres away" },
      texte: {
        fr: "Quelque chose reflète la lumière à 200 mètres. Ce n’est pas rocheux. L’équipage continue.",
        en: "Something reflects the light 200 metres away. It’s not rock. The crew keeps going.",
      },
    },
    {
      id: "e6", date: "03/12", heure: "22:01", source: "EVT-08", point: "structure",
      titre: { fr: "Une formation cristalline qui pulse", en: "A pulsing crystalline formation" },
      texte: {
        fr: "Formation cristalline translucide, haute d’environ 3 mètres. Elle pulse, faiblement mais de manière régulière.",
        en: "Translucent crystalline formation, about 3 metres high. It pulses, faintly but regularly.",
      },
    },
    {
      id: "e7", date: "04/12", heure: "00:01", source: "EVT-09", point: "structure",
      titre: { fr: "Découverte confirmée, protocole NOVA", en: "Discovery confirmed, NOVA protocol" },
      texte: {
        fr: "Structure cristalline bioluminescente de 3,2 m, cycle lumineux de 47 secondes, champ électromagnétique faible mais mesurable. Le signal venait de là : ce n’est ni un artefact ni un bug.",
        en: "A 3.2 m bioluminescent crystalline structure, 47-second light cycle, faint but measurable electromagnetic field. The signal came from there: it is neither an artefact nor a bug.",
      },
    },
  ],

  // Données publiées au fil de l'eau : « depuis » = étape à partir de laquelle la donnée est connue
  donnees: [
    { id: "signal", depuis: "e2", valeur: "3 min 42 s", libelle: { fr: "Durée du signal", en: "Signal duration" } },
    { id: "frequence", depuis: "e2", valeur: { fr: "Non répertoriée", en: "Unlisted" }, libelle: { fr: "Fréquence du signal", en: "Signal frequency" } },
    { id: "distance", depuis: "e5", valeur: "200 m", libelle: { fr: "Distance du premier reflet", en: "First reflection distance" } },
    { id: "hauteur-estimee", depuis: "e6", valeur: "≈ 3 m", libelle: { fr: "Hauteur estimée sur place", en: "Height estimated on site" } },
    { id: "hauteur", depuis: "e7", valeur: { fr: "3,2 m", en: "3.2 m" }, libelle: { fr: "Hauteur confirmée", en: "Confirmed height" } },
    { id: "cycle", depuis: "e7", valeur: "47 s", libelle: { fr: "Cycle lumineux", en: "Light cycle" } },
  ],
};
