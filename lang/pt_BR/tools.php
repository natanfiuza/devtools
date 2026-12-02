<?php

/*
|--------------------------------------------------------------------------
| Registro de tools (textos)
|--------------------------------------------------------------------------
|
| O `manifest.json` de cada tool guarda so identidade e ciclo de vida; todo
| texto visivel mora aqui, por convencao `tools.<slug>.<campo>` (o slug e o
| nome do diretorio). Os nomes das tools ficam em ingles em todos os
| idiomas: sao nomes de produto, como aparecem na SPEC e no DESIGN.
|
*/

return [

    'status' => [
        'soon' => 'Em breve',
    ],

    /*
    | Textos da casca de qualquer tool (os paineis, a barra de acoes e os
    | estados). O que e de uma ferramenta so mora em `tools.<slug>.*`.
    */
    'ui' => [
        'input' => 'Entrada',
        'output' => 'Saída',
        'resize' => 'Redimensionar os painéis',
        'drop' => 'Solte o arquivo aqui',

        'actions' => [
            'open' => 'Abrir arquivo',
            'example' => 'Exemplo',
            'clear' => 'Limpar',
            'copy' => 'Copiar',
            'copied' => 'Copiado',
            'copy_manual' => 'Selecione o texto e copie',
            'download' => 'Baixar',
        ],

        'states' => [
            'empty' => 'Cole, digite ou solte um arquivo para começar.',
            'parsing' => 'Processando...',
            'unavailable' => 'Ferramenta indisponível.',
            'invalid' => 'Entrada inválida na linha {line}, coluna {column}.',
            'invalid_no_position' => 'Entrada inválida.',
            'stale_output' => 'Saída da última entrada válida.',
            'too_large' => 'O texto tem {size} e passa do limite de {limit}: nada será processado.',
            'file_too_large' => 'O arquivo tem {size} e passa do limite de {limit}.',
            'file_type' => 'Formato não aceito. Envie um arquivo {formats}.',
            'file_unreadable' => 'Não foi possível ler o arquivo.',
            'drop_hint' => 'Solte para abrir o arquivo.',
        ],

        'limits' => [
            'of' => 'de {limit}',
        ],

        'shortcuts' => [
            'title' => 'Atalhos',
        ],
    ],

    /*
    | Superficie compartilhada entre tools. O seletor de cor e usado por mais
    | de uma ferramenta, entao seus textos sairam de `tools.<slug>.*`.
    */
    'shared' => [
        'color_picker' => [
            'color_input' => [
                'label' => 'Cor',
                'placeholder' => '#7c3aed, rgb(124 58 237), oklch(54% 0.24 293)…',
                'hint' => 'Aceita HEX, RGB, HSL, OKLCH, OKLab e nomes CSS. A cor é aplicada enquanto você digita, assim que o texto é válido.',
                'empty' => 'Digite uma cor para começar.',
                'syntax' => 'Não foi possível entender esse formato. Confira o código e tente de novo.',
                'range' => 'Um dos valores está fora do intervalo permitido.',
                'unknown_name' => 'Não existe uma cor CSS com esse nome.',
            ],

            'area' => [
                'label' => 'Saturação e brilho',
                'hint' => 'As setas ajustam 1 ponto; com Shift, 10 pontos.',
            ],

            'hue' => [
                'label' => 'Matiz',
            ],

            'alpha' => [
                'label' => 'Opacidade',
            ],

            'preview' => [
                'eyedropper' => 'Conta-gotas da tela',
            ],

            'channels' => [
                'title' => 'Canais',
                'rgb' => 'RGB',
                'hsl' => 'HSL',
                'red' => 'Vermelho',
                'green' => 'Verde',
                'blue' => 'Azul',
                'hue' => 'Matiz',
                'saturation' => 'Saturação',
                'lightness' => 'Luminosidade',
            ],

            'formats' => [
                'title' => 'Formato da cor',
                'hex' => 'HEX',
                'hex8' => 'HEX8',
                'rgb' => 'RGB',
                'rgba' => 'RGBA',
                'hsl' => 'HSL',
                'hsla' => 'HSLA',
                'oklch' => 'OKLCH',
                'oklab' => 'OKLab',
                'name' => 'Nome CSS',
                'copy' => 'Copiar {format}',
                'copied' => 'Copiado: {value}',
                'name_hint' => 'O nome CSS é a cor mais próxima; pode variar um pouco do código.',
            ],
        ],

        'library' => [
            'history' => [
                'title' => 'Histórico',
                'description' => [
                    'account' => 'As cores que você aplicou por último, salvas na sua conta e compartilhadas com o gerador.',
                    'local' => 'As últimas cores que você aplicou, só neste navegador. Entre na conta para guardá-las.',
                ],
                'clear' => 'Limpar',
                'empty' => 'Nenhuma cor aplicada ainda.',
            ],

            'favorites' => [
                'title' => 'Favoritos',
                'description' => [
                    'account' => 'Cores salvas na sua conta, compartilhadas entre o seletor de cor e o gerador de paletas.',
                    'local' => 'Cores guardadas só neste navegador.',
                ],
                'add' => 'Favoritar cor atual',
                'remove' => 'Remover dos favoritos',
                'clear' => 'Limpar',
                'empty' => 'Nenhum favorito ainda.',
            ],

            'import' => [
                'button' => 'Importar histórico do navegador ({count})',
                'title' => 'Importar histórico do navegador',
                'description' => 'Enviar {count} cor(es) salvas neste navegador para a sua conta. A lista local é limpa após a importação e duplicatas são ignoradas.',
                'confirm' => 'Importar',
                'cancel' => 'Cancelar',
                'busy' => 'Importando…',
                'success' => 'Importadas {count} cor(es) para a sua conta.',
                'error' => 'A importação falhou. O histórico local foi mantido; tente novamente.',
            ],

            'load_more' => 'Carregar mais',
        ],

        'token_import' => [
            'button' => 'Importar tokens',
            'applied' => 'Tokens aplicados.',
            'title' => 'Importar tokens de design',
            'description' => 'Leia um JSON nativo da ferramenta, W3C DTCG (Tokens Studio ou Figma Variables) ou Style Dictionary. O arquivo é lido no navegador e nunca é enviado.',
            'choose' => 'Escolher um arquivo JSON',
            'hint' => 'Até {size}. Arraste o arquivo para esta área.',
            'reading' => 'Lendo o arquivo…',

            'file_errors' => [
                'file_too_large' => 'O arquivo passa do limite de {limit}.',
                'file_type' => 'Escolha um arquivo .json.',
                'file_unreadable' => 'Não foi possível ler o arquivo. Tente outro.',
            ],

            'diagnostics' => [
                'title' => 'Diagnóstico',
                'errors' => 'Erros',
                'warnings' => 'Avisos',
                'hidden' => 'Mais {count} diagnóstico(s) não exibidos.',
                'path' => 'em {path}',
            ],

            'preview' => [
                'title' => 'Prévia',
                'format' => 'Formato',
                'kind' => 'Tipo',
                'base' => 'Cor base',
                'colors_label' => 'Cores',
                'colors' => '{count} cores',
                'roles' => 'Papéis semânticos incluídos',
                'no_roles' => 'Sem papéis semânticos completos',
                'name' => 'Nome no arquivo: {name}',
                'filename' => 'Arquivo: {name}',
                'apply' => 'Aplicar',
                'cancel' => 'Cancelar',
                'replace' => 'Escolher outro arquivo',
                'apply_hint' => 'A paleta atual só muda ao aplicar.',
            ],

            'formats' => [
                'native' => 'JSON da ferramenta',
                'dtcg' => 'W3C DTCG',
                'style-dictionary' => 'Style Dictionary',
            ],

            'kinds' => [
                'scale' => 'Escala de 11 tons',
                'extracted' => 'Paleta extraída',
            ],

            'codes' => [
                'empty_file' => 'O arquivo está vazio.',
                'too_large' => 'O arquivo passa do limite de {max}.',
                'invalid_json' => 'O JSON não é válido (linha {line}, coluna {column}).',
                'root_not_object' => 'A raiz do arquivo precisa ser um objeto JSON.',
                'unsupported_format' => 'Nenhum token de cor reconhecível foi encontrado.',
                'ambiguous_format' => 'O arquivo mistura mais de um estilo de token.',
                'unsupported_format_version' => 'A versão do formato ({found}) não é compatível; esta ferramenta lê a versão {expected}.',
                'too_deep' => 'A estrutura passa da profundidade máxima de {max}.',
                'too_many_tokens' => 'O arquivo tem mais de {max} tokens.',
                'forbidden_key' => 'A chave “{key}” não é permitida.',
                'mixed_token_styles' => 'Tokens de estilos diferentes aparecem no mesmo grupo.',
                'invalid_structure' => 'A estrutura da paleta não é reconhecível.',
                'no_colors' => 'O arquivo não tem cores para importar.',
                'ambiguous_palette' => 'Há mais de uma paleta possível; deixe apenas uma para importar.',
                'unsupported_color_count' => 'O grupo tem {count} cores; use 5, 7, 9 ou 11.',
                'missing_tones' => 'Faltam tons na escala: {missing}.',
                'invalid_color' => 'Um valor de cor não é um HEX válido.',
                'unknown_reference' => 'A referência “{reference}” não existe no arquivo.',
                'reference_not_color' => 'A referência “{reference}” não aponta para uma cor.',
                'reference_cycle' => 'As referências formam um ciclo.',
                'reference_depth' => 'As referências passam da profundidade máxima de {max}.',
                'algorithm_version_mismatch' => 'O arquivo foi gerado com o algoritmo v{found}; as cores serão mantidas como estão.',
                'non_color_ignored' => 'Tokens que não são cor foram ignorados.',
                'semantic_incomplete' => 'O bloco de papéis semânticos está incompleto; os papéis atuais serão mantidos.',
                'extra_colors_ignored' => 'Cores além da paleta foram ignoradas.',
            ],
        ],
    ],

    'categories' => [
        'json' => 'JSON',
        'sql' => 'SQL',
        'encode' => 'Codificação e hash',
        'security' => 'Segurança',
        'time' => 'Data e hora',
        'text' => 'Texto',
        'reference' => 'Referência',
        'badges' => 'Imagens',
        'colors' => 'Cores',
    ],

    'html-color-picker' => [
        'name' => 'HTML Color Picker',
        'description' => 'Escolha uma cor, converta entre HEX, RGB, HSL e OKLCH e confira o contraste WCAG antes de usar.',
        'keywords' => 'cor, hex, rgb, hsl, oklch, contraste, wcag, conta-gotas, tons, tintas',
        'intro' => 'Escolha uma cor na tela ou digite um código, ajuste na área 2D e nos sliders e confira o contraste WCAG contra preto e branco. Tudo roda no seu navegador: nenhuma cor sai da página.',

        'preview' => [
            'alpha' => '{percent}% de opacidade',
            'eyedropper' => 'Conta-gotas da tela',
            'eyedropper_image' => 'Conta-gotas por imagem',
            'gamut' => 'Essa cor está fora do gamut sRGB. O valor digitado ({source}) foi reduzido em croma para {value}, mantendo luminosidade e matiz.',
        ],

        'image' => [
            'title' => 'Conta-gotas por imagem',
            'description' => 'A imagem é lida no seu navegador e nunca é enviada. Clique na imagem ou use as setas para escolher o pixel e confirme.',
            'choose' => 'Escolher uma imagem',
            'error' => 'Não foi possível ler essa imagem. Tente outra.',
            'instructions' => 'Clique ou use as setas para escolher o pixel; Enter aplica.',
            'apply' => 'Usar esta cor',
        ],

        'contrast' => [
            'title' => 'Contraste WCAG',
            'description' => 'A opacidade é composta sobre o fundo escolhido antes da conta.',
            'backdrop' => 'Fundo',
            'white' => 'Branco',
            'black' => 'Preto',
            'custom' => 'Personalizado',
            'black_text' => 'Texto preto ({ratio}:1 {verdict})',
            'white_text' => 'Texto branco ({ratio}:1 {verdict})',
            'pass_word' => 'passa',
            'fail_word' => 'não passa',
            'aa_normal' => 'AA',
            'aaa_normal' => 'AAA',
            'aa_large' => 'AA grande',
            'aaa_large' => 'AAA grande',
            'large_note' => 'Texto grande: 18,66 px em negrito ou 24 px normal.',
        ],

        'shades' => [
            'title' => 'Tons',
            'description' => 'Dez versões mais escuras, em OKLab, com a mesma opacidade.',
        ],

        'tints' => [
            'title' => 'Tintas',
            'description' => 'Dez versões mais claras, em OKLab, com a mesma opacidade.',
        ],

        'tabs' => [
            'contrast' => 'Contraste',
            'shades' => 'Tons',
            'library' => 'Biblioteca',
        ],
    ],

    'palette-generator' => [
        'name' => 'Color Palette Generator',
        'description' => 'Gere uma escala de 11 tons, veja harmonias e extraia as cores dominantes de uma imagem; exporte em CSS, SCSS, JSON e Tailwind.',
        'keywords' => 'paleta, escala de cores, tons, tintas, tailwind, variáveis css, scss, tokens de design, oklch, harmonias, cores dominantes, extração de imagem',
        'intro' => 'Escolha uma cor base e receba na hora uma escala de 11 tons em OKLCH, com contraste WCAG em cada tom e os valores convertidos da base. Veja as harmonias complementar, análoga, triádica, tetrádica e monocromática em OKLCH ou HSL, e extraia até 11 cores dominantes de uma imagem local ou de uma URL HTTPS. Copie um tom ou a escala inteira e baixe em CSS, SCSS, JSON, Tailwind v3 ou Tailwind v4. Tudo roda no seu navegador: nenhuma cor e nenhuma imagem sai da página.',

        'tabs' => [
            'scale' => 'Escala',
            'harmonies' => 'Harmonias',
            'extraction' => 'Extração',
            'library' => 'Biblioteca',
        ],

        'harmonies' => [
            'title' => 'Harmonias',
            'description' => 'Cores que combinam com a base. Clique em uma para usá-la como nova base.',
            'kind_label' => 'Tipo de harmonia',
            'method_label' => 'Método',
            'method_oklch' => 'OKLCH',
            'method_hsl' => 'HSL',
            'kind_complementary' => 'Complementar',
            'kind_analogous' => 'Análoga',
            'kind_triadic' => 'Triádica',
            'kind_tetradic' => 'Tetrádica',
            'kind_monochromatic' => 'Monocromática',
            'base_badge' => 'Base',
            'clipped_badge' => 'Fora do sRGB',
            'achromatic_note' => 'A base é acromática: girar a matiz não cria cores novas, então a harmonia fica reduzida.',
            'color_label' => 'Cor {index} da harmonia',
            'copy' => 'Copiar',
            'use_as_base' => 'Usar como base',
            'copied' => 'Copiado: {value}',
        ],

        'extraction' => [
            'title' => 'Cores dominantes da imagem',
            'description' => 'Extraia as cores dominantes de uma imagem local ou de uma URL HTTPS. Nada é enviado ao servidor.',
            'file_label' => 'Imagem',
            'file_hint' => 'JPEG, PNG, WebP, GIF ou AVIF, até {size}.',
            'url_label' => 'URL da imagem',
            'url_placeholder' => 'https://exemplo.com/foto.jpg',
            'url_hint' => 'Precisa ser HTTPS e permitir CORS; se a origem bloquear, use o arquivo local.',
            'import_url' => 'Importar',
            'importing' => 'Importando…',
            'count_label' => 'Quantidade de cores',
            'count_option' => '{count} cores',
            'cancel' => 'Cancelar',
            'preview_alt' => 'Prévia da imagem importada',
            'status' => [
                'reading' => 'Baixando a imagem…',
                'decoding' => 'Decodificando…',
                'analyzing' => 'Extraindo as cores dominantes…',
            ],
            'results_title' => 'Cores dominantes · {count}',
            'percentage' => '{value}% dos pixels',
            'percentage_unknown' => 'peso não salvo',
            'copy' => 'Copiar',
            'copied' => 'Copiado: {value}',
            'use_as_base' => 'Usar como base',
            'use_file' => 'Usar um arquivo local',
            'insufficient' => 'A imagem tem menos de {requested} cores distintas; foram encontradas {found}.',
            'algorithm_version' => 'Algoritmo v{version}',
            'source_unknown' => 'origem não registrada',
            'source_file' => 'Arquivo: {name}',
            'source_url' => 'Imagem de {host}',
            'errors' => [
                'invalid_url' => 'A URL não é válida.',
                'not_https' => 'Somente URLs HTTPS são aceitas.',
                'cors' => 'A origem não permite a leitura direta (CORS). Use um arquivo local.',
                'network' => 'Não foi possível baixar a imagem.',
                'timeout' => 'A imagem demorou demais para responder. Tente de novo.',
                'too_large' => 'A imagem passa do limite de tamanho configurado.',
                'not_image' => 'O endereço não aponta para uma imagem aceita (JPEG, PNG, WebP, GIF ou AVIF).',
                'decode_failed' => 'Não foi possível decodificar a imagem.',
                'dimensions_too_large' => 'A imagem passa dos limites de dimensão configurados.',
                'too_many_pixels' => 'A imagem tem pixels demais para ser analisada.',
                'empty_image' => 'A imagem não tem pixels visíveis (tudo transparente).',
                'unavailable' => 'A extração não está disponível neste navegador.',
                'cancelled' => 'Importação cancelada.',
            ],
        ],

        'base' => [
            'title' => 'Cor base',
            'badge' => 'Base',
            'copy' => 'Copiar {format}',
            'copied' => 'Copiado: {value}',
            'nearest' => 'Tom mais próximo: {tone}',
            'not_500' => 'A base não é o tom 500. Ela foi mantida intacta; a escala continua a mesma.',
            'matches_500' => 'A base é o tom 500 da escala.',
            'clipped' => 'Croma reduzido para caber no sRGB.',
            'alpha_note' => 'O contraste considera o tom composto no fundo da mesma polaridade do texto.',
        ],

        'scale' => [
            'title' => 'Escala de 11 tons',
            'description' => 'Luminosidade fixa em OKLCH; o croma acompanha a cor base.',
            'copy_scale' => 'Copiar escala',
            'copied_scale' => 'Escala copiada: {count} tons',
            'tone_copy' => 'Copiar {tone}',
            'tone_copied' => 'Copiado: {value}',
            'contrast_black' => 'Texto preto {ratio}:1',
            'contrast_white' => 'Texto branco {ratio}:1',
            'pass' => 'passa {level}',
            'fail' => 'não passa {level}',
            'clipped_badge' => 'Croma limitado',
            'clipped_summary' => 'Tons com croma limitado: {tones}',
            'algorithm_version' => 'Algoritmo v{version}',
            'base_tone_badge' => 'Mais próximo',
        ],

        'export' => [
            'title' => 'Exportar',
            'description' => 'Copie ou baixe a escala pronta para o seu projeto.',
            'name_label' => 'Nome da paleta',
            'name_hint' => 'Usado nas variáveis: {slug}',
            'name_invalid' => 'O nome será normalizado para {slug}.',
            'copy' => 'Copiar',
            'copied' => '{name} copiado',
            'download' => 'Baixar',
            'semantic_included' => 'Os papéis semânticos do protótipo estão incluídos.',
            'tabs' => [
                'css' => 'CSS',
                'scss' => 'SCSS',
                'json' => 'JSON',
                'dtcg' => 'DTCG',
                'style_dictionary' => 'Style Dictionary',
                'typescript' => 'TypeScript',
                'tailwind_v3' => 'Tailwind v3',
                'tailwind_v4' => 'Tailwind v4',
            ],
        ],

        'empty' => [
            'title' => 'Escolha uma cor base',
            'body' => 'Assim que houver uma cor válida, os 11 tons aparecem aqui.',
            'restore' => 'Restaurar exemplo',
        ],

        'state' => [
            'stale' => 'A cor digitada não é válida; a escala anterior continua na tela.',
        ],

        'save' => [
            'action' => 'Salvar paleta',
            'draft_restored' => 'Sua paleta voltou. Revise e salve.',
        ],
    ],

    'layout-harmonizer' => [
        'name' => 'Layout Harmonizer',
        'description' => 'Gere os tokens semânticos de cor de uma interface clara e escura a partir de uma seed: 33 tokens, diagnóstico de contraste e valores copiáveis.',
        'keywords' => 'layout, tokens semânticos, design tokens, sistema de cores, tema claro, tema escuro, contraste, WCAG, OKLCH',
        'intro' => 'Escolha uma cor seed para obter o quadro semântico completo nos temas claro e escuro: marca, superfícies, feedback, conteúdo e interação, cada um com a finalidade e o contraste medido. Nada é gerado antes de uma cor válida, e nada sai do seu navegador.',

        'seed' => [
            'title' => 'Cor seed',
            'description' => 'O quadro é derivado desta cor. Digite um valor ou use o seletor.',
            'empty_value' => 'Nenhuma cor ainda',
            'background_label' => 'Fundo da composição',
            'background_hint' => 'Obrigatório porque a seed tem transparência. Qualquer formato serve: HEX, RGB ou OKLCH.',
            'background_invalid' => 'Este fundo não é uma cor válida.',
            'background_alpha_invalid' => 'O fundo de composição precisa ser opaco: a transparência não é aceita aqui.',
            'summary' => [
                'original' => 'Original',
                'effective' => 'Efetiva',
                'background' => 'Fundo',
                'strategy' => 'Estratégia',
                'secondary' => 'Secundária',
                'alpha_note' => 'Com transparência, a seed efetiva é a cor composta sobre o fundo.',
                'achromatic' => 'A seed é acromática: as rotações de matiz são reduzidas ao tom neutro e o quadro permanece acromático.',
            ],
        ],

        'strategy' => [
            'label' => 'Estratégia de harmonia',
            'hint' => 'Os 33 tokens não mudam; a estratégia muda a derivação da secundária e do accent.',
            'analogous' => [
                'name' => 'Análoga',
                'description' => 'Secundária a 30° da seed: vizinhas próximas, pouca tensão.',
            ],
            'complementary' => [
                'name' => 'Complementar',
                'description' => 'Secundária a 180° da seed: contraste máximo.',
            ],
            'triadic' => [
                'name' => 'Triádica',
                'description' => 'Secundária a 240° da seed: três matizes equidistantes.',
            ],
            'monochromatic' => [
                'name' => 'Monocromática',
                'description' => 'Secundária na mesma matiz: variação só em luminosidade e croma.',
            ],
        ],

        'view' => [
            'light' => 'Claro',
            'dark' => 'Escuro',
            'compare' => 'Comparar',
            'board_light' => 'Tema claro',
            'board_dark' => 'Tema escuro',
        ],

        'families' => [
            'brand' => 'Marca',
            'surface' => 'Superfícies',
            'feedback' => 'Feedback',
            'content' => 'Conteúdo',
            'interaction' => 'Interação',
        ],

        'tokens' => [
            'primary' => 'Cor principal da marca; base de botões sólidos e ênfase.',
            'primary-variant' => 'Tom mais profundo da marca para blocos grandes, separado do hover.',
            'secondary' => 'Cor de apoio para ações menos proeminentes.',
            'secondary-variant' => 'Tom mais profundo da secundária para superfícies maiores.',
            'surface' => 'Fundo padrão de painéis.',
            'surface-variant' => 'Fundo sutil para conteúdo agrupado.',
            'background' => 'Fundo da página, a camada mais externa.',
            'hairline' => 'Bordas e divisores.',
            'error' => 'Fundo e cor de texto do estado de erro.',
            'success' => 'Fundo e cor de texto do estado de sucesso.',
            'warning' => 'Fundo e cor de texto do estado de alerta.',
            'info' => 'Fundo e cor de texto do estado informativo.',
            'on-primary' => 'Texto e ícones sobre a primária, hover e active.',
            'on-secondary' => 'Texto e ícones sobre a secundária e seus estados.',
            'on-background' => 'Texto principal sobre o fundo da página.',
            'on-surface' => 'Texto sobre superfícies e cartões.',
            'on-surface-variant' => 'Texto secundário: legendas, dicas e metadados.',
            'on-error' => 'Texto e ícones sobre o erro.',
            'on-success' => 'Texto e ícones sobre o sucesso.',
            'on-warning' => 'Texto e ícones sobre o alerta.',
            'on-info' => 'Texto e ícones sobre o informativo.',
            'primary-hover' => 'Primária em hover e estados de ponteiro.',
            'primary-active' => 'Primária durante o clique.',
            'secondary-hover' => 'Secundária em hover.',
            'secondary-active' => 'Secundária durante o clique.',
            'link' => 'Links dentro do conteúdo.',
            'link-hover' => 'Link em hover.',
            'link-active' => 'Link durante o clique.',
            'focus-ring' => 'Anel de foco do teclado.',
            'accent' => 'Terceira cor da harmonia, presente em todas as estratégias.',
            'on-accent' => 'Texto e ícones sobre o accent e seus estados.',
            'accent-hover' => 'Accent em hover.',
            'accent-active' => 'Accent durante o clique.',
        ],

        'provenance' => [
            'seed' => 'Da seed',
            'manual' => 'Manual',
            'rule' => 'Por regra',
            'feedback' => 'Feedback',
        ],

        'contrast' => [
            'aa' => 'AA',
            'aa_fail' => 'Falha AA',
            'against' => 'Contra {background}',
            'on' => 'sobre',
            'summary_title' => 'Contraste AA',
            'all_pass' => 'Todos os pares medidos atingem AA para texto normal.',
        ],

        'copy' => [
            'hex_copied' => 'Copiado {token}: HEX',
            'oklch_copied' => 'Copiado {token}: OKLCH',
            'hex_aria' => 'Copiar HEX de {token}',
            'oklch_aria' => 'Copiar OKLCH de {token}',
        ],

        'clipped' => [
            'badge' => 'Croma reduzido',
            'note' => 'O croma pedido está fora do sRGB e foi reduzido para a cor exibível mais próxima.',
        ],

        'states' => [
            'empty_title' => 'Ainda sem quadro',
            'empty_description' => 'Escolha uma cor seed para gerar os quadros claro e escuro.',
            'invalid_seed' => 'A cor digitada não é válida; o quadro anterior continua na tela.',
            'seed_alpha_without_background' => 'A seed tem transparência: informe um fundo de composição para gerar o quadro.',
            'seed_background_alpha_invalid' => 'O fundo da seed tem transparência: informe uma cor opaca.',
            'secondary_alpha_without_background' => 'A secundária tem transparência: informe um fundo de composição opaco para gerar o quadro.',
            'invalid_strategy' => 'A estratégia escolhida não é reconhecida; o quadro anterior continua na tela.',
            'stale_board' => 'O quadro exibido reflete a última entrada válida.',
        ],

        'edit' => [
            'title' => 'Editar {token}',
            'open_aria' => 'Editar {token}',
            'apply' => 'Aplicar',
            'cancel' => 'Cancelar',
            'alpha_ignored' => 'Tokens são opacos: o alpha escolhido é ignorado.',
        ],

        'lock' => [
            'lock' => 'Bloquear',
            'unlock' => 'Desbloquear',
            'lock_aria' => 'Bloquear {token}',
            'unlock_aria' => 'Desbloquear {token}',
        ],

        'restore' => [
            'token' => 'Restaurar token',
            'token_aria' => 'Restaurar {token} para o automático',
            'theme' => 'Restaurar {theme} ({count})',
            'all' => 'Restaurar tudo ({count})',
            'confirm_title' => 'Descartar mudanças manuais?',
            'confirm_body' => 'Isto remove valores manuais e bloqueios de {count} token(s) neste escopo e volta à geração automática.',
            'confirm' => 'Restaurar',
            'cancel' => 'Cancelar',
        ],

        'secondary' => [
            'label' => 'Cor secundária (opcional)',
            'hint' => 'Vazio mantém a secundária automática da estratégia. Variantes e estados continuam derivados por tema.',
            'invalid' => 'Esta secundária não é uma cor válida; o último valor válido permanece.',
            'background_label' => 'Fundo da composição',
            'background_hint' => 'Obrigatório porque a secundária tem transparência. Qualquer formato serve: HEX, RGB ou OKLCH.',
            'background_invalid' => 'Este fundo não é uma cor válida.',
            'background_alpha_invalid' => 'O fundo de composição precisa ser opaco: a transparência não é aceita aqui.',
            'manual' => 'Secundária manual',
            'auto' => 'Secundária automática',
            'reset' => 'Voltar ao automático',
        ],

        'suggestions' => [
            'title' => 'Sugestões de contraste',
            'description' => 'Cada sugestão move só a cor de texto, no menor passo de luminosidade que atinge a meta escolhida contra todos os fundos daquele token. Nada é aplicado sem o seu aceite.',
            'badge' => 'Sugestão',
            'target' => [
                'aa' => 'Meta AA',
                'aaa' => 'Meta AAA',
            ],
            'none' => 'Todos os pares medidos atingem a meta escolhida.',
            'delta_lightness' => 'ΔL {delta}',
            'accept_theme' => 'Aceitar em {theme}',
            'accept_both' => 'Aceitar nos dois temas',
            'inviable' => 'Nenhuma luminosidade atinge {target} contra todos os fundos deste token.',
            'inviable_badge' => 'Inviável',
        ],

        'edit_notice' => [
            'discarded' => 'Valores manuais sem bloqueio foram descartados porque a seed, a estratégia ou a secundária mudaram. Os valores bloqueados foram mantidos.',
        ],

        'feedback_preview' => [
            'title' => 'Pares de feedback',
            'description' => 'Cada cor de feedback com a cor de conteúdo medida sobre ela.',
        ],

        'a11y' => [
            'view_mode' => 'Visualização do tema',
            'board_section' => 'Quadro: {theme}',
            'contrast_summary' => 'Diagnóstico de contraste',
            'restore' => 'Restaurar a geração automática',
            'suggestions' => 'Sugestões de contraste',
            'suggestion_target' => 'Meta de contraste das sugestões',
        ],

        'prototype' => [
            'title' => 'Protótipo',
            'description' => 'Veja os 33 tokens do sistema aplicados a uma interface, no modelo e no tema escolhidos.',
            'template_label' => 'Modelo',
            'template_site' => 'Site',
            'template_mobile' => 'Celular',
            'theme_label' => 'Tema',
            'theme_light' => 'Claro',
            'theme_dark' => 'Escuro',
            'preview_label' => 'Prévia do protótipo: {template}, {theme}',
        ],

        'save' => [
            'title' => 'Salvar sistema de layout',
            'description' => 'O quadro gravado abre de novo exatamente como está, sem recalcular.',
            'name_label' => 'Nome',
            'name_placeholder' => 'Meu sistema',
            'name_required' => 'Informe um nome.',
            'name_too_long' => 'Use no máximo {max} caracteres.',
            'name_from_palette' => 'Sistema de layout — {name}',
            'name_from_strategy' => '{strategy} — {hex}',
            'description_label' => 'Descrição (opcional)',
            'description_placeholder' => 'Para que serve este sistema?',
            'description_too_long' => 'Use no máximo {max} caracteres.',
            'visibility_label' => 'Quem pode ver',
            'visibility_private' => 'Privado',
            'visibility_private_hint' => 'Só você vê. Você pode publicar depois.',
            'visibility_public' => 'Público',
            'visibility_public_hint' => 'Ganha um link público e aparece na busca.',
            'save_button' => 'Salvar',
            'submit' => 'Salvar sistema',
            'submit_update' => 'Salvar alterações',
            'save_as_new' => 'Salvar como novo',
            'saving' => 'Salvando…',
            'cancel' => 'Cancelar',
            'login_to_save' => 'Entrar para salvar',
            'limit_reached' => 'Você atingiu o limite de {limit} itens. Arquive ou exclua algo para salvar.',
        ],

        'draft' => [
            'title' => 'Retomar o rascunho?',
            'description' => 'Encontramos um quadro salvo neste navegador antes de você entrar. Importar mantém o que você fez e não cria um sistema.',
            'unsupported_title' => 'Rascunho de uma versão mais nova',
            'unsupported_description' => 'Este rascunho foi criado por uma versão mais nova da ferramenta e não pode ser importado aqui. Você pode descartá-lo.',
            'import' => 'Importar rascunho',
            'discard' => 'Descartar',
            'discard_stored' => 'Descartar rascunho salvo',
            'discard_title' => 'Descartar o rascunho salvo?',
            'discard_body' => 'O quadro salvo neste navegador é apagado e a ferramenta começa vazia.',
        ],

        'origin' => [
            'from' => 'Criado a partir da paleta {name}.',
            'open' => 'Ver paleta',
            'remove' => 'Remover origem',
        ],

        'lifecycle' => [
            'restore_disabled' => 'Restaurar fica indisponível neste sistema: o estado gravado não guarda os valores automáticos. Use “Regenerar com a versão atual”.',
            'suggestions_off' => 'As sugestões de contraste ficam indisponíveis neste sistema porque a versão do algoritmo de sugestões mudou.',
            'pending_regeneration' => 'A seed, a estratégia ou a secundária mudou. O quadro continua no estado salvo até você regenerar.',
            'regenerate' => 'Regenerar com a versão atual',
            'regenerate_available' => 'Este sistema foi salvo com uma versão anterior. O quadro continua exatamente como foi salvo; regenerar aplica a versão atual às mesmas entradas.',
            'regenerate_confirm_title' => 'Regenerar com a versão atual?',
            'regenerate_confirm_body' => 'Os tokens bloqueados são mantidos. {count} valor(es) manual(is) ou aceito(s) sem bloqueio serão descartados.',
            'readonly_notice' => 'Este sistema usa uma versão mais nova que este editor. O quadro aparece somente leitura; duplique para continuar editando.',
        ],

        'guard' => [
            'title' => 'Sair sem salvar?',
            'description' => 'Você tem alterações que ainda não foram salvas. Se sair agora, elas serão perdidas.',
            'stay' => 'Continuar editando',
            'leave' => 'Sair sem salvar',
        ],
        'export' => [
            'title' => 'Exportar',
            'description' => 'Baixe o quadro na tela como instruções para uma IA, como variáveis CSS ou os dois em um ZIP. Tudo é gerado aqui, no seu navegador, sem regerar cores.',
            'login_cta' => 'Entrar para exportar',
            'login_hint' => 'Criar uma conta é grátis. Seu quadro continua exatamente como está — você não precisa salvar para exportar.',
            'language_label' => 'Idioma do documento',
            'prefix_label' => 'Prefixo CSS',
            'prefix_hint' => 'As variáveis viram `--{prefix}-primary`, `--{prefix}-background` e assim por diante.',
            'scope_label' => 'Escopo CSS',
            'scope_root' => 'Raiz do documento (:root)',
            'scope_class' => 'Classe personalizada',
            'scope_class_label' => 'Nome da classe',
            'download_markdown' => 'Baixar Markdown',
            'download_css' => 'Baixar CSS',
            'download_zip' => 'Baixar ZIP',
            'pending_regeneration' => 'As entradas mudaram depois da última geração. Regenere o quadro antes de exportar.',
            'compatible_notice' => 'Este estado foi gerado por um algoritmo mais antigo. Os arquivos levam as versões salvas.',
            'readonly_notice' => 'Este estado é somente leitura. Você ainda pode exportar os valores exibidos.',
            'errors' => [
                'prefix_required' => 'Informe um prefixo.',
                'prefix_too_long' => 'Use no máximo {max} caracteres.',
                'prefix_invalid' => 'Use letras minúsculas, dígitos e hífens simples, começando com uma letra.',
                'scope_required' => 'Informe um escopo.',
                'scope_too_long' => 'Use no máximo {max} caracteres.',
                'scope_invalid' => 'Use :root ou uma classe simples como .app.',
            ],
            'targets' => [
                'aa' => 'AA',
                'aaa' => 'AAA',
            ],
            'css' => [
                'header' => 'Layout Harmonizer — {name}',
                'meta' => '{language} · Estado {state} · Schema {schema} · Algoritmo {algorithm} · Sugestões {suggestions} · Snapshot {snapshot}',
                'theme_default' => 'Tema padrão: claro. Para o escuro, defina data-theme="dark" no escopo.',
            ],
            'warnings' => [
                'title' => 'Avisos',
                'none' => 'Nenhum aviso.',
                'contrast' => '{theme}: {foreground} sobre {background} — {ratio} (meta {target})',
                'locked' => '{theme}: {token} está bloqueado.',
                'manual' => '{theme}: {token} foi definido manualmente ({hex}).',
                'accepted' => '{theme}: {token} ajustado de {from} para {to} (meta {target}).',
                'clipped' => '{theme}: croma de {token} reduzido para caber em sRGB.',
                'compatible' => 'Modo compatível: algoritmo {algorithm} e sugestões {suggestions} diferem do editor atual.',
                'readonly' => 'Estado somente leitura: schema {schema}, algoritmo {algorithm}, sugestões {suggestions}.',
                'limitations' => 'As metas de contraste são orientativas: falhas são reportadas e nenhuma cor é alterada automaticamente.',
            ],
            'md' => [
                'purpose' => 'Instruções de design para uma interface construída com este sistema de cores semântico. Use apenas os tokens listados aqui e mantenha as finalidades.',
                'metadata_title' => 'Metadados',
                'language' => 'Idioma: {language}',
                'strategy' => 'Estratégia: {strategy}',
                'target' => 'Meta de contraste: {target}',
                'seed_original' => 'Seed original: {hex}',
                'seed_effective' => 'Seed efetiva: {hex}',
                'seed_background' => 'Fundo de composição: {hex}',
                'secondary' => 'Secundária: {mode}',
                'secondary_auto' => 'automática',
                'secondary_manual' => 'manual',
                'secondary_original' => 'Secundária original: {hex}',
                'secondary_effective' => 'Secundária efetiva: {hex}',
                'secondary_background' => 'Fundo de composição da secundária: {hex}',
                'versions' => 'Versões: estado {state}, schema {schema}, algoritmo {algorithm}, sugestões {suggestions}, snapshot {snapshot}',
                'origin' => 'Origem: {name} (paleta pública).',
                'instructions_title' => 'Instruções para a IA',
                'instructions_intro' => 'Aplique os tokens abaixo à interface. Não invente cores nem fixe valores fora desta lista.',
                'instructions_semantic' => 'Use os tokens semânticos em vez de cores cruas da paleta: `background` para a página, `surface` para painéis, `on-*` para texto e ícones.',
                'instructions_manual' => 'Os tokens marcados como manuais ou bloqueados devem ficar exatamente como listados; não os recalcule.',
                'instructions_contrast' => 'Mantenha os pares listados acima da meta {target}; quando um par falhar, reporte em vez de mudar cores.',
                'instructions_map' => 'Mapeie fundos para `background` e `surface`, texto para `on-background`, `on-surface` e `on-surface-variant`, botões para `primary`, `secondary` e `accent` com os estados `-hover` e `-active`, links para `link`, `link-hover` e `link-active`, feedback para `error`, `success`, `warning` e `info` com seus `on-*`, e contornos de foco para `focus-ring`.',
                'themes_title' => 'Temas',
                'themes_note' => 'O tema claro é o padrão; o escuro vale quando a interface declara data-theme="dark".',
                'tokens_title' => 'Tokens — {theme}',
                'columns' => [
                    'token' => 'Token',
                    'purpose' => 'Finalidade',
                    'hex' => 'HEX',
                    'oklch' => 'OKLCH',
                    'source' => 'Origem',
                    'locked' => 'Bloqueado',
                    'foreground' => 'Frente',
                    'background' => 'Fundo',
                    'ratio' => 'Razão',
                    'aa' => 'AA',
                    'aaa' => 'AAA',
                ],
                'locked_yes' => 'Sim',
                'locked_no' => 'Não',
                'rules_title' => 'Regras de aplicação',
                'rules' => [
                    'backgrounds' => 'Use `background` para a página e `surface` para cards e painéis; `surface-variant` agrupa conteúdo aninhado e `hairline` desenha bordas e divisores.',
                    'text' => 'Use `on-background` para o texto principal, `on-surface` para texto sobre cards e `on-surface-variant` para legendas, dicas e metadados.',
                    'buttons' => 'Botões sólidos usam `primary`; ações de apoio usam `secondary`; a terceira cor da harmonia é `accent`. Estados de hover e pressionado usam os tokens `-hover` e `-active` correspondentes, com o texto no token `on-*` daquela família.',
                    'links' => 'Links usam `link`, `link-hover` e `link-active` dentro do conteúdo, nunca outra cor de marca diretamente.',
                    'feedback' => 'Mensagens de feedback usam `error`, `success`, `warning` ou `info` como fundo, com texto e ícones no token `on-*` correspondente.',
                    'focus' => 'O foco por teclado usa `focus-ring` como contorno, nunca uma cor fora desta lista.',
                ],
                'contrast_title' => 'Contraste — {theme}',
                'pass' => 'Passa',
                'fail' => 'Falha',
                'generated_title' => 'Gerado',
                'generation_note' => 'Gerado no navegador a partir do snapshot exibido (estado {state}, snapshot {snapshot}). Nenhuma IA foi chamada e nada foi enviado ao servidor.',
            ],
        ],
    ],

    'json-viewer' => [
        'name' => 'JSON Viewer',
        'description' => 'Explore, formate e valide JSON em árvore, com busca e cópia de qualquer caminho.',
        'keywords' => 'formatar, validar, árvore, minificar, caminho',
        'intro' => 'Cole um JSON para ver a árvore colorida, formatar, minimizar e copiar o caminho de qualquer nó. Tudo roda no seu navegador: nada do que você cola aqui é enviado para o servidor.',

        'format' => 'Formatar',
        'minify' => 'Minificar',
        'sort_keys' => 'Ordenar chaves',
        'expand_all' => 'Expandir tudo',
        'collapse_all' => 'Recolher tudo',
        'download_name' => 'documento',
        'file_types' => 'JSON ou TXT',

        'tree' => [
            'toggle' => 'Recolher ou expandir',
            'copy_path' => 'Copiar caminho',
            'copied' => 'Caminho copiado: {path}',
        ],

        'search' => [
            'placeholder' => 'Buscar chave ou valor',
            'label' => 'Buscar na árvore',
            'clear' => 'Limpar busca',
            'results' => 'Resultados: {count}',
            'truncated' => 'Mostrando os primeiros {count} resultados.',
            'none' => 'Nenhum resultado.',
        ],

        'stats' => [
            'keys' => 'Chaves: {count}',
            'items' => 'Itens: {count}',
        ],

        'shortcuts' => [
            'format' => 'Formatar o documento',
            'search' => 'Buscar na árvore',
            'clear' => 'Limpar a busca',
        ],
    ],

    'ai-sql-builder' => [
        'name' => 'AI SQL Builder',
        'description' => 'Descreva a consulta em linguagem natural e receba o SQL pronto para o seu dialeto.',
        'keywords' => 'linguagem natural, gerar consulta, banco de dados',
        'intro' => 'Descreva a consulta, cole o schema e escolha a saída: SQL, Eloquent, Prisma e mais. Esta é a única ferramenta que sai do navegador: o schema e a descrição vão para o provedor de IA e consomem a cota do plano. O SQL gerado nunca é executado aqui.',
    ],

    'json-to-code' => [
        'name' => 'JSON para código',
        'description' => 'Transforme JSON em tipos TypeScript, DTOs PHP e modelos Python.',
        'keywords' => 'gerar tipos, interface, dto, pydantic',
        'intro' => 'Cole um JSON e escolha o alvo: interfaces TypeScript, DTOs PHP com propriedades promovidas ou modelos Pydantic. A inferência roda no seu navegador: nada do que você cola aqui é enviado para o servidor.',

        'target' => 'Linguagem de destino',
        'root_name' => 'Nome do tipo raiz',
        'download_name' => 'tipos',
        'file_types' => 'JSON ou TXT',

        'targets' => [
            'typescript' => 'TypeScript',
            'php' => 'PHP (DTO)',
            'pydantic' => 'Pydantic',
        ],

        'states' => [
            'root_object' => 'A raiz precisa ser um objeto JSON com pelo menos uma chave.',
        ],

        'stats' => [
            'types' => 'Tipos: {count}',
        ],
    ],

    'sql-formatter' => [
        'name' => 'SQL Formatter',
        'description' => 'Formate consultas SQL nos dialetos MySQL, PostgreSQL, SQL Server e SQLite.',
        'keywords' => 'embelezar, indentar, consulta',
        'intro' => 'Cole a consulta e escolha o dialeto: o SQL sai indentado do lado direito, e a caixa das palavras-chave é a sua escolha. A formatação roda no seu navegador: nada do que você cola aqui é enviado para o servidor.',

        'dialect' => 'Dialeto',
        'keyword_case' => 'Caixa das palavras-chave',
        'download_name' => 'consulta',
        'file_types' => 'SQL ou TXT',

        'dialects' => [
            'mysql' => 'MySQL',
            'pgsql' => 'PostgreSQL',
            'sqlsrv' => 'SQL Server',
            'sqlite' => 'SQLite',
        ],

        'cases' => [
            'upper' => 'MAIÚSCULAS',
            'lower' => 'minúsculas',
            'preserve' => 'Manter',
        ],
    ],

    'base64-url-hash' => [
        'name' => 'Base64, URL e Hash',
        'description' => 'Codifique e decodifique Base64 e URL, e gere os hashes MD5, SHA-1, SHA-256 e SHA-512.',
        'keywords' => 'codificar, decodificar, resumo, digest',
        'intro' => 'Uma entrada, três leituras: o mesmo texto vira Base64, vira URL codificada ou vira hash. Escolha a aba à direita e a direção à esquerda. A conta roda no seu navegador: nada do que você cola aqui é enviado para o servidor.',

        'direction' => 'Direção',
        'file_types' => 'TXT',
        'row_copied' => '{label} copiado',

        'directions' => [
            'encode' => 'Codificar',
            'decode' => 'Decodificar',
        ],

        'modes' => [
            'base64' => 'Base64',
            'url' => 'URL',
            'hash' => 'Hash',
        ],

        'rows' => [
            'base64' => 'Base64',
            'urlSafe' => 'Base64 URL-safe',
            'component' => 'Componente',
            'form' => 'Formulário',
            'md5' => 'MD5',
            'sha1' => 'SHA-1',
            'sha256' => 'SHA-256',
            'sha512' => 'SHA-512',
        ],

        'states' => [
            'invalid_base64' => 'Isto não é o Base64 de um texto: há caractere fora do alfabeto, sobra um caractere solto no fim, ou os bytes não formam UTF-8.',
            'invalid_url' => 'Isto não é uma URL codificada válida: há uma sequência de escape quebrada ou bytes que não formam UTF-8.',
            'no_crypto' => 'Este navegador só expõe a Web Crypto em conexão segura (HTTPS), então as três linhas SHA ficam sem valor aqui. O MD5 continua — mas lembre: MD5 é checksum, e não assinatura.',
        ],
    ],

    'jwt-decoder' => [
        'name' => 'JWT Decoder',
        'description' => 'Leia o cabeçalho e o payload de um JWT. A assinatura não é validada.',
        'keywords' => 'token, bearer, claims, autenticação',
        'intro' => 'Cole o token (o prefixo Bearer pode vir junto) para ler o cabeçalho, o payload e as datas dos claims. A ferramenta decodifica e não valida a assinatura, e tudo roda no seu navegador: nada do que você cola aqui vai para o servidor.',

        'header' => 'Cabeçalho',
        'payload' => 'Payload',
        'signature' => 'Assinatura',
        'signature_bytes' => '{count} bytes',
        'not_verified' => 'não verificada',
        'block_copied' => '{label} copiado',

        'warning' => 'Este decodificador não valida a assinatura: ele mostra o que está escrito no token, e nada aqui prova que o token é autêntico.',

        'claims_title' => 'Datas',

        'claims' => [
            'expired' => 'expirado',
            'not_yet' => 'ainda não vale',
        ],

        'states' => [
            'shape' => 'Isto não é um JWT: são três partes separadas por ponto (cabeçalho, payload e assinatura), e aqui não há três.',
            'base64' => 'Alguma das partes não é base64url válido, ou os bytes não formam UTF-8.',
            'json' => 'O cabeçalho ou o payload não é um objeto JSON.',
        ],
    ],

    'timestamp-uuid' => [
        'name' => 'Timestamp e UUID',
        'description' => 'Converta timestamps Unix e datas, e gere valores UUID e ULID.',
        'keywords' => 'unix, epoch, data, guid',
        'intro' => 'Cole um instante — Unix em segundos ou milissegundos, uma data ou um UUID v7/ULID — para ver as seis leituras dele. O painel da direita também gera UUID v4, v7 e ULID. Tudo roda no seu navegador: nada do que você cola aqui é enviado ao servidor.',

        'now' => 'Agora',
        'kind' => 'Tipo de id',
        'quantity' => 'Quantidade',
        'generate' => 'Gerar',
        'ids_title' => 'Ids gerados: {count}',
        'copy_ids' => 'Copiar todos',
        'ids_copied' => '{count} ids copiados',
        'id_copied' => 'Id copiado',
        'row_copied' => '{label} copiado',
        'recognised' => 'O id colado guarda este instante ({kind})',

        'kinds' => [
            'uuid_v4' => 'UUID v4',
            'uuid_v7' => 'UUID v7',
            'ulid' => 'ULID',
        ],

        'readings' => [
            'unix_seconds' => 'Unix (segundos)',
            'unix_ms' => 'Unix (milissegundos)',
            'iso_utc' => 'ISO 8601 (UTC)',
            'iso_local' => 'ISO 8601 (local)',
            'long_date' => 'Data por extenso',
            'relative' => 'Tempo relativo',
        ],

        'states' => [
            'unreadable' => 'Não deu para ler um instante aqui: use o Unix em segundos ou milissegundos, uma data (ISO 8601) ou um UUID v7/ULID.',
        ],
    ],

    'regex-tester' => [
        'name' => 'Regex Tester',
        'description' => 'Teste expressões regulares com destaque ao vivo das correspondências e dos grupos.',
        'keywords' => 'padrão, correspondência, grupos',
        'intro' => 'Escreva a expressão regular na barra de cima e o texto de teste no painel da esquerda: as correspondências saem destacadas, uma a uma, com os grupos numerados e nomeados, e o campo de substituição mostra o texto trocado. A busca corre no seu navegador: nada do que você cola aqui é enviado ao servidor.',

        'pattern' => 'Expressão regular',
        'replacement' => 'Substituir por',
        'replacement_hint' => 'Ex.: $1 ou $<nome>',
        'position' => 'Posição {start}',
        'matches_count' => 'Correspondências: {count}',
        'matches_none' => 'Nenhuma correspondência.',
        'truncated' => 'Mostrando as primeiras {count} correspondências.',
        'replaced_title' => 'Resultado da substituição',
        'file_types' => 'TXT',

        'flags' => [
            'i' => 'Ignorar maiúsculas e minúsculas',
            'm' => 'Multilinha: ^ e $ em cada linha',
            's' => 'O ponto também casa a quebra de linha',
            'u' => 'Unicode: casar por ponto de código',
        ],

        'states' => [
            'pattern' => 'A expressão não é válida. O detalhe abaixo é a mensagem do motor do navegador.',
            'pattern_empty' => 'Escreva a expressão regular para testar.',
            'timeout' => 'A busca passou de {seconds} segundos e foi interrompida: nenhum resultado é mostrado. Restrinja a expressão para evitar o retrocesso.',
        ],
    ],

    'markdown-to-pdf' => [
        'name' => 'Markdown to PDF',
        'description' => 'Converta Markdown em documentos PDF estilizados com pré-visualização em tempo real, formatos de página, fontes e temas.',
        'keywords' => 'markdown, pdf, conversor, documento, exportar, gfm, imprimir',
        'intro' => 'Cole ou abra Markdown para visualizar o documento formatado em tempo real. Personalize tamanhos de página, fontes e temas, e então baixe seu PDF ou imprima com precisão vetorial. Tudo roda no seu navegador: nada do que colar aqui é enviado ao servidor.',

        'download_name' => 'documento',
        'file_types' => 'MD ou TXT',

        'controls' => [
            'format' => 'Formato',
            'orientation' => 'Orientação',
            'margin' => 'Margem',
            'font' => 'Fonte',
            'font_size' => 'Tamanho',
            'theme' => 'Tema',
        ],

        'formats' => [
            'a4' => 'A4',
            'letter' => 'Carta',
            'a5' => 'A5',
        ],

        'orientations' => [
            'portrait' => 'Retrato',
            'landscape' => 'Paisagem',
        ],

        'margins' => [
            'normal' => 'Normal (20mm)',
            'compact' => 'Compacta (10mm)',
            'wide' => 'Larga (30mm)',
        ],

        'fonts' => [
            'sans' => 'Sans-serif',
            'serif' => 'Serif',
            'mono' => 'Monospace',
            'fira-code' => 'Fira Code',
        ],

        'font_sizes' => [
            'sm' => 'Pequeno',
            'md' => 'Médio',
            'lg' => 'Grande',
        ],

        'themes' => [
            'modern' => 'Moderno',
            'editorial' => 'Editorial',
            'minimal' => 'Minimalista P&B',
            'academic' => 'Acadêmico',
        ],

        'actions' => [
            'download_pdf' => 'Baixar PDF',
            'print' => 'Imprimir / Salvar como PDF',
            'generating' => 'Gerando...',
        ],

        'stats' => [
            'words' => 'Palavras: {count}',
            'chars' => 'Caracteres: {count}',
        ],
    ],

    'base64-image' => [
        'name' => 'Base64 Image Encoder / Decoder',
        'description' => 'Converta imagens em Base64 Data URI (texto puro, tag img ou CSS) e decodifique Base64 de volta para imagem.',
        'intro' => 'Converta imagens em Base64 Data URI com suporte a tags img e CSS, ou decodifique sequências Base64 de volta em imagens com pré-visualização e download.',
        'keywords' => 'imagem, base64, data-uri, codificador, decodificador, converter, css, html',
        'upload_title' => 'Clique para selecionar ou arraste uma imagem',
        'upload_subtitle' => 'Suporta PNG, JPG, GIF, WebP, SVG, BMP, AVIF e outros formatos',
        'max_limit_badge' => 'Limite: {limit}',
        'pro_plan_badge' => 'Plano Pro (Até 25 MB)',
        'converting' => 'Convertendo imagem no servidor...',
        'converting_hint' => 'Aguarde o processamento do arquivo.',
        'new_image' => 'Nova Imagem',
        'original_size' => 'Tamanho original',
        'base64_size' => 'Tamanho Base64',
        'retention_info' => 'Histórico disponível por {hours}h',
        'retention_info_day' => 'Histórico disponível por {days} dia',
        'retention_info_days' => 'Histórico disponível por {days} dias',
        'direct_download_notice_title' => 'Arquivo grande convertido',
        'direct_download_notice_desc' => 'Para proteger o navegador, o download do arquivo .txt com a Data URI foi iniciado diretamente.',
        'copy' => 'Copiar',
        'copied' => 'Copiado!',
        'download_txt' => 'Baixar .txt',
        'download_json' => 'Baixar .json',
        'download_xml' => 'Baixar .xml',
        'download_image' => 'Baixar Imagem',
        'preview_img' => 'Visualizar',
        'size' => 'Tamanho',
        'example' => 'Exemplo',
        'clear' => 'Limpar',
        'decoder_input_label' => 'Cole a string Base64 ou Data URI:',
        'decoder_output_label' => 'Imagem Decodificada:',
        'decoder_placeholder' => 'data:image/png;base64,iVBORw0KGgo...',
        'decoder_empty_prompt' => 'Nenhuma imagem decodificada ainda.',
        'decoder_empty_hint' => 'Cole uma string Base64 válida à esquerda para visualizar e baixar.',
        'history_empty_title' => 'Nenhuma conversão recente',
        'history_empty_desc' => 'As imagens que você converter aparecerão aqui durante o período de retenção.',
        'active_badge' => 'Ativo',
        'expired_badge' => 'Expirado',
        'confirm_delete' => 'Tem certeza que deseja excluir esta conversão do histórico?',
        'tabs' => [
            'encoder' => 'Codificador (Imagem → Base64)',
            'decoder' => 'Decodificador (Base64 → Imagem)',
            'history' => 'Histórico',
        ],
        'formats' => [
            'data_uri' => 'Data URI / Texto Puro',
            'img_tag' => 'Tag <img> HTML',
            'css_bg' => 'CSS background-image',
            'json' => 'JSON',
            'xml' => 'XML',
        ],
        'errors' => [
            'title' => 'Erro na conversão',
            'invalid_image' => 'O arquivo enviado não é uma imagem válida.',
            'file_too_large' => 'O arquivo excede o limite máximo permitido de {limit}.',
            'conversion_failed' => 'Ocorreu uma falha ao processar a imagem. Tente novamente.',
            'invalid_base64' => 'A sequência Base64 fornecida é inválida ou está corrompida.',
            'file_expired' => 'O arquivo expirou e já foi removido do servidor.',
        ],
    ],
    'share-text' => [
        'name' => 'Compartilhar Texto',
        'description' => 'Compartilhe textos, notas e códigos com links curtos por ULID e compatibilidade total com Hastebin.',
        'intro' => 'Compartilhe notas, códigos e textos com links curtos por ULID. Visitantes anônimos contam com retenção de 72 horas e usuários cadastrados desfrutam de armazenamento permanente com compatibilidade total com a API do Hastebin.',
        'keywords' => 'hastebin, pastebin, compartilhar texto, snippet, codigo, notas, ulid, raw',
        'placeholder' => 'Cole ou digite seu texto aqui...',
        'actions' => [
            'save' => 'Salvar',
            'new' => 'Novo',
            'duplicate' => 'Duplicar & Editar',
            'raw' => 'Texto Puro (Raw)',
            'copy_link' => 'Copiar Link',
            'copied' => 'Link copiado!',
            'history' => 'Histórico',
        ],
        'badges' => [
            'anonymous' => 'Expira em 72h (anônimo)',
            'permanent' => 'Permanente (sua conta)',
            'draft' => 'Rascunho não salvo',
        ],
        'dialog' => [
            'title' => 'Texto Compartilhado com Sucesso',
            'description' => 'Seu texto foi salvo com identificador único e já está disponível para compartilhamento.',
            'url_label' => 'Link de compartilhamento:',
            'raw_url_label' => 'Link direto (Raw):',
            'close' => 'Fechar',
        ],
        'history' => [
            'title' => 'Seus Textos Compartilhados',
            'empty' => 'Nenhum texto compartilhado ainda.',
            'open' => 'Abrir',
            'delete' => 'Excluir',
            'confirm_delete' => 'Tem certeza que deseja excluir permanentemente este texto?',
        ],
        'languages' => [
            'auto' => 'Texto Puro',
            'json' => 'JSON',
            'sql' => 'SQL',
            'markdown' => 'Markdown',
        ],
        'errors' => [
            'empty_content' => 'O conteúdo não pode estar vazio.',
            'size_exceeded' => 'O texto excede o limite máximo permitido de :max MB.',
            'save_failed' => 'Ocorreu um erro ao salvar o texto. Tente novamente.',
            'not_found' => 'Texto não encontrado ou expirado.',
        ],
        'messages' => [
            'deleted' => 'Texto excluído com sucesso.',
        ],
    ],

    'badgeforge' => [
        'name' => 'BadgeForge',
        'description' => 'Crie badges SVG para os seus READMEs com prévia em tempo real e trechos prontos para Markdown, HTML e reStructuredText.',
        'keywords' => 'selo, badge, shields, svg, readme, markdown, ci, cobertura',
        'intro' => 'Monte o badge, veja a prévia e copie o trecho. A imagem é servida como SVG por este site; nada do que você digita aqui sai do navegador além da URL que você copia.',

        'fields' => [
            'label' => 'Rótulo',
            'message' => 'Mensagem',
            'style' => 'Estilo',
            'color' => 'Cor',
            'label_color' => 'Cor do rótulo',
            'logo' => 'Logo',
            'logo_color' => 'Cor do logo',
            'logo_size' => 'Tamanho do logo',
            'logo_position' => 'Posição do logo',
            'link' => 'Link',
            'cache_seconds' => 'Cache (segundos)',
            'font' => 'Fonte',
            'format' => 'Formato',
        ],

        'placeholders' => [
            'label' => 'build',
            'message' => 'passing',
            'color' => '#9f9f9f ou green',
            'label_color' => '#555555',
            'logo_color' => '#ffffff',
            'link' => 'https://exemplo.com',
        ],

        'positions' => [
            'left' => 'Esquerda',
            'right' => 'Direita',
        ],

        'logo_none' => 'Sem logo',

        'fonts' => [
            'default' => 'Padrão do estilo',
        ],

        'formats' => [
            'svg' => 'SVG',
            'png' => 'PNG',
        ],

        'sections' => [
            'content' => 'Conteúdo',
            'colors' => 'Cores',
            'logo' => 'Logo',
            'advanced' => 'Avançado',
        ],

        'preview' => [
            'title' => 'Prévia',
            'dark' => 'Fundo escuro',
            'light' => 'Fundo claro',
            'empty' => 'Digite um rótulo e uma mensagem para ver o badge.',
            'dimensions' => '{width} × {height} px',
        ],

        'snippets' => [
            'title' => 'Incorporar',
            'url' => 'URL',
            'markdown' => 'Markdown',
            'html' => 'HTML',
            'rst' => 'reStructuredText',
        ],

        'actions' => [
            'sample' => 'Exemplo',
            'reset' => 'Limpar',
        ],

        'management' => [
            'logos_button' => 'Meus logos',
            'presets_button' => 'Presets',
            'login_cta' => 'Entre para enviar seus próprios logos e salvar presets.',
            'login_action' => 'Entrar',
            'upgrade_cta' => 'Seu plano permite {limit} logos personalizados. Faça upgrade para logos ilimitados.',
            'upgrade' => 'Melhorar plano',
            'limit_note' => 'Logos personalizados usados: {used} de {limit}.',
            'unlimited_note' => 'Logos personalizados usados: {used} (ilimitado).',
            'preset_limit_note' => 'Presets usados: {used} de {limit}.',
            'preset_unlimited_note' => 'Presets usados: {used} (ilimitados).',
            'logo_created' => 'Logo salvo.',
            'logo_updated' => 'Logo renomeado.',
            'logo_deleted' => 'Logo excluído.',
            'preset_created' => 'Preset salvo.',
            'preset_updated' => 'Preset renomeado.',
            'preset_deleted' => 'Preset excluído.',
            'throttled' => 'Ações demais. Aguarde um instante e tente novamente.',
            'badge_created' => 'Badge criada.',
            'badge_updated' => 'Badge renomeada.',
            'badge_credential_updated' => 'Credencial atualizada. A badge será gerada novamente.',
            'badge_deleted' => 'Badge excluída.',
            'logos_title' => 'Meus logos',
            'logos_description' => 'Arquivos SVG feitos apenas de caminhos. O arquivo não é armazenado; só os caminhos normalizados ficam.',
            'presets_title' => 'Presets',
            'presets_description' => 'Fotos do formulário do construtor. Aplique um para preencher o formulário de novo.',
            'empty_logos' => 'Você ainda não enviou nenhum logo.',
            'empty_presets' => 'Você ainda não salvou nenhum preset.',
            'upload' => 'Enviar SVG',
            'uploading' => 'Enviando...',
            'upload_hint' => 'SVG de até {size} KB com viewBox e formas vetoriais simples (path, rect, circle, ellipse, polygon, polyline, line e g; sem texto, style, transform ou imagens embutidas).',
            'logo_file' => 'Arquivo SVG',
            'name' => 'Nome',
            'name_placeholder' => 'Meu logo',
            'preset_name_placeholder' => 'Meu preset',
            'save' => 'Salvar',
            'cancel' => 'Cancelar',
            'rename' => 'Renomear',
            'delete' => 'Excluir',
            'delete_title' => 'Excluir "{name}"?',
            'delete_description' => 'Esta ação não pode ser desfeita.',
            'preview_loading' => 'Carregando prévia...',
            'preview_error' => 'Não foi possível carregar a prévia.',
            'path_count' => '{count} caminhos',
            'preview' => 'Pré-visualizar',
            'save_preset' => 'Salvar como preset',
            'apply_preset' => 'Aplicar',
            'preset_orphaned' => 'O logo deste preset não existe mais. Ele será aplicado sem logo.',
            'open_in_builder' => 'Abrir no construtor',
            'manage_in_dashboard' => 'Gerenciar no painel',
        ],

        'modes' => [
            'static' => 'Estático',
            'provider' => 'Provedores',
            'custom' => 'Personalizado',
        ],
        'provider' => [
            'sections' => [
                'metric' => 'Métrica',
            ],
            'fields' => [
                'provider' => 'Provedor',
                'definition' => 'Métrica',
            ],
            'invalid_param' => 'Confira os parâmetros e tente de novo.',
            'example' => 'Exemplo: {path}',
            'cache_note' => 'O cache dos badges de provedor é controlado pelo servidor.',
            'preview_invalid' => 'Preencha os parâmetros para ver o badge.',
            'params' => [
                'owner' => 'Proprietário',
                'repo' => 'Repositório',
                'package' => 'Pacote',
                'vendor' => 'Fornecedor',
                'namespace' => 'Namespace',
                'repository' => 'Repositório',
            ],
            'metrics' => [
                'github_stars' => 'Estrelas do GitHub',
                'github_forks' => 'Forks do GitHub',
                'github_issues' => 'Issues abertas do GitHub',
                'github_license' => 'Licença do GitHub',
                'npm_v' => 'Versão do npm',
                'npm_dm' => 'Downloads mensais do npm',
                'packagist_dt' => 'Downloads do Packagist',
                'packagist_v' => 'Versão do Packagist',
                'docker_pulls' => 'Pulls do Docker Hub',
                'codecov_coverage' => 'Cobertura do Codecov',
                'coveralls_coverage' => 'Cobertura do Coveralls',
                'laravel_v' => 'Versão do Laravel',
                'laravel_dt' => 'Downloads do Laravel',
                'php_v' => 'Versão do PHP',
                'python_v' => 'Versão do Python',
            ],
        ],
        'custom_providers' => [
            'title' => 'Providers customizados',
            'description' => 'Badges a partir de qualquer documento JSON público que você mapeia. A URL de origem fica no servidor; a imagem usa um identificador opaco.',
            'create_button' => 'Novo provider',
            'readonly_note' => 'Providers customizados estão disponíveis nos planos pagos. As badges existentes continuam funcionando e podem ser copiadas ou excluídas.',
            'upgrade' => 'Melhorar plano',
            'limit_reached' => 'Você atingiu o limite de {limit} providers customizados.',
            'empty' => 'Você ainda não tem providers customizados.',
            'disabled' => 'Desabilitado',
            'copy_svg' => 'Copiar SVG',
            'copy_png' => 'Copiar PNG',
            'delete_description' => 'A URL pública deixa de funcionar e a cópia em cache é descartada.',
            'dialog_create_title' => 'Criar provider customizado',
            'dialog_edit_title' => 'Editar provider customizado',
            'dialog_description' => 'Aponte para um documento JSON público e escolha os valores com JSON Pointer.',
            'template_immutable' => 'O template de origem é imutável: para trocar, exclua e crie de novo. Os slugs das métricas também não podem ser renomeados.',
            'add_metric' => 'Adicionar métrica',
            'remove_metric' => 'Remover métrica',
            'create_submit' => 'Criar provider',
            'update_submit' => 'Salvar alterações',
            'fields' => [
                'name' => 'Nome',
                'url_template' => 'Template de origem',
                'path_params' => 'Parâmetros do path',
                'example_path' => 'Path de exemplo',
                'metrics' => 'Métricas',
                'metric_slug' => 'Slug',
                'metric_label' => 'Rótulo',
                'pointer' => 'JSON Pointer',
                'formatter' => 'Formato',
            ],
            'hints' => [
                'url_template' => 'URL HTTPS com os marcadores que você declarar, por exemplo https://api.example.com/{\'{\'}owner{\'}\'}/{\'{\'}repo{\'}\'}.',
                'template_note' => 'Os marcadores do path usam {\'{\'}name{\'}\'}. O template é validado ao salvar.',
                'path_params' => 'Marcadores separados por vírgula, na ordem do path.',
                'example_path' => 'Um path real usado para validar o mapeamento ao salvar.',
                'pointer' => 'RFC 6901, por exemplo /stargazers_count ou /items/0/score.',
            ],
            'formatters' => [
                'text' => 'Texto',
                'number' => 'Número',
                'percent' => 'Porcentagem',
            ],
            'builder' => [
                'sections' => [
                    'metric' => 'Métrica',
                ],
                'fields' => [
                    'provider' => 'Provider',
                    'definition' => 'Métrica',
                ],
                'invalid_param' => 'Confira os parâmetros e tente de novo.',
                'example' => 'Exemplo: {path}',
                'cache_note' => 'O cache das badges de provider customizado é controlado pelo servidor.',
                'preview_invalid' => 'Preencha os parâmetros para ver o badge.',
            ],
        ],
        'personal' => [
            'create_button' => 'Badge pessoal',
            'title' => 'Badges pessoais',
            'description' => 'Badges publicadas com o seu nome de usuário, prontas para incorporar. As de provedor se atualizam sozinhas.',
            'dialog_title' => 'Criar badge pessoal',
            'dialog_description' => 'Salve o badge atual com o seu nome de usuário e compartilhe a URL.',
            'name' => 'Nome',
            'name_placeholder' => 'Meu badge',
            'metric_note' => 'Métrica: {metric}',
            'private' => 'Privada',
            'private_hint' => 'Exige um token de acesso para ler repositório ou pacote privado.',
            'credential' => 'Token de acesso pessoal',
            'credential_placeholder' => 'Nunca é mostrado de novo depois de salvar',
            'credential_username' => 'Usuário da conta',
            'credential_username_placeholder' => 'Usuário do Docker',
            'params_invalid' => 'Corrija os parâmetros antes de salvar.',
            'create' => 'Criar badge',
            'creating' => 'Criando...',
            'upgrade_cta' => 'Badges pessoais estão disponíveis em planos pagos. Faça upgrade para publicar badges com o seu nome de usuário.',
            'upgrade' => 'Fazer upgrade',
            'readonly_note' => 'Seu plano não inclui mais a criação de badges pessoais. As existentes continuam funcionando e podem ser copiadas ou excluídas.',
            'empty' => 'Você ainda não tem badges pessoais. Crie uma no construtor.',
            'copy_svg' => 'Copiar SVG',
            'copy_png' => 'Copiar PNG',
            'refresh' => 'Atualizar',
            'refreshing' => 'Atualizando...',
            'refresh_failed' => 'Não foi possível atualizar o badge. Tente mais tarde.',
            'change_credential' => 'Trocar token',
            'credential_set' => 'Token de acesso salvo',
            'credential_missing' => 'Token de acesso ausente',
            'credential_not_required' => 'Item público',
        ],
        'endpoint' => [
            'cta_title' => 'Badge de endpoint JSON',
            'cta_description' => 'Transforme uma URL JSON em badge. Cadastre o endpoint no painel da sua conta; a URL de origem fica no servidor.',
            'cta_action' => 'Gerenciar endpoints',
            'create_button' => 'Novo endpoint',
            'title' => 'Badges de endpoint JSON',
            'description' => 'Badges geradas a partir de uma URL JSON que você cadastra. A URL de origem fica no servidor e nunca é exposta; a imagem pública usa um identificador opaco.',
            'readonly_note' => 'Confirme seu e-mail para cadastrar endpoints. As badges existentes continuam funcionando.',
            'empty' => 'Você ainda não tem badges de endpoint JSON.',
            'dialog_title' => 'Cadastrar endpoint JSON',
            'dialog_description' => 'O endpoint precisa devolver o contrato JSON do shields via HTTPS.',
            'name' => 'Nome',
            'name_placeholder' => 'Deploys',
            'url' => 'URL de origem',
            'url_placeholder' => 'https://example.com/badge.json',
            'url_hint' => 'Somente HTTPS, IP público e sem redirecionamentos. A URL fica no servidor e nunca volta ao navegador.',
            'create' => 'Cadastrar endpoint',
            'creating' => 'Cadastrando...',
            'copy_svg' => 'Copiar SVG',
            'copy_png' => 'Copiar PNG',
            'delete_description' => 'A URL pública deixa de funcionar e a cópia em cache é descartada. A URL de origem não é apagada em nenhum outro lugar.',
        ],
        'social_note' => 'O estilo social sempre usa as próprias cores.',
    ],

    'data-format-converter' => [
        'name' => 'Data Format Converter',
        'description' => 'Converta JSON, YAML, TOML e XML entre si, com aviso do que o formato de destino não representa.',
        'keywords' => 'converter, json, yaml, toml, xml, formato',
        'intro' => 'Escolha o formato de entrada e o de saída e cole o documento: a conversão roda no seu navegador, e o que o destino não representa aparece como aviso. Nada do que você cola aqui é enviado para o servidor.',

        'from' => 'Formato de entrada',
        'to' => 'Formato de saída',
        'swap' => 'Trocar',
        'download_name' => 'documento',
        'file_types' => 'JSON, YAML, TOML, XML ou TXT',

        'formats' => [
            'json' => 'JSON',
            'yaml' => 'YAML',
            'toml' => 'TOML',
            'xml' => 'XML',
        ],

        'errors' => [
            'toml-root' => 'A raiz do TOML precisa ser uma tabela: um array ou um valor solto não tem onde caber.',
            'toml-mixed-array' => 'O TOML não aceita uma lista com tipos misturados (em {key}).',
            'toml-invalid' => 'O TOML recusou o documento (em {key}).',
            'xml-name' => 'A chave {key} não é um nome válido de elemento XML.',
            'xml-attribute' => 'O atributo {key} precisa ser um valor simples; objetos e listas não viram atributo.',
            'xml-invalid' => 'Não foi possível escrever o XML.',
        ],

        'losses' => [
            'title' => 'O que ficou de fora',
            'date-as-text' => 'Datas do TOML viram texto no destino: {count}.',
            'binary-as-base64' => 'Dados binários viram texto em Base64: {count}.',
            'bigint-as-text' => 'Inteiros maiores que o JavaScript representa viram texto: {count}.',
            'comments-dropped' => 'Comentários não são mantidos: {count}.',
            'null-dropped' => 'Valores nulos não existem no TOML e saíram: {count}.',
            'null-as-empty-element' => 'Valores nulos viram elemento vazio no XML: {count}.',
            'non-finite-as-null' => 'NaN e Infinity não existem no JSON e viraram null: {count}.',
            'non-finite-as-text' => 'NaN e Infinity viram texto no XML: {count}.',
            'mixed-content-flattened' => 'Texto misturado com elementos foi juntado antes dos filhos: {count}.',
            'root-wrapped' => 'O documento ganhou um elemento raiz <root>: {count}.',
            'value-dropped' => 'Valores sem representação na árvore saíram: {count}.',
        ],
    ],

    'diff' => [
        'name' => 'Diff',
        'description' => 'Compare dois textos linha a linha ou dois documentos JSON por caminho, com realce e relatório pronto para copiar.',
        'keywords' => 'comparar, diferença, diff, texto, json',
        'intro' => 'Cole o original e o modificado e veja onde os dois divergem. No modo texto a comparação é linha a linha, com o realce das regiões; no modo JSON ela é semântica, chave a chave, e a ordem das chaves não conta como mudança. Tudo roda no seu navegador: nada do que você cola aqui é enviado para o servidor.',

        'left' => 'Original',
        'right' => 'Modificado',
        'open_left' => 'Abrir o original',
        'open_right' => 'Abrir o modificado',
        'previous' => 'Diferença anterior',
        'next' => 'Próxima diferença',
        'summary' => [
            'text' => 'Adicionadas: {added} · Removidas: {removed}',
            'json' => 'Adicionadas: {added} · Removidas: {removed} · Alteradas: {changed}',
        ],
        'truncated' => 'Diff grosseiro: passou do orçamento de edições.',
        'no_changes' => 'Sem diferença.',
        'changes_title' => 'Caminhos que mudaram',
        'invalid_side' => 'O lado {side} não é JSON válido: {message}',
        'download_name' => 'diff',
        'file_types' => 'TXT, JSON, YAML, TOML ou XML',

        'modes' => [
            'text' => 'Texto',
            'json' => 'JSON',
        ],

        'report' => [
            'title' => 'Diff',
            'text' => 'Texto',
            'json' => 'JSON',
            'original' => 'original',
            'modified' => 'modificado',
            'added' => 'Adicionadas',
            'removed' => 'Removidas',
            'changed' => 'Alteradas',
            'no_changes' => 'Sem diferença.',
            'truncated' => 'Diff grosseiro: passou do orçamento de edições.',
            'invalid' => 'JSON inválido',
            'line' => 'linha',
            'column' => 'coluna',
        ],
    ],

    'cron-explainer' => [
        'name' => 'Explicador de cron',
        'description' => 'Entenda uma expressão cron campo a campo e veja as próximas dez execuções no fuso do seu navegador.',
        'keywords' => 'cron, crontab, agendamento, próxima execução, horário',
        'intro' => 'Cole a expressão de cinco campos e veja o que cada campo significa e quando ela vai rodar, no fuso do seu navegador. As macros de atalho (daily, hourly, monthly e as outras) valem; segundos e as extensões Quartz (L, W, #, ?) não. Tudo roda no seu navegador: nada do que você cola aqui é enviado para o servidor.',

        'expression' => 'Expressão',
        'hint' => 'Cinco campos: minuto, hora, dia do mês, mês e dia da semana. Ex.: 0 9 * * 1-5',
        'zone' => 'Fuso: {zone}',
        'exhausted' => 'A expressão é válida, mas não cai em nenhuma data nos próximos anos (como 30 de fevereiro).',

        'panes' => [
            'expression' => 'Expressão',
            'runs' => 'Próximas execuções',
        ],

        'states' => [
            'empty' => 'Cole uma expressão cron para ver a explicação e as próximas execuções.',
            'invalid' => 'Corrija a expressão para ver as próximas execuções.',
        ],

        'status' => [
            'valid' => '{count} próximas execuções no fuso {zone}.',
        ],

        'table' => [
            'field' => 'Campo',
            'value' => 'Valor',
            'meaning' => 'Significado',
        ],

        'fields' => [
            'minute' => 'Minuto',
            'hour' => 'Hora',
            'day_of_month' => 'Dia do mês',
            'month' => 'Mês',
            'day_of_week' => 'Dia da semana',
        ],

        'names' => [
            'months' => [
                1 => 'janeiro',
                2 => 'fevereiro',
                3 => 'março',
                4 => 'abril',
                5 => 'maio',
                6 => 'junho',
                7 => 'julho',
                8 => 'agosto',
                9 => 'setembro',
                10 => 'outubro',
                11 => 'novembro',
                12 => 'dezembro',
            ],
            'days' => [
                0 => 'domingo',
                1 => 'segunda-feira',
                2 => 'terça-feira',
                3 => 'quarta-feira',
                4 => 'quinta-feira',
                5 => 'sexta-feira',
                6 => 'sábado',
            ],
        ],

        'meanings' => [
            'any' => [
                'minute' => 'Qualquer minuto',
                'hour' => 'Qualquer hora',
                'day_of_month' => 'Qualquer dia do mês',
                'month' => 'Qualquer mês',
                'day_of_week' => 'Qualquer dia da semana',
            ],
            'step_star' => [
                'minute' => 'A cada {step} minutos',
                'hour' => 'A cada {step} horas',
                'day_of_month' => 'A cada {step} dias',
                'month' => 'A cada {step} meses',
                'day_of_week' => 'A cada {step} dias da semana',
            ],
            'step_range' => [
                'minute' => 'A cada {step} minutos, das {from} às {to}',
                'hour' => 'A cada {step} horas, das {from} às {to}',
                'day_of_month' => 'A cada {step} dias, do dia {from} ao {to}',
                'month' => 'A cada {step} meses, de {from} a {to}',
                'day_of_week' => 'A cada {step} dias da semana, de {from} a {to}',
            ],
            'range' => 'De {from} a {to}',
            'at' => 'Em {values}',
        ],

        'errors' => [
            'empty' => 'Digite uma expressão cron.',
            'field_count' => 'São cinco campos; esta expressão tem {token}.',
            'unknown_macro' => 'Macro desconhecida: {token}.',
            'macro_with_fields' => 'A macro {token} vale sozinha; não some campos depois dela.',
            'unknown_name' => 'Nome desconhecido em {field}: {token}.',
            'invalid_value' => 'Valor fora do intervalo em {field}: {token}.',
            'invalid_range' => 'Intervalo inválido em {field}: {token}.',
            'invalid_step' => 'Passo inválido em {field}: {token}.',
            'invalid_syntax' => 'Não foi possível ler {field}: {token}.',
        ],

        'report' => [
            'zone' => 'Fuso',
            'runs' => 'Próximas execuções',
            'empty' => 'Nenhuma execução dentro do horizonte.',
        ],
    ],

    'curl-to-code' => [
        'name' => 'cURL para código',
        'description' => 'Converta um comando curl em código Laravel, fetch ou axios, com aviso do que ficou de fora.',
        'keywords' => 'curl, http, requisição, fetch, axios, laravel, api',
        'intro' => 'Cole um comando curl e receba o mesmo pedido em Laravel, fetch ou axios. O núcleo está coberto: método, cabeçalhos, corpo, URL, credencial básica e as opções de linha de comando mais comuns; o que não é suportado aparece no aviso, nunca some em silêncio. Tudo roda no seu navegador: nada do que você cola aqui é enviado para o servidor.',

        'panes' => [
            'command' => 'Comando',
            'code' => 'Código',
        ],

        'tabs' => [
            'laravel' => 'Laravel',
            'fetch' => 'fetch',
            'axios' => 'axios',
        ],

        'unsupported' => 'Opções não suportadas (ficaram de fora): {options}.',
        'states' => [
            'empty' => 'Cole um comando curl para ver o código.',
        ],

        'status' => [
            'ready' => '{method} {url}',
        ],

        'warnings' => [
            'credential_in_output' => 'A credencial de {user} foi parar no código. Prefira variáveis de ambiente.',
            'extra_url' => 'A URL {url} foi ignorada: vale a primeira.',
            'header_without_colon' => 'Cabeçalho sem dois-pontos ignorado: {token}.',
            'data_from_file' => 'Corpo lido de arquivo não é suportado: {token}.',
        ],

        'errors' => [
            'empty' => 'Cole um comando curl.',
            'not_curl' => 'O comando precisa começar com curl.',
            'shell' => 'O comando não fecha: {detail}',
            'missing_value' => 'A opção {option} precisa de um valor.',
            'missing_url' => 'O comando não tem URL.',
        ],

        'shell_details' => [
            'dangling_escape' => 'há uma barra invertida no fim da linha sem continuação.',
            'unterminated_single' => 'há aspas simples sem fechamento.',
            'unterminated_double' => 'há aspas duplas sem fechamento.',
        ],
    ],

    'env-example' => [
        'name' => '.env para exemplo',
        'description' => 'Transforme um .env em .env.example: só os valores das chaves sensíveis saem; ordem, comentários e o resto ficam iguais.',
        'keywords' => 'env, dotenv, ambiente, exemplo, segredos, config',
        'intro' => 'Cole ou abra o seu .env e receba um .env.example que mantém a ordem, os comentários e os agrupamentos, com o valor das chaves sensíveis esvaziado. A chave conta como sensível pelo nome, por segmento, ou quando o valor é uma URL com senha. Tudo roda no seu navegador: nada do que você cola aqui é enviado para o servidor.',

        'panes' => [
            'source' => 'Seu .env',
            'example' => '.env.example',
        ],

        'file_types' => 'Arquivo .env',
        'states' => [
            'empty' => 'Cole ou abra um arquivo .env para gerar o .env.example.',
        ],

        'notices' => [
            'masked' => 'Chaves com o valor removido',
            'masked_key' => '{key}, linha {line}',
            'invalid' => 'Linhas mantidas sem formato de chave e valor',
            'invalid_line' => 'Linha {line}',
        ],

        'status' => [
            'summary' => 'Removidas: {masked} · Inválidas: {invalid}',
        ],
    ],

    'ddl-to-migration' => [
        'name' => 'DDL para migration',
        'description' => 'Converta CREATE TABLE, CREATE INDEX e ALTER TABLE em migrations do Laravel, uma por tabela, com colunas, chaves e índices no idioma do framework.',
        'keywords' => 'ddl, sql, migration, laravel, schema, banco, create table',
        'intro' => 'Cole ou abra um DDL e receba uma migration por tabela, com id, timestamps, chaves estrangeiras e índices no idioma do Laravel. MySQL, PostgreSQL, SQL Server e SQLite têm leitores próprios; o que o DDL traz e a migration não cobre aparece como aviso, e não como silêncio. Tudo roda no seu navegador: nada do que você cola aqui é enviado para o servidor.',

        'panes' => [
            'input' => 'Seu DDL',
            'output' => 'Migrations',
        ],

        'dialect' => 'Dialeto',
        'dialects' => [
            'mysql' => 'MySQL',
            'pgsql' => 'PostgreSQL',
            'sqlsrv' => 'SQL Server',
            'sqlite' => 'SQLite',
        ],

        'file_types' => 'Arquivo .sql',
        'states' => [
            'no_tables' => 'O DDL não tem CREATE TABLE: não há migration para gerar.',
        ],

        'warnings_title' => 'Avisos ({count})',
        'warnings' => [
            'unsupported-statement' => 'Comando não suportado: {detail}',
            'unsupported-construct' => 'Construto não suportado em {table}: {detail}',
            'schema-prefix-stripped' => 'Prefixo de schema removido de {table}: {detail}',
            'unknown-table' => 'A tabela {table} é citada fora do DDL ({detail}).',
            'duplicate-table' => 'Tabela repetida no DDL: {table} (a segunda foi ignorada).',
            'fk-missing-table' => 'A chave estrangeira de {table} ({column}) aponta para {detail}, que não está no DDL.',
            'type-unsupported' => 'Tipo "{detail}" de {table}.{column} não suportado: a coluna saiu comentada.',
            'default-expression-skipped' => 'O DEFAULT de {table}.{column} é uma expressão e foi omitido: {detail}',
            'fk-external' => 'A chave estrangeira de {table} ({column}) aponta para {detail}, fora do DDL.',
            'fk-unmapped' => 'A chave estrangeira de {table} ({column}) não segue a convenção de {detail}: a factory usou o valor 1.',
            'fk-cycle' => 'Ciclo de chaves estrangeiras: {detail}',
            'singular-uncertain' => 'O singular de {table} não é confiável: o nome do modelo ficou "{detail}".',
        ],

        'errors' => [
            'empty' => 'O DDL está vazio.',
            'unterminated-string' => 'String sem fechamento.',
            'unterminated-comment' => 'Comentário sem fechamento.',
            'unterminated-identifier' => 'Identificador sem fechamento.',
            'unreadable-table' => 'Não consegui ler o CREATE TABLE de {table}.',
        ],
        'error_at' => 'Linha {line}, coluna {column}: {message}',

        'stats' => [
            'tables' => 'Tabelas: {count}',
            'columns' => 'Colunas: {count}',
            'warnings' => 'Avisos: {count}',
        ],
    ],

    'schema-mock-data' => [
        'name' => 'Dados de demonstração',
        'description' => 'Gere factories e um seeder do Laravel com dados determinísticos a partir do seu DDL: a mesma semente e o mesmo esquema dão sempre a mesma saída.',
        'keywords' => 'mock, fake, factory, seeder, seed, dados, laravel, schema',
        'intro' => 'Cole ou abra um DDL, escolha a semente e quantas linhas por tabela, e receba uma Factory por tabela mais o DemoSeeder. Os valores seguem o tipo e o nome da coluna, a semente repete o mesmo dado e as chaves estrangeiras respeitam a ordem de inserção. Tudo roda no seu navegador: nada do que você cola aqui é enviado para o servidor.',

        'panes' => [
            'input' => 'Seu DDL',
            'output' => 'Factories e seeder',
        ],

        'dialect' => 'Dialeto',
        'dialects' => [
            'mysql' => 'MySQL',
            'pgsql' => 'PostgreSQL',
            'sqlsrv' => 'SQL Server',
            'sqlite' => 'SQLite',
        ],

        'file_types' => 'Arquivo .sql',

        'controls' => [
            'seed' => 'Semente',
            'rows' => 'Linhas por tabela',
            'seed_error' => 'A semente precisa ser um inteiro de {min} a {max}.',
            'rows_error' => 'As linhas precisam ser um inteiro de {min} a {max}.',
        ],

        'states' => [
            'no_tables' => 'O DDL não tem CREATE TABLE: não há dados para gerar.',
        ],

        'warnings_title' => 'Avisos ({count})',
        'warnings' => [
            'unsupported-statement' => 'Comando não suportado: {detail}',
            'unsupported-construct' => 'Construto não suportado em {table}: {detail}',
            'schema-prefix-stripped' => 'Prefixo de schema removido de {table}: {detail}',
            'unknown-table' => 'A tabela {table} é citada fora do DDL ({detail}).',
            'duplicate-table' => 'Tabela repetida no DDL: {table} (a segunda foi ignorada).',
            'fk-missing-table' => 'A chave estrangeira de {table} ({column}) aponta para {detail}, que não está no DDL.',
            'type-unsupported' => 'Tipo "{detail}" de {table}.{column} não suportado: a coluna saiu do mock.',
            'default-expression-skipped' => 'O DEFAULT de {table}.{column} é uma expressão e foi omitido: {detail}',
            'fk-external' => 'A chave estrangeira de {table} ({column}) aponta para {detail}, fora do DDL.',
            'fk-unmapped' => 'A chave estrangeira de {table} ({column}) não segue a convenção de {detail}: a factory usou o valor 1.',
            'fk-cycle' => 'Ciclo de chaves estrangeiras: {detail}',
            'singular-uncertain' => 'O singular de {table} não é confiável: o nome do modelo ficou "{detail}".',
        ],

        'errors' => [
            'empty' => 'O DDL está vazio.',
            'unterminated-string' => 'String sem fechamento.',
            'unterminated-comment' => 'Comentário sem fechamento.',
            'unterminated-identifier' => 'Identificador sem fechamento.',
            'unreadable-table' => 'Não consegui ler o CREATE TABLE de {table}.',
        ],
        'error_at' => 'Linha {line}, coluna {column}: {message}',

        'stats' => [
            'tables' => 'Tabelas: {count}',
            'columns' => 'Colunas: {count}',
            'rows' => 'Linhas: {count}',
            'warnings' => 'Avisos: {count}',
        ],
    ],

    'sql-explain' => [
        'name' => 'Leitor de plano de execução',
        'description' => 'Leia o EXPLAIN do MySQL, PostgreSQL, SQLite ou SQL Server: a árvore, os custos e os achados estruturais, com um relatório pronto para copiar.',
        'keywords' => 'explain, plano de execução, query plan, performance, mysql, postgres, sqlite, sql server',
        'intro' => 'Cole ou abra o plano de execução do seu banco e veja a árvore de operações com tabela, índice, linhas e custo. Os achados apontam o que o plano mostra - varredura completa, ordenação, tabela temporária e materialização - sem inventar limiar, e o relatório sai pronto para copiar. Tudo roda no seu navegador: nada do que você cola aqui é enviado para o servidor.',

        'panes' => [
            'input' => 'Seu plano',
            'output' => 'Leitura',
        ],

        'dialect' => 'Dialeto',
        'dialects' => [
            'mysql' => 'MySQL',
            'pgsql' => 'PostgreSQL',
            'sqlsrv' => 'SQL Server',
            'sqlite' => 'SQLite',
        ],
        'formats' => [
            'text' => 'Texto',
            'json' => 'JSON',
            'xml' => 'XML',
        ],

        'file_types' => 'Plano (.txt, .json, .xml)',
        'actions' => [
            'copy_report' => 'Copiar relatório',
        ],

        'summary' => 'Plano do {dialect} em {format}: {nodes} nó(s), {findings} achado(s)',

        'findings_title' => 'Achados ({count})',
        'findings' => [
            'full-scan' => 'Varredura completa: a consulta leu a tabela inteira.',
            'target' => 'Tabela {target}.',
            'available' => 'O índice {available} existia e não foi usado.',
            'sort' => 'Ordenação: o banco precisou ordenar o resultado.',
            'temporary' => 'Tabela temporária: o banco guardou um resultado intermediário.',
            'materialization' => 'Subconsulta materializada: o resultado intermediário foi gravado.',
            'plan-warning' => 'Aviso do próprio plano.',
            'detail' => 'Detalhe: {detail}',
            'none' => 'Nenhum achado estrutural no plano.',
        ],

        'errors' => [
            'unrecognized-plan' => 'Não reconheci um plano do {dialect}. Confira o dialeto e o formato (texto, JSON ou XML).',
        ],

        'stats' => [
            'nodes' => 'Nós: {count}',
            'findings' => 'Achados: {count}',
        ],

        'report' => [
            'title' => 'Plano de execução do {dialect} ({format})',
            'nodes' => 'Nós',
            'findings' => 'Achados',
        ],
    ],
    'cheatsheets' => [
        'name' => 'Cheatsheets',
        'description' => 'Referência rápida de Git, SQL, HTTP, shell e Docker: cada trecho explicado e pronto para copiar.',
        'keywords' => 'cheatsheet, consulta rápida, referência, git, sql, http, shell, docker, comandos, trechos',
        'intro' => 'Escolha um grupo — Git, SQL, HTTP, shell ou Docker — e copie o trecho que precisar. Cada item diz o que o comando faz e avisa quando é perigoso. Tudo roda no navegador: a página nunca chama o servidor.',

        'hub' => [
            'search_label' => 'Buscar em todas as cheatsheets',
            'search_placeholder' => 'Busque um comando, um cabeçalho ou um termo…',
            'results' => 'Resultados: {count}',
            'empty' => 'Nada corresponde a “{query}”. Tente outro termo.',
            'clear' => 'Limpar busca',
            'browse' => 'Navegue por grupo',
            'open' => 'Abrir a cheatsheet de {group}',
            'count' => '{count} trechos',
        ],

        'group' => [
            'back' => 'Todas as cheatsheets',
            'nav_label' => 'Grupos de cheatsheet',
            'search_label' => 'Buscar em {group}',
            'search_placeholder' => 'Busque nesta cheatsheet…',
            'results' => 'Resultados: {count}',
            'empty' => 'Nada corresponde a “{query}”. Tente outro termo.',
            'clear' => 'Limpar busca',
            'count' => '{count} trechos',
        ],

        'item' => [
            'copy' => 'Copiar o trecho “{title}”',
            'copy_done' => 'Trecho copiado',
            'note' => 'Atenção',
        ],
    ],
];
