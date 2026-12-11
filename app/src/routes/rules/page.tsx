import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/Button";
import { PageHeader } from "@/components/PageHeader";
import { useRulesStore } from "@/hooks/useRulesStore";
import { RuleField } from "./-components/RuleField";
import { Stepper } from "./-components/Stepper";
import { presets } from "./-lib/presets";

export const Route = createFileRoute("/rules")({
  component: RulesPage,
});

function RulesPage() {
  const rules = useRulesStore((s) => s.rules);
  const setRules = useRulesStore((s) => s.setRules);

  return (
    <>
      <PageHeader title="Rules">Tables and drills follow these</PageHeader>
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4 p-4">
        <div className="flex gap-2">
          {Object.values(presets).map((preset) => (
            <Button
              key={preset.label}
              className="h-14 flex-1 font-black"
              onClick={() => setRules(preset.rules)}
            >
              {preset.label}
            </Button>
          ))}
        </div>
        <RuleField
          label="Dealer on soft 17"
          value={rules.dealerSoft17}
          onValueChange={(dealerSoft17) => setRules({ dealerSoft17 })}
          options={[
            { value: "Stand", label: "Stands" },
            { value: "Hit", label: "Hits" },
          ]}
        />
        <RuleField
          label="Dealer peek"
          value={rules.dealerPeek ? "on" : "off"}
          onValueChange={(value) => setRules({ dealerPeek: value === "on" })}
          options={[
            { value: "on", label: "Peeks" },
            { value: "off", label: "No peek" },
          ]}
        />
        <RuleField
          label="Blackjack pays"
          value={rules.blackjackPayout}
          onValueChange={(blackjackPayout) => setRules({ blackjackPayout })}
          options={[
            { value: "Ratio3to2", label: "3 : 2" },
            { value: "Ratio6to5", label: "6 : 5" },
          ]}
        />
        <RuleField
          label="Double after split"
          value={rules.doubleAfterSplitAllowed ? "on" : "off"}
          onValueChange={(value) =>
            setRules({ doubleAfterSplitAllowed: value === "on" })
          }
          options={[
            { value: "on", label: "Allowed" },
            { value: "off", label: "Not allowed" },
          ]}
        />
        <RuleField
          label="Surrender"
          value={rules.surrender}
          onValueChange={(surrender) => setRules({ surrender })}
          options={[
            { value: "None", label: "None" },
            { value: "Late", label: "Late" },
            { value: "Early", label: "Early" },
          ]}
        />
        <Stepper
          label="Max splits"
          value={rules.maxSplits}
          onValueChange={(maxSplits) => {
            if (maxSplits != null) setRules({ maxSplits });
          }}
          min={1}
          max={8}
        />
      </div>
    </>
  );
}
