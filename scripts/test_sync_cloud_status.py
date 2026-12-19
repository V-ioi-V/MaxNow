from pathlib import Path
import json
import tempfile
import unittest
from unittest.mock import patch

import sync_cloud_status as cloud
import sync_system_status as system


class CloudStatusTests(unittest.TestCase):
    def setUp(self):
        self.sample = dict(status="running", startedAt="2026-12-19T22:56:21+08:00",
                           lastSuccessAt="2026-12-19T23:16:23+08:00", samples=2,
                           observedAliveSeconds=1202, intervalSeconds=1200, durationSeconds=8640000,
                           checkDay="private", cookie="private", courseCount=42)

    def test_stale_file_cannot_hide_an_interrupted_unit(self):
        self.assertEqual(cloud.schoolpal(self.sample, False)["status"], "interrupted")
        published = cloud.schoolpal(self.sample, True)
        self.assertEqual(published["plannedEndAt"], "2027-03-29T22:56:21+08:00")
        self.assertEqual(published["verifiedSeconds"], 1202)
        self.assertNotIn("private", json.dumps(published))
        self.assertNotIn("courseCount", published)

    def test_failure_remains_terminal_with_only_safe_reason(self):
        self.sample.update(status="stopped", endedAt="2026-12-19T23:36:25+08:00",
                           reason="private error")
        result = cloud.schoolpal(self.sample, False)
        self.assertEqual(result["status"], "stopped")
        self.assertEqual(result["reason"], "other")
        self.assertNotIn("private", json.dumps(result))
        self.sample.update(samples=0, lastSuccessAt=None, reason="TimeoutError")
        self.assertEqual(cloud.schoolpal(self.sample, False)["reason"], "network")
        self.sample.update(status="completed")
        self.assertEqual(cloud.schoolpal(self.sample, False)["status"], "completed")

    def test_only_default_interface_is_counted(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            table = root / "route"
            table.write_text("header\neth1 00000000 x 3 0 0 200 00000000\n"
                             "eth0 00000000 x 3 0 0 100 00000000\n")
            stats = root / "eth0/statistics"
            stats.mkdir(parents=True)
            (stats / "rx_bytes").write_text("0")
            (stats / "tx_bytes").write_text("5500000000")
            self.assertEqual(cloud.traffic(table, root), {"rxBytes": 0, "txBytes": 5500000000})

    def test_missing_or_invalid_state_preserves_traffic(self):
        with tempfile.TemporaryDirectory() as folder, patch.object(cloud, "traffic", return_value={"rxBytes": 1}):
            path = Path(folder) / "status.json"
            with patch.object(cloud, "SOURCE", path):
                self.assertIsNone(cloud.snapshot()["schoolpal"])
                path.write_text("invalid")
                data = cloud.snapshot()
                self.assertIsNone(data["schoolpal"])
                self.assertEqual(data["traffic"]["rxBytes"], 1)
                cloud.publish(data, path)
                self.assertEqual(json.loads(path.read_text()), data)

    def test_private_log_does_not_block_other_checks_or_hide_failure(self):
        with patch.object(system, "consecutive_failure_count", side_effect=[PermissionError(), 3]), \
                patch.object(system, "AUTOMATION_LOG_SPECS", system.AUTOMATION_LOG_SPECS[:2]):
            self.assertEqual(system.automation_failures_state()[0]["value"], "Alert")
        with patch.object(Path, "exists", return_value=True), \
                patch.object(Path, "read_text", side_effect=PermissionError()):
            self.assertIsNone(system.automation_failures_state()[1])
            self.assertIsNone(system.failure_log_state()[1])


if __name__ == "__main__":
    unittest.main()
