import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { SectionHeading } from "@/components/SectionHeading";
import { Segmented } from "@/components/Segmented";
import { useStatsStore } from "@/hooks/useStatsStore";
import type { Kind } from "@/routes/index/-lib/hand";
import { Heatmap } from "./-components/Heatmap";
import { MissList } from "./-components/MissList";
import { toMistakeRows } from "./-lib/mistakes";

export const Route = createFileRoute("/progress")({
  component: ProgressPage,
});

const kinds: { value: Kind; label: string }[] = [
  { value: "hard", label: "Hard" },
  { value: "soft", label: "Soft" },
  { value: "pair", label: "Pairs" },
];

function ProgressPage() {
  const { total, correct, bestStreak, missed, mistakes } = useStatsStore();
  const [kind, setKind] = useState<Kind>("hard");
  const recent = missed.slice(-5).reverse();

  return (
    <>
      <PageHeader title="Progress" />
      <div className="shrink-0 bg-red p-4 text-white desktop:px-6">
        {total ? (
          <>
            <div className="text-stat font-black tracking-tighter">
              {Math.round((100 * correct) / total)}%
            </div>
            <div className="font-bold">
              correct over {total} {total === 1 ? "hand" : "hands"} · best
              streak {bestStreak}
            </div>
          </>
        ) : (
          <>
            <div className="text-4xl font-black">No hands yet.</div>
            <Link to="/" className="inline-block py-2 font-bold underline">
              Start training →
            </Link>
          </>
        )}
      </div>
      <div className="grid shrink-0 items-start gap-6 p-4 desktop:grid-cols-2 desktop:px-6">
        <section className="flex flex-col gap-2">
          <SectionHeading>Where you miss</SectionHeading>
          <Segmented
            size="sm"
            aria-label="Hand type"
            value={kind}
            onValueChange={setKind}
            options={kinds}
          />
          <div className="text-xs">
            Number = mistakes. Columns: dealer card.
          </div>
          <Heatmap
            aria-label="Mistakes by hand and dealer card"
            rows={toMistakeRows(mistakes, kind)}
          />
        </section>
        <section className="flex flex-col gap-2">
          <SectionHeading>To drill</SectionHeading>
          {recent.length ? (
            <MissList attempts={recent} />
          ) : (
            <div className="text-sm">Nothing to drill.</div>
          )}
        </section>
      </div>
    </>
  );
}
