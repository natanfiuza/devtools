import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import { applyTranslations, createI18nInstance } from '@/lib/i18n';
import Group from '@/pages/tools/cheatsheets/Group.vue';
import type { CheatGroup, CheatGroupNav } from '@/tools/cheatsheets/lib/types';

/**
 * A pagina de um grupo do cheatsheet (F4, ADR-183).
 *
 * E a pagina indexavel: o servidor manda o grupo com os itens e a navegacao
 * entre grupos, e a tela mostra tudo no HTML (sem depender de JS) mais a busca
 * local e a copia. O setup nao pode tocar o `window` - o SSR renderiza o mesmo
 * componente no servidor.
 */

vi.mock('@inertiajs/vue3', () => ({
    usePage: () => ({
        props: {
            localeSlug: 'pt-br',
            seo: { meta: { title: 'TITULO_GRUPO', description: 'META' } },
        },
    }),
    router: { visit: vi.fn() },
    Head: defineComponent({
        name: 'InertiaHead',
        props: { title: { type: String, default: '' } },
        render() {
            return h('div', { 'data-test': 'head-title' }, this.title);
        },
    }),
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
    app: {
        nav: { tools: 'FERRAMENTAS' },
    },
    tools: {
        ui: {
            actions: {
                copied: 'COPIADO',
                copy_manual: 'COPIE_NA_MAO',
            },
        },
        cheatsheets: {
            name: 'Cheatsheets',
            group: {
                back: 'VOLTAR',
                nav_label: 'GRUPOS',
                search_label: 'BUSCA_GRUPO',
                search_placeholder: 'BUSCAR_NO_GRUPO',
                results: 'RESULTADOS:{count}',
                empty: 'VAZIO:{query}',
                clear: 'LIMPAR',
                count: 'CONTAGEM:{count}',
            },
            hub: {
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

const group: CheatGroup = {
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
            id: 'git-reset-hard',
            title: 'Descartar tudo',
            description: 'DESC_RESET',
            keywords: 'reset',
            snippet: 'git reset --hard HEAD',
            note: 'DESTRUTIVO',
        },
        {
            id: 'git-status',
            title: 'Ver o estado',
            description: 'DESC_STATUS',
            keywords: 'status',
            snippet: 'git status',
        },
    ],
};

const groups: CheatGroupNav[] = [
    { id: 'git', title: 'Git', count: 3 },
    { id: 'sql', title: 'SQL', count: 24 },
];

function montar(): VueWrapper {
    const i18n = createI18nInstance();

    applyTranslations(i18n, { locale: 'pt_BR', translations: traducoes });

    return mount(Group, {
        props: { group, groups },
        global: { plugins: [i18n] },
    });
}

async function buscar(wrapper: VueWrapper, valor: string): Promise<void> {
    await wrapper.get('[data-test="cheatsheets-group-search"]').setValue(valor);
}

describe('Cheatsheet de um grupo', () => {
    let clipboard: { writeText: ReturnType<typeof vi.fn> };

    beforeEach(() => {
        clipboard = { writeText: vi.fn(() => Promise.resolve()) };

        Object.defineProperty(navigator, 'clipboard', {
            value: clipboard,
            configurable: true,
        });
    });

    it('mostra o cabecalho, o caminho e o titulo da aba', () => {
        const wrapper = montar();

        expect(wrapper.get('h1').text()).toBe('Git');
        expect(wrapper.text()).toContain('DESC_GIT');
        expect(wrapper.get('[data-test="head-title"]').text()).toBe(
            'TITULO_GRUPO',
        );

        // Caminho: Ferramentas -> Cheatsheets (hub) -> grupo.
        expect(wrapper.html()).toContain('FERRAMENTAS');
        expect(wrapper.html()).toContain('Cheatsheets');
        expect(wrapper.html()).toContain('/pt-br/tools/cheatsheets');
    });

    it('navega entre os grupos e marca o aberto', () => {
        const wrapper = montar();
        const nav = wrapper.get('[data-test="cheatsheet-group-nav"]');
        const links = nav.findAll('a');

        expect(nav.attributes('aria-label')).toBe('GRUPOS');
        expect(links).toHaveLength(groups.length);
        expect(links[0]?.attributes('href')).toBe(
            '/pt-br/tools/cheatsheets/git',
        );
        expect(links[1]?.attributes('href')).toBe(
            '/pt-br/tools/cheatsheets/sql',
        );
        expect(links[0]?.attributes('aria-current')).toBe('page');
        expect(links[1]?.attributes('aria-current')).toBeUndefined();
    });

    it('lista todos os itens, com ancora, trecho e nota', () => {
        const wrapper = montar();
        const items = wrapper.findAll('[data-test="cheatsheet-item"]');

        expect(items).toHaveLength(group.items.length);
        expect(items[0]?.attributes('id')).toBe('git-rebase');
        expect(items[1]?.attributes('id')).toBe('git-reset-hard');
        expect(wrapper.text()).toContain('RESULTADOS:3');

        expect(
            wrapper
                .get('#git-rebase [data-test="cheatsheet-item-snippet"]')
                .text(),
        ).toBe('git rebase main');

        // A nota so existe onde ha aviso.
        expect(
            wrapper
                .get('#git-reset-hard [data-test="cheatsheet-item-note"]')
                .text(),
        ).toContain('DESTRUTIVO');
        expect(
            wrapper
                .get('#git-reset-hard [data-test="cheatsheet-item-note"]')
                .text(),
        ).toContain('ATENCAO');
        expect(
            wrapper
                .find('#git-status [data-test="cheatsheet-item-note"]')
                .exists(),
        ).toBe(false);
    });

    it('filtra a lista pela busca local', async () => {
        const wrapper = montar();

        await buscar(wrapper, 'reset');

        const items = wrapper.findAll('[data-test="cheatsheet-item"]');

        expect(items).toHaveLength(1);
        expect(items[0]?.attributes('id')).toBe('git-reset-hard');
        expect(wrapper.text()).toContain('RESULTADOS:1');
    });

    it('mostra o estado vazio e limpa a consulta', async () => {
        const wrapper = montar();

        await buscar(wrapper, 'kubernetes');

        expect(
            wrapper.get('[data-test="cheatsheets-group-empty"]').text(),
        ).toBe('VAZIO:kubernetes');

        await wrapper
            .get('[data-test="cheatsheets-group-clear"]')
            .trigger('click');

        expect(wrapper.findAll('[data-test="cheatsheet-item"]')).toHaveLength(
            group.items.length,
        );
    });

    it('copia o trecho do item', async () => {
        const wrapper = montar();

        await wrapper
            .get('#git-rebase [data-test="cheatsheet-item-copy"]')
            .trigger('click');
        await flushPromises();

        expect(clipboard.writeText).toHaveBeenCalledWith('git rebase main');
        expect(wrapper.text()).toContain('COPIADO_ITEM');
    });
});
