import {
    flushPromises,
    mount,
    type DOMWrapper,
    type VueWrapper,
} from '@vue/test-utils';
import { defineComponent, h, type PropType } from 'vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Select } from '@/components/ui/select';
import { Tabs } from '@/components/ui/tabs';
import { applyTranslations, createI18nInstance } from '@/lib/i18n';
import Tool from '@/tools/ddl-to-migration/Tool.vue';

/**
 * A tela do DDL para migrations: o DDL a esquerda, uma aba por tabela a
 * direita, o dialeto no cabecalho da entrada e os avisos do que o Laravel nao
 * cobre.
 *
 * O editor de verdade fica de fora (o CodeMirror precisa do DOM real). O lote
 * tem motores com testes proprios (`ddl-migration`, `ddl-order`); aqui o que se
 * cobra e o que a **tela** faz com ele: as abas, o dialeto, os avisos, o erro
 * com linha, o que fica na tela quando a entrada deixa de valer e as acoes.
 *
 * No jsdom nao existe `Worker`, entao o lote roda na thread principal: e o
 * mesmo caminho da queda no navegador, e o unico tempo a esperar e o intervalo
 * entre a ultima tecla e a geracao.
 */

const ESPERA = 260;

const traducoes = {
    tools: {
        status: { soon: 'SELO_EM_BREVE' },
        ui: {
            input: 'ENTRADA',
            output: 'SAIDA',
            resize: 'REDIMENSIONAR',
            drop: 'SOLTE_AQUI',
            actions: {
                open: 'ABRIR',
                example: 'EXEMPLO',
                clear: 'LIMPAR',
                copy: 'COPIAR',
                copied: 'COPIADO',
                copy_manual: 'COPIE_NA_MAO',
                download: 'BAIXAR',
            },
            states: {
                empty: 'VAZIO',
                parsing: 'GERANDO',
                unavailable: 'INDISPONIVEL',
                invalid: 'INVALIDO:{line}:{column}',
                invalid_no_position: 'INVALIDO_SEM_POSICAO',
                stale_output: 'SAIDA_DEFASADA',
                too_large: 'GRANDE:{size}:{limit}',
                file_too_large: 'ARQUIVO_GRANDE:{size}:{limit}',
                file_type: 'TIPO_NAO_ACEITO',
                file_unreadable: 'ILEGIVEL',
                drop_hint: 'SOLTE_PARA_ABRIR',
            },
            limits: { of: 'de {limit}' },
            shortcuts: { title: 'ATALHOS' },
        },
        'ddl-to-migration': {
            dialect: 'DIALETO',
            dialects: {
                mysql: 'MYSQL',
                pgsql: 'POSTGRESQL',
                sqlsrv: 'SQLSERVER',
                sqlite: 'SQLITE',
            },
            file_types: 'DDL',
            panes: { input: 'DDL', output: 'MIGRATIONS' },
            warnings_title: 'AVISOS:{count}',
            warnings: {
                'unsupported-statement': 'COMANDO:{detail}',
                'unsupported-construct': 'CONSTRUTO:{table}:{detail}',
                'schema-prefix-stripped': 'SCHEMA:{table}:{detail}',
                'unknown-table': 'DESCONHECIDA:{table}:{detail}',
                'duplicate-table': 'DUPLICADA:{table}',
                'fk-missing-table': 'FK_FORA:{table}:{column}:{detail}',
                'type-unsupported': 'TIPO:{table}:{column}:{detail}',
                'default-expression-skipped':
                    'DEFAULT:{table}:{column}:{detail}',
                'fk-cycle': 'CICLO:{detail}',
            },
            errors: {
                empty: 'VAZIO_ERRO',
                'unterminated-string': 'ASPAS',
                'unterminated-comment': 'COMENTARIO',
                'unterminated-identifier': 'IDENTIFICADOR',
                'unreadable-table': 'ILEGIVEL:{table}',
            },
            error_at: 'LINHA:{line}:{column}:{message}',
            states: { no_tables: 'SEM_TABELAS' },
            stats: {
                tables: 'TABELAS:{count}',
                columns: 'COLUNAS:{count}',
                warnings: 'AVISOS:{count}',
            },
        },
    },
};

/** O duble do editor: mesmo contrato de texto, sem CodeMirror. */
const EditorStub = defineComponent({
    name: 'CodeEditor',
    props: {
        modelValue: { type: String, default: '' },
        placeholder: { type: String, default: '' },
        error: {
            type: Object as PropType<{
                position: number;
                message: string;
            } | null>,
            default: null,
        },
    },
    emits: ['update:modelValue'],
    setup(props) {
        return () =>
            h(
                'div',
                {
                    'data-test': 'editor',
                    'data-placeholder': props.placeholder,
                    'data-error': props.error?.message ?? '',
                    'data-error-position': String(props.error?.position ?? ''),
                },
                props.modelValue,
            );
    },
});

/** Limite de folga: o dos testes de limite e passado na mao. */
const LIMITE_FOLGADO = 5_000_000;

function montar(maxInputBytes: number = LIMITE_FOLGADO): VueWrapper {
    const i18n = createI18nInstance();

    applyTranslations(i18n, { locale: 'pt_BR', translations: traducoes });

    return mount(Tool, {
        props: { maxInputBytes },
        global: {
            plugins: [i18n],
            stubs: { CodeEditor: EditorStub },
        },
    });
}

function rotuloDoBotao(node: DOMWrapper<Element>): string {
    const copia = node.element.cloneNode(true) as Element;

    copia.querySelectorAll('kbd').forEach((tecla) => tecla.remove());

    return (copia.textContent ?? '').trim();
}

function botao(wrapper: VueWrapper, rotulo: string): DOMWrapper<Element> {
    const found = wrapper
        .findAll('button')
        .find((node) => rotuloDoBotao(node) === rotulo);

    if (found === undefined) {
        throw new Error(`o botao ${rotulo} nao esta na tela`);
    }

    return found;
}

function desabilitado(wrapper: VueWrapper, rotulo: string): boolean {
    return botao(wrapper, rotulo).attributes('disabled') !== undefined;
}

function abas(wrapper: VueWrapper): string[] {
    return wrapper
        .findAll('[data-test^="ddl-to-migration-tab-"]')
        .map((node) => node.text());
}

function saida(wrapper: VueWrapper): string {
    return wrapper.get('[data-test="ddl-to-migration-output"]').text();
}

function arquivo(wrapper: VueWrapper): string {
    return wrapper.get('[data-test="ddl-to-migration-filename"]').text();
}

/** O recado do painel de saida, ou string vazia quando nao ha nenhum. */
function estado(wrapper: VueWrapper): string {
    const node = wrapper.find('[data-test="ddl-to-migration-state"]');

    return node.exists() ? node.text() : '';
}

function avisos(wrapper: VueWrapper): string[] {
    return wrapper
        .findAll('[data-test="ddl-to-migration-warning"]')
        .map((node) => node.text());
}

/** O rodape, com os espacos normalizados (o separador usa espaco fino). */
function rodape(wrapper: VueWrapper): string {
    const node = wrapper.find('[data-test="ddl-to-migration-status"]');

    return node.exists() ? node.text().replace(/\s+/g, ' ') : '';
}

async function esperarGeracao(): Promise<void> {
    await new Promise((resolve) => window.setTimeout(resolve, ESPERA));
    await flushPromises();
}

async function digitar(wrapper: VueWrapper, value: string): Promise<void> {
    wrapper
        .findComponent({ name: 'CodeEditor' })
        .vm.$emit('update:modelValue', value);

    await esperarGeracao();
}

async function clicar(wrapper: VueWrapper, rotulo: string): Promise<void> {
    await botao(wrapper, rotulo).trigger('click');
    await flushPromises();
}

/** O `Select` que tem o gatilho `testid`. */
function seletor(wrapper: VueWrapper, testid: string) {
    const found = wrapper
        .findAllComponents(Select)
        .find((component) =>
            component.find(`[data-test="${testid}"]`).exists(),
        );

    if (found === undefined) {
        throw new Error(`o seletor ${testid} nao esta na tela`);
    }

    return found;
}

async function escolher(
    wrapper: VueWrapper,
    testid: string,
    valor: string,
): Promise<void> {
    seletor(wrapper, testid).vm.$emit('update:modelValue', valor);
    await flushPromises();
}

/**
 * Abre uma aba da saida.
 *
 * A casca tambem usa `Tabs` (para empilhar os paineis no mobile), entao o
 * seletor certo e o `Tabs` de dentro - o ultimo que tem os gatilhos desta tool.
 */
async function abrir(wrapper: VueWrapper, table: string): Promise<void> {
    const paineis = wrapper
        .findAllComponents(Tabs)
        .filter(
            (component) =>
                component.element.querySelector(
                    '[data-test^="ddl-to-migration-tab-"]',
                ) !== null,
        )
        .at(-1);

    if (paineis === undefined) {
        throw new Error('as abas da saida nao estao na tela');
    }

    paineis.vm.$emit('update:modelValue', table);
    await flushPromises();
}

/** O carimbo do nome do arquivo (`YYYY_MM_DD_HHMMSS`), para comparar ordem. */
function carimbo(filename: string): string {
    return filename.slice(0, 17);
}

describe('DDL para migrations', () => {
    let clipboard: { writeText: ReturnType<typeof vi.fn> };

    beforeEach(() => {
        clipboard = { writeText: vi.fn(() => Promise.resolve()) };

        Object.defineProperty(navigator, 'clipboard', {
            value: clipboard,
            configurable: true,
        });
    });

    describe('estado inicial', () => {
        it('abre sem DDL, com o dialeto do MySQL visivel e sem saida', () => {
            const wrapper = montar();

            expect(
                wrapper
                    .get('[data-test="editor"]')
                    .attributes('data-placeholder'),
            ).toBe('VAZIO');
            expect(
                seletor(wrapper, 'ddl-to-migration-dialect').props(
                    'modelValue',
                ),
            ).toBe('mysql');
            expect(
                wrapper
                    .get('[data-test="ddl-to-migration-dialect"]')
                    .attributes('aria-label'),
            ).toBe('DIALETO');
            expect(
                wrapper.find('[data-test="ddl-to-migration-output"]').exists(),
            ).toBe(false);
            expect(
                wrapper.find('[data-test="ddl-to-migration-status"]').exists(),
            ).toBe(false);
        });

        it('rotula os dois paineis', () => {
            const wrapper = montar();

            expect(wrapper.text()).toContain('DDL');
            expect(wrapper.text()).toContain('MIGRATIONS');
        });

        it('desabilita o que precisa de migration', () => {
            const wrapper = montar();

            for (const rotulo of ['LIMPAR', 'COPIAR', 'BAIXAR']) {
                expect(desabilitado(wrapper, rotulo), rotulo).toBe(true);
            }
            expect(desabilitado(wrapper, 'ABRIR')).toBe(false);
            expect(desabilitado(wrapper, 'EXEMPLO')).toBe(false);
        });
    });

    describe('geracao', () => {
        it('gera uma aba por tabela, na ordem do DDL', async () => {
            const wrapper = montar();

            await clicar(wrapper, 'EXEMPLO');

            expect(abas(wrapper)).toEqual([
                'customers',
                'orders',
                'order_items',
            ]);
            expect(saida(wrapper)).toContain(
                "Schema::create('customers', function (Blueprint $table): void {",
            );
            expect(saida(wrapper)).toContain('$table->id();');
            expect(saida(wrapper)).toContain('$table->timestamps();');
            expect(arquivo(wrapper)).toMatch(
                /^\d{4}_\d{2}_\d{2}_\d{6}_create_customers_table\.php$/,
            );
        });

        it('conta tabelas, colunas e avisos no rodape', async () => {
            const wrapper = montar();

            await clicar(wrapper, 'EXEMPLO');

            expect(rodape(wrapper)).toContain('TABELAS:3');
            expect(rodape(wrapper)).toContain('COLUNAS:17');
        });

        it('poe o carimbo do nome na ordem topologica da FK', async () => {
            const wrapper = montar();

            // O filho vem primeiro no DDL: as abas seguem o documento, e a
            // data da migration segue a dependencia.
            await digitar(
                wrapper,
                `CREATE TABLE posts (
                    id INT PRIMARY KEY,
                    user_id INT NOT NULL,
                    CONSTRAINT posts_user_fk FOREIGN KEY (user_id) REFERENCES users (id)
                );
                CREATE TABLE users (id INT PRIMARY KEY);`,
            );

            expect(abas(wrapper)).toEqual(['posts', 'users']);

            await abrir(wrapper, 'posts');
            const posts = arquivo(wrapper);

            await abrir(wrapper, 'users');
            const users = arquivo(wrapper);

            expect(users).toContain('_create_users_table.php');
            expect(posts).toContain('_create_posts_table.php');
            expect(carimbo(users) < carimbo(posts)).toBe(true);
        });
    });

    describe('dialeto', () => {
        it('carrega o exemplo do dialeto escolhido', async () => {
            const wrapper = montar();

            await escolher(wrapper, 'ddl-to-migration-dialect', 'pgsql');
            await clicar(wrapper, 'EXEMPLO');

            expect(abas(wrapper)).toEqual(['users', 'posts']);
            expect(saida(wrapper)).toContain(
                "$table->timestampTz('created_at');",
            );

            await abrir(wrapper, 'posts');

            // O dump do pg separa a FK num ALTER TABLE: ela volta para a coluna,
            // e o `integer` do pg vira o inteiro sem sinal que o FK exige.
            expect(saida(wrapper)).toContain(
                "$table->unsignedInteger('user_id')->constrained()->cascadeOnDelete();",
            );
        });

        it('gera o exemplo de cada dialeto sem avisos', async () => {
            for (const dialeto of ['mysql', 'pgsql', 'sqlsrv', 'sqlite']) {
                const wrapper = montar();

                await escolher(wrapper, 'ddl-to-migration-dialect', dialeto);
                await clicar(wrapper, 'EXEMPLO');

                expect(
                    wrapper
                        .find('[data-test="ddl-to-migration-warnings"]')
                        .exists(),
                    dialeto,
                ).toBe(false);
                expect(abas(wrapper).length, dialeto).toBeGreaterThan(0);
            }
        });

        it('rele o mesmo texto quando o dialeto muda', async () => {
            const wrapper = montar();

            await digitar(
                wrapper,
                'CREATE TABLE users (id INTEGER PRIMARY KEY, payload UNSIGNED BIG INT);',
            );

            // O MySQL nao tem `UNSIGNED BIG INT`: a coluna vira TODO e aviso.
            expect(saida(wrapper)).toContain(
                '// TODO: tipo "UNSIGNED BIG INT" nao suportado',
            );

            // No SQLite, a afinidade do nome ainda diz o tipo.
            await escolher(wrapper, 'ddl-to-migration-dialect', 'sqlite');

            expect(saida(wrapper)).toContain(
                "$table->integer('payload')->nullable();",
            );
            expect(saida(wrapper)).not.toContain('TODO');
        });
    });

    describe('avisos', () => {
        it('gera o resto e lista o que ficou de fora', async () => {
            const wrapper = montar();

            await digitar(
                wrapper,
                `CREATE VIEW active_users AS SELECT 1;
                CREATE TABLE places (id INT PRIMARY KEY, shape GEOMETRY);`,
            );

            expect(
                wrapper.get('[data-test="ddl-to-migration-warnings"]').text(),
            ).toContain('AVISOS:2');
            expect(avisos(wrapper)).toEqual([
                'COMANDO:view',
                'TIPO:places:shape:GEOMETRY',
            ]);
            expect(saida(wrapper)).toContain(
                '// TODO: tipo "GEOMETRY" nao suportado',
            );
            expect(rodape(wrapper)).toContain('TABELAS:1');
            expect(rodape(wrapper)).toContain('AVISOS:2');
        });

        it('avisa quando nao ha CREATE TABLE nenhum', async () => {
            const wrapper = montar();

            await digitar(wrapper, 'CREATE VIEW active_users AS SELECT 1;');

            expect(estado(wrapper)).toBe('SEM_TABELAS');
            expect(avisos(wrapper)).toEqual(['COMANDO:view']);
            expect(
                wrapper.find('[data-test="ddl-to-migration-output"]').exists(),
            ).toBe(false);
        });
    });

    describe('entrada que nao parsa', () => {
        it('aponta a linha do CREATE TABLE que nao fecha', async () => {
            const wrapper = montar();

            await digitar(wrapper, 'CREATE TABLE users (\n    id INT');

            expect(rodape(wrapper)).toBe('LINHA:1:1:ILEGIVEL:users');
            expect(estado(wrapper)).toBe('LINHA:1:1:ILEGIVEL:users');
            expect(
                wrapper.get('[data-test="editor"]').attributes('data-error'),
            ).toBe('LINHA:1:1:ILEGIVEL:users');
            expect(
                wrapper
                    .get('[data-test="editor"]')
                    .attributes('data-error-position'),
            ).toBe('0');
        });

        it('mantem a ultima saida valida, marcada como defasada', async () => {
            const wrapper = montar();

            await digitar(wrapper, 'CREATE TABLE users (id INT PRIMARY KEY);');

            const valido = saida(wrapper);

            await digitar(wrapper, 'CREATE TABLE users (\n    id INT');

            expect(
                wrapper.find('[data-test="ddl-to-migration-stale"]').exists(),
            ).toBe(true);
            expect(
                wrapper.get('[data-test="ddl-to-migration-stale"]').text(),
            ).toBe('SAIDA_DEFASADA');
            expect(saida(wrapper)).toBe(valido);
            expect(rodape(wrapper)).toBe('LINHA:1:1:ILEGIVEL:users');
        });

        it('nao deixa a saida defasada depois de corrigir o DDL', async () => {
            const wrapper = montar();

            await digitar(wrapper, 'CREATE TABLE users (id INT PRIMARY KEY);');
            await digitar(wrapper, 'CREATE TABLE users (');
            await digitar(wrapper, 'CREATE TABLE notes (id INT PRIMARY KEY);');

            expect(
                wrapper.find('[data-test="ddl-to-migration-stale"]').exists(),
            ).toBe(false);
            expect(abas(wrapper)).toEqual(['notes']);
        });

        it('nao gera o que passa do limite', async () => {
            const wrapper = montar(10);

            await digitar(wrapper, 'CREATE TABLE users (id INT);');

            expect(estado(wrapper)).toContain('GRANDE:');
            expect(
                wrapper.find('[data-test="ddl-to-migration-output"]').exists(),
            ).toBe(false);
        });

        it('limpa a tela e esquece a ultima saida valida', async () => {
            const wrapper = montar();

            await digitar(wrapper, 'CREATE TABLE users (id INT PRIMARY KEY);');
            await clicar(wrapper, 'LIMPAR');

            expect(abas(wrapper)).toEqual([]);
            expect(
                wrapper.find('[data-test="ddl-to-migration-status"]').exists(),
            ).toBe(false);
            expect(desabilitado(wrapper, 'COPIAR')).toBe(true);
        });
    });

    describe('abas, copiar e baixar', () => {
        it('troca de aba sem perder o DDL', async () => {
            const wrapper = montar();

            await clicar(wrapper, 'EXEMPLO');
            await abrir(wrapper, 'orders');

            expect(saida(wrapper)).toContain(
                "Schema::create('orders', function (Blueprint $table): void {",
            );
            expect(arquivo(wrapper)).toContain('_create_orders_table.php');
            expect(wrapper.get('[data-test="editor"]').text()).toContain(
                'CREATE TABLE `customers`',
            );
        });

        it('copia a aba aberta e confirma no rodape', async () => {
            const wrapper = montar();

            await clicar(wrapper, 'EXEMPLO');
            await abrir(wrapper, 'orders');
            await clicar(wrapper, 'COPIAR');

            expect(clipboard.writeText).toHaveBeenCalledWith(saida(wrapper));
            expect(rodape(wrapper)).toBe('COPIADO');
        });

        it('baixa a aba aberta com o nome do arquivo da migration', async () => {
            const baixados: string[] = [];

            Object.defineProperty(URL, 'createObjectURL', {
                value: vi.fn((_blob: Blob) => 'blob:teste'),
                configurable: true,
            });
            Object.defineProperty(URL, 'revokeObjectURL', {
                value: vi.fn(),
                configurable: true,
            });
            vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(
                function (this: HTMLAnchorElement) {
                    baixados.push(this.download);
                },
            );

            const wrapper = montar();

            await clicar(wrapper, 'EXEMPLO');
            await abrir(wrapper, 'orders');
            await clicar(wrapper, 'BAIXAR');

            expect(baixados).toHaveLength(1);
            expect(baixados[0]).toMatch(
                /^\d{4}_\d{2}_\d{2}_\d{6}_create_orders_table\.php$/,
            );
        });
    });

    describe('arquivo', () => {
        it('gera as migrations do arquivo solto', async () => {
            const wrapper = montar();

            await wrapper
                .get('[data-test="ddl-to-migration-dropzone"]')
                .trigger('drop', {
                    dataTransfer: {
                        files: [
                            new File(
                                ['CREATE TABLE notes (id INT PRIMARY KEY);'],
                                'schema.sql',
                                { type: 'application/sql' },
                            ),
                        ],
                    },
                });

            const inicio = Date.now();

            while (Date.now() - inicio < 2000) {
                await flushPromises();

                if (
                    wrapper
                        .find('[data-test="ddl-to-migration-output"]')
                        .exists()
                ) {
                    break;
                }

                await new Promise((resolve) => window.setTimeout(resolve, 20));
            }

            expect(abas(wrapper)).toEqual(['notes']);
            expect(saida(wrapper)).toContain("Schema::create('notes'");
        });

        it('recusa arquivo de outro tipo', async () => {
            const wrapper = montar();

            await wrapper
                .get('[data-test="ddl-to-migration-dropzone"]')
                .trigger('drop', {
                    dataTransfer: {
                        files: [
                            new File(['oi'], 'nota.csv', { type: 'text/csv' }),
                        ],
                    },
                });

            expect(rodape(wrapper)).toBe('TIPO_NAO_ACEITO');
        });
    });
});
