# Rapport quotidien Atelier ZADAR

Rapport de 8 h (heure de Paris) en HTML, et rapport mensuel en PDF. Uniquement des données réelles : une source non connectée ou en panne est signalée comme telle, jamais remplacée par zéro.

## Aperçu local, sans envoi

    npm run rapport              # rapports/quotidien-AAAA-MM-JJ.html
    npm run rapport -- mensuel   # HTML et PDF du dernier mois complet (Google Chrome requis)

## Sources

| Contenu | Source | Variables |
|---|---|---|
| Santé du site, préparation GEO, mentions légales | Le site public | aucune |
| Marchés publics d'Île-de-France et européens | BOAMP et TED, données ouvertes | aucune |
| Entreprises à approcher, salons | BODACC et sites officiels | aucune |
| Scores de performance et SEO | Google PageSpeed (gratuit) | `ZADAR_PAGESPEED_KEY` |
| Clics, impressions, requêtes | Google Search Console (gratuit) | compte de service, `ZADAR_GSC_SITE` |
| Trafic, visites venues des IA | Google Analytics 4 (gratuit) | compte de service, `ZADAR_GA4_PROPERTY` |
| Demandes du site, prospects, prospection, devis, LinkedIn, consultations privées | Classeur Google Sheets | compte de service, `ZADAR_SHEET_ID` |

Compte de service : `ZADAR_GOOGLE_CLIENT_EMAIL` et `ZADAR_GOOGLE_PRIVATE_KEY`, en lecture seule partout, sauf le classeur : partagé avec le compte de service comme **éditeur**, pour y inscrire les demandes du formulaire.

- **Search Console** : ajouter la propriété « Préfixe de l'URL » `https://www.atelierzadar.fr/` et la valider par balise HTML. La propriété « Domaine » demande une modification DNS : ne pas l'utiliser.
- **Analytics** : le site n'a pas encore de mesure d'audience. L'installer demande un recueil du consentement et une mise à jour de la politique de confidentialité.
- **LinkedIn** : les chiffres sont recopiés dans le classeur. L'accès automatique aux statistiques d'une page demande une autorisation de LinkedIn.

### Onglets du classeur (première ligne = titres exacts)

- `Demandes site` : rempli par le formulaire. Référence, Date, Nom, Téléphone, E-mail, Localisation, Travaux, Budget, Description, Envoi, Accord le, Suivi, À rappeler le, Fiche prospect, Doublon de. Suivi : `À traiter`, `Traitée`, `Indésirable`, `Essai` ou `Doublon`. Le rapport ne reprend ni nom ni coordonnées, et ignore `Indésirable`, `Essai` et `Doublon`.
- `Prospects` : Date, Entreprise, Contact, Source, Statut, Prochaine action, Échéance. Statut `Qualifié` pour entrer dans le rapport.
- `Prospection` : Date, Entreprise, Canal, Type, Traité. Type : `Envoi`, `Relance` ou `Réponse`. Traité : `Oui` une fois la réponse donnée.
- `Devis` : Date, Client, Projet, Montant HT, Étape, Prochaine action, Échéance. Les étapes `Gagné` et `Perdu` ferment le dossier.
- `LinkedIn` : Date, Publication, Impressions, Réactions, Commentaires, Partages.
- `Appels d'offres privés` : Date, Donneur d'ordre, Objet, Lieu, Échéance, Lien.

Dates au format 27/12/2026.

## Formulaire de contact

Le site envoie chaque demande à contact@atelierzadar.fr par la boîte existante (`ZADAR_SMTP_*` ci-dessous), puis l'inscrit dans l'onglet `Demandes site` si le classeur est connecté. Un nouveau client reçoit une fiche `Prospects` ; un client connu (même e-mail ou même téléphone) garde la sienne. Une demande identique sous 30 jours est marquée `Doublon`. Un nom commençant par TEST ou ESSAI, ou une adresse @atelierzadar.fr, est marqué `Essai`, sans prospect. Le visiteur voit la confirmation seulement si le serveur de messagerie a accepté le message.

    npm run essai:contact   # envoie une vraie demande d'essai et vérifie son arrivée
    npm run essai:classeur -- <clé.json> <lien>   # essaie le vrai classeur, puis efface ses lignes fictives

Changer le mot de passe de la boîte impose de le mettre à jour dans Vercel, puis de redéployer.

## Envoi

L'envoi passe par la boîte existante, en connexion chiffrée. Aucun changement DNS ou MX.

| Variable | Rôle |
|---|---|
| `ZADAR_REPORT_ENABLED` | `oui` pour autoriser l'envoi. Toute autre valeur le bloque. |
| `ZADAR_REPORT_TO` | Destinataires séparés par des virgules, `@atelierzadar.fr` uniquement |
| `ZADAR_SMTP_HOST`, `ZADAR_SMTP_PORT` | Serveur d'envoi fourni par l'hébergeur des e-mails (`mail.enter-system.com`, port 465) |
| `ZADAR_SMTP_USER`, `ZADAR_SMTP_PASSWORD` | Boîte `@atelierzadar.fr` expéditrice |
| `CRON_SECRET` | 16 caractères ou plus, joint par Vercel à chaque déclenchement |

Définir ces variables uniquement dans le projet Vercel **atelier-zadar-wi4i**, qui sert le domaine. Dans les deux projets, chaque rapport partirait en double.

## Activation, après accord du propriétaire

1. Renseigner les variables ci-dessus (Production seulement).
2. Ajouter `vercel.json` à la racine, puis déployer. Ce fichier n'existe pas encore, volontairement :

       { "crons": [
         { "path": "/api/rapport-quotidien", "schedule": "0 6 * * *" },
         { "path": "/api/rapport-quotidien", "schedule": "0 7 * * *" }
       ] }

   Vercel compte en UTC : la route n'envoie que lors du déclenchement qui tombe entre 8 h et 8 h 59 à Paris, été comme hiver. Selon l'offre Vercel, l'heure peut varier dans cet intervalle.
3. Pour arrêter : retirer `ZADAR_REPORT_ENABLED` et redéployer.

Le PDF mensuel se génère sur le poste local ; il n'est pas envoyé automatiquement.
