"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { CONDITION_LABEL, ITEM_TYPES, type Condition } from "@/lib/collection";
import { cn } from "@/lib/utils";

function toNumber(v: string): number | null {
  const n = parseFloat(v.replace(/,/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function Select({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-2">
      <span className="pl-1 text-label text-ink-muted">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="h-control rounded-full border border-control-edge bg-surface px-5 text-body text-ink">
        {children}
      </select>
    </label>
  );
}

export function AddItemSheet({
  open,
  onOpenChange,
  onAdded,
  collections,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdded: () => void;
  collections: string[];
}) {
  const authFetch = useAuthFetch();
  const [name, setName] = useState("");
  const [type, setType] = useState("Collectibles");
  const [collection, setCollection] = useState("");
  const [condition, setCondition] = useState<Condition | "">("sealed");
  const [grade, setGrade] = useState("");
  const [grader, setGrader] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [cost, setCost] = useState("");
  const [value, setValue] = useState("");
  const [source, setSource] = useState("");
  const [fees, setFees] = useState("");
  const [itemCode, setItemCode] = useState("");
  const [storage, setStorage] = useState("");
  const [acquired, setAcquired] = useState(() => new Date().toISOString().slice(0, 10));
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCollectible = type === "Collectibles";
  const valid = name.trim() && toNumber(cost) !== null && (Number(quantity) || 0) >= 1;

  function reset() {
    setName(""); setCollection(""); setGrade(""); setGrader(""); setQuantity("1"); setCost("");
    setValue(""); setSource(""); setFees(""); setItemCode(""); setStorage(""); setMore(false); setError(null);
  }

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const res = await authFetch("/assets/", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          category: type,
          purchase_price: toNumber(cost),
          market_value: toNumber(value),
          date_acquired: `${acquired}T00:00:00`,
          quantity: Math.max(1, Math.floor(Number(quantity) || 1)),
          condition: isCollectible && condition ? condition : null,
          grade: isCollectible && condition === "graded" && grade.trim() ? grade.trim() : null,
          grader: isCollectible && condition === "graded" && grader.trim() ? grader.trim() : null,
          collection: collection.trim() || null,
          item_code: itemCode.trim() || null,
          storage: storage.trim() || null,
          sale_fees_pct: toNumber(fees),
          price_source: source.trim() || null,
        }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).detail || "That didn't save. Try again.");
      reset();
      onAdded();
      onOpenChange(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "That didn't save. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto bg-canvas sm:max-w-md">
        <SheetHeader className="text-left">
          <SheetTitle className="font-display text-heading text-ink">Add to your collection</SheetTitle>
          <SheetDescription className="text-body-sm text-ink-muted">
            Things you own count towards net worth, not the cash you can use.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 flex flex-col gap-4">
          <Field label="Name" placeholder="e.g. Evolving Skies booster box" value={name} onChange={(e) => setName(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Type" value={type} onChange={setType}>
              {ITEM_TYPES.map((t) => (
                <option key={t} value={t}>{t === "Collectibles" ? "Collectible" : t}</option>
              ))}
            </Select>
            <Field label="Quantity" inputMode="numeric" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          </div>
          <Field
            label={isCollectible ? "Collection or set" : "Group (optional)"}
            placeholder={isCollectible ? "e.g. Pokémon TCG" : "e.g. Home office"}
            value={collection}
            onChange={(e) => setCollection(e.target.value)}
            list="collection-names"
          />
          <datalist id="collection-names">
            {collections.map((c) => <option key={c} value={c} />)}
          </datalist>

          {isCollectible && (
            <div role="group" aria-label="Condition" className="flex flex-col gap-2">
              <span className="pl-1 text-label text-ink-muted">Condition</span>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(CONDITION_LABEL) as Condition[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={condition === c}
                    onClick={() => setCondition(c)}
                    className={cn(
                      "h-10 rounded-full border px-4 font-display text-[14px] font-medium",
                      condition === c ? "border-transparent bg-action text-on-action" : "border-control-edge bg-surface text-ink hover:bg-surface-sunken"
                    )}
                  >
                    {CONDITION_LABEL[c]}
                  </button>
                ))}
              </div>
            </div>
          )}
          {isCollectible && condition === "graded" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Grader" placeholder="PSA, BGS, CGC" value={grader} onChange={(e) => setGrader(e.target.value)} />
              <Field label="Grade" placeholder="10" value={grade} onChange={(e) => setGrade(e.target.value)} />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Field label="All-in cost" hint="Price plus postage and fees" figure prefix="$" placeholder="0.00" value={cost} onChange={(e) => setCost(e.target.value)} />
            <Field label="Worth now (optional)" figure prefix="$" placeholder="0.00" value={value} onChange={(e) => setValue(e.target.value)} />
          </div>
          <Field label="Price source (optional)" placeholder="Link to sold listings, or where you checked" value={source} onChange={(e) => setSource(e.target.value)} />

          {more ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Bought on" type="date" value={acquired} onChange={(e) => setAcquired(e.target.value)} />
                <Field label="Selling fees" hint="Typical %, for 'if I sold today'" figure suffix="%" placeholder="0" value={fees} onChange={(e) => setFees(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Item ID" placeholder="Set number, SKU" value={itemCode} onChange={(e) => setItemCode(e.target.value)} />
                <Field label="Kept where" placeholder="e.g. Shelf, binder 2" value={storage} onChange={(e) => setStorage(e.target.value)} />
              </div>
            </>
          ) : (
            <button type="button" onClick={() => setMore(true)} className="self-start text-body-sm font-medium text-ink underline underline-offset-4 hover:text-ink-muted">
              More details: date, fees, item ID, where it's kept
            </button>
          )}

          {error && (
            <p role="alert" className="rounded-[20px] bg-loss-soft px-4 py-3 text-body-sm text-loss">{error}</p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button onClick={save} disabled={!valid || busy}>Add item</Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
