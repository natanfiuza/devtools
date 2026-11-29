<script setup lang="ts">
import { sql } from '@codemirror/lang-sql';
import {
    Copy,
    Download,
    Eraser,
    FolderOpen,
    Sparkles,
    TriangleAlert,
} from '@lucide/vue';
import { useDebounceFn } from '@vueuse/core';
import {
    computed,
    onBeforeUnmount,
    ref,
    shallowRef,
    useTemplateRef,
    watch,
} from 'vue';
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCopyFeedback } from '@/composables/useCopyFeedback';
import { useFileError } from '@/composables/useFileError';
import { formatBytes } from '@/lib/bytes';
import { highlighterOf } from '@/lib/ddl/highlight';
import {
    DDL_DIALECTS,
    DEFAULT_DDL_DIALECT,
    type DdlDialect,
    type DdlWarning,
} from '@/lib/ddl/types';
import { downloadText } from '@/lib/download';
import type { EditorError } from '@/lib/editor/createEditor';
import { acceptAttribute, readTextFile, type FileRules } from '@/lib/file';
import { byteLength } from '@/lib/json/parse';
import { positionAt } from '@/lib/position';
import { createWorkerClient } from '@/lib/worker/client';
import { generateMigrations } from './lib/generate';
import { DDL_SAMPLES } from './lib/samples';
import { createDdlToMigrationWorker } from './ddl-to-migration.workerHost';
import type {
    DdlToMigrationRequest,
    DdlToMigrationResult,
    GeneratedMigration,
} from './types';

/*
 * O DDL a esquerda, as migrations a direita.
 *
 * O dialeto fica no cabecalho da **entrada**, e nao da saida: ele e a leitura do
 * texto (o mesmo `CREATE TABLE` tem tipos diferentes em cada banco) e governa o
 * parser, o mapa de tipos e o nome dos arquivos. A linguagem do realce sai do
 * dialeto **da montagem**, como no SQL Formatter: reconstruir a linguagem ao
 * trocar o `Select` custaria o cursor e o historico de desfazer, e a troca vale
 * na hora para o parser.
 *
 * A saida tem uma aba por tabela, na ordem do DDL. O nome do arquivo segue a
 * ordem topologica de FK (pai antes de filho), porque e ela que faz a migration
 * rodar com as constraints ligadas - as abas e a data contam coisas diferentes,
 * e a tela mostra as duas.
 *
 * Acima de 128 KiB o lote vai para o **worker**; abaixo, a mesma funcao pura
 * roda aqui. Sem worker (SSR, jsdom, CSP), o resultado e identico.
 */

const props = defineProps<{
    /** Limite de entrada em bytes, vindo de `config/tools.php` pelo controller. */
    maxInputBytes: number;
}>();

const { t, locale } = useI18n();

/** Acima disto o lote vai para o worker. */
const WORKER_THRESHOLD = 128 * 1024;

/** Espera entre a ultima tecla e a geracao: digitar nao gera por tecla. */
const DEBOUNCE_MS = 200;

/** O que a caixa de arquivo aceita; o mesmo vale para o `accept` do seletor. */
const FILE_RULES: Pick<FileRules, 'extensions' | 'types'> = {
    extensions: ['.sql', '.txt'],
    types: ['application/sql', 'text/plain'],
};

/** O texto do painel de entrada - a fonte da verdade da tela. */
const text = ref('');
/** O resultado da geracao. `shallowRef`: o resultado nao precisa ser reativo. */
const outcome = shallowRef<DdlToMigrationResult | null>(null);
const busy = ref(false);
const tooLarge = ref(false);
const inputBytes = ref(0);

/** A leitura do DDL, que o Exemplo tambem segue. */
const dialect = ref<DdlDialect>(DEFAULT_DDL_DIALECT);

/** A aba aberta, pelo nome da tabela. */
const activeTab = ref('');

const copyFeedback = useCopyFeedback();
const fileError = useFileError(
    () => props.maxInputBytes,
    () => t('tools.ddl-to-migration.file_types'),
);

const dropzone = useTemplateRef<InstanceType<typeof FileDropzone>>('dropzone');

const client = createWorkerClient<DdlToMigrationRequest, DdlToMigrationResult>(
    createDdlToMigrationWorker,
    (request) => generateMigrations(request),
);

const isEmpty = computed(() => text.value.trim() === '');

/** Os arquivos da ultima entrada valida: e o que fica na tela quando a nova falha. */
const lastOutput = shallowRef<{
    files: GeneratedMigration[];
    tables: number;
    columns: number;
} | null>(null);

/** Nao ha migration valida para o texto atual: a saida na tela e a anterior. */
const stale = computed(
    () =>
        !(outcome.value?.ok ?? false) &&
        !isEmpty.value &&
        lastOutput.value !== null,
);

/** O que a tela mostra: o resultado de agora, ou o da ultima entrada valida. */
const shown = computed<{
    files: GeneratedMigration[];
    warnings: DdlWarning[];
    tables: number;
    columns: number;
} | null>(() => {
    const current = outcome.value;

    if (current !== null && current.ok) {
        return {
            files: current.files,
            warnings: current.warnings,
            tables: current.tables,
            columns: current.columns,
        };
    }

    const last = lastOutput.value;

    // A saida defasada e o texto de antes: os avisos daquela geracao nao valem
    // para o que esta no editor agora.
    return stale.value && last !== null
        ? {
              files: last.files,
              warnings: [],
              tables: last.tables,
              columns: last.columns,
          }
        : null;
});

const files = computed(() => shown.value?.files ?? []);
const warnings = computed(() => shown.value?.warnings ?? []);

const activeFile = computed(
    () =>
        files.value.find((file) => file.table === activeTab.value) ??
        files.value[0] ??
        null,
);

const hasCode = computed(() => activeFile.value !== null);

// O conjunto de tabelas mudou: a aba aberta volta para a primeira quando some.
watch(files, (list) => {
    if (list.some((file) => file.table === activeTab.value)) {
        return;
    }

    activeTab.value = list[0]?.table ?? '';
});

const issue = computed(() =>
    outcome.value !== null && !outcome.value.ok ? outcome.value.issue : null,
);

/** O recado do erro, com a linha quando o parser a localiza. */
const errorMessage = computed<string | null>(() => {
    const current = issue.value;

    if (current === null) {
        return null;
    }

    const message = t(`tools.ddl-to-migration.errors.${current.code}`, {
        table: current.table ?? '',
        detail: current.detail ?? '',
    });

    return current.column === undefined
        ? message
        : t('tools.ddl-to-migration.error_at', {
              line: current.line,
              column: current.column,
              message,
          });
});

/**
 * O erro que o editor marca.
 *
 * A posicao vem de `positionAt`, a mesma conversao que as outras tools usam;
 * sem coluna nao da para apontar lugar nenhum, e o recado fica so no rodape.
 */
const editorError = computed<EditorError | null>(() => {
    const current = issue.value;

    if (current === null || current.column === undefined) {
        return null;
    }

    return {
        position: positionAt(text.value, current.line, current.column),
        message: errorMessage.value ?? '',
    };
});

async function runGenerate(): Promise<void> {
    const value = text.value;
    const request: DdlToMigrationRequest = {
        source: value,
        dialect: dialect.value,
        nowMs: Date.now(),
    };
    const bytes = byteLength(value);

    inputBytes.value = bytes;

    if (bytes > props.maxInputBytes) {
        tooLarge.value = true;
        outcome.value = null;
        busy.value = false;

        return;
    }

    tooLarge.value = false;

    let result: DdlToMigrationResult | null;

    if (bytes > WORKER_THRESHOLD) {
        busy.value = true;
        result = await client.run(request);
    } else {
        result = generateMigrations(request);
    }

    // Superado (ou o texto/dialeto mudou enquanto a conta rodava): quem pinta a
    // tela e o pedido mais novo.
    if (
        result === null ||
        text.value !== value ||
        dialect.value !== request.dialect
    ) {
        return;
    }

    busy.value = false;
    outcome.value = result;

    if (result.ok) {
        lastOutput.value = {
            files: result.files,
            tables: result.tables,
            columns: result.columns,
        };
    }
}

const generateSoon = useDebounceFn(() => {
    void runGenerate();
}, DEBOUNCE_MS);

/**
 * Como o proximo texto entra: um botao ja tem o que mostrar (`now`) ou foi
 * digitacao (`debounced`).
 */
let intake: 'now' | 'debounced' = 'debounced';

function onTextChange(): void {
    if (isEmpty.value) {
        intake = 'debounced';
        reset();

        return;
    }

    if (intake === 'now') {
        intake = 'debounced';
        void runGenerate();

        return;
    }

    generateSoon();
}

watch(text, onTextChange);

// O dialeto nao vem do painel de entrada, entao nao passa pelo `intake`:
// trocar a leitura e uma acao pronta, como um botao - gera ja.
watch(dialect, () => {
    if (!isEmpty.value) {
        void runGenerate();
    }
});

function reset(): void {
    outcome.value = null;
    // Texto vazio nao tem "ultima versao valida": a saida sai da tela.
    lastOutput.value = null;
    tooLarge.value = false;
    inputBytes.value = 0;
    busy.value = false;
    activeTab.value = '';
    copyFeedback.clear();
    fileError.clear();
}

/** Troca o documento inteiro: e o caminho de colar, abrir, exemplo e limpar. */
function applyText(next: string): void {
    fileError.clear();
    copyFeedback.clear();

    // Sem mudanca de texto nao ha `watch`: deixar o `intake` armado faria a
    // proxima tecla digitada ser processada fora do intervalo.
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
    applyText(DDL_SAMPLES[dialect.value]);
}

function clear(): void {
    applyText('');
}

function copyCode(): void {
    const file = activeFile.value;

    if (file === null) {
        return;
    }

    void copyFeedback.copy(file.code);
}

function download(): void {
    const file = activeFile.value;

    if (file === null) {
        return;
    }

    downloadText(file.filename, file.code);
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

/** O aviso do motor no idioma da tela; o motor so devolve codigos e dados. */
function warningText(warning: DdlWarning): string {
    return t(`tools.ddl-to-migration.warnings.${warning.code}`, {
        table: warning.table ?? '',
        column: warning.column ?? '',
        detail: warning.detail ?? '',
    });
}

const warningsTitle = computed(() =>
    t('tools.ddl-to-migration.warnings_title', {
        count: warnings.value.length,
    }),
);

const statsMessage = computed(() => {
    const current = shown.value;

    if (current === null) {
        return '';
    }

    const parts = [
        t('tools.ddl-to-migration.stats.tables', { count: current.tables }),
        t('tools.ddl-to-migration.stats.columns', { count: current.columns }),
    ];

    if (current.warnings.length > 0) {
        parts.push(
            t('tools.ddl-to-migration.stats.warnings', {
                count: current.warnings.length,
            }),
        );
    }

    return parts.join(' · ');
});

/** O recado do painel de saida, quando nao ha migration para mostrar. */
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

    if (error !== null) {
        return { text: error, error: true };
    }

    if (busy.value) {
        return { text: t('tools.ui.states.parsing'), error: false };
    }

    if (
        shown.value !== null &&
        shown.value.files.length === 0 &&
        !stale.value
    ) {
        return {
            text: t('tools.ddl-to-migration.states.no_tables'),
            error: false,
        };
    }

    return null;
});

/**
 * O recado do rodape: o erro do arquivo manda, depois o que acabou de
 * acontecer, depois o erro que deixou a saida defasada, e por ultimo a conta.
 */
const status = computed<{ text: string; error: boolean } | null>(() => {
    const fileMessage = fileError.message.value;

    if (fileMessage !== null) {
        return { text: fileMessage, error: true };
    }

    const feedbackText = copyFeedback.message.value;

    if (feedbackText !== null) {
        return { text: feedbackText, error: false };
    }

    if (stale.value) {
        return state.value;
    }

    return hasCode.value
        ? { text: statsMessage.value, error: false }
        : state.value;
});

onBeforeUnmount(() => {
    client.dispose();
});
</script>

<template>
    <ToolShell
        split-key="ddl-to-migration"
        :pane-labels="{
            input: t('tools.ddl-to-migration.panes.input'),
            output: t('tools.ddl-to-migration.panes.output'),
        }"
    >
        <template #actions>
            <ToolActionBar>
                <ToolButton
                    :label="t('tools.ui.actions.example')"
                    @click="loadExample"
                >
                    <template #icon>
                        <Sparkles class="size-3.5" />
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
                        :label="t('tools.ui.actions.copy')"
                        :disabled="!hasCode"
                        @click="copyCode"
                    >
                        <template #icon>
                            <Copy class="size-3.5" />
                        </template>
                    </ToolButton>

                    <ToolButton
                        :label="t('tools.ui.actions.download')"
                        :disabled="!hasCode"
                        @click="download"
                    >
                        <template #icon>
                            <Download class="size-3.5" />
                        </template>
                    </ToolButton>
                </template>
            </ToolActionBar>
        </template>

        <template #input-header>
            <Select v-model="dialect">
                <SelectTrigger
                    class="h-7 w-32 text-xs"
                    :aria-label="t('tools.ddl-to-migration.dialect')"
                    data-test="ddl-to-migration-dialect"
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem
                        v-for="item in DDL_DIALECTS"
                        :key="item"
                        :value="item"
                    >
                        {{ t(`tools.ddl-to-migration.dialects.${item}`) }}
                    </SelectItem>
                </SelectContent>
            </Select>
        </template>

        <template #input>
            <FileDropzone
                ref="dropzone"
                :accept="acceptAttribute(FILE_RULES)"
                testid="ddl-to-migration"
                @file="onFile"
            >
                <CodeEditor
                    v-model="text"
                    testid="ddl-to-migration-editor"
                    class="absolute inset-0"
                    :placeholder="t('tools.ui.states.empty')"
                    :error="editorError"
                    :extensions="[
                        sql({ dialect: highlighterOf(DEFAULT_DDL_DIALECT) }),
                    ]"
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
                data-test="ddl-to-migration-stale"
            >
                <TriangleAlert class="size-3.5" aria-hidden="true" />
                {{ t('tools.ui.states.stale_output') }}
            </p>

            <div class="relative min-h-0 flex-1 overflow-auto">
                <!--
                    O que o DDL trazia e o Laravel nao cobre: tabela, coluna e o
                    trecho, sem esconder o que foi gerado.
                -->
                <div
                    v-if="warnings.length > 0 && !stale"
                    role="status"
                    class="border-b border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
                    data-test="ddl-to-migration-warnings"
                >
                    <p class="flex items-center gap-1.5 font-medium">
                        <TriangleAlert class="size-3.5" aria-hidden="true" />
                        {{ warningsTitle }}
                    </p>
                    <ul class="mt-1 ml-5 list-disc space-y-0.5">
                        <li
                            v-for="(warning, index) in warnings"
                            :key="index"
                            data-test="ddl-to-migration-warning"
                        >
                            {{ warningText(warning) }}
                        </li>
                    </ul>
                </div>

                <Tabs v-if="files.length > 0" v-model="activeTab">
                    <TabsList class="m-3 w-fit max-w-full overflow-x-auto">
                        <TabsTrigger
                            v-for="file in files"
                            :key="file.table"
                            :value="file.table"
                            :data-test="`ddl-to-migration-tab-${file.table}`"
                        >
                            {{ file.table }}
                        </TabsTrigger>
                    </TabsList>

                    <div
                        v-if="activeFile !== null"
                        class="transition-opacity"
                        :class="stale ? 'opacity-50' : ''"
                    >
                        <p
                            class="bg-surface-muted border-y border-border px-3 py-1.5 font-mono text-xs text-subtle"
                            data-test="ddl-to-migration-filename"
                        >
                            {{ activeFile.filename }}
                        </p>

                        <pre
                            class="p-3 font-mono text-sm"
                            data-test="ddl-to-migration-output"
                            >{{ activeFile.code }}</pre>
                    </div>
                </Tabs>

                <p
                    v-else-if="state !== null"
                    role="status"
                    class="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm"
                    :class="state.error ? 'text-destructive' : 'text-subtle'"
                    data-test="ddl-to-migration-state"
                >
                    <TriangleAlert
                        v-if="state.error"
                        class="size-5"
                        aria-hidden="true"
                    />
                    {{ state.text }}
                </p>
            </div>
        </template>

        <template #status>
            <p
                v-if="status !== null"
                class="text-xs"
                :class="status.error ? 'text-destructive' : 'text-subtle'"
                data-test="ddl-to-migration-status"
            >
                {{ status.text }}
            </p>
        </template>
    </ToolShell>
</template>
