import json
from datetime import date
from pathlib import Path
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, call, patch

from probe_schoolpal_session import Client, NoRedirect, ProbeFailure, cookie_jar, run, schedule_snapshot, publish_schedule


class SchoolPalProbeTests(unittest.TestCase):
    def schedule_client(self):
        client = self.client()
        client.checked_courses = [dict(timeStart="2026-12-19T04:00:00Z", timeEnd="2026-12-19T05:30:00Z",
                                      className="学员甲的私教", studentName="学员甲", subjectName="身韵",
                                      teacher="测试老师", classroom="A", stuDocId=12, orgId=7, classId=42)]
        client.post_read = Mock(return_value=[])
        return client

    def test_schedule_two_weeks_reuses_check_does_not_export_identity_or_claim_attendance(self):
        client = self.schedule_client()
        data = schedule_snapshot(client, (11, 7), "2026-12-19", date(2026, 12, 20))
        self.assertEqual(client.post_read.call_count, 13)
        self.assertEqual((data["from"], data["through"]), ("2026-12-14", "2026-12-27"))
        self.assertEqual(data["schedule"], [dict(courseName="身韵", date="2026-12-19", startTime="12:00",
                                                endTime="13:30", durationMinutes=90, teacher="测试老师", venue="A")])

    def test_schedule_rejects_unrelated_student_or_date_before_publish(self):
        client = self.schedule_client()
        for change in (dict(stuDocId=21), dict(timeStart="2026-12-20T01:00:00Z")):
            client.post_read.return_value = [dict(client.checked_courses[0], timeStart="2026-12-14T04:00:00Z",
                                                   timeEnd="2026-12-14T05:30:00Z")]
            client.post_read.return_value[0].update(change)
            with self.assertRaises(ProbeFailure):
                schedule_snapshot(client, (11, 7), "2026-12-19", date(2026, 12, 20))

    def test_publisher_rejects_extra_fields_and_retains_last_good(self):
        with tempfile.TemporaryDirectory() as directory:
            source, target = Path(directory) / "source", Path(directory) / "target"
            data = schedule_snapshot(self.schedule_client(), (11, 7), "2026-12-19", date(2026, 12, 20))
            with patch("probe_schoolpal_session.SCHEDULE_SOURCE", source), \
                    patch("probe_schoolpal_session.SCHEDULE_PUBLIC", target), \
                    patch("probe_schoolpal_session.os.O_NOFOLLOW", 0, create=True), \
                    patch("probe_schoolpal_session.os.O_NONBLOCK", 0, create=True):
                source.write_text(json.dumps(data))
                publish_schedule()
                saved = target.read_bytes()
                data["schedule"][0]["studentName"] = "private"
                source.write_text(json.dumps(data))
                with self.assertRaises(ValueError):
                    publish_schedule()
                self.assertEqual(saved, target.read_bytes())

    def test_hourly_handoff_writes_only_complete_schedule_and_stops_before_any_retry(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            state = folder / "status.json"
            schedule = folder / "schedule.json"
            credential = folder / "fixture.json"
            credential.write_text("[]")
            args = SimpleNamespace(credential=credential, state=state, schedule=schedule, continue_from_20m=False,
                                   continue_hourly=True, day="2026-12-19", once=False)
            state.write_text(json.dumps(dict(startedAt="2026-12-19T22:56:21+08:00", checkDay=args.day,
                                        lastSuccessAt="2026-12-20T10:14:54+08:00", intervalSeconds=3600,
                                        observedAliveSeconds=40712, samples=35, status="running")))
            with patch("probe_schoolpal_session.Client") as client, patch("probe_schoolpal_session.timestamp",
                    return_value="2026-12-20T10:45:00+08:00"), patch("probe_schoolpal_session.time.sleep") as sleep, \
                    patch("probe_schoolpal_session.schedule_snapshot", return_value={"schedule": []}) as collect:
                client.return_value.checked_courses = [{"stuDocId": 12}]
                client.return_value.check.side_effect = [((11, 7), 1), ((11, 7), 1), TimeoutError()]
                self.assertEqual(run(args), 1)
                collect.assert_called_once()
                self.assertEqual(sleep.call_args_list, [call(3600), call(3600)])
                self.assertEqual(json.loads(schedule.read_text()), {"schedule": []})
                self.assertEqual(json.loads(state.read_text())["samples"], 37)
                self.assertEqual(json.loads(state.read_text())["status"], "stopped")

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
