<script setup lang="ts">
import { Copy, Eraser, FolderOpen, FlaskConical } from '@lucide/vue';
import { useDebounceFn } from '@vueuse/core';
import { computed, ref, shallowRef, useTemplateRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import CodeEditor from '@/components/tool/CodeEditor.vue';
import FileDropzone from '@/components/tool/FileDropzone.vue';
import ToolActionBar from '@/components/tool/ToolActionBar.vue';
import ToolButton from '@/components/tool/ToolButton.vue';
import ToolShell from '@/components/tool/ToolShell.vue';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useCopyFeedback } from '@/composables/useCopyFeedback';
import { useFileError } from '@/composables/useFileError';
import { formatBytes } from '@/lib/bytes';
import { DDL_DIALECTS, type DdlDialect } from '@/lib/ddl/types';
import type { EditorError } from '@/lib/editor/createEditor';
import { acceptAttribute, readTextFile, type FileRules } from '@/lib/file';
import { byteLength } from '@/lib/json/parse';
import { parsePlan } from './lib/detect';
import { flattenNodes } from './lib/parse/util';
import { buildReport, type ReportLabels } from './lib/report';
import { PLAN_SAMPLES } from './lib/samples';
import type { PlanDocument, PlanFinding, PlanOutcome } from './lib/types';

/*
 * O plano de execucao a esquerda, a leitura a direita.
 *
 * O formato nao se escolhe: o conteudo diz (`{` e JSON, `<` e XML, o resto e
 * texto) e o dialeto escolhido diz o que ele espera. Um plano de outro banco e
 * um erro traduzido, e nao uma arvore inventada.
 *
 * A leitura e sincrona: um plano e pequeno, e a tela responde na hora. Os
 * achados sao estruturais - varredura completa, ordenacao, tabela temporaria,
 * materializacao e aviso do proprio plano - sem limiar de linhas.
 */

const props = defineProps<{
    /** Limite de entrada em bytes, vindo de `config/tools.php` pelo controller. */
    maxInputBytes: number;
}>();

const { t, locale } = useI18n();

/** Espera entre a ultima tecla e a leitura: digitar nao le por tecla. */
const DEBOUNCE_MS = 200;

/** O que a caixa de arquivo aceita; o mesmo vale para o `accept` do seletor. */
const FILE_RULES: Pick<FileRules, 'extensions' | 'types'> = {
    extensions: ['.txt', '.json', '.xml', '.sql'],
    types: [
        'text/plain',
        'application/json',
        'application/xml',
        'text/xml',
        'application/sql',
    ],
};

/** O texto do painel de entrada - a fonte da verdade da tela. */
const text = ref('');

/** O resultado da leitura. `shallowRef`: o documento nao precisa ser reativo. */
const outcome = shallowRef<PlanOutcome | null>(null);
const tooLarge = ref(false);
const inputBytes = ref(0);

/** O banco que emitiu o plano; ele decide o leitor. */
const dialect = ref<DdlDialect>('mysql');

const copyFeedback = useCopyFeedback();
const fileError = useFileError(
    () => props.maxInputBytes,
    () => t('tools.sql-explain.file_types'),
);

const dropzone = useTemplateRef<InstanceType<typeof FileDropzone>>('dropzone');

const isEmpty = computed(() => text.value.trim() === '');

/** O ultimo plano lido por inteiro: e o que fica na tela quando o novo falha. */
const lastDocument = shallowRef<PlanDocument | null>(null);

/** Nao ha plano valido para o texto atual: a saida na tela e a anterior. */
const stale = computed(
    () =>
        !(outcome.value?.ok ?? false) &&
        !isEmpty.value &&
        lastDocument.value !== null,
);

/** O que a tela mostra: o documento de agora, ou o da ultima entrada valida. */
const shown = computed<PlanDocument | null>(() => {
    const current = outcome.value;

    if (current !== null && current.ok) {
        return current.document;
    }

    return stale.value ? lastDocument.value : null;
});

const flatNodes = computed(() => flattenNodes(shown.value?.nodes ?? []));
const findings = computed(() => shown.value?.findings ?? []);

const issue = computed(() =>
    outcome.value !== null && !outcome.value.ok ? outcome.value.issue : null,
);

const errorMessage = computed<string | null>(() => {
    const current = issue.value;

    if (current === null) {
        return null;
    }

    return t('tools.sql-explain.errors.unrecognized-plan', {
        dialect: t(`tools.sql-explain.dialects.${current.dialect}`),
    });
});

/** Sem posicao no texto nao ha o que marcar no editor; o recado fica no rodape. */
const editorError = computed<EditorError | null>(() => null);

function runParse(): void {
    const value = text.value;
    const bytes = byteLength(value);

    inputBytes.value = bytes;

    if (bytes > props.maxInputBytes) {
        tooLarge.value = true;
        outcome.value = null;

        return;
    }

    tooLarge.value = false;

    const result = parsePlan(value, dialect.value);
    outcome.value = result;

    if (result.ok) {
        lastDocument.value = result.document;
    }
}

const parseSoon = useDebounceFn(runParse, DEBOUNCE_MS);

/** Como o proximo texto entra: um botao ja tem o que mostrar (`now`) ou foi digitacao. */
let intake: 'now' | 'debounced' = 'debounced';

function onTextChange(): void {
    if (isEmpty.value) {
        intake = 'debounced';
        reset();

        return;
    }

    if (intake === 'now') {
        intake = 'debounced';
        runParse();

        return;
    }

    parseSoon();
}

watch(text, onTextChange);

// O dialeto nao vem do painel de entrada, entao nao passa pelo `intake`:
// trocar a leitura e uma acao pronta, como um botao - le ja.
watch(dialect, () => {
    if (!isEmpty.value) {
        runParse();
    }
});

function reset(): void {
    outcome.value = null;
    lastDocument.value = null;
    tooLarge.value = false;
    inputBytes.value = 0;
    copyFeedback.clear();
    fileError.clear();
}

/** Troca o documento inteiro: e o caminho de colar, abrir, exemplo e limpar. */
function applyText(next: string): void {
    fileError.clear();
    copyFeedback.clear();

    if (text.value === next) {
        return;
    }

    intake = 'now';
    text.value = next;
}

/*
| As acoes
*/

function loadExample(): void {
    applyText(PLAN_SAMPLES[dialect.value]);
}

function clear(): void {
    applyText('');
}

/** O texto de um achado; o motor so devolve codigo e dados crus. */
function findingText(finding: PlanFinding): string {
    const parts = [t(`tools.sql-explain.findings.${finding.code}`)];

    if (finding.code === 'full-scan') {
        if (finding.detail !== undefined) {
            parts.push(
                t('tools.sql-explain.findings.target', {
                    target: finding.detail,
                }),
            );
        }

        if (finding.available !== undefined) {
            parts.push(
                t('tools.sql-explain.findings.available', {
                    available: finding.available,
                }),
            );
        }
    }

    if (finding.code === 'plan-warning' && finding.detail !== undefined) {
        parts.push(
            t('tools.sql-explain.findings.detail', {
                detail: finding.detail,
            }),
        );
    }

    return parts.join(' ');
}

function reportLabels(document: PlanDocument): ReportLabels {
    return {
        title: t('tools.sql-explain.report.title', {
            dialect: t(`tools.sql-explain.dialects.${document.dialect}`),
            format: t(`tools.sql-explain.formats.${document.format}`),
        }),
        nodes: t('tools.sql-explain.report.nodes'),
        findings: t('tools.sql-explain.report.findings'),
        none: t('tools.sql-explain.findings.none'),
        findingLines: document.findings.map(findingText),
    };
}

function copyReport(): void {
    const document = shown.value;

    if (document === null) {
        return;
    }

    void copyFeedback.copy(buildReport(document, reportLabels(document)));
}

/*
| Arquivo
*/

/** O arquivo escolhido ou solto entra pelo mesmo caminho do texto colado. */
async function onFile(file: File): Promise<void> {
    fileError.clear();

    const result = await readTextFile(file, {
        ...FILE_RULES,
        maxBytes: props.maxInputBytes,
    });

    if (!result.ok) {
        fileError.fail(result.kind, result.size);

        return;
    }

    applyText(result.text);
}

function openFile(): void {
    dropzone.value?.pick();
}

/*
| Os recados da tela
*/

const summary = computed(() => {
    const document = shown.value;

    if (document === null) {
        return '';
    }

    return t('tools.sql-explain.summary', {
        dialect: t(`tools.sql-explain.dialects.${document.dialect}`),
        format: t(`tools.sql-explain.formats.${document.format}`),
        nodes: flatNodes.value.length,
        findings: findings.value.length,
    });
});

const findingsTitle = computed(() =>
    t('tools.sql-explain.findings_title', { count: findings.value.length }),
);

const statsMessage = computed(() => {
    if (shown.value === null) {
        return '';
    }

    return [
        t('tools.sql-explain.stats.nodes', { count: flatNodes.value.length }),
        t('tools.sql-explain.stats.findings', {
            count: findings.value.length,
        }),
    ].join(' · ');
});

/** O recado do painel de saida, quando nao ha plano para mostrar. */
const state = computed<{ text: string; error: boolean } | null>(() => {
    if (tooLarge.value) {
        return {
            text: t('tools.ui.states.too_large', {
                size: formatBytes(inputBytes.value, locale.value),
                limit: formatBytes(props.maxInputBytes, locale.value),
            }),
            error: true,
        };
    }

    const error = errorMessage.value;

    return error === null ? null : { text: error, error: true };
});

/** O rodape: o erro do arquivo manda, depois o que acabou de acontecer, depois a conta. */
const status = computed<{ text: string; error: boolean } | null>(() => {
    const fileMessage = fileError.message.value;

    if (fileMessage !== null) {
        return { text: fileMessage, error: true };
    }

    const feedbackText = copyFeedback.message.value;

    if (feedbackText !== null) {
        return { text: feedbackText, error: false };
    }

    if (shown.value === null) {
        return state.value;
    }

    return stale.value
        ? state.value
        : { text: statsMessage.value, error: false };
});
</script>

<template>
    <ToolShell
        split-key="sql-explain"
        :pane-labels="{
            input: t('tools.sql-explain.panes.input'),
            output: t('tools.sql-explain.panes.output'),
        }"
    >
        <template #actions>
            <ToolActionBar>
                <ToolButton
                    :label="t('tools.ui.actions.example')"
                    @click="loadExample"
                >
                    <template #icon>
                        <FlaskConical class="size-3.5" />
                    </template>
                </ToolButton>

                <ToolButton
                    :label="t('tools.ui.actions.open')"
                    @click="openFile"
                >
                    <template #icon>
                        <FolderOpen class="size-3.5" />
                    </template>
                </ToolButton>

                <ToolButton
                    :label="t('tools.ui.actions.clear')"
                    :disabled="isEmpty"
                    @click="clear"
                >
                    <template #icon>
                        <Eraser class="size-3.5" />
                    </template>
                </ToolButton>

                <template #end>
                    <ToolButton
                        :label="t('tools.sql-explain.actions.copy_report')"
                        :disabled="shown === null"
                        @click="copyReport"
                    >
                        <template #icon>
                            <Copy class="size-3.5" />
                        </template>
                    </ToolButton>
                </template>
            </ToolActionBar>
        </template>

        <template #input-header>
            <Select v-model="dialect">
                <SelectTrigger
                    class="h-7 w-32 text-xs"
                    :aria-label="t('tools.sql-explain.dialect')"
                    data-test="sql-explain-dialect"
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem
                        v-for="item in DDL_DIALECTS"
                        :key="item"
                        :value="item"
                    >
                        {{ t(`tools.sql-explain.dialects.${item}`) }}
                    </SelectItem>
                </SelectContent>
            </Select>
        </template>

        <template #input>
            <FileDropzone
                ref="dropzone"
                :accept="acceptAttribute(FILE_RULES)"
                testid="sql-explain"
                @file="onFile"
            >
                <CodeEditor
                    v-model="text"
                    testid="sql-explain-editor"
                    class="absolute inset-0"
                    :placeholder="t('tools.ui.states.empty')"
                    :error="editorError"
                />
            </FileDropzone>
        </template>

        <template #output>
            <!--
                O que esta na tela e da ultima entrada valida, e nao do texto do
                editor: o aviso diz isso (SPEC secao 5).
            -->
            <p
                v-if="stale"
                role="status"
                class="flex items-center justify-center gap-1.5 border-b border-destructive/30 bg-destructive/5 px-3 py-1.5 text-xs text-destructive"
                data-test="sql-explain-stale"
            >
                {{ t('tools.ui.states.stale_output') }}
            </p>

            <div
                v-if="shown !== null"
                class="min-h-0 flex-1 overflow-auto transition-opacity"
                :class="stale ? 'opacity-50' : ''"
            >
                <p
                    class="bg-surface-muted border-b border-border px-3 py-1.5 text-xs text-subtle"
                    data-test="sql-explain-summary"
                >
                    {{ summary }}
                </p>

                <!--
                    Os achados sao estruturais e nao sao um veredito: a tela
                    aponta o que o plano mostra e deixa os numeros crus.
                -->
                <div
                    v-if="findings.length > 0"
                    role="status"
                    class="border-b border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
                    data-test="sql-explain-findings"
                >
                    <p class="font-medium">
                        {{ findingsTitle }}
                    </p>
                    <ul class="mt-1 ml-5 list-disc space-y-0.5">
                        <li
                            v-for="finding in findings"
                            :key="`${finding.code}-${finding.nodeId}-${finding.detail ?? ''}`"
                            data-test="sql-explain-finding"
                        >
                            {{ findingText(finding) }}
                        </li>
                    </ul>
                </div>

                <p
                    v-else
                    class="border-b border-border px-3 py-2 text-xs text-subtle"
                    data-test="sql-explain-findings-empty"
                >
                    {{ t('tools.sql-explain.findings.none') }}
                </p>

                <ul class="py-2">
                    <li
                        v-for="flat in flatNodes"
                        :key="flat.node.id"
                        class="px-3 py-1"
                        :style="{ paddingLeft: `${12 + flat.depth * 16}px` }"
                        data-test="sql-explain-node"
                    >
                        <div
                            class="flex flex-wrap items-baseline gap-x-2 gap-y-1"
                        >
                            <span
                                class="font-mono text-sm font-medium"
                                data-test="sql-explain-node-operation"
                                >{{ flat.node.operation }}</span
                            >

                            <span
                                v-if="flat.node.target !== undefined"
                                class="font-mono text-xs text-subtle"
                                >{{ flat.node.target }}</span
                            >

                            <span
                                v-if="flat.node.index !== undefined"
                                class="bg-surface-muted rounded px-1.5 py-0.5 font-mono text-[11px] text-subtle"
                                >{{ flat.node.index }}</span
                            >

                            <span
                                v-if="flat.node.rows !== undefined"
                                class="font-mono text-[11px] text-subtle"
                                >rows={{ flat.node.rows }}</span
                            >

                            <span
                                v-if="flat.node.cost !== undefined"
                                class="font-mono text-[11px] text-subtle"
                                >cost={{ flat.node.cost }}</span
                            >
                        </div>

                        <p
                            v-for="(line, index) in flat.node.extra"
                            :key="index"
                            class="mt-0.5 font-mono text-xs text-subtle"
                        >
                            {{ line }}
                        </p>
                    </li>
                </ul>
            </div>

            <p
                v-else-if="state !== null"
                role="status"
                class="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm"
                :class="state.error ? 'text-destructive' : 'text-subtle'"
                data-test="sql-explain-state"
            >
                {{ state.text }}
            </p>
        </template>

        <template #status>
            <p
                v-if="status !== null"
                class="text-xs"
                :class="status.error ? 'text-destructive' : 'text-subtle'"
                data-test="sql-explain-status"
            >
                {{ status.text }}
            </p>
        </template>
    </ToolShell>
</template>
