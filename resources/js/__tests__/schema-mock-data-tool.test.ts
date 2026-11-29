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
import Tool from '@/tools/schema-mock-data/Tool.vue';

/**
 * A tela do schema para dados de demonstracao: o DDL a esquerda, as factories
 * e o seeder a direita, a semente e as linhas no painel de entrada.
 *
 * O motor tem testes proprios (`mock-generate`); aqui o que se cobra e o que a
 * **tela** faz: os dois numeros e a validacao deles, as abas na ordem do DDL
 * com o seeder no fim, o determinismo repetido pela propria tela, os avisos, o
 * erro com linha, a saida defasada e as acoes.
 *
 * No jsdom nao existe `Worker`, entao o lote roda na thread principal: e o
 * mesmo caminho da queda no navegador.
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
        'schema-mock-data': {
            dialect: 'DIALETO',
            dialects: {
                mysql: 'MYSQL',
                pgsql: 'POSTGRESQL',
                sqlsrv: 'SQLSERVER',
                sqlite: 'SQLITE',
            },
            file_types: 'DDL',
            panes: { input: 'DDL', output: 'FACTORIES' },
            controls: {
                seed: 'SEMENTE',
                rows: 'LINHAS_POR_TABELA',
                seed_error: 'SEMENTE_INVALIDA:{min}:{max}',
                rows_error: 'LINHAS_INVALIDAS:{min}:{max}',
            },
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
                'fk-external': 'FK_EXTERNA:{table}:{column}:{detail}',
                'fk-unmapped': 'FK_SEM_MAPA:{table}:{column}:{detail}',
                'fk-cycle': 'CICLO:{detail}',
                'singular-uncertain': 'SINGULAR:{table}:{detail}',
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
                rows: 'LINHAS:{count}',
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

function aba(
    wrapper: VueWrapper,
    filename: string,
): Omit<DOMWrapper<Element>, 'exists'> {
    return wrapper.get(`[data-test="schema-mock-data-tab-${filename}"]`);
}

function abas(wrapper: VueWrapper): string[] {
    return wrapper
        .findAll('[data-test^="schema-mock-data-tab-"]')
        .map((node) => node.text());
}

function saida(wrapper: VueWrapper): string {
    return wrapper.get('[data-test="schema-mock-data-output"]').text();
}

function arquivo(wrapper: VueWrapper): string {
    return wrapper.get('[data-test="schema-mock-data-filename"]').text();
}

function estado(wrapper: VueWrapper): string {
    const node = wrapper.find('[data-test="schema-mock-data-state"]');

    return node.exists() ? node.text() : '';
}

function avisos(wrapper: VueWrapper): string[] {
    return wrapper
        .findAll('[data-test="schema-mock-data-warning"]')
        .map((node) => node.text());
}

function rodape(wrapper: VueWrapper): string {
    const node = wrapper.find('[data-test="schema-mock-data-status"]');

    return node.exists() ? node.text().replace(/\s+/g, ' ') : '';
}

function controle(wrapper: VueWrapper, testid: string): HTMLInputElement {
    return wrapper.get(`[data-test="${testid}"]`).element as HTMLInputElement;
}

function erroDoControle(wrapper: VueWrapper): string {
    const node = wrapper.find('[data-test="schema-mock-data-controls-error"]');

    return node.exists() ? node.text() : '';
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

async function numero(
    wrapper: VueWrapper,
    testid: string,
    value: string,
): Promise<void> {
    await wrapper.get(`[data-test="${testid}"]`).setValue(value);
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
async function abrir(wrapper: VueWrapper, filename: string): Promise<void> {
    const paineis = wrapper
        .findAllComponents(Tabs)
        .filter(
            (component) =>
                component.element.querySelector(
                    '[data-test^="schema-mock-data-tab-"]',
                ) !== null,
        )
        .at(-1);

    if (paineis === undefined) {
        throw new Error('as abas da saida nao estao na tela');
    }

    paineis.vm.$emit('update:modelValue', filename);
    await flushPromises();
}

describe('Schema para dados de demonstracao', () => {
    let clipboard: { writeText: ReturnType<typeof vi.fn> };

    beforeEach(() => {
        clipboard = { writeText: vi.fn(() => Promise.resolve()) };

        Object.defineProperty(navigator, 'clipboard', {
            value: clipboard,
            configurable: true,
        });
    });

    describe('estado inicial', () => {
        it('abre com a semente 42, dez linhas e sem saida', () => {
            const wrapper = montar();

            expect(controle(wrapper, 'schema-mock-data-seed').value).toBe('42');
            expect(controle(wrapper, 'schema-mock-data-rows').value).toBe('10');
            expect(
                seletor(wrapper, 'schema-mock-data-dialect').props(
                    'modelValue',
                ),
            ).toBe('mysql');
            expect(
                wrapper
                    .get('[data-test="schema-mock-data-dialect"]')
                    .attributes('aria-label'),
            ).toBe('DIALETO');
            expect(
                wrapper.find('[data-test="schema-mock-data-output"]').exists(),
            ).toBe(false);
            expect(
                wrapper.find('[data-test="schema-mock-data-status"]').exists(),
            ).toBe(false);
        });

        it('rotula os dois paineis e os controles', () => {
            const wrapper = montar();

            expect(wrapper.text()).toContain('DDL');
            expect(wrapper.text()).toContain('FACTORIES');
            expect(wrapper.text()).toContain('SEMENTE');
            expect(wrapper.text()).toContain('LINHAS_POR_TABELA');
        });

        it('desabilita o que precisa de arquivo gerado', () => {
            const wrapper = montar();

            for (const rotulo of ['LIMPAR', 'COPIAR', 'BAIXAR']) {
                expect(desabilitado(wrapper, rotulo), rotulo).toBe(true);
            }
            expect(desabilitado(wrapper, 'ABRIR')).toBe(false);
            expect(desabilitado(wrapper, 'EXEMPLO')).toBe(false);
        });
    });

    describe('geracao', () => {
        it('gera uma factory por tabela e o seeder na ultima aba', async () => {
            const wrapper = montar();

            await clicar(wrapper, 'EXEMPLO');

            expect(abas(wrapper)).toEqual([
                'CustomerFactory.php',
                'OrderFactory.php',
                'OrderItemFactory.php',
                'DemoSeeder.php',
            ]);
            expect(saida(wrapper)).toContain(
                'class CustomerFactory extends Factory',
            );
            expect(arquivo(wrapper)).toBe('CustomerFactory.php');

            await abrir(wrapper, 'DemoSeeder.php');

            expect(saida(wrapper)).toContain(
                "DB::table('customers')->insert([",
            );
        });

        it('conta tabelas, colunas, linhas e avisos no rodape', async () => {
            const wrapper = montar();

            await clicar(wrapper, 'EXEMPLO');

            expect(rodape(wrapper)).toContain('TABELAS:3');
            expect(rodape(wrapper)).toContain('COLUNAS:17');
            expect(rodape(wrapper)).toContain('LINHAS:30');
        });

        it('poe os inserts do seeder na ordem topologica da FK', async () => {
            const wrapper = montar();

            // O filho vem primeiro no DDL: as abas seguem o documento, e os
            // inserts seguem a dependencia.
            await digitar(
                wrapper,
                `CREATE TABLE posts (
                    id INT PRIMARY KEY,
                    user_id INT NOT NULL,
                    CONSTRAINT posts_user_fk FOREIGN KEY (user_id) REFERENCES users (id)
                );
                CREATE TABLE users (id INT PRIMARY KEY);`,
            );

            expect(abas(wrapper)).toEqual([
                'PostFactory.php',
                'UserFactory.php',
                'DemoSeeder.php',
            ]);

            await abrir(wrapper, 'DemoSeeder.php');

            const code = saida(wrapper);

            expect(code.indexOf("DB::table('users')")).toBeLessThan(
                code.indexOf("DB::table('posts')"),
            );
        });

        it('regete a mesma saida com a mesma semente e muda com outra', async () => {
            const wrapper = montar();

            await clicar(wrapper, 'EXEMPLO');
            await abrir(wrapper, 'DemoSeeder.php');

            const original = saida(wrapper);

            await numero(wrapper, 'schema-mock-data-seed', '7');

            const outra = saida(wrapper);

            expect(outra).not.toBe(original);

            await numero(wrapper, 'schema-mock-data-seed', '42');

            expect(saida(wrapper)).toBe(original);
        });

        it('muda a quantidade de linhas geradas', async () => {
            const wrapper = montar();

            await digitar(wrapper, 'CREATE TABLE notes (id INT PRIMARY KEY);');

            expect(rodape(wrapper)).toContain('LINHAS:10');

            await numero(wrapper, 'schema-mock-data-rows', '3');

            expect(rodape(wrapper)).toContain('LINHAS:3');

            await abrir(wrapper, 'DemoSeeder.php');

            const code = saida(wrapper);

            expect(code.match(/\['id' => \d+\],/g) ?? []).toHaveLength(3);
        });
    });

    describe('controles', () => {
        it('recusa a semente fora da faixa e mantem a saida', async () => {
            const wrapper = montar();

            await clicar(wrapper, 'EXEMPLO');

            const gerado = saida(wrapper);

            await numero(wrapper, 'schema-mock-data-seed', '1000000000');

            expect(erroDoControle(wrapper)).toBe(
                'SEMENTE_INVALIDA:0:999999999',
            );
            expect(rodape(wrapper)).toBe('SEMENTE_INVALIDA:0:999999999');
            expect(saida(wrapper)).toBe(gerado);
            expect(
                controle(wrapper, 'schema-mock-data-seed').getAttribute(
                    'aria-invalid',
                ),
            ).toBe('true');
        });

        it('recusa linhas fora da faixa', async () => {
            const wrapper = montar();

            await digitar(wrapper, 'CREATE TABLE notes (id INT PRIMARY KEY);');
            await numero(wrapper, 'schema-mock-data-rows', '201');

            expect(erroDoControle(wrapper)).toBe('LINHAS_INVALIDAS:1:200');
            expect(rodape(wrapper)).toBe('LINHAS_INVALIDAS:1:200');

            await numero(wrapper, 'schema-mock-data-rows', '0');

            expect(erroDoControle(wrapper)).toBe('LINHAS_INVALIDAS:1:200');

            await numero(wrapper, 'schema-mock-data-rows', '5');

            expect(erroDoControle(wrapper)).toBe('');
            expect(rodape(wrapper)).toContain('LINHAS:5');
        });
    });

    describe('dialeto', () => {
        it('carrega o exemplo do dialeto escolhido', async () => {
            const wrapper = montar();

            await escolher(wrapper, 'schema-mock-data-dialect', 'pgsql');
            await clicar(wrapper, 'EXEMPLO');

            expect(abas(wrapper)).toEqual([
                'UserFactory.php',
                'PostFactory.php',
                'DemoSeeder.php',
            ]);

            await abrir(wrapper, 'PostFactory.php');

            expect(saida(wrapper)).toContain("'user_id' => User::factory(),");
        });

        it('gera o exemplo de cada dialeto sem avisos', async () => {
            for (const dialeto of ['mysql', 'pgsql', 'sqlsrv', 'sqlite']) {
                const wrapper = montar();

                await escolher(wrapper, 'schema-mock-data-dialect', dialeto);
                await clicar(wrapper, 'EXEMPLO');

                expect(
                    wrapper
                        .find('[data-test="schema-mock-data-warnings"]')
                        .exists(),
                    dialeto,
                ).toBe(false);
                expect(abas(wrapper).length, dialeto).toBeGreaterThan(1);
            }
        });
    });

    describe('avisos', () => {
        it('avisa o tipo sem emissor uma vez e deixa a coluna de fora', async () => {
            const wrapper = montar();

            await digitar(
                wrapper,
                'CREATE TABLE places (id INT PRIMARY KEY, shape GEOMETRY);',
            );

            expect(avisos(wrapper)).toEqual(['TIPO:places:shape:GEOMETRY']);
            expect(saida(wrapper)).toContain(
                '// TODO: tipo "GEOMETRY" nao suportado',
            );

            await abrir(wrapper, 'DemoSeeder.php');

            expect(saida(wrapper)).not.toContain('shape');
        });

        it('avisa o ciclo de FK e mantem a ordem do documento', async () => {
            const wrapper = montar();

            await digitar(
                wrapper,
                `CREATE TABLE teams (
                    id INT PRIMARY KEY,
                    lead_id INT NOT NULL,
                    CONSTRAINT teams_lead_fk FOREIGN KEY (lead_id) REFERENCES users (id)
                );
                CREATE TABLE users (
                    id INT PRIMARY KEY,
                    team_id INT NOT NULL,
                    CONSTRAINT users_team_fk FOREIGN KEY (team_id) REFERENCES teams (id)
                );`,
            );

            expect(abas(wrapper)).toEqual([
                'TeamFactory.php',
                'UserFactory.php',
                'DemoSeeder.php',
            ]);
            expect(
                avisos(wrapper).some((aviso) => aviso.startsWith('CICLO:')),
            ).toBe(true);
        });

        it('avisa a FK de tabela de fora do DDL', async () => {
            const wrapper = montar();

            await digitar(
                wrapper,
                `CREATE TABLE notes (
                    id INT PRIMARY KEY,
                    owner_id INT NOT NULL,
                    CONSTRAINT notes_owner_fk FOREIGN KEY (owner_id) REFERENCES accounts (id)
                );`,
            );

            expect(avisos(wrapper)).toContain(
                'FK_FORA:notes:owner_id:accounts',
            );
            expect(avisos(wrapper)).toContain(
                'FK_SEM_MAPA:notes:owner_id:accounts',
            );

            await abrir(wrapper, 'DemoSeeder.php');

            expect(saida(wrapper)).toContain("'owner_id' => 1]");
        });

        it('avisa quando nao ha CREATE TABLE nenhum', async () => {
            const wrapper = montar();

            await digitar(wrapper, 'CREATE VIEW active_users AS SELECT 1;');

            expect(estado(wrapper)).toBe('SEM_TABELAS');
            expect(avisos(wrapper)).toEqual(['COMANDO:view']);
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
                wrapper.get('[data-test="schema-mock-data-stale"]').text(),
            ).toBe('SAIDA_DEFASADA');
            expect(saida(wrapper)).toBe(valido);
            expect(rodape(wrapper)).toBe('LINHA:1:1:ILEGIVEL:users');
        });

        it('nao gera o que passa do limite', async () => {
            const wrapper = montar(10);

            await digitar(wrapper, 'CREATE TABLE users (id INT);');

            expect(estado(wrapper)).toContain('GRANDE:');
            expect(
                wrapper.find('[data-test="schema-mock-data-output"]').exists(),
            ).toBe(false);
        });

        it('limpa a tela e esquece a ultima saida valida', async () => {
            const wrapper = montar();

            await digitar(wrapper, 'CREATE TABLE users (id INT PRIMARY KEY);');
            await clicar(wrapper, 'LIMPAR');

            expect(abas(wrapper)).toEqual([]);
            expect(
                wrapper.find('[data-test="schema-mock-data-status"]').exists(),
            ).toBe(false);
            expect(desabilitado(wrapper, 'COPIAR')).toBe(true);
        });
    });

    describe('abas, copiar e baixar', () => {
        it('troca de aba sem perder o DDL', async () => {
            const wrapper = montar();

            await clicar(wrapper, 'EXEMPLO');
            await abrir(wrapper, 'OrderFactory.php');

            expect(
                aba(wrapper, 'OrderFactory.php').attributes('data-state'),
            ).toBe('active');
            expect(arquivo(wrapper)).toBe('OrderFactory.php');
            expect(wrapper.get('[data-test="editor"]').text()).toContain(
                'CREATE TABLE `customers`',
            );
        });

        it('copia a aba aberta e confirma no rodape', async () => {
            const wrapper = montar();

            await clicar(wrapper, 'EXEMPLO');
            await abrir(wrapper, 'DemoSeeder.php');
            await clicar(wrapper, 'COPIAR');

            expect(clipboard.writeText).toHaveBeenCalledWith(saida(wrapper));
            expect(rodape(wrapper)).toBe('COPIADO');
        });

        it('baixa a aba aberta com o nome do arquivo', async () => {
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
            await abrir(wrapper, 'OrderFactory.php');
            await clicar(wrapper, 'BAIXAR');

            expect(baixados).toEqual(['OrderFactory.php']);
        });
    });

    describe('arquivo', () => {
        it('gera as factories do arquivo solto', async () => {
            const wrapper = montar();

            await wrapper
                .get('[data-test="schema-mock-data-dropzone"]')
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
                        .find('[data-test="schema-mock-data-output"]')
                        .exists()
                ) {
                    break;
                }

                await new Promise((resolve) => window.setTimeout(resolve, 20));
            }

            expect(abas(wrapper)).toEqual([
                'NoteFactory.php',
                'DemoSeeder.php',
            ]);
            expect(saida(wrapper)).toContain(
                'class NoteFactory extends Factory',
            );
        });

        it('recusa arquivo de outro tipo', async () => {
            const wrapper = montar();

            await wrapper
                .get('[data-test="schema-mock-data-dropzone"]')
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
