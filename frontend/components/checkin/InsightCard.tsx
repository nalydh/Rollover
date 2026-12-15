import { Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Insight } from "@/lib/checkin";

/*
InsightCard: the insight of the week. One plain-language finding, never a
formula. Lessons (First Moves) arrive with Resources; until then the card
just names the habit it relates to.
*/
const LESSON_LABEL: Record<string, string> = {
  "pay-yourself-first": "Pay yourself first",
  "build-a-buffer": "Build a buffer",
};

export function InsightCard({ insight, className }: { insight: Insight; className?: string }) {
  return (
    <section
      aria-labelledby="insight-title"
      className={cn("flex flex-col gap-4 rounded-card bg-lavender p-6 text-on-lavender", className)}
    >
      <header className="flex items-center gap-3">
        <span aria-hidden="true" className="inline-flex size-chip items-center justify-center rounded-full bg-ink/10">
          <Lightbulb className="size-5" />
        </span>
        <p className="font-display text-caption uppercase tracking-[0.12em]">Insight of the week</p>
      </header>
      <div className="space-y-2">
        <h3 id="insight-title" className="font-display text-heading">
          {insight.title}
        </h3>
        <p className="text-body">{insight.body}</p>
      </div>
      {insight.lesson && LESSON_LABEL[insight.lesson] && (
        <p className="text-body-sm">
          Related habit: <span className="font-medium">{LESSON_LABEL[insight.lesson]}</span>
        </p>
      )}
    </section>
  );
}
