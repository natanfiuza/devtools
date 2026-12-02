<?php

namespace App\Support\Cheatsheets;

/**
 * O catalogo das cheatsheets: grupos, itens e trechos (F4, ADR-183).
 *
 * E a fonte unica do conteudo que **nao** depende de idioma. O `id` do item e
 * kebab-case, unico em todo o catalogo e vira a ancora da pagina de grupo; o
 * `snippet` e o texto cru copiado pelo visitante, escrito uma vez so. Titulo,
 * descricao, palavras-chave e notas moram em `lang/<locale>/cheatsheets.php`,
 * chaveados por estes mesmos ids.
 *
 * O catalogo nao le i18n nem o registro de tools: quem monta a pagina e
 * CheatsheetContent, e quem responde a URL e CheatsheetGroupController.
 */
final class CheatsheetCatalog
{
    /**
     * Grupos, na ordem de exibicao, com os itens de cada um.
     *
     * @var array<string, array<string, string>>
     */
    private const ITEMS = [
        'git' => [
            'git-init-clone' => <<<'TEXT'
git init
git clone <url>
TEXT,
            'git-config-user' => <<<'TEXT'
git config --global user.name "<name>"
git config --global user.email "<email>"
TEXT,
            'git-status' => 'git status -sb',
            'git-add' => <<<'TEXT'
git add <path>
git add -p
TEXT,
            'git-commit' => 'git commit -m "<message>"',
            'git-commit-amend' => 'git commit --amend --no-edit',
            'git-log' => 'git log --oneline --graph --decorate -n 20',
            'git-diff' => <<<'TEXT'
git diff
git diff --staged
TEXT,
            'git-show' => 'git show <commit>',
            'git-branch' => <<<'TEXT'
git branch -vv
git branch -d <branch>
TEXT,
            'git-switch' => <<<'TEXT'
git switch <branch>
git switch -c <branch>
TEXT,
            'git-remote' => <<<'TEXT'
git remote -v
git remote add origin <url>
TEXT,
            'git-fetch' => 'git fetch --all --prune',
            'git-pull' => 'git pull --ff-only',
            'git-push' => 'git push -u origin <branch>',
            'git-merge' => 'git merge --no-ff <branch>',
            'git-rebase' => 'git rebase <branch>',
            'git-stash' => <<<'TEXT'
git stash push -m "<message>"
git stash list
git stash pop
TEXT,
            'git-restore' => <<<'TEXT'
git restore <file>
git restore --staged <file>
TEXT,
            'git-reset-hard' => 'git reset --hard <commit>',
            'git-revert' => 'git revert <commit>',
            'git-cherry-pick' => 'git cherry-pick <commit>',
            'git-tag' => <<<'TEXT'
git tag -a v1.0.0 -m "<message>"
git push origin v1.0.0
TEXT,
            'git-blame' => 'git blame <file>',
        ],
        'sql' => [
            'sql-select' => <<<'TEXT'
SELECT id, name
FROM users
WHERE active = 1
ORDER BY name
LIMIT 10;
TEXT,
            'sql-select-distinct' => 'SELECT DISTINCT country FROM users;',
            'sql-where-like' => <<<'TEXT'
SELECT *
FROM users
WHERE email LIKE '%@example.com';
TEXT,
            'sql-where-in' => <<<'TEXT'
SELECT *
FROM users
WHERE role IN ('admin', 'editor');
TEXT,
            'sql-where-between' => <<<'TEXT'
SELECT *
FROM orders
WHERE total BETWEEN 10 AND 50;
TEXT,
            'sql-null-check' => <<<'TEXT'
SELECT *
FROM users
WHERE deleted_at IS NULL;
TEXT,
            'sql-pagination' => <<<'TEXT'
SELECT id, name
FROM users
ORDER BY id
LIMIT 20 OFFSET 40;
TEXT,
            'sql-group-by' => <<<'TEXT'
SELECT status, COUNT(*) AS total
FROM orders
GROUP BY status
HAVING COUNT(*) > 10;
TEXT,
            'sql-join' => <<<'TEXT'
SELECT o.id, u.name
FROM orders o
JOIN users u ON u.id = o.user_id;
TEXT,
            'sql-left-join' => <<<'TEXT'
SELECT u.name, o.id
FROM users u
LEFT JOIN orders o ON o.user_id = u.id;
TEXT,
            'sql-aggregate' => <<<'TEXT'
SELECT COUNT(*) AS total, AVG(total) AS average
FROM orders;
TEXT,
            'sql-case-when' => <<<'TEXT'
SELECT id,
       CASE WHEN total >= 100 THEN 'large' ELSE 'small' END AS size
FROM orders;
TEXT,
            'sql-insert' => <<<'TEXT'
INSERT INTO users (name, email)
VALUES ('Ana', 'ana@example.com'),
       ('Bia', 'bia@example.com');
TEXT,
            'sql-update' => <<<'TEXT'
UPDATE users
SET role = 'admin'
WHERE id = 1;
TEXT,
            'sql-delete' => <<<'TEXT'
DELETE FROM users
WHERE id = 1;
TEXT,
            'sql-upsert' => <<<'TEXT'
INSERT INTO users (id, name)
VALUES (1, 'Ana')
ON DUPLICATE KEY UPDATE name = VALUES(name);
TEXT,
            'sql-transaction' => <<<'TEXT'
START TRANSACTION;

UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;

COMMIT;
TEXT,
            'sql-create-table' => <<<'TEXT'
CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
TEXT,
            'sql-alter-add-column' => <<<'TEXT'
ALTER TABLE users
ADD COLUMN role VARCHAR(32) NOT NULL DEFAULT 'user';
TEXT,
            'sql-alter-drop-column' => <<<'TEXT'
ALTER TABLE users
DROP COLUMN role;
TEXT,
            'sql-create-index' => 'CREATE INDEX idx_users_email ON users (email);',
            'sql-explain' => <<<'TEXT'
EXPLAIN SELECT *
FROM users
WHERE email = 'ana@example.com';
TEXT,
            'sql-show-describe' => <<<'TEXT'
SHOW TABLES;
DESCRIBE users;
TEXT,
            'sql-drop-table' => 'DROP TABLE users;',
        ],
        'http' => [
            'http-request-line' => <<<'TEXT'
GET /api/users HTTP/1.1
Host: example.com
Accept: application/json
TEXT,
            'http-response-line' => <<<'TEXT'
HTTP/1.1 200 OK
Content-Type: application/json
TEXT,
            'http-methods' => <<<'TEXT'
GET     read
POST    create
PUT     replace
PATCH   update
DELETE  remove
TEXT,
            'http-status-2xx' => <<<'TEXT'
200 OK
201 Created
204 No Content
TEXT,
            'http-status-3xx' => <<<'TEXT'
301 Moved Permanently
302 Found
304 Not Modified
TEXT,
            'http-status-4xx' => <<<'TEXT'
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Unprocessable Content
429 Too Many Requests
TEXT,
            'http-status-5xx' => <<<'TEXT'
500 Internal Server Error
502 Bad Gateway
503 Service Unavailable
504 Gateway Timeout
TEXT,
            'http-headers-common' => <<<'TEXT'
Accept: application/json
Content-Type: application/json
Authorization: Bearer <token>
Accept-Language: pt-BR
TEXT,
            'http-auth-basic' => 'Authorization: Basic <base64(user:password)>',
            'http-auth-bearer' => 'Authorization: Bearer <token>',
            'http-content-types' => <<<'TEXT'
application/json
text/html; charset=utf-8
multipart/form-data
application/x-www-form-urlencoded
TEXT,
            'http-cache-control' => <<<'TEXT'
Cache-Control: public, max-age=3600
Cache-Control: no-store
TEXT,
            'http-etag' => <<<'TEXT'
ETag: "abc123"
If-None-Match: "abc123"
TEXT,
            'http-conditional' => 'If-Modified-Since: Wed, 21 Oct 2026 07:28:00 GMT',
            'http-cors' => <<<'TEXT'
Access-Control-Allow-Origin: https://example.com
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
TEXT,
            'http-cookies' => 'Set-Cookie: session=abc123; HttpOnly; Secure; SameSite=Lax',
            'http-redirect' => <<<'TEXT'
HTTP/1.1 302 Found
Location: /login
TEXT,
            'http-query-string' => 'GET /search?q=devtools&page=2&sort=asc',
            'http-range' => <<<'TEXT'
Range: bytes=0-1023
Accept-Ranges: bytes
TEXT,
            'http-compression' => <<<'TEXT'
Accept-Encoding: gzip, br
Content-Encoding: gzip
TEXT,
            'http-forwarded' => <<<'TEXT'
X-Forwarded-For: 203.0.113.7
X-Forwarded-Proto: https
TEXT,
            'http-request-id' => 'X-Request-Id: 8f14e45fceea167a',
            'http-security-headers' => <<<'TEXT'
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
TEXT,
            'http-curl' => <<<'TEXT'
curl -i https://example.com
curl -X POST -H "Content-Type: application/json" \
  -d '{"name":"Ana"}' https://example.com/api/users
TEXT,
        ],
        'shell' => [
            'shell-navigate' => <<<'TEXT'
cd /path/to/project
pwd
ls -la
TEXT,
            'shell-find-file' => 'find . -name "*.log" -type f',
            'shell-find-content' => 'grep -rn "TODO" src/',
            'shell-sed-replace' => "sed -i 's/old/new/g' file.txt",
            'shell-tail-log' => 'tail -f storage/logs/laravel.log',
            'shell-head-tail' => <<<'TEXT'
head -n 20 file.txt
tail -n 20 file.txt
TEXT,
            'shell-disk-usage' => <<<'TEXT'
df -h
du -sh * | sort -h
TEXT,
            'shell-process-list' => 'ps aux | grep <process>',
            'shell-kill' => <<<'TEXT'
kill <pid>
kill -9 <pid>
TEXT,
            'shell-ports' => <<<'TEXT'
ss -tulpn
lsof -i :8080
TEXT,
            'shell-permissions' => <<<'TEXT'
chmod 644 file.txt
chmod +x script.sh
TEXT,
            'shell-ownership' => 'sudo chown -R $USER:$USER /path',
            'shell-tar' => <<<'TEXT'
tar -czf backup.tar.gz dir/
tar -xzf backup.tar.gz
TEXT,
            'shell-zip' => <<<'TEXT'
zip -r backup.zip dir/
unzip backup.zip
TEXT,
            'shell-download' => <<<'TEXT'
curl -O https://example.com/file.zip
wget https://example.com/file.zip
TEXT,
            'shell-ssh' => 'ssh user@server',
            'shell-scp' => 'scp file.txt user@server:/path/',
            'shell-rsync' => 'rsync -av --delete src/ user@server:/path/',
            'shell-env' => <<<'TEXT'
export API_URL="https://example.com"
printenv API_URL
TEXT,
            'shell-history' => <<<'TEXT'
history | tail -n 20
!!
TEXT,
            'shell-cron' => <<<'TEXT'
crontab -e
*/5 * * * * /usr/bin/php artisan schedule:run
TEXT,
            'shell-rm-rf' => 'rm -rf <dir>',
            'shell-symlink' => 'ln -s /path/to/target link',
            'shell-which' => <<<'TEXT'
which php
command -v node
TEXT,
        ],
        'docker' => [
            'docker-run' => 'docker run -d --name app -p 8080:80 nginx:latest',
            'docker-run-interactive' => 'docker run --rm -it ubuntu bash',
            'docker-ps' => <<<'TEXT'
docker ps
docker ps -a
TEXT,
            'docker-logs' => 'docker logs -f <container>',
            'docker-exec' => 'docker exec -it <container> sh',
            'docker-stop-start' => <<<'TEXT'
docker stop <container>
docker start <container>
TEXT,
            'docker-rm' => 'docker rm <container>',
            'docker-pull' => 'docker pull <image>:<tag>',
            'docker-build' => 'docker build -t app:latest .',
            'docker-tag' => 'docker tag app:latest registry.example.com/app:1.0.0',
            'docker-push' => 'docker push registry.example.com/app:1.0.0',
            'docker-compose-up' => <<<'TEXT'
docker compose up -d
docker compose ps
TEXT,
            'docker-compose-down' => 'docker compose down',
            'docker-compose-logs' => 'docker compose logs -f <service>',
            'docker-compose-exec' => 'docker compose exec <service> sh',
            'docker-volumes' => <<<'TEXT'
docker volume ls
docker volume prune
TEXT,
            'docker-network' => <<<'TEXT'
docker network ls
docker network create app
TEXT,
            'docker-inspect' => "docker inspect <container> --format '{{.State.Status}}'",
            'docker-cp' => 'docker cp <container>:/app/file.txt ./file.txt',
            'docker-stats' => 'docker stats --no-stream',
            'docker-prune' => 'docker system prune -a',
            'docker-compose-config' => 'docker compose config',
        ],
    ];

    /**
     * Os grupos de cheatsheet, na ordem de exibicao.
     *
     * @return list<string>
     */
    public static function groups(): array
    {
        return array_keys(self::ITEMS);
    }

    /**
     * O catalogo inteiro, para os testes de invariante.
     *
     * @return array<string, array<string, string>>
     */
    public static function all(): array
    {
        return self::ITEMS;
    }

    public static function hasGroup(string $group): bool
    {
        return array_key_exists($group, self::ITEMS);
    }

    /**
     * Os itens de um grupo, na ordem do catalogo.
     *
     * @return list<array{id: string, snippet: string}>
     */
    public static function items(string $group): array
    {
        $items = [];

        foreach (self::ITEMS[$group] ?? [] as $id => $snippet) {
            $items[] = ['id' => $id, 'snippet' => $snippet];
        }

        return $items;
    }

    public static function snippet(string $group, string $id): ?string
    {
        return self::ITEMS[$group][$id] ?? null;
    }

    public static function count(string $group): int
    {
        return count(self::ITEMS[$group] ?? []);
    }

    public static function total(): int
    {
        return array_sum(array_map('count', self::ITEMS));
    }
}
