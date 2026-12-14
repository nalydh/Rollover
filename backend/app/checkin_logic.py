"""
Pure logic for the weekly check-in: which week a check-in counts for, the
streak, inferred spend and the insight of the week. No database access here,
so it can be tested on its own (backend/tests/test_checkin_logic.py).

Users never see these formulas; they see the insight (PRD: "Show value, not maths").
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import date
from typing import Iterable, Optional

WEEKDAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]

# A week with no pay after a long gap tells us nothing about spend.
NOT_ENOUGH_INFO_WEEKS = 6
# Averages look back over this many check-ins.
AVERAGE_WINDOW = 8
UNUSUAL_FACTOR = 1.5

CHIP_LABELS = {
    "big_purchase": "Big purchase",
    "gift": "Gift",
    "bill": "Bill",
    "moved_to_investments": "Moved money to investments",
    "sold_item": "Sold an item",
}


def weekday_index(name: Optional[str]) -> int:
    try:
        return WEEKDAYS.index((name or "monday").strip().lower())
    except ValueError:
        return 0


def week_of(day: date, check_in_weekday: int) -> date:
    """The check-in day a date belongs to. Each check-in day owns a window
    from 3 days before to 3 days after, so checking in a little early or a
    little late still counts for that week."""
    offset = (day.weekday() - check_in_weekday) % 7
    if offset <= 3:
        return date.fromordinal(day.toordinal() - offset)
    return date.fromordinal(day.toordinal() + (7 - offset))


def weeks_between(earlier: date, later: date) -> int:
    return max(0, round((later - earlier).days / 7))


def next_streak(previous_streak: int, previous_week: Optional[date], this_week: date) -> int:
    """Every check-in counts, paid or not. A missed week cools the streak by
    one instead of wiping it (PRD: streaks bend rather than snap)."""
    if previous_week is None:
        return 1
    gap = weeks_between(previous_week, this_week)
    if gap <= 0:
        return max(previous_streak, 1)
    missed = gap - 1
    return max(previous_streak - missed, 0) + 1


@dataclass
class Balance:
    category: str  # "Cash" | "Investment" | "Liability"
    balance: float


def infer_spend(
    income: float,
    previous: dict[int, Balance],
    current: dict[int, Balance],
    contributions: float,
) -> float:
    """spent = income − Δ(cash + investments − debt) + market gains, where
    market gains = Δinvestments − contributions. Investments cancel out, so:

        spent = income − Δcash + Δdebt − contributions

    Only accounts present at both check-ins count, so an account added this
    week joins from its second check-in instead of looking like a big spend.
    Transfers between the user's own accounts cancel out.
    """
    d_cash = 0.0
    d_debt = 0.0
    for account_id, now in current.items():
        before = previous.get(account_id)
        if before is None:
            continue
        delta = now.balance - before.balance
        if now.category == "Cash":
            d_cash += delta
        elif now.category == "Liability":
            d_debt += delta
    return income - d_cash + d_debt - contributions


@dataclass
class WeekRecord:
    """One past check-in, as the insight rules need it."""

    income: float
    spend: Optional[float]
    weeks_covered: int = 1
    is_baseline: bool = False
    skip_from_averages: bool = False

    @property
    def weekly_spend(self) -> Optional[float]:
        if self.spend is None or self.is_baseline:
            return None
        return self.spend / max(self.weeks_covered, 1)

    @property
    def counts_for_averages(self) -> bool:
        return self.weekly_spend is not None and not self.skip_from_averages


def average_weekly_spend(history: Iterable[WeekRecord]) -> Optional[float]:
    usable = [w.weekly_spend for w in history if w.counts_for_averages][-AVERAGE_WINDOW:]
    usable = [max(s, 0.0) for s in usable if s is not None]
    if not usable:
        return None
    return sum(usable) / len(usable)


def kept(week: WeekRecord) -> Optional[float]:
    """Money from this week's pay that stayed yours: paid to your future."""
    if week.spend is None or week.is_baseline:
        return None
    return week.income - max(week.spend, 0.0)


def savings_rate(history: Iterable[WeekRecord], weeks: int = 4) -> Optional[float]:
    usable = [w for w in history if not w.is_baseline and w.spend is not None][-weeks:]
    income = sum(w.income for w in usable)
    if len(usable) < weeks or income <= 0:
        return None
    return sum((w.income - max(w.spend or 0.0, 0.0)) for w in usable) / income


@dataclass
class Insight:
    kind: str
    title: str
    body: str
    # Slug of the related First Moves lesson ("Learn why"), when there is one.
    lesson: Optional[str] = None


def _aud(n: float) -> str:
    return f"${abs(n):,.0f}"


def pick_insight(
    *,
    this_week: WeekRecord,
    previous: list[WeekRecord],
    check_in_day: str,
    cash_you_can_use: float,
    planned_savings_pct: Optional[float],
    chips: list[str],
) -> Insight:
    """One plain-language finding per week. Calm, never a scolding."""
    day = check_in_day.strip().capitalize() if check_in_day else "next week"

    if this_week.is_baseline:
        return Insight(
            kind="first_week",
            title="Your starting point is saved",
            body=f"Check in again next {day} and Rollover will show what you spent, with no receipts needed.",
            lesson="pay-yourself-first",
        )

    if this_week.spend is None:
        return Insight(
            kind="not_enough_info",
            title="Welcome back",
            body="It's been a while, so this week sets a fresh starting point. Next week's check-in will show your spend again.",
        )

    avg = average_weekly_spend(previous)
    spend = max(this_week.weekly_spend or 0.0, 0.0)
    history_weeks = len([w for w in previous if w.counts_for_averages])
    weeks_of_cover = (cash_you_can_use / avg) if avg and avg > 0 else None

    if avg and history_weeks >= 3 and spend > UNUSUAL_FACTOR * avg:
        labels = [CHIP_LABELS[c].lower() for c in chips if c in CHIP_LABELS]
        reason = (
            f" You marked it as {', '.join(labels)}."
            if labels
            else ""
        )
        return Insight(
            kind="unusual_week",
            title="A bigger week than usual",
            body=f"You spent about {_aud(spend)} this week, against your usual {_aud(avg)}.{reason} If it was a one-off, you can leave it out of your averages.",
            lesson="build-a-buffer",
        )

    if this_week.income <= 0:
        cover = (
            f" Your cash you can use covers about {weeks_of_cover:.0f} weeks at your usual spend."
            if weeks_of_cover is not None
            else ""
        )
        return Insight(
            kind="zero_pay_week",
            title="No pay this week, and it still counts",
            body=f"Your streak keeps going.{cover}",
            lesson="build-a-buffer",
        )

    if avg and history_weeks >= 3 and spend < 0.8 * avg:
        return Insight(
            kind="light_week",
            title="A lighter week",
            body=f"You spent about {_aud(avg - spend)} less than usual. That difference stays with your future.",
            lesson="pay-yourself-first",
        )

    rate = savings_rate(previous + [this_week])
    if rate is not None and planned_savings_pct is not None:
        pct = round(rate * 100)
        body = (
            f"You kept {pct}% of your pay over the last 4 weeks. Your plan is {planned_savings_pct:.0f}%."
            if pct > 0
            else f"Over the last 4 weeks, about as much went out as came in. Your plan is to keep {planned_savings_pct:.0f}% of your pay."
        )
        return Insight(kind="savings_rate", title="Your last 4 weeks", body=body, lesson="pay-yourself-first")

    if weeks_of_cover is not None:
        return Insight(
            kind="cash_cover",
            title="How long you're covered",
            body=f"Your cash you can use covers about {weeks_of_cover:.0f} weeks at your usual spend.",
            lesson="build-a-buffer",
        )

    return Insight(
        kind="first_spend",
        title="Your first spend estimate",
        body=f"You spent about {_aud(spend)} since your last check-in, worked out from your balances alone.",
        lesson="pay-yourself-first",
    )


def cash_you_can_use(accounts: Iterable[tuple[str, Optional[str], float]]) -> float:
    """Liquid cash: Cash accounts that are not your savings (Everyday,
    Spending, Payroll). Each item is (category, tag, balance)."""
    return sum(b for category, tag, b in accounts if category == "Cash" and tag != "savings")


@dataclass
class Totals:
    cash: float = 0.0
    investments: float = 0.0
    liabilities: float = 0.0
    assets: float = 0.0
    extra: dict = field(default_factory=dict)

    @property
    def net_worth(self) -> float:
        return self.cash + self.investments + self.assets - self.liabilities
