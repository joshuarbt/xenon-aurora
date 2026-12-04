/* Xenon — rumeurs vérifiées (page Pédagogie, section « Vrai ou faux ? », mission EVT10-D).
   Pour ajouter une rumeur : copier un bloc { … } et le remplir.
   - id : court, sans espace ni accent (sert à l'ancre pedagogie#rumeur-<id> du lien de partage)
   - verdict : "vrai", "faux" ou "trompeur"
   - affirmation : ce qui circule (citée comme rumeur)
   - explication : la réponse du CCA, factuelle
   - sources : transmissions officielles qui fondent le verdict (code, date, titre)
   Chaque texte existe en français (fr) et en anglais (en).
   Protocole NOVA : dans nos explications, seulement le vocabulaire autorisé
   (structure d'origine inconnue, phénomène naturel inexpliqué, découverte scientifique majeure,
   anomalie géologique active). Les mots interdits n'apparaissent que dans la citation de la rumeur. */
window.XENON_RUMEURS = [
  {
    id: "hashtag-aurora",
    verdict: "faux",
    affirmation: {
      fr: "#AuroraAlien : « le CCA cacherait une forme de vie extraterrestre ».",
      en: "#AuroraAlien: “the CCA is supposedly hiding extraterrestrial life”.",
    },
    explication: {
      fr: "Rien n’est caché. Les astronautes ont découvert une structure cristalline bioluminescente de 3,2 m qui émet de la lumière selon un cycle de 47 s : une structure d’origine inconnue, une découverte scientifique majeure. Toutes les informations ont été publiées dès leur confirmation. La commandante Ripley a elle-même démenti la rumeur.",
      en: "Nothing is being hidden. The astronauts discovered a 3.2 m bioluminescent crystalline structure that emits light on a 47-second cycle: a structure of unknown origin, a major scientific discovery. All the information was published as soon as it was confirmed. Commander Ripley herself denied the rumour.",
    },
    sources: [
      { code: "EVT-09", date: "04/12 00:01", titre: { fr: "Découverte confirmée, protocole NOVA", en: "Discovery confirmed, NOVA protocol" } },
      { code: "EVT-10", date: "04/12 02:01", titre: { fr: "Manipulation et désinformation", en: "Manipulation and disinformation" } },
    ],
  },
  {
    id: "contact-coupe",
    verdict: "trompeur",
    affirmation: {
      fr: "« La tempête solaire a coupé tout contact avec l’équipage. »",
      en: "“The solar storm cut off all contact with the crew.”",
    },
    explication: {
      fr: "Le contact n’a jamais été coupé. La tempête solaire de classe M4 a réduit le débit des communications à 10 % : l’équipage est passé en mode économie de bande passante, avec des messages plus courts. Le soir même, la tempête était en décroissance et le signal se stabilisait.",
      en: "Contact was never cut off. The class M4 solar storm reduced communication bandwidth to 10%: the crew switched to bandwidth-saving mode, with shorter messages. That same evening, the storm was easing and the signal was stabilising.",
    },
    sources: [
      { code: "EVT-04", date: "03/12 15:01", titre: { fr: "Tempête solaire", en: "Solar storm" } },
      { code: "EVT-05", date: "03/12 16:31", titre: { fr: "Rapport de fin de journée", en: "End-of-day report" } },
    ],
  },
  {
    id: "vaisseau-en-panne",
    verdict: "trompeur",
    affirmation: {
      fr: "« L’Odyssey IV est en panne. »",
      en: "“The Odyssey IV has broken down.”",
    },
    explication: {
      fr: "Un seul équipement a été touché : un capteur thermique du module 3. C’est un capteur redondant, l’impact sur la mission était jugé négligeable, et il a été réparé dans la journée. Le vaisseau a poursuivi sa mission normalement.",
      en: "Only one piece of equipment was affected: a thermal sensor in module 3. It is a redundant sensor, the impact on the mission was rated negligible, and it was repaired the same day. The ship carried on with its mission as normal.",
    },
    sources: [
      { code: "EVT-02", date: "03/12 11:01", titre: { fr: "Incident technique mineur", en: "Minor technical incident" } },
      { code: "EVT-05", date: "03/12 16:31", titre: { fr: "Rapport de fin de journée", en: "End-of-day report" } },
    ],
  },
  {
    id: "signal-bug",
    verdict: "faux",
    affirmation: {
      fr: "« Le signal détecté n’est qu’un bug des instruments. »",
      en: "“The detected signal is just an instrument glitch.”",
    },
    explication: {
      fr: "Le signal électromagnétique a été localisé : il provenait de la structure cristalline du secteur 7, qui génère un champ électromagnétique faible mais mesurable. L’équipe scientifique l’a confirmé : ce n’est ni un artefact ni un bug. Son origine reste inconnue et fait l’objet d’analyses.",
      en: "The electromagnetic signal was located: it came from the crystalline structure in sector 7, which generates a weak but measurable electromagnetic field. The science team confirmed it: it is neither an artefact nor a glitch. Its origin remains unknown and is being analysed.",
    },
    sources: [
      { code: "EVT-06", date: "03/12 18:31", titre: { fr: "Signal anormal, log automatique", en: "Anomalous signal, automatic log" } },
      { code: "EVT-09", date: "04/12 00:01", titre: { fr: "Découverte confirmée, protocole NOVA", en: "Discovery confirmed, NOVA protocol" } },
    ],
  },
  {
    id: "structure-cristalline",
    verdict: "vrai",
    affirmation: {
      fr: "« Une structure cristalline de plus de 3 mètres a été découverte sur Kepler-452c. »",
      en: "“A crystalline structure more than 3 metres tall has been discovered on Kepler-452c.”",
    },
    explication: {
      fr: "C’est exact. Pendant leur sortie dans le secteur 7 de la vallée d’Aurelia, les astronautes Laurent et Wong ont repéré une formation cristalline translucide. Mesurée ensuite à 3,2 m de haut, elle est bioluminescente et émet de la lumière selon un cycle de 47 secondes.",
      en: "That is correct. During their EVA in sector 7 of the Aurelia valley, astronauts Laurent and Wong spotted a translucent crystalline formation. Later measured at 3.2 m tall, it is bioluminescent and emits light on a 47-second cycle.",
    },
    sources: [
      { code: "EVT-08", date: "03/12 22:01", titre: { fr: "EVA en direct, secteur 7", en: "EVA live, sector 7" } },
      { code: "EVT-09", date: "04/12 00:01", titre: { fr: "Découverte confirmée, protocole NOVA", en: "Discovery confirmed, NOVA protocol" } },
    ],
  },
  {
    id: "message-silva",
    verdict: "vrai",
    affirmation: {
      fr: "« Le message personnel du Dr Silva à ses parents a fuité sur les réseaux sociaux. »",
      en: "“Dr Silva’s personal message to her parents leaked on social media.”",
    },
    explication: {
      fr: "C’est vrai. Ce message, envoyé à sa famille le jour des deux ans de son départ, a été diffusé sur les réseaux sociaux. Il a suscité une réaction publique très positive et beaucoup d’émotion.",
      en: "That is true. The message, sent to her family on the second anniversary of her departure, was shared on social media. It drew a very positive public reaction and a great deal of emotion.",
    },
    sources: [
      { code: "EVT-03", date: "03/12 13:01", titre: { fr: "Message personnel viral", en: "Viral personal message" } },
    ],
  },
];
