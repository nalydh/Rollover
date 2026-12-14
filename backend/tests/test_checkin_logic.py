"""Run from backend/: ./venv/bin/python -m unittest discover tests"""

import unittest
from datetime import date

from app import checkin_logic as logic
from app.checkin_logic import Balance, WeekRecord


class WeekOfTests(unittest.TestCase):
    def test_window_is_check_in_day_plus_or_minus_three(self):
        sunday = logic.weekday_index("Sunday")
        anchor = date(2026, 12, 13)  # a Sunday
        self.assertEqual(logic.week_of(anchor, sunday), anchor)
        self.assertEqual(logic.week_of(date(2026, 12, 16), sunday), anchor)  # Wed, 3 days late
        self.assertEqual(logic.week_of(date(2026, 12, 10), sunday), anchor)  # Thu, 3 days early
        self.assertEqual(logic.week_of(date(2026, 12, 17), sunday), date(2026, 12, 20))


class StreakTests(unittest.TestCase):
    def test_first_and_consecutive(self):
        self.assertEqual(logic.next_streak(0, None, date(2026, 12, 13)), 1)
        self.assertEqual(logic.next_streak(3, date(2026, 12, 6), date(2026, 12, 13)), 4)

    def test_missed_weeks_cool_instead_of_reset(self):
        # Two missed weeks: 5 → 3, then this check-in → 4
        self.assertEqual(logic.next_streak(5, date(2026, 11, 22), date(2026, 12, 13)), 4)
        self.assertEqual(logic.next_streak(1, date(2026, 1, 4), date(2026, 12, 13)), 1)


class SpendTests(unittest.TestCase):
    def test_spend_from_balances(self):
        prev = {1: Balance("Cash", 640), 2: Balance("Cash", 2900), 3: Balance("Liability", 320)}
        curr = {1: Balance("Cash", 720), 2: Balance("Cash", 2900), 3: Balance("Liability", 320)}
        # Earned 410, cash rose 80 → spent 330 (Sam's week 1)
        self.assertAlmostEqual(logic.infer_spend(410, prev, curr, 0), 330)

    def test_transfer_to_investments_is_not_spend(self):
        prev = {1: Balance("Cash", 1000), 2: Balance("Investment", 500)}
        curr = {1: Balance("Cash", 900), 2: Balance("Investment", 640)}  # +100 moved, +40 market
        self.assertAlmostEqual(logic.infer_spend(0, prev, curr, 100), 0)

    def test_new_account_joins_next_week(self):
        prev = {1: Balance("Cash", 500)}
        curr = {1: Balance("Cash", 500), 9: Balance("Cash", 4000)}
        self.assertAlmostEqual(logic.infer_spend(0, prev, curr, 0), 0)

    def test_paying_down_debt_is_not_spend(self):
        prev = {1: Balance("Cash", 1000), 2: Balance("Liability", 300)}
        curr = {1: Balance("Cash", 700), 2: Balance("Liability", 0)}
        self.assertAlmostEqual(logic.infer_spend(0, prev, curr, 0), 0)


class InsightTests(unittest.TestCase):
    def _hist(self, spends):
        return [WeekRecord(income=400, spend=s) for s in spends]

    def test_first_week(self):
        i = logic.pick_insight(
            this_week=WeekRecord(income=0, spend=None, is_baseline=True),
            previous=[], check_in_day="sunday", cash_you_can_use=500,
            planned_savings_pct=20, chips=[],
        )
        self.assertEqual(i.kind, "first_week")
        self.assertIn("Sunday", i.body)

    def test_unusual_week_mentions_chip(self):
        i = logic.pick_insight(
            this_week=WeekRecord(income=380, spend=690),
            previous=self._hist([330, 210, 360]), check_in_day="sunday",
            cash_you_can_use=3800, planned_savings_pct=20, chips=["big_purchase"],
        )
        self.assertEqual(i.kind, "unusual_week")
        self.assertIn("big purchase", i.body)

    def test_zero_pay_week(self):
        i = logic.pick_insight(
            this_week=WeekRecord(income=0, spend=200),
            previous=self._hist([330, 210, 300]), check_in_day="sunday",
            cash_you_can_use=3000, planned_savings_pct=20, chips=[],
        )
        self.assertEqual(i.kind, "zero_pay_week")

    def test_skipped_weeks_leave_averages(self):
        hist = self._hist([300, 300]) + [WeekRecord(income=0, spend=3000, skip_from_averages=True)]
        self.assertAlmostEqual(logic.average_weekly_spend(hist), 300)

    def test_gap_spreads_spend_over_weeks(self):
        self.assertAlmostEqual(WeekRecord(income=900, spend=900, weeks_covered=3).weekly_spend, 300)


class CashYouCanUseTests(unittest.TestCase):
    def test_excludes_savings_and_non_cash(self):
        total = logic.cash_you_can_use([
            ("Cash", "needs", 640), ("Cash", "savings", 2900), ("Cash", "wants", 120),
            ("Investment", None, 2150), ("Cash", None, 50),
        ])
        self.assertAlmostEqual(total, 810)


if __name__ == "__main__":
    unittest.main()
