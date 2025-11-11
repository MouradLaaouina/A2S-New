# README du Projet Alliance Synergie Santé

Ce document fournit une vue d'ensemble complète du projet de site web pour Alliance Synergie Santé, y compris son architecture, le fonctionnement de son back-end de formulaire, et des instructions détaillées pour les tests et l'administration.

## 1. Détails du Projet

Ce projet est un site web statique pour Alliance Synergie Santé, développé avec les technologies web standard :
-   **HTML5** pour la structure du contenu.
-   **CSS3** pour le style et la mise en page.
-   **JavaScript** pour l'interactivité et la soumission de formulaires asynchrones.

Le site comprend plusieurs pages, dont une page d'accueil, des pages d'information sur l'entreprise et plusieurs formulaires pour l'interaction avec les utilisateurs (contact, espace professionnel, ambassadeurs).

### 1.1. Architecture du Back-end

Pour gérer les soumissions de formulaires de manière centralisée et sécurisée, un back-end en **PHP** a été développé. Cette technologie a été choisie pour sa large compatibilité avec les hébergeurs, notamment Hostinger.

Le back-end est situé dans le répertoire `/backend` et se compose de plusieurs fichiers clés :
-   `form-handler.php`: Le script principal qui traite toutes les soumissions de formulaires, les envoie par e-mail et les enregistre dans la base de données.
-   `config.php`: Un fichier de configuration pour stocker des paramètres sensibles, comme l'adresse e-mail de destination.
-   `csrf-token.php`: Un script qui génère un jeton de sécurité (CSRF) pour protéger les formulaires contre les attaques.
-   `db/database.sqlite`: Une base de données **SQLite** qui stocke toutes les soumissions de formulaires et les utilisateurs de l'administration.
-   `init_db.php`: Un script d'initialisation à exécuter une seule fois pour créer la base de données.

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
    *   **Vérification de la Sécurité** : Le script valide la méthode de la requête, le champ honeypot et le jeton CSRF.
    *   **Sanitisation des Données** : Toutes les données reçues sont nettoyées pour prévenir les attaques XSS.
    *   **Envoi de l'E-mail** : Le script envoie un e-mail de notification avec les données du formulaire à l'adresse configurée.
    *   **Enregistrement en Base de Données** : Après l'envoi de l'e-mail, le script enregistre une copie de la soumission dans la base de données SQLite.
    *   **Réponse au Navigateur** : Le script renvoie une réponse au format JSON au JavaScript du navigateur pour indiquer si la soumission a réussi ou échoué.

### 2.1. Diagramme de Séquence du Traitement de Formulaire

Le diagramme suivant illustre le flux de communication lors de la soumission d'un formulaire :

```mermaid
sequenceDiagram
    participant Browser as Utilisateur (Frontend)
    participant CSRFScript as csrf-token.php
    participant FormHandler as form-handler.php
    participant Database as Base de Données (SQLite)
    participant MailServer as Serveur Mail

    Note over Browser: 1. Chargement de la page du formulaire

    Browser->>+CSRFScript: GET /backend/csrf-token.php
    CSRFScript-->>-Browser: 2. Retourne le jeton CSRF

    Note over Browser: 3. L'utilisateur remplit et soumet le formulaire

    Browser->>+FormHandler: POST /backend/form-handler.php (avec données + jeton)

    FormHandler->>FormHandler: 4. Vérifications de sécurité (CSRF, Honeypot, etc.)

    Note right of FormHandler: 5. Traitement et envoi de l'email

    FormHandler->>+MailServer: 6. Envoi de l'email formaté
    MailServer-->>-FormHandler: Confirmation d'envoi

    Note right of FormHandler: 7. Enregistrement en base de données

    FormHandler->>+Database: 8. INSERT INTO form_submissions (...)
    Database-->>-FormHandler: Confirmation d'insertion

    FormHandler-->>-Browser: 9. Retourne une réponse JSON de succès

    Note over Browser: 10. Affiche le message de succès à l'utilisateur
```

5.  **Affichage de la Réponse à l'Utilisateur**
    *   Le JavaScript reçoit la réponse JSON du back-end.
    *   Si la réponse est un succès, un message de confirmation est affiché à l'utilisateur.
    *   En cas d'erreur, un message d'alerte informe l'utilisateur du problème.

## 3. Interface d'Administration

Une interface d'administration sécurisée est disponible pour visualiser et gérer toutes les soumissions de formulaires.

### 3.1. Accès à l'Administration
-   L'interface est accessible via le répertoire `/admin` (par exemple, `https://www.votresite.com/admin`).
-   L'accès est protégé par un système de connexion. Les identifiants par défaut sont :
    -   **Nom d'utilisateur :** `admin`
    -   **Mot de passe :** `admin`
-   **IMPORTANT :** Il est crucial de changer ce mot de passe par défaut.

### 3.2. Fonctionnalités
-   **Visualisation des Soumissions** : Un tableau de bord affiche toutes les soumissions avec leur date, leur type et les données soumises.
-   **Recherche et Filtre** : Vous pouvez rechercher des soumissions par mot-clé ou filtrer par type de formulaire.
-   **Tri** : Les colonnes du tableau peuvent être triées par ordre alphabétique ou chronologique.
-   **Export CSV** : Une fonction permet d'exporter toutes les soumissions dans un fichier CSV pour une analyse externe.

## 4. Guide Complet pour Tester le Projet

### 4.1. Test en Local (pour les développeurs)

**Prérequis :**
-   Installer PHP et l'extension `php-sqlite3`.

**Étapes d'Initialisation (à faire une seule fois) :**
1.  Ouvrez un terminal ou une invite de commande à la racine du projet.
2.  Exécutez le script d'initialisation de la base de données :
    ```bash
    php backend/init_db.php
    ```
    Cela créera la base de données et l'utilisateur `admin` par défaut.

**Lancement du Serveur de Test :**
1.  Dans le terminal, lancez le serveur de développement PHP :
    ```bash
    php -S localhost:8000
    ```
2.  Ouvrez votre navigateur web et allez à l'adresse `http://localhost:8000`.
3.  Testez les formulaires et l'interface d'administration (`http://localhost:8000/admin`).

**Attention :** La fonction `mail()` de PHP nécessite une configuration SMTP pour fonctionner en local. Pour tester, vérifiez que les données sont bien enregistrées dans la base de données via l'interface d'administration.

### 4.2. Test en Production (sur Hostinger)

Le test en production est plus simple car le serveur est déjà configuré.

**Étapes :**
1.  **Initialiser la Base de Données** : Lors du premier déploiement, vous devrez exécuter le script `init_db.php` une fois. Vous pouvez le faire via un terminal SSH si vous y avez accès, ou en le visitant temporairement dans votre navigateur (`https://www.votresite.com/backend/init_db.php`). **Supprimez ou protégez ce fichier après utilisation !**
2.  **Tester les Formulaires** : Remplissez et soumettez chaque formulaire sur le site en ligne. Vérifiez que le message de succès s'affiche.
3.  **Tester l'Administration** :
    *   Connectez-vous à l'interface d'administration (`/admin`).
    *   Vérifiez que les soumissions que vous venez de faire apparaissent dans le tableau de bord.
    *   Testez les fonctionnalités de recherche, de filtre, de tri et d'export CSV.
4.  **Vérifier la Réception des E-mails** : Connectez-vous à la boîte de réception de l'adresse e-mail configurée et assurez-vous de recevoir les notifications pour chaque soumission.
