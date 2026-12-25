"""Isolated SchoolPal hourly checks and independent on-demand course reads."""

import argparse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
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
        self.timeout = 20
        self.jar = cookie_jar(items)
        self.opener = urllib.request.build_opener(
            urllib.request.ProxyHandler({}),
            urllib.request.HTTPCookieProcessor(self.jar), NoRedirect(),
        )

    def post_read(self, path, payload):
        if path not in READ_PATHS:
            raise ProbeFailure("endpoint_forbidden")
        request = urllib.request.Request(
            "https://" + HOST + path,
            data=json.dumps(payload).encode("utf-8"), method="POST",
            headers={"Content-Type": "application/json", "User-Agent": USER_AGENT,
                     "Origin": "https://" + HOST, "Referer": "https://" + HOST + "/spa/"},
        )
        with self.opener.open(request, timeout=self.timeout) as response:
            raw = response.read(2_000_001)
            if response.status != 200 or len(raw) > 2_000_000:
                raise ProbeFailure("response_invalid")
        body = json.loads(raw)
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
        with self.opener.open(urllib.request.Request(url, headers=headers), timeout=20) as response:
            raw = response.read(2_000_001)
            if response.status != 200 or response.url != url or len(raw) > 2_000_000:
                raise ProbeFailure("response_invalid")
        return raw.decode("utf-8")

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
                    assess = LessonPage(client.course_page("ClassAssess", **dict(zip(fields, values))))
                    if page_field(assess.text, "学员") != student:
                        raise ProbeFailure("identity_changed")
                    status = page_field(assess.text, "上课状态")
                    day = next(p for p in parts if re.fullmatch(r"\d{4}-\d\d-\d\d", p))
                    attendance.append((doc, {"date": day, "courseName": name,
                                             "teacher": safe_label(page_field(parts, "上课教师"), student),
                                             "consumed": credits(page_field(parts, "消耗课时")),
                                             "attendanceStatus": "attended" if status == "上课" else "unconfirmed"}))
    if len(packages) != int(count[1]):
        raise ProbeFailure("course_schema_invalid")
    return packages, attendance, docs


def lesson_topic(theme, student, course_name):
    if not isinstance(theme, str):
        return ""
    # 校宝把课次、难度和本次教学内容合在同一行。
    text = safe_label(theme, student)
    text = re.sub(r"^(?:新开课|第[一二三四五六七八九十百0-9]+[次节]课)\s*", "", text)
    text = re.sub(r"^(?:难度\s*[:：]?\s*)?[⭐★☆🌟\ufe0f\s]+", "", text).strip()
    if not re.fullmatch(r"[\u4e00-\u9fffA-Za-z0-9《》、·（）() ，]{1,32}", text):
        return ""
    if text.strip("《》") in course_name or text.startswith("难度"):
        return ""
    if "小舞段" in course_name and "《" not in text:
        return f"《{text}》"
    return text


def studio_row(item, day, student):
    return schedule_row(dict(timeStart=item["periodStart"], timeEnd=item["periodEnd"],
                             className=item["className"], teacher=item.get("classTeacherName"),
                             classroom=item.get("classRoomName"), studentName=student), day)


def checked_detail(client, student_id, student, key, row):
    detail = client.post_read("/sphcapi/Class/GetClassScheduleDetail",
                              dict(stuInfoId=student_id, classScheduleId=key))
    if detail.get("stuName", "").strip() != student:
        raise ProbeFailure("identity_changed")
    slot = studio_row(detail, row["date"], student)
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
    slots, seen = [], set()
    for flag in flags:
        if not flag["classStatus"]:
            continue
        day = datetime.fromisoformat(flag["day"].replace("Z", "+00:00")).astimezone(CST).date().isoformat()
        if day not in days:
            raise ProbeFailure("course_schema_invalid")
        span = [{"startDate": day + " 00:00:00", "endDate": day + " 23:59:59"}]
        index = 1
        while True:
            data = client.post_read("/sphcapi/Class/GetBookClassListByDay",
                                    dict(stuInfoId=student_id, pageIndex=index, pageSize=20, hrDocIds=[],
                                         classIds=[], schoolIds=[], sortOrder=0, timeSlots=span))
            for item in data["list"]:
                key = item["classScheduleId"]
                if not key or key in seen:
                    raise ProbeFailure("course_schema_invalid")
                seen.add(key)
                if key in personal_by_id:
                    add_counts(personal_by_id[key], item)
                    continue
                row = studio_row(item, day, student)
                row.update(capacity=item["fullNum"], booked=item["bookedNum"])
                slots.append(row)
                client.topic_rows.append((key, row))
            if index * 20 >= data["totalCount"]:
                break
            if not data["list"]:
                raise ProbeFailure("course_schema_invalid")
            index += 1
    collected_at = timestamp()

    # A personal class can be absent from the bookable list. Keep its own lesson topic.
    for key, row in personal_by_id.items():
        if key and "booked" not in row:
            add_counts(row, checked_detail(client, student_id, student, key, row))
    return slots, collected_at


def cached_schedule_matches(cached, schedule):
    previous = cached.get("schedule") if isinstance(cached, dict) else None
    if not isinstance(previous, list) or len(previous) != len(schedule):
        return False
    for old, row in zip(previous, schedule):
        if old == row:
            continue
        if not valid_saved_slot(old) or old != dict(row, booked=old["booked"], capacity=old["capacity"]):
            return False
    return True


def enrich_snapshot(client, days, courses, check_day, identity):
    # stuInfoId identifies the learner. stuDocId is specific to an enrollment.
    anchor = client.checked_courses[0]
    student, sid = anchor["studentName"].strip(), anchor["stuInfoId"]
    if not student or not sid:
        raise ProbeFailure("identity_invalid")
    packages, history, docs = read_packages(client, student)
    if str(anchor["stuDocId"]) not in docs:
        raise ProbeFailure("identity_changed")
    schedule, records, personal_by_id = [], [], {}
    by_day = {}
    for day in sorted({r['date'] for _, r in history} - set(days)):
        past = client.checked_courses if day == check_day else client.courses(day, identity)
        courses.extend((day, item) for item in past)
    for day, course in courses:
        if course["stuInfoId"] != sid or course["studentName"].strip() != student:
            raise ProbeFailure("identity_changed")
        doc = str(course["stuDocId"])
        row = schedule_row(course, day)
        if row["courseName"] == "怡睿韵课程" and doc in docs:
            row["courseName"] = docs[doc]
        topic = lesson_topic(course.get("classTheme"), student, row["courseName"])
        if topic:
            row["lessonTopic"] = topic
        by_day.setdefault((day, doc), []).append(row)
        if day in days:
            schedule.append(row)
            personal_by_id[course["classScheduleId"]] = row
    for doc, record in history:
        matches = [row for row in by_day.get((record["date"], doc), []) if row["teacher"] == record["teacher"]]
        if len(matches) == 1 and sum(d == doc and r["date"] == record["date"] and r["teacher"] == record["teacher"]
                                     for d, r in history) == 1:
            record.update(matches[0])
        records.append(record)
    # Venue counts share the same cache lifetime on both personal and other slots.
    cached = getattr(client, "slot_cache", None)
    if cached_schedule_matches(cached, schedule):
        schedule = cached["schedule"]
        timetable, timetable_at = cached["timetable"], cached["timetableAsOf"]
    else:
        timetable, timetable_at = studio_timetable(client, days, sid, student, personal_by_id)
    return {"schemaVersion": 2, "dataAsOf": timestamp(), "from": days[0], "through": days[-1],
            "schedule": schedule, "packages": packages, "records": records, "timetable": timetable,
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
    for day in days:
        if day not in personal_days:
            continue
        courses = client.checked_courses if day == check_day else client.courses(day, identity)
        for course in courses:
            if student_key(course) not in students:
                raise ProbeFailure("identity_changed")
            rows.append((day, course) if full else schedule_row(course, day))
    if full:
        return enrich_snapshot(client, days, rows, check_day, identity)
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


def valid_saved_slot(row):
    labels = {"date", "startTime", "endTime", "courseName", "teacher", "venue"}
    if isinstance(row, dict) and "lessonTopic" in row:
        labels.add("lessonTopic")
    if isinstance(row, dict) and "topicCheckedAt" in row:
        row = row.copy()
        stamp = row.pop("topicCheckedAt")
        if not isinstance(stamp, str) or not re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\+08:00", stamp):
            return False
    counts = {"durationMinutes", "booked", "capacity"}
    if (not isinstance(row, dict) or row.keys() != labels | counts
            or any(not isinstance(row[k], str) or safe_label(row[k], "") != row[k] for k in labels)
            or any(type(row[k]) is not int or row[k] < 0 for k in counts)):
        return False
    return (bool(re.fullmatch(r"\d{4}-\d{2}-\d{2}", row["date"]))
            and all(re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", row[k]) for k in ("startTime", "endTime"))
            and row["startTime"] < row["endTime"])


def previous_slots(path, now, generation, meta):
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
    """Reuse only unambiguous titles, never counts. Source IDs stay in this process."""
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
            if previous.get("lessonTopic"):
                row["lessonTopic"] = previous["lessonTopic"]
            stamp = previous.get("topicCheckedAt")
            if stamp and stamp <= now.isoformat():
                row["topicCheckedAt"] = stamp
                if stamp > (now - timedelta(hours=1)).isoformat():
                    continue
        pending.append((key, row))
    # New and previously deferred classes go first on busy weeks.
    return sorted(pending, key=lambda item: item[1].get("topicCheckedAt", ""))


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
        return lesson_topic(detail.get("theme"), student, row["courseName"])

    # Finish before the broker's 60s cooldown expires. Unchecked rows stay eligible.
    deadline = time.monotonic() + 45
    client.timeout = 6
    with ThreadPoolExecutor(max_workers=3) as pool:
        for offset in range(0, len(pending), 3):
            if time.monotonic() >= deadline:
                break
            batch = [(row, pool.submit(lookup, key, row)) for key, row in pending[offset:offset + 3]]
            for row, result in batch:
                try:
                    topic = result.result()
                except Exception as error:
                    if auth_failure(error):
                        raise ProbeFailure("authentication_required") from None
                    continue
                if topic:
                    row["lessonTopic"] = topic
                else:
                    row.pop("lessonTopic", None)
                row["topicCheckedAt"] = timestamp()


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
    history, client.slot_cache = previous_slots(path, datetime.now(CST), generation, previous)
    try:
        identity, _ = client.check(day)
        data = schedule_snapshot(client, identity, day, datetime.now(CST).date(), full=True)
        if history:
            retain_started_slots(data, history)
    except Exception as error:
        if version:
            auth_error = auth_failure(error)
            failure = dict(generation=generation, status="auth" if auth_error else "error")
            if history and not auth_error:
                failure["dataAsOf"] = previous["dataAsOf"]
            publish(state, failure)
        raise
    pending = pending_topics(client.topic_rows, history, datetime.now(CST))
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
    if not pending:
        return

    # systemd serializes this unit. Never publish over a replacement snapshot.
    try:
        update_topics(client, pending)
        blocked = False
    except ProbeFailure:
        blocked = True
    if version and (read_generation(version) != generation or json.loads(state.read_text()) != success):
        return
    if blocked and version:
        publish(state, dict(generation=generation, status="auth"))
    if json.loads(path.read_text())["dataAsOf"] == data["dataAsOf"]:
        data.pop("topicsPending")
        publish(path, data, mode=0o644)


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
