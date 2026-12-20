import json
from pathlib import Path
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, call, patch

from probe_schoolpal_session import Client, NoRedirect, ProbeFailure, cookie_jar, run


class SchoolPalProbeTests(unittest.TestCase):
    def client(self):
        return Client([{"domain": "sph.schoolpal.cn", "path": "/",
                        "name": "sso-sessionid", "value": "synthetic", "expires": -1}])

    def user(self, user_id=11):
        return {"sphUserId": user_id, "hasBindStuInfo": True,
                "currentOrgInfo": {"orgId": 7, "orgName": "怡睿韵测试机构"}}

    def test_other_hosts_and_missing_session_rejected(self):
        with self.assertRaises(ProbeFailure):
            cookie_jar([{"domain": "other.example", "path": "/"}])
        with self.assertRaises(ProbeFailure):
            cookie_jar([])

    def test_write_endpoints_never_reach_network(self):
        client = self.client()
        client.opener = Mock()
        for endpoint in ("/sphcapi/Class/BookClass", "/sphcapi/Class/CancelBookClass",
                         "/sphcapi/User/SphPhoneLogin", "https://other.example/"):
            with self.assertRaises(ProbeFailure):
                client.post_read(endpoint, {})
        client.opener.open.assert_not_called()
        self.assertIsNone(NoRedirect().redirect_request(None))

    def test_http_200_business_failure_rejected(self):
        client = self.client()
        response = Mock(status=200)
        response.read.return_value = b'{"status":false,"errorCode":401,"data":null}'
        client.opener.open = Mock()
        client.opener.open.return_value.__enter__ = Mock(return_value=response)
        client.opener.open.return_value.__exit__ = Mock(return_value=False)
        with self.assertRaises(ProbeFailure):
            client.post_read("/sphcapi/User/GetUserInfo", {})

    def test_authenticated_course_check_and_identity_change(self):
        client = self.client()
        course = {"orgId": 7, "timeStart": "2026-12-19T12:00:00+08:00",
                  "timeEnd": "2026-12-19T13:00:00+08:00"}
        client.post_read = Mock(side_effect=[self.user(), [course]])
        self.assertEqual(client.check("2026-12-19"), ((11, 7), 1))
        client.post_read = Mock(return_value=self.user(12))
        with self.assertRaisesRegex(ProbeFailure, "identity_changed"):
            client.check("2026-12-19", (11, 7))
        self.assertEqual(client.post_read.call_count, 1)

    def test_other_organization_courses_rejected(self):
        client = self.client()
        client.post_read = Mock(side_effect=[self.user(), [{
            "orgId": 8, "timeStart": "2026-12-19T12:00:00+08:00",
            "timeEnd": "2026-12-19T13:00:00+08:00"}]])
        with self.assertRaisesRegex(ProbeFailure, "course_organization_mismatch"):
            client.check("2026-12-19")

    def test_hourly_handoff_keeps_totals_past_100_days_and_stops_on_failure(self):
        with tempfile.TemporaryDirectory() as directory:
            credential = Path(directory) / "fixture.json"
            credential.write_text("[]", encoding="utf-8")
            state = Path(directory) / "status.json"
            args = SimpleNamespace(credential=str(credential), state=str(state), continue_from_20m=True,
                                   day="2026-12-19", once=False)
            previous = dict(startedAt="2026-12-19T22:56:21+08:00", checkDay=args.day,
                            lastSuccessAt="2026-12-20T09:57:21+08:00", intervalSeconds=1200,
                            observedAliveSeconds=39660, samples=34, status="running")
            state.write_text(json.dumps(previous), encoding="utf-8")
            with patch("probe_schoolpal_session.Client") as factory, \
                    patch("probe_schoolpal_session.time.sleep") as sleep, \
                    patch("probe_schoolpal_session.time.monotonic", side_effect=[0, 1, 8643601]), \
                    patch("probe_schoolpal_session.timestamp", return_value="2026-12-20T10:00:00+08:00"):
                check = factory.return_value.check
                check.side_effect = [((11, 7), 1), ((11, 7), 1), TimeoutError()]
                self.assertEqual(run(args), 1)
                self.assertEqual(sleep.call_args_list, [call(3600), call(3600)])
                self.assertEqual(check.call_args_list, [call(args.day, None), call(args.day, (11, 7)),
                                                       call(args.day, (11, 7))])
            data = json.loads(state.read_text(encoding="utf-8"))
            self.assertEqual(data["startedAt"], previous["startedAt"])
            self.assertEqual(data["samples"], 36)
            self.assertGreater(data["observedAliveSeconds"], 100 * 86400)
            self.assertEqual(data["intervalSeconds"], 3600)
            self.assertIsNone(data["durationSeconds"])
            self.assertEqual(data["status"], "stopped")
            self.assertEqual(data["reason"], "TimeoutError")

    def test_handoff_never_restarts_stopped_or_already_hourly_experiments(self):
        with tempfile.TemporaryDirectory() as directory:
            state = Path(directory) / "status.json"
            args = SimpleNamespace(state=str(state), day="2026-12-19", continue_from_20m=True)
            for status, interval in (("stopped", 1200), ("running", 3600)):
                previous = json.dumps(dict(status=status, intervalSeconds=interval))
                state.write_text(previous, encoding="utf-8")
                with patch("probe_schoolpal_session.Client") as factory:
                    self.assertEqual(run(args), 1)
                    factory.assert_not_called()
                self.assertEqual(state.read_text(encoding="utf-8"), previous)

    def test_any_failure_stops_without_retry_or_secret_logging(self):
        with tempfile.TemporaryDirectory() as directory:
            credential = Path(directory) / "fixture.json"
            credential.write_text("[]", encoding="utf-8")
            state = Path(directory) / "status.json"
            args = SimpleNamespace(credential=str(credential), state=str(state),
                                   continue_from_20m=False, day="2026-12-19", once=False)
            with patch("probe_schoolpal_session.Client") as factory, patch("probe_schoolpal_session.time.sleep") as sleep:
                factory.return_value.check.side_effect = RuntimeError("synthetic-secret-do-not-log")
                self.assertEqual(run(args), 1)
                factory.return_value.check.assert_called_once()
                sleep.assert_not_called()
            data = json.loads(state.read_text(encoding="utf-8"))
            self.assertEqual(data["status"], "stopped")
            self.assertIsNone(data["durationSeconds"])
            self.assertEqual(data["intervalSeconds"], 3600)
            self.assertEqual(data["samples"], 0)
            self.assertNotIn("synthetic-secret", state.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
