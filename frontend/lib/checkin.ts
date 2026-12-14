/* Weekly check-in: shared types and helpers (see backend/app/routers/checkins.py). */

export type Category = "Cash" | "Investment" | "Liability";
export type Tag = "needs" | "wants" | "savings" | null;

export interface CheckInAccount {
  id: number;
  name: string;
  category: Category;
  tag: Tag;
  balance: number;
}

export interface Insight {
  kind: string;
  title: string;
  body: string;
  lesson: string | null;
}

export interface Recap {
  check_in_id: number;
  week_of: string;
  is_baseline: boolean;
  streak: number;
  income: number;
  net_worth: number;
  net_worth_change: number | null;
  totals: { cash: number; investments: number; liabilities: number; assets: number };
  spend: number | null;
  spend_total: number | null;
  weeks_covered: number;
  average_weekly_spend: number | null;
  paid_to_future: number | null;
  paid_to_future_total: number;
  cash_you_can_use: number;
  weeks_of_cover: number | null;
  chips: string[];
  skip_from_averages: boolean;
  insight: Insight;
}

export interface CurrentCheckIn {
  check_in_day: string;
  check_in_time: string;
  week_of: string;
  is_first: boolean;
  done: boolean;
  streak: number;
  last_check_in: string | null;
  recap: Recap | null;
  accounts: CheckInAccount[];
}

export interface CheckInSummary {
  check_in_day: string;
  check_in_time: string;
  week_of: string;
  done_this_week: boolean;
  has_check_ins: boolean;
  streak: number;
  net_worth: number;
  net_worth_change: number | null;
  totals: { cash: number; investments: number; liabilities: number; assets: number };
  cash_you_can_use: number;
  average_weekly_spend: number | null;
  weeks_of_cover: number | null;
  savings_rate_4w: number | null;
  planned_savings_pct: number | null;
  paid_to_future_total: number;
  latest: Recap | null;
}

export const CHIPS: { id: string; label: string }[] = [
  { id: "big_purchase", label: "Big purchase" },
  { id: "gift", label: "Gift" },
  { id: "bill", label: "Bill" },
  { id: "moved_to_investments", label: "Moved money to investments" },
  { id: "sold_item", label: "Sold an item" },
];

export const CATEGORY_LABEL: Record<Category, string> = {
  Cash: "Cash",
  Investment: "Investments",
  Liability: "Debts",
};

export const TAG_LABEL: Record<Exclude<Tag, null>, string> = {
  needs: "Needs",
  wants: "Wants",
  savings: "Your future",
};

/** "2026-12-13" → "Sun 13 Dec" (local date, no timezone shift). */
export function formatWeekOf(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-AU", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/** "sunday" → "Sunday" */
export function dayName(day: string): string {
  return day ? day[0].toUpperCase() + day.slice(1).toLowerCase() : "";
}

/** "18:00" → "6 pm" */
export function formatTime(t: string): string {
  const [h, m] = t.split(":").map(Number);
  if (Number.isNaN(h)) return t;
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m ? `${hour}:${String(m).padStart(2, "0")} ${suffix}` : `${hour} ${suffix}`;
}
