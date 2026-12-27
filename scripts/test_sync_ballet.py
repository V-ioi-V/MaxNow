import json
import os
import stat
import subprocess
import sys
import tempfile
import threading
import time
import unittest
from unittest import mock
from datetime import datetime, timedelta
from pathlib import Path

import sync_ballet as ballet


SESSION = "a" * 32
USER_AGENT = "Synthetic-WeChat-Fixture-Agent/1.0"
NOW = datetime.fromisoformat("2026-07-27T00:17:00+08:00")


def detail_html(
    *,
    course: str,
    day: str,
    time_text: str = "10:00~11:30",
    teacher: str = "测试老师",
    venue: str = "测试教室",
    status: str = "已上课",
    cancel_rule: str = "课前11小时前可取消",
) -> str:
    fields = (
        ("课程名称", course),
        ("课程日期", f"{day} 周日"),
        ("课程时间", time_text),
        ("教师名称", teacher),
        ("场地名称", venue),
        ("门店名称", "测试芭蕾工作室"),
        ("预约状态", status),
        ("取消时间", cancel_rule),
    )
    cells = "".join(
        (
            '<div class="weui-cell">'
            f'<div class="weui-cell__bd"><p>{label}</p></div>'
            f'<div class="weui-cell__ft">{value}</div>'
            "</div>"
        )
        for label, value in fields
    )
    return f"<html><title>约课记录明细</title><body>{cells}</body></html>"


def index_html(title: str, rows: list[tuple[str, str, str, str]]) -> str:
    links = "".join(
        (
            f'<a class="weui-cell" href="{ballet.BASE_URL}'
            f'/gm/weixin/my/bookrecordone/{ballet.STORE_ID}/{source_id}">'
            f'<div class="weui-cell__bd"><p>{course}</p></div>'
            f'<div class="weui-cell__ft">{status} {day}</div>'
            "</a>"
        )
        for source_id, course, day, status in rows
    )
    count = f"，共{len(rows)}次" if title == "上课记录" else ""
    return (
        f"<html><title>{title}</title><body>"
        f'<div class="weui-cells__title">测试账号的{title}{count}</div>'
        f'<div id="list">{links}</div></body></html>'
    )


def paginated_attendance_html(
    rows: list[tuple[str, str, str, str]], total: int
) -> str:
    base = index_html("上课记录", rows).replace(
        f"共{len(rows)}次", f"共{total}次"
    )
    script = (
        "<script>"
        "var totalcheck = $('.weui-cell').length;"
        "$.ajax({"
        f"url:'{ballet.BASE_URL}{ballet.ATTENDANCE_MORE_PREFIX}'+totalcheck,"
        "type:'post',data:{customerid:'1234567'}"
        "});"
        "</script>"
    )
    return base.replace("</body>", f"{script}</body>")


def paginated_booking_html(
    rows: list[tuple[str, str, str, str]], total: int
) -> str:
    base = index_html("约课记录", rows)
    script = (
        "<script>"
        "var totalbook = $('.weui-cell').length;"
        f"if (totalbook < {total}) {{"
        "$.ajax({"
        f"url:'{ballet.BASE_URL}{ballet.BOOKING_MORE_PREFIX}'+totalbook,"
        "type:'post',data:{customerid:'1234567'}"
        "});}"
        "</script>"
    )
    return base.replace("</body>", f"{script}</body>")


def attendance_summary_html(rows: list[tuple[str, str]]) -> str:
    return "".join(
        (
            '<a class="weui-cell weui-cell_access" href="javascript:;">'
            f'<div class="weui-cell__bd"><p>{course}</p></div>'
            f'<div class="weui-cell__ft">{day}</div>'
            "</a>"
        )
        for course, day in rows
    )


def membership_html() -> str:
    return (
        "<html><title>我的会员卡</title><body>"
        f'<a href="/gm/weixin/my/mycardone/{ballet.STORE_ID}/90001">'
        "<strong>半年卡-40次</strong>"
        "<span>有效期 : 2026-07-26~2027-01-23</span>"
        "<span>卡内余 : 39 次 / 总40 次</span>"
        "</a></body></html>"
    )


def unactivated_membership_html() -> str:
    return (
        f'<a href="/gm/weixin/my/mycardone/{ballet.STORE_ID}/90002">'
        '<strong>新课程卡</strong><span>未激活</span>'
        '<span>有效期 : ~</span><span>卡内余 : 20 次</span></a>'
    )


def membership_html_with_expired_card() -> str:
    return (
        "<html><title>我的会员卡</title><body>"
        f'<a href="/gm/weixin/my/mycardone/{ballet.STORE_ID}/90000">'
        "<strong>乔迁10次特惠</strong>"
        "<span>已失效</span>"
        "<span>有效期 : 2026-03-01~2026-09-10</span>"
        "<span>卡内余 : 0 次</span>"
        "</a>"
        f'<a href="/gm/weixin/my/mycardone/{ballet.STORE_ID}/90001">'
        "<strong>半年卡-40次</strong>"
        "<span>使用中</span>"
        "<span>有效期 : 2026-07-26~2027-01-23</span>"
        "<span>卡内余 : 39 次 / 总40 次</span>"
        "</a></body></html>"
    )


def timetable_html(
    *,
    course: str = "芭蕾L1-入门",
    time_text: str = "19:45 ~ 21:15",
    teacher: str = "测试老师",
    venue: str = "测试教室",
    status: str = "6 / 12 (满4人开班)",
) -> str:
    return (
        "<html><title>课程表</title><body>"
        '<div class="swiper-container dateswiper">'
        '<div class="swiper-slide dateslide" date="2026-07-27">7/27 周一</div>'
        '<div class="swiper-slide dateslide" date="2026-07-28">7/28 周二</div>'
        "</div>"
        '<div class="classtable">'
        f'<div class="timelinear"><p><b>{time_text}</b></p></div>'
        f'<div class="coursediv"><p><b>{course}</b></p></div>'
        f'<div class="row small"><div class="col-12">★ {teacher}'
        f'<div class="col-12 row3">{status}</div></div></div>'
        '<div class="card card-body">'
        '<div class="row form_row small"><div class="col-3">老师/教练</div>'
        f'<div class="col-9">{teacher}</div></div>'
        '<div class="row form_row small"><div class="col-3">教室/场地</div>'
        f'<div class="col-9">{venue}</div></div>'
        "</div></div></body></html>"
    )


def write_fixture(root: Path) -> None:
    rows = [
        ("10001", "芭蕾L1.5", "2026-07-26", ""),
        ("10002", "软开专项【前后腿】", "2026-06-01", ""),
    ]
    (root / "details").mkdir(parents=True)
    (root / "timetable").mkdir(parents=True)
    (root / "attendance.html").write_text(
        index_html("上课记录", rows), encoding="utf-8"
    )
    (root / "booking.html").write_text(
        index_html(
            "约课记录",
            [("10003", "芭蕾L2", "2026-08-02", "已预约")],
        ),
        encoding="utf-8",
    )
    (root / "membership.html").write_text(
        membership_html(),
        encoding="utf-8",
    )
    (root / "timetable" / "default.html").write_text(
        timetable_html(),
        encoding="utf-8",
    )
    (root / "details" / "10001.html").write_text(
        detail_html(course="芭蕾L1.5", day="2026-07-26"),
        encoding="utf-8",
    )
    (root / "details" / "10002.html").write_text(
        detail_html(
            course="软开专项【前后腿】",
            day="2026-06-01",
            time_text="11:30~12:30",
        ),
        encoding="utf-8",
    )
    (root / "details" / "10003.html").write_text(
        detail_html(
            course="芭蕾L2",
            day="2026-08-02",
            time_text="17:30~19:00",
            status="已预约",
        ),
        encoding="utf-8",
    )


class AuthFailureSource:
    session_rotated = False
    request_count = 0

    def request(self, path, expected_marker):
        self.request_count += 1
        raise ballet.SyncFailure("auth_required")


class BalletSyncTests(unittest.TestCase):
    def test_allowlist_contains_only_read_paths(self):
        accepted = (
            ballet.ATTENDANCE_PATH,
            ballet.BOOKING_PATH,
            ballet.MEMBERSHIP_PATH,
            f"/gm/weixin/my/bookrecordone/{ballet.STORE_ID}/12345",
            f"{ballet.TIMETABLE_PATH}/2026-07-28",
        )
        for path in accepted:
            self.assertEqual(ballet.validate_read_only_path(path), path)
        rejected = (
            f"/gm/weixin/classtable/do_addbook/{ballet.STORE_ID}",
            f"/gm/weixin/my/do_cancel/{ballet.STORE_ID}",
            ballet.ATTENDANCE_PATH + "?customerid=1",
            f"/gm/weixin/my/bookrecordone/{ballet.STORE_ID}/abc",
            f"/gm/weixin/my/bookrecordone/54115/123",
            f"{ballet.TIMETABLE_PATH}/2026-7-28",
            f"{ballet.TIMETABLE_PATH}/2026-07-28?customerid=1",
        )
        for path in rejected:
            with self.subTest(path=path), self.assertRaises(ballet.SyncFailure):
                ballet.validate_read_only_path(path)

        page_path = f"{ballet.ATTENDANCE_MORE_PREFIX}10"
        self.assertEqual(ballet.validate_attendance_page_path(page_path), page_path)
        for path in (
            f"{ballet.ATTENDANCE_MORE_PREFIX}0",
            f"{ballet.ATTENDANCE_MORE_PREFIX}501",
            f"{ballet.ATTENDANCE_MORE_PREFIX}10?customerid=1",
            f"/gm/weixin/my/newcheckrecord/54115/10",
        ):
            with self.subTest(path=path), self.assertRaises(ballet.SyncFailure):
                ballet.validate_attendance_page_path(path)

        booking_page_path = f"{ballet.BOOKING_MORE_PREFIX}10"
        self.assertEqual(
            ballet.validate_booking_page_path(booking_page_path),
            booking_page_path,
        )
        for path in (
            f"{ballet.BOOKING_MORE_PREFIX}0",
            f"{ballet.BOOKING_MORE_PREFIX}501",
            f"{ballet.BOOKING_MORE_PREFIX}10?customerid=1",
            f"/gm/weixin/my/newbookrecord/54115/10",
        ):
            with self.subTest(path=path), self.assertRaises(ballet.SyncFailure):
                ballet.validate_booking_page_path(path)

    def test_attendance_page_post_is_exact_and_read_only(self):
        class Response:
            status = 200
            headers = {}

            def __enter__(self):
                return self

            def __exit__(self, *args):
                return False

            def read(self, size):
                return attendance_summary_html(
                    [("芭蕾L1-入门", "2026-07-01")]
                ).encode("utf-8")

        source = ballet.WendaSource(
            ballet.Credentials(SESSION, USER_AGENT), retries=0
        )
        source.opener.open = mock.Mock(return_value=Response())
        source.request_attendance_page(10, "1234567")
        request = source.opener.open.call_args.args[0]
        self.assertEqual(request.get_method(), "POST")
        self.assertEqual(
            request.full_url,
            f"{ballet.BASE_URL}{ballet.ATTENDANCE_MORE_PREFIX}10",
        )
        self.assertEqual(request.data, b"customerid=1234567")
        self.assertEqual(
            request.headers["X-requested-with"], "XMLHttpRequest"
        )

    def test_booking_page_post_is_exact_and_read_only(self):
        class Response:
            status = 200
            headers = {}

            def __enter__(self):
                return self

            def __exit__(self, *args):
                return False

            def read(self, size):
                return index_html(
                    "约课记录",
                    [("10004", "软开课", "2026-09-15", "排队中")],
                ).encode("utf-8")

        source = ballet.WendaSource(
            ballet.Credentials(SESSION, USER_AGENT), retries=0
        )
        source.opener.open = mock.Mock(return_value=Response())
        source.request_booking_page(10, "1234567")
        request = source.opener.open.call_args.args[0]
        self.assertEqual(request.get_method(), "POST")
        self.assertEqual(
            request.full_url,
            f"{ballet.BASE_URL}{ballet.BOOKING_MORE_PREFIX}10",
        )
        self.assertEqual(request.data, b"customerid=1234567")
        self.assertEqual(request.headers["Referer"], ballet.BASE_URL + ballet.BOOKING_PATH)
        self.assertEqual(request.headers["X-requested-with"], "XMLHttpRequest")

    def test_active_booking_index_reads_later_pages_and_deduplicates(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "booking-pages").mkdir()
            (root / "booking.html").write_text(
                paginated_booking_html(
                    [
                        ("10001", "芭蕾L1", "2026-09-14", "已预约"),
                        ("10002", "芭蕾L1.5", "2026-09-15", "已预约"),
                    ],
                    4,
                ),
                encoding="utf-8",
            )
            (root / "booking-pages" / "2.html").write_text(
                index_html(
                    "约课记录",
                    [
                        ("10002", "芭蕾L1.5", "2026-09-15", "已预约"),
                        ("10003", "软开课", "2026-09-15", "排队中"),
                    ],
                ),
                encoding="utf-8",
            )
            source = ballet.FixtureSource(root)
            active = ballet.fetch_active_booking_index(source)

        self.assertEqual(source.request_count, 2)
        self.assertEqual(
            [(item["sourceRecordId"], item["status"]) for item in active],
            [("10001", "已预约"), ("10002", "已预约"), ("10003", "排队中")],
        )

    def test_credentials_are_minimal_and_never_logged(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "credentials.json"
            path.write_text(
                json.dumps(
                    {"PHPSESSID": SESSION, "user_agent": USER_AGENT}
                ),
                encoding="utf-8",
            )
            if os.name != "nt":
                path.chmod(0o600)
            credentials = ballet.load_credentials(path)
            self.assertEqual(credentials.session_id, SESSION)
            self.assertEqual(credentials.user_agent, USER_AGENT)
            if os.name != "nt":
                path.chmod(0o440)
                self.assertEqual(
                    ballet.load_credentials(path).session_id, SESSION
                )

            if os.name != "nt":
                path.chmod(0o600)
            path.write_text(
                json.dumps(
                    {
                        "PHPSESSID": SESSION,
                        "user_agent": USER_AGENT,
                        "Cookie": "not-allowed",
                    }
                ),
                encoding="utf-8",
            )
            if os.name != "nt":
                path.chmod(0o600)
            with self.assertRaises(ballet.SyncFailure):
                ballet.load_credentials(path)

    def test_auth_retry_stays_blocked_until_credential_version_changes(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            version_path = root / "credential-version"
            version_path.write_text("generation-1\n", encoding="utf-8")
            if os.name != "nt":
                version_path.chmod(0o400)
            self.assertEqual(
                ballet.load_credential_version(version_path),
                "generation-1",
            )

            state_path = root / "sync-state.json"
            state = ballet.empty_sync_state()
            state.update(
                {
                    "lastAttemptStatus": "auth_required",
                    "credentialVersion": "generation-1",
                }
            )
            state_path.write_text(json.dumps(state), encoding="utf-8")
            self.assertTrue(
                ballet.auth_retry_is_blocked(state_path, "generation-1")
            )
            self.assertFalse(
                ballet.auth_retry_is_blocked(state_path, "generation-2")
            )

    def test_classification_is_two_dimensional_and_l15_precedes_l1(self):
        self.assertEqual(
            ballet.classify_course("芭蕾 L1.5 基础"),
            ("ballet", "L1.5"),
        )
        self.assertEqual(
            ballet.classify_course("软开专项【前后腿】"),
            ("soft_open", "none"),
        )
        self.assertEqual(
            ballet.classify_course("肌肉素质 L2"),
            ("conditioning", "L2"),
        )
        self.assertEqual(
            ballet.classify_course("芭蕾 L5 进阶"),
            ("ballet", "L5"),
        )

    def test_special_annual_card_is_matched_per_lesson_and_only_publishes_a_flag(self):
        for names, expected in [
            ([], False), (["半年卡-40次"], False), (["2026特别年卡"], True),
            (["2026特别年卡赠品"], False), (["2026特别年卡", "另一张卡"], False),
        ]:
            cells = "".join(
                '<div class="weui-cell"><div class="weui-cell__bd">卡项名称</div>'
                f'<div class="weui-cell__ft">{name}</div></div>' for name in names
            )
            for status in ("已上课", "已预约", "排队中"):
                with self.subTest(names=names, status=status):
                    page = detail_html(course="芭蕾L2", day="2026-07-26", status=status)
                    detail = ballet.parse_detail(page.replace("</body>", cells + "</body>"), "10001")
                    if status == "已上课":
                        row = ballet._public_record(ballet.normalize_attendance(detail, NOW.isoformat()))
                    else:
                        row = ballet._public_upcoming(ballet.normalize_upcoming(detail))
                    self.assertIs(row["specialAnnualCard"], expected)
                    for name in names:
                        self.assertNotIn(name, json.dumps([row, detail], ensure_ascii=False))

    def test_waitlist_detail_status_with_queue_position_is_included(self):
        detail = ballet.parse_detail(
            detail_html(
                course="芭蕾L1-入门",
                day="2026-08-01",
                status="等候中, 排队序号 4",
            ),
            "10004",
        )
        normalized = ballet.normalize_upcoming(detail)
        self.assertIsNotNone(normalized)
        self.assertEqual(normalized["bookingStatus"], "waitlist")
        self.assertEqual(normalized["waitlistPosition"], 4)

    def test_relative_cancellation_rule_becomes_an_absolute_deadline(self):
        detail = ballet.parse_detail(
            detail_html(
                course="芭蕾L1-入门",
                day="2026-08-01",
                time_text="10:00~11:30",
                status="已预约",
                cancel_rule="课前11小时前可取消",
            ),
            "10005",
        )
        normalized = ballet.normalize_upcoming(detail)
        self.assertEqual(normalized["cancelRuleText"], "课前11小时前可取消")
        self.assertEqual(normalized["cancelHoursBefore"], 11)
        self.assertEqual(
            normalized["cancelDeadlineAt"],
            "2026-07-31T23:00+08:00",
        )

        fallback = ballet.parse_cancellation_rule(
            "请咨询老师",
            "2026-08-01",
            "10:00",
        )
        self.assertEqual(fallback["cancelRuleText"], "请咨询老师")
        self.assertIsNone(fallback["cancelDeadlineAt"])

    def test_membership_card_is_parsed_without_private_identifier(self):
        cards = ballet.parse_membership(membership_html())
        self.assertEqual(
            cards,
            [
                {
                    "name": "半年卡-40次",
                    "cardStatus": "active",
                    "validFrom": "2026-07-26",
                    "validThrough": "2027-01-23",
                    "remainingClasses": 39,
                    "totalClasses": 40,
                    "usedClasses": 1,
                }
            ],
        )

    def test_expired_membership_card_without_total_is_kept(self):
        cards = ballet.parse_membership(membership_html_with_expired_card())
        self.assertEqual(len(cards), 2)
        self.assertEqual(
            cards[0],
            {
                "name": "乔迁10次特惠",
                "cardStatus": "expired",
                "validFrom": "2026-03-01",
                "validThrough": "2026-09-10",
                "remainingClasses": 0,
                "totalClasses": None,
                "usedClasses": None,
            },
        )
        self.assertEqual(cards[1]["cardStatus"], "active")

    def test_active_membership_card_without_total_still_fails_closed(self):
        html = membership_html().replace(
            "<span>卡内余 : 39 次 / 总40 次</span>",
            "<span>使用中</span><span>卡内余 : 39 次</span>",
        )
        with self.assertRaises(ballet.SyncFailure) as context:
            ballet.parse_membership(html)
        self.assertEqual(context.exception.code, "source_changed")

    def test_unactivated_card_blank_dates_and_unknown_total_are_not_forecast(self):
        cards = ballet.parse_membership(unactivated_membership_html())
        self.assertEqual(cards[0]["cardStatus"], "unactivated")
        self.assertIsNone(cards[0]["validFrom"])
        self.assertIsNone(cards[0]["validThrough"])
        self.assertEqual(cards[0]["remainingClasses"], 20)
        self.assertIsNone(cards[0]["totalClasses"])
        self.assertIsNone(cards[0]["usedClasses"])
        view = ballet.build_membership_view({"cards": cards}, NOW)["cards"][0]
        self.assertFalse(view["pace"]["sampleSufficient"])
        for key in ("validityDays", "requiredClassesPerWeek", "plannedFinishDate", "observedClassesPerWeek"):
            self.assertIsNone(view["pace"][key])

    def test_blank_validity_does_not_relax_active_or_unknown_card_checks(self):
        for status in ("使用中", "状态未知", "已失效"):
            with self.subTest(status=status), self.assertRaises(ballet.SyncFailure):
                ballet.parse_membership(unactivated_membership_html().replace("未激活", status))
        with self.assertRaises(ballet.SyncFailure):
            ballet.parse_membership(unactivated_membership_html().replace("有效期 : ~", "有效期 : 2026-02-30~2026-12-01"))

    def test_unactivated_card_can_become_active_with_source_dates_and_total(self):
        html = unactivated_membership_html().replace("未激活", "使用中").replace(
            "有效期 : ~", "有效期 : 2026-07-26~2027-01-23"
        ).replace("卡内余 : 20 次", "卡内余 : 20 次 / 总20 次")
        cards = ballet.parse_membership(html)
        self.assertEqual(cards[0]["cardStatus"], "active")
        self.assertEqual(cards[0]["usedClasses"], 0)
        self.assertGreater(ballet.build_membership_view({"cards": cards}, NOW)["cards"][0]["pace"]["validityDays"], 0)

    def test_three_card_sync_keeps_attendance_and_repeats_without_business_changes(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            fixture = root / "fixtures"
            paths = ballet.build_paths(root / "private", root / "public" / "ballet.json")
            write_fixture(fixture)
            ballet.synchronize(paths, ballet.FixtureSource(fixture), "full", NOW)
            previous = json.loads(paths.output.read_text(encoding="utf-8"))
            (fixture / "membership.html").write_text(
                unactivated_membership_html() + membership_html_with_expired_card(), encoding="utf-8"
            )
            for mode in ("rolling", "full"):
                result = ballet.synchronize(paths, ballet.FixtureSource(fixture), mode, NOW)
                self.assertEqual(result.exit_code, 0)
                self.assertEqual(result.changed_records, 0)
                model = json.loads(paths.output.read_text(encoding="utf-8"))
                self.assertEqual(model["summary"], previous["summary"])
                self.assertEqual(model["sync"]["lastAttemptStatus"], "success")
                self.assertEqual([c["cardStatus"] for c in model["membership"]["cards"]], ["unactivated", "expired", "active"])
                ballet.validate_read_model(model)

                cards = model["membership"]["cards"]
                cards[1], cards[2] = cards[2], cards[1]
                ballet.validate_read_model(model)
                cards[1]["pace"]["openDayNumber"] = -1
                with self.assertRaisesRegex(ballet.SyncFailure, ballet.SAFE_ERROR_MESSAGES["parse_error"]):
                    ballet.validate_read_model(model)

    def test_timetable_course_is_parsed_into_safe_fields(self):
        parsed = ballet.parse_timetable(
            timetable_html(
                course="软开专项【胯】",
                time_text="18:45 ~ 19:45",
                teacher="王老师",
                venue="大教室",
                status="17 / 10 (满4人开班) 排队Wait8",
            ),
            "2026-08-01",
        )
        self.assertEqual(parsed["selectorDates"], ["2026-07-27", "2026-07-28"])
        self.assertEqual(
            parsed["records"],
            [
                {
                    "courseName": "软开专项【胯】",
                    "courseType": "soft_open",
                    "level": "none",
                    "startTime": "18:45",
                    "endTime": "19:45",
                    "durationMinutes": 60,
                    "teacher": "王老师",
                    "venue": "大教室",
                    "bookedCount": 17,
                    "capacity": 10,
                    "waitlistCount": 8,
                    "availability": "queue_available",
                    "date": "2026-08-01",
                }
            ],
        )

    def test_timetable_keeps_only_avatar_images_from_the_same_course(self):
        booked_avatar = "https://thirdwx.qlogo.cn/mmopen/vi_32/FixtureAvatar/132"
        teacher_portrait = "https://thirdwx.qlogo.cn/mmopen/vi_32/FixtureTeacher/132"
        inline_avatar = "data:image/jpeg;base64,/9j/AP/Z"
        roster = (
            f'<img src="{teacher_portrait}">'
            '<div class="collapse" id="collapse_123">'
            '<div class="card card-body"><div class="row form_row small">'
            f'<img src="{booked_avatar}" memberid="private-member">'
            f'<img src="{inline_avatar}">'
            f'<img src="{booked_avatar}?token=secret">'
            '<img src="https://example.com/other.png">'
            '<img src="data:image/svg+xml;base64,AAAA">'
            '</div></div></div>'
        )
        first_course = timetable_html().replace(
            "</div></body>", roster + "</div></body>",
        )
        text = first_course + timetable_html(course="软开课", time_text="20:15 ~ 21:15")
        records = ballet.parse_timetable(text, "2026-08-01", include_avatars=True)["records"]
        self.assertEqual(records[0]["bookedAvatarUrls"], [booked_avatar, inline_avatar])
        self.assertNotIn("bookedAvatarUrls", records[1])
        self.assertNotIn("private-member", json.dumps(records))
        self.assertNotIn("bookedAvatarUrls", ballet.parse_timetable(text, "2026-08-01")["records"][0])

    def test_missing_attendance_teacher_defaults_to_lijun(self):
        detail = ballet.parse_detail(
            detail_html(
                course="芭蕾L1-入门",
                day="2026-08-08",
                teacher="",
            ),
            "10004",
        )
        normalized = ballet.normalize_attendance(
            detail,
            "2026-08-14T22:47:26+08:00",
        )

        self.assertEqual(normalized["teacher"], "李俊")
        legacy_record = {**normalized, "teacher": ""}
        summary, _ = ballet.compute_aggregates([legacy_record], NOW)
        self.assertEqual(summary["byTeacher"][0]["label"], "李俊")
        self.assertEqual(ballet._public_record(legacy_record)["teacher"], "李俊")

    def test_explicit_attendance_teacher_is_preserved(self):
        detail = ballet.parse_detail(
            detail_html(
                course="芭蕾L1-入门",
                day="2026-08-08",
                teacher="戴俊瑶",
            ),
            "10005",
        )
        normalized = ballet.normalize_attendance(
            detail,
            "2026-08-14T22:47:26+08:00",
        )

        self.assertEqual(normalized["teacher"], "戴俊瑶")

    def test_owner_confirmed_attendance_teacher_override_takes_precedence(self):
        detail = ballet.parse_detail(
            detail_html(
                course="芭蕾L1-入门",
                day="2026-08-07",
                time_text="19:45~21:15",
                teacher="",
            ),
            "10006",
        )
        normalized = ballet.normalize_attendance(
            detail,
            "2026-08-14T23:00:00+08:00",
        )

        self.assertEqual(normalized["teacher"], "张瀚泽")

    def test_owner_confirmed_manual_soft_open_teacher_override(self):
        record = ballet.normalize_manual_attendance(
            {
                "courseName": "软开课",
                "date": "2026-07-30",
                "startTime": "18:45",
                "endTime": "19:45",
                "teacher": "李俊",
            },
            "2026-08-17T23:30:00+08:00",
        )

        self.assertEqual(ballet.attendance_teacher(record), "王嘉豪")
        self.assertEqual(ballet._public_record(record)["teacher"], "王嘉豪")
        summary, _ = ballet.compute_aggregates([record], NOW)
        self.assertEqual(summary["byTeacher"][0]["label"], "王嘉豪")

    def test_owner_confirmed_transferred_class_is_excluded_from_statistics(self):
        transferred = ballet.normalize_attendance(
            ballet.parse_detail(
                detail_html(
                    course="芭蕾L2-零基础",
                    day="2026-12-07",
                    time_text="19:45~21:15",
                    teacher="张瀚泽",
                    venue="大教室",
                ),
                "10007",
            ),
            "2026-12-08T00:10:00+08:00",
        )
        attended = ballet.normalize_attendance(
            ballet.parse_detail(
                detail_html(
                    course="软开课",
                    day="2026-12-07",
                    time_text="18:45~19:45",
                    teacher="张瀚泽",
                ),
                "10008",
            ),
            "2026-12-08T00:10:00+08:00",
        )
        ledger = ballet.empty_ledger()
        ledger["records"] = [transferred, attended]
        model = ballet.build_read_model(
            ledger,
            ballet.empty_booking(),
            ballet.empty_membership(),
            ballet.empty_timetable(),
            ballet.empty_sync_state(),
            datetime.fromisoformat("2026-12-08T00:10:00+08:00"),
        )

        self.assertNotIn("weeklyBrief", model)
        self.assertTrue(ballet.is_attendance_excluded(transferred))
        self.assertFalse(ballet.is_attendance_excluded(attended))
        self.assertEqual(model["summary"]["classes"], 1)
        self.assertEqual(model["summary"]["minutes"], 60)
        self.assertEqual(
            [item["courseName"] for item in model["records"]],
            ["软开课"],
        )

        self.assertEqual(len(model["transferredRecords"]), 1)
        self.assertEqual(model["transferredRecords"][0]["attendanceStatus"], "transferred")
        self.assertEqual(transferred["attendanceStatus"], "attended")
        self.assertFalse(ballet.is_attendance_excluded({**transferred, "venue": "小教室"}))

        same_course_next_day = {**transferred, "date": "2026-12-08"}
        self.assertFalse(ballet.is_attendance_excluded(same_course_next_day))

    def test_smart_refresh_reuses_history_and_short_timetable_cache(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory); fixture = root/"fixture"; fixture.mkdir(); write_fixture(fixture)
            paths = ballet.build_paths(root/"state", root/"ballet.json")
            first = ballet.synchronize(paths, ballet.FixtureSource(fixture), "full", NOW)
            second = ballet.synchronize(paths, ballet.FixtureSource(fixture), "smart", NOW+timedelta(minutes=1))
            self.assertEqual(second.status, "success")
            self.assertEqual(second.cache_metrics["historyDetailsRead"], 0)
            self.assertTrue(second.cache_metrics["timetableReused"])
            self.assertEqual(first.requests_made-second.requests_made, 9)
            snapshot = json.loads(paths.timetable.read_text(encoding="utf-8"))
            self.assertEqual(snapshot["dataAsOf"], NOW.isoformat())
            self.assertNotIn("rawDays", json.loads(paths.output.read_text(encoding="utf-8"))["timetable"])
            expired = ballet.synchronize(paths, ballet.FixtureSource(fixture), "smart", NOW+timedelta(minutes=5))
            self.assertFalse(expired.cache_metrics["timetableReused"])
            self.assertEqual(expired.cache_metrics["historyDetailsRead"], 0)

    def test_smart_refresh_validates_changed_index_and_periodic_full(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory); fixture = root/"fixture"; fixture.mkdir(); write_fixture(fixture)
            paths = ballet.build_paths(root/"state", root/"ballet.json")
            ballet.synchronize(paths, ballet.FixtureSource(fixture), "full", NOW)
            page = fixture/"attendance.html"
            page.write_text(page.read_text(encoding="utf-8").replace("2026-07-26", "2026-07-25"),encoding="utf-8")
            (fixture/"details"/"10001.html").write_text(detail_html(course="芭蕾L1.5",day="2026-07-25"),encoding="utf-8")
            changed = ballet.synchronize(paths, ballet.FixtureSource(fixture), "smart", NOW+timedelta(minutes=1))
            self.assertEqual(changed.status, "success")
            self.assertEqual(changed.cache_metrics["historyDetailsRead"], 1)
            weekly = ballet.synchronize(paths, ballet.FixtureSource(fixture), "smart", NOW+timedelta(days=7))
            self.assertEqual(weekly.cache_metrics["historyMode"], "full")
            self.assertEqual(weekly.cache_metrics["historyDetailsRead"], 2)
            self.assertFalse(weekly.cache_metrics["timetableReused"])

    def test_smart_cancellation_refreshes_cached_owner_booking(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory); fixture = root/"fixture"; fixture.mkdir(); write_fixture(fixture)
            paths = ballet.build_paths(root/"state", root/"ballet.json")
            ballet.synchronize(paths, ballet.FixtureSource(fixture), "full", NOW)
            snapshot = json.loads(paths.timetable.read_text(encoding="utf-8"))
            snapshot["rawDays"][0]["records"][0]["availability"] = "booked"
            ballet.atomic_write_json(paths.timetable,snapshot)
            result = ballet.synchronize(paths, ballet.FixtureSource(fixture), "smart", NOW+timedelta(minutes=1))
            self.assertEqual(result.status, "success")
            self.assertFalse(result.cache_metrics["timetableReused"])

    def test_sunday_publish_invalidates_prepublication_timetable(self):
        snapshot = {"dataAsOf":"2026-08-02T14:19:00+08:00","weekStart":"2026-07-27","rawDays":[{}]}
        self.assertFalse(ballet.reusable_timetable(snapshot,datetime.fromisoformat("2026-08-02T14:20:00+08:00")))

    def test_connection_pool_reuses_connection_and_replaces_server_closed_one(self):
        import urllib.request
        created = []
        class Response:
            status = 200
            headers = {}
            will_close = False
            def read(self, size): return b"ok"
            def isclosed(self): return True
            def close(self): pass
        class Connection:
            def __init__(self, timeout):
                self.timeout = timeout
                self.calls = []
                self.closed = False
                created.append(self)
            def request(self, *args, **kwargs): self.calls.append((args, kwargs))
            def getresponse(self): return Response()
            def close(self): self.closed = True
        pool = ballet.WendaConnectionPool(lambda: None, Connection)
        def read():
            with pool.open(urllib.request.Request(ballet.BASE_URL+ballet.MEMBERSHIP_PATH), 20) as response:
                self.assertEqual(response.read(10), b"ok")
        read(); read()
        self.assertEqual(len(created), 1)
        self.assertEqual(len(created[0].calls), 2)
        self.assertEqual(created[0].calls[0][1]["headers"]["Connection"], "keep-alive")
        Response.will_close = True
        read()
        self.assertTrue(created[0].closed)
        read()
        self.assertEqual(len(created), 2)
        pool.close()

    def test_pool_limits_overlapping_stages_to_three_connections(self):
        import urllib.request
        from concurrent.futures import ThreadPoolExecutor
        lock = threading.Lock()
        barrier = threading.Barrier(3)
        active = peak = entered = 0
        class Response:
            status = 200
            headers = {}
            will_close = False
            def read(self, size): return b"ok"
            def isclosed(self): return True
            def close(self):
                nonlocal active
                with lock: active -= 1
        class Connection:
            def __init__(self, timeout): self.timeout = timeout
            def request(self, *args, **kwargs):
                nonlocal active, peak, entered
                with lock:
                    active += 1
                    entered += 1
                    initial = entered <= 3
                    peak = max(peak, active)
                if initial: barrier.wait(timeout=2)
                time.sleep(0.01)
            def getresponse(self): return Response()
            def close(self): pass
        pool = ballet.WendaConnectionPool(lambda: None, Connection)
        def read(_):
            with pool.open(urllib.request.Request(ballet.BASE_URL+ballet.MEMBERSHIP_PATH), 20) as response:
                response.read(10)
        with ThreadPoolExecutor(max_workers=6) as executor:
            list(executor.map(read, range(9)))
        self.assertEqual(peak, 3)
        self.assertEqual(entered, 9)
        self.assertEqual(active, 0)
        pool.close()

    def test_bookings_and_history_read_concurrently(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            fixture = root / "fixture"
            fixture.mkdir()
            write_fixture(fixture)
            source = ballet.FixtureSource(fixture)
            original = source.request
            index_barrier = threading.Barrier(2)
            def request(path, marker):
                if path in (ballet.ATTENDANCE_PATH, ballet.BOOKING_PATH):
                    index_barrier.wait(timeout=2)
                return original(path, marker)
            source.request = request
            result = ballet.synchronize(ballet.build_paths(root/"state", root/"ballet.json"), source, "full", NOW)
            self.assertEqual(result.status, "success")
            self.assertIn("bookings_wall", result.timings)
            self.assertIn("bookings_join", result.timings)

    def test_timetable_starts_before_attendance_finishes(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            fixture = root / "fixture"
            fixture.mkdir()
            write_fixture(fixture)
            source = ballet.FixtureSource(fixture)
            original = source.request
            timetable_started = threading.Event()
            def request(path, marker):
                if path.startswith(ballet.TIMETABLE_PATH): timetable_started.set()
                if path == ballet.ATTENDANCE_PATH:
                    self.assertTrue(timetable_started.wait(timeout=2))
                return original(path, marker)
            source.request = request
            result = ballet.synchronize(ballet.build_paths(root/"state", root/"ballet.json"), source, "full", NOW)
            self.assertEqual(result.status, "success")
            self.assertIn("timetable_wall", result.timings)

    def test_timetable_reads_overlap_with_at_most_three_workers(self):
        with tempfile.TemporaryDirectory() as directory:
            fixture = Path(directory)
            write_fixture(fixture)
            source = ballet.FixtureSource(fixture)
            original = source.request
            lock = threading.Lock()
            barrier = threading.Barrier(3)
            active = peak = entered = 0
            def request(path, marker):
                nonlocal active, peak, entered
                with lock:
                    active += 1
                    entered += 1
                    initial = entered <= 3
                    peak = max(peak, active)
                try:
                    if initial:
                        barrier.wait(timeout=2)
                    time.sleep(0.01)
                    return original(path, marker)
                finally:
                    with lock:
                        active -= 1
            source.request = request
            snapshot = ballet.build_timetable_snapshot(source, NOW, NOW.isoformat())
            self.assertEqual(peak, 3)
            self.assertEqual([day["date"] for day in snapshot["days"]],
                             ["2026-07-27", "2026-07-28", "2026-07-29", "2026-07-30", "2026-07-31", "2026-08-01", "2026-08-02"])
            self.assertEqual(source.request_count, 7)

    def test_auth_failure_blocks_remaining_read_requests(self):
        class Response:
            status = 200
            headers = {}
            def __enter__(self): return self
            def __exit__(self, *args): return False
            def read(self, size): return "请先登录".encode("utf-8")
        source = ballet.WendaSource(ballet.Credentials(SESSION, USER_AGENT), retries=0)
        source.opener.open = mock.Mock(return_value=Response())
        for path in (ballet.MEMBERSHIP_PATH, ballet.ATTENDANCE_PATH):
            with self.assertRaises(ballet.SyncFailure) as raised:
                source.request(path, "test")
            self.assertEqual(raised.exception.code, "auth_required")
        self.assertEqual(source.opener.open.call_count, 1)
        self.assertEqual(source.request_count, 1)

    def test_sunday_publish_window_keeps_today_and_adds_next_week(self):
        with tempfile.TemporaryDirectory() as directory:
            fixture = Path(directory)
            write_fixture(fixture)
            source = ballet.FixtureSource(fixture)
            snapshot = ballet.build_timetable_snapshot(
                source,
                datetime.fromisoformat("2026-08-02T14:20:00+08:00"),
                "2026-08-02T14:20:00+08:00",
            )
        self.assertEqual(snapshot["displayMode"], "sunday_plus_next_week")
        self.assertEqual(snapshot["weekStart"], "2026-08-02")
        self.assertEqual(snapshot["weekEnd"], "2026-08-09")
        self.assertEqual(len(snapshot["days"]), 8)
        self.assertEqual(source.request_count, 8)

    def test_sunday_unpublished_next_week_falls_back_to_full_current_week(self):
        with tempfile.TemporaryDirectory() as directory:
            fixture = Path(directory)
            write_fixture(fixture)
            source = ballet.FixtureSource(fixture)
            original = source.request
            def request(path, marker):
                if path.startswith(ballet.TIMETABLE_PATH) and path.rsplit('/', 1)[-1] >= '2026-08-03':
                    source.request_count += 1
                    return '<div class="dateswiper"></div>'
                return original(path, marker)
            source.request = request
            snapshot = ballet.build_timetable_snapshot(source, datetime.fromisoformat('2026-08-02T14:20:00+08:00'), '2026-08-02T14:20:00+08:00')
        self.assertEqual(snapshot['displayMode'], 'current_week')
        self.assertEqual(snapshot['weekStart'], '2026-07-27')
        self.assertEqual(len(snapshot['days']), 7)
        self.assertEqual(source.request_count, 14)

    def test_timetable_booking_snapshot_only_highlights_owner_states(self):
        with tempfile.TemporaryDirectory() as directory:
            fixture = Path(directory)
            write_fixture(fixture)
            snapshot = ballet.build_timetable_snapshot(
                ballet.FixtureSource(fixture),
                datetime.fromisoformat("2026-07-28T10:00:00+08:00"),
                "2026-07-28T10:00:00+08:00",
                [
                    {
                        "date": "2026-07-28",
                        "startTime": "19:45",
                        "endTime": "21:15",
                        "courseName": "芭蕾L1-入门",
                        "bookingStatus": "waitlist",
                        "waitlistPosition": 5,
                    }
                ],
            )
        course = snapshot["days"][1]["records"][0]
        self.assertEqual(course["availability"], "waitlist")
        self.assertEqual(course["waitlistPosition"], 5)

    def test_membership_forecast_is_isolated_per_card_and_hides_short_samples(self):
        membership = {
            "dataAsOf": "2026-07-27T00:17:00+08:00",
            "cards": [
                {
                    "name": "新卡",
                    "cardStatus": "active",
                    "validFrom": "2026-07-26",
                    "validThrough": "2027-01-23",
                    "remainingClasses": 39,
                    "totalClasses": 40,
                    "usedClasses": 1,
                },
                {
                    "name": "旧卡",
                    "cardStatus": "active",
                    "validFrom": "2026-06-01",
                    "validThrough": "2026-11-30",
                    "remainingClasses": 32,
                    "totalClasses": 40,
                    "usedClasses": 8,
                },
            ],
        }
        cards = ballet.build_membership_view(membership, NOW)["cards"]
        new_card, mature_card = cards

        self.assertEqual(new_card["pace"]["validityDays"], 182)
        self.assertEqual(new_card["pace"]["openDayNumber"], 2)
        self.assertFalse(new_card["pace"]["sampleSufficient"])
        self.assertIsNone(new_card["pace"]["observedClassesPerWeek"])
        self.assertIsNone(new_card["pace"]["observedCanFinish"])
        self.assertEqual(new_card["pace"]["recommendedWholeClassesPerWeek"], 2)
        self.assertEqual(new_card["pace"]["plannedFinishDate"], "2026-12-10")
        self.assertEqual(new_card["pace"]["oneClassPerWeekProjectedRemaining"], 13)

        self.assertTrue(mature_card["pace"]["sampleSufficient"])
        self.assertEqual(mature_card["pace"]["observedClassesPerWeek"], 1.0)
        self.assertEqual(mature_card["pace"]["openDayNumber"], 57)

        day_one = ballet.build_membership_view(
            {"cards": [membership["cards"][0]]},
            datetime.fromisoformat("2026-07-26T00:17:00+08:00"),
        )["cards"][0]
        self.assertEqual(day_one["pace"]["openDayNumber"], 1)
        self.assertFalse(day_one["pace"]["sampleSufficient"])

        late_card = ballet.build_membership_view(
            {"cards": [membership["cards"][0]]},
            datetime.fromisoformat("2027-01-22T00:17:00+08:00"),
        )["cards"][0]
        self.assertEqual(late_card["pace"]["openDayNumber"], 181)
        self.assertTrue(late_card["pace"]["sampleSufficient"])
        self.assertEqual(late_card["pace"]["remainingDays"], 2)

        expired_card = ballet.build_membership_view(
            {
                "cards": [
                    {
                        "name": "已失效卡",
                        "cardStatus": "expired",
                        "validFrom": "2026-03-01",
                        "validThrough": "2026-09-10",
                        "remainingClasses": 0,
                        "totalClasses": None,
                        "usedClasses": None,
                    }
                ]
            },
            datetime.fromisoformat("2026-09-11T18:00:00+08:00"),
        )["cards"][0]
        self.assertEqual(expired_card["cardStatus"], "expired")
        self.assertEqual(expired_card["pace"]["remainingDays"], 0)
        self.assertFalse(expired_card["pace"]["sampleSufficient"])
        self.assertIsNone(expired_card["pace"]["observedClassesPerWeek"])

    def test_fixture_full_sync_is_idempotent_and_public_data_is_redacted(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            fixture = root / "fixtures"
            state_dir = root / "private"
            output = root / "public" / "ballet.json"
            write_fixture(fixture)
            paths = ballet.build_paths(state_dir, output)

            first = ballet.synchronize(
                paths,
                ballet.FixtureSource(fixture),
                "full",
                NOW,
            )
            self.assertEqual(first.exit_code, 0)
            self.assertEqual(first.source_records, 2)
            self.assertEqual(first.merged_records, 2)
            model = json.loads(output.read_text(encoding="utf-8"))
            self.assertEqual(model["summary"]["classes"], 2)
            self.assertEqual(model["summary"]["minutes"], 150)
            self.assertEqual(model["summary"]["hours"], 2.5)
            soft_open = next(
                item
                for item in model["summary"]["byCourseType"]
                if item["key"] == "soft_open"
            )
            self.assertEqual(soft_open["classes"], 1)
            self.assertEqual(soft_open["minutes"], 60)
            soft_open_level_display = next(
                item
                for item in model["summary"]["byLevelDisplay"]
                if item["key"] == "courseType:soft_open"
            )
            self.assertEqual(soft_open_level_display["classes"], 1)
            self.assertEqual(soft_open_level_display["minutes"], 60)
            self.assertEqual(
                sum(item["classes"] for item in model["summary"]["byTeacher"]),
                2,
            )
            self.assertTrue(
                all(item["label"] != "无级别" for item in model["summary"]["byLevelDisplay"])
            )
            self.assertEqual(model["records"][0]["level"], "L1.5")
            self.assertEqual(
                model["upcoming"]["records"][0]["bookingStatus"], "booked"
            )
            self.assertEqual(
                model["upcoming"]["records"][0]["cancelDeadlineAt"],
                "2026-08-02T06:30+08:00",
            )
            self.assertEqual(model["week"]["bookedClasses"], 1)
            self.assertEqual(model["week"]["expectedClassesMin"], 1)
            self.assertEqual(model["timetable"]["displayMode"], "current_week")
            self.assertEqual(model["timetable"]["weekStart"], "2026-07-27")
            self.assertEqual(model["timetable"]["weekEnd"], "2026-08-02")
            self.assertEqual(len(model["timetable"]["days"]), 7)
            card = model["membership"]["cards"][0]
            self.assertEqual(card["remainingClasses"], 39)
            self.assertEqual(card["pace"]["openDayNumber"], 2)
            self.assertFalse(card["pace"]["sampleSufficient"])
            self.assertIsNone(card["pace"]["observedClassesPerWeek"])
            self.assertGreater(card["pace"]["requiredClassesPerWeek"], 0)
            self.assertTrue(all("id" not in record for record in model["records"]))
            self.assertTrue(
                all("id" not in record for record in model["upcoming"]["records"])
            )
            serialized = output.read_text(encoding="utf-8")
            self.assertNotIn("10001", serialized)
            self.assertNotIn("10002", serialized)
            self.assertNotIn("10003", serialized)
            self.assertNotIn("90001", serialized)
            self.assertNotIn("PHPSESSID", serialized)
            self.assertEqual(
                json.loads(output.with_suffix(".js").read_text(encoding="utf-8").split(" = ", 1)[1][:-2]),
                model,
            )

            second = ballet.synchronize(
                paths,
                ballet.FixtureSource(fixture),
                "rolling",
                datetime.fromisoformat("2026-07-28T00:17:00+08:00"),
            )
            self.assertEqual(second.exit_code, 0)
            self.assertEqual(second.changed_records, 0)
            model_again = json.loads(output.read_text(encoding="utf-8"))
            self.assertEqual(model_again["summary"], model["summary"])
            self.assertEqual(len(model_again["records"]), 2)
            ledger = json.loads(paths.ledger.read_text(encoding="utf-8"))
            self.assertTrue(
                all(
                    "attendanceRecordId" in record["source"]
                    for record in ledger["records"]
                )
            )
            if os.name != "nt":
                self.assertEqual(stat.S_IMODE(paths.ledger.stat().st_mode), 0o600)

    def test_sync_publishes_waitlist_from_later_booking_page(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            fixture = root / "fixtures"
            output = root / "public" / "ballet.json"
            write_fixture(fixture)
            (fixture / "booking-pages").mkdir()
            (fixture / "booking.html").write_text(
                paginated_booking_html(
                    [("10003", "芭蕾L2", "2026-08-02", "已预约")],
                    2,
                ),
                encoding="utf-8",
            )
            (fixture / "booking-pages" / "1.html").write_text(
                index_html(
                    "约课记录",
                    [("10004", "软开课", "2026-08-04", "排队中")],
                ),
                encoding="utf-8",
            )
            (fixture / "details" / "10004.html").write_text(
                detail_html(
                    course="软开课",
                    day="2026-08-04",
                    time_text="18:45~19:45",
                    status="等候中, 排队序号 4",
                ),
                encoding="utf-8",
            )
            result = ballet.synchronize(
                ballet.build_paths(root / "private", output),
                ballet.FixtureSource(fixture),
                "full",
                NOW,
            )
            model = json.loads(output.read_text(encoding="utf-8"))

        self.assertEqual(result.exit_code, 0)
        self.assertEqual(len(model["upcoming"]["records"]), 2)
        waitlist = next(
            item
            for item in model["upcoming"]["records"]
            if item["courseName"] == "软开课"
        )
        self.assertEqual(waitlist["bookingStatus"], "waitlist")
        self.assertEqual(waitlist["waitlistPosition"], 4)

    def test_auth_failure_keeps_last_good_data_and_exposes_safe_reason(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            fixture = root / "fixtures"
            paths = ballet.build_paths(root / "private", root / "public" / "ballet.json")
            write_fixture(fixture)
            ok = ballet.synchronize(
                paths, ballet.FixtureSource(fixture), "full", NOW
            )
            self.assertEqual(ok.exit_code, 0)
            old_ledger = paths.ledger.read_bytes()

            failed = ballet.synchronize(
                paths,
                AuthFailureSource(),
                "rolling",
                datetime.fromisoformat("2026-07-28T00:17:00+08:00"),
            )
            self.assertEqual(failed.exit_code, 2)
            self.assertEqual(failed.status, "auth_required")
            self.assertEqual(paths.ledger.read_bytes(), old_ledger)
            model = json.loads(paths.output.read_text(encoding="utf-8"))
            self.assertEqual(model["summary"]["classes"], 2)
            self.assertEqual(model["sync"]["lastAttemptStatus"], "auth_required")
            self.assertEqual(model["authHealth"]["status"], "needs_login")
            self.assertIn("重新登录", model["sync"]["errorMessage"])
            self.assertNotIn(SESSION, paths.output.read_text(encoding="utf-8"))

    def test_preflight_failure_keeps_last_good_data_and_updates_public_status(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            fixture = root / "fixtures"
            paths = ballet.build_paths(root / "private", root / "public" / "ballet.json")
            write_fixture(fixture)
            ballet.synchronize(paths, ballet.FixtureSource(fixture), "full", NOW)
            good_model = json.loads(paths.output.read_text(encoding="utf-8"))
            paths.ledger.write_text("{broken", encoding="utf-8")

            result = subprocess.run(
                [
                    sys.executable,
                    "-B",
                    str(Path(__file__).with_name("sync_ballet.py")),
                    "--fixture-dir",
                    str(fixture),
                    "--state-dir",
                    str(paths.state_dir),
                    "--output",
                    str(paths.output),
                    "--mode",
                    "rolling",
                    "--now",
                    "2026-07-28T00:17:00+08:00",
                ],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                timeout=10,
                check=False,
            )

            self.assertEqual(result.returncode, 4, result.stderr)
            self.assertEqual(json.loads(result.stdout)["status"], "parse_error")
            failed_model = json.loads(paths.output.read_text(encoding="utf-8"))
            self.assertEqual(failed_model["dataAsOf"], good_model["dataAsOf"])
            self.assertEqual(failed_model["summary"], good_model["summary"])
            self.assertEqual(failed_model["records"], good_model["records"])
            self.assertEqual(failed_model["sync"]["lastAttemptStatus"], "parse_error")
            self.assertEqual(failed_model["sync"]["errorCode"], "parse_error")
            self.assertEqual(failed_model["sync"]["lastSuccessAt"], good_model["sync"]["lastSuccessAt"])
            self.assertEqual(failed_model["sync"]["consecutiveFailures"], 1)
            self.assertIn("无法安全解析", failed_model["sync"]["errorMessage"])
            wrapped = json.loads(
                paths.wrapper.read_text(encoding="utf-8").split(" = ", 1)[1][:-2]
            )
            self.assertEqual(wrapped, failed_model)

    def test_root_atomic_write_preserves_existing_owner(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "ledger.json"
            path.write_text("old\n", encoding="utf-8")
            owner = (path.lstat().st_uid, path.lstat().st_gid)
            with (
                mock.patch.object(
                    ballet,
                    "_existing_owner_for_root_write",
                    return_value=owner,
                ),
                mock.patch.object(ballet.os, "fchown", create=True) as fchown,
            ):
                ballet.atomic_write_text(path, "new\n", mode=0o600)
            fchown.assert_called_once_with(mock.ANY, *owner)
            self.assertEqual(path.read_text(encoding="utf-8"), "new\n")

    def test_two_successful_full_misses_tombstone_instead_of_deleting(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            fixture = root / "fixtures"
            paths = ballet.build_paths(root / "private", root / "public" / "ballet.json")
            write_fixture(fixture)
            ballet.synchronize(paths, ballet.FixtureSource(fixture), "full", NOW)

            (fixture / "attendance.html").write_text(
                index_html(
                    "上课记录",
                    [("10001", "芭蕾L1.5", "2026-07-26", "")],
                ),
                encoding="utf-8",
            )
            ballet.synchronize(
                paths,
                ballet.FixtureSource(fixture),
                "full",
                datetime.fromisoformat("2026-08-01T00:47:00+08:00"),
            )
            first_model = json.loads(paths.output.read_text(encoding="utf-8"))
            self.assertEqual(first_model["summary"]["classes"], 2)

            ballet.synchronize(
                paths,
                ballet.FixtureSource(fixture),
                "full",
                datetime.fromisoformat("2026-09-01T00:47:00+08:00"),
            )
            second_model = json.loads(paths.output.read_text(encoding="utf-8"))
            self.assertEqual(second_model["summary"]["classes"], 1)
            ledger = json.loads(paths.ledger.read_text(encoding="utf-8"))
            tombstones = [
                item for item in ledger["records"] if item["recordState"] == "tombstone"
            ]
            self.assertEqual(len(tombstones), 1)

    def test_paginated_attendance_reuses_unique_ledger_record(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            fixture = root / "fixtures"
            paths = ballet.build_paths(root / "private", root / "public" / "ballet.json")
            write_fixture(fixture)
            ballet.synchronize(paths, ballet.FixtureSource(fixture), "full", NOW)

            (fixture / "attendance-pages").mkdir()
            (fixture / "attendance.html").write_text(
                paginated_attendance_html(
                    [("10001", "芭蕾L1.5", "2026-07-26", "已上课")],
                    2,
                ),
                encoding="utf-8",
            )
            (fixture / "attendance-pages" / "1.html").write_text(
                attendance_summary_html(
                    [("软开专项【前后腿】", "2026-06-01")]
                ),
                encoding="utf-8",
            )
            result = ballet.synchronize(
                paths,
                ballet.FixtureSource(fixture),
                "full",
                datetime.fromisoformat("2026-08-01T00:47:00+08:00"),
            )
            ledger = json.loads(paths.ledger.read_text(encoding="utf-8"))
            oldest = next(
                item for item in ledger["records"] if item["date"] == "2026-06-01"
            )

        self.assertEqual(result.status, "success")
        self.assertEqual(result.source_records, 2)
        self.assertEqual(oldest["recordState"], "active")
        self.assertEqual(oldest["missingFullSyncCount"], 0)

    def test_paginated_attendance_fails_closed_without_unique_ledger_match(self):
        index = [
            {
                "courseName": "芭蕾L1-入门",
                "date": "2026-07-01",
                "summaryOnly": "true",
            }
        ]
        with self.assertRaises(ballet.SyncFailure) as missing:
            ballet.resolve_attendance_summaries(index, [])
        self.assertEqual(missing.exception.code, "source_changed")

        duplicate = {
            "courseName": "芭蕾L1-入门",
            "date": "2026-07-01",
            "keySource": "source",
        }
        records = [
            {**duplicate, "source": {"attendanceRecordId": "10001"}},
            {**duplicate, "source": {"attendanceRecordId": "10002"}},
        ]
        with self.assertRaises(ballet.SyncFailure) as ambiguous:
            ballet.resolve_attendance_summaries(index, records)
        self.assertEqual(ambiguous.exception.code, "source_changed")

    def test_manual_attendance_is_public_and_survives_full_sync(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            fixture = root / "fixtures"
            paths = ballet.build_paths(root / "private", root / "public" / "ballet.json")
            write_fixture(fixture)
            ballet.synchronize(paths, ballet.FixtureSource(fixture), "full", NOW)

            ledger = json.loads(paths.ledger.read_text(encoding="utf-8"))
            manual = ballet.normalize_manual_attendance(
                {
                    "courseName": "软开课",
                    "date": "2026-07-25",
                    "startTime": "11:30",
                    "endTime": "12:30",
                    "teacher": "李俊",
                },
                "2026-07-27T12:30:00+08:00",
            )
            ledger["records"].append(manual)
            ledger["contentFingerprint"] = ballet.content_fingerprint(ledger["records"])
            ballet.validate_ledger(ledger)
            ballet.atomic_write_json(paths.ledger, ledger, mode=0o600)

            ballet.synchronize(
                paths,
                ballet.FixtureSource(fixture),
                "full",
                datetime.fromisoformat("2026-08-01T00:47:00+08:00"),
            )
            model = json.loads(paths.output.read_text(encoding="utf-8"))
            manual_public = next(
                item for item in model["records"] if item["recordOrigin"] == "manual"
            )
            self.assertEqual(manual_public["courseName"], "软开课")
            self.assertEqual(manual_public["durationMinutes"], 60)
            self.assertEqual(model["summary"]["classes"], 3)
            self.assertEqual(model["summary"]["minutes"], 210)
            stored = json.loads(paths.ledger.read_text(encoding="utf-8"))
            manual_private = next(
                item for item in stored["records"] if item["keySource"] == "manual"
            )
            self.assertEqual(manual_private["recordState"], "active")

    def test_manual_plan_survives_sync_without_counting_as_attendance(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            fixture = root / "fixtures"
            paths = ballet.build_paths(root / "private", root / "public" / "ballet.json")
            write_fixture(fixture)
            ballet.synchronize(paths, ballet.FixtureSource(fixture), "full", NOW)
            before = json.loads(paths.output.read_text(encoding="utf-8"))
            ledger = json.loads(paths.ledger.read_text(encoding="utf-8"))
            plan = ballet.normalize_manual_plan({
                "courseName": "芭蕾L1-入门", "date": "2026-07-28",
                "startTime": "10:00", "endTime": "11:30", "teacher": "测试老师", "venue": "大教室",
            }, NOW.isoformat())
            ledger["records"].append(plan)
            ballet.atomic_write_json(paths.ledger, ledger, mode=0o600)
            ballet.synchronize(paths, ballet.FixtureSource(fixture), "full", NOW)
            model = json.loads(paths.output.read_text(encoding="utf-8"))
            self.assertEqual(model["summary"], before["summary"])
            self.assertEqual(model["week"], before["week"])
            self.assertEqual(model["upcoming"], before["upcoming"])
            self.assertEqual(len(model["manualPlans"]), 1)
            self.assertEqual(model["manualPlans"][0]["recordOrigin"], "manual")
            self.assertEqual(model["manualPlans"][0]["attendanceStatus"], "planned")
            self.assertEqual(model["manualPlans"][0]["durationMinutes"], 90)
            # Explicit promotion after class uses the same key, so no duplicate remains.
            ledger = json.loads(paths.ledger.read_text(encoding="utf-8"))
            item = next(r for r in ledger["records"] if r["stableKey"] == plan["stableKey"])
            item["recordState"] = "active"
            item["attendanceStatus"] = "attended"
            model = ballet.build_read_model(ledger, ballet.empty_booking(), ballet.empty_membership(),
                ballet.empty_timetable(), ballet.empty_sync_state(), NOW)
            self.assertEqual(model["manualPlans"], [])
            self.assertEqual(model["summary"]["classes"], before["summary"]["classes"] + 1)

    def test_fixture_dry_run_writes_nothing(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            fixture = root / "fixtures"
            state_dir = root / "does-not-exist"
            output = root / "public" / "ballet.json"
            write_fixture(fixture)
            result = ballet.synchronize(
                ballet.build_paths(state_dir, output),
                ballet.FixtureSource(fixture),
                "full",
                NOW,
                dry_run=True,
            )
            self.assertEqual(result.exit_code, 0)
            self.assertFalse(state_dir.exists())
            self.assertFalse(output.exists())

    def test_cli_dry_run_never_requires_credentials(self):
        environment = os.environ.copy()
        environment.pop("WENDA_CREDENTIAL_FILE", None)
        result = subprocess.run(
            [
                sys.executable,
                "-B",
                str(Path(__file__).with_name("sync_ballet.py")),
                "--dry-run",
            ],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            timeout=10,
            env=environment,
            check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        payload = json.loads(result.stdout)
        self.assertEqual(payload["status"], "configuration_valid")
        self.assertNotIn(SESSION, result.stdout + result.stderr)

    def test_cli_auth_block_does_not_read_credentials_or_use_network(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            state_dir = root / "state"
            state_dir.mkdir()
            state = ballet.empty_sync_state()
            state.update(
                {
                    "lastAttemptStatus": "auth_required",
                    "credentialVersion": "generation-1",
                }
            )
            (state_dir / "sync-state.json").write_text(
                json.dumps(state),
                encoding="utf-8",
            )
            version_path = root / "credential-version"
            version_path.write_text("generation-1\n", encoding="utf-8")
            if os.name != "nt":
                version_path.chmod(0o400)

            result = subprocess.run(
                [
                    sys.executable,
                    "-B",
                    str(Path(__file__).with_name("sync_ballet.py")),
                    "--state-dir",
                    str(state_dir),
                    "--output",
                    str(root / "public" / "ballet.json"),
                    "--credential-file",
                    str(root / "must-not-be-read.json"),
                    "--credential-version-file",
                    str(version_path),
                ],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                timeout=10,
                check=False,
            )
            self.assertEqual(result.returncode, 2, result.stderr)
            self.assertEqual(json.loads(result.stdout)["status"], "auth_blocked")
            self.assertFalse((root / "public").exists())


if __name__ == "__main__":
    unittest.main()
