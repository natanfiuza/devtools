<?php

/**
 * Conteudo da tool cheatsheets (F4, ADR-183).
 *
 * Os ids dos itens espelham App\Support\Cheatsheets\CheatsheetCatalog; o trecho
 * e a unica parte que mora no catalogo, porque nao muda com o idioma. Este
 * namespace NAO esta em config/locales.php: o conteudo e enviado so nas paginas
 * da tool, nunca em toda pagina Inertia.
 */
return [
    'groups' => [
        'git' => [
            'title' => 'Git',
            'description' => 'Os comandos de Git do dia a dia: preparar, fazer commit, ramificar, sincronizar com o remoto e desfazer.',
            'meta' => [
                'title' => 'Cheatsheet de Git: os comandos do dia a dia',
                'description' => 'Comandos de Git para o dia a dia: repositório, branches, commits, remoto, stash e desfazer, com trechos para copiar.',
            ],
            'items' => [
                'git-init-clone' => [
                    'title' => 'Iniciar ou clonar um repositório',
                    'description' => 'Cria um repositório vazio ou copia um existente com o histórico.',
                    'keywords' => 'repositório repo iniciar init clonar copiar',
                ],
                'git-config-user' => [
                    'title' => 'Definir a identidade do autor',
                    'description' => 'Define o nome e o e-mail que entram em cada commit.',
                    'keywords' => 'config utilizador nome email identidade autor',
                ],
                'git-status' => [
                    'title' => 'Conferir a árvore de trabalho',
                    'description' => 'Mostra a branch atual, os ficheiros preparados e as alterações pendentes em forma curta.',
                    'keywords' => 'status alterações preparados branch árvore',
                ],
                'git-add' => [
                    'title' => 'Preparar alterações',
                    'description' => 'Adiciona ficheiros ao próximo commit; com -p escolhe cada trecho.',
                    'keywords' => 'preparar add index trecho hunk',
                ],
                'git-commit' => [
                    'title' => 'Criar um commit',
                    'description' => 'Grava as alterações preparadas com uma mensagem.',
                    'keywords' => 'commit gravar mensagem',
                ],
                'git-commit-amend' => [
                    'title' => 'Emendar o último commit',
                    'description' => 'Reabre o último commit para incluir alterações ou corrigir a mensagem.',
                    'keywords' => 'emendar amend corrigir último commit',
                    'note' => 'Reescreve o último commit: evite em branches que outras pessoas já descarregaram.',
                ],
                'git-log' => [
                    'title' => 'Navegar pelo histórico',
                    'description' => 'Log compacto com grafo, decorações e limitado aos 20 commits mais recentes.',
                    'keywords' => 'log histórico grafo commits',
                ],
                'git-diff' => [
                    'title' => 'Comparar alterações',
                    'description' => 'Mostra as alterações não preparadas; com --staged, o que já está no index.',
                    'keywords' => 'diff comparar alterações preparado',
                ],
                'git-show' => [
                    'title' => 'Inspecionar um commit',
                    'description' => 'Mostra a mensagem e o diff de um commit específico.',
                    'keywords' => 'show inspecionar commit diff',
                ],
                'git-branch' => [
                    'title' => 'Listar e apagar branches',
                    'description' => 'Lista as branches com o último commit; -d apaga uma branch já integrada.',
                    'keywords' => 'branch listar apagar',
                ],
                'git-switch' => [
                    'title' => 'Trocar ou criar branch',
                    'description' => 'Muda para outra branch; com -c cria e troca num passo.',
                    'keywords' => 'switch branch criar trocar checkout',
                ],
                'git-remote' => [
                    'title' => 'Gerir remotos',
                    'description' => 'Lista os remotos configurados e registra o origin.',
                    'keywords' => 'remoto origin url adicionar',
                ],
                'git-fetch' => [
                    'title' => 'Buscar do remoto',
                    'description' => 'Descarrega as referências novas sem integrar e remove branches remotas obsoletas.',
                    'keywords' => 'fetch descarregar referências prune',
                ],
                'git-pull' => [
                    'title' => 'Puxar com fast-forward',
                    'description' => 'Atualiza a branch; --ff-only recusa criar um commit de merge.',
                    'keywords' => 'pull atualizar fast-forward ff-only',
                ],
                'git-push' => [
                    'title' => 'Publicar uma branch',
                    'description' => 'Envia a branch e define o upstream no primeiro push.',
                    'keywords' => 'push publicar upstream remoto',
                ],
                'git-merge' => [
                    'title' => 'Integrar uma branch',
                    'description' => 'Traz outra branch para a atual; --no-ff mantém o commit de merge.',
                    'keywords' => 'merge integrar no-ff',
                ],
                'git-rebase' => [
                    'title' => 'Rebasear sobre outra branch',
                    'description' => 'Reaplica os seus commits em cima de outra branch, um a um.',
                    'keywords' => 'rebase rebasear histórico reescrever',
                    'note' => 'Reescreve os commits da branch: evite rebasear código que já está partilhado.',
                ],
                'git-stash' => [
                    'title' => 'Guardar e retomar trabalho',
                    'description' => 'Guarda as alterações não commitadas, lista as pilhas e traz uma de volta.',
                    'keywords' => 'stash guardar pop listar trabalho',
                ],
                'git-restore' => [
                    'title' => 'Descartar alterações',
                    'description' => 'Restaura um ficheiro do último commit; com --staged, tira do index.',
                    'keywords' => 'restore descartar despreparar ficheiro',
                ],
                'git-reset-hard' => [
                    'title' => 'Voltar a um commit',
                    'description' => 'Move a branch e descarta as alterações locais e os ficheiros preparados.',
                    'keywords' => 'reset hard descartar commit',
                    'note' => 'Destrutivo: o trabalho não commitado perde-se. Use git stash antes.',
                ],
                'git-revert' => [
                    'title' => 'Desfazer com um novo commit',
                    'description' => 'Cria um commit que reverte outro, seguro em branches partilhadas.',
                    'keywords' => 'revert desfazer commit',
                ],
                'git-cherry-pick' => [
                    'title' => 'Trazer um commit específico',
                    'description' => 'Aplica as alterações de um commit na branch atual.',
                    'keywords' => 'cherry-pick aplicar commit',
                ],
                'git-tag' => [
                    'title' => 'Criar e publicar uma tag',
                    'description' => 'Cria uma tag anotada de versão e publica no remoto.',
                    'keywords' => 'tag versão release anotada',
                ],
                'git-blame' => [
                    'title' => 'Ver quem alterou cada linha',
                    'description' => 'Mostra o commit e o autor de cada linha do ficheiro.',
                    'keywords' => 'blame autor linha histórico',
                ],
            ],
        ],
        'sql' => [
            'title' => 'SQL',
            'description' => 'Consultas e DDL que resolvem o dia a dia: filtros, joins, agregação, transações e índices.',
            'meta' => [
                'title' => 'Cheatsheet de SQL: consultas e DDL',
                'description' => 'Trechos de SQL para o dia a dia: SELECT, joins, agrupamento, transações, CREATE TABLE, ALTER e índices.',
            ],
            'items' => [
                'sql-select' => [
                    'title' => 'Selecionar linhas com filtro e ordem',
                    'description' => 'Lê colunas com WHERE, ORDER BY e LIMIT.',
                    'keywords' => 'select consulta filtro ordem limit linhas',
                ],
                'sql-select-distinct' => [
                    'title' => 'Remover duplicados',
                    'description' => 'Devolve cada valor distinto de uma coluna uma vez.',
                    'keywords' => 'distinct único duplicados',
                ],
                'sql-where-like' => [
                    'title' => 'Procurar por padrão',
                    'description' => 'Filtra texto por padrão; % corresponde a qualquer sequência de caracteres.',
                    'keywords' => 'like padrão curinga procura texto',
                ],
                'sql-where-in' => [
                    'title' => 'Filtrar por uma lista',
                    'description' => 'Aceita linhas cujo valor está na lista.',
                    'keywords' => 'in lista valores',
                ],
                'sql-where-between' => [
                    'title' => 'Filtrar por intervalo',
                    'description' => 'Aceita valores entre dois limites, ambos incluídos.',
                    'keywords' => 'between intervalo faixa',
                ],
                'sql-null-check' => [
                    'title' => 'Testar NULL',
                    'description' => 'Compara com IS NULL; = NULL nunca corresponde.',
                    'keywords' => 'null is null vazio',
                ],
                'sql-pagination' => [
                    'title' => 'Paginar resultados',
                    'description' => 'Salta linhas com OFFSET e limita quantas voltam.',
                    'keywords' => 'paginação offset limit página',
                ],
                'sql-group-by' => [
                    'title' => 'Agregar por grupo',
                    'description' => 'Agrupa linhas e mantém só os grupos que passam no HAVING.',
                    'keywords' => 'group by having count agregar',
                ],
                'sql-join' => [
                    'title' => 'Juntar duas tabelas',
                    'description' => 'Combina encomendas com os seus utilizadores pela chave estrangeira.',
                    'keywords' => 'join inner chave estrangeira',
                ],
                'sql-left-join' => [
                    'title' => 'Manter linhas sem correspondência',
                    'description' => 'Lista todos os utilizadores, com ou sem encomendas.',
                    'keywords' => 'left join outer utilizadores encomendas',
                ],
                'sql-aggregate' => [
                    'title' => 'Contar e calcular média',
                    'description' => 'Resume linhas com funções de agregação.',
                    'keywords' => 'count avg agregação soma',
                ],
                'sql-case-when' => [
                    'title' => 'Valor condicional',
                    'description' => 'Calcula uma coluna a partir de condições, como um if dentro da consulta.',
                    'keywords' => 'case when condicional if',
                ],
                'sql-insert' => [
                    'title' => 'Inserir linhas',
                    'description' => 'Insere várias linhas num único comando.',
                    'keywords' => 'insert inserir valores linhas',
                ],
                'sql-update' => [
                    'title' => 'Atualizar linhas',
                    'description' => 'Altera as linhas listadas; sem WHERE altera todas.',
                    'keywords' => 'update atualizar set where',
                    'note' => 'Sem WHERE o UPDATE atinge a tabela inteira.',
                ],
                'sql-delete' => [
                    'title' => 'Apagar linhas',
                    'description' => 'Remove as linhas listadas; sem WHERE esvazia a tabela.',
                    'keywords' => 'delete apagar remover linhas',
                    'note' => 'Sem WHERE o DELETE esvazia a tabela.',
                ],
                'sql-upsert' => [
                    'title' => 'Inserir ou atualizar (MySQL)',
                    'description' => 'Insere a linha e atualiza se a chave já existir.',
                    'keywords' => 'upsert duplicada chave conflito',
                    'note' => 'No PostgreSQL use INSERT ... ON CONFLICT (id) DO UPDATE SET.',
                ],
                'sql-transaction' => [
                    'title' => 'Agrupar alterações numa transação',
                    'description' => 'Aplica os comandos e confirma com COMMIT.',
                    'keywords' => 'transação start commit rollback',
                ],
                'sql-create-table' => [
                    'title' => 'Criar uma tabela',
                    'description' => 'Tabela com chave primária, e-mail único e data padrão.',
                    'keywords' => 'create table criar tabela chave primária',
                ],
                'sql-alter-add-column' => [
                    'title' => 'Adicionar uma coluna',
                    'description' => 'Cria a coluna com valor padrão para as linhas que já existem.',
                    'keywords' => 'alter add coluna default padrão',
                ],
                'sql-alter-drop-column' => [
                    'title' => 'Remover uma coluna',
                    'description' => 'Elimina a coluna da tabela.',
                    'keywords' => 'alter drop coluna',
                    'note' => 'Os dados da coluna perdem-se; confirme se o código ainda usa a coluna.',
                ],
                'sql-create-index' => [
                    'title' => 'Criar um índice',
                    'description' => 'Acelera procuras pela coluna indexada.',
                    'keywords' => 'índice index criar velocidade',
                ],
                'sql-explain' => [
                    'title' => 'Ler o plano da consulta',
                    'description' => 'Mostra como a base de dados pretende executar a consulta.',
                    'keywords' => 'explain plano analyze',
                ],
                'sql-show-describe' => [
                    'title' => 'Listar tabelas e estrutura',
                    'description' => 'Mostra as tabelas da base de dados e as colunas de uma tabela.',
                    'keywords' => 'show tables describe estrutura',
                ],
                'sql-drop-table' => [
                    'title' => 'Apagar uma tabela',
                    'description' => 'Remove a tabela e todas as suas linhas.',
                    'keywords' => 'drop table apagar destrutivo',
                    'note' => 'Destrutivo: a tabela e os dados desaparecem.',
                ],
            ],
        ],
        'http' => [
            'title' => 'HTTP',
            'description' => 'Anatomia, métodos, códigos de estado, cabeçalhos e segurança, numa página.',
            'meta' => [
                'title' => 'Cheatsheet de HTTP: métodos, estados e cabeçalhos',
                'description' => 'Referência de HTTP: anatomia do pedido e da resposta, métodos, códigos de estado, cabeçalhos, cache, CORS e segurança, com trechos para copiar.',
            ],
            'items' => [
                'http-request-line' => [
                    'title' => 'Anatomia do pedido',
                    'description' => 'Primeira linha com o método e o caminho, seguida do cabeçalho Host obrigatório.',
                    'keywords' => 'pedido linha método host caminho',
                ],
                'http-response-line' => [
                    'title' => 'Anatomia da resposta',
                    'description' => 'Linha de estado seguida dos cabeçalhos da resposta.',
                    'keywords' => 'resposta estado cabeçalhos',
                ],
                'http-methods' => [
                    'title' => 'Métodos HTTP',
                    'description' => 'Os cinco métodos que cobrem a maioria das APIs e o que cada um faz.',
                    'keywords' => 'métodos get post put patch delete',
                ],
                'http-status-2xx' => [
                    'title' => 'Códigos de sucesso',
                    'description' => 'Os códigos 2xx comuns: OK, Created e No Content.',
                    'keywords' => 'estado 200 201 204 sucesso',
                ],
                'http-status-3xx' => [
                    'title' => 'Códigos de redirecionamento',
                    'description' => 'Redirecionamento permanente, temporário e validação de cache.',
                    'keywords' => 'estado 301 302 304 redirecionar cache',
                ],
                'http-status-4xx' => [
                    'title' => 'Códigos de erro do cliente',
                    'description' => 'Os códigos 4xx que uma API costuma devolver.',
                    'keywords' => 'estado 400 401 403 404 422 429 erro',
                ],
                'http-status-5xx' => [
                    'title' => 'Códigos de erro do servidor',
                    'description' => 'Falhas do servidor e timeouts.',
                    'keywords' => 'estado 500 502 503 504 erro servidor',
                ],
                'http-headers-common' => [
                    'title' => 'Cabeçalhos comuns de pedido',
                    'description' => 'Aceitação, tipo de conteúdo, autenticação e idioma.',
                    'keywords' => 'cabeçalhos accept content type authorization idioma',
                ],
                'http-auth-basic' => [
                    'title' => 'Autenticação Basic',
                    'description' => 'Envia utilizador e palavra-passe codificados em base64.',
                    'keywords' => 'basic auth base64 credenciais',
                    'note' => 'Base64 não é encriptação: use só sobre HTTPS.',
                ],
                'http-auth-bearer' => [
                    'title' => 'Token Bearer',
                    'description' => 'Envia o token de acesso no cabeçalho Authorization.',
                    'keywords' => 'bearer token authorization',
                ],
                'http-content-types' => [
                    'title' => 'Tipos de conteúdo',
                    'description' => 'Os formatos mais usados em pedidos e respostas de API.',
                    'keywords' => 'content type json multipart form',
                ],
                'http-cache-control' => [
                    'title' => 'Controlo de cache',
                    'description' => 'Define durante quanto tempo uma resposta pode ser guardada ou proíbe a cache.',
                    'keywords' => 'cache control max-age no-store',
                ],
                'http-etag' => [
                    'title' => 'ETag e pedido condicional',
                    'description' => 'Compara versões e poupa tráfego com 304 Not Modified.',
                    'keywords' => 'etag if-none-match 304 cache',
                ],
                'http-conditional' => [
                    'title' => 'Condicional por data',
                    'description' => 'Pede o recurso só se ele mudou depois da data.',
                    'keywords' => 'if-modified-since data',
                ],
                'http-cors' => [
                    'title' => 'Cabeçalhos CORS',
                    'description' => 'Liberta ou restringe pedidos de outra origem feitos pelo navegador.',
                    'keywords' => 'cors origin métodos cabeçalhos',
                ],
                'http-cookies' => [
                    'title' => 'Cookie de sessão',
                    'description' => 'Define um cookie seguro que o JavaScript não consegue ler.',
                    'keywords' => 'cookie set-cookie httponly secure samesite',
                ],
                'http-redirect' => [
                    'title' => 'Redirecionar',
                    'description' => 'Envia o cliente para outro URL com Location.',
                    'keywords' => 'redirecionar location 302',
                ],
                'http-query-string' => [
                    'title' => 'Query string',
                    'description' => 'Parâmetros depois do ponto de interrogação: procura, página e ordenação.',
                    'keywords' => 'query string parâmetros procura página',
                ],
                'http-range' => [
                    'title' => 'Conteúdo parcial',
                    'description' => 'Pede um intervalo de bytes, usado em descarregamentos e vídeo.',
                    'keywords' => 'range bytes conteúdo parcial',
                ],
                'http-compression' => [
                    'title' => 'Compressão',
                    'description' => 'Negocia gzip ou brotli entre cliente e servidor.',
                    'keywords' => 'compressão gzip br accept-encoding',
                ],
                'http-forwarded' => [
                    'title' => 'Cabeçalhos de proxy',
                    'description' => 'Transportam o IP e o protocolo originais por trás de um proxy.',
                    'keywords' => 'x-forwarded-for proxy ip protocolo',
                    'note' => 'Só confie nestes cabeçalhos quando o seu próprio proxy os escreve.',
                ],
                'http-request-id' => [
                    'title' => 'Identificador do pedido',
                    'description' => 'Correlaciona logs e traces de um mesmo pedido.',
                    'keywords' => 'x-request-id trace correlação',
                ],
                'http-security-headers' => [
                    'title' => 'Cabeçalhos de segurança',
                    'description' => 'HSTS, proteção contra sniffing e política de referrer.',
                    'keywords' => 'segurança hsts nosniff referrer',
                ],
                'http-curl' => [
                    'title' => 'Inspecionar com curl',
                    'description' => 'Mostra os cabeçalhos com -i e envia um POST JSON.',
                    'keywords' => 'curl linha de comandos pedido',
                ],
            ],
        ],
        'shell' => [
            'title' => 'Shell',
            'description' => 'Ficheiros, processos, permissões, arquivos comprimidos e acesso remoto, sem adivinhar a flag.',
            'meta' => [
                'title' => 'Cheatsheet de Shell: ficheiros, processos e rede',
                'description' => 'Comandos de shell para o dia a dia: navegação, procura, permissões, arquivos comprimidos, SSH, rsync e cron, com trechos para copiar.',
            ],
            'items' => [
                'shell-navigate' => [
                    'title' => 'Andar pelo sistema de ficheiros',
                    'description' => 'Muda de diretório, mostra o caminho atual e lista ficheiros em detalhe.',
                    'keywords' => 'cd pwd ls diretório caminho navegar',
                ],
                'shell-find-file' => [
                    'title' => 'Encontrar ficheiros por nome',
                    'description' => 'Procura pela árvore ficheiros com a extensão dada.',
                    'keywords' => 'find ficheiros nome procura',
                ],
                'shell-find-content' => [
                    'title' => 'Procurar dentro dos ficheiros',
                    'description' => 'Procura um termo recursivamente e mostra os números das linhas.',
                    'keywords' => 'grep procura texto recursivo',
                ],
                'shell-sed-replace' => [
                    'title' => 'Substituir texto num ficheiro',
                    'description' => 'Substitui todas as ocorrências no próprio ficheiro.',
                    'keywords' => 'sed substituir texto ficheiro',
                    'note' => 'No macOS use sed -i seguido de um argumento vazio em vez de sed -i puro.',
                ],
                'shell-tail-log' => [
                    'title' => 'Acompanhar um log',
                    'description' => 'Mostra o fim do ficheiro e continua a imprimir as linhas novas.',
                    'keywords' => 'tail log acompanhar',
                ],
                'shell-head-tail' => [
                    'title' => 'Ler o início e o fim',
                    'description' => 'Mostra as primeiras ou as últimas linhas de um ficheiro.',
                    'keywords' => 'head tail linhas ficheiro',
                ],
                'shell-disk-usage' => [
                    'title' => 'Conferir espaço em disco',
                    'description' => 'Mostra o espaço livre por volume e o tamanho de cada item.',
                    'keywords' => 'df du disco espaço uso',
                ],
                'shell-process-list' => [
                    'title' => 'Listar processos',
                    'description' => 'Lista os processos em execução e filtra por nome.',
                    'keywords' => 'ps processo listar grep',
                ],
                'shell-kill' => [
                    'title' => 'Terminar um processo',
                    'description' => 'Pede ao processo que pare; com -9 ele é terminado.',
                    'keywords' => 'kill pid sinal processo',
                    'note' => 'Tente kill sem -9 primeiro: o SIGTERM deixa o processo limpar-se.',
                ],
                'shell-ports' => [
                    'title' => 'Ver portas abertas',
                    'description' => 'Lista as portas em uso e mostra qual processo escuta numa delas.',
                    'keywords' => 'portas ss lsof escutar',
                ],
                'shell-permissions' => [
                    'title' => 'Mudar permissões',
                    'description' => 'Dá permissão de leitura e escrita ou torna um script executável.',
                    'keywords' => 'chmod permissões executável',
                ],
                'shell-ownership' => [
                    'title' => 'Mudar o dono',
                    'description' => 'Transfere a posse de uma árvore de diretórios para o utilizador atual.',
                    'keywords' => 'chown dono utilizador grupo',
                ],
                'shell-tar' => [
                    'title' => 'Criar e extrair tar.gz',
                    'description' => 'Comprime um diretório em .tar.gz e extrai de volta.',
                    'keywords' => 'tar gzip comprimir arquivo',
                ],
                'shell-zip' => [
                    'title' => 'Criar e extrair zip',
                    'description' => 'Comprime um diretório em .zip e extrai de volta.',
                    'keywords' => 'zip unzip comprimir arquivo',
                ],
                'shell-download' => [
                    'title' => 'Descarregar um ficheiro',
                    'description' => 'Guarda um ficheiro de um URL com curl ou wget.',
                    'keywords' => 'curl wget descarregar url',
                ],
                'shell-ssh' => [
                    'title' => 'Ligar por SSH',
                    'description' => 'Abre um shell remoto no servidor.',
                    'keywords' => 'ssh remoto servidor',
                ],
                'shell-scp' => [
                    'title' => 'Copiar por SCP',
                    'description' => 'Copia um ficheiro para um caminho remoto por SSH.',
                    'keywords' => 'scp copiar remoto',
                ],
                'shell-rsync' => [
                    'title' => 'Sincronizar diretórios',
                    'description' => 'Copia só o que mudou e apaga o excedente no destino.',
                    'keywords' => 'rsync sincronizar delete',
                    'note' => '--delete remove no destino os ficheiros que já não existem na origem.',
                ],
                'shell-env' => [
                    'title' => 'Variáveis de ambiente',
                    'description' => 'Exporta uma variável para a sessão e imprime o valor.',
                    'keywords' => 'export env variáveis printenv',
                ],
                'shell-history' => [
                    'title' => 'Reutilizar comandos recentes',
                    'description' => 'Lista os últimos comandos; !! repete o último.',
                    'keywords' => 'history histórico comandos',
                ],
                'shell-cron' => [
                    'title' => 'Agendar tarefas com cron',
                    'description' => 'Edita o crontab e executa o agendador a cada cinco minutos.',
                    'keywords' => 'cron crontab agendar',
                ],
                'shell-rm-rf' => [
                    'title' => 'Remover uma árvore de diretórios',
                    'description' => 'Apaga um diretório e tudo o que está dentro.',
                    'keywords' => 'rm remover apagar recursivo',
                    'note' => 'Irreversível e sem confirmação: confirme o caminho antes de carregar em Enter.',
                ],
                'shell-symlink' => [
                    'title' => 'Criar uma ligação simbólica',
                    'description' => 'Cria um atalho que aponta para um caminho de destino.',
                    'keywords' => 'ln symlink link atalho',
                ],
                'shell-which' => [
                    'title' => 'Localizar um executável',
                    'description' => 'Mostra o caminho do comando que o shell executaria.',
                    'keywords' => 'which comando caminho',
                ],
            ],
        ],
        'docker' => [
            'title' => 'Docker',
            'description' => 'Containers e Compose: executar, construir, publicar e limpar sem deixar dados para trás.',
            'meta' => [
                'title' => 'Cheatsheet de Docker: containers e Compose',
                'description' => 'Comandos de Docker e Compose para o dia a dia: containers, imagens, volumes, redes e limpeza, com trechos para copiar.',
            ],
            'items' => [
                'docker-run' => [
                    'title' => 'Executar um container',
                    'description' => 'Sobe o nginx em segundo plano, com nome e porta mapeada.',
                    'keywords' => 'executar container porta nome segundo plano',
                ],
                'docker-run-interactive' => [
                    'title' => 'Abrir um shell no container',
                    'description' => 'Executa uma imagem temporária e abre o bash; --rm remove ao sair.',
                    'keywords' => 'executar interativo shell bash temporário',
                ],
                'docker-ps' => [
                    'title' => 'Listar containers',
                    'description' => 'Mostra os containers em execução; -a inclui os parados.',
                    'keywords' => 'ps containers listar executando',
                ],
                'docker-logs' => [
                    'title' => 'Acompanhar os logs do container',
                    'description' => 'Mostra a saída do container e continua a acompanhar.',
                    'keywords' => 'logs acompanhar container saída',
                ],
                'docker-exec' => [
                    'title' => 'Executar um comando dentro',
                    'description' => 'Abre um shell num container em execução.',
                    'keywords' => 'exec shell comando container',
                ],
                'docker-stop-start' => [
                    'title' => 'Parar e iniciar',
                    'description' => 'Para ou inicia um container sem o remover.',
                    'keywords' => 'parar iniciar container',
                ],
                'docker-rm' => [
                    'title' => 'Remover um container',
                    'description' => 'Apaga um container parado.',
                    'keywords' => 'rm remover container',
                ],
                'docker-pull' => [
                    'title' => 'Descarregar uma imagem',
                    'description' => 'Descarrega a imagem e a tag do registry.',
                    'keywords' => 'pull imagem tag registry descarregar',
                ],
                'docker-build' => [
                    'title' => 'Construir uma imagem',
                    'description' => 'Constrói a imagem a partir do Dockerfile do diretório atual.',
                    'keywords' => 'build imagem dockerfile construir',
                ],
                'docker-tag' => [
                    'title' => 'Marcar uma imagem',
                    'description' => 'Cria um nome com registry e versão.',
                    'keywords' => 'tag imagem versão registry',
                ],
                'docker-push' => [
                    'title' => 'Publicar uma imagem',
                    'description' => 'Envia a imagem marcada para o registry.',
                    'keywords' => 'push publicar registry',
                ],
                'docker-compose-up' => [
                    'title' => 'Subir o projeto do compose',
                    'description' => 'Sobe os serviços em segundo plano e lista-os.',
                    'keywords' => 'compose up serviços segundo plano',
                ],
                'docker-compose-down' => [
                    'title' => 'Derrubar o projeto do compose',
                    'description' => 'Para e remove os containers e a rede.',
                    'keywords' => 'compose down parar remover',
                    'note' => 'Com -v também apaga os volumes nomeados, incluindo os dados guardados.',
                ],
                'docker-compose-logs' => [
                    'title' => 'Acompanhar os logs de um serviço',
                    'description' => 'Mostra os logs de um serviço e continua a acompanhar.',
                    'keywords' => 'compose logs acompanhar',
                ],
                'docker-compose-exec' => [
                    'title' => 'Abrir um shell num serviço',
                    'description' => 'Executa um comando dentro do serviço em execução.',
                    'keywords' => 'compose exec serviço',
                ],
                'docker-volumes' => [
                    'title' => 'Listar e limpar volumes',
                    'description' => 'Lista os volumes e remove os que estão sem uso.',
                    'keywords' => 'volumes prune dados',
                    'note' => 'O prune apaga volumes que nenhum container usa mais; os dados vão com eles.',
                ],
                'docker-network' => [
                    'title' => 'Listar e criar redes',
                    'description' => 'Lista as redes e cria uma para o projeto.',
                    'keywords' => 'network rede criar listar',
                ],
                'docker-inspect' => [
                    'title' => 'Inspecionar o estado',
                    'description' => 'Lê um campo do container com --format.',
                    'keywords' => 'inspect estado format',
                ],
                'docker-cp' => [
                    'title' => 'Copiar ficheiros',
                    'description' => 'Copia um ficheiro do container para o host.',
                    'keywords' => 'cp copiar ficheiros container',
                ],
                'docker-stats' => [
                    'title' => 'Ver uso de recursos',
                    'description' => 'Mostra CPU e memória uma vez, sem acompanhar.',
                    'keywords' => 'stats cpu memória',
                ],
                'docker-prune' => [
                    'title' => 'Limpar recursos sem uso',
                    'description' => 'Remove containers parados, redes sem uso e imagens soltas.',
                    'keywords' => 'prune limpar imagens sistema',
                    'note' => 'Com -a também remove imagens que nenhum container usa.',
                ],
                'docker-compose-config' => [
                    'title' => 'Validar o ficheiro do compose',
                    'description' => 'Mostra a configuração resolvida e apanha erros de sintaxe.',
                    'keywords' => 'compose config validar yaml',
                ],
            ],
        ],
    ],
];
