# Contribuer / Contributing

Merci de vouloir améliorer clair/obscur !

1. Reproduisez le problème avec une paire de couleurs et indiquez le résultat attendu.
2. Lisez la documentation WCAG liée dans le README avant de changer les calculs.
3. Ajoutez un test de non-régression dans `tests/contrast.test.js` et lancez `npm test`.
4. Ouvrez ensuite `index.html` : essayez les sélecteurs, une entrée invalide, les boutons, l'export et la navigation au clavier. Vérifiez aussi l'affichage sur petit écran.
5. Préparez une modification courte et expliquée. Ne partagez pas de données personnelles dans les issues ou les exemples.

L'objectif du projet est de rendre le code compréhensible pour des débutants. Préférez une fonction simple et testée à une dépendance supplémentaire. Si une IA vous aide, relisez et testez son code et soyez transparent sur les contributions.

## English

When proposing a change, explain the issue, add a focused regression test, run `npm test`, and check the actual browser UI at mobile and desktop widths. Keep the application dependency-free, avoid personal information in public reports, and make the changes easy for new developers to understand. AI-assisted contributions should be disclosed and reviewed.
