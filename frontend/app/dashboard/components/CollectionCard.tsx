"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Gem } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Amount, formatCompact } from "@/components/ui/amount";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import type { CollectionData } from "@/lib/collection";

/* Dashboard summary of the collection, linking to the full page. */
export function CollectionCard({ onReady }: { onReady?: () => void }) {
  const authFetch = useAuthFetch();
  const [data, setData] = useState<CollectionData | null>(null);

  useEffect(() => {
    authFetch("/assets/collection")
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .catch(() => setData(null))
      .finally(() => onReady?.());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authFetch]);

  const s = data?.summary;
  const due = data?.appraisal_pass.queue.length ?? 0;
  const empty = !data || (data.assets.length === 0 && data.sold.length === 0);

  return (
    <section aria-labelledby="collection-card-title" className="flex flex-col gap-5 rounded-card bg-surface p-6">
      <header className="flex items-center gap-3">
        <span aria-hidden="true" className="inline-flex size-chip items-center justify-center rounded-full bg-surface-sunken">
          <Gem className="size-5" />
        </span>
        <h2 id="collection-card-title" className="flex-1 font-display text-title text-ink">
          Your collection
        </h2>
        {due > 0 && <Badge tone="warn">{due} to revalue</Badge>}
      </header>

      {empty || !s ? (
        <p className="text-body-sm text-ink-muted">
          Track cards, sealed product or anything else you own: what you paid, what it's worth, and your profit or loss.
        </p>
      ) : (
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <dt className="text-caption font-normal text-ink-muted">Worth now</dt>
            <dd className="font-display text-title tabular text-ink">${formatCompact(s.value)}</dd>
          </div>
          <div>
            <dt className="text-caption font-normal text-ink-muted">Paid</dt>
            <dd className="font-display text-title tabular text-ink">${formatCompact(s.cost)}</dd>
          </div>
          <div>
            <dt className="text-caption font-normal text-ink-muted">Profit or loss</dt>
            <dd className="text-title">
              <Amount value={s.unrealised} compact />
            </dd>
          </div>
          <div>
            <dt className="text-caption font-normal text-ink-muted">If sold today</dt>
            <dd className="font-display text-title tabular text-ink">${formatCompact(s.if_sold_today)}</dd>
          </div>
        </dl>
      )}

      <Button asChild variant="outline" className="self-start">
        <Link href="/collection">
          {empty ? "Start your collection" : due > 0 ? "Do this month's appraisal" : "Open your collection"}
          <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </section>
  );
}
