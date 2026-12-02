<?php

/**
 * Content of the cheatsheets tool (F4, ADR-183).
 *
 * Item ids mirror App\Support\Cheatsheets\CheatsheetCatalog; the snippet is
 * the only part that lives in the catalog, because it does not change with the
 * language. This namespace is NOT listed in config/locales.php: the content is
 * sent only on the cheatsheet pages, never on every Inertia page.
 */
return [
    'groups' => [
        'git' => [
            'title' => 'Git',
            'description' => 'The everyday Git commands: stage, commit, branch, sync with the remote and undo.',
            'meta' => [
                'title' => 'Git cheat sheet: the everyday commands',
                'description' => 'Git commands for everyday use: repository, branches, commits, remote, stash and undo, with copyable snippets.',
            ],
            'items' => [
                'git-init-clone' => [
                    'title' => 'Start or clone a repository',
                    'description' => 'Creates an empty repository or copies an existing one with its history.',
                    'keywords' => 'repository repo initialize init clone copy',
                ],
                'git-config-user' => [
                    'title' => 'Set the author identity',
                    'description' => 'Defines the name and e-mail that go into each commit.',
                    'keywords' => 'config user name email identity author',
                ],
                'git-status' => [
                    'title' => 'Check the working tree',
                    'description' => 'Shows the current branch, staged files and pending changes in short form.',
                    'keywords' => 'status changes staged branch working tree',
                ],
                'git-add' => [
                    'title' => 'Stage changes',
                    'description' => 'Adds files to the next commit; with -p you choose each hunk.',
                    'keywords' => 'stage add index hunk',
                ],
                'git-commit' => [
                    'title' => 'Create a commit',
                    'description' => 'Records the staged changes with a message.',
                    'keywords' => 'commit save message',
                ],
                'git-commit-amend' => [
                    'title' => 'Amend the last commit',
                    'description' => 'Reopens the last commit to add changes or fix the message.',
                    'keywords' => 'amend rewrite fix last commit',
                    'note' => 'Rewrites the last commit: avoid it on branches other people already pulled.',
                ],
                'git-log' => [
                    'title' => 'Browse the history',
                    'description' => 'Compact log with graph, decorations and limited to the latest 20 commits.',
                    'keywords' => 'log history graph decorate commits',
                ],
                'git-diff' => [
                    'title' => 'Compare changes',
                    'description' => 'Shows unstaged changes; with --staged, what is already in the index.',
                    'keywords' => 'diff compare changes staged',
                ],
                'git-show' => [
                    'title' => 'Inspect a commit',
                    'description' => 'Shows the message and the diff of a specific commit.',
                    'keywords' => 'show inspect commit diff',
                ],
                'git-branch' => [
                    'title' => 'List and delete branches',
                    'description' => 'Lists branches with their last commit; -d deletes a branch already merged.',
                    'keywords' => 'branch list delete',
                ],
                'git-switch' => [
                    'title' => 'Change or create a branch',
                    'description' => 'Moves to another branch; with -c it creates and switches in one step.',
                    'keywords' => 'switch branch create checkout',
                ],
                'git-remote' => [
                    'title' => 'Manage remotes',
                    'description' => 'Lists configured remotes and registers the origin.',
                    'keywords' => 'remote origin url add',
                ],
                'git-fetch' => [
                    'title' => 'Fetch from remotes',
                    'description' => 'Downloads new refs without merging and removes stale remote branches.',
                    'keywords' => 'fetch download refs prune',
                ],
                'git-pull' => [
                    'title' => 'Pull with fast-forward',
                    'description' => 'Updates the branch; --ff-only refuses to create a merge commit.',
                    'keywords' => 'pull update fast-forward ff-only',
                ],
                'git-push' => [
                    'title' => 'Publish a branch',
                    'description' => 'Sends the branch and sets the upstream on the first push.',
                    'keywords' => 'push publish upstream remote',
                ],
                'git-merge' => [
                    'title' => 'Merge a branch',
                    'description' => 'Brings another branch into the current one; --no-ff keeps the merge commit.',
                    'keywords' => 'merge no-ff join',
                ],
                'git-rebase' => [
                    'title' => 'Rebase onto another branch',
                    'description' => 'Reapplies your commits on top of another branch, one by one.',
                    'keywords' => 'rebase history rewrite',
                    'note' => 'Rewrites the commits of the branch: avoid rebasing code that is already shared.',
                ],
                'git-stash' => [
                    'title' => 'Stash and restore work',
                    'description' => 'Saves uncommitted changes aside, lists the stashes and brings one back.',
                    'keywords' => 'stash save pop list work in progress',
                ],
                'git-restore' => [
                    'title' => 'Discard changes',
                    'description' => 'Restores a file from the last commit; with --staged, unstages.',
                    'keywords' => 'restore discard unstage file',
                ],
                'git-reset-hard' => [
                    'title' => 'Reset to a commit',
                    'description' => 'Moves the branch and discards local changes and staged files.',
                    'keywords' => 'reset hard discard commit',
                    'note' => 'Destructive: uncommitted work is lost. Use git stash first.',
                ],
                'git-revert' => [
                    'title' => 'Undo with a new commit',
                    'description' => 'Creates a commit that reverses another one, safe on shared branches.',
                    'keywords' => 'revert undo commit',
                ],
                'git-cherry-pick' => [
                    'title' => 'Bring a specific commit',
                    'description' => 'Applies the changes of one commit onto the current branch.',
                    'keywords' => 'cherry-pick apply commit',
                ],
                'git-tag' => [
                    'title' => 'Create and publish a tag',
                    'description' => 'Creates an annotated version tag and publishes it to the remote.',
                    'keywords' => 'tag version release annotated',
                ],
                'git-blame' => [
                    'title' => 'See who changed each line',
                    'description' => 'Shows the commit and author of every line in the file.',
                    'keywords' => 'blame author line history',
                ],
            ],
        ],
        'sql' => [
            'title' => 'SQL',
            'description' => 'Queries and DDL that solve the day to day: filters, joins, aggregation, transactions and indexes.',
            'meta' => [
                'title' => 'SQL cheat sheet: queries and DDL',
                'description' => 'SQL snippets for everyday use: SELECT, joins, grouping, transactions, CREATE TABLE, ALTER and indexes.',
            ],
            'items' => [
                'sql-select' => [
                    'title' => 'Select rows with filter and order',
                    'description' => 'Reads columns with WHERE, ORDER BY and LIMIT.',
                    'keywords' => 'select query filter order limit rows',
                ],
                'sql-select-distinct' => [
                    'title' => 'Remove duplicates',
                    'description' => 'Returns each distinct value of a column once.',
                    'keywords' => 'distinct unique duplicates',
                ],
                'sql-where-like' => [
                    'title' => 'Search by pattern',
                    'description' => 'Filters text by pattern; % matches any sequence of characters.',
                    'keywords' => 'like pattern wildcard search text',
                ],
                'sql-where-in' => [
                    'title' => 'Filter by a list',
                    'description' => 'Accepts rows whose value is in the list.',
                    'keywords' => 'in list values',
                ],
                'sql-where-between' => [
                    'title' => 'Filter by range',
                    'description' => 'Accepts values between two limits, both included.',
                    'keywords' => 'between range',
                ],
                'sql-null-check' => [
                    'title' => 'Test NULL',
                    'description' => 'Compares with IS NULL; = NULL never matches.',
                    'keywords' => 'null is null empty',
                ],
                'sql-pagination' => [
                    'title' => 'Paginate results',
                    'description' => 'Skips rows with OFFSET and limits how many come back.',
                    'keywords' => 'pagination offset limit page',
                ],
                'sql-group-by' => [
                    'title' => 'Aggregate by group',
                    'description' => 'Groups rows and keeps only the groups that pass HAVING.',
                    'keywords' => 'group by having count aggregate',
                ],
                'sql-join' => [
                    'title' => 'Join two tables',
                    'description' => 'Combines orders with their users through the foreign key.',
                    'keywords' => 'join inner foreign key',
                ],
                'sql-left-join' => [
                    'title' => 'Keep rows without a match',
                    'description' => 'Lists every user, with or without orders.',
                    'keywords' => 'left join outer users orders',
                ],
                'sql-aggregate' => [
                    'title' => 'Count and average',
                    'description' => 'Summarizes rows with aggregate functions.',
                    'keywords' => 'count avg aggregate sum',
                ],
                'sql-case-when' => [
                    'title' => 'Conditional value',
                    'description' => 'Computes a column from conditions, like an if inside the query.',
                    'keywords' => 'case when conditional if',
                ],
                'sql-insert' => [
                    'title' => 'Insert rows',
                    'description' => 'Inserts several rows in a single statement.',
                    'keywords' => 'insert values rows',
                ],
                'sql-update' => [
                    'title' => 'Update rows',
                    'description' => 'Changes the listed rows; without WHERE it changes every row.',
                    'keywords' => 'update set where',
                    'note' => 'Without WHERE the UPDATE touches the whole table.',
                ],
                'sql-delete' => [
                    'title' => 'Delete rows',
                    'description' => 'Removes the listed rows; without WHERE it empties the table.',
                    'keywords' => 'delete remove rows',
                    'note' => 'Without WHERE the DELETE empties the table.',
                ],
                'sql-upsert' => [
                    'title' => 'Insert or update (MySQL)',
                    'description' => 'Inserts the row and updates it if the key already exists.',
                    'keywords' => 'upsert duplicate key conflict',
                    'note' => 'PostgreSQL uses INSERT ... ON CONFLICT (id) DO UPDATE SET.',
                ],
                'sql-transaction' => [
                    'title' => 'Group changes in a transaction',
                    'description' => 'Applies the statements and confirms with COMMIT.',
                    'keywords' => 'transaction start commit rollback',
                ],
                'sql-create-table' => [
                    'title' => 'Create a table',
                    'description' => 'Table with primary key, unique e-mail and default date.',
                    'keywords' => 'create table primary key',
                ],
                'sql-alter-add-column' => [
                    'title' => 'Add a column',
                    'description' => 'Creates a column with a default for the rows that already exist.',
                    'keywords' => 'alter add column default',
                ],
                'sql-alter-drop-column' => [
                    'title' => 'Drop a column',
                    'description' => 'Removes the column from the table.',
                    'keywords' => 'alter drop column',
                    'note' => 'The data in the column is lost; check whether code still uses it.',
                ],
                'sql-create-index' => [
                    'title' => 'Create an index',
                    'description' => 'Speeds up lookups by the indexed column.',
                    'keywords' => 'index create speed',
                ],
                'sql-explain' => [
                    'title' => 'Read the query plan',
                    'description' => 'Shows how the database intends to execute the query.',
                    'keywords' => 'explain plan analyze',
                ],
                'sql-show-describe' => [
                    'title' => 'List tables and structure',
                    'description' => 'Shows the tables in the database and the columns of one table.',
                    'keywords' => 'show tables describe structure',
                ],
                'sql-drop-table' => [
                    'title' => 'Drop a table',
                    'description' => 'Removes the table and all of its rows.',
                    'keywords' => 'drop table destructive',
                    'note' => 'Destructive: the table and its data disappear.',
                ],
            ],
        ],
        'http' => [
            'title' => 'HTTP',
            'description' => 'Anatomy, methods, status codes, headers and security, in one page.',
            'meta' => [
                'title' => 'HTTP cheat sheet: methods, status codes and headers',
                'description' => 'HTTP reference: request and response anatomy, methods, status codes, headers, cache, CORS and security, with copyable snippets.',
            ],
            'items' => [
                'http-request-line' => [
                    'title' => 'Request anatomy',
                    'description' => 'First line with method and path, followed by the mandatory Host header.',
                    'keywords' => 'request line method host path',
                ],
                'http-response-line' => [
                    'title' => 'Response anatomy',
                    'description' => 'Status line followed by the response headers.',
                    'keywords' => 'response status line headers',
                ],
                'http-methods' => [
                    'title' => 'HTTP methods',
                    'description' => 'The five methods that cover most APIs, and what each one does.',
                    'keywords' => 'methods get post put patch delete',
                ],
                'http-status-2xx' => [
                    'title' => 'Success status codes',
                    'description' => 'The common 2xx codes: OK, Created and No Content.',
                    'keywords' => 'status 200 201 204 success',
                ],
                'http-status-3xx' => [
                    'title' => 'Redirection codes',
                    'description' => 'Permanent redirect, temporary redirect and cache validation.',
                    'keywords' => 'status 301 302 304 redirect cache',
                ],
                'http-status-4xx' => [
                    'title' => 'Client error codes',
                    'description' => 'The 4xx codes an API usually returns.',
                    'keywords' => 'status 400 401 403 404 422 429 error',
                ],
                'http-status-5xx' => [
                    'title' => 'Server error codes',
                    'description' => 'Server failures and timeouts.',
                    'keywords' => 'status 500 502 503 504 server error',
                ],
                'http-headers-common' => [
                    'title' => 'Common request headers',
                    'description' => 'Accept, content type, authentication and language.',
                    'keywords' => 'headers accept content type authorization language',
                ],
                'http-auth-basic' => [
                    'title' => 'Basic authentication',
                    'description' => 'Sends user and password encoded in base64.',
                    'keywords' => 'basic auth base64 credentials',
                    'note' => 'Base64 is not encryption: only use it over HTTPS.',
                ],
                'http-auth-bearer' => [
                    'title' => 'Bearer token',
                    'description' => 'Sends the access token in the Authorization header.',
                    'keywords' => 'bearer token authorization',
                ],
                'http-content-types' => [
                    'title' => 'Content types',
                    'description' => 'The formats used most in API requests and responses.',
                    'keywords' => 'content type json multipart form',
                ],
                'http-cache-control' => [
                    'title' => 'Cache control',
                    'description' => 'Defines how long a response may be cached or forbids caching.',
                    'keywords' => 'cache control max-age no-store',
                ],
                'http-etag' => [
                    'title' => 'ETag and conditional request',
                    'description' => 'Compares versions and saves traffic with 304 Not Modified.',
                    'keywords' => 'etag if-none-match 304 cache',
                ],
                'http-conditional' => [
                    'title' => 'Conditional by date',
                    'description' => 'Asks for the resource only if it changed after the date.',
                    'keywords' => 'if-modified-since date',
                ],
                'http-cors' => [
                    'title' => 'CORS headers',
                    'description' => 'Allows or restricts cross-origin requests from the browser.',
                    'keywords' => 'cors origin methods headers',
                ],
                'http-cookies' => [
                    'title' => 'Session cookie',
                    'description' => 'Sets a secure cookie that JavaScript cannot read.',
                    'keywords' => 'cookie set-cookie httponly secure samesite',
                ],
                'http-redirect' => [
                    'title' => 'Redirect',
                    'description' => 'Sends the client to another URL with Location.',
                    'keywords' => 'redirect location 302',
                ],
                'http-query-string' => [
                    'title' => 'Query string',
                    'description' => 'Parameters after the question mark: search, page and order.',
                    'keywords' => 'query string parameters search page',
                ],
                'http-range' => [
                    'title' => 'Partial content',
                    'description' => 'Requests a byte range, used for downloads and video.',
                    'keywords' => 'range bytes partial content',
                ],
                'http-compression' => [
                    'title' => 'Compression',
                    'description' => 'Negotiates gzip or brotli between client and server.',
                    'keywords' => 'compression gzip br accept-encoding',
                ],
                'http-forwarded' => [
                    'title' => 'Proxy headers',
                    'description' => 'Carries the original IP and protocol behind a proxy.',
                    'keywords' => 'x-forwarded-for proxy ip protocol',
                    'note' => 'Only trust these headers when your own proxy writes them.',
                ],
                'http-request-id' => [
                    'title' => 'Request identifier',
                    'description' => 'Correlates logs and traces of a single request.',
                    'keywords' => 'x-request-id trace correlation',
                ],
                'http-security-headers' => [
                    'title' => 'Security headers',
                    'description' => 'HSTS, content sniffing and referrer policy.',
                    'keywords' => 'security headers hsts nosniff referrer',
                ],
                'http-curl' => [
                    'title' => 'Inspect with curl',
                    'description' => 'Shows the headers with -i and sends a JSON POST.',
                    'keywords' => 'curl command line request',
                ],
            ],
        ],
        'shell' => [
            'title' => 'Shell',
            'description' => 'Files, processes, permissions, archives and remote access, without guessing the flag.',
            'meta' => [
                'title' => 'Shell cheat sheet: files, processes and networking',
                'description' => 'Shell commands for everyday use: navigation, search, permissions, archives, SSH, rsync and cron, with copyable snippets.',
            ],
            'items' => [
                'shell-navigate' => [
                    'title' => 'Move around the file system',
                    'description' => 'Changes directory, shows the current path and lists files in detail.',
                    'keywords' => 'cd pwd ls directory path navigate',
                ],
                'shell-find-file' => [
                    'title' => 'Find files by name',
                    'description' => 'Searches the tree for files with the given extension.',
                    'keywords' => 'find files name search',
                ],
                'shell-find-content' => [
                    'title' => 'Search inside files',
                    'description' => 'Recursively searches for a term and shows line numbers.',
                    'keywords' => 'grep search text recursive',
                ],
                'shell-sed-replace' => [
                    'title' => 'Replace text in a file',
                    'description' => 'Replaces every occurrence in place.',
                    'keywords' => 'sed replace text file',
                    'note' => 'macOS needs sed -i followed by an empty argument instead of plain sed -i.',
                ],
                'shell-tail-log' => [
                    'title' => 'Follow a log',
                    'description' => 'Shows the end of the file and keeps printing new lines.',
                    'keywords' => 'tail log follow',
                ],
                'shell-head-tail' => [
                    'title' => 'Read the start and the end',
                    'description' => 'Shows the first or the last lines of a file.',
                    'keywords' => 'head tail lines file',
                ],
                'shell-disk-usage' => [
                    'title' => 'Check disk space',
                    'description' => 'Shows free space per volume and the size of each item.',
                    'keywords' => 'df du disk space usage',
                ],
                'shell-process-list' => [
                    'title' => 'List processes',
                    'description' => 'Lists the running processes and filters by name.',
                    'keywords' => 'ps process list grep',
                ],
                'shell-kill' => [
                    'title' => 'Stop a process',
                    'description' => 'Asks the process to stop; with -9 it is terminated.',
                    'keywords' => 'kill pid signal process',
                    'note' => 'Try kill without -9 first: SIGTERM lets the process clean up.',
                ],
                'shell-ports' => [
                    'title' => 'See open ports',
                    'description' => 'Lists ports in use and shows which process listens on one.',
                    'keywords' => 'ports ss lsof listen',
                ],
                'shell-permissions' => [
                    'title' => 'Change permissions',
                    'description' => 'Gives read and write permissions or makes a script executable.',
                    'keywords' => 'chmod permissions executable',
                ],
                'shell-ownership' => [
                    'title' => 'Change owner',
                    'description' => 'Transfers ownership of a directory tree to the current user.',
                    'keywords' => 'chown owner user group',
                ],
                'shell-tar' => [
                    'title' => 'Create and unpack tar.gz',
                    'description' => 'Compresses a directory into a .tar.gz and extracts it.',
                    'keywords' => 'tar gzip compress archive',
                ],
                'shell-zip' => [
                    'title' => 'Create and unpack zip',
                    'description' => 'Compresses a directory into a .zip and extracts it.',
                    'keywords' => 'zip unzip archive',
                ],
                'shell-download' => [
                    'title' => 'Download a file',
                    'description' => 'Saves a file from a URL with curl or wget.',
                    'keywords' => 'curl wget download url',
                ],
                'shell-ssh' => [
                    'title' => 'Connect via SSH',
                    'description' => 'Opens a remote shell on the server.',
                    'keywords' => 'ssh remote server',
                ],
                'shell-scp' => [
                    'title' => 'Copy via SCP',
                    'description' => 'Copies a file to a remote path over SSH.',
                    'keywords' => 'scp copy remote',
                ],
                'shell-rsync' => [
                    'title' => 'Sync directories',
                    'description' => 'Copies only what changed and deletes extras on the destination.',
                    'keywords' => 'rsync sync delete',
                    'note' => '--delete removes files on the destination that no longer exist on the source.',
                ],
                'shell-env' => [
                    'title' => 'Environment variables',
                    'description' => 'Exports a variable for the session and prints its value.',
                    'keywords' => 'export env variables printenv',
                ],
                'shell-history' => [
                    'title' => 'Reuse recent commands',
                    'description' => 'Lists the latest commands; !! repeats the last one.',
                    'keywords' => 'history commands',
                ],
                'shell-cron' => [
                    'title' => 'Schedule tasks with cron',
                    'description' => 'Edits the crontab and runs the scheduler every five minutes.',
                    'keywords' => 'cron crontab schedule',
                ],
                'shell-rm-rf' => [
                    'title' => 'Remove a directory tree',
                    'description' => 'Deletes a directory and everything inside it.',
                    'keywords' => 'rm remove delete recursive',
                    'note' => 'Irreversible and without confirmation: check the path before pressing Enter.',
                ],
                'shell-symlink' => [
                    'title' => 'Create a symbolic link',
                    'description' => 'Creates a shortcut that points to a target path.',
                    'keywords' => 'ln symlink link',
                ],
                'shell-which' => [
                    'title' => 'Locate an executable',
                    'description' => 'Shows the path of the command the shell would run.',
                    'keywords' => 'which command path',
                ],
            ],
        ],
        'docker' => [
            'title' => 'Docker',
            'description' => 'Containers and Compose: run, build, publish and clean up without leftover data.',
            'meta' => [
                'title' => 'Docker cheat sheet: containers and Compose',
                'description' => 'Docker and Compose commands for everyday use: containers, images, volumes, networks and cleanup, with copyable snippets.',
            ],
            'items' => [
                'docker-run' => [
                    'title' => 'Run a container',
                    'description' => 'Starts nginx in the background, named and with the port mapped.',
                    'keywords' => 'run container port name background',
                ],
                'docker-run-interactive' => [
                    'title' => 'Open a shell in a container',
                    'description' => 'Runs a temporary image and opens bash; --rm removes it on exit.',
                    'keywords' => 'run interactive shell bash temporary',
                ],
                'docker-ps' => [
                    'title' => 'List containers',
                    'description' => 'Shows running containers; -a includes the stopped ones.',
                    'keywords' => 'ps containers list running',
                ],
                'docker-logs' => [
                    'title' => 'Follow container logs',
                    'description' => 'Shows the container output and keeps following it.',
                    'keywords' => 'logs follow container output',
                ],
                'docker-exec' => [
                    'title' => 'Run a command inside',
                    'description' => 'Opens a shell in a running container.',
                    'keywords' => 'exec shell command container',
                ],
                'docker-stop-start' => [
                    'title' => 'Stop and start',
                    'description' => 'Stops or starts a container without removing it.',
                    'keywords' => 'stop start container',
                ],
                'docker-rm' => [
                    'title' => 'Remove a container',
                    'description' => 'Deletes a stopped container.',
                    'keywords' => 'rm remove container',
                ],
                'docker-pull' => [
                    'title' => 'Download an image',
                    'description' => 'Downloads the image and tag from the registry.',
                    'keywords' => 'pull image tag registry',
                ],
                'docker-build' => [
                    'title' => 'Build an image',
                    'description' => 'Builds the image from the Dockerfile in the current directory.',
                    'keywords' => 'build image dockerfile',
                ],
                'docker-tag' => [
                    'title' => 'Tag an image',
                    'description' => 'Creates a name with registry and version.',
                    'keywords' => 'tag image version registry',
                ],
                'docker-push' => [
                    'title' => 'Publish an image',
                    'description' => 'Sends the tagged image to the registry.',
                    'keywords' => 'push publish registry',
                ],
                'docker-compose-up' => [
                    'title' => 'Start the compose project',
                    'description' => 'Starts the services in the background and lists them.',
                    'keywords' => 'compose up services background',
                ],
                'docker-compose-down' => [
                    'title' => 'Stop the compose project',
                    'description' => 'Stops and removes the containers and the network.',
                    'keywords' => 'compose down stop remove',
                    'note' => 'With -v it also deletes the named volumes, including the stored data.',
                ],
                'docker-compose-logs' => [
                    'title' => 'Follow service logs',
                    'description' => 'Shows the logs of one service and keeps following.',
                    'keywords' => 'compose logs follow',
                ],
                'docker-compose-exec' => [
                    'title' => 'Open a shell in a service',
                    'description' => 'Runs a command inside the running service.',
                    'keywords' => 'compose exec service',
                ],
                'docker-volumes' => [
                    'title' => 'List and clean volumes',
                    'description' => 'Lists volumes and removes the unused ones.',
                    'keywords' => 'volumes prune data',
                    'note' => 'The prune deletes volumes no container uses any more; the data goes with them.',
                ],
                'docker-network' => [
                    'title' => 'List and create networks',
                    'description' => 'Lists networks and creates one for the project.',
                    'keywords' => 'network create list',
                ],
                'docker-inspect' => [
                    'title' => 'Inspect the state',
                    'description' => 'Reads a field of the container with --format.',
                    'keywords' => 'inspect state format',
                ],
                'docker-cp' => [
                    'title' => 'Copy files',
                    'description' => 'Copies a file from the container to the host.',
                    'keywords' => 'cp copy files container',
                ],
                'docker-stats' => [
                    'title' => 'See resource usage',
                    'description' => 'Shows CPU and memory, once, without following.',
                    'keywords' => 'stats cpu memory',
                ],
                'docker-prune' => [
                    'title' => 'Clean unused resources',
                    'description' => 'Removes stopped containers, unused networks and dangling images.',
                    'keywords' => 'prune clean images system',
                    'note' => 'With -a it also removes images not used by any container.',
                ],
                'docker-compose-config' => [
                    'title' => 'Validate the compose file',
                    'description' => 'Shows the resolved configuration and catches syntax errors.',
                    'keywords' => 'compose config validate yaml',
                ],
            ],
        ],
    ],
];
