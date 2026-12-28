# Suivi de la visibilité dans les moteurs de recherche et d'IA

Uniquement des observations réelles. Aucune note globale : aucun moteur n'en publie, et un pourcentage de « préparation » ne mesure rien.

| Indicateur | Source réelle | Accès |
| --- | --- | --- |
| Pages indexées, impressions, clics, requêtes | Google Search Console (inclut AI Overviews et AI Mode) | gratuit, propriétaire du site |
| Citations dans Copilot et les résumés de Bing, requêtes d'ancrage | Bing Webmaster Tools, « AI Performance » | gratuit, propriétaire du site |
| Présence du site dans les réponses | relevé manuel des requêtes de `requetes.json`, par moteur et par date | gratuit |
| Demandes de devis venues du site | onglet « Demandes site » du classeur, hors essais et doublons | déjà en place |
| État technique (pages, données structurées, robots) | `npm run geo:mesure` | gratuit |

## Relevé mensuel

1. Poser chaque question de `requetes.json` dans ChatGPT, Gemini, Perplexity, Copilot et Google, en navigation privée, une seule fois.
2. Ajouter un relevé par moteur : `presentes` liste les requêtes où atelierzadar.fr est cité ou affiché.
3. Lancer `npm run geo:mesure`.

Les réponses varient d'une fois à l'autre : seule l'évolution sur plusieurs mois a un sens.

## Propriété du site

`GOOGLE_SITE_VERIFICATION` et `BING_SITE_VERIFICATION` (Vercel, Production) ajoutent les balises de vérification. Aucune modification DNS n'est nécessaire.

## Après une mise en ligne

`npm run indexnow` signale les pages à Bing. Changer la date `updated` dans `lib/business.mjs` seulement si le contenu a changé.
