from datetime import date, datetime
from typing import Optional

from sqlmodel import Field, SQLModel


class CheckIn(SQLModel, table=True):
    """One weekly check-in: the balances typed in that week plus what Rollover
    worked out from them. Spend is never entered; it is inferred from the
    change in balances (see app/checkin_logic.py)."""

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    # The check-in day this check-in counts for (the window is that day ±3 days).
    week_of: date = Field(index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    income: float = Field(default=0.0)
    contributions: float = Field(default=0.0)
    # Comma-separated "anything unusual?" chips, e.g. "big_purchase,gift".
    chips: Optional[str] = Field(default=None, max_length=200)
    note: Optional[str] = Field(default=None, max_length=280)

    total_cash: float = Field(default=0.0)
    total_investments: float = Field(default=0.0)
    total_liabilities: float = Field(default=0.0)
    total_assets: float = Field(default=0.0)
    net_worth: float = Field(default=0.0)
    cash_you_can_use: float = Field(default=0.0)

    # Total inferred spend since the previous check-in (None when there is not
    # enough information), and how many weeks that covers.
    spend: Optional[float] = None
    weeks_covered: int = Field(default=1)
    # The first check-in only sets the starting point: nothing to compare yet.
    is_baseline: bool = Field(default=False)
    skip_from_averages: bool = Field(default=False)
    streak_after: int = Field(default=1)


class AccountBalance(SQLModel, table=True):
    """Each account's balance as typed at a check-in. This is the per-account
    history the old `Account.balance` overwrite never kept."""

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    account_id: int = Field(index=True)
    check_in_id: int = Field(foreign_key="checkin.id", index=True)
    week_of: date
    balance: float
    # Money moved into this (investment) account this week.
    contribution: float = Field(default=0.0)
