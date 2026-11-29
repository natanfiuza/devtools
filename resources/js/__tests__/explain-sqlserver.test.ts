import { describe, expect, it } from 'vitest';
import { parsePlan } from '@/tools/sql-explain/lib/detect';
import type { PlanDocument, PlanNode } from '@/tools/sql-explain/lib/types';

/**
 * O plano XML do SQL Server.
 *
 * O leitor busca pelo `localName` (o namespace do ShowPlan muda de prefixo
 * entre ferramentas), cada `<RelOp>` e um no e o `<Object>` diz a tabela e o
 * indice. Os `<Warnings>` do proprio plano viram avisos do no.
 */

function documento(xml: string): PlanDocument {
    const result = parsePlan(xml, 'sqlsrv');

    if (!result.ok) {
        throw new Error(
            `o plano nao foi lido: ${JSON.stringify(result.issue)}`,
        );
    }

    return result.document;
}

const XML = `<ShowPlanXML xmlns="http://schemas.microsoft.com/sqlserver/2004/07/showplan">
  <BatchSequence><Batch><Statements><StmtSimple>
    <QueryPlan>
      <RelOp NodeId="0" PhysicalOp="Nested Loops" LogicalOp="Inner Join" EstimateRows="20" EstimatedTotalSubtreeCost="0.03">
        <NestedLoops>
          <RelOp NodeId="1" PhysicalOp="Clustered Index Scan" LogicalOp="Clustered Index Scan" EstimateRows="50" EstimatedTotalSubtreeCost="0.01">
            <IndexScan>
              <Object Database="[shop]" Schema="[dbo]" Table="[users]" Index="[PK_users]" />
            </IndexScan>
            <Warnings><PlanAffectingConvert ConvertIssue="Cardinality Estimate" /></Warnings>
          </RelOp>
          <RelOp NodeId="2" PhysicalOp="Index Seek" LogicalOp="Index Seek" EstimateRows="1" EstimatedTotalSubtreeCost="0.02">
            <IndexSeek>
              <Object Database="[shop]" Schema="[dbo]" Table="[orders]" Index="[idx_orders_user_id]" />
            </IndexSeek>
          </RelOp>
        </NestedLoops>
      </RelOp>
    </QueryPlan>
  </StmtSimple></Statements></Batch></BatchSequence>
</ShowPlanXML>`;

describe('plano XML do SQL Server', () => {
    it('le os RelOp em arvore, com tabela e indice do Object', () => {
        const document = documento(XML);
        const root = document.nodes[0] as PlanNode;

        expect(document.format).toBe('xml');
        expect(root.operation).toBe('Nested Loops');
        expect(root.extra).toEqual(['Logical: Inner Join']);
        expect(root.rows).toBe(20);
        expect(root.cost).toBe(0.03);
        expect(root.children).toHaveLength(2);

        const [scan, seek] = root.children;

        expect(scan?.operation).toBe('Clustered Index Scan');
        expect(scan?.target).toBe('users');
        expect(scan?.index).toBe('PK_users');
        expect(seek?.operation).toBe('Index Seek');
        expect(seek?.target).toBe('orders');
        expect(seek?.index).toBe('idx_orders_user_id');
    });

    it('aponta a varredura e o aviso do proprio plano', () => {
        const document = documento(XML);

        expect(document.findings).toEqual([
            {
                code: 'full-scan',
                nodeId: 2,
                detail: 'users',
            },
            {
                code: 'plan-warning',
                nodeId: 2,
                detail: 'PlanAffectingConvert: ConvertIssue=Cardinality Estimate',
            },
        ]);
        expect(document.warnings).toEqual([
            'PlanAffectingConvert: ConvertIssue=Cardinality Estimate',
        ]);
    });

    it('nao trata Index Seek como varredura', () => {
        const document = documento(`<ShowPlanXML><QueryPlan>
            <RelOp PhysicalOp="Index Seek" EstimateRows="1">
              <IndexSeek><Object Table="[orders]" Index="[idx]" /></IndexSeek>
            </RelOp>
          </QueryPlan></ShowPlanXML>`);

        expect(document.findings).toEqual([]);
    });

    it('recusa XML que nao e um plano', () => {
        const result = parsePlan('<a><b/></a>', 'sqlsrv');

        expect(result.ok).toBe(false);
    });
});
