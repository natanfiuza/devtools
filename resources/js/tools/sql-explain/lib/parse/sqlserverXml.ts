import { node, parseNumber, type RawPlanNode } from './util';

/**
 * O plano de execucao XML do SQL Server (ShowPlan).
 *
 * O documento usa o namespace do ShowPlan, mas o leitor busca pelo `localName`
 * - nunca por seletor com namespace - porque o mesmo XML chega com prefixo
 * diferente de ferramenta para ferramenta. Cada `<RelOp>` e um no; o objeto
 * (`<Object Table=... Index=...>`) diz em que tabela/indice a operacao mexe, e
 * os `<Warnings>` do proprio plano viram avisos do no.
 */

function localName(element: Element): string {
    return element.localName;
}

function attribute(element: Element, name: string): string | undefined {
    const value = element.getAttribute(name);

    if (value === null || value.trim() === '') {
        return undefined;
    }

    return value.trim();
}

function unbracket(value: string): string {
    return value.replace(/^\[/, '').replace(/\]$/, '');
}

function ancestors(element: Element): Element[] {
    const list: Element[] = [];
    let current = element.parentElement;

    while (current !== null) {
        list.push(current);
        current = current.parentElement;
    }

    return list;
}

function isRelOp(element: Element): boolean {
    return localName(element) === 'RelOp';
}

function nearestRelOp(element: Element | null): Element | null {
    let current = element;

    while (current !== null) {
        if (isRelOp(current)) {
            return current;
        }

        current = current.parentElement;
    }

    return null;
}

/**
 * Os descendentes que pertencem a este `RelOp`: a busca nao entra nos filhos
 * que sao outro `RelOp` (eles tem a sua propria leitura).
 */
function ownDescendants(
    relOp: Element,
    match: (element: Element) => boolean,
): Element[] {
    const found: Element[] = [];

    function walk(element: Element): void {
        for (const child of Array.from(element.children)) {
            if (isRelOp(child)) {
                // O filho RelOp pertence ao proprio no: nao desce nele.
                if (child !== relOp && match(child)) {
                    found.push(child);
                }

                continue;
            }

            if (match(child)) {
                found.push(child);
            }

            walk(child);
        }
    }

    walk(relOp);

    return found;
}

function ownRelOps(relOp: Element): Element[] {
    return ownDescendants(relOp, isRelOp);
}

function warningsOf(relOp: Element): string[] {
    const warnings: string[] = [];

    for (const block of ownDescendants(
        relOp,
        (element) => localName(element) === 'Warnings',
    )) {
        function walk(element: Element): void {
            for (const child of Array.from(element.children)) {
                const attributes = Array.from(child.attributes)
                    .map((item) => `${item.name}=${item.value}`)
                    .join(', ');

                warnings.push(
                    attributes === ''
                        ? localName(child)
                        : `${localName(child)}: ${attributes}`,
                );
                walk(child);
            }
        }

        walk(block);
    }

    return warnings;
}

function relOpNode(relOp: Element): RawPlanNode {
    const physical = attribute(relOp, 'PhysicalOp');
    const logical = attribute(relOp, 'LogicalOp');
    const current = node({ operation: physical ?? logical ?? 'RelOp' });

    if (
        physical !== undefined &&
        logical !== undefined &&
        physical !== logical
    ) {
        current.extra.push(`Logical: ${logical}`);
    }

    const rows = parseNumber(attribute(relOp, 'EstimateRows'));

    if (rows !== undefined) {
        current.rows = rows;
    }

    const cost = parseNumber(attribute(relOp, 'EstimatedTotalSubtreeCost'));

    if (cost !== undefined) {
        current.cost = cost;
    }

    const object = ownDescendants(
        relOp,
        (element) =>
            localName(element) === 'Object' &&
            attribute(element, 'Table') !== undefined,
    )[0];

    if (object !== undefined) {
        const table = attribute(object, 'Table');

        if (table !== undefined) {
            current.target = unbracket(table);
        }

        const index = attribute(object, 'Index');

        if (index !== undefined) {
            current.index = unbracket(index);
        }
    }

    current.warnings = warningsOf(relOp);
    current.children = ownRelOps(relOp).map(relOpNode);

    return current;
}

export function parseSqlServerXml(source: string): RawPlanNode[] | null {
    if (typeof DOMParser === 'undefined') {
        return null;
    }

    const document = new DOMParser().parseFromString(source, 'text/xml');

    if (
        document.documentElement === null ||
        document.getElementsByTagName('parsererror').length > 0
    ) {
        return null;
    }

    const all = Array.from(document.documentElement.getElementsByTagName('*'))
        .concat([document.documentElement])
        .filter(isRelOp);

    if (all.length === 0) {
        return null;
    }

    const roots = all.filter(
        (element) =>
            nearestRelOp(element.parentElement) === null &&
            ancestors(element).every((ancestor) => !isRelOp(ancestor)),
    );

    return roots.length > 0 ? roots.map(relOpNode) : null;
}
