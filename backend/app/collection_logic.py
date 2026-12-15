"""
Pure logic for the collection (PRD: Collectibles): what an item is worth
now, what you'd clear if you sold today, profit and loss, and which items
the monthly appraisal pass should look at first.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from typing import Optional

STALE_DAYS = 90
# An item valued in the last 30 days counts as done for this month's pass.
FRESH_DAYS = 30


@dataclass
class Item:
    id: int
    purchase_price: float
    market_value: Optional[float]
    valued_at: Optional[datetime]
    date_acquired: Optional[datetime]
    sale_fees_pct: Optional[float] = None

    @property
    def current_value(self) -> float:
        return self.market_value if self.market_value is not None else self.purchase_price

    @property
    def unrealised(self) -> float:
        return self.current_value - self.purchase_price

    @property
    def if_sold_today(self) -> float:
        """What you'd clear after selling fees."""
        fees = (self.sale_fees_pct or 0) / 100
        return self.current_value * (1 - fees)

    def valued_days_ago(self, now: datetime) -> Optional[int]:
        when = self.valued_at or self.date_acquired
        if when is None:
            return None
        return max((now - when).days, 0)

    def is_stale(self, now: datetime) -> bool:
        days = self.valued_days_ago(now)
        return days is None or days >= STALE_DAYS

    def needs_appraisal(self, now: datetime) -> bool:
        days = self.valued_days_ago(now)
        return days is None or days >= FRESH_DAYS


def appraisal_queue(items: list[Item], now: datetime) -> list[int]:
    """The monthly appraisal pass: stalest first, then most valuable."""
    due = [i for i in items if i.needs_appraisal(now)]
    due.sort(key=lambda i: (-(i.valued_days_ago(now) if i.valued_days_ago(now) is not None else 10_000), -i.current_value))
    return [i.id for i in due]
