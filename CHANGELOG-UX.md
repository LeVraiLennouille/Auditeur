# Améliorations UX / design system / UX writing

**Voix** : tutoiement partout dans l'interface (6 « vous » corrigés). Les questionnaires destinés à des tiers (marque.js, sus.js) restent au vouvoiement, volontairement.

## Interaction (ux.js, nouveau)
- Suppression d'une ligne : annulation pendant 8 s (toast « Annuler ») au lieu d'une perte silencieuse (notes, critères, actions, étapes, répondants, pages).
- Réinitialiser l'audit, supprimer un audit, supprimer un instantané : vraie boîte de confirmation qui nomme l'objet et la conséquence ; focus sur « Garder » ; bouton danger explicite. Fin du « Confirmer ? » ambigu.
- Pluriels : « 3 constat(s) » → « 3 constats » (écran, PDF, constats générés).
- Noms accessibles : 231 champs sans libellé nommés ; boutons homonymes rendus uniques (« Commencer : Persona », « Supprimer la note 3 »).

## Design system
- Tokens `--Target` (40 px pointeur fin, 44 px tactile), `--TargetSm`, `--TargetNav`.
- Contraste de l'onglet actif (.BpTabs .Ghost.on) corrigé (2,8:1 → conforme).
- Le bouton « Assistant IA » ne masque plus le bas de page.
- Contrastes texte vérifiés sur le fond en dégradé : 0 écart. Dégradé de marque inchangé.

## UX writing
- « + Capture » / « + Lien » → « Ajouter une capture » / « Ajouter un lien » ; le « + » est masqué aux lecteurs d'écran.
- « Sauvegarde : jamais » → « Dernière sauvegarde : aucune ».
- Erreurs : « Erreur : … » → « Je n'ai pas pu terminer : … Réessaie. » ; « valide/invalide » remplacés par une consigne de correction.

## Reste à faire (non traité)
- epure.css n'est référencé nulle part (fichier mort).
- Couleurs en dur dans le JS (palettes de sources) à migrer vers des variables CSS.
- Curseurs (input range) : piste de 22 px, acceptable mais sous 44 px au tactile.
