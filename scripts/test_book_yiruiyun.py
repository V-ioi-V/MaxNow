import json
from datetime import datetime, date
from pathlib import Path
import unittest
from unittest.mock import Mock, patch

import book_yiruiyun as b


class WeeklyTest(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 12, 26, 12, 0, tzinfo=b.school.CST)
        self.day = date(2027, 1, 2)
        self.expected = b.target(self.day)
        self.row = dict(self.expected)
        self.item = dict(classScheduleId="private-slot", bookStatus=False, bookedNum=7, fullNum=8)
        self.api = Mock()
        self.api.available.return_value = True, [(self.item, self.row)]
        self.api.detail.return_value = dict(self.item)
        self.api.personal.return_value = []
        self.state = dict(b.initial(), generation=1234)
        self.saves = []

    def run_at(self, mode="book", **when):
        now = self.now.replace(**when)
        with patch.object(b, "clock", return_value=now), patch.object(b, "refresh_dashboard", return_value=True):
            b.run(mode, now, self.state, lambda: self.saves.append(json.dumps(self.state)), lambda: self.api)

    def test_dates_and_guards(self):
        self.assertEqual(b.due("book", self.now), [self.day])
        self.assertEqual(b.due("book", self.now.replace(day=27, minute=30)), [date(2027, 1, 3)])
        self.assertEqual(b.due("book", self.now.replace(day=30, hour=19, minute=10)), [date(2027, 1, 6)])
        for mode, time in [("book", self.now.replace(hour=11)), ("observe", self.now),
                           ("observe", self.now.replace(day=27,hour=21,minute=1)), ("bad", self.now)]:
            with self.assertRaises(ValueError):
                b.due(mode, time)

    def test_timer_only_targets_the_three_class_starts(self):
        timer = Path(__file__).resolve().parents[1] / "server/maxnow-yiruiyun-booking.timer"
        self.assertCountEqual(
            [line for line in timer.read_text(encoding="utf-8").splitlines() if line.startswith("OnCalendar=")],
            ["OnCalendar=Wed *-*-* 19:10:00 Asia/Shanghai",
             "OnCalendar=Sat *-*-* 12:00:00 Asia/Shanghai",
             "OnCalendar=Sun *-*-* 12:30:00 Asia/Shanghai"])

    def test_evening_windows_rejected_before_connecting(self):
        connect, save = Mock(), Mock()
        for day in (26, 27, 30):
            for minute in (0, 3):
                now = self.now.replace(day=day, hour=21, minute=minute)
                with self.subTest(now=now), self.assertRaisesRegex(ValueError, "outside schedule"):
                    b.run("book", now, self.state, save, connect)
        connect.assert_not_called()
        save.assert_not_called()

    def test_exact_rules(self):
        self.assertEqual(b.RULES, {2: ("软开课7", "19:10", "20:10", "佳佳老师", "教室1"),
                                   5: ("软开课27", "12:00", "13:00", "若彤老师", "教室2"),
                                   6: ("软开课13", "12:30", "13:30", "佳佳老师", "教室1")})
        for k in self.expected:
            self.row[k] = "other"
            self.assertEqual(b.inspect_day(self.api, self.expected)[0], "missing")
            self.row[k] = self.expected[k]
        self.api.available.return_value[1].append((self.item, self.row))
        self.run_at()
        self.api.submit.assert_not_called()
        self.assertEqual(self.state["last"]["status"], "ambiguous")

    def test_wednesday_only_books_jiajia_without_fallback(self):
        self.now = datetime(2027, 1, 6, 19, 10, tzinfo=b.school.CST)
        new = b.target(date(2027, 1, 13))
        old = dict(new, courseName="软开课5", teacher="昊昊老师", venue="教室2")
        rows = [(dict(self.item, classScheduleId="old-slot"), old)]
        self.api.available.return_value = True, rows
        self.run_at()
        self.api.submit.assert_not_called()
        self.assertEqual(self.state["last"]["status"], "missing")

        rows.append((self.item, new))
        self.api.personal.side_effect = [[], [("private-slot", new)]]
        self.api.detail.side_effect = [self.item, dict(self.item, bookStatus=True)]
        self.api.submit.return_value = "accepted"
        self.run_at()
        self.api.submit.assert_called_once_with("private-slot")
        self.assertEqual(self.state["last"]["status"], "booked")

    def test_wednesday_existing_old_class_keeps_its_slot(self):
        self.now = datetime(2026, 12, 31, tzinfo=b.school.CST)
        new = b.target(date(2027, 1, 6))
        old = dict(new, courseName="软开课5", teacher="昊昊老师", venue="教室2")
        self.state["closed"][old["date"]] = "booked"
        self.state["last"] = dict(old, status="booked")
        self.api.available.return_value = True, [(self.item, new)]
        self.api.personal.return_value = [("old-slot", old)]
        self.run_at("check")
        self.api.submit.assert_not_called()
        self.assertEqual(self.state["latest"]["2"]["status"], "conflict")
        self.assertEqual(self.state["closed"], {old["date"]: "booked"})
        public = b.projection(self.state)
        self.assertEqual(public["last"]["courseName"], "软开课5")
        self.assertEqual(public["rules"][0]["courseName"], "软开课7")

    def test_check_no_booking(self):
        self.run_at("check")
        self.api.submit.assert_not_called()
        self.assertIsNone(self.state["last"])

    def test_observation_is_read_only_even_if_ready(self):
        self.run_at("observe", hour=20, minute=59)
        self.api.available.return_value = False, []
        self.run_at("observe", hour=21, minute=1)
        self.assertEqual(self.state["samples"]["20:59"]["status"], "ready")
        self.assertEqual(self.state["samples"]["21:01"]["visible"], 0)
        self.api.submit.assert_not_called()
        self.assertEqual(self.state["runs"], 0)

    def test_existing_not_rebooked_after_cancellation(self):
        self.api.personal.return_value = [("private-slot", self.row)]
        self.run_at()
        self.api.personal.return_value = []
        self.run_at()
        self.api.submit.assert_not_called()
        self.assertEqual(self.state["last"]["status"], "existing")

    def test_conflict_and_full(self):
        self.api.personal.return_value = [("other", dict(self.row, courseName="其他课"))]
        self.run_at()
        self.assertEqual(self.state["last"]["status"], "conflict")
        self.api.personal.return_value = []
        self.api.detail.return_value.update(bookedNum=9)
        self.run_at()
        self.api.submit.assert_not_called()
        self.assertEqual(self.state["last"]["status"], "full")

    def test_missing_does_not_book(self):
        self.api.available.return_value = False, []
        self.run_at()
        self.assertEqual(self.state["last"]["status"], "missing")
        self.api.submit.assert_not_called()

    def test_booked_once(self):
        self.api.personal.side_effect = [[], [("private-slot", self.row)]]
        self.api.detail.side_effect = [self.item, dict(self.item, bookStatus=True)]
        self.api.submit.return_value = "accepted"
        self.run_at()
        self.run_at()
        self.api.submit.assert_called_once_with("private-slot")
        self.assertEqual(self.state["booked"], 1)
        self.assertEqual(self.state["last"]["status"], "booked")
        self.assertEqual(json.loads(self.saves[0])["closed"]["2027-01-02"], "unknown")
        for key in ("private-slot", "generation", "closed", "classScheduleId"):
            self.assertNotIn(key, json.dumps(b.projection(self.state)))

    def test_unverified_never_retries(self):
        for result in (TimeoutError(), "accepted", "rejected"):
            self.state = dict(b.initial(), generation=1234)
            self.api.submit.reset_mock()
            self.api.submit.side_effect = [result]
            self.run_at()
            self.run_at()
            self.api.submit.assert_called_once()
            self.assertIn(self.state["last"]["status"], ("unknown", "rejected"))

    def test_block_auth(self):
        self.api.available.side_effect = b.school.ProbeFailure("authentication_required")
        with self.assertRaises(RuntimeError):
            self.run_at()
        self.api.submit.assert_not_called()
        self.assertEqual(self.state["blocked"], 1234)
        self.assertEqual(self.state["health"], "auth")


if __name__ == "__main__":
    unittest.main()
