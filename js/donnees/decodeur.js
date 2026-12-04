/* Xenon — décodeur du message (mission EVT13-C).
   Faits officiels (EVT-13) : le cycle de la structure passe de 47 s à 4,7 s, le champ électromagnétique est décuplé,
   et le signal contient « une séquence structurée qui se répète ». La séquence réelle n'a pas été publiée.
   La séquence ci-dessous est donc une REPRÉSENTATION ILLUSTRATIVE, et le message est une HYPOTHÈSE de lecture,
   présentés comme telles sur la page (protocole NOVA : aucune conclusion).
   MODIFIER LE MESSAGE : changer les « mots » (un mot par symbole de 3 impulsions, 1 = longue, 0 = courte).
   Le motif complet est reconstruit automatiquement et répété deux fois. */
window.XENON_DECODEUR = {
  cycles: { avant: 47, apres: 4.7 },
  symboles: [
    /* « mot » = le concept associé au symbole (hypothèse) ; la phrase finale est composée par la lecture. */
    { bits: "101", mot: { fr: "nous", en: "we" } },
    { bits: "011", mot: { fr: "vous", en: "you" } },
    { bits: "110", mot: { fr: "entendre", en: "hear" } },
    { bits: "001", mot: { fr: "qui", en: "who" } },
    { bits: "100", mot: { fr: "être", en: "be" } },
    { bits: "011", mot: { fr: "vous", en: "you" } },
  ],
  repetitions: 2,
  /* Phrases complètes (la ponctuation n'est pas dans le signal : elle vient de la lecture). */
  message: {
    fr: "Nous vous entendons. Qui êtes-vous ?",
    en: "We hear you. Who are you?",
  },
};
