<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { useI18n } from 'vue-i18n';
import { groupIcon } from '../lib/groups';
import { groupPath } from '../lib/links';
import type { CheatGroupNav } from '../lib/types';

/**
 * A navegacao entre os grupos, no topo da pagina de grupo.
 *
 * O grupo aberto e `aria-current="page"`: o leitor de tela anuncia onde o
 * visitante esta, e o chip ativo se distingue sem depender so de cor.
 */
defineProps<{
    groups: CheatGroupNav[];
    activeId: string;
    localeSlug: string;
}>();

const { t } = useI18n();
</script>

<template>
    <nav
        :aria-label="t('tools.cheatsheets.group.nav_label')"
        class="flex flex-wrap gap-2"
        data-test="cheatsheet-group-nav"
    >
        <Link
            v-for="group in groups"
            :key="group.id"
            :href="groupPath(localeSlug, group.id)"
            :aria-current="group.id === activeId ? 'page' : undefined"
            class="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors"
            :class="
                group.id === activeId
                    ? 'border-brand bg-brand/10 font-medium text-brand'
                    : 'border-border text-muted-foreground hover:bg-accent hover:text-foreground'
            "
            data-test="cheatsheet-group-nav-link"
        >
            <component
                :is="groupIcon(group.id)"
                class="size-4"
                aria-hidden="true"
            />
            {{ group.title }}
            <span class="text-xs text-subtle">{{ group.count }}</span>
        </Link>
    </nav>
</template>
