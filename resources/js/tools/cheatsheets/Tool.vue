<script setup lang="ts">
import { Search, X } from '@lucide/vue';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Input } from '@/components/ui/input';
import { useRoutes } from '@/composables/useRoutes';
import GroupCard from './components/GroupCard.vue';
import ItemCard from './components/ItemCard.vue';
import { groupPath, itemHref } from './lib/links';
import { searchCheats } from './lib/search';
import type { CheatGroup } from './lib/types';

/**
 * O hub do cheatsheet: busca global e os cinco grupos.
 *
 * A busca roda no navegador sobre o payload que veio do servidor; digitar nao
 * faz requisicao. Sem consulta, a pagina mostra os cards dos grupos; com
 * consulta, mostra os itens que casaram, cada um com o grupo de origem e o
 * link para a ancora na pagina do grupo.
 */
const props = defineProps<{
    groups: CheatGroup[];
}>();

const { t } = useI18n();
const routes = useRoutes();

const query = ref('');

const hasQuery = computed(() => query.value.trim() !== '');

const matches = computed(() => searchCheats(props.groups, query.value));
</script>

<template>
    <div data-test="cheatsheets-hub">
        <section aria-labelledby="cheatsheets-search-label">
            <label
                id="cheatsheets-search-label"
                for="cheatsheets-search"
                class="sr-only"
            >
                {{ t('tools.cheatsheets.hub.search_label') }}
            </label>
            <div class="relative max-w-xl">
                <Search
                    class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle"
                    aria-hidden="true"
                />
                <Input
                    id="cheatsheets-search"
                    v-model="query"
                    type="search"
                    autocomplete="off"
                    class="h-11 pr-10 pl-10 text-sm"
                    :placeholder="t('tools.cheatsheets.hub.search_placeholder')"
                    data-test="cheatsheets-hub-search"
                />
                <button
                    v-if="hasQuery"
                    type="button"
                    class="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-subtle transition-colors hover:bg-accent hover:text-foreground"
                    :aria-label="t('tools.cheatsheets.hub.clear')"
                    data-test="cheatsheets-hub-clear"
                    @click="query = ''"
                >
                    <X class="size-4" aria-hidden="true" />
                </button>
            </div>
        </section>

        <!-- Sem consulta: a porta de entrada sao os cinco grupos. -->
        <section
            v-if="!hasQuery"
            class="mt-8"
            aria-labelledby="cheatsheets-browse"
            data-test="cheatsheets-hub-groups"
        >
            <h2
                id="cheatsheets-browse"
                class="text-lg font-semibold text-foreground"
            >
                {{ t('tools.cheatsheets.hub.browse') }}
            </h2>
            <div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <GroupCard
                    v-for="group in groups"
                    :key="group.id"
                    :group="group"
                    :href="groupPath(routes.localeSlug.value, group.id)"
                />
            </div>
        </section>

        <!-- Com consulta: os itens de todos os grupos, com a origem na etiqueta. -->
        <section
            v-else
            class="mt-8"
            aria-live="polite"
            data-test="cheatsheets-hub-results"
        >
            <h2 class="text-sm font-medium text-muted-foreground">
                {{
                    t('tools.cheatsheets.hub.results', {
                        count: matches.length,
                    })
                }}
            </h2>
            <p
                v-if="matches.length === 0"
                class="mt-4 text-sm text-muted-foreground"
                data-test="cheatsheets-hub-empty"
            >
                {{ t('tools.cheatsheets.hub.empty', { query: query.trim() }) }}
            </p>
            <div v-else class="mt-4 grid gap-4 lg:grid-cols-2">
                <ItemCard
                    v-for="match in matches"
                    :key="match.item.id"
                    :item="match.item"
                    :group-title="match.group.title"
                    :href="
                        itemHref(
                            routes.localeSlug.value,
                            match.group.id,
                            match.item.id,
                        )
                    "
                />
            </div>
        </section>
    </div>
</template>
