"""Bounded, read-only SchoolPal session experiment. Never prints credentials."""

import argparse
from datetime import datetime, timedelta, timezone
import http.cookiejar
import json
import os
from pathlib import Path
import time
import urllib.request


HOST = "sph.schoolpal.cn"
READ_PATHS = {
    "/sphcapi/User/GetUserInfo",
    "/sphcapi/Class/GetScheduleListByDay",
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
        with self.opener.open(request, timeout=20) as response:
            raw = response.read(2_000_001)
            if response.status != 200 or len(raw) > 2_000_000:
                raise ProbeFailure("response_invalid")
        body = json.loads(raw)
        if body.get("status") is not True or body.get("errorCode") != 0:
            raise ProbeFailure("authentication_or_source_failed")
        return body.get("data")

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
        courses = self.post_read("/sphcapi/Class/GetScheduleListByDay", {"day": day})
        if not isinstance(courses, list):
            raise ProbeFailure("course_schema_invalid")
        for course in courses:
            for key in ("timeStart", "timeEnd"):
                if not isinstance(course.get(key), str):
                    raise ProbeFailure("course_schema_invalid")
                datetime.fromisoformat(course[key])
            if course.get("orgId") != identity[1]:
                raise ProbeFailure("course_organization_mismatch")
        return identity, len(courses)


def timestamp():
    return datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds")


def publish(path, state):
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    temporary = path.with_suffix(".tmp")
    temporary.write_text(json.dumps(state, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.chmod(temporary, 0o600)
    temporary.replace(path)


def run(args):
    duration = args.duration_days * 86400
    state = {"startedAt": timestamp(), "intervalSeconds": 1200,
             "durationSeconds": duration, "samples": 0, "status": "starting",
             "checkDay": args.day, "lastSuccessAt": None}
    start = time.monotonic()
    state_path = Path(args.state)
    identity = None
    try:
        client = Client(json.loads(Path(args.credential).read_text(encoding="utf-8-sig")))
        while time.monotonic() - start < duration:
            state["checkedAt"] = timestamp()
            identity, count = client.check(args.day, identity)
            state.update(status="running", samples=state["samples"] + 1,
                         lastSuccessAt=timestamp(), courseCount=count,
                         observedAliveSeconds=int(time.monotonic() - start))
            publish(state_path, state)
            if args.once:
                return 0
            remaining = duration - (time.monotonic() - start)
            time.sleep(max(0, min(1200, remaining)))
        state["status"] = "completed"
    except Exception as error:
        state["status"] = "stopped"
        state["reason"] = str(error) if isinstance(error, ProbeFailure) else type(error).__name__
        state["endedAt"] = timestamp()
        publish(state_path, state)
        return 1
    state["endedAt"] = timestamp()
    publish(state_path, state)
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--credential", required=True)
    parser.add_argument("--state", required=True)
    parser.add_argument("--day", required=True, type=lambda x: datetime.strptime(x, "%Y-%m-%d").date().isoformat())
    parser.add_argument("--once", action="store_true")
    parser.add_argument("--duration-days", type=int, choices=range(1, 101), default=100)
    raise SystemExit(run(parser.parse_args()))
