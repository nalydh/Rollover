from collections import defaultdict
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field as PField
from sqlmodel import Session, select
from app import collection_logic as cl
from app.database import get_session
from app.models.asset import CONDITIONS, Asset, AssetUpdate, AssetValuation
from app.models.incomeevent import IncomeEvent
from app.auth.dependencies import get_current_user_id
from datetime import datetime

router = APIRouter(prefix="/assets", tags=["assets"])


class ValuationCreate(BaseModel):
    value: float = PField(ge=0)
    source: Optional[str] = PField(default=None, max_length=300)
    note: Optional[str] = PField(default=None, max_length=200)


def _owned(session: Session, user_id: int, asset_id: int) -> Asset:
    asset = session.get(Asset, asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    if asset.user_id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    return asset


def _check_fields(condition: Optional[str], quantity: Optional[int], fees: Optional[float]) -> None:
    if condition is not None and condition not in CONDITIONS:
        raise HTTPException(status_code=400, detail=f"Condition must be one of: {CONDITIONS}")
    if quantity is not None and quantity < 1:
        raise HTTPException(status_code=400, detail="Quantity must be at least 1")
    if fees is not None and not 0 <= fees < 100:
        raise HTTPException(status_code=400, detail="Selling fees must be between 0 and 100%")


def _record_valuation(session: Session, asset: Asset, value: float, source: Optional[str], note: Optional[str] = None) -> AssetValuation:
    now = datetime.now()
    asset.market_value = value
    asset.valued_at = now
    if source:
        asset.price_source = source
    valuation = AssetValuation(
        user_id=asset.user_id, asset_id=asset.id, value=value, source=source or asset.price_source, note=note, valued_at=now
    )
    session.add(asset)
    session.add(valuation)
    # Hook for progression (step 5): a completed monthly appraisal pass earns
    # +25 XP for collectors. Count AssetValuation rows per month to award it.
    return valuation


def _item(a: Asset) -> cl.Item:
    return cl.Item(
        id=a.id,
        purchase_price=a.purchase_price,
        market_value=a.market_value,
        valued_at=a.valued_at,
        date_acquired=a.date_acquired,
        sale_fees_pct=a.sale_fees_pct,
    )


def _asset_out(a: Asset, now: datetime) -> dict:
    data = a.model_dump()
    data["net_profit"] = a.net_profit
    if not a.is_sold:
        item = _item(a)
        data.update(
            current_value=round(item.current_value, 2),
            unrealised=round(item.unrealised, 2),
            if_sold_today=round(item.if_sold_today, 2),
            valued_days_ago=item.valued_days_ago(now),
            is_stale=item.is_stale(now),
        )
    return data


@router.post("/")
def insert_asset(
    data: Asset,
    user_id: int = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    _check_fields(data.condition, data.quantity, data.sale_fees_pct)
    try:
        data.user_id = user_id
        data.quantity = data.quantity or 1
        # Table models skip validation, so a date sent as text arrives as a string.
        if isinstance(data.date_acquired, str):
            data.date_acquired = datetime.fromisoformat(data.date_acquired.replace("Z", "+00:00")).replace(tzinfo=None)
        session.add(data)
        session.commit()
        session.refresh(data)
        if data.market_value is not None:
            _record_valuation(session, data, data.market_value, data.price_source, "First value")
            session.commit()
            session.refresh(data)
        return data
    except Exception as error:
        print(f"Internal Server Error: {error}")
        raise HTTPException(status_code=400, detail="An unexpected error occurred. Please try again later.")


@router.get("/")
def get_assets(
    user_id: int = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    try:
        statement = (
            select(Asset)
            .where(Asset.user_id == user_id)
            .order_by(Asset.id)
        )
        return session.exec(statement).all()
    except Exception as error:
        print(f"Internal Server Error: {error}")
        raise HTTPException(status_code=400, detail="An unexpected error occurred. Please try again later.")


@router.put("/{id}/sell")
def sell_asset(
    id: int,
    sale_price: float,
    destination_wallet: str = "savings",
    date_sold: str = "",
    fees: float = 0.0,
    user_id: int = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    valid_wallets = ["needs", "wants", "savings"]
    if destination_wallet.lower() not in valid_wallets:
        raise HTTPException(status_code=400, detail=f"destination_wallet must be one of: {valid_wallets}")

    wallet_lower = destination_wallet.lower()

    try:
        asset = session.get(Asset, id)
        if not asset:
            raise HTTPException(status_code=404, detail="Asset not found")
        if asset.user_id != user_id:
            raise HTTPException(status_code=403, detail="Access denied")
        if asset.is_sold:
            raise HTTPException(status_code=400, detail="Asset is already sold")

        asset.is_sold = True
        asset.sale_price = sale_price
        asset.sale_fees = max(fees, 0.0)
        asset.date_sold = datetime.fromisoformat(date_sold) if date_sold else datetime.now()

        income_amount = max(sale_price - max(fees, 0.0), 0.0)
        income_event = IncomeEvent(
            user_id=user_id,
            amount=max(sale_price - max(fees, 0.0), 0.0),
            source=f"Asset Sale: {asset.name} ({asset.category})",
            strategy_name="Direct Allocation",
            needs_allocated=income_amount if wallet_lower == "needs" else 0,
            wants_allocated=income_amount if wallet_lower == "wants" else 0,
            savings_allocated=income_amount if wallet_lower == "savings" else 0,
        )

        session.add(asset)
        session.add(income_event)
        session.commit()
        session.refresh(asset)
        session.refresh(income_event)
        return {"asset": asset, "income_event": income_event}
    except HTTPException:
        raise
    except Exception as error:
        print(f"Internal Server Error: {error}")
        raise HTTPException(status_code=400, detail="An unexpected error occurred. Please try again later.")


@router.put("/{id}")
def update_asset(
    id: int,
    data: AssetUpdate,
    user_id: int = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    try:
        asset = session.get(Asset, id)
        if not asset:
            raise HTTPException(status_code=404, detail="Asset not found")
        if asset.user_id != user_id:
            raise HTTPException(status_code=403, detail="Access denied")
        if asset.is_sold:
            raise HTTPException(status_code=400, detail="Cannot edit a sold asset")

        update_data = data.model_dump(exclude_unset=True)
        _check_fields(update_data.get("condition"), update_data.get("quantity"), update_data.get("sale_fees_pct"))
        new_value = update_data.pop("market_value", None)
        for key, value in update_data.items():
            setattr(asset, key, value)
        if new_value is not None and new_value != asset.market_value:
            _record_valuation(session, asset, new_value, update_data.get("price_source"))

        session.add(asset)
        session.commit()
        session.refresh(asset)
        return asset
    except HTTPException:
        raise
    except Exception as error:
        print(f"Internal Server Error: {error}")
        raise HTTPException(status_code=400, detail="An unexpected error occurred. Please try again later.")


@router.delete("/{id}")
def delete_asset(
    id: int,
    user_id: int = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    try:
        asset = session.get(Asset, id)
        if not asset:
            raise HTTPException(status_code=404, detail="Asset not found")
        if asset.user_id != user_id:
            raise HTTPException(status_code=403, detail="Access denied")

        for v in session.exec(select(AssetValuation).where(AssetValuation.asset_id == id)).all():
            session.delete(v)
        session.delete(asset)
        session.commit()
        return {"ok": True, "deleted_id": id}
    except HTTPException:
        raise
    except Exception as error:
        print(f"Internal Server Error: {error}")
        raise HTTPException(status_code=400, detail="An unexpected error occurred. Please try again later.")

# ── Collection ────────────────────────────────────────────────────────────────

@router.get("/collection")
def get_collection(
    user_id: int = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    """Collection summary, every item with its value and profit or loss,
    this month's appraisal pass, and the sold log."""
    now = datetime.now()
    assets = session.exec(select(Asset).where(Asset.user_id == user_id).order_by(Asset.id)).all()
    active = [a for a in assets if not a.is_sold]
    sold = [a for a in assets if a.is_sold]
    items = [_item(a) for a in active]

    by_collection: dict[str, dict] = defaultdict(lambda: {"items": 0, "cost": 0.0, "value": 0.0})
    for a, i in zip(active, items):
        key = a.collection or a.category or "Other"
        by_collection[key]["items"] += a.quantity or 1
        by_collection[key]["cost"] += a.purchase_price
        by_collection[key]["value"] += i.current_value

    realised = sum(a.net_profit or 0 for a in sold)
    queue = cl.appraisal_queue(items, now)
    valued_this_month = session.exec(
        select(AssetValuation).where(
            AssetValuation.user_id == user_id,
            AssetValuation.valued_at >= now.replace(day=1, hour=0, minute=0, second=0, microsecond=0),
        )
    ).all()

    return {
        "summary": {
            "items": sum(a.quantity or 1 for a in active),
            "cost": round(sum(i.purchase_price for i in items), 2),
            "value": round(sum(i.current_value for i in items), 2),
            "unrealised": round(sum(i.unrealised for i in items), 2),
            "if_sold_today": round(sum(i.if_sold_today for i in items), 2),
            "realised": round(realised, 2),
            "stale": sum(1 for i in items if i.is_stale(now)),
        },
        "collections": [
            {"name": k, "items": v["items"], "cost": round(v["cost"], 2), "value": round(v["value"], 2)}
            for k, v in sorted(by_collection.items(), key=lambda kv: -kv[1]["value"])
        ],
        "appraisal_pass": {
            "queue": queue,
            "valued_this_month": len({v.asset_id for v in valued_this_month}),
            "done": len(active) > 0 and len(queue) == 0,
        },
        "assets": [_asset_out(a, now) for a in active],
        "sold": [_asset_out(a, now) for a in sorted(sold, key=lambda a: a.date_sold or now, reverse=True)],
    }


@router.get("/{id}/valuations")
def list_valuations(
    id: int,
    user_id: int = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    _owned(session, user_id, id)
    rows = session.exec(
        select(AssetValuation).where(AssetValuation.asset_id == id).order_by(AssetValuation.valued_at.asc())
    ).all()
    return [
        {"id": r.id, "value": round(r.value, 2), "source": r.source, "note": r.note, "valued_at": r.valued_at.isoformat()}
        for r in rows
    ]


@router.post("/{id}/valuations")
def add_valuation(
    id: int,
    data: ValuationCreate,
    user_id: int = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    """Log an appraisal: the item's value today and where it came from."""
    asset = _owned(session, user_id, id)
    if asset.is_sold:
        raise HTTPException(status_code=400, detail="This item is sold, so it can't be revalued.")
    valuation = _record_valuation(session, asset, data.value, (data.source or "").strip() or None, data.note)
    session.commit()
    session.refresh(asset)
    session.refresh(valuation)
    return _asset_out(asset, datetime.now())
