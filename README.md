# TAHA SERVICES CONSULTING 710 — site vitrine

## Contenu
- `index.html` : site public
- `connexion.html` : connexion administrateur
- `admin.html` : tableau de bord privé
- `supabase/schema.sql` : tables, règles RLS et bucket photos
- `images/` : logo et photo de la responsable

## Configuration Supabase
1. Créer un projet Supabase.
2. Dans SQL Editor, exécuter `supabase/schema.sql`.
3. Dans Authentication > Users, créer l'utilisateur administrateur (e-mail et mot de passe transmis à la cliente par un canal sûr).
4. Copier son UUID.
5. Dans SQL Editor, exécuter : `insert into public.admins(user_id) values ('UUID_DE_L_ADMIN');`
6. Dans Project Settings > API, copier Project URL et la clé anon/publishable.
7. Remplacer `SUPABASE_URL` et `SUPABASE_ANON_KEY` dans `js/supabase.js`.
8. Tester le formulaire de contact, la connexion et les opérations d'administration.

## Sécurité
- Ne jamais mettre la clé `service_role` dans le code du navigateur.
- Ne pas activer l'inscription publique dans Supabase Auth.
- Créer manuellement le compte administrateur.
- Les règles RLS limitent les opérations d'écriture à l'UUID inscrit dans `public.admins`.
- Les visiteurs peuvent lire le contenu publié et envoyer des messages, mais ne peuvent pas consulter les messages reçus.

## Publication
Le site peut être publié sur un hébergement statique HTTPS compatible avec les fichiers HTML/CSS/JS. Tester les URL et la configuration Supabase après publication.

## À compléter / valider avec la cliente
- Description officielle de l'entreprise et date de création.
- Références et photos de chantiers autorisées à la publication.
- E-mail professionnel.
- Confirmation du libellé exact des prestations et des modalités d'accompagnement.

## Refonte du design (v2)
- `css/site.css` : nouveau style du site public (`css/style.css` reste utilisé par `connexion.html` et `admin.html`).
- Nouveautés : dessin technique animé en page d'accueil, section « Comment nous travaillons », FAQ, bouton WhatsApp flottant, agrandissement des photos de réalisations, champ « Votre besoin » dans le formulaire (ajouté au début du message), champ anti-spam, e-mail affiché si renseigné dans les coordonnées, métadonnées de partage et données structurées pour Google.
- À valider avec la cliente : les 4 étapes de la méthode, les réponses de la FAQ, le texte de la section « À propos ».
- Pour le partage sur WhatsApp/Facebook, remplacer `images/logo.webp` dans `og:image` par l'URL complète du site une fois publié.

## Ajouts v3 (inspirés de sites BTP)
Barre de contact en haut, bandeau « pourquoi nous », section « Les projets que nous accompagnons », bande d'appel « Un projet de construction ? », carte Google Maps, pied de page complet, barre d'actions fixe sur téléphone (Appeler / WhatsApp / Devis).
À valider avec la cliente : les 4 types de projets (maisons, immeubles, commerces/bureaux, extensions).
À ajouter quand elle aura le contenu : témoignages clients, photos de chantiers, certifications/assurances, équipe.

## Version 5 : site simple en plusieurs pages
- Pages publiques : `index.html` (accueil), `services.html`, `realisations.html`, `apropos.html`, `contact.html`. Design commun dans `css/site.css`, code commun dans `js/main.js`.
- Contenu toujours géré depuis l'administration (services, réalisations, coordonnées, messages). Sans Supabase configuré, le site affiche les textes par défaut et le formulaire propose WhatsApp.
- E-mail par défaut : khadysakho6@gmail.com. Il est remplacé par celui saisi dans l'administration, s'il y en a un.
- Les photos de la page Réalisations sont des photos d'illustration (Unsplash). Elles disparaissent seules dès qu'une réalisation active est ajoutée dans l'administration.
- Les pages sont générées à la main : pour modifier l'en-tête ou le pied de page, répercuter le changement dans les 5 fichiers.

## Version 7
- Page d'accueil : diaporama d'images de chantier animé en arrière-plan (4 images, fondu et zoom lent), animations d'entrée du texte.
- Section « Présentation de l'entreprise » sur l'accueil et sur la page À propos.
- Animations : apparition au défilement, ombre de l'en-tête, survols, transition entre pages, bouton WhatsApp qui pulse. Elles sont désactivées pour les personnes qui ont réduit les animations dans leur système.
- Les 4 photos du diaporama sont à remplacer par celles de la cliente : dans `index.html`, modifier les 4 `background-image:url(...)` du bloc `hero-bg` (par exemple `url(images/bg/chantier1.jpg)`).

## Version 8 : vraies images
- `images/projets/` : 20 images du client optimisées (la capture du plan a été recadrée pour retirer l'interface TikTok). `images/hero/` : 4 images du diaporama de l'accueil.
- Page Réalisations : galerie avec filtres (Immeubles, Villas, Commerces et sites, Plans) et agrandissement au clic. Les réalisations ajoutées dans l'administration s'affichent en plus, au début de la galerie.
- Accueil : aperçu de 3 projets.
- Les images viennent des fichiers fournis : vérifier avec la cliente qu'elle a les droits sur toutes (plan issu d'une capture TikTok, station aux couleurs Shell).

## Version 9 : tableau de bord synchronisé avec le site
- Le site affichait en secours des services et des photos écrits dans les pages HTML ; le tableau de bord, lui, compte uniquement ce qui est dans Supabase. D'où des chiffres à 0 ou absents.
- Exécuter une fois `supabase/import-contenu.sql` (SQL Editor) : il ajoute les 3 services et les 19 réalisations dans la base, avec une catégorie et un ordre. Le tableau de bord affiche alors les vrais nombres, et chaque projet peut être modifié, masqué ou supprimé.
- Dès que la base contient des réalisations, la galerie du site les affiche à la place de la galerie intégrée à la page.
- Le formulaire de réalisation a un champ Catégorie (utilisé par les filtres du site).
- Les vidéos (dossier `videos/`) restent gérées dans la page, pas dans le tableau de bord.

## Erreur « permission denied for table » (code 42501)
Exécuter `supabase/grants.sql` dans Supabase > SQL Editor. Cette erreur rend le tableau de bord vide ET empêche le site de lire la base : il affiche alors seulement son contenu de secours. Le message « Tracking Prevention blocked access to storage for cdn.jsdelivr.net » est un simple avertissement du navigateur, sans lien avec l'erreur.
