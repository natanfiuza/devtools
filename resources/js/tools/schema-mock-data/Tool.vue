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
import { Input } from '@/components/ui/input';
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
import { generateMockData } from './lib/generate';
import { MOCK_SAMPLES } from './lib/samples';
import { createSchemaMockDataWorker } from './schema-mock-data.workerHost';
import type {
    GeneratedMockFile,
    SchemaMockDataRequest,
    SchemaMockDataResult,
} from './types';

/*
 * O DDL a esquerda, as factories e o seeder a direita.
 *
 * A semente e as linhas ficam no painel de **entrada**, junto do dialeto no
 * cabecalho: elas sao a leitura do texto, nao a saida. Os dois numeros sao
 * validados na hora (semente 0 a 999999999, linhas 1 a 200) e o recado e
 * traduzido; com um valor invalido a saida atual fica na tela e nada e gerado.
 *
 * O mock e deterministico: a mesma fonte, a mesma semente e as mesmas linhas
 * dao sempre a mesma saida, e e isso que permite a pessoa repetir um dado de
 * demonstracao. A saida tem uma aba por Factory (na ordem do DDL) e o
 * `DemoSeeder` no fim; os inserts do seeder seguem a ordem topologica de FK,
 * com o pai antes do filho.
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

/** A semente escolhida: cabe num inteiro positivo e e lembrada pela pessoa. */
const SEED_MIN = 0;
const SEED_MAX = 999_999_999;

/** Linhas por tabela: o suficiente para a demo e o dado de leitura. */
const ROWS_MIN = 1;
const ROWS_MAX = 200;

/** O que a caixa de arquivo aceita; o mesmo vale para o `accept` do seletor. */
const FILE_RULES: Pick<FileRules, 'extensions' | 'types'> = {
    extensions: ['.sql', '.txt'],
    types: ['application/sql', 'text/plain'],
};

/** O texto do painel de entrada - a fonte da verdade da tela. */
const text = ref('');
/**
 * Os dois numeros ficam como texto (o `Input` numera o valor): o vazio e
 * invalido, e nao zero.
 */
const seedText = ref<string | number>('42');
const rowsText = ref<string | number>('10');

/** O resultado da geracao. `shallowRef`: o resultado nao precisa ser reativo. */
const outcome = shallowRef<SchemaMockDataResult | null>(null);
const busy = ref(false);
const tooLarge = ref(false);
const inputBytes = ref(0);

/** A leitura do DDL, que o Exemplo tambem segue. */
const dialect = ref<DdlDialect>(DEFAULT_DDL_DIALECT);

/** A aba aberta, pelo nome do arquivo. */
const activeTab = ref('');

const copyFeedback = useCopyFeedback();
const fileError = useFileError(
    () => props.maxInputBytes,
    () => t('tools.schema-mock-data.file_types'),
);

const dropzone = useTemplateRef<InstanceType<typeof FileDropzone>>('dropzone');

const client = createWorkerClient<SchemaMockDataRequest, SchemaMockDataResult>(
    createSchemaMockDataWorker,
    (request) => generateMockData(request),
);

function integerInRange(
    value: string | number,
    min: number,
    max: number,
): number | null {
    const trimmed = String(value).trim();

    if (trimmed === '') {
        return null;
    }

    const parsed = Number(trimmed);

    return Number.isInteger(parsed) && parsed >= min && parsed <= max
        ? parsed
        : null;
}

/** A semente valida, ou `null` quando o campo esta vazio/fora da faixa. */
const seedValue = computed(() =>
    integerInRange(seedText.value, SEED_MIN, SEED_MAX),
);

/** As linhas validas, ou `null` quando o campo esta vazio/fora da faixa. */
const rowsValue = computed(() =>
    integerInRange(rowsText.value, ROWS_MIN, ROWS_MAX),
);

/** O recado do controle invalido: o caminho de geracao para aqui. */
const controlsError = computed<string | null>(() => {
    if (seedValue.value === null) {
        return t('tools.schema-mock-data.controls.seed_error', {
            min: SEED_MIN,
            max: SEED_MAX,
        });
    }

    if (rowsValue.value === null) {
        return t('tools.schema-mock-data.controls.rows_error', {
            min: ROWS_MIN,
            max: ROWS_MAX,
        });
    }

    return null;
});

const isEmpty = computed(() => text.value.trim() === '');

/** Os arquivos da ultima entrada valida: e o que fica na tela quando a nova falha. */
const lastOutput = shallowRef<{
    files: GeneratedMockFile[];
    tables: number;
    columns: number;
    rows: number;
} | null>(null);

/** Nao ha mock valido para o texto atual: a saida na tela e a anterior. */
const stale = computed(
    () =>
        !(outcome.value?.ok ?? false) &&
        !isEmpty.value &&
        lastOutput.value !== null,
);

/** O que a tela mostra: o resultado de agora, ou o da ultima entrada valida. */
const shown = computed<{
    files: GeneratedMockFile[];
    warnings: DdlWarning[];
    tables: number;
    columns: number;
    rows: number;
} | null>(() => {
    const current = outcome.value;

    if (current !== null && current.ok) {
        return {
            files: current.files,
            warnings: current.warnings,
            tables: current.tables,
            columns: current.columns,
            rows: current.rows,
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
              rows: last.rows,
          }
        : null;
});

const files = computed(() => shown.value?.files ?? []);
const warnings = computed(() => shown.value?.warnings ?? []);

const activeFile = computed(
    () =>
        files.value.find((file) => file.filename === activeTab.value) ??
        files.value[0] ??
        null,
);

const hasCode = computed(() => activeFile.value !== null);

// O conjunto de arquivos mudou: a aba aberta volta para a primeira quando some.
watch(files, (list) => {
    if (list.some((file) => file.filename === activeTab.value)) {
        return;
    }

    activeTab.value = list[0]?.filename ?? '';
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

    const message = t(`tools.schema-mock-data.errors.${current.code}`, {
        table: current.table ?? '',
        detail: current.detail ?? '',
    });

    return current.column === undefined
        ? message
        : t('tools.schema-mock-data.error_at', {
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
    const seed = seedValue.value;
    const rows = rowsValue.value;

    // Controle invalido e recusado antes de qualquer conta: o recado esta no
    // rodape, e a saida anterior continua na tela.
    if (seed === null || rows === null) {
        return;
    }

    const request: SchemaMockDataRequest = {
        source: value,
        dialect: dialect.value,
        seed,
        rows,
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

    let result: SchemaMockDataResult | null;

    if (bytes > WORKER_THRESHOLD) {
        busy.value = true;
        result = await client.run(request);
    } else {
        result = generateMockData(request);
    }

    // Superado (ou o texto/dialeto/controles mudaram enquanto a conta rodava):
    // quem pinta a tela e o pedido mais novo.
    if (
        result === null ||
        text.value !== value ||
        dialect.value !== request.dialect ||
        seedValue.value !== request.seed ||
        rowsValue.value !== request.rows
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
            rows: result.rows,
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

// Os numeros sao digitados: valem depois da pausa, como o texto.
watch([seedValue, rowsValue], () => {
    if (!isEmpty.value) {
        generateSoon();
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
    applyText(MOCK_SAMPLES[dialect.value]);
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
    return t(`tools.schema-mock-data.warnings.${warning.code}`, {
        table: warning.table ?? '',
        column: warning.column ?? '',
        detail: warning.detail ?? '',
    });
}

const warningsTitle = computed(() =>
    t('tools.schema-mock-data.warnings_title', {
        count: warnings.value.length,
    }),
);

const statsMessage = computed(() => {
    const current = shown.value;

    if (current === null) {
        return '';
    }

    const parts = [
        t('tools.schema-mock-data.stats.tables', { count: current.tables }),
        t('tools.schema-mock-data.stats.columns', { count: current.columns }),
        t('tools.schema-mock-data.stats.rows', { count: current.rows }),
    ];

    if (current.warnings.length > 0) {
        parts.push(
            t('tools.schema-mock-data.stats.warnings', {
                count: current.warnings.length,
            }),
        );
    }

    return parts.join(' · ');
});

/** O recado do painel de saida, quando nao ha arquivo para mostrar. */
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

    const control = controlsError.value;

    if (control !== null) {
        return { text: control, error: true };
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
            text: t('tools.schema-mock-data.states.no_tables'),
            error: false,
        };
    }

    return null;
});

/**
 * O recado do rodape: o erro do arquivo manda, depois o que acabou de
 * acontecer, depois o controle invalido, depois o erro que deixou a saida
 * defasada, e por ultimo a conta.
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

    const control = controlsError.value;

    if (control !== null) {
        return { text: control, error: true };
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
        split-key="schema-mock-data"
        :pane-labels="{
            input: t('tools.schema-mock-data.panes.input'),
            output: t('tools.schema-mock-data.panes.output'),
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
                    :aria-label="t('tools.schema-mock-data.dialect')"
                    data-test="schema-mock-data-dialect"
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem
                        v-for="item in DDL_DIALECTS"
                        :key="item"
                        :value="item"
                    >
                        {{ t(`tools.schema-mock-data.dialects.${item}`) }}
                    </SelectItem>
                </SelectContent>
            </Select>
        </template>

        <template #input>
            <!--
        A semente e as linhas sao a leitura do DDL: o mesmo esquema com outra
        semente e outro dado de demonstracao, e com as mesmas, o mesmo dado.
      -->
            <div
                class="flex flex-wrap items-start gap-3 border-b border-border px-3 py-2"
            >
                <div class="space-y-0.5">
                    <label
                        for="schema-mock-data-seed"
                        class="block text-[11px] font-medium tracking-wide text-subtle uppercase"
                    >
                        {{ t('tools.schema-mock-data.controls.seed') }}
                    </label>

                    <Input
                        id="schema-mock-data-seed"
                        v-model="seedText"
                        type="number"
                        inputmode="numeric"
                        :min="SEED_MIN"
                        :max="SEED_MAX"
                        class="h-7 w-28 text-xs"
                        :aria-invalid="seedValue === null"
                        data-test="schema-mock-data-seed"
                    />
                </div>

                <div class="space-y-0.5">
                    <label
                        for="schema-mock-data-rows"
                        class="block text-[11px] font-medium tracking-wide text-subtle uppercase"
                    >
                        {{ t('tools.schema-mock-data.controls.rows') }}
                    </label>

                    <Input
                        id="schema-mock-data-rows"
                        v-model="rowsText"
                        type="number"
                        inputmode="numeric"
                        :min="ROWS_MIN"
                        :max="ROWS_MAX"
                        class="h-7 w-20 text-xs"
                        :aria-invalid="rowsValue === null"
                        data-test="schema-mock-data-rows"
                    />
                </div>

                <p
                    v-if="controlsError !== null"
                    role="status"
                    class="mt-4 text-xs text-destructive"
                    data-test="schema-mock-data-controls-error"
                >
                    {{ controlsError }}
                </p>
            </div>

            <FileDropzone
                ref="dropzone"
                :accept="acceptAttribute(FILE_RULES)"
                testid="schema-mock-data"
                @file="onFile"
            >
                <CodeEditor
                    v-model="text"
                    testid="schema-mock-data-editor"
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
                data-test="schema-mock-data-stale"
            >
                <TriangleAlert class="size-3.5" aria-hidden="true" />
                {{ t('tools.ui.states.stale_output') }}
            </p>

            <div class="relative min-h-0 flex-1 overflow-auto">
                <!--
                    O que o DDL trazia e o Laravel nao cobre (tipo sem emissor,
                    ciclo de FK, singular incerto): tabela, coluna e o trecho,
                    sem esconder o que foi gerado.
                -->
                <div
                    v-if="warnings.length > 0 && !stale"
                    role="status"
                    class="border-b border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
                    data-test="schema-mock-data-warnings"
                >
                    <p class="flex items-center gap-1.5 font-medium">
                        <TriangleAlert class="size-3.5" aria-hidden="true" />
                        {{ warningsTitle }}
                    </p>
                    <ul class="mt-1 ml-5 list-disc space-y-0.5">
                        <li
                            v-for="(warning, index) in warnings"
                            :key="index"
                            data-test="schema-mock-data-warning"
                        >
                            {{ warningText(warning) }}
                        </li>
                    </ul>
                </div>

                <Tabs v-if="files.length > 0" v-model="activeTab">
                    <TabsList class="m-3 w-fit max-w-full overflow-x-auto">
                        <TabsTrigger
                            v-for="file in files"
                            :key="file.filename"
                            :value="file.filename"
                            :data-test="`schema-mock-data-tab-${file.filename}`"
                        >
                            {{ file.filename }}
                        </TabsTrigger>
                    </TabsList>

                    <div
                        v-if="activeFile !== null"
                        class="transition-opacity"
                        :class="stale ? 'opacity-50' : ''"
                    >
                        <p
                            class="bg-surface-muted border-y border-border px-3 py-1.5 font-mono text-xs text-subtle"
                            data-test="schema-mock-data-filename"
                        >
                            {{ activeFile.filename }}
                        </p>

                        <pre
                            class="p-3 font-mono text-sm"
                            data-test="schema-mock-data-output"
                            >{{ activeFile.code }}</pre>
                    </div>
                </Tabs>

                <p
                    v-else-if="state !== null"
                    role="status"
                    class="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm"
                    :class="state.error ? 'text-destructive' : 'text-subtle'"
                    data-test="schema-mock-data-state"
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
                data-test="schema-mock-data-status"
            >
                {{ status.text }}
            </p>
        </template>
    </ToolShell>
</template>
