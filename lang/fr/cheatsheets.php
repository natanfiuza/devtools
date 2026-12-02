<?php

/**
 * Contenu de la tool cheatsheets (F4, ADR-183).
 *
 * Les ids des elements reprennent App\Support\Cheatsheets\CheatsheetCatalog ;
 * le snippet est la seule partie qui vit dans le catalogue, car il ne change
 * pas selon la langue. Ce namespace N’EST PAS dans config/locales.php : le
 * contenu n’est envoye que sur les pages de la tool, jamais sur tout le site.
 */
return [
    'groups' => [
        'git' => [
            'title' => 'Git',
            'description' => 'Les commandes Git du quotidien : indexer, committer, brancher, synchroniser avec le distant et annuler.',
            'meta' => [
                'title' => 'Cheatsheet Git : les commandes du quotidien',
                'description' => 'Commandes Git pour le quotidien : dépôt, branches, commits, distant, stash et annulation, avec des extraits à copier.',
            ],
            'items' => [
                'git-init-clone' => [
                    'title' => 'Créer ou cloner un dépôt',
                    'description' => 'Crée un dépôt vide ou copie un dépôt existant avec son historique.',
                    'keywords' => 'dépôt repo initialiser init cloner copier',
                ],
                'git-config-user' => [
                    'title' => 'Définir l’identité de l’auteur',
                    'description' => 'Définit le nom et l’e-mail qui entrent dans chaque commit.',
                    'keywords' => 'config utilisateur nom email identité auteur',
                ],
                'git-status' => [
                    'title' => 'Vérifier l’arbre de travail',
                    'description' => 'Affiche la branche courante, les fichiers indexés et les changements en attente, en forme courte.',
                    'keywords' => 'status changements indexés branche arbre',
                ],
                'git-add' => [
                    'title' => 'Indexer des changements',
                    'description' => 'Ajoute des fichiers au prochain commit ; avec -p, vous choisissez chaque bloc.',
                    'keywords' => 'indexer add index bloc hunk',
                ],
                'git-commit' => [
                    'title' => 'Créer un commit',
                    'description' => 'Enregistre les changements indexés avec un message.',
                    'keywords' => 'commit enregistrer message',
                ],
                'git-commit-amend' => [
                    'title' => 'Modifier le dernier commit',
                    'description' => 'Rouvre le dernier commit pour ajouter des changements ou corriger le message.',
                    'keywords' => 'amend modifier corriger dernier commit',
                    'note' => 'Réécrit le dernier commit : à éviter sur une branche que d’autres ont déjà récupérée.',
                ],
                'git-log' => [
                    'title' => 'Parcourir l’historique',
                    'description' => 'Journal compact avec graphe, décorations et limité aux 20 derniers commits.',
                    'keywords' => 'log historique graphe commits',
                ],
                'git-diff' => [
                    'title' => 'Comparer les changements',
                    'description' => 'Affiche les changements non indexés ; avec --staged, ce qui est déjà dans l’index.',
                    'keywords' => 'diff comparer changements indexé',
                ],
                'git-show' => [
                    'title' => 'Inspecter un commit',
                    'description' => 'Affiche le message et le diff d’un commit donné.',
                    'keywords' => 'show inspecter commit diff',
                ],
                'git-branch' => [
                    'title' => 'Lister et supprimer des branches',
                    'description' => 'Liste les branches avec leur dernier commit ; -d supprime une branche déjà fusionnée.',
                    'keywords' => 'branche lister supprimer',
                ],
                'git-switch' => [
                    'title' => 'Changer ou créer une branche',
                    'description' => 'Passe à une autre branche ; avec -c, crée et bascule en une seule étape.',
                    'keywords' => 'switch branche créer changer checkout',
                ],
                'git-remote' => [
                    'title' => 'Gérer les distants',
                    'description' => 'Liste les distants configurés et enregistre l’origin.',
                    'keywords' => 'distant origin url ajouter',
                ],
                'git-fetch' => [
                    'title' => 'Récupérer depuis le distant',
                    'description' => 'Télécharge les nouvelles références sans fusionner et supprime les branches distantes obsolètes.',
                    'keywords' => 'fetch télécharger références prune',
                ],
                'git-pull' => [
                    'title' => 'Tirer en fast-forward',
                    'description' => 'Met à jour la branche ; --ff-only refuse de créer un commit de fusion.',
                    'keywords' => 'pull mettre à jour fast-forward ff-only',
                ],
                'git-push' => [
                    'title' => 'Publier une branche',
                    'description' => 'Envoie la branche et définit l’upstream au premier push.',
                    'keywords' => 'push publier upstream distant',
                ],
                'git-merge' => [
                    'title' => 'Fusionner une branche',
                    'description' => 'Amène une autre branche dans la branche courante ; --no-ff conserve le commit de fusion.',
                    'keywords' => 'merge fusionner no-ff',
                ],
                'git-rebase' => [
                    'title' => 'Rebaser sur une autre branche',
                    'description' => 'Rejoue vos commits au-dessus d’une autre branche, un par un.',
                    'keywords' => 'rebase rebaser historique réécrire',
                    'note' => 'Réécrit les commits de la branche : évitez de rebaser du code déjà partagé.',
                ],
                'git-stash' => [
                    'title' => 'Mettre de côté et reprendre',
                    'description' => 'Met de côté les changements non commités, liste les piles et en restaure une.',
                    'keywords' => 'stash mettre de côté pop lister travail',
                ],
                'git-restore' => [
                    'title' => 'Abandonner des changements',
                    'description' => 'Restaure un fichier depuis le dernier commit ; avec --staged, le retire de l’index.',
                    'keywords' => 'restore abandonner désindexer fichier',
                ],
                'git-reset-hard' => [
                    'title' => 'Revenir à un commit',
                    'description' => 'Déplace la branche et abandonne les changements locaux et indexés.',
                    'keywords' => 'reset hard abandonner commit',
                    'note' => 'Destructif : le travail non commité est perdu. Utilisez git stash avant.',
                ],
                'git-revert' => [
                    'title' => 'Annuler avec un nouveau commit',
                    'description' => 'Crée un commit qui annule un autre commit, sans risque sur les branches partagées.',
                    'keywords' => 'revert annuler commit',
                ],
                'git-cherry-pick' => [
                    'title' => 'Reprendre un commit précis',
                    'description' => 'Applique les changements d’un commit sur la branche courante.',
                    'keywords' => 'cherry-pick appliquer commit',
                ],
                'git-tag' => [
                    'title' => 'Créer et publier un tag',
                    'description' => 'Crée un tag de version annoté et le publie sur le distant.',
                    'keywords' => 'tag version release annoté',
                ],
                'git-blame' => [
                    'title' => 'Voir qui a modifié chaque ligne',
                    'description' => 'Affiche le commit et l’auteur de chaque ligne du fichier.',
                    'keywords' => 'blame auteur ligne historique',
                ],
            ],
        ],
        'sql' => [
            'title' => 'SQL',
            'description' => 'Requêtes et DDL du quotidien : filtres, jointures, agrégation, transactions et index.',
            'meta' => [
                'title' => 'Cheatsheet SQL : requêtes et DDL',
                'description' => 'Extraits SQL pour le quotidien : SELECT, jointures, regroupement, transactions, CREATE TABLE, ALTER et index.',
            ],
            'items' => [
                'sql-select' => [
                    'title' => 'Sélectionner des lignes avec filtre et ordre',
                    'description' => 'Lit des colonnes avec WHERE, ORDER BY et LIMIT.',
                    'keywords' => 'select requête filtre ordre limit lignes',
                ],
                'sql-select-distinct' => [
                    'title' => 'Supprimer les doublons',
                    'description' => 'Renvoie chaque valeur distincte d’une colonne une seule fois.',
                    'keywords' => 'distinct unique doublons',
                ],
                'sql-where-like' => [
                    'title' => 'Chercher par motif',
                    'description' => 'Filtre du texte par motif ; % remplace n’importe quelle suite de caractères.',
                    'keywords' => 'like motif joker recherche texte',
                ],
                'sql-where-in' => [
                    'title' => 'Filtrer sur une liste',
                    'description' => 'Accepte les lignes dont la valeur est dans la liste.',
                    'keywords' => 'in liste valeurs',
                ],
                'sql-where-between' => [
                    'title' => 'Filtrer sur un intervalle',
                    'description' => 'Accepte les valeurs entre deux bornes, toutes deux incluses.',
                    'keywords' => 'between intervalle plage',
                ],
                'sql-null-check' => [
                    'title' => 'Tester NULL',
                    'description' => 'Compare avec IS NULL ; = NULL ne correspond jamais.',
                    'keywords' => 'null is null vide',
                ],
                'sql-pagination' => [
                    'title' => 'Paginer les résultats',
                    'description' => 'Saute des lignes avec OFFSET et limite le nombre renvoyé.',
                    'keywords' => 'pagination offset limit page',
                ],
                'sql-group-by' => [
                    'title' => 'Agréger par groupe',
                    'description' => 'Regroupe les lignes et ne garde que les groupes qui passent le HAVING.',
                    'keywords' => 'group by having count agrégation',
                ],
                'sql-join' => [
                    'title' => 'Joindre deux tables',
                    'description' => 'Combine les commandes avec leurs utilisateurs par la clé étrangère.',
                    'keywords' => 'join inner clé étrangère',
                ],
                'sql-left-join' => [
                    'title' => 'Garder les lignes sans correspondance',
                    'description' => 'Liste tous les utilisateurs, avec ou sans commandes.',
                    'keywords' => 'left join outer utilisateurs commandes',
                ],
                'sql-aggregate' => [
                    'title' => 'Compter et faire la moyenne',
                    'description' => 'Résume les lignes avec des fonctions d’agrégation.',
                    'keywords' => 'count avg agrégation somme',
                ],
                'sql-case-when' => [
                    'title' => 'Valeur conditionnelle',
                    'description' => 'Calcule une colonne à partir de conditions, comme un if dans la requête.',
                    'keywords' => 'case when conditionnel if',
                ],
                'sql-insert' => [
                    'title' => 'Insérer des lignes',
                    'description' => 'Insère plusieurs lignes en une seule instruction.',
                    'keywords' => 'insert insérer valeurs lignes',
                ],
                'sql-update' => [
                    'title' => 'Mettre à jour des lignes',
                    'description' => 'Modifie les lignes listées ; sans WHERE, modifie toutes les lignes.',
                    'keywords' => 'update mettre à jour set where',
                    'note' => 'Sans WHERE, l’UPDATE touche toute la table.',
                ],
                'sql-delete' => [
                    'title' => 'Supprimer des lignes',
                    'description' => 'Supprime les lignes listées ; sans WHERE, vide la table.',
                    'keywords' => 'delete supprimer retirer lignes',
                    'note' => 'Sans WHERE, le DELETE vide la table.',
                ],
                'sql-upsert' => [
                    'title' => 'Insérer ou mettre à jour (MySQL)',
                    'description' => 'Insère la ligne et la met à jour si la clé existe déjà.',
                    'keywords' => 'upsert doublon clé conflit',
                    'note' => 'Sur PostgreSQL, utilisez INSERT ... ON CONFLICT (id) DO UPDATE SET.',
                ],
                'sql-transaction' => [
                    'title' => 'Regrouper les changements en transaction',
                    'description' => 'Applique les instructions et confirme avec COMMIT.',
                    'keywords' => 'transaction start commit rollback',
                ],
                'sql-create-table' => [
                    'title' => 'Créer une table',
                    'description' => 'Table avec clé primaire, e-mail unique et date par défaut.',
                    'keywords' => 'create table créer clé primaire',
                ],
                'sql-alter-add-column' => [
                    'title' => 'Ajouter une colonne',
                    'description' => 'Crée la colonne avec une valeur par défaut pour les lignes existantes.',
                    'keywords' => 'alter add colonne default',
                ],
                'sql-alter-drop-column' => [
                    'title' => 'Supprimer une colonne',
                    'description' => 'Retire la colonne de la table.',
                    'keywords' => 'alter drop colonne',
                    'note' => 'Les données de la colonne sont perdues ; vérifiez si le code l’utilise encore.',
                ],
                'sql-create-index' => [
                    'title' => 'Créer un index',
                    'description' => 'Accélère les recherches sur la colonne indexée.',
                    'keywords' => 'index créer vitesse',
                ],
                'sql-explain' => [
                    'title' => 'Lire le plan de la requête',
                    'description' => 'Montre comment la base compte exécuter la requête.',
                    'keywords' => 'explain plan analyze',
                ],
                'sql-show-describe' => [
                    'title' => 'Lister les tables et la structure',
                    'description' => 'Affiche les tables de la base et les colonnes d’une table.',
                    'keywords' => 'show tables describe structure',
                ],
                'sql-drop-table' => [
                    'title' => 'Supprimer une table',
                    'description' => 'Supprime la table et toutes ses lignes.',
                    'keywords' => 'drop table supprimer destructif',
                    'note' => 'Destructif : la table et ses données disparaissent.',
                ],
            ],
        ],
        'http' => [
            'title' => 'HTTP',
            'description' => 'Anatomie, méthodes, codes de statut, en-têtes et sécurité, sur une seule page.',
            'meta' => [
                'title' => 'Cheatsheet HTTP : méthodes, statuts et en-têtes',
                'description' => 'Référence HTTP : anatomie de la requête et de la réponse, méthodes, codes de statut, en-têtes, cache, CORS et sécurité, avec des extraits à copier.',
            ],
            'items' => [
                'http-request-line' => [
                    'title' => 'Anatomie de la requête',
                    'description' => 'Première ligne avec la méthode et le chemin, suivie de l’en-tête Host obligatoire.',
                    'keywords' => 'requête ligne méthode host chemin',
                ],
                'http-response-line' => [
                    'title' => 'Anatomie de la réponse',
                    'description' => 'Ligne de statut suivie des en-têtes de la réponse.',
                    'keywords' => 'réponse statut en-têtes',
                ],
                'http-methods' => [
                    'title' => 'Méthodes HTTP',
                    'description' => 'Les cinq méthodes qui couvrent la plupart des API, et ce que fait chacune.',
                    'keywords' => 'méthodes get post put patch delete',
                ],
                'http-status-2xx' => [
                    'title' => 'Codes de succès',
                    'description' => 'Les codes 2xx courants : OK, Created et No Content.',
                    'keywords' => 'statut 200 201 204 succès',
                ],
                'http-status-3xx' => [
                    'title' => 'Codes de redirection',
                    'description' => 'Redirection permanente, temporaire et validation de cache.',
                    'keywords' => 'statut 301 302 304 redirection cache',
                ],
                'http-status-4xx' => [
                    'title' => 'Codes d’erreur client',
                    'description' => 'Les codes 4xx qu’une API renvoie le plus souvent.',
                    'keywords' => 'statut 400 401 403 404 422 429 erreur',
                ],
                'http-status-5xx' => [
                    'title' => 'Codes d’erreur serveur',
                    'description' => 'Défaillances du serveur et délais dépassés.',
                    'keywords' => 'statut 500 502 503 504 erreur serveur',
                ],
                'http-headers-common' => [
                    'title' => 'En-têtes de requête courants',
                    'description' => 'Acceptation, type de contenu, authentification et langue.',
                    'keywords' => 'en-têtes accept content type authorization langue',
                ],
                'http-auth-basic' => [
                    'title' => 'Authentification Basic',
                    'description' => 'Envoie l’utilisateur et le mot de passe encodés en base64.',
                    'keywords' => 'basic auth base64 identifiants',
                    'note' => 'Le base64 n’est pas du chiffrement : à n’utiliser que sur HTTPS.',
                ],
                'http-auth-bearer' => [
                    'title' => 'Jeton Bearer',
                    'description' => 'Envoie le jeton d’accès dans l’en-tête Authorization.',
                    'keywords' => 'bearer token authorization',
                ],
                'http-content-types' => [
                    'title' => 'Types de contenu',
                    'description' => 'Les formats les plus utilisés dans les requêtes et réponses d’API.',
                    'keywords' => 'content type json multipart form',
                ],
                'http-cache-control' => [
                    'title' => 'Contrôle du cache',
                    'description' => 'Définit combien de temps une réponse peut être mise en cache ou l’interdit.',
                    'keywords' => 'cache control max-age no-store',
                ],
                'http-etag' => [
                    'title' => 'ETag et requête conditionnelle',
                    'description' => 'Compare les versions et économise du trafic avec 304 Not Modified.',
                    'keywords' => 'etag if-none-match 304 cache',
                ],
                'http-conditional' => [
                    'title' => 'Conditionnel par date',
                    'description' => 'Demande la ressource seulement si elle a changé après la date.',
                    'keywords' => 'if-modified-since date',
                ],
                'http-cors' => [
                    'title' => 'En-têtes CORS',
                    'description' => 'Autorise ou restreint les requêtes cross-origin faites par le navigateur.',
                    'keywords' => 'cors origin méthodes en-têtes',
                ],
                'http-cookies' => [
                    'title' => 'Cookie de session',
                    'description' => 'Définit un cookie sécurisé que JavaScript ne peut pas lire.',
                    'keywords' => 'cookie set-cookie httponly secure samesite',
                ],
                'http-redirect' => [
                    'title' => 'Rediriger',
                    'description' => 'Envoie le client vers une autre URL avec Location.',
                    'keywords' => 'rediriger location 302',
                ],
                'http-query-string' => [
                    'title' => 'Query string',
                    'description' => 'Paramètres après le point d’interrogation : recherche, page et tri.',
                    'keywords' => 'query string paramètres recherche page',
                ],
                'http-range' => [
                    'title' => 'Contenu partiel',
                    'description' => 'Demande une plage d’octets, utilisé pour les téléchargements et la vidéo.',
                    'keywords' => 'range octets contenu partiel',
                ],
                'http-compression' => [
                    'title' => 'Compression',
                    'description' => 'Négocie gzip ou brotli entre le client et le serveur.',
                    'keywords' => 'compression gzip br accept-encoding',
                ],
                'http-forwarded' => [
                    'title' => 'En-têtes de proxy',
                    'description' => 'Transportent l’IP et le protocole d’origine derrière un proxy.',
                    'keywords' => 'x-forwarded-for proxy ip protocole',
                    'note' => 'Ne faites confiance à ces en-têtes que si votre propre proxy les écrit.',
                ],
                'http-request-id' => [
                    'title' => 'Identifiant de la requête',
                    'description' => 'Corrèle les logs et les traces d’une même requête.',
                    'keywords' => 'x-request-id trace corrélation',
                ],
                'http-security-headers' => [
                    'title' => 'En-têtes de sécurité',
                    'description' => 'HSTS, protection contre le reniflage et politique de referrer.',
                    'keywords' => 'sécurité hsts nosniff referrer',
                ],
                'http-curl' => [
                    'title' => 'Inspecter avec curl',
                    'description' => 'Affiche les en-têtes avec -i et envoie un POST JSON.',
                    'keywords' => 'curl ligne de commande requête',
                ],
            ],
        ],
        'shell' => [
            'title' => 'Shell',
            'description' => 'Fichiers, processus, permissions, archives et accès distant, sans deviner l’option.',
            'meta' => [
                'title' => 'Cheatsheet Shell : fichiers, processus et réseau',
                'description' => 'Commandes shell pour le quotidien : navigation, recherche, permissions, archives, SSH, rsync et cron, avec des extraits à copier.',
            ],
            'items' => [
                'shell-navigate' => [
                    'title' => 'Parcourir le système de fichiers',
                    'description' => 'Change de répertoire, affiche le chemin actuel et liste les fichiers en détail.',
                    'keywords' => 'cd pwd ls répertoire chemin naviguer',
                ],
                'shell-find-file' => [
                    'title' => 'Trouver des fichiers par nom',
                    'description' => 'Cherche dans l’arborescence les fichiers avec l’extension donnée.',
                    'keywords' => 'find fichiers nom recherche',
                ],
                'shell-find-content' => [
                    'title' => 'Chercher dans les fichiers',
                    'description' => 'Cherche un terme récursivement et affiche les numéros de ligne.',
                    'keywords' => 'grep recherche texte récursif',
                ],
                'shell-sed-replace' => [
                    'title' => 'Remplacer du texte dans un fichier',
                    'description' => 'Remplace toutes les occurrences directement dans le fichier.',
                    'keywords' => 'sed remplacer texte fichier',
                    'note' => 'Sur macOS, utilisez sed -i suivi d’un argument vide au lieu de sed -i seul.',
                ],
                'shell-tail-log' => [
                    'title' => 'Suivre un journal',
                    'description' => 'Affiche la fin du fichier et continue d’imprimer les nouvelles lignes.',
                    'keywords' => 'tail journal suivre',
                ],
                'shell-head-tail' => [
                    'title' => 'Lire le début et la fin',
                    'description' => 'Affiche les premières ou les dernières lignes d’un fichier.',
                    'keywords' => 'head tail lignes fichier',
                ],
                'shell-disk-usage' => [
                    'title' => 'Vérifier l’espace disque',
                    'description' => 'Affiche l’espace libre par volume et la taille de chaque élément.',
                    'keywords' => 'df du disque espace utilisation',
                ],
                'shell-process-list' => [
                    'title' => 'Lister les processus',
                    'description' => 'Liste les processus en cours et filtre par nom.',
                    'keywords' => 'ps processus lister grep',
                ],
                'shell-kill' => [
                    'title' => 'Arrêter un processus',
                    'description' => 'Demande au processus de s’arrêter ; avec -9, il est tué.',
                    'keywords' => 'kill pid signal processus',
                    'note' => 'Essayez kill sans -9 d’abord : SIGTERM laisse le processus se nettoyer.',
                ],
                'shell-ports' => [
                    'title' => 'Voir les ports ouverts',
                    'description' => 'Liste les ports utilisés et montre quel processus écoute sur un port.',
                    'keywords' => 'ports ss lsof écouter',
                ],
                'shell-permissions' => [
                    'title' => 'Changer les permissions',
                    'description' => 'Donne la lecture et l’écriture ou rend un script exécutable.',
                    'keywords' => 'chmod permissions exécutable',
                ],
                'shell-ownership' => [
                    'title' => 'Changer le propriétaire',
                    'description' => 'Transfère la propriété d’une arborescence à l’utilisateur courant.',
                    'keywords' => 'chown propriétaire utilisateur groupe',
                ],
                'shell-tar' => [
                    'title' => 'Créer et extraire un tar.gz',
                    'description' => 'Compresse un répertoire en .tar.gz et l’extrait.',
                    'keywords' => 'tar gzip compresser archive',
                ],
                'shell-zip' => [
                    'title' => 'Créer et extraire un zip',
                    'description' => 'Compresse un répertoire en .zip et l’extrait.',
                    'keywords' => 'zip unzip compresser archive',
                ],
                'shell-download' => [
                    'title' => 'Télécharger un fichier',
                    'description' => 'Enregistre un fichier depuis une URL avec curl ou wget.',
                    'keywords' => 'curl wget télécharger url',
                ],
                'shell-ssh' => [
                    'title' => 'Se connecter en SSH',
                    'description' => 'Ouvre un shell distant sur le serveur.',
                    'keywords' => 'ssh distant serveur',
                ],
                'shell-scp' => [
                    'title' => 'Copier en SCP',
                    'description' => 'Copie un fichier vers un chemin distant via SSH.',
                    'keywords' => 'scp copier distant',
                ],
                'shell-rsync' => [
                    'title' => 'Synchroniser des répertoires',
                    'description' => 'Ne copie que ce qui a changé et supprime le surplus sur la destination.',
                    'keywords' => 'rsync synchroniser delete',
                    'note' => '--delete supprime sur la destination les fichiers qui n’existent plus à la source.',
                ],
                'shell-env' => [
                    'title' => 'Variables d’environnement',
                    'description' => 'Exporte une variable pour la session et affiche sa valeur.',
                    'keywords' => 'export env variables printenv',
                ],
                'shell-history' => [
                    'title' => 'Réutiliser les commandes récentes',
                    'description' => 'Liste les dernières commandes ; !! répète la dernière.',
                    'keywords' => 'history historique commandes',
                ],
                'shell-cron' => [
                    'title' => 'Planifier des tâches avec cron',
                    'description' => 'Édite la crontab et lance le planificateur toutes les cinq minutes.',
                    'keywords' => 'cron crontab planifier',
                ],
                'shell-rm-rf' => [
                    'title' => 'Supprimer une arborescence',
                    'description' => 'Supprime un répertoire et tout ce qu’il contient.',
                    'keywords' => 'rm supprimer effacer récursif',
                    'note' => 'Irréversible et sans confirmation : vérifiez le chemin avant d’appuyer sur Entrée.',
                ],
                'shell-symlink' => [
                    'title' => 'Créer un lien symbolique',
                    'description' => 'Crée un raccourci qui pointe vers un chemin cible.',
                    'keywords' => 'ln symlink lien raccourci',
                ],
                'shell-which' => [
                    'title' => 'Localiser un exécutable',
                    'description' => 'Affiche le chemin de la commande que le shell exécuterait.',
                    'keywords' => 'which commande chemin',
                ],
            ],
        ],
        'docker' => [
            'title' => 'Docker',
            'description' => 'Conteneurs et Compose : lancer, construire, publier et nettoyer sans laisser de données derrière.',
            'meta' => [
                'title' => 'Cheatsheet Docker : conteneurs et Compose',
                'description' => 'Commandes Docker et Compose pour le quotidien : conteneurs, images, volumes, réseaux et nettoyage, avec des extraits à copier.',
            ],
            'items' => [
                'docker-run' => [
                    'title' => 'Lancer un conteneur',
                    'description' => 'Démarre nginx en arrière-plan, nommé et avec le port mappé.',
                    'keywords' => 'lancer conteneur port nom arrière-plan',
                ],
                'docker-run-interactive' => [
                    'title' => 'Ouvrir un shell dans le conteneur',
                    'description' => 'Lance une image temporaire et ouvre bash ; --rm supprime le conteneur à la sortie.',
                    'keywords' => 'lancer interactif shell bash temporaire',
                ],
                'docker-ps' => [
                    'title' => 'Lister les conteneurs',
                    'description' => 'Affiche les conteneurs en cours ; -a inclut les arrêtés.',
                    'keywords' => 'ps conteneurs lister en cours',
                ],
                'docker-logs' => [
                    'title' => 'Suivre les logs du conteneur',
                    'description' => 'Affiche la sortie du conteneur et continue de la suivre.',
                    'keywords' => 'logs suivre conteneur sortie',
                ],
                'docker-exec' => [
                    'title' => 'Exécuter une commande à l’intérieur',
                    'description' => 'Ouvre un shell dans un conteneur en cours.',
                    'keywords' => 'exec shell commande conteneur',
                ],
                'docker-stop-start' => [
                    'title' => 'Arrêter et démarrer',
                    'description' => 'Arrête ou démarre un conteneur sans le supprimer.',
                    'keywords' => 'arrêter démarrer conteneur',
                ],
                'docker-rm' => [
                    'title' => 'Supprimer un conteneur',
                    'description' => 'Supprime un conteneur arrêté.',
                    'keywords' => 'rm supprimer conteneur',
                ],
                'docker-pull' => [
                    'title' => 'Télécharger une image',
                    'description' => 'Télécharge l’image et son tag depuis le registry.',
                    'keywords' => 'pull image tag registry télécharger',
                ],
                'docker-build' => [
                    'title' => 'Construire une image',
                    'description' => 'Construit l’image à partir du Dockerfile du répertoire courant.',
                    'keywords' => 'build image dockerfile construire',
                ],
                'docker-tag' => [
                    'title' => 'Étiqueter une image',
                    'description' => 'Crée un nom avec registry et version.',
                    'keywords' => 'tag image version registry',
                ],
                'docker-push' => [
                    'title' => 'Publier une image',
                    'description' => 'Envoie l’image étiquetée vers le registry.',
                    'keywords' => 'push publier registry',
                ],
                'docker-compose-up' => [
                    'title' => 'Démarrer le projet Compose',
                    'description' => 'Démarre les services en arrière-plan et les liste.',
                    'keywords' => 'compose up services arrière-plan',
                ],
                'docker-compose-down' => [
                    'title' => 'Arrêter le projet Compose',
                    'description' => 'Arrête et supprime les conteneurs et le réseau.',
                    'keywords' => 'compose down arrêter supprimer',
                    'note' => 'Avec -v, supprime aussi les volumes nommés, y compris les données stockées.',
                ],
                'docker-compose-logs' => [
                    'title' => 'Suivre les logs d’un service',
                    'description' => 'Affiche les logs d’un service et continue de les suivre.',
                    'keywords' => 'compose logs suivre',
                ],
                'docker-compose-exec' => [
                    'title' => 'Ouvrir un shell dans un service',
                    'description' => 'Exécute une commande dans le service en cours.',
                    'keywords' => 'compose exec service',
                ],
                'docker-volumes' => [
                    'title' => 'Lister et nettoyer les volumes',
                    'description' => 'Liste les volumes et supprime ceux qui ne sont plus utilisés.',
                    'keywords' => 'volumes prune données',
                    'note' => 'Le prune supprime les volumes qu’aucun conteneur n’utilise plus ; les données partent avec eux.',
                ],
                'docker-network' => [
                    'title' => 'Lister et créer des réseaux',
                    'description' => 'Liste les réseaux et en crée un pour le projet.',
                    'keywords' => 'network réseau créer lister',
                ],
                'docker-inspect' => [
                    'title' => 'Inspecter l’état',
                    'description' => 'Lit un champ du conteneur avec --format.',
                    'keywords' => 'inspect état format',
                ],
                'docker-cp' => [
                    'title' => 'Copier des fichiers',
                    'description' => 'Copie un fichier du conteneur vers l’hôte.',
                    'keywords' => 'cp copier fichiers conteneur',
                ],
                'docker-stats' => [
                    'title' => 'Voir l’utilisation des ressources',
                    'description' => 'Affiche CPU et mémoire une fois, sans suivre.',
                    'keywords' => 'stats cpu mémoire',
                ],
                'docker-prune' => [
                    'title' => 'Nettoyer les ressources inutilisées',
                    'description' => 'Supprime les conteneurs arrêtés, les réseaux inutilisés et les images orphelines.',
                    'keywords' => 'prune nettoyer images système',
                    'note' => 'Avec -a, supprime aussi les images qu’aucun conteneur n’utilise.',
                ],
                'docker-compose-config' => [
                    'title' => 'Valider le fichier Compose',
                    'description' => 'Affiche la configuration résolue et attrape les erreurs de syntaxe.',
                    'keywords' => 'compose config valider yaml',
                ],
            ],
        ],
    ],
];
