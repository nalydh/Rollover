"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Gem, Loader2, Plus, Sparkles, Tag, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { Amount, formatCompact } from "@/components/ui/amount";
import { ChipToggle } from "@/components/ui/chip-toggle";
import { Input } from "@/components/ui/input";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { CONDITION_LABEL, valuedLabel, type CollectionData, type CollectionItem } from "@/lib/collection";
import { money } from "@/lib/utils";
import { ItemSheet } from "./components/ItemSheet";
import { AddItemSheet } from "./components/AddItemSheet";

/*
Your collection: a mini portfolio of the things you own, revalued monthly,
never weekly. Value, what you paid, profit or loss, what you'd clear if you
sold today, a monthly appraisal pass (stalest and most valuable first), and
a sold log. It counts towards net worth, never the cash you can use.
*/

/* A signed figure for a stat card: sign, compact amount and gain/loss colour on one line. */
function Signed({ value }: { value: number }) {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  const tone = value > 0 ? "text-gain" : value < 0 ? "text-loss" : "";
  return (
    <span className={`whitespace-nowrap ${tone}`}>
      <span aria-hidden="true">{`${sign}$${formatCompact(value)}`}</span>
      <span className="sr-only">{`${value > 0 ? "up" : value < 0 ? "down" : ""} $${money(Math.abs(value))}`}</span>
    </span>
  );
}

function toNumber(v: string): number | null {
  const n = parseFloat(v.replace(/,/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function AppraisalRow({ item, onSaved }: { item: CollectionItem; onSaved: () => void }) {
  const authFetch = useAuthFetch();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(keep: boolean) {
    setBusy(true);
    const v = keep ? item.current_value : toNumber(value);
    const res = await authFetch(`/assets/${item.id}/valuations`, {
      method: "POST",
      body: JSON.stringify({ value: v, source: keep ? item.price_source : item.price_source, note: keep ? "No change" : null }),
    });
    setBusy(false);
    if (res.ok) onSaved();
  }
  return (
    <li className="grid grid-cols-1 items-center gap-3 py-3 sm:grid-cols-[1fr_180px_auto]">
      <div className="min-w-0">
        <p className="truncate text-body font-medium text-ink">{item.name}</p>
        <p className="text-caption font-normal text-ink-muted">
          ${money(item.current_value)} · {valuedLabel(item.valued_days_ago)}
        </p>
      </div>
      <Input
        aria-label={`${item.name} value today`}
        inputMode="decimal"
        prefix="$"
        placeholder={money(item.current_value)}
        className="font-mono tabular text-right"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <div className="flex gap-2">
        <Button size="sm" variant="outline" disabled={busy} onClick={() => save(true)}>
          Same
        </Button>
        <Button size="sm" disabled={busy || toNumber(value) === null} onClick={() => save(false)}>
          Save
        </Button>
      </div>
    </li>
  );
}

export default function CollectionPage() {
  const authFetch = useAuthFetch();
  const [data, setData] = useState<CollectionData | null>(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<string | null>(null);
  const [openItem, setOpenItem] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [showSold, setShowSold] = useState(false);

  const load = useCallback(() => {
    authFetch("/assets/collection")
      .then(async (r) => {
        if (!r.ok) throw new Error();
        setData(await r.json());
      })
      .catch(() => setFailed(true));
  }, [authFetch]);

  useEffect(load, [load]);

  const byId = useMemo(() => {
    const m = new Map<number, CollectionItem>();
    data?.assets.forEach((a) => m.set(a.id, a));
    data?.sold.forEach((a) => m.set(a.id, a));
    return m;
  }, [data]);

  if (failed) return <p className="mx-auto max-w-5xl px-4 py-24 text-center text-body text-ink-muted">We couldn't load your collection. Refresh to try again.</p>;
  if (!data)
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-ink-muted">
        <Loader2 className="size-8 animate-spin" aria-hidden="true" />
      </div>
    );

  const { summary } = data;
  const groupOf = (a: CollectionItem) => a.collection || a.category || "Other";
  const shown = data.assets.filter((a) => !filter || groupOf(a) === filter);
  const queue = data.appraisal_pass.queue.map((id) => byId.get(id)).filter(Boolean) as CollectionItem[];
  const empty = data.assets.length === 0 && data.sold.length === 0;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[40px] font-bold leading-[44px] tracking-[-0.03em] text-ink">Your collection</h1>
          <p className="mt-2 text-body text-ink-muted">Revalued monthly, not weekly. It counts towards net worth, not the cash you can use.</p>
        </div>
        <Button variant="accent" onClick={() => setAdding(true)}>
          <Plus aria-hidden="true" />
          Add an item
        </Button>
      </header>

      {empty ? (
        <section className="flex flex-col items-start gap-4 rounded-card bg-surface p-8">
          <Gem className="size-8 text-ink-muted" aria-hidden="true" />
          <h2 className="font-display text-heading text-ink">Nothing here yet</h2>
          <p className="max-w-lg text-body text-ink-muted">
            Add cards, sealed product, sneakers or anything else you own. Log what you paid, check its value once a month, and see what you'd clear if you sold today.
          </p>
          <Button onClick={() => setAdding(true)}>
            <Plus aria-hidden="true" />
            Add your first item
          </Button>
        </section>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <StatCard tone="night" title="Worth now" icon={<Gem />} value={`$${formatCompact(summary.value)}`} srValue={`$${money(summary.value)}`}>
              <p className="text-body-sm text-on-night-muted">
                {summary.items} {summary.items === 1 ? "item" : "items"} · paid ${money(summary.cost)}
              </p>
            </StatCard>
            <StatCard title="Profit or loss" icon={<TrendingUp />} value={<Signed value={summary.unrealised} />}>
              <p className="text-body-sm text-ink-muted">On what you still hold, before selling fees.</p>
            </StatCard>
            <StatCard title="If you sold today" icon={<Tag />} value={`$${formatCompact(summary.if_sold_today)}`} srValue={`$${money(summary.if_sold_today)}`}>
              <p className="text-body-sm text-ink-muted">After the selling fees you've set.</p>
            </StatCard>
            <StatCard title="Sold so far" icon={<Sparkles />} value={<Signed value={summary.realised} />}>
              <p className="text-body-sm text-ink-muted">Profit after fees on {data.sold.length} sold.</p>
            </StatCard>
          </div>

          {/* Monthly appraisal pass */}
          <section aria-labelledby="pass-title" className="rounded-card bg-surface p-6">
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="pass-title" className="font-display text-title text-ink">This month's appraisal pass</h2>
                <p className="text-body-sm text-ink-muted">
                  {queue.length === 0
                    ? "Everything has a value from the last month. Nice and current."
                    : `${queue.length} to check, stalest and most valuable first. "Same" keeps today's value.`}
                </p>
              </div>
              {summary.stale > 0 && <Badge tone="warn">{summary.stale} over 90 days old</Badge>}
              {queue.length === 0 && <Badge tone="lime">Done for this month</Badge>}
            </header>
            {queue.length > 0 && (
              <ul className="mt-2 divide-y divide-line">
                {queue.slice(0, 6).map((item) => (
                  <AppraisalRow key={item.id} item={item} onSaved={load} />
                ))}
              </ul>
            )}
          </section>

          {/* Items */}
          <section aria-labelledby="items-title" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="items-title" className="font-display text-title text-ink">Items</h2>
              {data.collections.length > 1 && (
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by collection">
                  <ChipToggle pressed={filter === null} onPressedChange={() => setFilter(null)}>All</ChipToggle>
                  {data.collections.map((c) => (
                    <ChipToggle key={c.name} pressed={filter === c.name} onPressedChange={(on) => setFilter(on ? c.name : null)}>
                      {c.name} · ${formatCompact(c.value)}
                    </ChipToggle>
                  ))}
                </div>
              )}
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => setOpenItem(a.id)}
                    className="flex h-full w-full flex-col gap-3 rounded-card bg-surface p-5 text-left transition-colors hover:bg-surface-sunken"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-display text-title text-ink">{a.name}</p>
                        <p className="truncate text-caption font-normal text-ink-muted">
                          {[groupOf(a), a.quantity > 1 ? `×${a.quantity}` : null].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      {a.condition && (
                        <Badge tone={a.condition === "graded" ? "lavender" : "neutral"}>
                          {a.condition === "graded" && a.grade ? `${a.grader ?? ""} ${a.grade}`.trim() : CONDITION_LABEL[a.condition]}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <p className="font-display text-[28px] font-medium leading-8 tabular text-ink">${formatCompact(a.current_value ?? 0)}</p>
                        <p className="text-caption font-normal text-ink-muted">Paid ${money(a.purchase_price)}</p>
                      </div>
                      <Amount value={a.unrealised ?? 0} className="text-body-sm" />
                    </div>
                    <p className="text-caption font-normal text-ink-muted">
                      {a.is_stale ? <span className="text-warn">{valuedLabel(a.valued_days_ago)}</span> : valuedLabel(a.valued_days_ago)}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {/* Sold log */}
          {data.sold.length > 0 && (
            <section aria-labelledby="sold-title" className="rounded-card bg-surface p-6">
              <button
                type="button"
                id="sold-title"
                aria-expanded={showSold}
                onClick={() => setShowSold((s) => !s)}
                className="flex w-full items-center justify-between font-display text-title text-ink"
              >
                Sold log ({data.sold.length})
                <span className="text-body-sm text-ink-muted">{showSold ? "Hide" : "Show"}</span>
              </button>
              {showSold && (
                <table className="mt-4 w-full text-body-sm">
                  <thead>
                    <tr className="text-left text-caption font-normal text-ink-muted">
                      <th className="py-2 font-normal">Item</th>
                      <th className="py-2 font-normal">Sold</th>
                      <th className="py-2 text-right font-normal">For</th>
                      <th className="py-2 text-right font-normal">Profit after fees</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {data.sold.map((a) => (
                      <tr key={a.id} className="cursor-pointer hover:bg-surface-sunken" onClick={() => setOpenItem(a.id)}>
                        <td className="py-2 text-ink">{a.name}</td>
                        <td className="py-2 text-ink-muted">
                          {a.date_sold ? new Date(a.date_sold).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                        </td>
                        <td className="py-2 text-right font-mono tabular text-ink">${money(a.sale_price)}</td>
                        <td className="py-2 text-right">
                          <Amount value={a.net_profit ?? 0} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          )}
        </div>
      )}

      <ItemSheet item={openItem !== null ? byId.get(openItem) ?? null : null} onClose={() => setOpenItem(null)} onChanged={load} />
      <AddItemSheet open={adding} onOpenChange={setAdding} onAdded={load} collections={data.collections.map((c) => c.name)} />
    </main>
  );
}
