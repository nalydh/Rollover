/* Collection (collectibles and other things you own). See backend/app/routers/asset.py. */

export type Condition = "sealed" | "opened" | "graded" | "raw";

export interface CollectionItem {
  id: number;
  name: string;
  category: string;
  purchase_price: number;
  market_value: number | null;
  is_sold: boolean;
  sale_price: number | null;
  sale_fees: number | null;
  date_acquired: string;
  date_sold: string | null;
  net_profit: number | null;
  quantity: number;
  condition: Condition | null;
  grade: string | null;
  grader: string | null;
  collection: string | null;
  item_code: string | null;
  storage: string | null;
  sale_fees_pct: number | null;
  price_source: string | null;
  valued_at: string | null;
  // Present on items you still hold
  current_value?: number;
  unrealised?: number;
  if_sold_today?: number;
  valued_days_ago?: number | null;
  is_stale?: boolean;
}

export interface CollectionData {
  summary: {
    items: number;
    cost: number;
    value: number;
    unrealised: number;
    if_sold_today: number;
    realised: number;
    stale: number;
  };
  collections: { name: string; items: number; cost: number; value: number }[];
  appraisal_pass: { queue: number[]; valued_this_month: number; done: boolean };
  assets: CollectionItem[];
  sold: CollectionItem[];
}

export interface Valuation {
  id: number;
  value: number;
  source: string | null;
  note: string | null;
  valued_at: string;
}

export const CONDITION_LABEL: Record<Condition, string> = {
  sealed: "Sealed",
  opened: "Opened",
  graded: "Graded",
  raw: "Raw",
};

export const ITEM_TYPES = ["Collectibles", "Tech", "Vehicle", "Other"];

export function valuedLabel(days: number | null | undefined): string {
  if (days === null || days === undefined) return "Not valued yet";
  if (days === 0) return "Valued today";
  if (days === 1) return "Valued yesterday";
  if (days < 60) return `Valued ${days} days ago`;
  return `Valued ${Math.round(days / 30)} months ago`;
}

/** A link is shown as its site name, anything else as typed. */
export function sourceLabel(source: string | null): string | null {
  if (!source) return null;
  try {
    const url = new URL(source);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return source;
  }
}

export function isLink(source: string | null): boolean {
  return !!source && /^https?:\/\//i.test(source);
}
