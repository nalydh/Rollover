"""
The weekly check-in: Rollover's core loop.

Once a week the user types each account's balance (pre-filled from last
time), this week's income (which can be $0) and optional "anything unusual?"
chips. Rollover saves the per-account balance history, works out spend from
the change in balances, and answers with the Your-week recap and one insight.

The monthly view is a layer on top: each check-in also keeps that month's
NetWorthSnapshot up to date, so monthly analytics keep working.
"""

from __future__ import annotations

from datetime import date, datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field as PField
from sqlmodel import Session, func, select

from app import checkin_logic as logic
from app.auth.dependencies import get_current_user_id
from app.database import get_session
from app.models.account import Account
from app.models.asset import Asset
from app.models.checkin import AccountBalance, CheckIn
from app.models.incomeevent import IncomeEvent
from app.models.investmentcontribution import InvestmentContribution
from app.models.preference import Preference
from app.models.snapshot import NetWorthSnapshot

router = APIRouter(prefix="/check-ins", tags=["check-ins"])

NOTE_MAX_LENGTH = 280
VALID_CHIPS = set(logic.CHIP_LABELS)


# ── Request bodies ────────────────────────────────────────────────────────────

class BalanceIn(BaseModel):
    account_id: int
    balance: float = PField(ge=0)
    contribution: float = PField(default=0.0, ge=0)


class CheckInCreate(BaseModel):
    balances: list[BalanceIn]
    income: float = PField(default=0.0, ge=0)
    chips: list[str] = []
    note: Optional[str] = None


class CheckInPatch(BaseModel):
    skip_from_averages: Optional[bool] = None


# ── Helpers ───────────────────────────────────────────────────────────────────

def _today() -> date:
    return datetime.now().date()


def _pref(session: Session, user_id: int) -> Optional[Preference]:
    return session.exec(select(Preference).where(Preference.user_id == user_id).limit(1)).first()


def _history(session: Session, user_id: int) -> list[CheckIn]:
    return list(
        session.exec(
            select(CheckIn).where(CheckIn.user_id == user_id).order_by(CheckIn.week_of.asc(), CheckIn.id.asc())
        ).all()
    )


def _record(c: CheckIn) -> logic.WeekRecord:
    return logic.WeekRecord(
        income=c.income,
        spend=c.spend,
        weeks_covered=c.weeks_covered,
        is_baseline=c.is_baseline,
        skip_from_averages=c.skip_from_averages,
    )


def _live_assets(session: Session, user_id: int) -> float:
    return session.exec(
        select(func.coalesce(func.sum(func.coalesce(Asset.market_value, Asset.purchase_price)), 0)).where(
            Asset.user_id == user_id, Asset.is_sold == False  # noqa: E712
        )
    ).one()


def _chips(c: CheckIn) -> list[str]:
    return [x for x in (c.chips or "").split(",") if x]


def _recap(session: Session, user_id: int, check_in: CheckIn, history: list[CheckIn], pref: Optional[Preference]) -> dict:
    """The Your-week recap for one check-in, using only check-ins up to it."""
    upto = [c for c in history if (c.week_of, c.id or 0) <= (check_in.week_of, check_in.id or 0)]
    previous = upto[:-1]
    prev_records = [_record(c) for c in previous]
    this_record = _record(check_in)

    avg = logic.average_weekly_spend(prev_records)
    avg_incl = logic.average_weekly_spend(prev_records + [this_record])
    kept_total = sum(k for k in (logic.kept(r) for r in prev_records + [this_record]) if k is not None)
    weeks_of_cover = (check_in.cash_you_can_use / avg_incl) if avg_incl and avg_incl > 0 else None

    insight = logic.pick_insight(
        this_week=this_record,
        previous=prev_records,
        check_in_day=pref.week_starts_on if pref else "Monday",
        cash_you_can_use=check_in.cash_you_can_use,
        planned_savings_pct=pref.savings_pct if pref else None,
        chips=_chips(check_in),
    )

    last = previous[-1] if previous else None
    return {
        "check_in_id": check_in.id,
        "week_of": check_in.week_of.isoformat(),
        "is_baseline": check_in.is_baseline,
        "streak": check_in.streak_after,
        "income": round(check_in.income, 2),
        "net_worth": round(check_in.net_worth, 2),
        "net_worth_change": round(check_in.net_worth - last.net_worth, 2) if last else None,
        "totals": {
            "cash": round(check_in.total_cash, 2),
            "investments": round(check_in.total_investments, 2),
            "liabilities": round(check_in.total_liabilities, 2),
            "assets": round(check_in.total_assets, 2),
        },
        "spend": round(this_record.weekly_spend, 2) if this_record.weekly_spend is not None else None,
        "spend_total": round(check_in.spend, 2) if check_in.spend is not None else None,
        "weeks_covered": check_in.weeks_covered,
        "average_weekly_spend": round(avg, 2) if avg is not None else None,
        "paid_to_future": round(logic.kept(this_record), 2) if logic.kept(this_record) is not None else None,
        "paid_to_future_total": round(max(kept_total, 0.0), 2),
        "cash_you_can_use": round(check_in.cash_you_can_use, 2),
        "weeks_of_cover": round(weeks_of_cover, 1) if weeks_of_cover is not None else None,
        "chips": _chips(check_in),
        "skip_from_averages": check_in.skip_from_averages,
        "insight": insight.__dict__,
    }


def _upsert_month_snapshot(session: Session, user_id: int, check_in: CheckIn, now: datetime) -> None:
    """Monthly is a layer on the weekly check-in: keep one snapshot per month,
    holding the latest weekly totals."""
    start_of_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    snap = session.exec(
        select(NetWorthSnapshot).where(
            NetWorthSnapshot.user_id == user_id, NetWorthSnapshot.snapshot_date >= start_of_month
        )
    ).first()
    if snap is None:
        snap = NetWorthSnapshot(
            user_id=user_id,
            total_cash=0,
            total_investments=0,
            total_liabilities=0,
            total_assets=0,
            net_worth=0,
        )
    snap.snapshot_date = now
    snap.total_cash = check_in.total_cash
    snap.total_investments = check_in.total_investments
    snap.total_liabilities = check_in.total_liabilities
    snap.total_assets = check_in.total_assets
    snap.net_worth = check_in.net_worth
    if check_in.note:
        snap.note = check_in.note
    session.add(snap)


# ── Endpoints ─────────────────────────────────────────────────────────────────

@router.get("/current")
def get_current(
    user_id: int = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    """Everything the check-in screen needs: this week's window, whether it is
    already done, and each account pre-filled with its last balance."""
    pref = _pref(session, user_id)
    check_in_day = pref.week_starts_on if pref else "Monday"
    this_week = logic.week_of(_today(), logic.weekday_index(check_in_day))
    history = _history(session, user_id)
    done = next((c for c in reversed(history) if c.week_of == this_week), None)

    accounts = session.exec(
        select(Account).where(Account.user_id == user_id).order_by(Account.id.asc())
    ).all()

    return {
        "check_in_day": check_in_day,
        "check_in_time": pref.check_in_time if pref else "18:00",
        "week_of": this_week.isoformat(),
        "is_first": len(history) == 0,
        "done": done is not None,
        "streak": pref.current_streak if pref else 0,
        "last_check_in": history[-1].week_of.isoformat() if history else None,
        "recap": _recap(session, user_id, done, history, pref) if done else None,
        "accounts": [
            {
                "id": a.id,
                "name": a.name,
                "category": a.category,
                "tag": a.tag,
                "balance": round(a.balance, 2),
            }
            for a in accounts
        ],
    }


@router.post("/")
def create_check_in(
    data: CheckInCreate,
    user_id: int = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    note = (data.note or "").strip()
    if len(note) > NOTE_MAX_LENGTH:
        raise HTTPException(status_code=400, detail=f"Note cannot exceed {NOTE_MAX_LENGTH} characters.")
    chips = [c for c in dict.fromkeys(data.chips) if c in VALID_CHIPS]

    pref = _pref(session, user_id)
    if pref is None:
        raise HTTPException(status_code=400, detail="Finish setup before your first check-in.")

    now = datetime.now()
    this_week = logic.week_of(now.date(), logic.weekday_index(pref.week_starts_on))
    history = _history(session, user_id)
    if any(c.week_of == this_week for c in history):
        raise HTTPException(status_code=400, detail="You've already checked in this week.")

    accounts = {
        a.id: a for a in session.exec(select(Account).where(Account.user_id == user_id)).all()
    }
    typed = {}
    for b in data.balances:
        if b.account_id not in accounts:
            raise HTTPException(status_code=404, detail="Account not found")
        typed[b.account_id] = b
    # An account the screen didn't send keeps its last balance ("no change").
    current = {
        aid: logic.Balance(a.category, typed[aid].balance if aid in typed else a.balance)
        for aid, a in accounts.items()
    }
    contributions = {
        aid: (b.contribution if accounts[aid].category == "Investment" else 0.0) for aid, b in typed.items()
    }

    last = history[-1] if history else None
    previous: dict[int, logic.Balance] = {}
    if last is not None:
        for row in session.exec(select(AccountBalance).where(AccountBalance.check_in_id == last.id)).all():
            if row.account_id in accounts:
                previous[row.account_id] = logic.Balance(accounts[row.account_id].category, row.balance)

    is_baseline = last is None
    weeks_covered = max(logic.weeks_between(last.week_of, this_week), 1) if last else 1
    counted_contributions = sum(v for aid, v in contributions.items() if aid in previous)
    spend: Optional[float] = None
    if not is_baseline:
        # Selling a collectible turns an asset into cash without being spent
        # or earned, so its proceeds count alongside income here.
        sold = session.exec(
            select(Asset).where(Asset.user_id == user_id, Asset.is_sold == True, Asset.date_sold > last.created_at)  # noqa: E712
        ).all()
        sale_proceeds = sum(max((a.sale_price or 0) - (a.sale_fees or 0), 0) for a in sold)
        spend = logic.infer_spend(data.income + sale_proceeds, previous, current, counted_contributions)
        if weeks_covered > logic.NOT_ENOUGH_INFO_WEEKS and data.income <= 0:
            spend = None

    totals = logic.Totals(
        cash=sum(b.balance for b in current.values() if b.category == "Cash"),
        investments=sum(b.balance for b in current.values() if b.category == "Investment"),
        liabilities=sum(b.balance for b in current.values() if b.category == "Liability"),
        assets=_live_assets(session, user_id),
    )

    # Streak: every check-in counts, $0 weeks included.
    previous_week = last.week_of if last else (
        logic.week_of(pref.last_submission_date.date(), logic.weekday_index(pref.week_starts_on))
        if pref.last_submission_date
        else None
    )
    streak = logic.next_streak(pref.current_streak or 0, previous_week, this_week)
    if streak > 0 and streak % 5 == 0 and streak != pref.current_streak:
        pref.ai_tokens += 3
    pref.current_streak = streak
    pref.last_submission_date = now

    check_in = CheckIn(
        user_id=user_id,
        week_of=this_week,
        income=data.income,
        contributions=sum(contributions.values()),
        chips=",".join(chips) or None,
        note=note or None,
        total_cash=totals.cash,
        total_investments=totals.investments,
        total_liabilities=totals.liabilities,
        total_assets=totals.assets,
        net_worth=totals.net_worth,
        cash_you_can_use=logic.cash_you_can_use(
            (accounts[aid].category, accounts[aid].tag, b.balance) for aid, b in current.items()
        ),
        spend=spend,
        weeks_covered=weeks_covered,
        is_baseline=is_baseline,
        streak_after=streak,
    )
    session.add(check_in)
    session.flush()

    today_iso = now.date().isoformat()
    for aid, account in accounts.items():
        new_balance = current[aid].balance
        contribution = contributions.get(aid, 0.0)
        session.add(
            AccountBalance(
                user_id=user_id,
                account_id=aid,
                check_in_id=check_in.id,
                week_of=this_week,
                balance=new_balance,
                contribution=contribution,
            )
        )
        account.balance = new_balance
        if account.category == "Investment":
            # Keeps the investment growth charts in Analytics fed.
            account.total_contributions = (account.total_contributions or 0) + contribution
            session.add(
                InvestmentContribution(
                    account_id=aid,
                    date=today_iso,
                    amount=contribution,
                    balance_at_date=new_balance,
                    note="Weekly check-in",
                )
            )
        session.add(account)

    if data.income > 0:
        session.add(
            IncomeEvent(
                user_id=user_id,
                date=now,
                amount=data.income,
                source="Check-in",
                strategy_name=pref.strategy_name,
                needs_allocated=data.income * pref.needs_pct / 100,
                wants_allocated=data.income * pref.wants_pct / 100,
                savings_allocated=data.income * pref.savings_pct / 100,
            )
        )

    _upsert_month_snapshot(session, user_id, check_in, now)
    session.add(pref)
    session.commit()
    session.refresh(check_in)

    return _recap(session, user_id, check_in, history + [check_in], pref)


@router.get("/")
def list_check_ins(
    user_id: int = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    history = _history(session, user_id)
    return [
        {
            "id": c.id,
            "week_of": c.week_of.isoformat(),
            "income": round(c.income, 2),
            "spend": round(_record(c).weekly_spend, 2) if _record(c).weekly_spend is not None else None,
            "weeks_covered": c.weeks_covered,
            "net_worth": round(c.net_worth, 2),
            "cash_you_can_use": round(c.cash_you_can_use, 2),
            "is_baseline": c.is_baseline,
            "skip_from_averages": c.skip_from_averages,
            "chips": _chips(c),
        }
        for c in history
    ]


@router.get("/summary")
def get_summary(
    user_id: int = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    """The dashboard headline: net worth next to the cash you can actually
    use, plus this week's status and the latest insight."""
    pref = _pref(session, user_id)
    check_in_day = pref.week_starts_on if pref else "Monday"
    this_week = logic.week_of(_today(), logic.weekday_index(check_in_day))
    history = _history(session, user_id)
    records = [_record(c) for c in history]

    accounts = session.exec(select(Account).where(Account.user_id == user_id)).all()
    totals = logic.Totals(
        cash=sum(a.balance for a in accounts if a.category == "Cash"),
        investments=sum(a.balance for a in accounts if a.category == "Investment"),
        liabilities=sum(a.balance for a in accounts if a.category == "Liability"),
        assets=_live_assets(session, user_id),
    )
    usable = logic.cash_you_can_use((a.category, a.tag, a.balance) for a in accounts)
    avg = logic.average_weekly_spend(records)
    rate = logic.savings_rate(records)
    last = history[-1] if history else None
    before_last = history[-2] if len(history) > 1 else None

    return {
        "check_in_day": check_in_day,
        "check_in_time": pref.check_in_time if pref else "18:00",
        "week_of": this_week.isoformat(),
        "done_this_week": bool(last and last.week_of == this_week),
        "has_check_ins": last is not None,
        "streak": pref.current_streak if pref else 0,
        "net_worth": round(totals.net_worth, 2),
        "net_worth_change": round(last.net_worth - before_last.net_worth, 2) if last and before_last else None,
        "totals": {
            "cash": round(totals.cash, 2),
            "investments": round(totals.investments, 2),
            "liabilities": round(totals.liabilities, 2),
            "assets": round(totals.assets, 2),
        },
        "cash_you_can_use": round(usable, 2),
        "average_weekly_spend": round(avg, 2) if avg is not None else None,
        "weeks_of_cover": round(usable / avg, 1) if avg and avg > 0 else None,
        "savings_rate_4w": round(rate * 100, 1) if rate is not None else None,
        "planned_savings_pct": pref.savings_pct if pref else None,
        "paid_to_future_total": round(
            max(sum(k for k in (logic.kept(r) for r in records) if k is not None), 0.0), 2
        ),
        "latest": _recap(session, user_id, last, history, pref) if last else None,
    }


@router.patch("/{check_in_id}")
def update_check_in(
    check_in_id: int,
    data: CheckInPatch,
    user_id: int = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    """Mark an odd week to leave it out of averages (refunds, one-offs)."""
    check_in = session.get(CheckIn, check_in_id)
    if not check_in or check_in.user_id != user_id:
        raise HTTPException(status_code=404, detail="Check-in not found")
    if data.skip_from_averages is not None:
        check_in.skip_from_averages = data.skip_from_averages
    session.add(check_in)
    session.commit()
    session.refresh(check_in)
    return {"id": check_in.id, "skip_from_averages": check_in.skip_from_averages}
