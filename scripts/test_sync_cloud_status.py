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

    def test_hourly_probe_has_no_deadline_and_still_reports_interruptions(self):
        self.sample.update(intervalSeconds=3600, durationSeconds=None,
                           lastSuccessAt="2027-04-01T09:40:00+08:00")
        published = cloud.schoolpal(self.sample, True)
        self.assertIsNone(published["plannedEndAt"])
        self.assertEqual(published["intervalSeconds"], 3600)
        self.assertEqual(published["status"], "running")
        self.assertEqual(cloud.schoolpal(self.sample, False)["status"], "interrupted")
        self.sample.update(status="stopped", reason="identity_invalid", endedAt="2027-04-01T10:40:00+08:00")
        self.assertEqual(cloud.schoolpal(self.sample, False)["reason"], "verification")
        self.sample.update(intervalSeconds=0)
        with self.assertRaises(ValueError):
            cloud.schoolpal(self.sample, True)

    def test_missing_or_invalid_state_stays_unknown(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "status.json"
            with patch.object(cloud, "SOURCE", path):
                self.assertIsNone(cloud.snapshot()["schoolpal"])
                path.write_text("invalid")
                data = cloud.snapshot()
                self.assertIsNone(data["schoolpal"])
                self.assertEqual(set(data), {"updatedAt", "schoolpal"})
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

    def test_business_health_never_exposes_private_generation_or_errors(self):
        with tempfile.TemporaryDirectory() as directory:
            source, sync = Path(directory) / "probe", Path(directory) / "sync"
            source.write_text(json.dumps(self.sample))
            with patch.object(cloud, "SOURCE", source), patch.object(cloud, "SYNC_SOURCE", sync), \
                    patch.object(cloud.subprocess, "run") as service:
                service.return_value.returncode = 0
                sync.write_text(json.dumps({"status": "auth", "generation": 42, "error": "private"}))
                data = cloud.snapshot()["schoolpal"]
                self.assertEqual(data["courseSync"], "auth")
                self.assertEqual(data["status"], "running")
                self.assertNotIn("private", json.dumps(data))
                self.assertNotIn("generation", data)
                sync.write_text('{"status":"private"}')
                self.assertNotIn("courseSync", cloud.snapshot()["schoolpal"])


if __name__ == "__main__":
    unittest.main()
