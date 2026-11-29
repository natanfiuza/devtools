import type { DdlDialect } from '@/lib/ddl/types';

/**
 * Um plano de exemplo por dialeto, no formato mais comum de cada um: texto no
 * MySQL, PostgreSQL e SQLite, e XML no SQL Server.
 */
export const PLAN_SAMPLES: Record<DdlDialect, string> = {
    mysql: `+----+-------------+--------+------------+------+---------------+------+---------+------+------+----------+----------------------------------+
| id | select_type | table  | partitions | type | possible_keys | key  | key_len | ref  | rows | filtered | Extra                            |
+----+-------------+--------+------------+------+---------------+------+---------+------+------+----------+----------------------------------+
|  1 | SIMPLE      | users  | NULL       | ALL  | PRIMARY       | NULL | NULL    | NULL |   50 |   100.00 | NULL                             |
|  1 | SIMPLE      | orders | NULL       | ref  | idx_user      | idx  | 8       | u.id |  200 |   100.00 | Using where; Using filesort      |
+----+-------------+--------+------------+------+---------------+------+---------+------+------+----------+----------------------------------+`,
    pgsql: ` Nested Loop  (cost=0.29..12.75 rows=20 width=40)
   ->  Seq Scan on users  (cost=0.00..1.50 rows=50 width=8)
         Filter: (active = true)
   ->  Index Scan using orders_user_id_index on orders  (cost=0.29..0.47 rows=1 width=32)
         Index Cond: (user_id = users.id)
         Filter: (total > 100)`,
    sqlite: `QUERY PLAN
|--SCAN TABLE users
|--SEARCH TABLE orders USING INDEX idx_orders_user_id (user_id=?)
\`--USE TEMP B-TREE FOR ORDER BY`,
    sqlsrv: `<?xml version="1.0" encoding="utf-16"?>
<ShowPlanXML xmlns="http://schemas.microsoft.com/sqlserver/2004/07/showplan" Version="1.539" Build="16.0.1000.6">
  <BatchSequence>
    <Batch>
      <Statements>
        <StmtSimple StatementText="SELECT ...">
          <QueryPlan CachedPlanSize="32">
            <RelOp NodeId="0" PhysicalOp="Nested Loops" LogicalOp="Inner Join" EstimateRows="20" EstimatedTotalSubtreeCost="0.03">
              <NestedLoops>
                <RelOp NodeId="1" PhysicalOp="Clustered Index Scan" LogicalOp="Clustered Index Scan" EstimateRows="50" EstimatedTotalSubtreeCost="0.01">
                  <IndexScan>
                    <Object Database="[shop]" Schema="[dbo]" Table="[users]" Index="[PK_users]" />
                  </IndexScan>
                </RelOp>
                <RelOp NodeId="2" PhysicalOp="Index Seek" LogicalOp="Index Seek" EstimateRows="1" EstimatedTotalSubtreeCost="0.02">
                  <IndexSeek>
                    <Object Database="[shop]" Schema="[dbo]" Table="[orders]" Index="[idx_orders_user_id]" />
                  </IndexSeek>
                </RelOp>
              </NestedLoops>
            </RelOp>
          </QueryPlan>
        </StmtSimple>
      </Statements>
    </Batch>
  </BatchSequence>
</ShowPlanXML>`,
};
