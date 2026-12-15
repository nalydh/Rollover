from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional
from pydantic import computed_field

# Collectible conditions (PRD: Collectibles).
CONDITIONS = ["sealed", "opened", "graded", "raw"]


class Asset(SQLModel, table=True):
  id: int | None = Field(default=None, primary_key=True)
  user_id: int = Field(foreign_key="user.id", index=True)
  name: str
  category: str
  # All-in cost: price plus postage, grading and fees, for the whole quantity.
  purchase_price: float
  # Latest appraisal for the whole quantity.
  market_value: float | None = None
  is_sold: bool = Field(default=False)
  sale_price: float | None = None
  date_acquired: datetime = Field(default_factory=datetime.now)
  date_sold: datetime | None = None

  # Collectible details. All optional so plain assets (a laptop) still work.
  quantity: int = Field(default=1)
  condition: Optional[str] = Field(default=None, max_length=16)
  grade: Optional[str] = Field(default=None, max_length=16)
  grader: Optional[str] = Field(default=None, max_length=32)
  collection: Optional[str] = Field(default=None, max_length=80)
  item_code: Optional[str] = Field(default=None, max_length=64)
  storage: Optional[str] = Field(default=None, max_length=80)
  # Typical selling fees as a percentage (marketplace, postage), for "if I sold today".
  sale_fees_pct: Optional[float] = None
  # Fees actually paid when it sold.
  sale_fees: Optional[float] = None
  # Where the latest value came from, and when.
  price_source: Optional[str] = Field(default=None, max_length=300)
  valued_at: Optional[datetime] = None

  @computed_field
  @property
  def net_profit(self) -> float | None:
    if self.is_sold and self.sale_price is not None:
      return self.sale_price - (self.sale_fees or 0) - self.purchase_price
    return None


class AssetUpdate(SQLModel):
  name: str | None = None
  category: str | None = None
  purchase_price: float | None = None
  market_value: float | None = None
  date_acquired: datetime | None = None
  quantity: int | None = None
  condition: str | None = None
  grade: str | None = None
  grader: str | None = None
  collection: str | None = None
  item_code: str | None = None
  storage: str | None = None
  sale_fees_pct: float | None = None
  price_source: str | None = None


class AssetValuation(SQLModel, table=True):
  """One appraisal of an asset: its price history. Valuations stay manual,
  with a source link, and are revalued monthly, never weekly."""

  id: int | None = Field(default=None, primary_key=True)
  user_id: int = Field(foreign_key="user.id", index=True)
  asset_id: int = Field(foreign_key="asset.id", index=True)
  value: float
  source: Optional[str] = Field(default=None, max_length=300)
  note: Optional[str] = Field(default=None, max_length=200)
  valued_at: datetime = Field(default_factory=datetime.now)
