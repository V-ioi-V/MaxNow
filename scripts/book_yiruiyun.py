"""Fixed weekly SchoolPal targets. The dashboard and hourly probe remain read-only."""
import http.client
import json
import os
from collections import deque
from datetime import datetime, timedelta
from pathlib import Path
import sys
import time
from urllib.request import Request

sys.path.insert(0, str(Path(__file__).resolve().parent))
import probe_schoolpal_session as school

ROOT = Path("/var/lib/maxnow-yiruiyun-booking")
VERSION = Path("/etc/maxnow-schoolpal/credential-version")
RULES = {
    2: ("软开课5", "19:10", "20:10", "昊昊老师", "教室2"),
    5: ("软开课27", "12:00", "13:00", "若彤老师", "教室2"),
    6: ("软开课13", "12:30", "13:30", "佳佳老师", "教室1"),
}
FIELDS = ("courseName", "startTime", "endTime", "teacher", "venue")
EXPERIMENT = "2026-12-26"
SAMPLES = ("20:59", "21:01")


def target(day):
    return dict(zip(FIELDS, RULES[day.weekday()]), date=day.isoformat(), durationMinutes=60)


def matches(row, expected):
    return all(row.get(k) == v for k, v in expected.items())


def clock():
    return datetime.now(school.CST)


def due(mode, now):
    day = now.date()
    hhmm = now.strftime("%H:%M")
    if mode == "check":
        return sorted(day + timedelta(days=(w - day.weekday()) % 7 or 7) for w in RULES)
    if mode == "observe" and day.isoformat() == EXPERIMENT and hhmm in SAMPLES:
        return [day + timedelta(days=7)]
    if mode == "book" and day.weekday() in RULES and hhmm in (RULES[day.weekday()][1], "21:00", "21:03"):
        return [day + timedelta(days=7)]
    raise ValueError("outside schedule")


def require(condition):
    if not condition:
        raise school.ProbeFailure("course_schema_invalid")


class Account:
    def __init__(self, credentials):
        self.generation = school.read_generation(VERSION)
        sync = json.loads((credentials / "sync-state").read_text())
        require(sync["generation"] == self.generation and sync["status"] != "auth")
        self.client = school.Client(json.loads((credentials / "schoolpal-session").read_text("utf-8-sig")))
        self.client.connections = deque()
        self.client.deadline = time.monotonic() + 34
        self.client.timeout = 6
        self.identity, count = self.client.check("2026-12-19")
        require(count and len({r["stuInfoId"] for r in self.client.checked_courses}) == 1)
        self.anchor = self.client.checked_courses[0]
        self.student = self.anchor["studentName"].strip()
        self.sid = self.anchor["stuInfoId"]
        require(self.sid and self.student and self.client.post_read(
            "/sphcapi/Org/GetOrgIndexIcon", {}).get("isOpenBookClass"))
        bindings = self.client.post_read("/sphcapi/Parent/GetCurrentOrgBindStuInfo", {})
        require(sum(r.get("stuInfoId") == self.sid for r in bindings) == 1)

    def personal(self, day):
        return [(c["classScheduleId"], school.personal_row(c, day, self.anchor))
                for c in self.client.courses(day, self.identity)]

    def available(self, day):
        flags = self.client.post_read("/sphcapi/Class/GetBookClassStatusbyDays",
                                      dict(stuInfoId=self.sid, startDate=day, endDate=day))
        require(len(flags) == 1 and type(flags[0]["classStatus"]) is bool and
                datetime.fromisoformat(flags[0]["day"].replace("Z", "+00:00"))
                .astimezone(school.CST).date().isoformat() == day)
        rows = []
        total = None
        for page in range(1, 11):
            data = self.client.post_read("/sphcapi/Class/GetBookClassListByDay", dict(
                stuInfoId=self.sid, pageIndex=page, pageSize=20, hrDocIds=[], classIds=[],
                schoolIds=[], sortOrder=0,
                timeSlots=[dict(startDate=day + " 00:00:00", endDate=day + " 23:59:59")]))
            if total is None:
                total = data["totalCount"]
            require(total == data["totalCount"])
            for item in data["list"]:
                rows.append((item, school.studio_row(item, day, self.student)))
            if len(rows) == total:
                require(len({i["classScheduleId"] for i, _ in rows}) == total)
                return flags[0]["classStatus"], rows
            require(data["list"] and len(rows) < total)
        raise ValueError("incomplete list")

    def detail(self, key, row):
        return school.checked_detail(self.client, self.sid, self.student, key, row)

    def submit(self, key):
        # Separate from the read client. No redirect, retry, payment or card operation.
        require(school.read_generation(VERSION) == self.generation)
        origin = "https://sph.schoolpal.cn"
        path = "/sphcapi/Class/BookClass"
        req = Request(origin + path, data=json.dumps(dict(stuInfoId=self.sid, classScheduleId=key)).encode(),
                      method="POST", headers={"Origin": origin, "Referer": origin + "/spa/",
                                              "Content-Type": "application/json", "User-Agent": school.USER_AGENT})
        self.client.jar.add_cookie_header(req)
        require(req.has_header("Cookie"))
        conn = http.client.HTTPSConnection("sph.schoolpal.cn", timeout=7)
        try:
            conn.request("POST", path, req.data, dict(req.header_items()))
            with conn.getresponse() as response:
                data = json.loads(school.Client.read_body(response))
                if str(data.get("errorCode")) == "401":
                    raise school.ProbeFailure("authentication_required")
                if data.get("status") is True and data.get("errorCode") == 0 and data.get("data"):
                    return "accepted"
                return "rejected" if data.get("status") is False else "unknown"
        finally:
            conn.close()


def inspect_day(account, expected):
    day = expected["date"]
    active, rows = account.available(day)
    found = [(item, row) for item, row in rows if matches(row, expected)]
    info = dict(visible=len(rows), openDay=active, matching=len(found),
                times=sorted(row["startTime"] for _, row in rows))
    mine = account.personal(day)
    existing = [(key, r) for key, r in mine if matches(r, expected)]
    if len(found) > 1 or len(existing) > 1:
        return "ambiguous", None, info
    if not found:
        return ("existing" if existing else "missing"), None, info
    item, row = found[0]
    key = item["classScheduleId"]
    require(key)
    detail = account.detail(key, row)
    for source in (item, detail):
        require(type(source["bookStatus"]) is bool and type(source["bookedNum"]) is int
                and type(source["fullNum"]) is int and source["bookedNum"] >= 0 and source["fullNum"] > 0)
    info.update(booked=detail["bookedNum"], capacity=detail["fullNum"])
    if existing:
        return ("existing" if existing[0][0] == key else "ambiguous"), None, info
    if any(i == key or (r["startTime"] < row["endTime"] and r["endTime"] > row["startTime"])
           for i, r in mine) or item["bookStatus"] or detail["bookStatus"]:
        return "conflict", None, info
    if not active:
        return "missing", None, info
    if any(x["bookedNum"] >= x["fullNum"] for x in (item, detail)):
        return "full", None, info
    return "ready", key, info


def execute(account, day, key, state, save):
    date = day.isoformat()
    require(key and day in due("book", clock()) and date not in state["closed"])
    # Commit the no-retry marker before any bytes leave the process.
    state["closed"][date] = "unknown"
    state["last"] = dict(date=date, status="unknown", at=school.timestamp(), elapsedMs=None, **target_fields(day))
    save()
    try:
        result = account.submit(key)
    except Exception as error:
        if school.auth_failure(error):
            raise
        result = "unknown"
    mine = account.personal(date)
    expected = target(day)
    if sum(i == key and matches(r, expected) for i, r in mine) == 1:
        detail = account.detail(key, expected)
        if detail.get("bookStatus") is True:
            return "booked" if result == "accepted" else "existing"
    return "rejected" if result == "rejected" else "unknown"

def refresh_dashboard():
    conn = http.client.HTTPConnection("127.0.0.1", 8767, timeout=3)
    try:
        conn.request("POST", "/api/yiruiyun/refresh", b"{}", {
            "Origin": "https://dash.maxnow.cn", "X-MaxNow-Refresh": "1", "Content-Type": "application/json"})
        with conn.getresponse() as response:
            return response.status in (200, 202)
    except OSError:
        return False
    finally:
        conn.close()


def run(mode, now, state, save, connect):
    days = due(mode, now)
    slot = now.strftime("%H:%M")
    if mode == "observe" and slot in state["samples"]:
        return
    if mode == "book" and days[0].isoformat() in state["closed"]:
        return
    started = time.monotonic()
    status, info, failure = "error", {}, False
    try:
        account = connect()
        for day in days:
            date = day.isoformat()
            status, key, info = inspect_day(account, target(day))
            if mode == "observe":
                break
            if mode == "book" and status == "ready":
                status = execute(account, day, key, state, save)
            if status in ("existing", "booked", "unknown", "rejected"):
                state["closed"].setdefault(date, status)
                if mode == "book":
                    state["closed"][date] = status
            state["latest"][str(day.weekday())] = dict(date=date, status=status)
    except Exception as error:
        failure = True
        if school.auth_failure(error):
            state["blocked"] = state["generation"]
        status = "auth" if state.get("blocked") == state["generation"] else "error"
        if mode == "book" and days[0].isoformat() in state["closed"]:
            status = "unknown"
    finished = clock()
    if mode == "observe":
        if finished.strftime("%H:%M") != slot:
            status, info = "late", {}
        state["samples"][slot] = dict(at=finished.isoformat(timespec="seconds"), status=status, **info)
    else:
        state["health"] = "auth" if state.get("blocked") == state["generation"] else "error" if failure else "ok"
        if mode == "book":
            day = days[0]
            duration = round((time.monotonic() - started) * 1000)
            state["last"] = dict(date=day.isoformat(), status=status, at=finished.isoformat(timespec="seconds"),
                                 elapsedMs=duration, **target_fields(day))
            state["latest"][str(day.weekday())] = dict(date=day.isoformat(), status=status)
            state["runs"] += 1
            state["totalMs"] += duration
            state["booked"] += int(status == "booked")
            if status == "booked":
                save()
                state["last"]["refreshRequested"] = refresh_dashboard()
    save()
    if failure:
        raise RuntimeError("check failed")


def target_fields(day):
    return dict(zip(FIELDS, RULES[day.weekday()]))


def projection(state):
    public = {k: state[k] for k in ("last", "runs", "booked", "samples", "health")}
    public["averageMs"] = round(state["totalMs"] / state["runs"]) if state["runs"] else None
    public["rules"] = [dict(weekday=w + 1, **dict(zip(FIELDS, rule)), **state["latest"].get(str(w), {}))
                       for w, rule in RULES.items()]
    return public


def initial():
    return dict(samples={}, latest={}, closed={}, last=None, runs=0, totalMs=0, booked=0, health="pending")


def main(mode):
    import fcntl
    with (ROOT / "run.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        path = ROOT / "state.json"
        state = json.loads(path.read_text()) if path.exists() else initial()
        if not path.exists():
            require(mode == "check")
        version = school.read_generation(VERSION)
        state["generation"] = version

        def save():
            school.publish(path, state)
            with path.open("rb") as journal:
                os.fsync(journal.fileno())
            directory = os.open(ROOT, os.O_RDONLY)
            try:
                os.fsync(directory)
            finally:
                os.close(directory)
            school.publish(ROOT / "yiruiyun-booking.json", projection(state), 0o644)

        def connect():
            if state.get("blocked") == version:
                raise school.ProbeFailure("authentication_required")
            return Account(Path(os.environ["CREDENTIALS_DIRECTORY"]))

        run(mode, clock(), state, save, connect)


if __name__ == "__main__":
    try:
        main(sys.argv[1])
    except Exception:
        raise SystemExit(1) from None
