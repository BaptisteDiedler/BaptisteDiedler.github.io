# Mon emploi du temps

Gestion d'emploi du temps avec comptes locaux, glisser-déposer et rappels.

## Lancer
Décompresser le dossier et ouvrir `index.html` dans un navigateur. Aucune installation.

## Fichiers
- `index.html` : structure
- `style.css` : apparence (clair/sombre automatique)
- `app.js` : comptes, grille, glisser-déposer, rappels, import/export

## Utilisation
- Créer un compte (e-mail et rappels facultatifs), puis se connecter.
- Cliquer dans la grille ou sur « + Activité » pour ajouter une activité.
- Glisser une activité où l'on veut : un repère en pointillé montre la case visée, et elle s'y place au relâchement (pas de 15 min). Tirer son bord inférieur change sa durée.
- Cliquer sur une activité : modifier, dupliquer, supprimer, terminer, ou exclure du rappel.
- La barre du haut indique l'activité en cours, la suivante et l'avancement de la journée.

## Apparence
Bouton « 🎨 Apparence » (aussi sur l'écran de connexion) : style Moderne ou Rétro, mode Auto, Clair ou Sombre. Le choix est mémorisé sur cet ordinateur.

## Rappels
Bouton « 🔔 Rappels » : activer/désactiver, choisir le délai (5 à 60 min), l'adresse e-mail, la notification du navigateur.
Une alerte s'affiche dans l'application, et un e-mail part si EmailJS est configuré.
Les rappels ne partent que si l'application est ouverte dans un onglet du navigateur (il peut être en arrière-plan).

### Configurer l'envoi d'e-mails (gratuit, EmailJS)
1. Créer un compte sur emailjs.com et ajouter un service e-mail (Gmail, Outlook...).
2. Créer un modèle : destinataire `{{to_email}}`, corps `{{message}}`.
   Champs disponibles : `{{title}}`, `{{date}}`, `{{start}}`, `{{end}}`, `{{notes}}`, `{{to_name}}`.
3. Coller Service ID, Template ID et Public key dans « Rappels », puis « Envoyer un test ».

## Données
Tout est dans le localStorage du navigateur. Utiliser Exporter/Importer pour les sauvegardes.
