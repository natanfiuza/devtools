# 🚀 Sugestão de Pull Request

**Mensagem de Commit Recomendada:**
```text
feat: adiciona cron-explainer, curl-to-code e env-example
```

---

## 🎯 Resumo

Expande o catálogo do devtools com três ferramentas da fase 2, todas processadas inteiramente no navegador (sem enviar conteúdo ao servidor):

- **cron-explainer**: explica uma expressão cron de cinco campos campo a campo e mostra as próximas dez execuções no fuso do navegador.
- **curl-to-code**: converte um comando curl em código Laravel, fetch ou axios, listando exatamente o que ficou de fora.
- **env-example**: transforma um `.env` em `.env.example` mascarando apenas os valores sensíveis, preservando ordem, comentários e agrupamentos.

O objetivo é cobrir três tarefas recorrentes do dia a dia de quem programa (agendamento, depuração de requisições e preparação de repositório) sem que ninguém precise colar segredos em serviços externos.

## 🛠️ Mudanças Técnicas

- **cron-explainer** (`resources/js/tools/cron-explainer/`):
  - Parser do dialeto Vixie de cinco campos: listas, intervalos, passos, nomes de mês/dia, macros `@daily`/`@weekly` etc., normalização de `0` e `7` como domingo e semântica de `starred` para a regra Vixie de dia.
  - Cálculo de próximas execuções com `Intl` e fuso explícito, tratando DST (hora inexistente pulada, hora repetida usa a primeira) e limite de horizonte de oito anos para expressões impossíveis.
  - Camada de descritores (`any`, `at`, `range`, `step_star`, `step_range`) que devolve números para a tela traduzir nos cinco idiomas, sem uma string por combinação.
  - UI com campo único de entrada, tabela de explicação por campo, lista das dez próximas execuções e relatório copiável.
- **curl-to-code** (`resources/js/tools/curl-to-code/`):
  - Tokenizador do subconjunto de shell relevante (aspas simples literais, aspas duplas com escapes, barra fora de aspas, continuação de linha) com códigos de erro próprios.
  - Parser do comando reduzindo a `CurlRequest` (método, URL, headers, corpo, `basicAuth`), com suporte a `-X`, `-H`, `-d`, `-G`, `--url`, `-u` e `--json`, e lista explícita de opções ignoradas em `unsupported`.
  - Emissores Laravel/fetch/axios isolados, com regras de escape próprias (`jsString` e `phpString`) e `auth` via objeto no axios, `withBasicAuth` no Laravel e `Authorization` com `btoa` no fetch (sem sobrescrever um `Authorization` já presente).
  - UI com abas sobre `<pre>`, banner de avisos e cópia da aba aberta.
- **env-example** (`resources/js/tools/env-example/`):
  - Parser de `.env` linha a linha que guarda o texto cru e separa `lead`, aspas, valor e comentário em linha, suportando `export`, valor multi-linha entre aspas, escapes em aspas duplas e CRLF.
  - Máscara que esvazia só o conteúdo do valor quando o nome tem segmento sensível (`KEY`, `SECRET`, `PASSWORD`, `TOKEN`, `AUTH`, `DSN` etc.) ou quando o valor é uma URL com `usuario:senha@`, mantendo aspas, `export` e comentário.
  - UI com `FileDropzone`, aceite dos nomes `.env`, `.env.local`, `.env.production` e `text/plain`, cópia e download como `.env.example`.
- **Infra comum**: `manifest.json` das três tools (`calendar-clock`, `terminal`, `file-key`), ícones registrados em `resources/js/tools/icons.ts`, entradas adicionadas ao registry (`tools-registry.test.ts` e `ToolsRegistryTest.php`).
- **i18n**: blocos `cron-explainer`, `curl-to-code` e `env-example` adicionados em `lang/{en,es,fr,pt_BR,pt_PT}/tools.php`.
- **Testes**: 12 arquivos novos cobrindo parser, motor e UI de cada tool, isolando o CodeMirror por stub e o fuso por parâmetro (`UTC`, `America/Sao_Paulo`, `America/New_York`).
- **Documentação**: atualizações em `CHANGELOG.md`, `docs/ROADMAP.md`, `docs/SPEC.md`, ADR-181, plano/survey da fase 2, relatório e `docs/glossario.md`.

## ⚠️ Impacto/Avisos

- **Sem migrações de banco** e **sem novas variáveis de ambiente** obrigatórias. As três tools são 100% client-side; nenhum conteúdo digitado sai do navegador.
- **Privacidade**: mesmo lidando com credenciais (`-u` no curl, `DB_PASSWORD` no `.env`), nada é enviado ao back-end. A `credential_in_output` do curl exibe o usuário no aviso, nunca a senha.
- **Comportamento do curl-to-code**: opções fora do núcleo (`-k`, `-b`, `-c`, `@arquivo`, compressão etc.) não são emuladas — aparecem em `unsupported` e o código gerado pode não reproduzir o comportamento original. É intencional e coberto por teste.
- **Aceite de arquivo do env-example**: como `.env` não tem extensão própria, o `accept` inclui `text/plain` como segunda chance; o risco de formato é aceito e coberto por teste de aceitação.
- **Artefatos em `.playwright-mcp/`**: os arquivos `page-2026-11-27T*.yml`, `.playwright-mcp/env.example` e `docs/claude-code/reports/feature_futuro-fase-2/evidence/env.example` parecem saídas locais de sessão MCP, não código de produção. Recomendo removê-los (ou ignorá-los no `.gitignore`) antes de mergear, para não poluir o repositório.
- **Dependências**: nenhuma nova dependência adicionada; usos de `@lucide/vue`, `vue-i18n` e `@vue/test-utils` já existiam no projeto.

close #179

---

[![GitPR](https://devtools.natanfiuza.dev.br/api/badges/static/GitPR/4_errors_%C2%B7_31_warnings.svg?color=red&logo=gitpr)](https://gitpr.natanfiuza.dev.br/)