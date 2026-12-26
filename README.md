# clair/obscur. — Contrast Checker

Un vérificateur de contraste WCAG 2.2 en français, destiné aux personnes qui commencent à créer des interfaces web accessibles.

**[Essayer la démo en ligne](https://lynamaya04-hue.github.io/contrast-checker-web/)**

## Démarrer en une minute

1. Téléchargez ou clonez ce dépôt.
2. Ouvrez `index.html` dans un navigateur moderne. Aucun compte, clé API, installation de dépendance ni serveur n'est nécessaire.
3. Choisissez une couleur de texte et une couleur de fond. Les champs acceptent par exemple `#123abc` et `#fff`. Les deux sélecteurs de couleur sont synchronisés avec les champs hexadécimaux.

Si vous préférez servir le dossier localement, exécutez `python3 -m http.server 8000` dans ce dossier puis ouvrez `http://localhost:8000`.

## Ce que l'application fait

- Calcule le contraste de deux couleurs sRGB opaques entre 1:1 et 21:1.
- Évalue séparément les seuils AA et AAA pour les textes normaux et les grands textes.
- Affiche la paire dans deux exemples de texte ; propose des combinaisons valides et invalides pour apprendre.
- Permet d'inverser les couleurs, de copier du CSS prêt à modifier et de télécharger un fichier `palette.css`.
- Fonctionne hors ligne une fois les fichiers téléchargés : pas de police distante, de suivi, de dépendance ou de requête réseau effectuée par l'application. Les liens de documentation W3C ouvrent des pages externes si on les suit.
- Affiche des résultats textuels, des labels et des indications d'erreur, ainsi qu'une navigation clavier et des messages de statut destinés aux lecteurs d'écran.

### Seuils et calcul

| Niveau | Texte normal | Grand texte |
|---|---:|---:|
| WCAG AA | 4,5:1 | 3:1 |
| WCAG AAA | 7:1 | 4,5:1 |

Le grand texte correspond en général à 18 pt (24 px) ou à 14 pt (environ 18,67 px) en gras. Le code `contrast.js` convertit les composantes sRGB en lumière linéaire et utilise la luminance relative ; le ratio est `(L_plus_claire + 0.05) / (L_plus_sombre + 0.05)`. Les comparaisons utilisent le résultat non arrondi. L'interface tronque l'affichage à deux décimales pour ne pas afficher un ratio inférieur à 4,5 comme étant égal à 4,5.

Sources : [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/), [critère 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) et [critère 1.4.6](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html).

**Limites :** la couleur HEX est interprétée comme opaque (#RGB ou #RRGGBB). Cette application ne calcule pas la composition alpha, les dégradés, les couleurs des images, les couleurs calculées depuis un site, ni tous les critères WCAG. Un ratio conforme ne constitue pas un audit complet. Dans un vrai projet, testez aussi la taille effective du texte, les polices, les états de survol/focus, les composants et les conditions réelles de lecture.

## Tests et structure

Avec Node.js 18 ou plus récent, lancer `npm test` ou `node --test tests/*.test.js`. Aucune installation npm nécessaire.

- `index.html` : structure, labels et textes de l'interface.
- `styles.css` : présentation, mise en page responsive et états de focus.
- `contrast.js` : fonctions de calcul, export CSS et comparaison des seuils, utilisables sans le navigateur.
- `app.js` : gestion des entrées utilisateur, état, aperçu et export.
- `tests/contrast.test.js` : cas de référence, seuils limites et validation des couleurs.
- `tests/app.test.js` : interactions de l’interface avec un DOM simulé, y compris les entrées invalides et le secours de copie.

Les 12 tests automatisés passent. Le 26 décembre 2026, la démo publiée a également été vérifiée dans Chrome : le préréglage noir et blanc affiche 21,00:1 (tous les seuils réussis), et le préréglage Faible contraste affiche 2,16:1 (tous les seuils échoués). Le CSS et les couleurs se mettent à jour. À vérifier encore : navigation complète au clavier, affichage à 375 px, sélecteurs natifs, copie et téléchargement, et lecteur d’écran.

## À propos de ce projet

Ce projet est un nouveau support d'apprentissage. Le code et la documentation initiaux ont été générés avec l'assistance d'une IA le 26 décembre 2026. Ils ne constituent pas une preuve d'expérience antérieure, de contribution personnelle historique ou de communauté d'utilisateurs. Le futur mainteneur est invité à relire le code, comprendre les tests, corriger les défauts, décider des évolutions et expliquer les changements qu'il réalise réellement.

Idées pour poursuivre : ajouter une palette de trois couleurs, rédiger des tests manuels avec un lecteur d'écran, et étudier le calcul de composition alpha avant de l'implémenter. Voir [CONTRIBUTING.md](CONTRIBUTING.md).

Projet en démarrage, sous licence [MIT](LICENSE).

---

## English summary

Clair/Obscur is a French-first, offline, dependency-free web tool for calculating the WCAG 2.2 contrast ratio between two opaque sRGB hex colors. It shows AA/AAA pass/fail for normal and large text, live previews, presets, swapping, and CSS export. Open `index.html` directly in a modern browser. Run `npm test` with Node.js 18 or newer to execute the pure math tests.

Calculations compare the unrounded ratio; display values are truncated to two decimal places. This is a color-pair checker, not a complete accessibility audit. It does not evaluate transparency, gradients, images or whole websites.

The initial source and documentation are an AI-assisted learning scaffold generated on 2026-12-26. Review, understand and actively maintain it before presenting it as part of your own portfolio. No historic contributions, adoption, or user community are claimed. MIT licensed.
