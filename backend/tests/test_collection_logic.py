"""Run from backend/: ./venv/bin/python -m unittest discover tests"""

import unittest
from datetime import datetime, timedelta

from app import collection_logic as cl

NOW = datetime(2026, 12, 14)


def item(i, cost, value, days_ago, fees=None):
    return cl.Item(
        id=i, purchase_price=cost, market_value=value,
        valued_at=NOW - timedelta(days=days_ago) if days_ago is not None else None,
        date_acquired=NOW - timedelta(days=400), sale_fees_pct=fees,
    )


class CollectionTests(unittest.TestCase):
    def test_profit_and_if_sold_today(self):
        booster = item(1, 420, 510, 10, fees=13)
        self.assertAlmostEqual(booster.unrealised, 90)
        self.assertAlmostEqual(booster.if_sold_today, 443.7)

    def test_unvalued_item_uses_cost(self):
        self.assertAlmostEqual(item(1, 200, None, None).current_value, 200)

    def test_stale_after_90_days(self):
        self.assertTrue(item(1, 10, 10, 95).is_stale(NOW))
        self.assertFalse(item(1, 10, 10, 20).is_stale(NOW))

    def test_queue_is_stalest_then_most_valuable(self):
        items = [item(1, 10, 50, 40), item(2, 10, 900, 40), item(3, 10, 20, 200), item(4, 10, 999, 5)]
        self.assertEqual(cl.appraisal_queue(items, NOW), [3, 2, 1])


if __name__ == "__main__":
    unittest.main()
