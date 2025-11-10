# README du Projet Alliance Synergie Santé

Ce document fournit une vue d'ensemble complète du projet de site web pour Alliance Synergie Santé, y compris son architecture, le fonctionnement de son back-end de formulaire, et des instructions détaillées pour les tests.

## 1. Détails du Projet

Ce projet est un site web statique pour Alliance Synergie Santé, développé avec les technologies web standard :
-   **HTML5** pour la structure du contenu.
-   **CSS3** pour le style et la mise en page.
-   **JavaScript** pour l'interactivité et la soumission de formulaires asynchrones.

Le site comprend plusieurs pages, dont une page d'accueil, des pages d'information sur l'entreprise et plusieurs formulaires pour l'interaction avec les utilisateurs (contact, espace professionnel, ambassadeurs).

### 1.1. Architecture du Back-end

Pour gérer les soumissions de formulaires de manière centralisée et sécurisée, un back-end en **PHP** a été développé. Cette technologie a été choisie pour sa large compatibilité avec les hébergeurs, notamment Hostinger.

Le back-end est situé dans le répertoire `/backend` et se compose de trois fichiers principaux :
-   `form-handler.php`: Le script principal qui traite toutes les soumissions de formulaires.
-   `config.php`: Un fichier de configuration pour stocker des paramètres sensibles, comme l'adresse e-mail de destination.
-   `csrf-token.php`: Un script qui génère un jeton de sécurité (CSRF) pour protéger les formulaires contre les attaques.

## 2. Fonctionnement du Traitement Côté Back-end (de A à Z)

Le processus de soumission d'un formulaire est conçu pour être sécurisé et efficace. Voici les étapes détaillées :

1.  **Chargement de la Page et Génération du Jeton**
    *   Lorsqu'un utilisateur charge une page contenant un formulaire, le JavaScript de la page effectue une requête `fetch` vers `backend/csrf-token.php`.
    *   Ce script génère un jeton de sécurité unique (jeton CSRF) et le stocke dans la session de l'utilisateur sur le serveur. Il renvoie également ce jeton au navigateur.
    *   Le JavaScript insère dynamiquement ce jeton dans un champ caché du formulaire (`<input type="hidden" name="csrf_token" ...>`).

2.  **Soumission du Formulaire par l'Utilisateur**
    *   L'utilisateur remplit les champs du formulaire et clique sur le bouton "Envoyer".
    *   Le JavaScript intercepte cet événement, empêchant le rechargement de la page.
    *   Il collecte toutes les données du formulaire, y compris le jeton CSRF et un champ "honeypot" (un champ caché destiné à piéger les robots spammeurs).

3.  **Envoi des Données au Back-end**
    *   Les données du formulaire sont envoyées via une requête `POST` à `backend/form-handler.php` en utilisant `fetch`.

4.  **Traitement par `form-handler.php`**
    *   **Vérification de la Méthode** : Le script vérifie d'abord que la requête est bien de type `POST`. Sinon, il rejette la demande.
    *   **Vérification du Honeypot** : Il vérifie si le champ "honeypot" a été rempli. Si c'est le cas, il s'agit probablement d'un bot, et le script s'arrête.
    *   **Vérification du Jeton CSRF** : Le script compare le jeton envoyé par le formulaire avec celui stocké dans la session de l'utilisateur. S'ils ne correspondent pas, la requête est rejetée pour prévenir les attaques CSRF.
    *   **Sanitisation des Données** : Toutes les données reçues sont nettoyées pour enlever les caractères potentiellement dangereux et prévenir les attaques XSS.
    *   **Identification du Formulaire** : Le script utilise un champ caché `form_type` pour identifier quel formulaire a été soumis (contact, espace-pro, etc.).
    *   **Formatage de l'E-mail** : En fonction du type de formulaire, le script formate les données en un e-mail lisible, avec un sujet approprié.
    *   **Envoi de l'E-mail** : Le script utilise la fonction `mail()` de PHP pour envoyer l'e-mail à l'adresse définie dans `config.php`. Les en-têtes de l'e-mail sont configurés pour garantir une bonne délivrabilité.
    *   **Réponse au Navigateur** : Le script renvoie une réponse au format JSON au JavaScript du navigateur pour indiquer si la soumission a réussi ou échoué.

5.  **Affichage de la Réponse à l'Utilisateur**
    *   Le JavaScript reçoit la réponse JSON du back-end.
    *   Si la réponse est un succès, un message de confirmation est affiché à l'utilisateur.
    *   En cas d'erreur, un message d'alerte informe l'utilisateur du problème.

## 3. Guide Complet pour Tester le Projet

### 3.1. Test en Local (pour les développeurs)

Pour tester le fonctionnement des formulaires en local, vous avez besoin d'un environnement de développement qui supporte PHP.

**Prérequis :**
-   Installer un serveur de développement local comme XAMPP, WAMP, MAMP ou utiliser le serveur web intégré de PHP.

**Étapes avec le serveur intégré de PHP (le plus simple) :**
1.  Ouvrez un terminal ou une invite de commande.
2.  Naviguez jusqu'à la racine du projet.
3.  Lancez le serveur de développement PHP avec la commande suivante :
    ```bash
    php -S localhost:8000
    ```
4.  Ouvrez votre navigateur web et allez à l'adresse `http://localhost:8000`.
5.  Naviguez vers une page avec un formulaire (par exemple, `http://localhost:8000/pages/contact.html`).
6.  Remplissez le formulaire et soumettez-le.

**Attention :** La fonction `mail()` de PHP ne fonctionne généralement pas "telle quelle" sur un serveur de développement local sans configuration supplémentaire d'un serveur de messagerie (SMTP). Pour vérifier que le script fonctionne, vous pouvez temporairement ajouter du code dans `form-handler.php` pour écrire les données dans un fichier de log, ou utiliser un outil comme `MailHog` pour capturer les e-mails envoyés localement.

### 3.2. Test en Production (sur Hostinger)

Le test en production est beaucoup plus simple car le serveur est déjà configuré pour envoyer des e-mails.

**Étapes :**
1.  **Accéder au Site** : Ouvrez votre navigateur et allez sur l'URL de votre site web hébergé sur Hostinger.
2.  **Aller sur une Page de Formulaire** : Naviguez vers une des pages contenant un formulaire (Contact, Espace Pro, Ambassadeur).
3.  **Remplir le Formulaire** :
    *   Remplissez le formulaire avec des données de test. Utilisez une adresse e-mail que vous pouvez consulter pour vérifier la réception.
    *   **Important** : Remplissez tous les champs obligatoires.
4.  **Soumettre le Formulaire** : Cliquez sur le bouton d'envoi.
5.  **Vérifier le Message de Succès** : Un message de confirmation devrait apparaître sur la page, indiquant que votre message a été envoyé avec succès.
6.  **Vérifier la Réception de l'E-mail** :
    *   Connectez-vous à la boîte de réception de l'adresse e-mail configurée dans `backend/config.php` (par défaut, `contact@a2s.co.ma`).
    *   Vous devriez avoir reçu un nouvel e-mail avec les informations que vous avez soumises.
    *   Vérifiez que le sujet de l'e-mail est correct et que le corps du message contient toutes les données du formulaire, bien formatées.

**Que faire en cas de problème ?**
-   Si le message de succès ne s'affiche pas, il peut y avoir une erreur JavaScript. Ouvrez les outils de développement de votre navigateur (touche F12) et regardez la console pour des messages d'erreur.
-   Si le message de succès s'affiche mais que vous ne recevez pas l'e-mail, vérifiez le dossier spam/courrier indésirable. Si l'e-mail n'est toujours pas là, il peut y avoir un problème avec la configuration de la fonction `mail()` sur le serveur Hostinger, et il faudra peut-être contacter leur support.
