<script setup lang="ts">
import { ArrowRight } from '@lucide/vue';
import { Link } from '@inertiajs/vue3';
import { useI18n } from 'vue-i18n';
import { Badge } from '@/components/ui/badge';
import { groupIcon } from '../lib/groups';
import type { CheatGroup } from '../lib/types';

/**
 * Card de um grupo no hub: icone, titulo, descricao e quantos itens tem.
 *
 * O card inteiro e o link: quem chega pelo hub quer a pagina do grupo, nao um
 * botao dentro do card.
 */
defineProps<{
    group: CheatGroup;
    href: string;
}>();

const { t } = useI18n();
</script>

<template>
    <Link
        :href="href"
        class="group flex h-full flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-brand/60 hover:bg-accent/40"
        data-test="cheatsheet-group-card"
    >
        <div class="flex items-center gap-3">
            <component
                :is="groupIcon(group.id)"
                class="size-6 shrink-0 text-brand"
                aria-hidden="true"
            />
            <h2 class="text-lg font-semibold text-foreground">
                {{ group.title }}
            </h2>
            <Badge variant="secondary" class="ml-auto shrink-0">
                {{
                    t('tools.cheatsheets.hub.count', {
                        count: group.items.length,
                    })
                }}
            </Badge>
        </div>

        <p class="mt-3 text-sm text-muted-foreground">
            {{ group.description }}
        </p>

        <span
            class="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand"
        >
            {{ t('tools.cheatsheets.hub.open', { group: group.title }) }}
            <ArrowRight
                class="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
            />
        </span>
    </Link>
</template>
