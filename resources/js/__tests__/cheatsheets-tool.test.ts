import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import { applyTranslations, createI18nInstance } from '@/lib/i18n';
import Tool from '@/tools/cheatsheets/Tool.vue';
import type { CheatGroup } from '@/tools/cheatsheets/lib/types';

/**
 * O hub do cheatsheet (F4, ADR-183).
 *
 * Sem consulta, a porta de entrada sao os cards dos cinco grupos; com
 * consulta, os itens de todos os grupos com a etiqueta da origem e o link para
 * a ancora. Tudo roda no navegador sobre a prop `groups`: o teste falha se a
 * tela tentar pedir alguma coisa ao servidor.
 *
 * As traducoes sao marcadores, inclusive com os parametros (`RESULTADOS:{count}`):
 * se um parametro nao chegar, o texto mostra onde.
 */

vi.mock('@inertiajs/vue3', () => ({
    usePage: () => ({ props: { localeSlug: 'pt-br' } }),
    router: { visit: vi.fn() },
    Link: defineComponent({
        name: 'InertiaLink',
        props: { href: { type: String, default: '' } },
        render() {
            return h(
                'a',
                { href: this.href, class: this.$attrs.class },
                this.$slots.default?.(),
            );
        },
    }),
}));

const traducoes = {
    tools: {
        ui: {
            actions: {
                copied: 'COPIADO',
                copy_manual: 'COPIE_NA_MAO',
            },
        },
        cheatsheets: {
            name: 'Cheatsheets',
            hub: {
                search_label: 'BUSCA',
                search_placeholder: 'BUSCAR_TUDO',
                results: 'RESULTADOS:{count}',
                empty: 'VAZIO:{query}',
                clear: 'LIMPAR',
                browse: 'NAVEGAR_POR_GRUPO',
                open: 'ABRIR:{group}',
                count: 'CONTAGEM:{count}',
            },
            item: {
                copy: 'COPIAR:{title}',
                copy_done: 'COPIADO_ITEM',
                note: 'ATENCAO',
            },
        },
    },
};

const groups: CheatGroup[] = [
    {
        id: 'git',
        title: 'Git',
        description: 'DESC_GIT',
        items: [
            {
                id: 'git-rebase',
                title: 'Reescrever a base',
                description: 'DESC_REBASE',
                keywords: 'rebase',
                snippet: 'git rebase main',
            },
            {
                id: 'git-status',
                title: 'Ver o estado',
                description: 'DESC_STATUS',
                keywords: 'status',
                snippet: 'git status',
            },
        ],
    },
    {
        id: 'sql',
        title: 'SQL',
        description: 'DESC_SQL',
        items: [
            {
                id: 'sql-select',
                title: 'Selecionar linhas',
                description: 'DESC_SELECT',
                keywords: 'consulta',
                snippet: 'SELECT 1;',
            },
        ],
    },
];

function montar(): VueWrapper {
    const i18n = createI18nInstance();

    applyTranslations(i18n, { locale: 'pt_BR', translations: traducoes });

    return mount(Tool, {
        props: { groups },
        global: { plugins: [i18n] },
    });
}

async function buscar(wrapper: VueWrapper, valor: string): Promise<void> {
    await wrapper.get('[data-test="cheatsheets-hub-search"]').setValue(valor);
}

describe('Cheatsheets (hub)', () => {
    let clipboard: { writeText: ReturnType<typeof vi.fn> };

    beforeEach(() => {
        clipboard = { writeText: vi.fn(() => Promise.resolve()) };

        Object.defineProperty(navigator, 'clipboard', {
            value: clipboard,
            configurable: true,
        });
    });

    it('abre com um card por grupo, com contagem e link para a pagina', () => {
        const wrapper = montar();
        const cards = wrapper.findAll('[data-test="cheatsheet-group-card"]');

        expect(cards).toHaveLength(groups.length);
        expect(
            wrapper.get('[data-test="cheatsheets-hub-groups"]').text(),
        ).toContain('NAVEGAR_POR_GRUPO');

        expect(cards[0]?.attributes('href')).toBe(
            '/pt-br/tools/cheatsheets/git',
        );
        expect(cards[0]?.text()).toContain('Git');
        expect(cards[0]?.text()).toContain('DESC_GIT');
        expect(cards[0]?.text()).toContain('CONTAGEM:2');
        expect(cards[0]?.text()).toContain('ABRIR:Git');

        // Sem consulta nao ha lista de itens.
        expect(wrapper.findAll('[data-test="cheatsheet-item"]')).toHaveLength(
            0,
        );
    });

    it('troca os cards pelos resultados da busca global', async () => {
        const wrapper = montar();

        await buscar(wrapper, 'rebase');

        expect(
            wrapper.find('[data-test="cheatsheets-hub-groups"]').exists(),
        ).toBe(false);

        const items = wrapper.findAll('[data-test="cheatsheet-item"]');

        expect(items).toHaveLength(1);
        expect(items[0]?.attributes('id')).toBe('git-rebase');
        expect(items[0]?.text()).toContain('Git');
        expect(items[0]?.text()).toContain('DESC_REBASE');
        expect(items[0]?.get('h3 a').attributes('href')).toBe(
            '/pt-br/tools/cheatsheets/git#git-rebase',
        );
        expect(wrapper.text()).toContain('RESULTADOS:1');
    });

    it('mostra o estado vazio quando nada casa', async () => {
        const wrapper = montar();

        await buscar(wrapper, 'kubernetes');

        expect(wrapper.findAll('[data-test="cheatsheet-item"]')).toHaveLength(
            0,
        );
        expect(wrapper.get('[data-test="cheatsheets-hub-empty"]').text()).toBe(
            'VAZIO:kubernetes',
        );
        expect(wrapper.text()).toContain('RESULTADOS:0');
    });

    it('limpa a consulta e volta para os cards', async () => {
        const wrapper = montar();

        await buscar(wrapper, 'rebase');

        expect(
            wrapper.find('[data-test="cheatsheets-hub-clear"]').exists(),
        ).toBe(true);

        await wrapper
            .get('[data-test="cheatsheets-hub-clear"]')
            .trigger('click');

        expect(
            wrapper.get('[data-test="cheatsheets-hub-search"]').element,
        ).toHaveProperty('value', '');
        expect(
            wrapper.findAll('[data-test="cheatsheet-group-card"]'),
        ).toHaveLength(groups.length);
    });

    it('copia o trecho e mostra o check e o recado', async () => {
        const wrapper = montar();

        await buscar(wrapper, 'rebase');

        await wrapper
            .get('[data-test="cheatsheet-item-copy"]')
            .trigger('click');
        await flushPromises();

        expect(clipboard.writeText).toHaveBeenCalledWith('git rebase main');
        expect(wrapper.text()).toContain('COPIADO_ITEM');
    });

    it('diz para copiar na mao quando a area de transferencia falha', async () => {
        clipboard.writeText.mockRejectedValueOnce(new Error('negado'));
        const wrapper = montar();

        await buscar(wrapper, 'rebase');

        await wrapper
            .get('[data-test="cheatsheet-item-copy"]')
            .trigger('click');
        await flushPromises();

        expect(wrapper.text()).toContain('COPIE_NA_MAO');
        expect(wrapper.text()).not.toContain('COPIADO_ITEM');
    });

    it('nomeia o botao de copiar com o titulo do item', async () => {
        const wrapper = montar();

        await buscar(wrapper, 'rebase');

        expect(
            wrapper
                .get('[data-test="cheatsheet-item-copy"]')
                .attributes('aria-label'),
        ).toBe('COPIAR:Reescrever a base');
    });
});
