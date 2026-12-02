<script setup lang="ts">
import { Check, Copy, TriangleAlert } from '@lucide/vue';
import { Link } from '@inertiajs/vue3';
import { useI18n } from 'vue-i18n';
import { Button } from '@/components/ui/button';
import {
    useCopyConfirmation,
    useCopyFeedback,
} from '@/composables/useCopyFeedback';
import type { CheatItem } from '../lib/types';

/**
 * Um item de referencia: titulo, descricao, trecho e o botao que copia.
 *
 * A ancora (`#git-rebase`) fica nos dois lugares em que o item aparece - a
 * pagina do grupo e a lista de resultados do hub -, entao um link do hub
 * sempre cai no item certo.
 */
const props = withDefaults(
    defineProps<{
        item: CheatItem;
        /** Nome do grupo, quando o card aparece fora da pagina dele (hub). */
        groupTitle?: string;
        /** Link para a pagina do grupo com a ancora; sem ele, o titulo e texto. */
        href?: string | null;
    }>(),
    { groupTitle: '', href: null },
);

const { t } = useI18n();
const { message, copy: copyText } = useCopyFeedback();
const { copied, confirm } = useCopyConfirmation();

async function copySnippet(): Promise<void> {
    const ok = await copyText(
        props.item.snippet,
        t('tools.cheatsheets.item.copy_done'),
    );

    if (ok) {
        confirm();
    }
}
</script>

<template>
    <article
        :id="item.id"
        class="min-w-0 scroll-mt-24 rounded-xl border border-border bg-card p-4 sm:p-5"
        data-test="cheatsheet-item"
    >
        <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
                <p
                    v-if="groupTitle !== ''"
                    class="text-xs font-medium tracking-wide text-subtle uppercase"
                    data-test="cheatsheet-item-group"
                >
                    {{ groupTitle }}
                </p>
                <h3 class="text-base font-semibold break-words text-foreground">
                    <Link
                        v-if="href !== null"
                        :href="href"
                        class="hover:text-brand"
                    >
                        {{ item.title }}
                    </Link>
                    <template v-else>
                        {{ item.title }}
                    </template>
                </h3>
            </div>
            <Button
                variant="ghost"
                size="icon-sm"
                class="shrink-0"
                :aria-label="
                    t('tools.cheatsheets.item.copy', { title: item.title })
                "
                :title="t('tools.cheatsheets.item.copy', { title: item.title })"
                data-test="cheatsheet-item-copy"
                @click="copySnippet"
            >
                <Check
                    v-if="copied"
                    class="size-4 text-emerald-600"
                    aria-hidden="true"
                />
                <Copy v-else class="size-4" aria-hidden="true" />
            </Button>
        </div>

        <p class="mt-1 text-sm text-muted-foreground">
            {{ item.description }}
        </p>

        <pre
            class="mt-3 overflow-x-auto rounded-lg bg-muted p-3 font-mono text-sm text-foreground"
        ><code
tabindex="0"
           data-test="cheatsheet-item-snippet"
    >{{ item.snippet }}</code></pre>

        <p
            v-if="item.note !== undefined"
            class="mt-3 flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400"
            data-test="cheatsheet-item-note"
        >
            <TriangleAlert class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
                <span class="font-semibold">
                    {{ t('tools.cheatsheets.item.note') }}:
                </span>
                {{ item.note }}
            </span>
        </p>

        <p
            v-if="message !== null"
            class="mt-2 text-xs text-brand"
            role="status"
            aria-live="polite"
        >
            {{ message }}
        </p>
    </article>
</template>
