"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Amount } from "@/components/ui/amount";
import { Badge } from "@/components/ui/badge";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import {
  CONDITION_LABEL,
  isLink,
  sourceLabel,
  valuedLabel,
  type CollectionItem,
  type Valuation,
} from "@/lib/collection";
import { money } from "@/lib/utils";

function toNumber(v: string): number | null {
  const n = parseFloat(v.replace(/,/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/* Value over time as a small line, with the all-in cost as a dashed baseline. */
function ValueHistory({ points, cost }: { points: Valuation[]; cost: number }) {
  if (points.length < 2) return null;
  const w = 320, h = 96, pad = 8;
  const values = points.map((p) => p.value);
  const min = Math.min(...values, cost), max = Math.max(...values, cost);
  const span = max - min || 1;
  const x = (i: number) => pad + (i * (w - pad * 2)) / (points.length - 1);
  const y = (v: number) => h - pad - ((v - min) / span) * (h - pad * 2);
  const line = points.map((p, i) => `${x(i)},${y(p.value)}`).join(" ");
  const first = points[0].value, last = points[points.length - 1].value;
  return (
    <figure className="rounded-[20px] bg-night p-4">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-24 w-full" role="img" aria-label={`Value went from $${money(first)} to $${money(last)} over ${points.length} appraisals. All-in cost $${money(cost)}.`}>
        <line x1={pad} x2={w - pad} y1={y(cost)} y2={y(cost)} stroke="#a3a39e" strokeDasharray="4 4" strokeWidth="1.5" />
        <polyline points={line} fill="none" stroke="#d4f36b" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={x(points.length - 1)} cy={y(last)} r="4" fill="#d4f36b" />
      </svg>
      <figcaption className="mt-2 flex justify-between text-caption font-normal text-on-night-muted">
        <span>Value over time</span>
        <span>Dashed line: what you paid</span>
      </figcaption>
    </figure>
  );
}

export function ItemSheet({
  item,
  onClose,
  onChanged,
}: {
  item: CollectionItem | null;
  onClose: () => void;
  onChanged: () => void;
}) {
  const authFetch = useAuthFetch();
  const [history, setHistory] = useState<Valuation[]>([]);
  const [value, setValue] = useState("");
  const [source, setSource] = useState("");
  const [selling, setSelling] = useState(false);
  const [salePrice, setSalePrice] = useState("");
  const [saleFees, setSaleFees] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setValue("");
    setSource(item?.price_source ?? "");
    setSelling(false);
    setSalePrice("");
    setSaleFees("");
    setError(null);
    setHistory([]);
    if (item) {
      authFetch(`/assets/${item.id}/valuations`)
        .then((r) => (r.ok ? r.json() : []))
        .then((rows) => setHistory(Array.isArray(rows) ? rows : []));
    }
  }, [item, authFetch]);

  if (!item) return null;

  async function run(fn: () => Promise<Response>) {
    setBusy(true);
    setError(null);
    try {
      const res = await fn();
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).detail || "That didn't save. Try again.");
      onChanged();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "That didn't save. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  const sold = item.is_sold;
  const detail = [
    item.quantity > 1 ? `${item.quantity} units` : null,
    item.condition ? CONDITION_LABEL[item.condition] : null,
    item.grade ? `${item.grader ? `${item.grader} ` : ""}${item.grade}` : null,
    item.item_code,
    item.storage ? `Kept: ${item.storage}` : null,
  ].filter(Boolean);

  return (
    <Sheet open={!!item} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full overflow-y-auto bg-canvas sm:max-w-md">
        <SheetHeader className="text-left">
          <SheetTitle className="font-display text-heading text-ink">{item.name}</SheetTitle>
          <SheetDescription className="text-body-sm text-ink-muted">
            {[item.collection || item.category, ...detail].join(" · ")}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 flex flex-col gap-5">
          {sold ? (
            <section className="grid grid-cols-2 gap-4 rounded-card bg-surface p-5">
              <div>
                <p className="text-caption font-normal text-ink-muted">Sold for</p>
                <p className="font-display text-title tabular text-ink">${money(item.sale_price)}</p>
              </div>
              <div>
                <p className="text-caption font-normal text-ink-muted">Profit after fees</p>
                <Amount value={item.net_profit ?? 0} className="text-title" />
              </div>
            </section>
          ) : (
            <section className="grid grid-cols-2 gap-4 rounded-card bg-surface p-5">
              <div>
                <p className="text-caption font-normal text-ink-muted">Worth now</p>
                <p className="font-display text-title tabular text-ink">${money(item.current_value)}</p>
              </div>
              <div>
                <p className="text-caption font-normal text-ink-muted">All-in cost</p>
                <p className="font-display text-title tabular text-ink">${money(item.purchase_price)}</p>
              </div>
              <div>
                <p className="text-caption font-normal text-ink-muted">Profit or loss</p>
                <Amount value={item.unrealised ?? 0} className="text-title" />
              </div>
              <div>
                <p className="text-caption font-normal text-ink-muted">If you sold today</p>
                <p className="font-display text-title tabular text-ink">${money(item.if_sold_today)}</p>
                {item.sale_fees_pct ? (
                  <p className="text-caption font-normal text-ink-muted">After {item.sale_fees_pct}% fees</p>
                ) : null}
              </div>
              <p className="col-span-2 flex flex-wrap items-center gap-2 text-caption font-normal text-ink-muted">
                {item.is_stale && <Badge tone="warn">Needs a fresh value</Badge>}
                {valuedLabel(item.valued_days_ago)}
                {item.price_source &&
                  (isLink(item.price_source) ? (
                    <a href={item.price_source} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4">
                      {sourceLabel(item.price_source)}
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                  ) : (
                    <span>· {item.price_source}</span>
                  ))}
              </p>
            </section>
          )}

          <ValueHistory points={history} cost={item.purchase_price} />

          {!sold && (
            <section className="flex flex-col gap-3 rounded-card bg-surface p-5">
              <h3 className="font-display text-title text-ink">Log an appraisal</h3>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Value today" figure prefix="$" placeholder={money(item.current_value)} value={value} onChange={(e) => setValue(e.target.value)} />
                <Field label="Source" placeholder="Link or where" value={source} onChange={(e) => setSource(e.target.value)} />
              </div>
              <p className="text-caption font-normal text-ink-muted">For the whole quantity. Sold listings beat asking prices.</p>
              <Button
                className="self-start"
                disabled={busy || toNumber(value) === null}
                onClick={async () => {
                  if (await run(() => authFetch(`/assets/${item.id}/valuations`, { method: "POST", body: JSON.stringify({ value: toNumber(value), source: source.trim() || null }) }))) {
                    setValue("");
                  }
                }}
              >
                Save value
              </Button>
            </section>
          )}

          {history.length > 0 && (
            <section className="rounded-card bg-surface p-5">
              <h3 className="mb-3 font-display text-title text-ink">Appraisals</h3>
              <ul className="flex flex-col divide-y divide-line">
                {[...history].reverse().map((v) => (
                  <li key={v.id} className="flex items-center justify-between gap-3 py-2 text-body-sm">
                    <span className="text-ink-muted">
                      {new Date(v.valued_at).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}
                      {v.source ? ` · ${sourceLabel(v.source)}` : ""}
                    </span>
                    <span className="font-mono tabular text-ink">${money(v.value)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {!sold &&
            (selling ? (
              <section className="flex flex-col gap-3 rounded-card bg-surface p-5">
                <h3 className="font-display text-title text-ink">Mark as sold</h3>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Sold for" figure prefix="$" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} />
                  <Field label="Fees paid" figure prefix="$" placeholder="0.00" value={saleFees} onChange={(e) => setSaleFees(e.target.value)} />
                </div>
                <p className="text-caption font-normal text-ink-muted">
                  The money lands in an account, so your next check-in picks it up. Tick "Sold an item" there too.
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setSelling(false)}>
                    Cancel
                  </Button>
                  <Button
                    disabled={busy || toNumber(salePrice) === null}
                    onClick={async () => {
                      const qs = new URLSearchParams({
                        sale_price: String(toNumber(salePrice)),
                        fees: String(toNumber(saleFees) ?? 0),
                        date_sold: new Date().toISOString().slice(0, 19),
                      });
                      if (await run(() => authFetch(`/assets/${item.id}/sell?${qs}`, { method: "PUT" }))) onClose();
                    }}
                  >
                    Save sale
                  </Button>
                </div>
              </section>
            ) : (
              <Button variant="outline" className="self-start" onClick={() => setSelling(true)}>
                Mark as sold
              </Button>
            ))}

          {error && (
            <p role="alert" className="rounded-[20px] bg-loss-soft px-4 py-3 text-body-sm text-loss">
              {error}
            </p>
          )}

          <Button
            variant="ghost"
            className="self-start text-loss"
            disabled={busy}
            onClick={async () => {
              if (!window.confirm(`Remove ${item.name} and its appraisal history? This can't be undone.`)) return;
              if (await run(() => authFetch(`/assets/${item.id}`, { method: "DELETE" }))) onClose();
            }}
          >
            <Trash2 aria-hidden="true" />
            Remove item
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
