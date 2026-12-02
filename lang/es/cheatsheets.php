<?php

/**
 * Contenido de la tool cheatsheets (F4, ADR-183).
 *
 * Los ids de los elementos reflejan App\Support\Cheatsheets\CheatsheetCatalog;
 * el snippet es la unica parte que vive en el catalogo, porque no cambia con el
 * idioma. Este namespace NO esta en config/locales.php: el contenido se envia
 * solo en las paginas de la tool, nunca en todas las paginas de Inertia.
 */
return [
    'groups' => [
        'git' => [
            'title' => 'Git',
            'description' => 'Los comandos de Git del día a día: preparar, hacer commit, ramificar, sincronizar con el remoto y deshacer.',
            'meta' => [
                'title' => 'Cheatsheet de Git: los comandos del día a día',
                'description' => 'Comandos de Git para el día a día: repositorio, ramas, commits, remoto, stash y deshacer, con fragmentos para copiar.',
            ],
            'items' => [
                'git-init-clone' => [
                    'title' => 'Iniciar o clonar un repositorio',
                    'description' => 'Crea un repositorio vacío o copia uno existente con su historial.',
                    'keywords' => 'repositorio repo iniciar init clonar copiar',
                ],
                'git-config-user' => [
                    'title' => 'Definir la identidad del autor',
                    'description' => 'Define el nombre y el correo que entran en cada commit.',
                    'keywords' => 'config usuario nombre email identidad autor',
                ],
                'git-status' => [
                    'title' => 'Revisar el árbol de trabajo',
                    'description' => 'Muestra la rama actual, los archivos preparados y los cambios pendientes en forma corta.',
                    'keywords' => 'status cambios preparados rama árbol',
                ],
                'git-add' => [
                    'title' => 'Preparar cambios',
                    'description' => 'Añade archivos al próximo commit; con -p eliges cada bloque.',
                    'keywords' => 'preparar add índice bloque hunk',
                ],
                'git-commit' => [
                    'title' => 'Crear un commit',
                    'description' => 'Guarda los cambios preparados con un mensaje.',
                    'keywords' => 'commit guardar mensaje',
                ],
                'git-commit-amend' => [
                    'title' => 'Enmendar el último commit',
                    'description' => 'Reabre el último commit para añadir cambios o corregir el mensaje.',
                    'keywords' => 'enmendar amend corregir último commit',
                    'note' => 'Reescribe el último commit: evítalo en una rama que otras personas ya descargaron.',
                ],
                'git-log' => [
                    'title' => 'Recorrer el historial',
                    'description' => 'Log compacto con grafo, decoraciones y limitado a los 20 commits más recientes.',
                    'keywords' => 'log historial grafo commits',
                ],
                'git-diff' => [
                    'title' => 'Comparar cambios',
                    'description' => 'Muestra los cambios no preparados; con --staged, lo que ya está en el índice.',
                    'keywords' => 'diff comparar cambios preparado',
                ],
                'git-show' => [
                    'title' => 'Inspeccionar un commit',
                    'description' => 'Muestra el mensaje y el diff de un commit concreto.',
                    'keywords' => 'show inspeccionar commit diff',
                ],
                'git-branch' => [
                    'title' => 'Listar y borrar ramas',
                    'description' => 'Lista las ramas con su último commit; -d borra una rama ya fusionada.',
                    'keywords' => 'rama listar borrar branch',
                ],
                'git-switch' => [
                    'title' => 'Cambiar o crear rama',
                    'description' => 'Cambia a otra rama; con -c crea y cambia en un solo paso.',
                    'keywords' => 'switch rama crear cambiar checkout',
                ],
                'git-remote' => [
                    'title' => 'Gestionar remotos',
                    'description' => 'Lista los remotos configurados y registra el origin.',
                    'keywords' => 'remoto origin url añadir',
                ],
                'git-fetch' => [
                    'title' => 'Traer del remoto',
                    'description' => 'Descarga las referencias nuevas sin fusionar y elimina ramas remotas obsoletas.',
                    'keywords' => 'fetch descargar referencias prune',
                ],
                'git-pull' => [
                    'title' => 'Tirar con fast-forward',
                    'description' => 'Actualiza la rama; --ff-only se niega a crear un commit de fusión.',
                    'keywords' => 'pull actualizar fast-forward ff-only',
                ],
                'git-push' => [
                    'title' => 'Publicar una rama',
                    'description' => 'Envía la rama y define el upstream en el primer push.',
                    'keywords' => 'push publicar upstream remoto',
                ],
                'git-merge' => [
                    'title' => 'Fusionar una rama',
                    'description' => 'Trae otra rama a la actual; --no-ff conserva el commit de fusión.',
                    'keywords' => 'merge fusionar no-ff',
                ],
                'git-rebase' => [
                    'title' => 'Rebasar sobre otra rama',
                    'description' => 'Reaplica tus commits encima de otra rama, uno a uno.',
                    'keywords' => 'rebase rebasar historial reescribir',
                    'note' => 'Reescribe los commits de la rama: evita rebasar código que ya está compartido.',
                ],
                'git-stash' => [
                    'title' => 'Guardar y retomar trabajo',
                    'description' => 'Guarda los cambios sin commitear, lista las pilas y recupera una.',
                    'keywords' => 'stash guardar pop listar trabajo',
                ],
                'git-restore' => [
                    'title' => 'Descartar cambios',
                    'description' => 'Restaura un archivo del último commit; con --staged, lo quita del índice.',
                    'keywords' => 'restore descartar desmarcar archivo',
                ],
                'git-reset-hard' => [
                    'title' => 'Volver a un commit',
                    'description' => 'Mueve la rama y descarta los cambios locales y los archivos preparados.',
                    'keywords' => 'reset hard descartar commit',
                    'note' => 'Destructivo: el trabajo sin commitear se pierde. Usa git stash antes.',
                ],
                'git-revert' => [
                    'title' => 'Deshacer con un nuevo commit',
                    'description' => 'Crea un commit que revierte otro, seguro en ramas compartidas.',
                    'keywords' => 'revert deshacer commit',
                ],
                'git-cherry-pick' => [
                    'title' => 'Traer un commit concreto',
                    'description' => 'Aplica los cambios de un commit en la rama actual.',
                    'keywords' => 'cherry-pick aplicar commit',
                ],
                'git-tag' => [
                    'title' => 'Crear y publicar una etiqueta',
                    'description' => 'Crea una etiqueta anotada de versión y la publica en el remoto.',
                    'keywords' => 'tag etiqueta versión release anotada',
                ],
                'git-blame' => [
                    'title' => 'Ver quién cambió cada línea',
                    'description' => 'Muestra el commit y el autor de cada línea del archivo.',
                    'keywords' => 'blame autor línea historial',
                ],
            ],
        ],
        'sql' => [
            'title' => 'SQL',
            'description' => 'Consultas y DDL del día a día: filtros, joins, agregación, transacciones e índices.',
            'meta' => [
                'title' => 'Cheatsheet de SQL: consultas y DDL',
                'description' => 'Fragmentos de SQL para el día a día: SELECT, joins, agrupación, transacciones, CREATE TABLE, ALTER e índices.',
            ],
            'items' => [
                'sql-select' => [
                    'title' => 'Seleccionar filas con filtro y orden',
                    'description' => 'Lee columnas con WHERE, ORDER BY y LIMIT.',
                    'keywords' => 'select consulta filtro orden limit filas',
                ],
                'sql-select-distinct' => [
                    'title' => 'Quitar duplicados',
                    'description' => 'Devuelve cada valor distinto de una columna una vez.',
                    'keywords' => 'distinct único duplicados',
                ],
                'sql-where-like' => [
                    'title' => 'Buscar por patrón',
                    'description' => 'Filtra texto por patrón; % coincide con cualquier secuencia de caracteres.',
                    'keywords' => 'like patrón comodín búsqueda texto',
                ],
                'sql-where-in' => [
                    'title' => 'Filtrar por una lista',
                    'description' => 'Acepta filas cuyo valor está en la lista.',
                    'keywords' => 'in lista valores',
                ],
                'sql-where-between' => [
                    'title' => 'Filtrar por intervalo',
                    'description' => 'Acepta valores entre dos límites, ambos incluidos.',
                    'keywords' => 'between intervalo rango',
                ],
                'sql-null-check' => [
                    'title' => 'Comprobar NULL',
                    'description' => 'Compara con IS NULL; = NULL nunca coincide.',
                    'keywords' => 'null is null vacío',
                ],
                'sql-pagination' => [
                    'title' => 'Paginar resultados',
                    'description' => 'Salta filas con OFFSET y limita cuántas vuelven.',
                    'keywords' => 'paginación offset limit página',
                ],
                'sql-group-by' => [
                    'title' => 'Agregar por grupo',
                    'description' => 'Agrupa filas y conserva solo los grupos que pasan el HAVING.',
                    'keywords' => 'group by having count agregar',
                ],
                'sql-join' => [
                    'title' => 'Unir dos tablas',
                    'description' => 'Combina pedidos con sus usuarios por la clave foránea.',
                    'keywords' => 'join inner clave foránea',
                ],
                'sql-left-join' => [
                    'title' => 'Mantener filas sin coincidencia',
                    'description' => 'Lista todos los usuarios, con o sin pedidos.',
                    'keywords' => 'left join outer usuarios pedidos',
                ],
                'sql-aggregate' => [
                    'title' => 'Contar y calcular la media',
                    'description' => 'Resume filas con funciones de agregación.',
                    'keywords' => 'count avg agregación suma',
                ],
                'sql-case-when' => [
                    'title' => 'Valor condicional',
                    'description' => 'Calcula una columna a partir de condiciones, como un if dentro de la consulta.',
                    'keywords' => 'case when condicional if',
                ],
                'sql-insert' => [
                    'title' => 'Insertar filas',
                    'description' => 'Inserta varias filas en una sola sentencia.',
                    'keywords' => 'insert insertar valores filas',
                ],
                'sql-update' => [
                    'title' => 'Actualizar filas',
                    'description' => 'Modifica las filas listadas; sin WHERE modifica todas.',
                    'keywords' => 'update actualizar set where',
                    'note' => 'Sin WHERE, el UPDATE afecta a toda la tabla.',
                ],
                'sql-delete' => [
                    'title' => 'Borrar filas',
                    'description' => 'Elimina las filas listadas; sin WHERE vacía la tabla.',
                    'keywords' => 'delete borrar eliminar filas',
                    'note' => 'Sin WHERE, el DELETE vacía la tabla.',
                ],
                'sql-upsert' => [
                    'title' => 'Insertar o actualizar (MySQL)',
                    'description' => 'Inserta la fila y la actualiza si la clave ya existe.',
                    'keywords' => 'upsert duplicada clave conflicto',
                    'note' => 'En PostgreSQL usa INSERT ... ON CONFLICT (id) DO UPDATE SET.',
                ],
                'sql-transaction' => [
                    'title' => 'Agrupar cambios en una transacción',
                    'description' => 'Aplica las sentencias y confirma con COMMIT.',
                    'keywords' => 'transacción start commit rollback',
                ],
                'sql-create-table' => [
                    'title' => 'Crear una tabla',
                    'description' => 'Tabla con clave primaria, correo único y fecha por defecto.',
                    'keywords' => 'create table crear tabla clave primaria',
                ],
                'sql-alter-add-column' => [
                    'title' => 'Añadir una columna',
                    'description' => 'Crea la columna con valor por defecto para las filas que ya existen.',
                    'keywords' => 'alter add columna default',
                ],
                'sql-alter-drop-column' => [
                    'title' => 'Eliminar una columna',
                    'description' => 'Quita la columna de la tabla.',
                    'keywords' => 'alter drop columna',
                    'note' => 'Los datos de la columna se pierden; comprueba si el código aún la usa.',
                ],
                'sql-create-index' => [
                    'title' => 'Crear un índice',
                    'description' => 'Acelera las búsquedas por la columna indexada.',
                    'keywords' => 'índice index crear velocidad',
                ],
                'sql-explain' => [
                    'title' => 'Leer el plan de la consulta',
                    'description' => 'Muestra cómo la base pretende ejecutar la consulta.',
                    'keywords' => 'explain plan analyze',
                ],
                'sql-show-describe' => [
                    'title' => 'Listar tablas y estructura',
                    'description' => 'Muestra las tablas de la base y las columnas de una tabla.',
                    'keywords' => 'show tables describe estructura',
                ],
                'sql-drop-table' => [
                    'title' => 'Eliminar una tabla',
                    'description' => 'Elimina la tabla y todas sus filas.',
                    'keywords' => 'drop table eliminar destructivo',
                    'note' => 'Destructivo: la tabla y los datos desaparecen.',
                ],
            ],
        ],
        'http' => [
            'title' => 'HTTP',
            'description' => 'Anatomía, métodos, códigos de estado, cabeceras y seguridad, en una sola página.',
            'meta' => [
                'title' => 'Cheatsheet de HTTP: métodos, estados y cabeceras',
                'description' => 'Referencia de HTTP: anatomía de la petición y la respuesta, métodos, códigos de estado, cabeceras, caché, CORS y seguridad, con fragmentos para copiar.',
            ],
            'items' => [
                'http-request-line' => [
                    'title' => 'Anatomía de la petición',
                    'description' => 'Primera línea con el método y la ruta, seguida de la cabecera Host obligatoria.',
                    'keywords' => 'petición línea método host ruta',
                ],
                'http-response-line' => [
                    'title' => 'Anatomía de la respuesta',
                    'description' => 'Línea de estado seguida de las cabeceras de la respuesta.',
                    'keywords' => 'respuesta estado cabeceras',
                ],
                'http-methods' => [
                    'title' => 'Métodos HTTP',
                    'description' => 'Los cinco métodos que cubren la mayoría de las APIs y qué hace cada uno.',
                    'keywords' => 'métodos get post put patch delete',
                ],
                'http-status-2xx' => [
                    'title' => 'Códigos de éxito',
                    'description' => 'Los códigos 2xx habituales: OK, Created y No Content.',
                    'keywords' => 'estado 200 201 204 éxito',
                ],
                'http-status-3xx' => [
                    'title' => 'Códigos de redirección',
                    'description' => 'Redirección permanente, temporal y validación de caché.',
                    'keywords' => 'estado 301 302 304 redirección caché',
                ],
                'http-status-4xx' => [
                    'title' => 'Códigos de error del cliente',
                    'description' => 'Los códigos 4xx que una API suele devolver.',
                    'keywords' => 'estado 400 401 403 404 422 429 error',
                ],
                'http-status-5xx' => [
                    'title' => 'Códigos de error del servidor',
                    'description' => 'Fallos del servidor y tiempos de espera.',
                    'keywords' => 'estado 500 502 503 504 error servidor',
                ],
                'http-headers-common' => [
                    'title' => 'Cabeceras comunes de petición',
                    'description' => 'Aceptación, tipo de contenido, autenticación e idioma.',
                    'keywords' => 'cabeceras accept content type authorization idioma',
                ],
                'http-auth-basic' => [
                    'title' => 'Autenticación Basic',
                    'description' => 'Envía usuario y contraseña codificados en base64.',
                    'keywords' => 'basic auth base64 credenciales',
                    'note' => 'Base64 no es cifrado: úsalo solo sobre HTTPS.',
                ],
                'http-auth-bearer' => [
                    'title' => 'Token Bearer',
                    'description' => 'Envía el token de acceso en la cabecera Authorization.',
                    'keywords' => 'bearer token authorization',
                ],
                'http-content-types' => [
                    'title' => 'Tipos de contenido',
                    'description' => 'Los formatos más usados en peticiones y respuestas de API.',
                    'keywords' => 'content type json multipart form',
                ],
                'http-cache-control' => [
                    'title' => 'Control de caché',
                    'description' => 'Define cuánto tiempo se puede guardar una respuesta o prohíbe la caché.',
                    'keywords' => 'cache control max-age no-store',
                ],
                'http-etag' => [
                    'title' => 'ETag y petición condicional',
                    'description' => 'Compara versiones y ahorra tráfico con 304 Not Modified.',
                    'keywords' => 'etag if-none-match 304 caché',
                ],
                'http-conditional' => [
                    'title' => 'Condicional por fecha',
                    'description' => 'Pide el recurso solo si cambió después de la fecha.',
                    'keywords' => 'if-modified-since fecha',
                ],
                'http-cors' => [
                    'title' => 'Cabeceras CORS',
                    'description' => 'Permite o restringe peticiones de otro origen hechas por el navegador.',
                    'keywords' => 'cors origin métodos cabeceras',
                ],
                'http-cookies' => [
                    'title' => 'Cookie de sesión',
                    'description' => 'Define una cookie segura que JavaScript no puede leer.',
                    'keywords' => 'cookie set-cookie httponly secure samesite',
                ],
                'http-redirect' => [
                    'title' => 'Redirigir',
                    'description' => 'Envía al cliente a otra URL con Location.',
                    'keywords' => 'redirigir location 302',
                ],
                'http-query-string' => [
                    'title' => 'Query string',
                    'description' => 'Parámetros tras el signo de interrogación: búsqueda, página y orden.',
                    'keywords' => 'query string parámetros búsqueda página',
                ],
                'http-range' => [
                    'title' => 'Contenido parcial',
                    'description' => 'Pide un rango de bytes, usado en descargas y vídeo.',
                    'keywords' => 'range bytes contenido parcial',
                ],
                'http-compression' => [
                    'title' => 'Compresión',
                    'description' => 'Negocia gzip o brotli entre cliente y servidor.',
                    'keywords' => 'compresión gzip br accept-encoding',
                ],
                'http-forwarded' => [
                    'title' => 'Cabeceras de proxy',
                    'description' => 'Transportan la IP y el protocolo originales detrás de un proxy.',
                    'keywords' => 'x-forwarded-for proxy ip protocolo',
                    'note' => 'Confía en estas cabeceras solo cuando tu propio proxy las escribe.',
                ],
                'http-request-id' => [
                    'title' => 'Identificador de la petición',
                    'description' => 'Correlaciona logs y trazas de una misma petición.',
                    'keywords' => 'x-request-id trace correlación',
                ],
                'http-security-headers' => [
                    'title' => 'Cabeceras de seguridad',
                    'description' => 'HSTS, protección contra sniffing y política de referrer.',
                    'keywords' => 'seguridad hsts nosniff referrer',
                ],
                'http-curl' => [
                    'title' => 'Inspeccionar con curl',
                    'description' => 'Muestra las cabeceras con -i y envía un POST JSON.',
                    'keywords' => 'curl línea de comandos petición',
                ],
            ],
        ],
        'shell' => [
            'title' => 'Shell',
            'description' => 'Archivos, procesos, permisos, comprimidos y acceso remoto, sin adivinar la opción.',
            'meta' => [
                'title' => 'Cheatsheet de Shell: archivos, procesos y red',
                'description' => 'Comandos de shell para el día a día: navegación, búsqueda, permisos, comprimidos, SSH, rsync y cron, con fragmentos para copiar.',
            ],
            'items' => [
                'shell-navigate' => [
                    'title' => 'Moverse por el sistema de archivos',
                    'description' => 'Cambia de directorio, muestra la ruta actual y lista archivos en detalle.',
                    'keywords' => 'cd pwd ls directorio ruta navegar',
                ],
                'shell-find-file' => [
                    'title' => 'Encontrar archivos por nombre',
                    'description' => 'Busca en el árbol los archivos con la extensión dada.',
                    'keywords' => 'find archivos nombre búsqueda',
                ],
                'shell-find-content' => [
                    'title' => 'Buscar dentro de los archivos',
                    'description' => 'Busca un término de forma recursiva y muestra los números de línea.',
                    'keywords' => 'grep búsqueda texto recursivo',
                ],
                'shell-sed-replace' => [
                    'title' => 'Sustituir texto en un archivo',
                    'description' => 'Sustituye todas las apariciones en el propio archivo.',
                    'keywords' => 'sed sustituir texto archivo',
                    'note' => 'En macOS usa sed -i seguido de un argumento vacío en lugar de sed -i solo.',
                ],
                'shell-tail-log' => [
                    'title' => 'Seguir un log',
                    'description' => 'Muestra el final del archivo y sigue imprimiendo las líneas nuevas.',
                    'keywords' => 'tail log seguir',
                ],
                'shell-head-tail' => [
                    'title' => 'Leer el inicio y el final',
                    'description' => 'Muestra las primeras o las últimas líneas de un archivo.',
                    'keywords' => 'head tail líneas archivo',
                ],
                'shell-disk-usage' => [
                    'title' => 'Comprobar el espacio en disco',
                    'description' => 'Muestra el espacio libre por volumen y el tamaño de cada elemento.',
                    'keywords' => 'df du disco espacio uso',
                ],
                'shell-process-list' => [
                    'title' => 'Listar procesos',
                    'description' => 'Lista los procesos en ejecución y filtra por nombre.',
                    'keywords' => 'ps proceso listar grep',
                ],
                'shell-kill' => [
                    'title' => 'Detener un proceso',
                    'description' => 'Pide al proceso que pare; con -9 se termina.',
                    'keywords' => 'kill pid señal proceso',
                    'note' => 'Prueba kill sin -9 primero: SIGTERM deja que el proceso se limpie.',
                ],
                'shell-ports' => [
                    'title' => 'Ver puertos abiertos',
                    'description' => 'Lista los puertos en uso y muestra qué proceso escucha en uno.',
                    'keywords' => 'puertos ss lsof escuchar',
                ],
                'shell-permissions' => [
                    'title' => 'Cambiar permisos',
                    'description' => 'Da permiso de lectura y escritura o hace ejecutable un script.',
                    'keywords' => 'chmod permisos ejecutable',
                ],
                'shell-ownership' => [
                    'title' => 'Cambiar el propietario',
                    'description' => 'Transfiere la propiedad de un árbol de directorios al usuario actual.',
                    'keywords' => 'chown propietario usuario grupo',
                ],
                'shell-tar' => [
                    'title' => 'Crear y extraer tar.gz',
                    'description' => 'Comprime un directorio en .tar.gz y lo extrae.',
                    'keywords' => 'tar gzip comprimir archivo',
                ],
                'shell-zip' => [
                    'title' => 'Crear y extraer zip',
                    'description' => 'Comprime un directorio en .zip y lo extrae.',
                    'keywords' => 'zip unzip comprimir archivo',
                ],
                'shell-download' => [
                    'title' => 'Descargar un archivo',
                    'description' => 'Guarda un archivo desde una URL con curl o wget.',
                    'keywords' => 'curl wget descargar url',
                ],
                'shell-ssh' => [
                    'title' => 'Conectar por SSH',
                    'description' => 'Abre una shell remota en el servidor.',
                    'keywords' => 'ssh remoto servidor',
                ],
                'shell-scp' => [
                    'title' => 'Copiar por SCP',
                    'description' => 'Copia un archivo a una ruta remota por SSH.',
                    'keywords' => 'scp copiar remoto',
                ],
                'shell-rsync' => [
                    'title' => 'Sincronizar directorios',
                    'description' => 'Copia solo lo que cambió y borra el sobrante en el destino.',
                    'keywords' => 'rsync sincronizar delete',
                    'note' => '--delete elimina en el destino los archivos que ya no existen en el origen.',
                ],
                'shell-env' => [
                    'title' => 'Variables de entorno',
                    'description' => 'Exporta una variable para la sesión e imprime su valor.',
                    'keywords' => 'export env variables printenv',
                ],
                'shell-history' => [
                    'title' => 'Reutilizar comandos recientes',
                    'description' => 'Lista los últimos comandos; !! repite el último.',
                    'keywords' => 'history historial comandos',
                ],
                'shell-cron' => [
                    'title' => 'Programar tareas con cron',
                    'description' => 'Edita el crontab y ejecuta el planificador cada cinco minutos.',
                    'keywords' => 'cron crontab programar',
                ],
                'shell-rm-rf' => [
                    'title' => 'Eliminar un árbol de directorios',
                    'description' => 'Borra un directorio y todo lo que contiene.',
                    'keywords' => 'rm eliminar borrar recursivo',
                    'note' => 'Irreversible y sin confirmación: revisa la ruta antes de pulsar Enter.',
                ],
                'shell-symlink' => [
                    'title' => 'Crear un enlace simbólico',
                    'description' => 'Crea un acceso directo que apunta a una ruta de destino.',
                    'keywords' => 'ln symlink enlace acceso',
                ],
                'shell-which' => [
                    'title' => 'Localizar un ejecutable',
                    'description' => 'Muestra la ruta del comando que ejecutaría la shell.',
                    'keywords' => 'which comando ruta',
                ],
            ],
        ],
        'docker' => [
            'title' => 'Docker',
            'description' => 'Contenedores y Compose: ejecutar, construir, publicar y limpiar sin dejar datos atrás.',
            'meta' => [
                'title' => 'Cheatsheet de Docker: contenedores y Compose',
                'description' => 'Comandos de Docker y Compose para el día a día: contenedores, imágenes, volúmenes, redes y limpieza, con fragmentos para copiar.',
            ],
            'items' => [
                'docker-run' => [
                    'title' => 'Ejecutar un contenedor',
                    'description' => 'Arranca nginx en segundo plano, con nombre y puerto mapeado.',
                    'keywords' => 'ejecutar contenedor puerto nombre segundo plano',
                ],
                'docker-run-interactive' => [
                    'title' => 'Abrir una shell en el contenedor',
                    'description' => 'Ejecuta una imagen temporal y abre bash; --rm la elimina al salir.',
                    'keywords' => 'ejecutar interactivo shell bash temporal',
                ],
                'docker-ps' => [
                    'title' => 'Listar contenedores',
                    'description' => 'Muestra los contenedores en ejecución; -a incluye los detenidos.',
                    'keywords' => 'ps contenedores listar ejecución',
                ],
                'docker-logs' => [
                    'title' => 'Seguir los logs del contenedor',
                    'description' => 'Muestra la salida del contenedor y sigue mostrándola.',
                    'keywords' => 'logs seguir contenedor salida',
                ],
                'docker-exec' => [
                    'title' => 'Ejecutar un comando dentro',
                    'description' => 'Abre una shell en un contenedor en ejecución.',
                    'keywords' => 'exec shell comando contenedor',
                ],
                'docker-stop-start' => [
                    'title' => 'Detener e iniciar',
                    'description' => 'Detiene o inicia un contenedor sin eliminarlo.',
                    'keywords' => 'detener iniciar contenedor',
                ],
                'docker-rm' => [
                    'title' => 'Eliminar un contenedor',
                    'description' => 'Borra un contenedor detenido.',
                    'keywords' => 'rm eliminar contenedor',
                ],
                'docker-pull' => [
                    'title' => 'Descargar una imagen',
                    'description' => 'Descarga la imagen y la etiqueta del registry.',
                    'keywords' => 'pull imagen etiqueta registry descargar',
                ],
                'docker-build' => [
                    'title' => 'Construir una imagen',
                    'description' => 'Construye la imagen a partir del Dockerfile del directorio actual.',
                    'keywords' => 'build imagen dockerfile construir',
                ],
                'docker-tag' => [
                    'title' => 'Etiquetar una imagen',
                    'description' => 'Crea un nombre con registry y versión.',
                    'keywords' => 'tag imagen etiqueta versión registry',
                ],
                'docker-push' => [
                    'title' => 'Publicar una imagen',
                    'description' => 'Envía la imagen etiquetada al registry.',
                    'keywords' => 'push publicar registry',
                ],
                'docker-compose-up' => [
                    'title' => 'Levantar el proyecto Compose',
                    'description' => 'Arranca los servicios en segundo plano y los lista.',
                    'keywords' => 'compose up servicios segundo plano',
                ],
                'docker-compose-down' => [
                    'title' => 'Tumbar el proyecto Compose',
                    'description' => 'Detiene y elimina los contenedores y la red.',
                    'keywords' => 'compose down detener eliminar',
                    'note' => 'Con -v también borra los volúmenes con nombre, incluidos los datos guardados.',
                ],
                'docker-compose-logs' => [
                    'title' => 'Seguir los logs de un servicio',
                    'description' => 'Muestra los logs de un servicio y sigue mostrándolos.',
                    'keywords' => 'compose logs seguir',
                ],
                'docker-compose-exec' => [
                    'title' => 'Abrir una shell en un servicio',
                    'description' => 'Ejecuta un comando dentro del servicio en ejecución.',
                    'keywords' => 'compose exec servicio',
                ],
                'docker-volumes' => [
                    'title' => 'Listar y limpiar volúmenes',
                    'description' => 'Lista los volúmenes y elimina los que no se usan.',
                    'keywords' => 'volúmenes prune datos',
                    'note' => 'El prune borra los volúmenes que ningún contenedor usa ya; los datos se van con ellos.',
                ],
                'docker-network' => [
                    'title' => 'Listar y crear redes',
                    'description' => 'Lista las redes y crea una para el proyecto.',
                    'keywords' => 'network red crear listar',
                ],
                'docker-inspect' => [
                    'title' => 'Inspeccionar el estado',
                    'description' => 'Lee un campo del contenedor con --format.',
                    'keywords' => 'inspect estado format',
                ],
                'docker-cp' => [
                    'title' => 'Copiar archivos',
                    'description' => 'Copia un archivo del contenedor al host.',
                    'keywords' => 'cp copiar archivos contenedor',
                ],
                'docker-stats' => [
                    'title' => 'Ver uso de recursos',
                    'description' => 'Muestra CPU y memoria una vez, sin seguir.',
                    'keywords' => 'stats cpu memoria',
                ],
                'docker-prune' => [
                    'title' => 'Limpiar recursos sin uso',
                    'description' => 'Elimina contenedores detenidos, redes sin uso e imágenes sueltas.',
                    'keywords' => 'prune limpiar imágenes sistema',
                    'note' => 'Con -a también elimina imágenes que ningún contenedor usa.',
                ],
                'docker-compose-config' => [
                    'title' => 'Validar el archivo Compose',
                    'description' => 'Muestra la configuración resuelta y detecta errores de sintaxis.',
                    'keywords' => 'compose config validar yaml',
                ],
            ],
        ],
    ],
];
