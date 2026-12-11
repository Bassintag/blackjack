import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { SectionHeading } from "@/components/SectionHeading";
import { Segmented } from "@/components/Segmented";
import { useRulesStore } from "@/hooks/useRulesStore";
import { useStrategyTables } from "@/hooks/useStrategyTables";
import { cn } from "@/lib/cn";
import { summarizeRules } from "@/lib/rules";
import { CellDetail } from "./-components/CellDetail";
import { Legend } from "./-components/Legend";
import { StrategyTable } from "./-components/StrategyTable";
import { type Kind, toRows } from "./-lib/rows";

export const Route = createFileRoute("/tables")({
  component: TablesPage,
});

const kinds: { value: Kind; label: string }[] = [
  { value: "hard", label: "Hard" },
  { value: "soft", label: "Soft" },
  { value: "pair", label: "Pairs" },
];

function TablesPage() {
  const rules = useRulesStore((s) => s.rules);
  const strategy = useStrategyTables(rules);
  const tables = useMemo(
    () => ({
      hard: toRows(strategy.hard, "hard"),
      soft: toRows(strategy.soft, "soft"),
      pair: toRows(strategy.pair, "pair"),
    }),
    [strategy],
  );
  const summary = summarizeRules(rules);
  const [tab, setTab] = useState<Kind>("hard");
  const [selection, setSelection] = useState({
    hard: { value: 16, column: 8 },
    soft: { value: 18, column: 1 },
    pair: { value: 8, column: 8 },
  });

  const findRow = (kind: Kind) =>
    tables[kind].findIndex(
      (row) =>
        selection[kind].value >= row.from && selection[kind].value <= row.to,
    );

  const select = (kind: Kind, value: number, column: number) => {
    setTab(kind);
    setSelection((previous) => ({ ...previous, [kind]: { value, column } }));
  };

  const activeRow = tables[tab][findRow(tab)];
  const { value, column } = selection[tab];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader title="Tables" className="desktop:hidden">
        {summary}
      </PageHeader>
      <Segmented
        variant="bar"
        size="lg"
        aria-label="Table"
        className="desktop:hidden"
        value={tab}
        onValueChange={setTab}
        options={kinds}
      />
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 desktop:px-6">
        <div className="flex flex-col gap-4 desktop:flex-row desktop:justify-between">
          <div className="hidden text-sm font-bold desktop:block">
            {summary} · Rows: your hand · Columns: dealer card
          </div>
          <Legend className="desktop:gap-4" />
        </div>
        <div className="mt-4 grid items-start gap-6 desktop:grid-cols-3">
          {kinds.map((kind) => (
            <div
              key={kind.value}
              className={cn(kind.value !== tab && "hidden desktop:block")}
            >
              <SectionHeading className="mb-2 hidden desktop:block">
                {kind.label}
              </SectionHeading>
              <StrategyTable
                aria-label={`${kind.label} strategy`}
                rows={tables[kind.value]}
                selected={
                  kind.value === tab
                    ? {
                        row: findRow(kind.value),
                        column: selection[kind.value].column,
                      }
                    : undefined
                }
                onSelect={(position) => {
                  const row = tables[kind.value][position.row];
                  if (!row) return;
                  const current = selection[kind.value].value;
                  const isInRow = current >= row.from && current <= row.to;
                  select(
                    kind.value,
                    isInRow ? current : row.from,
                    position.column,
                  );
                }}
              />
            </div>
          ))}
        </div>
      </div>
      {activeRow && (
        <CellDetail
          kind={tab}
          row={activeRow}
          column={column}
          onColumnChange={(next) => select(tab, value, next)}
        />
      )}
    </div>
  );
}
