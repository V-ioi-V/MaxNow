"""Isolated SchoolPal hourly checks and independent on-demand course reads."""

import argparse
from collections import Counter, deque
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import http.client
import http.cookiejar
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import socket
import time
import urllib.parse
import urllib.request


HOST = "sph.schoolpal.cn"
INTERVAL_SECONDS = 3600
CST = timezone(timedelta(hours=8))
SCHEDULE_INTERVAL = 6 * INTERVAL_SECONDS
SCHEDULE_SOURCE = Path("/run/maxnow-dance/yiruiyun.json")
SCHEDULE_PUBLIC = Path("/var/lib/maxnow-dance-public/yiruiyun.json")
READ_PATHS = {
    "/sphcapi/User/GetUserInfo",
    "/sphcapi/Class/GetScheduleListByDay",
    "/sphcapi/Class/GetHaveScheduleDay",
    "/sphcapi/Org/GetOrgIndexIcon",
    "/sphcapi/Parent/GetCurrentOrgBindStuInfo",
    "/sphcapi/Class/GetBookClassStatusbyDays",
    "/sphcapi/Class/GetBookClassListByDay",
    "/sphcapi/Class/GetClassScheduleDetail",
}
COURSE_PAGES = {
    "ClassConsumptions": set(),
    "ClassConsumptionsList": {"PageSize", "PageIndex"},
    "ClassConsumption": {"studocid"},
    "ClassAssess": {"stuTeachingLogId", "studocid", "unusedClassTimes", "classTimes", "dateTime"},
}
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36"
)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


class ProbeFailure(Exception):
    pass


def cookie_jar(items):
    jar = http.cookiejar.CookieJar()
    for item in items:
        if item["domain"] != HOST or item["path"] != "/":
            raise ProbeFailure("credential_scope_invalid")
        name, value = item["name"], item["value"]
        if any(c in name + value for c in "\r\n;"):
            raise ProbeFailure("credential_format_invalid")
        expiry = item.get("expires", -1)
        jar.set_cookie(http.cookiejar.Cookie(
            0, name, value, None, False, HOST, False, False, "/", True,
            item.get("secure", True), expiry if expiry > 0 else None,
            expiry <= 0, None, None, {}, False,
        ))
    if not any(c.name == "sso-sessionid" and c.value for c in jar):
        raise ProbeFailure("credential_missing")
    return jar


class Client:
    def __init__(self, items):
        self.topic_rows = []
        self.connections = None
        self.deadline = None
        self.timeout = 20
        self.jar = cookie_jar(items)
        self.opener = urllib.request.build_opener(
            urllib.request.ProxyHandler({}),
            urllib.request.HTTPCookieProcessor(self.jar), NoRedirect(),
        )

    @staticmethod
    def read_body(response):
        if response.status == 401:
            raise ProbeFailure("authentication_required")
        if response.status != 200:
            raise ProbeFailure("response_invalid")
        raw = response.read(2_000_001)
        if len(raw) > 2_000_000:
            raise ProbeFailure("response_invalid")
        return raw

    def read(self, request):
        if self.connections is None:  # The hourly observer keeps its existing transport.
            with self.opener.open(request, timeout=self.timeout) as response:
                if response.url != request.full_url:
                    raise ProbeFailure("response_invalid")
                return self.read_body(response)

        # One business refresh, one origin. No redirects or proxies.
        if request.type != "https" or request.host != HOST:
            raise ProbeFailure("endpoint_forbidden")
        if self.deadline and time.monotonic() >= self.deadline:
            raise TimeoutError()
        self.jar.add_cookie_header(request)
        try:
            connection = self.connections.pop()
        except IndexError:
            connection = http.client.HTTPSConnection(HOST, timeout=self.timeout)
        try:
            if connection.sock:
                connection.sock.settimeout(self.timeout)
            connection.request(request.get_method(), request.selector, request.data, dict(request.header_items()))
            with connection.getresponse() as response:
                raw = self.read_body(response)
                self.jar.extract_cookies(response, request)
        except Exception:
            connection.close()
            raise
        if connection.sock:
            self.connections.append(connection)
        return raw

    def post_read(self, path, payload):
        if path not in READ_PATHS:
            raise ProbeFailure("endpoint_forbidden")
        request = urllib.request.Request(
            "https://" + HOST + path,
            data=json.dumps(payload).encode("utf-8"), method="POST",
            headers={"Content-Type": "application/json", "User-Agent": USER_AGENT,
                     "Origin": "https://" + HOST, "Referer": "https://" + HOST + "/spa/"},
        )
        body = json.loads(self.read(request))
        if str(body.get("errorCode")) == "401":
            raise ProbeFailure("authentication_required")
        if body.get("status") is not True or body.get("errorCode") != 0:
            raise ProbeFailure("authentication_or_source_failed")
        return body.get("data")

    def course_page(self, page, **params):
        if page not in COURSE_PAGES or set(params) != COURSE_PAGES[page]:
            raise ProbeFailure("endpoint_forbidden")
        base = "https://" + HOST + "/Functions/"
        url = base + page + ("?" + urllib.parse.urlencode(params) if params else "")
        headers = {"User-Agent": USER_AGENT + " MicroMessenger/8.0 WindowsWechat",
                   "Referer": base + "ClassConsumptions"}
        if page == "ClassConsumptionsList":
            headers["X-Requested-With"] = "XMLHttpRequest"
        return self.read(urllib.request.Request(url, headers=headers)).decode("utf-8")

    def check(self, day, expected_identity=None):
        user = self.post_read("/sphcapi/User/GetUserInfo", {})
        org = user.get("currentOrgInfo") or {}
        if not user.get("sphUserId") or not user.get("hasBindStuInfo"):
            raise ProbeFailure("identity_invalid")
        if "怡睿韵" not in org.get("orgName", ""):
            raise ProbeFailure("organization_mismatch")
        identity = (user["sphUserId"], org.get("orgId"))
        if expected_identity is not None and identity != expected_identity:
            raise ProbeFailure("identity_changed")
        courses = self.courses(day, identity)
        self.checked_courses = courses
        return identity, len(courses)

    def courses(self, day, identity):
        courses = self.post_read("/sphcapi/Class/GetScheduleListByDay", {"day": day})
        if not isinstance(courses, list):
            raise ProbeFailure("course_schema_invalid")
        for course in courses:
            for key in ("timeStart", "timeEnd"):
                if not isinstance(course.get(key), str):
                    raise ProbeFailure("course_schema_invalid")
                datetime.fromisoformat(course[key].replace("Z", "+00:00"))
            if course.get("orgId") != identity[1]:
                raise ProbeFailure("course_organization_mismatch")
        return courses


def schedule_row(course, day):
    def local_time(key):
        value = datetime.fromisoformat(course[key].replace("Z", "+00:00"))
        if value.tzinfo is None:
            raise ProbeFailure("course_schema_invalid")
        return value.astimezone(CST)

    def label(key):
        return safe_label(course.get(key), str(course.get("studentName") or "").strip())

    start, end = local_time("timeStart"), local_time("timeEnd")
    if start.date().isoformat() != day or start.date() != end.date() or end <= start:
        raise ProbeFailure("course_schema_invalid")
    return {"date": day, "startTime": start.strftime("%H:%M"), "endTime": end.strftime("%H:%M"),
            "durationMinutes": int((end - start).total_seconds() // 60),
            "courseName": label("className") or label("subjectName") or "怡睿韵课程",
            "teacher": label("teacher"), "venue": label("classroom")}


def safe_label(value, student):
    text = " ".join((value or "").split())
    if (student and student in text) or any(ch in text for ch in "<>@/\\") or len(text) > 64 or sum(c.isdigit() for c in text) > 8:
        return ""
    return text


class LessonPage(HTMLParser):
    """Collect only visible course fields and the page's own detail links."""

    def __init__(self, source):
        super().__init__()
        self.blocks = []
        self.text = []
        self.depth = 0
        self.ignore = False
        self.feed(source)
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in {"script", "style"}:
            self.ignore = True
        if tag == "div":
            if self.depth:
                self.depth += 1
            elif "list-con" in (attrs.get("class") or "").split():
                self.blocks.append({"text": [], "links": [], "lessons": []})
                self.depth = 1
        if self.depth:
            click = attrs.get("onclick") or ""
            block = self.blocks[-1]
            block["links"].extend(re.findall(r"/Functions/ClassConsumption\?studocid=(\d+)", click))
            block["lessons"].extend(re.findall(r"\bTurn\(([^)]+)\)", click))

    def handle_endtag(self, tag):
        if tag in {"script", "style"}:
            self.ignore = False
        if tag == "div" and self.depth:
            self.depth -= 1

    def handle_data(self, text):
        if not self.ignore and text.strip():
            self.text.append(text.strip())
            if self.depth:
                self.blocks[-1]["text"].append(text.strip())


def page_field(text, label):
    match = re.search(re.escape(label) + r"\s*[：:]\s*(\S+)", " ".join(text))
    if not match:
        raise ProbeFailure("course_schema_invalid")
    return match[1]


def credits(value):
    if not re.fullmatch(r"\d{1,6}(?:\.\d+)?", value):
        raise ProbeFailure("course_schema_invalid")
    return float(value)


def read_packages(client, student):
    home = client.course_page("ClassConsumptions")
    count = re.search(r"""classConsumptionsCount\s*=\s*["']?(\d+)""", home)
    if not count:
        raise ProbeFailure("course_schema_invalid")
    packages, attendance, docs, seen = [], [], {}, set()
    for index in range(0, int(count[1]), 10):
        source = client.course_page("ClassConsumptionsList", PageSize=10, PageIndex=index // 10)
        for block in LessonPage(source).blocks:
            text = block["text"]
            if page_field(text, "学员") != student:
                raise ProbeFailure("identity_changed")
            name = safe_label(text[0], student).rstrip("。")
            if not name:
                raise ProbeFailure("course_schema_invalid")
            packages.append({"name": name, "total": credits(page_field(text, "购买课时")),
                             "remaining": credits(page_field(text, "剩余课时"))})
            for doc in block["links"]:
                if doc in docs:
                    continue
                docs[doc] = name
                detail = LessonPage(client.course_page("ClassConsumption", studocid=doc))
                if page_field(detail.text, "学员") != student:
                    raise ProbeFailure("identity_changed")
                for entry in detail.blocks:
                    parts = entry["text"]
                    if "上课记录" not in parts:
                        continue
                    if len(entry["lessons"]) != 1:
                        raise ProbeFailure("course_schema_invalid")
                    values = [p.strip().strip("'\"") for p in entry["lessons"][0].split(",")]
                    if len(values) != 5 or values[1] != doc or not all(re.fullmatch(r"[0-9:. /-]+", p) for p in values):
                        raise ProbeFailure("course_schema_invalid")
                    if (doc, values[0]) in seen:
                        continue
                    seen.add((doc, values[0]))
                    fields = ["stuTeachingLogId", "studocid", "unusedClassTimes", "classTimes", "dateTime"]
                    day = next(p for p in parts if re.fullmatch(r"\d{4}-\d\d-\d\d", p))
                    record = {"date": day, "courseName": name,
                              "teacher": safe_label(page_field(parts, "上课教师"), student),
                              "consumed": credits(page_field(parts, "消耗课时"))}
                    attendance.append((doc, record, dict(zip(fields, values))))
    if len(packages) != int(count[1]):
        raise ProbeFailure("course_schema_invalid")
    return packages, attendance, docs


def lesson_fields(theme, student, course_name):
    if not isinstance(theme, str):
        return {}
    # 校宝把课次、难度和本次教学内容合在同一行。
    text = safe_label(theme, student)
    text = re.sub(r"^(?:新开课|第[一二三四五六七八九十百0-9]+[次节]课)\s*", "", text)
    fields = {}
    prefix = re.match(r"^(?:难度\s*[:：]?\s*)?([⭐★☆🌟][⭐★☆🌟\ufe0f\s]*)", text)
    if prefix:
        fields["difficultyStars"] = sum(ch in "⭐★☆🌟" for ch in prefix[1])
        text = text[prefix.end():].strip()
    if not re.fullmatch(r"[\u4e00-\u9fffA-Za-z0-9《》、·（）() ，]{1,32}", text):
        return fields
    if text.strip("《》") in course_name or text.startswith("难度"):
        return fields
    if "小舞段" in course_name and "《" not in text:
        text = f"《{text}》"
    fields["lessonTopic"] = text
    return fields


def studio_row(item, day, student):
    return schedule_row(dict(timeStart=item["periodStart"], timeEnd=item["periodEnd"],
                             className=item["className"], teacher=item.get("classTeacherName"),
                             classroom=item.get("classRoomName"), studentName=student), day)


def parallel_reads(read, items):
    """Check each batch before issuing more requests. Preserve source order."""
    with ThreadPoolExecutor(max_workers=3) as pool:
        for offset in range(0, len(items), 3):
            batch = [pool.submit(read, item) for item in items[offset:offset + 3]]
            errors = [error for task in batch if (error := task.exception()) is not None]
            if errors:
                raise next((error for error in errors if auth_failure(error)), errors[0])
            for task in batch:
                yield task.result()


def checked_detail(client, student_id, student, key, row, *, personal=False):
    detail = client.post_read("/sphcapi/Class/GetClassScheduleDetail",
                              dict(stuInfoId=student_id, classScheduleId=key))
    if detail.get("stuName", "").strip() != student:
        raise ProbeFailure("identity_changed")
    slot = studio_row(detail, row["date"], student)
    if personal and row["courseName"] == "怡睿韵课程":
        row["courseName"] = slot["courseName"]
    if detail.get("classScheduleId") != key or any(row[k] != v for k, v in slot.items()):
        raise ProbeFailure("course_schema_invalid")
    return detail


def studio_timetable(client, days, student_id, student, personal_by_id):
    def add_counts(row, source):
        count, capacity = source.get("bookedNum"), source.get("fullNum")
        if type(count) is int and count >= 0 and type(capacity) is int and capacity > 0:
            row.update(booked=count, capacity=capacity)

    if not client.post_read("/sphcapi/Org/GetOrgIndexIcon", {}).get("isOpenBookClass"):
        return [], timestamp()
    bindings = client.post_read("/sphcapi/Parent/GetCurrentOrgBindStuInfo", {})
    if not any(row.get("stuInfoId") == student_id for row in bindings):
        raise ProbeFailure("identity_changed")
    flags = client.post_read("/sphcapi/Class/GetBookClassStatusbyDays",
                             dict(stuInfoId=student_id, startDate=days[0], endDate=days[-1]))
    open_days = []
    for flag in flags:
        if not flag["classStatus"]:
            continue
        day = datetime.fromisoformat(flag["day"].replace("Z", "+00:00")).astimezone(CST).date().isoformat()
        if day not in days:
            raise ProbeFailure("course_schema_invalid")
        open_days.append(day)

    def read_day(day):
        items = []
        span = [{"startDate": day + " 00:00:00", "endDate": day + " 23:59:59"}]
        index = 1
        while True:
            data = client.post_read("/sphcapi/Class/GetBookClassListByDay",
                                    dict(stuInfoId=student_id, pageIndex=index, pageSize=20, hrDocIds=[],
                                         classIds=[], schoolIds=[], sortOrder=0, timeSlots=span))
            items.extend(data["list"])
            if index * 20 >= data["totalCount"]:
                return day, items
            if not data["list"]:
                raise ProbeFailure("course_schema_invalid")
            index += 1

    slots, seen = [], set()
    for day, items in parallel_reads(read_day, open_days):
        for item in items:
            key = item["classScheduleId"]
            if not key or key in seen:
                raise ProbeFailure("course_schema_invalid")
            seen.add(key)
            if key in personal_by_id:
                row = personal_by_id[key]
                add_counts(row, item)
                if row["courseName"] == "怡睿韵课程":
                    row["courseName"] = studio_row(item, day, student)["courseName"]
                continue
            row = studio_row(item, day, student)
            row.update(capacity=item["fullNum"], booked=item["bookedNum"])
            slots.append(row)
            client.topic_rows.append((key, row))
    collected_at = timestamp()

    # A personal class can be absent from the bookable list. Keep its own lesson topic.
    missing = [key for key, row in personal_by_id.items() if key and "booked" not in row]

    def personal_detail(key):
        return key, checked_detail(client, student_id, student, key, personal_by_id[key], personal=True)

    for key, detail in parallel_reads(personal_detail, missing):
        add_counts(personal_by_id[key], detail)
    return slots, collected_at


def cached_schedule_matches(cached, schedule):
    previous = cached.get("schedule") if isinstance(cached, dict) else None
    if not isinstance(previous, list) or len(previous) != len(schedule):
        return False
    for old, row in zip(previous, schedule):
        if old == row:
            continue
        if not valid_saved_slot(old):
            return False
        if row["courseName"] == "怡睿韵课程":
            row = dict(row, courseName=old["courseName"])
        if old != dict(row, booked=old["booked"], capacity=old["capacity"]):
            return False
    return True


def personal_row(course, day, anchor):
    student = anchor["studentName"].strip()
    if course["stuInfoId"] != anchor["stuInfoId"] or course["studentName"].strip() != student:
        raise ProbeFailure("identity_changed")
    row = schedule_row(course, day)
    row.update(lesson_fields(course.get("classTheme"), student, row["courseName"]))
    return row


def lesson_start(day, value):
    """Read the local start from the lesson link. Midnight is a date-only placeholder."""
    for fmt in ("%m/%d/%Y %H:%M:%S", "%Y-%m-%d %H:%M:%S"):
        try:
            stamp = datetime.strptime(value, fmt)
        except ValueError:
            continue
        if stamp.date().isoformat() != day or stamp.second:
            return None
        return "" if not (stamp.hour or stamp.minute) else stamp.strftime("%H:%M")
    return None


def attendance_records(client, identity, check_day, history, docs, previous):
    anchor = client.checked_courses[0]
    student = anchor["studentName"].strip()
    if str(anchor["stuDocId"]) not in docs:
        raise ProbeFailure("identity_changed")

    def key(row):
        return (row["date"], row.get("packageName", row["courseName"]), row["teacher"], row["consumed"])

    # Recheck recent classes every time and older confirmed records at least daily.
    now = datetime.now(CST)
    recent = (now.date() - timedelta(days=7)).isoformat()
    cutoff = (now - timedelta(days=1)).isoformat()
    old = {key(row): row for row in previous}
    counts = Counter(key(row) for row in previous)
    current = Counter(key(row) for _, row, _ in history)
    # A teacher can teach consecutive lessons on the same package. Neither the
    # deduction amount nor the order of entries identifies a slot.
    lessons = [(doc, row, params, lesson_start(row["date"], params["dateTime"]))
               for doc, row, params in history]
    matches = {}
    for doc, row, _, start in lessons:
        matches.setdefault((row["date"], doc, row["teacher"]), Counter())[start] += 1

    def unique_lesson(doc, row, start):
        times = matches[row["date"], doc, row["teacher"]]
        return start is not None and times[start] == 1 and (bool(start) or times.total() == 1)

    records, pending = [], []
    for doc, row, params, start in lessons:
        signature = key(row)
        cached = old.get(signature)
        if (row["date"] < recent and counts[signature] == current[signature] == 1
                and cached["attendanceStatus"] == "attended" and "startTime" in cached
                and unique_lesson(doc, row, start) and start in ("", cached["startTime"])
                and cutoff < cached.get("verifiedAt", "") <= now.isoformat()):
            records.append(cached)
        else:
            pending.append((doc, row, params, start))
            records.append(row)

    def assess(item):
        _, row, params, _ = item
        page = LessonPage(client.course_page("ClassAssess", **params))
        if page_field(page.text, "学员") != student:
            raise ProbeFailure("identity_changed")
        status = page_field(page.text, "上课状态")
        row["attendanceStatus"] = "attended" if status == "上课" else "unconfirmed"
        row["verifiedAt"] = timestamp()

    list(parallel_reads(assess, pending))

    def read_past(day):
        courses = client.checked_courses if day == check_day else client.courses(day, identity)
        return day, courses

    past_days = sorted({row["date"] for _, row, _, _ in pending} - set(client.schedule_days))
    by_day = {}
    courses = list(client.personal_rows)
    for day, past in parallel_reads(read_past, past_days):
        for item in past:
            doc = str(item["stuDocId"])
            row = personal_row(item, day, anchor)
            if row["courseName"] == "怡睿韵课程" and doc in docs:
                row["courseName"] = docs[doc]
            courses.append((doc, row))
    for doc, row in courses:
        by_day.setdefault((row["date"], doc, row["teacher"]), []).append(row)
    for doc, row, _, start in pending:
        if not unique_lesson(doc, row, start):
            continue
        slots = by_day.get((row["date"], doc, row["teacher"]), [])
        if start:
            slots = [slot for slot in slots if slot["startTime"] == start]
        if len(slots) == 1:
            if slots[0]["courseName"] != row["courseName"]:
                row["packageName"] = row["courseName"]
            row.update(slots[0])
    return records


def read_account(client, identity, check_day, previous):
    student = client.checked_courses[0]["studentName"].strip()
    packages, lessons, docs = read_packages(client, student)
    records = attendance_records(client, identity, check_day, lessons, docs, previous)
    if student in json.dumps([packages, records], ensure_ascii=False):
        raise ProbeFailure("identity_in_output")
    return dict(packages=packages, records=records, accountAsOf=timestamp(), accountStatus="success")


def timetable_snapshot(client, days, courses):
    anchor = client.checked_courses[0]
    student, sid = anchor["studentName"].strip(), anchor["stuInfoId"]
    if not student or not sid:
        raise ProbeFailure("identity_invalid")
    client.schedule_days = days
    schedule, personal_by_id = [], {}
    for day, course in courses:
        row = personal_row(course, day, anchor)
        schedule.append(row)
        personal_by_id[course["classScheduleId"]] = row
    # Venue counts share the same cache lifetime on both personal and other slots.
    cached = getattr(client, "slot_cache", None)
    if cached_schedule_matches(cached, schedule):
        schedule = cached["schedule"]
        timetable, timetable_at = cached["timetable"], cached["timetableAsOf"]
    else:
        timetable, timetable_at = studio_timetable(client, days, sid, student, personal_by_id)
    client.personal_rows = [
        (str(course["stuDocId"]), {k: v for k, v in row.items() if k not in ("booked", "capacity")})
        for (_, course), row in zip(courses, schedule)
    ]
    return {"schemaVersion": 2, "dataAsOf": timestamp(), "from": days[0], "through": days[-1],
            "schedule": schedule, "packages": [], "records": [], "timetable": timetable,
            "timetableAsOf": timetable_at}


def student_key(course):
    return course.get("stuInfoId") or course.get("stuDocId")


def schedule_snapshot(client, identity, check_day, today, *, full=False):
    students = {student_key(row) for row in client.checked_courses}
    if len(students) != 1 or not next(iter(students)):
        raise ProbeFailure("identity_invalid")
    monday = today - timedelta(days=today.weekday())
    days = [(monday + timedelta(days=i)).isoformat() for i in range(14)]
    rows = []
    personal_days = set(days)
    if full:
        flags = client.post_read("/sphcapi/Class/GetHaveScheduleDay",
                                 dict(startDate=days[0], endDate=days[-1]))
        personal_days = {datetime.fromisoformat(flag["day"].replace("Z", "+00:00")).astimezone(CST).date().isoformat()
                         for flag in flags if flag["classStatus"]}
        if not personal_days.issubset(days) or (check_day in days and check_day not in personal_days):
            raise ProbeFailure("course_schema_invalid")

    def read_personal(day):
        courses = client.checked_courses if day == check_day else client.courses(day, identity)
        for course in courses:
            if student_key(course) not in students:
                raise ProbeFailure("identity_changed")
        return day, courses

    results = parallel_reads(read_personal, sorted(personal_days)) if full else map(read_personal, days)
    for day, courses in results:
        for course in courses:
            rows.append((day, course) if full else schedule_row(course, day))
    if full:
        return timetable_snapshot(client, days, rows)
    return {"schemaVersion": 1, "dataAsOf": timestamp(), "from": days[0], "through": days[-1],
            "schedule": sorted(rows, key=lambda r: (r["date"], r["startTime"]))}


def timestamp():
    return datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds")


def publish(path, state, mode=0o600):
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    temporary = path.with_suffix(".tmp")
    temporary.write_text(json.dumps(state, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.chmod(temporary, mode)
    temporary.replace(path)


def publish_schedule():
    """Local publisher. Never mount credentials or grant network access to this unit."""
    flags = os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK
    with os.fdopen(os.open(SCHEDULE_SOURCE, flags), encoding="utf-8") as stream:
        snapshot = json.loads(stream.read(262145))
    if (set(snapshot) != {"schemaVersion", "dataAsOf", "from", "through", "schedule"}
            or snapshot["schemaVersion"] != 1 or not isinstance(snapshot["schedule"], list)):
        raise ValueError("invalid schedule")
    first = datetime.strptime(snapshot["from"], "%Y-%m-%d")
    if ((first + timedelta(days=13)).date().isoformat() != snapshot["through"]
            or not datetime.fromisoformat(snapshot["dataAsOf"]).tzinfo):
        raise ValueError("invalid window")
    fields = {"date", "startTime", "endTime", "durationMinutes", "courseName", "teacher", "venue"}
    for row in snapshot["schedule"]:
        if (set(row) != fields or type(row["durationMinutes"]) is not int
                or any(type(row[k]) is not str or len(row[k]) > 64 for k in fields - {"durationMinutes"})
                or not snapshot["from"] <= row["date"] <= snapshot["through"]):
            raise ValueError("invalid course")
    publish(SCHEDULE_PUBLIC, snapshot, mode=0o644)


def read_generation(path):
    value = Path(path).read_text(encoding="ascii").strip()
    if not re.fullmatch(r"[1-9][0-9]{0,8}", value):
        raise ProbeFailure("invalid_generation")
    return int(value)


def run(args):
    state = {"startedAt": timestamp(), "intervalSeconds": INTERVAL_SECONDS,
             "durationSeconds": None, "samples": 0, "status": "starting",
             "checkDay": args.day, "lastSuccessAt": None}
    start = time.monotonic()
    state_path = Path(args.state)
    hourly = getattr(args, "continue_hourly", False)
    managed = getattr(args, "managed_version", None)
    delay = 0
    if managed:
        if getattr(args, "schedule", None):
            return 1
        generation = read_generation(managed)
        state["generation"] = generation
        if state_path.exists():
            previous = json.loads(state_path.read_text(encoding="utf-8"))
            prior = previous.get("generation", 1)
            if type(prior) is not int or prior > generation:
                return 1
            if generation == prior:
                if previous["status"] != "running":
                    return 1
                hourly = True
            else:
                publish(state_path.with_name(f"history-{prior}.json"), previous)
    if args.continue_from_20m or hourly:
        previous = json.loads(state_path.read_text(encoding="utf-8"))
        if (previous["status"] != "running" or previous["intervalSeconds"] != (INTERVAL_SECONDS if hourly else 1200)
                or previous["checkDay"] != args.day or previous["samples"] < 1
                or not previous["lastSuccessAt"]):
            return 1
        elapsed = datetime.fromisoformat(state["startedAt"]) - datetime.fromisoformat(previous["startedAt"])
        if elapsed.total_seconds() < previous["observedAliveSeconds"]:
            return 1
        start -= elapsed.total_seconds()
        for key in ("startedAt", "lastSuccessAt", "observedAliveSeconds", "samples"):
            state[key] = previous[key]
        if managed:
            last = datetime.fromisoformat(state["lastSuccessAt"])
            delay = max(0, INTERVAL_SECONDS - (datetime.now(CST) - last).total_seconds())
            if delay > INTERVAL_SECONDS:
                return 1
            publish(state_path, dict(previous, generation=generation))
    identity = None
    schedule = getattr(args, "schedule", None)
    next_schedule = 0
    synced_day = None
    try:
        if delay:
            time.sleep(delay)
        client = Client(json.loads(Path(args.credential).read_text(encoding="utf-8-sig")))
        while True:
            state["checkedAt"] = timestamp()
            identity, count = client.check(args.day, identity)
            today = datetime.now(CST).date()
            if schedule and (synced_day != today or time.monotonic() >= next_schedule):
                snapshot = schedule_snapshot(client, identity, args.day, today)
                publish(Path(schedule), snapshot, mode=0o644)
                next_schedule = time.monotonic() + SCHEDULE_INTERVAL
                synced_day = today
            state.update(status="running", samples=state["samples"] + 1,
                         lastSuccessAt=timestamp(), courseCount=count,
                         observedAliveSeconds=int(time.monotonic() - start))
            publish(state_path, state)
            if args.once:
                return 0
            time.sleep(INTERVAL_SECONDS)
    except Exception as error:
        state["status"] = "stopped"
        state["reason"] = str(error) if isinstance(error, ProbeFailure) else type(error).__name__
        state["endedAt"] = timestamp()
        publish(state_path, state)
        return 1


def valid_difficulty(row):
    # safe_label limits the entire source theme to 64 characters.
    stars = row.get("difficultyStars")
    return "difficultyStars" not in row or (type(stars) is int and 1 <= stars <= 64)


def valid_saved_slot(row):
    if not isinstance(row, dict) or not valid_difficulty(row):
        return False
    row = row.copy()
    row.pop("difficultyStars", None)
    labels = {"date", "startTime", "endTime", "courseName", "teacher", "venue"}
    if "lessonTopic" in row:
        labels.add("lessonTopic")
    # Old topic-only snapshots can supply titles and history, but need a fresh difficulty check.
    if "lessonCheckedAt" in row or "topicCheckedAt" in row:
        stamp = row.pop("lessonCheckedAt" if "lessonCheckedAt" in row else "topicCheckedAt")
        if not isinstance(stamp, str) or not re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\+08:00", stamp):
            return False
    counts = {"durationMinutes", "booked", "capacity"}
    if (row.keys() != labels | counts
            or any(not isinstance(row[k], str) or safe_label(row[k], "") != row[k] for k in labels)
            or any(type(row[k]) is not int or row[k] < 0 for k in counts)):
        return False
    return (bool(re.fullmatch(r"\d{4}-\d{2}-\d{2}", row["date"]))
            and all(re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", row[k]) for k in ("startTime", "endTime"))
            and row["startTime"] < row["endTime"])


def copy_account(data, account):
    """Carry only previously published, sanitized account fields across a refresh."""
    packages, records = data.get("packages"), data.get("records")
    stamp = data.get("accountAsOf", data["dataAsOf"])
    if not stamp or not datetime.fromisoformat(stamp).tzinfo:
        return
    if not isinstance(packages, list) or not isinstance(records, list):
        return
    for card in packages:
        if (not isinstance(card, dict) or card.keys() != {"name", "remaining", "total"}
                or not isinstance(card["name"], str) or safe_label(card["name"], "") != card["name"]
                or any(type(card[k]) not in (int, float) for k in ("remaining", "total"))):
            return
    required = {"date", "courseName", "teacher", "consumed", "attendanceStatus"}
    allowed = required | {"startTime", "endTime", "durationMinutes", "venue", "lessonTopic",
                          "difficultyStars", "verifiedAt", "packageName"}
    for row in records:
        if (not isinstance(row, dict) or not required <= row.keys() <= allowed
                or row["attendanceStatus"] not in ("attended", "unconfirmed")
                or type(row["consumed"]) not in (float, int)
                or not valid_difficulty(row)
                or any(not isinstance(v, str) or safe_label(v, "") != v
                       for k, v in row.items() if k not in {"consumed", "durationMinutes", "difficultyStars", "verifiedAt"})
                or type(row.get("durationMinutes", 0)) is not int
                or ("verifiedAt" in row and not datetime.fromisoformat(row["verifiedAt"]).tzinfo)):
            return
    account.update(packages=packages, records=records, accountAsOf=stamp)


def previous_slots(path, now, generation, meta, *, account=None):
    """Separate last-good venue history from the much shorter live availability cache."""
    if not generation or meta.get("generation") != generation or meta.get("status") not in ("success", "error"):
        return [], None
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        stamp = datetime.fromisoformat(data["timetableAsOf"])
        if (data["dataAsOf"] != meta["dataAsOf"] or not isinstance(data["timetable"], list)
                or not stamp.tzinfo or stamp > now):
            return [], None
        history = [row for row in data["timetable"] if valid_saved_slot(row)]
        if account is not None and data.get("schemaVersion") == 2:
            copy_account(data, account)
        reuse = (meta["status"] == "success" and stamp.astimezone(CST).date() == now.date()
                 and (now - stamp).total_seconds() < 300 and len(history) == len(data["timetable"]))
        return history, data if reuse else None
    except (OSError, ValueError, KeyError, TypeError):
        return [], None


def retain_started_slots(snapshot, previous):
    """A class may leave the booking list during class. Never carry a missing future slot."""
    def slot(row):
        room = row["venue"].replace(" ", "")
        return (row["date"], row["startTime"], room or (row["courseName"], row["teacher"]))

    current = snapshot["timetable"]
    occupied = {slot(row) for row in current + snapshot["schedule"]}
    now = datetime.fromisoformat(snapshot["dataAsOf"]).astimezone(CST)
    today, clock = now.date().isoformat(), now.strftime("%H:%M")
    for row in previous:
        if not snapshot["from"] <= row["date"] <= min(today, snapshot["through"]):
            continue
        if row["date"] == today and row["startTime"] > clock:
            continue
        key = slot(row)
        if key not in occupied:
            current.append(row)
            occupied.add(key)
    current.sort(key=lambda row: (row["date"], row["startTime"], row["venue"]))


def pending_topics(rows, history, now):
    """Reuse only unambiguous lesson details, never counts. Source IDs stay in this process."""
    def slot(row):
        return tuple(row[k] for k in ("date", "startTime", "endTime", "venue", "courseName", "teacher"))

    old = {slot(row): row for row in history}
    before = Counter(map(slot, history))
    current = Counter(slot(row) for _, row in rows)
    pending = []
    for key, row in rows:
        signature = slot(row)
        if before[signature] == current[signature] == 1:
            previous = old[signature]
            for field in ("lessonTopic", "difficultyStars"):
                if field in previous:
                    row[field] = previous[field]
            stamp = previous.get("lessonCheckedAt")
            if stamp and stamp <= now.isoformat():
                row["lessonCheckedAt"] = stamp
                if stamp > (now - timedelta(hours=1)).isoformat():
                    continue
        pending.append((key, row))
    # New and previously deferred classes go first on busy weeks.
    return sorted(pending, key=lambda item: item[1].get("lessonCheckedAt", ""))


def auth_failure(error):
    return (getattr(error, "code", None) == 401 or
            isinstance(error, ProbeFailure) and str(error) in {
                "identity_invalid", "identity_changed", "organization_mismatch",
                "course_organization_mismatch", "authentication_required"})


def update_topics(client, pending):
    anchor = client.checked_courses[0]
    student = anchor["studentName"].strip()

    def lookup(key, row):
        detail = checked_detail(client, anchor["stuInfoId"], student, key, row)
        return lesson_fields(detail.get("theme"), student, row["courseName"])

    # Finish before the broker's 60s cooldown expires. Unchecked rows stay eligible.
    deadline = client.deadline or time.monotonic() + 45
    client.timeout = 6
    with ThreadPoolExecutor(max_workers=3) as pool:
        for offset in range(0, len(pending), 3):
            if time.monotonic() >= deadline:
                break
            batch = [(row, pool.submit(lookup, key, row)) for key, row in pending[offset:offset + 3]]
            for row, result in batch:
                try:
                    fields = result.result()
                except Exception as error:
                    if auth_failure(error):
                        raise ProbeFailure("authentication_required") from None
                    continue
                row.pop("lessonTopic", None)
                row.pop("difficultyStars", None)
                row.update(fields)
                row["lessonCheckedAt"] = timestamp()


def notify_courses_ready():
    address = os.environ.get("NOTIFY_SOCKET")
    if address:
        with socket.socket(socket.AF_UNIX, socket.SOCK_DGRAM) as sock:
            sock.sendto(b"READY=1", "\0" + address[1:] if address.startswith("@") else address)


def refresh_courses(credential, day, output, version=None):
    """Isolate the business task from the probe and gate retries on verified auth failures."""
    path = Path(output)
    state = path.with_name("sync-state.json")
    generation = read_generation(version) if version else None
    previous = {}
    if version and state.exists():
        previous = json.loads(state.read_text(encoding="utf-8"))
        if (previous["generation"] > generation or
                (previous["generation"] == generation and previous["status"] == "auth")):
            raise ProbeFailure("authentication_required")
    client = Client(json.loads(Path(credential).read_text(encoding="utf-8-sig")))
    client.connections = deque()
    try:
        sync_courses(client, day, path, state, version, generation, previous)
    finally:
        for connection in client.connections:
            connection.close()


def sync_courses(client, day, path, state, version, generation, previous):
    account = dict(packages=[], records=[], accountAsOf=None)
    history, client.slot_cache = previous_slots(path, datetime.now(CST), generation, previous, account=account)
    try:
        identity, _ = client.check(day)
        data = schedule_snapshot(client, identity, day, datetime.now(CST).date(), full=True)
        if history:
            retain_started_slots(data, history)
    except Exception as error:
        if version:
            auth_error = auth_failure(error)
            failure = dict(generation=generation, status="auth" if auth_error else "error")
            if (history or account["accountAsOf"]) and not auth_error:
                failure["dataAsOf"] = previous["dataAsOf"]
            publish(state, failure)
        raise
    pending = pending_topics(client.topic_rows, history, datetime.now(CST))
    data.update(account, accountStatus="pending")
    if pending:
        data["topicsPending"] = True
    encoded = json.dumps(data, ensure_ascii=False)
    for course in client.checked_courses:
        if course["studentName"].strip() in encoded:
            raise ProbeFailure("identity_in_output")
    publish(path, data, mode=0o644)
    success = dict(generation=generation, status="success", dataAsOf=data["dataAsOf"])
    if version:
        publish(state, success)
    notify_courses_ready()
    client.deadline = time.monotonic() + 45
    client.timeout = 6

    # systemd serializes this unit. Never publish over a replacement snapshot.
    def commit_background(blocked):
        if version and (read_generation(version) != generation or json.loads(state.read_text()) != success):
            return False
        if json.loads(path.read_text())["dataAsOf"] != data["dataAsOf"]:
            return False
        if blocked:
            if version:
                publish(state, dict(generation=generation, status="auth"))
            data.pop("topicsPending", None)
        publish(path, data, mode=0o644)
        return not blocked

    try:
        data.update(read_account(client, identity, day, account["records"]))
        blocked = False
    except Exception as error:
        blocked = auth_failure(error)
        data["accountStatus"] = "error"
    if commit_background(blocked) and pending:
        try:
            update_topics(client, pending)
        except ProbeFailure:
            blocked = True
        data.pop("topicsPending")
        commit_background(blocked)


def course_unit_state(inspect):
    # Type=notify is active only after the course snapshot is published.
    state = inspect()
    if state["ActiveState"] == "active":
        return dict(state, ActiveState="inactive", Result="success", ExecMainStatus="0")
    return state


def serve_refresh():
    # Dedicated broker process. Its sibling module is a root-owned copy, and
    # systemd grants this service no credentials or access to the probe state.
    import sys
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import ballet_refresh_service as broker
    broker.UNIT = "maxnow-yiruiyun-sync.service"
    broker.PATH = "/api/yiruiyun/refresh"
    broker.refresh = broker.Refresh(inspect=lambda: course_unit_state(broker.unit_state))

    class Handler(broker.Handler):
        def reply(self, code, data):
            if "message" in data:
                data = dict(data, message=data["message"].replace("芭蕾", "怡睿韵"))
            super().reply(code, data)

    broker.ThreadingHTTPServer(("127.0.0.1", 8767), Handler).serve_forever()


if __name__ == "__main__":
    import sys
    if sys.argv[1:] == ["--serve-refresh"]:
        serve_refresh()
        raise SystemExit(0)
    if sys.argv[1:2] == ["--refresh-courses"]:
        sync = argparse.ArgumentParser()
        sync.add_argument("--credential", required=True)
        sync.add_argument("--day", required=True, type=lambda x: datetime.strptime(x, "%Y-%m-%d").date().isoformat())
        sync.add_argument("--output", required=True)
        sync.add_argument("--version")
        options = sync.parse_args(sys.argv[2:])
        try:
            refresh_courses(options.credential, options.day, options.output, options.version)
        except Exception:
            raise SystemExit(1) from None
        raise SystemExit(0)
    if sys.argv[1:] == ["--publish-schedule"]:
        try:
            publish_schedule()
        except Exception:
            raise SystemExit(1) from None
        raise SystemExit(0)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--credential", required=True)
    parser.add_argument("--state", required=True)
    parser.add_argument("--day", required=True, type=lambda x: datetime.strptime(x, "%Y-%m-%d").date().isoformat())
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--once", action="store_true")
    mode.add_argument("--continue-hourly", action="store_true")
    mode.add_argument("--managed-version", help="Non-secret monotonic generation for the installed hourly service")
    parser.add_argument("--schedule", help="Separate sanitized output for the authenticated dance page")
    mode.add_argument("--continue-from-20m", action="store_true",
                      help="Carry over a running 20-minute phase after stopping its service")
    raise SystemExit(run(parser.parse_args()))
