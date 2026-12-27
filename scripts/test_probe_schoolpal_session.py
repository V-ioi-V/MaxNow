from collections import deque
from email.message import Message
from http.client import HTTPResponse
import json
from threading import Barrier
from datetime import date, datetime, timedelta
from pathlib import Path
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, call, patch

from probe_schoolpal_session import (Client, NoRedirect, ProbeFailure, cookie_jar, run,
                                    schedule_snapshot, publish_schedule, refresh_courses,
                                    lesson_fields, valid_saved_slot, previous_slots, retain_started_slots, CST,
                                    pending_topics, update_topics, course_unit_state, read_account,
                                    parallel_reads, copy_account, attendance_records, timetable_snapshot, HOST)


class SchoolPalProbeTests(unittest.TestCase):
    def test_managed_probe_keeps_remaining_idle_time_and_requires_new_version_after_failure(self):
        with tempfile.TemporaryDirectory() as directory:
            state, version, cred = [Path(directory) / n for n in ("state.json", "version", "credential")]
            now = datetime.now(CST)
            args = SimpleNamespace(credential=cred, state=state, day="2026-12-19", once=True,
                                   managed_version=version, continue_from_20m=False)
            cred.write_text("[]")
            version.write_text("1")
            initial = (now - timedelta(hours=2)).isoformat()
            state.write_text(json.dumps(dict(status="running", checkDay=args.day, startedAt=initial,
                intervalSeconds=3600, lastSuccessAt=(now - timedelta(minutes=15)).isoformat(),
                samples=5, observedAliveSeconds=6300)))
            with patch("probe_schoolpal_session.Client") as factory, patch("probe_schoolpal_session.time.sleep") as sleep:
                factory.return_value.check.side_effect = [((1, 2), 1), TimeoutError(), ((1, 2), 1)]
                self.assertEqual(run(args), 0)
                self.assertAlmostEqual(sleep.call_args.args[0], 2700, delta=3)
                saved = json.loads(state.read_text())
                self.assertEqual((saved["samples"], saved["startedAt"]), (6, initial))
                self.assertEqual(run(args), 1)
                self.assertEqual(run(args), 1)
                self.assertEqual(factory.call_count, 2)
                version.write_text("2")
                self.assertEqual(run(args), 0)
                self.assertEqual(json.loads(state.read_text())["samples"], 1)
                self.assertEqual(json.loads((state.parent / "history-1.json").read_text())["status"], "stopped")
                self.assertEqual(sleep.call_count, 2)

    def test_cache_does_not_roll_forward_or_cross_credentials_or_midnight(self):
        with tempfile.TemporaryDirectory() as directory:
            out = Path(directory) / "courses.json"
            stamp = datetime(2026, 12, 20, 8, tzinfo=CST)
            now = stamp + timedelta(minutes=3)
            history = [self.slot()]
            data = dict(timetable=history, timetableAsOf=stamp.isoformat(), dataAsOf=now.isoformat())
            out.write_text(json.dumps(data))
            meta = dict(status="success", dataAsOf=now.isoformat(), generation=1)
            self.assertEqual(previous_slots(out, now, 1, meta), (history, data))
            self.assertEqual(previous_slots(out, now, 2, meta), ([], None))
            self.assertEqual(previous_slots(out, now, 1, dict(meta, status="auth")), ([], None))
            self.assertEqual(previous_slots(out, now, 1, dict(meta, dataAsOf="mismatch")), ([], None))
            self.assertEqual(previous_slots(out, now, 1, dict(meta, status="error")), (history, None))
            self.assertEqual(previous_slots(out, now + timedelta(minutes=2), 1, meta), (history, None))
            data["timetableAsOf"] = stamp.replace(hour=23, minute=59).isoformat()
            out.write_text(json.dumps(data))
            self.assertEqual(previous_slots(out, stamp.replace(day=21, hour=0), 1, meta), (history, None))
            data["timetable"] = [*history, self.slot(studentName="private"), self.slot(endTime="99:00")]
            out.write_text(json.dumps(data))
            self.assertEqual(previous_slots(out, stamp.replace(hour=23, minute=59), 1, meta), (history, None))

    def slot(self, **changes):
        row = dict(date="2026-12-21", startTime="12:00", endTime="13:00", durationMinutes=60,
                   courseName="身韵", teacher="测试老师", venue="教室1", capacity=8, booked=2)
        return dict(row, **changes)

    def test_retention_is_bounded_and_current_slots_and_personal_schedule_win(self):
        one, two = self.slot(), self.slot(venue="教室2")
        updated = dict(one, teacher="新老师", booked=6)
        snapshot = {"from": "2026-12-21", "through": "2027-01-03", "dataAsOf": "2026-12-21T13:00:00+08:00",
                    "timetable": [updated], "schedule": [], "records": []}
        past = [one, two, two, self.slot(date="2026-12-20"), self.slot(date="2026-12-22"),
                self.slot(startTime="13:01", endTime="14:01")]
        retain_started_slots(snapshot, past)
        self.assertEqual(snapshot["timetable"], [updated, two])
        personal = dict(two, courseName="个人排课")
        snapshot.update(timetable=[], schedule=[personal], dataAsOf="2026-12-22T00:01:00+08:00")
        retain_started_slots(snapshot, [one, two])
        self.assertEqual(snapshot["timetable"], [one])
        self.assertEqual(snapshot["schedule"], [personal])
        self.assertEqual(snapshot["records"], [])

    def test_refresh_retains_started_slots_through_transient_failure_and_drops_missing_future(self):
        with tempfile.TemporaryDirectory() as directory, patch("probe_schoolpal_session.Client") as factory, \
                patch("probe_schoolpal_session.schedule_snapshot") as collect:
            out, version, cred = [Path(directory) / name for name in ("courses.json", "version", "credential")]
            version.write_text("1")
            cred.write_text("[]")
            factory.return_value.check.return_value = ((11, 7), 1)
            factory.return_value.checked_courses = []

            def snapshot(stamp, slots):
                return {"from": "2026-12-21", "through": "2027-01-03", "timetable": slots,
                        "schedule": [], "records": [], "dataAsOf": stamp, "timetableAsOf": stamp}

            def refresh():
                refresh_courses(cred, "2026-12-19", out, version)
                return json.loads(out.read_text(encoding="utf-8"))

            row = self.slot()
            collect.side_effect = [
                snapshot("2026-12-21T11:00:00+08:00", [row, self.slot(startTime="16:00", endTime="17:00")]),
                snapshot("2026-12-21T12:00:00+08:00", []),
                TimeoutError(), snapshot("2026-12-21T14:00:00+08:00", []),
                snapshot("2026-12-22T10:00:00+08:00", []),
            ]
            with patch("probe_schoolpal_session.datetime", wraps=datetime) as clock:
                clock.now.return_value = datetime(2026, 12, 21, 14, tzinfo=CST)
                self.assertEqual(len(refresh()["timetable"]), 2)
                self.assertEqual(refresh()["timetable"], [row])
                before = out.read_bytes()
                with self.assertRaises(TimeoutError):
                    refresh()
                self.assertEqual(out.read_bytes(), before)
                self.assertEqual(refresh(), dict(snapshot("2026-12-21T14:00:00+08:00", [row]),
                                                 packages=[], accountAsOf=None, accountStatus="error"))
                version.write_text("2")
                self.assertEqual(refresh()["timetable"], [])

    def test_business_auth_block_only_clears_on_new_generation(self):
        with tempfile.TemporaryDirectory() as directory, patch("probe_schoolpal_session.Client") as factory:
            state, version, cred = [Path(directory) / n for n in ("courses.json", "version", "cred")]
            cred.write_text("[]")
            state.write_text("previous")
            factory.return_value.check.side_effect = ProbeFailure("authentication_required")
            for step, expected in ((1, 1), (1, 1), (2, 2)):
                version.write_text(str(step))
                with self.assertRaises(ProbeFailure):
                    refresh_courses(cred, "2026-12-19", state, version)
                self.assertEqual(factory.call_count, expected)
                self.assertEqual(state.read_text(), "previous")

    def test_difficulty_is_independent_of_title_and_progress(self):
        for theme, expected in [
            ("新开课 难度：⭐⭐枕着光的她", dict(lessonTopic="《枕着光的她》", difficultyStars=2)),
            ("第四次课⭐⭐⭐⭐⭐⭐《空城》", dict(lessonTopic="《空城》", difficultyStars=6)),
            ("新开课 难度：⭐⭐", dict(difficultyStars=2)),
            ("第一节课 难度: ⭐️ ★ ☆ 🌟", dict(difficultyStars=4)),
            ("第一节课《空城》", dict(lessonTopic="《空城》")),
            ("⭐学员甲", {}), ("⭐<隐私>", {}), (None, {}), ("", {}),
        ]:
            self.assertEqual(lesson_fields(theme, "学员甲", "小舞段11"), expected)
        self.assertEqual(lesson_fields("第二次课 难度：⭐⭐三圆", "学员甲", "身韵"),
                         dict(lessonTopic="三圆", difficultyStars=2))
        self.assertEqual(lesson_fields("⭐《空城》", "学员甲", "剧目《空城》"), dict(difficultyStars=1))

    def test_difficulty_cache_validation_and_removal(self):
        for invalid in (0, -1, 65, True, "2", None):
            self.assertFalse(valid_saved_slot(self.slot(difficultyStars=invalid)))
        client = self.full_client(theme="三圆")
        data = schedule_snapshot(client, (11, 7), "2026-12-19", date(2026, 12, 20), full=True)
        row = data["timetable"][0]
        now = datetime.now(CST)
        legacy = dict(row, topicCheckedAt=now.isoformat(timespec="seconds"), lessonTopic="三圆")
        self.assertTrue(valid_saved_slot(legacy))
        self.assertEqual(pending_topics(client.topic_rows, [legacy], now), client.topic_rows)
        row["difficultyStars"] = 3
        update_topics(client, client.topic_rows)
        self.assertEqual(row["lessonTopic"], "三圆")
        self.assertNotIn("difficultyStars", row)
        self.assertTrue(valid_saved_slot(row))

    def full_client(self, status="上课", name="学员甲", **detail):
        client = self.schedule_client()
        client.checked_courses[0].update(stuInfoId=100, classScheduleId=321, subjectName="",
                                         classTheme="新开课 难度：⭐⭐站气")
        pages = {
            "ClassConsumptions": "<script>var classConsumptionsCount='2';</script>",
            "ClassConsumptionsList": f"""
              <div class="list-con"><span>体验课</span><p>学员： {name}</p>
                <p>购买课时： 1</p><p>剩余课时： 0</p>
                <div onclick="location.href='/Functions/ClassConsumption?studocid=12'"></div></div>
              <div class="list-con"><span>赠送（未开卡）</span><p>学员： 学员甲</p>
                <p>购买课时： 10</p><p>剩余课时： 10</p></div>""",
            "ClassConsumption": """<div class="list-con">学员： 学员甲</div>
                <div class="list-con detail-con"><b>上课记录</b><time>2026-12-19</time>
                <p>消耗课时： 1</p><p>上课教师： 测试老师</p>
                <div onclick="Turn(9123456,12,0,1,'2026-12-19 00:00:00')"></div></div>""",
            "ClassAssess": f"<p>学员： 学员甲</p><span>上课状态： {status}</span>"
        }
        client.course_page = Mock(side_effect=lambda page, **kwargs: pages[page])
        flags = [{"day": "2026-12-19T00:00:00+08:00", "classStatus": True}]
        classes = [dict(classScheduleId=i, className="舞蹈", classTeacherName="老师", fullNum=8, bookedNum=2,
                        periodStart="2026-12-19T12:00:00+08:00", periodEnd="2026-12-19T13:30:00+08:00")
                   for i in (321, 322)]
        classes[0].update(className="体验课", classTeacherName="测试老师", classRoomName="A")
        client.post_read.side_effect = [flags, {"isOpenBookClass": True}, [{"stuInfoId": 100}],
                                        flags, {"totalCount": 2, "list": classes},
                                        dict({**classes[1], "stuName": "学员甲", "theme": "新开课 难度：⭐⭐三圆"}, **detail)]
        return client

    def test_topic_must_belong_to_same_student_and_slot(self):
        for changes in (dict(stuName="其他人"), dict(classScheduleId=321), dict(classTeacherName="另一位老师")):
            client = self.full_client(**changes)
            data = schedule_snapshot(client, (11, 7), "2026-12-19", date(2026, 12, 20), full=True)
            if "stuName" in changes:
                with self.assertRaisesRegex(ProbeFailure, "authentication_required"):
                    update_topics(client, client.topic_rows)
            else:
                update_topics(client, client.topic_rows)
            self.assertNotIn("lessonTopic", data["timetable"][0])
            self.assertNotIn("difficultyStars", data["timetable"][0])
            self.assertNotIn("lessonCheckedAt", data["timetable"][0])

    def test_topic_cache_only_reuses_unique_matches_and_never_copies_counts(self):
        now = datetime(2026, 12, 21, 11, tzinfo=CST)
        old = self.slot(lessonTopic="三圆", difficultyStars=2, lessonCheckedAt=now.isoformat())
        self.assertTrue(valid_saved_slot(old))
        row = self.slot(booked=7, capacity=10)
        self.assertEqual(pending_topics([(1, row)], [old], now + timedelta(minutes=59)), [])
        self.assertEqual(row, dict(old, booked=7, capacity=10))
        fresh = self.slot()
        self.assertEqual(pending_topics([(1, fresh)], [old], now + timedelta(hours=1)), [(1, fresh)])
        self.assertEqual(fresh["lessonTopic"], "三圆")
        for rows, history in [([(2, self.slot(teacher="代课"))], [old]),
                              ([(2, self.slot())], [old, old]),
                              ([(2, self.slot()), (3, self.slot())], [old])]:
            self.assertEqual(pending_topics(rows, history, now), rows)
            self.assertTrue(all("lessonTopic" not in item for _, item in rows))
            self.assertTrue(all("difficultyStars" not in item for _, item in rows))

    def test_notify_unit_releases_refresh_only_after_ready(self):
        for phase in ("activating", "failed", "inactive"):
            self.assertEqual(course_unit_state(lambda: dict(ActiveState=phase)), dict(ActiveState=phase))
        self.assertEqual(course_unit_state(lambda: dict(ActiveState="active")),
                         dict(ActiveState="inactive", Result="success", ExecMainStatus="0"))

    def test_business_https_reuses_connections_and_rejects_redirects_and_unauthorized(self):
        client = self.client()
        client.connections = deque()
        with patch("probe_schoolpal_session.http.client.HTTPSConnection") as connect:
            conn = connect.return_value
            response = Mock(spec=HTTPResponse, status=200)
            response.read.return_value = b'{"status":true,"errorCode":0,"data":[]}'
            response.info.return_value = Message()
            conn.getresponse.return_value.__enter__.return_value = response
            for _ in range(2):
                self.assertEqual(client.post_read("/sphcapi/User/GetUserInfo", {}), [])
            connect.assert_called_once_with(HOST, timeout=20)
            self.assertEqual(conn.request.call_count, 2)
            self.assertIn("Cookie", conn.request.call_args.args[3])
            response.status = 302
            with self.assertRaisesRegex(ProbeFailure, "response_invalid"):
                client.course_page("ClassConsumptions")
            self.assertFalse(client.connections)
            response.status = 401
            with self.assertRaisesRegex(ProbeFailure, "authentication_required"):
                client.post_read("/sphcapi/User/GetUserInfo", {})
            self.assertEqual(conn.request.call_count, 4)

    def test_parallel_reads_are_bounded_ordered_and_stop_after_auth_failure(self):
        barrier = Barrier(3, timeout=3)
        visited = []

        def read(day):
            visited.append(day)
            barrier.wait()
            if day == 3:
                raise TimeoutError()
            if day == 4:
                raise ProbeFailure("identity_changed")
            return day

        result = parallel_reads(read, list(range(9)))
        self.assertEqual([next(result) for _ in range(3)], [0, 1, 2])
        with self.assertRaisesRegex(ProbeFailure, "identity_changed"):
            next(result)
        self.assertEqual(sorted(visited), list(range(6)))

    def test_account_failure_keeps_verified_data_and_never_reuses_another_login(self):
        with tempfile.TemporaryDirectory() as directory:
            out, version, cred, state = [Path(directory) / n for n in ("courses.json", "version", "cred", "sync-state.json")]
            cred.write_text("[]")
            now = datetime(2026, 12, 20, 9, tzinfo=CST)

            def refresh(step, failure=None, generation=1):
                version.write_text(str(generation))
                client = self.full_client()
                client.check = Mock(return_value=((11, 7), 1))
                responses = list(client.post_read.side_effect)
                responses[4]["list"][0]["bookedNum"] = step
                client.post_read.side_effect = responses
                if failure:
                    client.course_page.side_effect = failure
                with patch("probe_schoolpal_session.Client", return_value=client), \
                        patch("probe_schoolpal_session.datetime", wraps=datetime) as clock:
                    clock.now.return_value = now + timedelta(minutes=10 * step)
                    refresh_courses(cred, "2026-12-19", out, version)
                return json.loads(out.read_text())

            initial = refresh(1)
            self.assertEqual(initial["accountStatus"], "success")
            latest = refresh(2, TimeoutError())
            self.assertEqual(latest["accountStatus"], "error")
            self.assertEqual(latest["schedule"][0]["booked"], 2)
            for field in ("accountAsOf", "packages", "records"):
                self.assertEqual(latest[field], initial[field])
            self.assertNotEqual(latest["dataAsOf"], initial["dataAsOf"])
            self.assertEqual(json.loads(state.read_text())["status"], "success")
            blocked = refresh(3, ProbeFailure("identity_changed"))
            self.assertEqual(blocked["schedule"][0]["booked"], 3)
            self.assertEqual(json.loads(state.read_text())["status"], "auth")
            with self.assertRaisesRegex(ProbeFailure, "authentication_required"):
                refresh(4)
            reset = refresh(5, TimeoutError(), generation=2)
            self.assertEqual((reset["records"], reset["packages"], reset["accountAsOf"]), ([], [], None))

    def paired_lessons(self, times, *, historical=False, duplicate_slot=False, status="上课", previous=()):
        client = self.full_client(status)
        day = "2026-12-26"
        slots = [dict(client.checked_courses[0], className=name, classScheduleId=i,
                      timeStart=f"{day}T{start}:00+08:00", timeEnd=f"{day}T{end}:00+08:00")
                 for i, (name, start, end) in enumerate([
                     ("基训课1", "10:30", "12:00"), ("软开课27", "12:00", "13:00")], 1)]
        if duplicate_slot:
            slots.append(dict(slots[0], classScheduleId=3))
        client.courses = Mock(return_value=slots)
        client.post_read = Mock(return_value={"isOpenBookClass": False})
        timetable_snapshot(client, ["2027-01-04"] if historical else [day],
                           [] if historical else [(day, s) for s in slots])
        history = [("12", dict(date=day, teacher="测试老师", courseName="集体课", consumed=1),
                    dict(dateTime=stamp)) for stamp in times]
        return attendance_records(client, (11, 7), "2026-12-19", history, {"12": "集体课"}, previous)

    def test_same_teacher_double_session_uses_lesson_start_not_order_or_cost(self):
        for historical in (False, True):
            rows = self.paired_lessons(["12/26/2026 12:00:00", "12/26/2026 10:30:00"], historical=historical)
            self.assertEqual([(r["courseName"], r["startTime"], r["endTime"], r["durationMinutes"]) for r in rows],
                             [("软开课27", "12:00", "13:00", 60), ("基训课1", "10:30", "12:00", 90)])
            for row in rows:
                self.assertEqual(row["packageName"], "集体课")
                self.assertEqual(row["attendanceStatus"], "attended")
                self.assertNotIn("dateTime", row)
                self.assertNotIn("stuDocId", row)
        single = self.paired_lessons(["2026-12-26 10:30:00"], status="请假")[0]
        self.assertEqual((single["courseName"], single["attendanceStatus"]), ("基训课1", "unconfirmed"))

    def test_conflicting_or_ambiguous_times_cannot_assign_a_session(self):
        start = "12/26/2026 10:30:00"
        for times, duplicate_slot in [([start, start], False), ([start], True),
                                      (["12/26/2026 00:00:00"], False), (["12/25/2026 10:30:00"], False),
                                      (["12/26/2026 11:00:00"], False)]:
            for row in self.paired_lessons(times, duplicate_slot=duplicate_slot):
                self.assertEqual(row["courseName"], "集体课")
                self.assertNotIn("startTime", row)
                self.assertNotIn("durationMinutes", row)

    def test_changed_lesson_time_invalidates_historical_match(self):
        with patch("probe_schoolpal_session.datetime", wraps=datetime) as clock:
            clock.now.return_value = datetime(2027, 1, 5, 12, tzinfo=CST)
            old = self.paired_lessons(["12/26/2026 10:30:00"], historical=True)
            changed = self.paired_lessons(["12/26/2026 12:00:00"], historical=True, previous=old)
        self.assertEqual(old[0]["courseName"], "基训课1")
        self.assertEqual(changed[0]["courseName"], "软开课27")

    def test_old_attendance_is_rechecked_daily_and_recent_attendance_every_time(self):
        def account(day, previous, status):
            client = self.full_client(status)
            schedule_snapshot(client, (11, 7), "2026-12-19", date(2026, 12, 20), full=True)
            with patch("probe_schoolpal_session.datetime", wraps=datetime) as clock:
                clock.now.return_value = day
                return read_account(client, (11, 7), "2026-12-19", previous)["records"]

        now = datetime(2026, 12, 27, 10, tzinfo=CST)
        old = account(now, [], "上课")
        self.assertEqual(account(now + timedelta(hours=23), old, "请假"), old)
        corrected = account(now + timedelta(days=1), old, "请假")
        self.assertEqual(corrected[0]["attendanceStatus"], "unconfirmed")
        recent = now - timedelta(days=5)
        old = account(recent, [], "上课")
        self.assertEqual(account(recent, old, "请假")[0]["attendanceStatus"], "unconfirmed")
        account_cache = {}
        copy_account(dict(records=[dict(old[0], studentName="private")], packages=[], dataAsOf=now.isoformat()), account_cache)
        self.assertFalse(account_cache)

    def test_courses_publish_before_details_and_survive_errors_or_supersession(self):
        for result in ("success", "timeout", "auth", "replaced"):
            with self.subTest(result=result), tempfile.TemporaryDirectory() as directory:
                out, version, cred, state = [Path(directory) / n for n in ("courses.json", "version", "cred", "sync-state.json")]
                version.write_text("1")
                cred.write_text("[]")
                client = self.full_client()
                client.check = Mock(return_value=((11, 7), 1))
                responses = list(client.post_read.side_effect)
                first = []

                def ready():
                    first.append(json.loads(out.read_text()))
                    client.course_page.assert_not_called()
                    self.assertEqual(first[0]["accountStatus"], "pending")
                    self.assertIsNone(first[0]["accountAsOf"])
                    self.assertTrue(first[0]["topicsPending"])
                    self.assertEqual(first[0]["timetable"][0]["booked"], 2)
                    self.assertEqual(first[0]["schedule"][0]["lessonTopic"], "站气")
                    self.assertEqual(json.loads(state.read_text())["status"], "success")

                def read(path, body):
                    if path.endswith("GetClassScheduleDetail"):
                        if result == "auth":
                            raise ProbeFailure("authentication_required")
                        if result == "timeout":
                            raise TimeoutError()
                        if result == "replaced":
                            out.write_text(json.dumps({"dataAsOf": "new", "booked": 7}))
                    return responses.pop(0)

                client.post_read.side_effect = read
                with patch("probe_schoolpal_session.datetime", wraps=datetime) as clock, \
                        patch("probe_schoolpal_session.Client", return_value=client), \
                        patch("probe_schoolpal_session.notify_courses_ready", side_effect=ready):
                    clock.now.return_value = datetime(2026, 12, 20, 9, tzinfo=CST)
                    refresh_courses(cred, "2026-12-19", out, version)
                self.assertNotIn("lessonTopic", first[0]["timetable"][0])
                final = json.loads(out.read_text())
                self.assertEqual(json.loads(state.read_text())["status"], "auth" if result == "auth" else "success")
                if result == "replaced":
                    self.assertEqual(final, {"dataAsOf": "new", "booked": 7})
                    continue
                first[0].pop("topicsPending")
                self.assertEqual(final["accountStatus"], "success")
                self.assertEqual(final["records"][0]["attendanceStatus"], "attended")
                self.assertEqual(len(final["packages"]), 2)
                for key in ("packages", "records", "accountStatus", "accountAsOf"):
                    first[0].pop(key)
                    final.pop(key)
                if result == "success":
                    self.assertEqual(final["timetable"][0].pop("lessonTopic"), "三圆")
                    self.assertEqual(final["timetable"][0].pop("difficultyStars"), 2)
                    final["timetable"][0].pop("lessonCheckedAt")
                self.assertEqual(first[0], final)

    def test_readonly_full_sync_matches_attendance_and_excludes_personal_duplicates(self):
        client = self.full_client()
        data = schedule_snapshot(client, (11, 7), "2026-12-19", date(2026, 12, 20), full=True)
        self.assertEqual(client.post_read.call_count, 5)
        client.course_page.assert_not_called()
        data.update(read_account(client, (11, 7), "2026-12-19", []))
        self.assertNotIn("lessonTopic", data["timetable"][0])
        update_topics(client, client.topic_rows)
        client.post_read.assert_called_with("/sphcapi/Class/GetClassScheduleDetail",
                                            {"stuInfoId": 100, "classScheduleId": 322})
        self.assertEqual(data["schedule"][0]["lessonTopic"], "站气")
        self.assertEqual(data["schedule"][0]["difficultyStars"], 2)
        self.assertEqual(data["records"][0]["difficultyStars"], 2)
        self.assertEqual(data["timetable"][0]["difficultyStars"], 2)
        self.assertEqual([(r["booked"], r["capacity"]) for r in data["schedule"]], [(2, 8)])
        self.assertEqual(data["timetable"][0]["lessonTopic"], "三圆")
        self.assertEqual(data["records"][0]["attendanceStatus"], "attended")
        self.assertEqual(data["records"][0]["durationMinutes"], 90)
        self.assertEqual(data["schedule"][0]["courseName"], "体验课")
        self.assertEqual(data["packages"][1], dict(name="赠送（未开卡）", total=10, remaining=10))
        self.assertEqual(len(data["timetable"]), 1)
        self.assertEqual(data["timetable"][0]["booked"], 2)
        for private in ("学员甲", "stuInfoId", "classScheduleId", "9123456", "stuDocId"):
            self.assertNotIn(private, json.dumps(data, ensure_ascii=False))

    def test_personal_counts_follow_schedule_id_and_survive_slot_cache(self):
        def snapshot(client):
            return schedule_snapshot(client, (11, 7), "2026-12-19", date(2026, 12, 20), full=True)

        client = self.full_client()
        responses = list(client.post_read.side_effect)
        responses[4]["list"][0]["bookedNum"] = 9
        client.post_read.side_effect = responses
        first = snapshot(client)
        self.assertEqual(first["schedule"][0]["booked"], 9)
        self.assertEqual(first["timetable"][0]["booked"], 2)
        cached = self.full_client()
        cached.slot_cache = first
        second = snapshot(cached)
        self.assertEqual(cached.post_read.call_count, 1)
        self.assertEqual(second["schedule"], first["schedule"])
        self.assertEqual(second["timetableAsOf"], first["timetableAsOf"])

        changed = self.full_client()
        changed.slot_cache = first
        changed.checked_courses[0]["classTheme"] = "三圆"
        self.assertEqual(snapshot(changed)["schedule"][0]["booked"], 2)

        missing = self.full_client()
        missing.post_read.side_effect = [responses[0], {"isOpenBookClass": False}]
        row = snapshot(missing)["schedule"][0]
        self.assertNotIn("booked", row)
        self.assertNotIn("capacity", row)

    def test_personal_class_missing_from_bookable_list_uses_verified_detail(self):
        def snapshot(**changes):
            client = self.full_client()
            responses = list(client.post_read.side_effect)
            detail = dict(responses[4]["list"][0], stuName="学员甲", className="体验课",
                          classTeacherName="测试老师", classRoomName="A", theme="三圆", bookedNum=8)
            client.post_read.side_effect = responses[:3] + [[], dict(detail, **changes)]
            return schedule_snapshot(client, (11, 7), "2026-12-19", date(2026, 12, 20), full=True)

        data = snapshot()
        self.assertEqual(data["timetable"], [])
        self.assertEqual([(r["booked"], r["capacity"], r["lessonTopic"]) for r in data["schedule"]],
                         [(8, 8, "站气")])
        for invalid in (None, True, -1, "8"):
            row = snapshot(bookedNum=invalid)["schedule"][0]
            self.assertNotIn("booked", row)
            self.assertNotIn("capacity", row)
        for changes in (dict(stuName="其他人"), dict(classRoomName="B"), dict(classScheduleId=322)):
            with self.assertRaises(ProbeFailure):
                snapshot(**changes)

    def test_deduction_does_not_imply_attendance(self):
        client = self.full_client("请假")
        schedule_snapshot(client, (11, 7), "2026-12-19", date(2026, 12, 20), full=True)
        data = read_account(client, (11, 7), "2026-12-19", [])
        self.assertEqual(data["records"][0]["attendanceStatus"], "unconfirmed")
        self.assertEqual(data["records"][0]["consumed"], 1)

    def test_unrelated_package_and_non_read_pages_rejected(self):
        client = self.full_client(name="其他人")
        schedule_snapshot(client, (11, 7), "2026-12-19", date(2026, 12, 20), full=True)
        with self.assertRaisesRegex(ProbeFailure, "identity_changed"):
            read_account(client, (11, 7), "2026-12-19", [])
        client = self.client()
        client.opener = Mock()
        for page in ("RenewalCourse", "ClassAssess", "https://example.org"):
            with self.assertRaises(ProbeFailure):
                client.course_page(page)
        client.opener.open.assert_not_called()

    def test_failed_refresh_preserves_last_good_without_touching_probe(self):
        with tempfile.TemporaryDirectory() as directory, patch("probe_schoolpal_session.Client") as factory:
            output = Path(directory) / "courses"
            output.write_bytes(b"previous")
            cred = Path(directory) / "fixture"
            cred.write_bytes(b"[]")
            factory.return_value.check.side_effect = TimeoutError()
            with self.assertRaises(TimeoutError):
                refresh_courses(cred, "2026-12-19", output)
            factory.return_value.check.assert_called_once()
            self.assertEqual(output.read_bytes(), b"previous")
            self.assertEqual(len(list(Path(directory).iterdir())), 2)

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
