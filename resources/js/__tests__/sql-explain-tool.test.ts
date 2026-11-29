import {
    flushPromises,
    mount,
    type DOMWrapper,
    type VueWrapper,
} from '@vue/test-utils';
import { defineComponent, h, type PropType } from 'vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Select } from '@/components/ui/select';
import { applyTranslations, createI18nInstance } from '@/lib/i18n';
import Tool from '@/tools/sql-explain/Tool.vue';

/**
 * A tela do leitor de planos: o plano a esquerda, a leitura a direita.
 *
 * O motor tem testes proprios (`explain-*`); aqui o que se cobra e o que a
 * **tela** faz: o exemplo de cada dialeto, o formato lido pelo conteudo, os
 * achados traduzidos, o erro de plano nao reconhecido, a saida defasada, o
 * copiar do relatorio e o arquivo solto.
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
        'sql-explain': {
            dialect: 'DIALETO',
            dialects: {
                mysql: 'MYSQL',
                pgsql: 'POSTGRESQL',
                sqlsrv: 'SQLSERVER',
                sqlite: 'SQLITE',
            },
            formats: { text: 'TEXTO', json: 'JSON', xml: 'XML' },
            file_types: 'PLANO',
            panes: { input: 'PLANO', output: 'LEITURA' },
            actions: { copy_report: 'COPIAR_RELATORIO' },
            summary: 'RESUMO:{dialect}:{format}:{nodes}:{findings}',
            findings_title: 'ACHADOS:{count}',
            findings: {
                'full-scan': 'VARREDURA',
                target: 'TABELA:{target}',
                available: 'INDICE:{available}',
                sort: 'ORDENACAO',
                temporary: 'TEMPORARIA',
                materialization: 'MATERIALIZACAO',
                'plan-warning': 'AVISO',
                detail: 'DETALHE:{detail}',
                none: 'NENHUM_ACHADO',
            },
            errors: { 'unrecognized-plan': 'NAO_RECONHECI:{dialect}' },
            stats: {
                nodes: 'NOS:{count}',
                findings: 'ACHADOS:{count}',
            },
            report: {
                title: 'RELATORIO:{dialect}:{format}',
                nodes: 'NOS',
                findings: 'ACHADOS',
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
                },
                props.modelValue,
            );
    },
});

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

function estado(wrapper: VueWrapper): string {
    const node = wrapper.find('[data-test="sql-explain-state"]');

    return node.exists() ? node.text() : '';
}

function rodape(wrapper: VueWrapper): string {
    const node = wrapper.find('[data-test="sql-explain-status"]');

    return node.exists() ? node.text().replace(/\s+/g, ' ') : '';
}

function resumo(wrapper: VueWrapper): string {
    const node = wrapper.find('[data-test="sql-explain-summary"]');

    return node.exists() ? node.text().replace(/\s+/g, ' ') : '';
}

function operacoes(wrapper: VueWrapper): string[] {
    return wrapper
        .findAll('[data-test="sql-explain-node-operation"]')
        .map((node) => node.text());
}

function achados(wrapper: VueWrapper): string[] {
    return wrapper
        .findAll('[data-test="sql-explain-finding"]')
        .map((node) => node.text().replace(/\s+/g, ' '));
}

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

async function esperarLeitura(): Promise<void> {
    await new Promise((resolve) => window.setTimeout(resolve, ESPERA));
    await flushPromises();
}

async function digitar(wrapper: VueWrapper, value: string): Promise<void> {
    wrapper
        .findComponent({ name: 'CodeEditor' })
        .vm.$emit('update:modelValue', value);

    await esperarLeitura();
}

async function clicar(wrapper: VueWrapper, rotulo: string): Promise<void> {
    await botao(wrapper, rotulo).trigger('click');
    await flushPromises();
}

describe('Leitor de plano de execucao', () => {
    let clipboard: { writeText: ReturnType<typeof vi.fn> };

    beforeEach(() => {
        clipboard = { writeText: vi.fn(() => Promise.resolve()) };

        Object.defineProperty(navigator, 'clipboard', {
            value: clipboard,
            configurable: true,
        });
    });

    describe('estado inicial', () => {
        it('abre no MySQL, sem saida', () => {
            const wrapper = montar();

            expect(
                seletor(wrapper, 'sql-explain-dialect').props('modelValue'),
            ).toBe('mysql');
            expect(
                wrapper
                    .get('[data-test="sql-explain-dialect"]')
                    .attributes('aria-label'),
            ).toBe('DIALETO');
            expect(
                wrapper.find('[data-test="sql-explain-summary"]').exists(),
            ).toBe(false);
            expect(
                wrapper.find('[data-test="sql-explain-status"]').exists(),
            ).toBe(false);
        });

        it('rotula os paineis', () => {
            const wrapper = montar();

            expect(wrapper.text()).toContain('PLANO');
            expect(wrapper.text()).toContain('LEITURA');
        });
    });

    describe('exemplo por dialeto', () => {
        it('le o texto do MySQL e mostra os achados traduzidos', async () => {
            const wrapper = montar();

            await clicar(wrapper, 'EXEMPLO');

            expect(resumo(wrapper)).toBe('RESUMO:MYSQL:TEXTO:2:2');
            expect(operacoes(wrapper)).toEqual(['SIMPLE', 'SIMPLE']);
            expect(achados(wrapper)).toEqual([
                'VARREDURA TABELA:users INDICE:PRIMARY',
                'ORDENACAO',
            ]);
            expect(rodape(wrapper)).toBe('NOS:2 · ACHADOS:2');
        });

        it('le o texto do SQLite com a tabela temporaria', async () => {
            const wrapper = montar();

            await escolher(wrapper, 'sql-explain-dialect', 'sqlite');
            await clicar(wrapper, 'EXEMPLO');

            expect(resumo(wrapper)).toBe('RESUMO:SQLITE:TEXTO:3:2');
            expect(operacoes(wrapper)).toEqual([
                'SCAN',
                'SEARCH',
                'USE TEMP B-TREE',
            ]);
            expect(achados(wrapper)).toContain('VARREDURA TABELA:users');
            expect(achados(wrapper)).toContain('TEMPORARIA');
        });

        it('le o texto do PostgreSQL com a arvore', async () => {
            const wrapper = montar();

            await escolher(wrapper, 'sql-explain-dialect', 'pgsql');
            await clicar(wrapper, 'EXEMPLO');

            expect(resumo(wrapper)).toBe('RESUMO:POSTGRESQL:TEXTO:3:1');
            expect(operacoes(wrapper)).toEqual([
                'Nested Loop',
                'Seq Scan',
                'Index Scan',
            ]);
            expect(wrapper.text()).toContain('Filter: (active = true)');
            expect(achados(wrapper)).toEqual(['VARREDURA TABELA:users']);
        });

        it('le o XML do SQL Server com o aviso do no', async () => {
            const wrapper = montar();

            await escolher(wrapper, 'sql-explain-dialect', 'sqlsrv');
            await clicar(wrapper, 'EXEMPLO');

            expect(resumo(wrapper)).toBe('RESUMO:SQLSERVER:XML:3:1');
            expect(operacoes(wrapper)).toEqual([
                'Nested Loops',
                'Clustered Index Scan',
                'Index Seek',
            ]);
            expect(wrapper.text()).toContain('Logical: Inner Join');
            expect(achados(wrapper)).toEqual(['VARREDURA TABELA:users']);
        });

        it('le o JSON do MySQL digitado', async () => {
            const wrapper = montar();
            const json = JSON.stringify({
                query_block: {
                    nested_loop: [
                        {
                            table: {
                                table_name: 'users',
                                access_type: 'ALL',
                                possible_keys: ['PRIMARY'],
                                rows_examined_per_scan: 10,
                            },
                        },
                        {
                            table: {
                                table_name: 'orders',
                                access_type: 'ref',
                                key: 'idx_user',
                                rows_examined_per_scan: 2,
                            },
                        },
                    ],
                },
            });

            await digitar(wrapper, json);

            expect(resumo(wrapper)).toBe('RESUMO:MYSQL:JSON:3:1');
            expect(operacoes(wrapper)).toEqual(['Nested Loop', 'ALL', 'ref']);
            expect(achados(wrapper)).toEqual([
                'VARREDURA TABELA:users INDICE:PRIMARY',
            ]);
        });
    });

    describe('plano nao reconhecido', () => {
        it('mostra o erro traduzido sem saida', async () => {
            const wrapper = montar();

            await digitar(wrapper, 'nada disso');

            expect(estado(wrapper)).toBe('NAO_RECONHECI:MYSQL');
            expect(rodape(wrapper)).toBe('NAO_RECONHECI:MYSQL');
            expect(operacoes(wrapper)).toEqual([]);
        });

        it('recusa o formato que o dialeto nao produz', async () => {
            const wrapper = montar();

            await escolher(wrapper, 'sql-explain-dialect', 'sqlsrv');
            await clicar(wrapper, 'EXEMPLO');
            await escolher(wrapper, 'sql-explain-dialect', 'sqlite');

            expect(rodape(wrapper)).toBe('NAO_RECONHECI:SQLITE');
            expect(
                wrapper.find('[data-test="sql-explain-stale"]').exists(),
            ).toBe(true);
        });

        it('mantem a saida anterior com o aviso de defasagem', async () => {
            const wrapper = montar();

            await clicar(wrapper, 'EXEMPLO');
            await digitar(wrapper, 'nada disso');

            expect(
                wrapper.find('[data-test="sql-explain-stale"]').exists(),
            ).toBe(true);
            expect(operacoes(wrapper)).toHaveLength(2);
            expect(rodape(wrapper)).toBe('NAO_RECONHECI:MYSQL');
        });
    });

    describe('sem achados', () => {
        it('diz que nao ha achado estrutural', async () => {
            const wrapper = montar();

            await digitar(
                wrapper,
                String.raw`+----+-------------+--------+------+------+---------+------+------+----------+-------+
| id | select_type | table  | type | key  | key_len | ref  | rows | filtered | Extra |
+----+-------------+--------+------+------+---------+------+------+----------+-------+
|  1 | SIMPLE      | orders | ref  | idx  | 8       | u.id |    2 |   100.00 | NULL  |
+----+-------------+--------+------+------+---------+------+------+----------+-------+`,
            );

            expect(
                wrapper.get('[data-test="sql-explain-findings-empty"]').text(),
            ).toBe('NENHUM_ACHADO');
        });
    });

    describe('copiar o relatorio', () => {
        it('copia o relatorio da tela e confirma no rodape', async () => {
            const wrapper = montar();

            await clicar(wrapper, 'EXEMPLO');
            await clicar(wrapper, 'COPIAR_RELATORIO');

            const copiado = clipboard.writeText.mock.calls[0]?.[0] as string;

            expect(copiado).toContain('RELATORIO:MYSQL:TEXTO');
            expect(copiado).toContain('NOS:');
            expect(copiado).toContain('- SIMPLE [users] ALL rows=50');
            expect(copiado).toContain('ACHADOS:');
            expect(copiado).toContain(
                '- VARREDURA TABELA:users INDICE:PRIMARY',
            );
            expect(copiado).toContain('- ORDENACAO');
            expect(rodape(wrapper)).toBe('COPIADO');
        });
    });

    describe('limpar e limite', () => {
        it('limpa o plano e a saida', async () => {
            const wrapper = montar();

            await clicar(wrapper, 'EXEMPLO');
            await clicar(wrapper, 'LIMPAR');

            expect(wrapper.get('[data-test="editor"]').text()).toBe('');
            expect(
                wrapper.find('[data-test="sql-explain-summary"]').exists(),
            ).toBe(false);
            expect(
                wrapper.find('[data-test="sql-explain-status"]').exists(),
            ).toBe(false);
        });

        it('recusa o plano acima do limite', async () => {
            const wrapper = montar(10);

            await digitar(wrapper, 'SELECT * FROM users');

            expect(estado(wrapper)).toContain('GRANDE:');
            expect(rodape(wrapper)).toContain('GRANDE:');
        });
    });

    describe('arquivo', () => {
        it('le o plano do arquivo solto', async () => {
            const wrapper = montar();
            const json = JSON.stringify({
                query_block: {
                    table: { table_name: 'users', access_type: 'ALL' },
                },
            });

            await wrapper
                .get('[data-test="sql-explain-dropzone"]')
                .trigger('drop', {
                    dataTransfer: {
                        files: [
                            new File([json], 'plano.json', {
                                type: 'application/json',
                            }),
                        ],
                    },
                });

            const inicio = Date.now();

            while (Date.now() - inicio < 2000) {
                await flushPromises();

                if (
                    wrapper.find('[data-test="sql-explain-summary"]').exists()
                ) {
                    break;
                }

                await new Promise((resolve) => window.setTimeout(resolve, 20));
            }

            expect(resumo(wrapper)).toBe('RESUMO:MYSQL:JSON:1:1');
            expect(operacoes(wrapper)).toEqual(['ALL']);
        });

        it('recusa arquivo de outro tipo', async () => {
            const wrapper = montar();

            await wrapper
                .get('[data-test="sql-explain-dropzone"]')
                .trigger('drop', {
                    dataTransfer: {
                        files: [
                            new File(['oi'], 'imagem.png', {
                                type: 'image/png',
                            }),
                        ],
                    },
                });

            expect(rodape(wrapper)).toBe('TIPO_NAO_ACEITO');
        });
    });
});
