# Plano — Programa Futuro F3: banco e schema

Data: 2026-11-28
Branch: `feature/futuro-fase-3`
Fonte: `docs/ROADMAP.md` §3.2/§3.3 (ADR-179), `docs/SPEC.md` §5/§9, levantamento em
`docs/survey/20261128_futuro_fase_3_surveyfacts.md`.
Cópia do plano de execução: `docs/claude-code/plans/feature_futuro-fase-3/20261128_feature_futuro-fase-3_futuro_fase_3.md`.

## Decisões fechadas

| Tema | Decisão |
| --- | --- |
| Parser DDL | Próprio, sem dependência; subconjunto documentado por dialeto |
| Dialetos | `mysql`, `pgsql`, `sqlsrv`, `sqlite` |
| Escolha do dialeto | `Select` explícito no cabeçalho de entrada, MySQL inicial; governa parser, mapa de tipos e nomes dos arquivos |
| Construção não suportada | Gera o que entendeu e lista avisos; `CREATE TABLE` ilegível é erro com linha |
| Tipo desconhecido | `// TODO: tipo "<x>" nao suportado` + aviso; o resto da tabela é gerado |
| Convenções | Idiomas Laravel do Blueprint |
| Worker | `ddl-to-migration` e `schema-mock-data` acima de 128 KiB; `sql-explain` síncrono |
| Abas | Uma por tabela no `ddl-to-migration`; Factory por tabela + `DemoSeeder` no mock |
| Mock | Semente 42 e 10 linhas editáveis, determinístico, pools neutros, unicidade |
| FKs do mock | Ordem topológica, constraints ligadas, ciclo avisado no fim |
| Formato do plano | Detectado pelo conteúdo (JSON/XML/texto) |
| Achados | Só estruturais, sem limiar inventado |
| Ações | Exemplo e Copiar; Copiar/Baixar aba ativa nas de schema; Copiar relatório no explain |
| Nomes e datas | Data do navegador com segundos incrementados por tabela; `<Modelo>Factory.php`/`DemoSeeder.php`; singular avisado quando incerto |
| Ordem dos arquivos | Timestamps na ordem topológica de FK; abas na ordem do DDL |
| Nomes revisáveis | Sem edição na tela; o código gerado é a superfície de revisão |

## Etapas

| # | Conteúdo |
| --- | --- |
| 0 | Artefatos de survey/plano e confirmação da branch |
| 1 | Motor DDL (`types`, `tokenize`, `split`, `parse`, `php`) + testes |
| 2 | Type map + emissores de migration/factory/seeder + testes |
| 3 | `ddl-to-migration` (tela, manifest, exemplo, worker) + testes |
| 4 | `schema-mock-data` (mock, ordem, naming, tela, worker) + testes |
| 5 | `sql-explain` (parsers, achados, relatório, tela) + testes |
| 6 | Ícones, i18n dos 5 idiomas, pins do registro, OG |
| 7 | ADR-182, aceite, ROADMAP/SPEC/CHANGELOG/glossário |
| 8 | Gates finais, evidência no navegador, relatório e parada |

## Verificação

Gates (Pint, PHPStan, `php artisan test`, Vitest em shards com `--maxWorkers=2`, `types:check`,
`format:check` no baseline, `lint:check`, `build`), navegador com os quatro dialetos e os quatro
formatos de plano, registro/SEO (23 manifestos, sitemap, OG 1200×1200), escopo de git e **parada sem
commit, push ou deploy**.
