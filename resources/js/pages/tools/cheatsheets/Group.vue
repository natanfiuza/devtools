<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { Search, X } from '@lucide/vue';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import PageHead from '@/components/PageHead.vue';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Input } from '@/components/ui/input';
import { useRoutes } from '@/composables/useRoutes';
import GroupNav from '@/tools/cheatsheets/components/GroupNav.vue';
import ItemCard from '@/tools/cheatsheets/components/ItemCard.vue';
import { groupIcon } from '@/tools/cheatsheets/lib/groups';
import { hubPath } from '@/tools/cheatsheets/lib/links';
import { searchCheats } from '@/tools/cheatsheets/lib/search';
import type { CheatGroup, CheatGroupNav } from '@/tools/cheatsheets/lib/types';

/**
 * A pagina de um grupo de cheatsheet (`/{locale}/tools/cheatsheets/{grupo}`).
 *
 * Diferente do hub, esta pagina e renderizada no servidor: titulo, descricao e
 * os itens saem no HTML, e e isso que o robo indexa. O setup nao toca o
 * `window` - so os handlers de copiar e de limpar a busca tocam, e eles so
 * rodam no navegador.
 */
const props = defineProps<{
    group: CheatGroup;
    groups: CheatGroupNav[];
}>();

const { t } = useI18n();
const routes = useRoutes();

const query = ref('');

const hasQuery = computed(() => query.value.trim() !== '');

const matches = computed(() => searchCheats([props.group], query.value));

const hubLink = computed(() => hubPath(routes.localeSlug.value));
</script>

<template>
    <PageHead />

    <div class="mx-auto w-full max-w-[1120px] px-4 py-8">
        <Breadcrumb class="mb-6">
            <BreadcrumbList>
                <BreadcrumbItem>
                    <BreadcrumbLink as-child>
                        <Link :href="routes.home.value">
                            {{ t('app.nav.tools') }}
                        </Link>
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbLink as-child>
                        <Link :href="hubLink">
                            {{ t('tools.cheatsheets.name') }}
                        </Link>
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbPage>{{ group.title }}</BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>

        <header class="max-w-3xl">
            <div class="flex items-center gap-3">
                <component
                    :is="groupIcon(group.id)"
                    class="size-6 shrink-0 text-brand"
                    aria-hidden="true"
                />
                <h1
                    class="text-3xl font-semibold tracking-tight text-foreground"
                >
                    {{ group.title }}
                </h1>
            </div>
            <p class="mt-3 text-muted-foreground">
                {{ group.description }}
            </p>
        </header>

        <div class="mt-6">
            <GroupNav
                :groups="groups"
                :active-id="group.id"
                :locale-slug="routes.localeSlug.value"
            />
        </div>

        <section class="mt-8" aria-labelledby="cheatsheets-group-search-label">
            <label
                id="cheatsheets-group-search-label"
                for="cheatsheets-group-search"
                class="sr-only"
            >
                {{ t('tools.cheatsheets.group.search_label') }}
            </label>
            <div class="relative max-w-xl">
                <Search
                    class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle"
                    aria-hidden="true"
                />
                <Input
                    id="cheatsheets-group-search"
                    v-model="query"
                    type="search"
                    autocomplete="off"
                    class="h-11 pr-10 pl-10 text-sm"
                    :placeholder="
                        t('tools.cheatsheets.group.search_placeholder')
                    "
                    data-test="cheatsheets-group-search"
                />
                <button
                    v-if="hasQuery"
                    type="button"
                    class="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-subtle transition-colors hover:bg-accent hover:text-foreground"
                    :aria-label="t('tools.cheatsheets.group.clear')"
                    data-test="cheatsheets-group-clear"
                    @click="query = ''"
                >
                    <X class="size-4" aria-hidden="true" />
                </button>
            </div>
        </section>

        <section class="mt-6" aria-live="polite">
            <h2 class="text-sm font-medium text-muted-foreground">
                {{
                    t('tools.cheatsheets.group.results', {
                        count: matches.length,
                    })
                }}
            </h2>
            <p
                v-if="matches.length === 0"
                class="mt-4 text-sm text-muted-foreground"
                data-test="cheatsheets-group-empty"
            >
                {{
                    t('tools.cheatsheets.group.empty', { query: query.trim() })
                }}
            </p>
            <div v-else class="mt-4 grid gap-4 lg:grid-cols-2">
                <ItemCard
                    v-for="match in matches"
                    :key="match.item.id"
                    :item="match.item"
                />
            </div>
        </section>
    </div>
</template>
