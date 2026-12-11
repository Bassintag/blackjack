import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/Button";
import { Segmented } from "@/components/Segmented";
import { useRulesStore } from "@/hooks/useRulesStore";
import { useStatsStore } from "@/hooks/useStatsStore";
import { actionNames, actions, toAction } from "@/lib/action";
import { summarizeRules } from "@/lib/rules";
import { ActionButton, ActionGrid } from "./-components/ActionButton";
import { HandArea } from "./-components/HandArea";
import { Verdict } from "./-components/Verdict";
import { type DrillFilter, useDrill } from "./-hooks/useDrill";
import { useShortcuts } from "./-hooks/useShortcuts";
import { useSwipe } from "./-hooks/useSwipe";
import { rankValue } from "./-lib/hand";

export const Route = createFileRoute("/")({
  validateSearch: (search): { drill?: string } =>
    typeof search.drill === "string" ? { drill: search.drill } : {},
  component: TrainPage,
});

function describeDealer(value: number) {
  if (value === 11) return "an ace";
  return value === 8 ? "an 8" : `a ${value}`;
}

function TrainPage() {
  const rules = useRulesStore((s) => s.rules);
  const { total, correct, streak, missed } = useStatsStore();
  const { drill } = Route.useSearch();
  const { hand, info, value, chosen, filter, round, isAllowed, answer, next } =
    useDrill(drill);
  const [showTotal, setShowTotal] = useState(false);
  const swipe = useSwipe(answer);
  useShortcuts(answer);

  const accuracy = total ? `${Math.round((100 * correct) / total)}%` : "–";
  const expected = value && toAction(value.action);
  const isCorrect = chosen != null && chosen === expected;

  const filters: { value: DrillFilter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "hard", label: "Hard" },
    { value: "soft", label: "Soft" },
    { value: "pair", label: "Pairs" },
    { value: "missed", label: `Missed ${missed.length}` },
  ];

  return (
    <div className="relative flex min-h-0 flex-1 flex-col desktop:overflow-clip">
      <div className="contents" inert={chosen != null}>
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 px-4 desktop:px-6 short:h-14">
          <div className="text-sm">
            <h1 className="sr-only">Train</h1>
            <div className="font-bold">
              <span className="text-xl font-black">{streak}</span> streak ·{" "}
              {accuracy} correct
            </div>
            <div>{summarizeRules(rules)}</div>
          </div>
          <Button
            aria-pressed={showTotal}
            onClick={() => setShowTotal((previous) => !previous)}
          >
            {showTotal ? "Hide total" : "Show total"}
          </Button>
        </header>
        <Segmented
          variant="bar"
          size="sm"
          aria-label="Drill"
          value={filter}
          onValueChange={(requested) => {
            if (requested !== "missed" || missed.length) next(requested);
          }}
          options={filters}
        />
        <HandArea
          hand={hand}
          round={round}
          playerLabel={showTotal ? `You · ${info.title}` : "You"}
          className="min-h-0 flex-1"
          {...swipe}
        />
        <ActionGrid className="shrink-0 p-4 desktop:p-6 short:py-2">
          {actionNames.map((action) => (
            <ActionButton
              key={action}
              action={action}
              disabled={!isAllowed(action)}
              onClick={() => answer(action)}
            />
          ))}
        </ActionGrid>
      </div>
      {chosen && expected && value && (
        <Verdict
          overlay
          correct={isCorrect}
          sentence={
            isCorrect
              ? `${actions[expected].label} is right.`
              : `You chose ${actions[chosen].label}. Play ${actions[expected].label}${value.action === "DoubleOrStand" ? ", or Stand if you can’t." : "."}`
          }
          situation={`${info.title} against ${describeDealer(rankValue(hand.dealer.rank))}`}
          evs={value.evs}
          onNext={() => next()}
        >
          {isCorrect && streak % 5 === 0 && (
            <div className="animate-slam bg-double px-4 py-2 text-4xl font-black text-ink [animation-delay:300ms] motion-reduce:animate-none">
              {streak} in a row!
            </div>
          )}
        </Verdict>
      )}
    </div>
  );
}
