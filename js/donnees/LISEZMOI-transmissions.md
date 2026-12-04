# Ajouter une transmission (mise à jour automatique)

Fichier : `js/donnees/transmissions.json` — source unique de la Chronologie et de la pastille « En direct ».

1. Copier le dernier bloc `{ … }` à la fin de la liste (attention à la virgule entre deux blocs).
2. Remplir :
   - `code` : identifiant officiel (`EVT-11`…)
   - `quand` : `AAAA-MM-JJTHH:MM`, heure de Paris. **Une heure future reste cachée et apparaît toute seule à l'heure dite** : on peut préparer les transmissions à l'avance.
   - `categorie` : `decouverte`, `information`, `emotion`, `alerte`, `respiration` ou `mystere`
   - `titre`, `resume` : `{ "fr": "…", "en": "…" }` ; résumer, ne pas recopier ; protocole NOVA
   - `lien` (facultatif) : `{ "href": "decouverte", "cle": "nav.decouverte" }`
3. `./publier.sh "EVT-11"` : les visiteurs déjà sur le site la voient arriver en moins de quelques minutes, sans recharger
   (relecture toutes les 60 s ; le cache de GitHub Pages peut ajouter jusqu'à 10 min).
