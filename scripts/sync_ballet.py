from __future__ import annotations

import argparse
import base64
import binascii
import copy
import hashlib
import html
from html.parser import HTMLParser
import http.cookies
import http.client
import queue
import json
import math
import os
import re
import socket
import stat
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any
from urllib.parse import urlencode, urlsplit


sys.dont_write_bytecode = True

ROOT = Path(__file__).resolve().parents[1]
STORE_ID = "54114"
BASE_URL = "https://gm.wendaosoft.com"
HOME_PATH = f"/gm/weixin/home/index/{STORE_ID}"
ATTENDANCE_PATH = f"/gm/weixin/my/checkrecord/{STORE_ID}"
ATTENDANCE_MORE_PREFIX = f"/gm/weixin/my/newcheckrecord/{STORE_ID}/"
BOOKING_PATH = f"/gm/weixin/my/bookrecord/{STORE_ID}"
BOOKING_MORE_PREFIX = f"/gm/weixin/my/newbookrecord/{STORE_ID}/"
MEMBERSHIP_PATH = f"/gm/weixin/my/mycard/{STORE_ID}"
TIMETABLE_PATH = f"/gm/weixin/classtable/simpleclass/{STORE_ID}/430"
BOOKING_SUBMIT_PATH = f"/gm/weixin/classtable/do_addbook/{STORE_ID}"
CARD_TYPE_PATH = f"/gm/weixin/classtable/check_cardtypecourse/{STORE_ID}"
GET_USING_CARD_PATH = f"/gm/weixin/classtable/getusingcard/{STORE_ID}"
CHECK_RULES_PREFIX = f"/gm/weixin/classtable/check_rules/{STORE_ID}/"
CANCEL_SUBMIT_PATH = f"/gm/weixin/my/do_cancel/{STORE_ID}"
CHECK_CANCEL_PREFIX = f"/gm/weixin/my/check_cancelrules/{STORE_ID}/"
WENDA_POST_PATHS = {
    BOOKING_SUBMIT_PATH,
    CARD_TYPE_PATH,
    GET_USING_CARD_PATH,
    CANCEL_SUBMIT_PATH,
}
WENDA_POST_DETAIL_PATTERN = re.compile(
    rf"(?:{re.escape(CHECK_RULES_PREFIX)}[0-9]+|"
    rf"{re.escape(CHECK_CANCEL_PREFIX)}[1-9][0-9]{{0,19}})"
)
DETAIL_PATH_PATTERN = re.compile(
    rf"^/gm/weixin/my/bookrecordone/{STORE_ID}/([1-9][0-9]{{0,19}})$"
)
TIMETABLE_PATH_PATTERN = re.compile(
    rf"^/gm/weixin/classtable/simpleclass/{STORE_ID}/430/(20\d{{2}}-\d{{2}}-\d{{2}})$"
)
TIMEZONE = timezone(timedelta(hours=8), "Asia/Shanghai")
CLASSIFICATION_VERSION = 2
SCHEMA_VERSION = 1
DEFAULT_STATE_DIR = Path("/var/lib/maxnow-ballet")
DEFAULT_OUTPUT = ROOT / "dash" / "data" / "ballet.json"
GLOBAL_NAME = "MAXNOW_BALLET_DATA"
MAX_RESPONSE_BYTES = 2_000_000
MAX_ATTENDANCE_RECORDS = 500
MAX_ATTENDANCE_PAGES = 50
MAX_BOOKING_RECORDS = 500
MAX_BOOKING_PAGES = 50
MAX_TIMETABLE_AVATARS = 64
TIMETABLE_AVATAR_URL = re.compile(
    r"https://thirdwx\.qlogo\.cn/mmopen/vi_32/[A-Za-z0-9_+=-]{1,192}/132"
)
INLINE_AVATAR_PREFIX = "data:image/jpeg;base64,"
ROLLING_DAYS = 60
CACHE_TTL_HOURS = 36
DEFAULT_ATTENDANCE_TEACHER = "李俊"
ATTENDANCE_TEACHER_OVERRIDES = {
    ("2026-07-30", "18:45", "19:45", "软开课"): "王嘉豪",
    ("2026-08-07", "19:45", "21:15", "芭蕾L1-入门"): "张瀚泽",
}
ATTENDANCE_EXCLUSIONS = {
    ("2026-08-18", "19:45", "21:15", "芭蕾L1-入门", "大教室"),
    ("2026-12-07", "19:45", "21:15", "芭蕾L2-零基础", "大教室"),
}

COURSE_TYPE_ORDER = (
    "ballet",
    "soft_open",
    "conditioning",
    "technique",
    "other",
)
COURSE_TYPE_LABELS = {
    "ballet": "芭蕾",
    "soft_open": "软开",
    "conditioning": "肌肉素质",
    "technique": "技术技巧",
    "other": "其他",
}
LEVEL_ORDER = ("L1", "L1.5", "L2", "L3", "L4", "L5", "none")
LEVEL_LABELS = {
    "L1": "L1",
    "L1.5": "L1.5",
    "L2": "L2",
    "L3": "L3",
    "L4": "L4",
    "L5": "L5",
    "none": "无级别",
}
LEVEL_DISPLAY_ORDER = tuple(
    [f"level:{key}" for key in LEVEL_ORDER if key != "none"]
    + [f"courseType:{key}" for key in COURSE_TYPE_ORDER]
)
LEVEL_DISPLAY_LABELS = {
    **{
        f"level:{key}": LEVEL_LABELS[key]
        for key in LEVEL_ORDER
        if key != "none"
    },
    **{
        f"courseType:{key}": COURSE_TYPE_LABELS[key]
        for key in COURSE_TYPE_ORDER
    },
}

SAFE_ERROR_MESSAGES = {
    "auth_required": "微信授权或闻道会话已失效，请在电脑微信重新登录并打开约课页面后更新服务器凭据。",
    "network_error": "闻道暂时无法连接，已保留上次成功数据。",
    "http_error": "闻道只读接口暂时异常，已保留上次成功数据。",
    "source_changed": "闻道页面结构或数据范围发生变化，需要检查采集规则。",
    "parse_error": "闻道返回的数据无法安全解析，需要检查采集规则。",
    "duplicate_key": "上课记录出现无法安全合并的重复场次，需要人工确认。",
    "configuration_error": "芭蕾同步配置不完整或不安全。",
    "write_error": "本地缓存写入失败，已保留可恢复的数据文件。",
}


class SyncFailure(Exception):
    def __init__(self, code: str):
        super().__init__(SAFE_ERROR_MESSAGES.get(code, "芭蕾数据同步失败。"))
        self.code = code


@dataclass
class Credentials:
    session_id: str
    user_agent: str


@dataclass
class SyncPaths:
    state_dir: Path
    ledger: Path
    sync_state: Path
    booking: Path
    membership: Path
    timetable: Path
    output: Path
    wrapper: Path


@dataclass
class SyncResult:
    exit_code: int
    status: str
    source_records: int
    merged_records: int
    changed_records: int
    session_rotated: bool
    timings: dict[str, float] = field(default_factory=dict)
    requests_made: int = 0
    connection_metrics: dict[str, int] = field(default_factory=dict)
    cache_metrics: dict[str, Any] = field(default_factory=dict)


def iso_now(now: datetime | None = None) -> str:
    value = now or datetime.now(TIMEZONE)
    if value.tzinfo is None:
        value = value.replace(tzinfo=TIMEZONE)
    return value.astimezone(TIMEZONE).isoformat(timespec="seconds")


def parse_iso(value: str | None) -> datetime | None:
    if not value:
        return None
    try:
        parsed = datetime.fromisoformat(value)
    except ValueError:
        return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=TIMEZONE)
    return parsed.astimezone(TIMEZONE)


def normalize_space(value: str) -> str:
    return " ".join(html.unescape(value or "").replace("\u3000", " ").split())


def normalize_course_name(value: str) -> str:
    return normalize_space(value).replace("．", ".").replace("。", ".").upper()


def safe_read_json(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        raise SyncFailure("parse_error")


def _fsync_directory(path: Path) -> None:
    if os.name == "nt" or not hasattr(os, "O_DIRECTORY"):
        return
    descriptor = os.open(path, os.O_RDONLY | os.O_DIRECTORY)
    try:
        os.fsync(descriptor)
    finally:
        os.close(descriptor)


def _existing_owner_for_root_write(path: Path) -> tuple[int, int] | None:
    if (
        os.name == "nt"
        or not hasattr(os, "geteuid")
        or not hasattr(os, "fchown")
        or os.geteuid() != 0
    ):
        return None
    try:
        info = path.lstat()
    except FileNotFoundError:
        return None
    if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1:
        raise OSError("refusing to replace a non-regular or multiply-linked file")
    return info.st_uid, info.st_gid


def atomic_write_text(path: Path, text: str, mode: int = 0o644) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    existing_owner = _existing_owner_for_root_write(path)
    descriptor, temporary_name = tempfile.mkstemp(
        prefix=f".{path.name}.", dir=path.parent
    )
    temporary = Path(temporary_name)
    try:
        if existing_owner is not None:
            os.fchown(descriptor, *existing_owner)
        if os.name != "nt":
            os.fchmod(descriptor, mode)
        with os.fdopen(descriptor, "w", encoding="utf-8", newline="\n") as handle:
            handle.write(text)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(temporary, path)
        if os.name != "nt":
            path.chmod(mode)
        _fsync_directory(path.parent)
    except Exception:
        try:
            temporary.unlink(missing_ok=True)
        finally:
            raise


def atomic_write_json(path: Path, payload: Any, mode: int = 0o644) -> None:
    atomic_write_text(
        path,
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        mode=mode,
    )


def load_credentials(path: Path) -> Credentials:
    flags = os.O_RDONLY
    if hasattr(os, "O_NOFOLLOW"):
        flags |= os.O_NOFOLLOW
    try:
        descriptor = os.open(path, flags)
    except OSError:
        raise SyncFailure("configuration_error")
    try:
        info = os.fstat(descriptor)
        if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1:
            raise SyncFailure("configuration_error")
        if os.name != "nt" and stat.S_IMODE(info.st_mode) not in {
            0o400,
            0o440,
            0o600,
        }:
            raise SyncFailure("configuration_error")
        with os.fdopen(descriptor, "r", encoding="utf-8") as handle:
            descriptor = -1
            payload = json.load(handle)
    except (OSError, UnicodeError, json.JSONDecodeError):
        raise SyncFailure("configuration_error")
    finally:
        if descriptor >= 0:
            os.close(descriptor)

    if not isinstance(payload, dict) or set(payload) != {
        "PHPSESSID",
        "user_agent",
    }:
        raise SyncFailure("configuration_error")
    session_id = str(payload.get("PHPSESSID", "")).strip()
    user_agent = str(payload.get("user_agent", "")).strip()
    if (
        not re.fullmatch(r"[A-Za-z0-9,-]{16,256}", session_id)
        or "\r" in user_agent
        or "\n" in user_agent
        or not 10 <= len(user_agent) <= 512
    ):
        raise SyncFailure("configuration_error")
    return Credentials(session_id=session_id, user_agent=user_agent)


def load_credential_version(path: Path) -> str:
    flags = os.O_RDONLY
    if hasattr(os, "O_NOFOLLOW"):
        flags |= os.O_NOFOLLOW
    try:
        descriptor = os.open(path, flags)
    except OSError:
        raise SyncFailure("configuration_error")
    try:
        info = os.fstat(descriptor)
        if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1:
            raise SyncFailure("configuration_error")
        if os.name != "nt" and stat.S_IMODE(info.st_mode) not in {
            0o400,
            0o440,
            0o600,
        }:
            raise SyncFailure("configuration_error")
        with os.fdopen(descriptor, "r", encoding="utf-8") as handle:
            descriptor = -1
            value = handle.read(128).strip()
    except (OSError, UnicodeError):
        raise SyncFailure("configuration_error")
    finally:
        if descriptor >= 0:
            os.close(descriptor)
    if not re.fullmatch(r"[A-Za-z0-9._-]{1,64}", value):
        raise SyncFailure("configuration_error")
    return value


def auth_retry_is_blocked(path: Path, credential_version: str) -> bool:
    state = safe_read_json(path, empty_sync_state())
    return (
        state.get("lastAttemptStatus") == "auth_required"
        and state.get("credentialVersion") == credential_version
    )


def validate_read_only_path(path: str) -> str:
    if path in {ATTENDANCE_PATH, BOOKING_PATH, MEMBERSHIP_PATH}:
        return path
    if DETAIL_PATH_PATTERN.fullmatch(path) or TIMETABLE_PATH_PATTERN.fullmatch(path):
        return path
    raise SyncFailure("configuration_error")


def validate_attendance_page_path(path: str) -> str:
    match = re.fullmatch(
        re.escape(ATTENDANCE_MORE_PREFIX) + r"([1-9][0-9]{0,2})", path
    )
    if not match or int(match.group(1)) > MAX_ATTENDANCE_RECORDS:
        raise SyncFailure("configuration_error")
    return path


def validate_booking_page_path(path: str) -> str:
    match = re.fullmatch(
        re.escape(BOOKING_MORE_PREFIX) + r"([1-9][0-9]{0,2})", path
    )
    if not match or int(match.group(1)) > MAX_BOOKING_RECORDS:
        raise SyncFailure("configuration_error")
    return path


def validate_wenda_request(method: str, path: str) -> None:
    """Allow only supported routes at the HTTP boundary, including when called directly."""
    if method == "GET":
        validate_read_only_path(path)
        return
    if method == "POST":
        if path in WENDA_POST_PATHS or WENDA_POST_DETAIL_PATTERN.fullmatch(path):
            return
        if path.startswith(ATTENDANCE_MORE_PREFIX):
            validate_attendance_page_path(path)
            return
        if path.startswith(BOOKING_MORE_PREFIX):
            validate_booking_page_path(path)
            return
    raise SyncFailure("configuration_error")


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def _read_limited(response: Any) -> bytes:
    body = response.read(MAX_RESPONSE_BYTES + 1)
    if len(body) > MAX_RESPONSE_BYTES:
        raise SyncFailure("source_changed")
    return body


def _is_auth_response(status: int, headers: Any, text: str) -> bool:
    if status in {401, 403}:
        return True
    location = str(headers.get("Location", "")) if headers else ""
    if status in {301, 302, 303, 307, 308}:
        lowered = location.lower()
        return "open.weixin.qq.com" in lowered or "oauth" in lowered or "/login" in lowered
    lowered_text = text.lower()
    return any(
        marker in lowered_text
        for marker in (
            "open.weixin.qq.com/connect/oauth2",
            "请在微信客户端打开链接",
            "请先登录",
        )
    )


class PooledResponse:
    def __init__(self, response, connection, pool):
        self.response, self.connection, self.pool = response, connection, pool
        self.status, self.headers = response.status, response.headers
    def __enter__(self):
        return self
    def read(self, size):
        return self.response.read(size)
    def __exit__(self, exc_type, *_args):
        reusable = exc_type is None and self.response.isclosed() and not self.response.will_close
        try:
            self.response.close()
        finally:
            try:
                if not reusable:
                    self.connection.close()
            finally:
                self.pool.put(self.connection if reusable else None)


class WendaConnectionPool:
    """Fixed-host HTTPS pool; never follows redirects or expands request allowlists."""
    def __init__(self, guard, connection_factory=None):
        self.guard = guard
        self.factory = connection_factory or (lambda timeout: http.client.HTTPSConnection(urlsplit(BASE_URL).hostname, timeout=timeout))
        self.metrics_lock = threading.Lock()
        self.metrics = {"created": 0, "reused": 0}
        self.pool = queue.LifoQueue(maxsize=3)
        for _ in range(3):
            self.pool.put(None)
    def open(self, request, timeout):
        url = urlsplit(request.full_url)
        if request.full_url != BASE_URL + url.path:
            raise SyncFailure("configuration_error")
        method = request.get_method()
        validate_wenda_request(method, url.path)
        connection = self.pool.get()
        try:
            self.guard()
            if connection is None:
                connection = self.factory(timeout)
                with self.metrics_lock:
                    self.metrics["created"] += 1
            else:
                with self.metrics_lock:
                    self.metrics["reused"] += 1
            connection.timeout = timeout
            headers = dict(request.header_items())
            headers["Connection"] = "keep-alive"
            connection.request(method, url.path, body=request.data, headers=headers)
            response = connection.getresponse()
            return PooledResponse(response, connection, self.pool)
        except BaseException as error:
            try:
                if connection is not None:
                    connection.close()
            finally:
                self.pool.put(None)
            if isinstance(error, (OSError, http.client.HTTPException)):
                raise urllib.error.URLError("transport_error") from None
            raise
    def close(self):
        while True:
            try:
                connection = self.pool.get_nowait()
            except queue.Empty:
                break
            if connection is not None:
                connection.close()


class WendaSource:
    def __init__(
        self,
        credentials: Credentials,
        timeout_seconds: int = 20,
        retries: int = 2,
    ):
        self.credentials = credentials
        self.timeout_seconds = timeout_seconds
        self.retries = retries
        self.session_rotated = False
        self.request_count = 0
        self._state_lock = threading.RLock()
        self._auth_failed = False
        self.opener = WendaConnectionPool(self._check_auth)

    def _check_auth(self):
        with self._state_lock:
            if self._auth_failed:
                raise SyncFailure("auth_required")

    def _headers(self, path: str) -> dict[str, str]:
        referer = (
            BASE_URL + ATTENDANCE_PATH
            if DETAIL_PATH_PATTERN.fullmatch(path)
            else BASE_URL + HOME_PATH
        )
        return {
            "Accept": "text/html,application/xhtml+xml",
            "Accept-Language": "zh-CN,zh;q=0.9",
            "Connection": "close",
            "Cookie": f"PHPSESSID={self.credentials.session_id}",
            "Referer": referer,
            "User-Agent": self.credentials.user_agent,
        }

    def _update_session_in_memory(self, headers: Any) -> None:
        with self._state_lock:
            self._update_session_locked(headers)

    def _update_session_locked(self, headers: Any) -> None:
        values = []
        getter = getattr(headers, "get_all", None)
        if callable(getter):
            values = getter("Set-Cookie", [])
        elif headers and headers.get("Set-Cookie"):
            values = [headers.get("Set-Cookie")]
        for raw in values:
            parsed = http.cookies.SimpleCookie()
            try:
                parsed.load(str(raw))
            except http.cookies.CookieError:
                continue
            if "PHPSESSID" not in parsed:
                continue
            next_value = parsed["PHPSESSID"].value
            if re.fullmatch(r"[A-Za-z0-9,-]{16,256}", next_value):
                if next_value != self.credentials.session_id:
                    self.credentials.session_id = next_value
                    self.session_rotated = True

    def request(self, path: str, expected_marker: str) -> str:
        path = validate_read_only_path(path)
        last_network_failure = False
        for attempt in range(self.retries + 1):
            with self._state_lock:
                if self._auth_failed:
                    raise SyncFailure("auth_required")
                self.request_count += 1
            request = urllib.request.Request(
                BASE_URL + path,
                headers=self._headers(path),
                method="GET",
            )
            try:
                with self.opener.open(
                    request, timeout=self.timeout_seconds
                ) as response:
                    status = int(response.status)
                    headers = response.headers
                    body = _read_limited(response)
            except urllib.error.HTTPError as error:
                status = int(error.code)
                headers = error.headers
                body = _read_limited(error)
            except (urllib.error.URLError, TimeoutError, socket.timeout, http.client.HTTPException, OSError):
                last_network_failure = True
                if attempt < self.retries:
                    time.sleep(min(2**attempt, 3))
                    continue
                raise SyncFailure("network_error")

            self._update_session_in_memory(headers)
            text = body.decode("utf-8", "replace")
            if _is_auth_response(status, headers, text):
                with self._state_lock:
                    self._auth_failed = True
                raise SyncFailure("auth_required")
            if status >= 500 and attempt < self.retries:
                time.sleep(min(2**attempt, 3))
                continue
            if status != 200:
                raise SyncFailure("http_error")
            if expected_marker not in text:
                raise SyncFailure("source_changed")
            return text
        if last_network_failure:
            raise SyncFailure("network_error")
        raise SyncFailure("http_error")

    def _request_index_page(
        self,
        path: str,
        referer_path: str,
        customer_id: str,
    ) -> str:
        if not re.fullmatch(r"[1-9][0-9]{0,19}", customer_id):
            raise SyncFailure("configuration_error")
        body = urlencode({"customerid": customer_id}).encode("ascii")
        last_network_failure = False
        for attempt in range(self.retries + 1):
            with self._state_lock:
                if self._auth_failed:
                    raise SyncFailure("auth_required")
                self.request_count += 1
            headers = self._headers(path)
            headers.update(
                {
                    "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
                    "Referer": BASE_URL + referer_path,
                    "X-Requested-With": "XMLHttpRequest",
                }
            )
            request = urllib.request.Request(
                BASE_URL + path,
                data=body,
                headers=headers,
                method="POST",
            )
            try:
                with self.opener.open(
                    request, timeout=self.timeout_seconds
                ) as response:
                    status = int(response.status)
                    response_headers = response.headers
                    response_body = _read_limited(response)
            except urllib.error.HTTPError as error:
                status = int(error.code)
                response_headers = error.headers
                response_body = _read_limited(error)
            except (urllib.error.URLError, TimeoutError, socket.timeout, http.client.HTTPException, OSError):
                last_network_failure = True
                if attempt < self.retries:
                    time.sleep(min(2**attempt, 3))
                    continue
                raise SyncFailure("network_error")

            self._update_session_in_memory(response_headers)
            text = response_body.decode("utf-8", "replace")
            if _is_auth_response(status, response_headers, text):
                with self._state_lock:
                    self._auth_failed = True
                raise SyncFailure("auth_required")
            if status >= 500 and attempt < self.retries:
                time.sleep(min(2**attempt, 3))
                continue
            if status != 200:
                raise SyncFailure("http_error")
            return text
        if last_network_failure:
            raise SyncFailure("network_error")
        raise SyncFailure("http_error")

    def request_attendance_page(self, offset: int, customer_id: str) -> str:
        if not isinstance(offset, int):
            raise SyncFailure("configuration_error")
        path = validate_attendance_page_path(f"{ATTENDANCE_MORE_PREFIX}{offset}")
        return self._request_index_page(path, ATTENDANCE_PATH, customer_id)

    def request_booking_page(self, offset: int, customer_id: str) -> str:
        if not isinstance(offset, int):
            raise SyncFailure("configuration_error")
        path = validate_booking_page_path(f"{BOOKING_MORE_PREFIX}{offset}")
        return self._request_index_page(path, BOOKING_PATH, customer_id)


class FixtureSource:
    def __init__(self, fixture_dir: Path):
        self.fixture_dir = fixture_dir
        self.session_rotated = False
        self.request_count = 0

    def request(self, path: str, expected_marker: str) -> str:
        path = validate_read_only_path(path)
        self.request_count += 1
        if path == ATTENDANCE_PATH:
            fixture = self.fixture_dir / "attendance.html"
        elif path == BOOKING_PATH:
            fixture = self.fixture_dir / "booking.html"
        elif path == MEMBERSHIP_PATH:
            fixture = self.fixture_dir / "membership.html"
        elif timetable_match := TIMETABLE_PATH_PATTERN.fullmatch(path):
            fixture = self.fixture_dir / "timetable" / f"{timetable_match.group(1)}.html"
            if not fixture.exists():
                fixture = self.fixture_dir / "timetable" / "default.html"
        else:
            match = DETAIL_PATH_PATTERN.fullmatch(path)
            if not match:
                raise SyncFailure("configuration_error")
            fixture = self.fixture_dir / "details" / f"{match.group(1)}.html"
        try:
            text = fixture.read_text(encoding="utf-8")
        except OSError:
            raise SyncFailure("parse_error")
        if expected_marker not in text:
            raise SyncFailure("source_changed")
        return text

    def request_attendance_page(self, offset: int, customer_id: str) -> str:
        validate_attendance_page_path(f"{ATTENDANCE_MORE_PREFIX}{offset}")
        if not re.fullmatch(r"[1-9][0-9]{0,19}", customer_id):
            raise SyncFailure("configuration_error")
        self.request_count += 1
        try:
            return (self.fixture_dir / "attendance-pages" / f"{offset}.html").read_text(
                encoding="utf-8"
            )
        except OSError:
            raise SyncFailure("parse_error")

    def request_booking_page(self, offset: int, customer_id: str) -> str:
        validate_booking_page_path(f"{BOOKING_MORE_PREFIX}{offset}")
        if not re.fullmatch(r"[1-9][0-9]{0,19}", customer_id):
            raise SyncFailure("configuration_error")
        self.request_count += 1
        try:
            return (self.fixture_dir / "booking-pages" / f"{offset}.html").read_text(
                encoding="utf-8"
            )
        except OSError:
            raise SyncFailure("parse_error")


class DetailLinkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.current_href: str | None = None
        self.current_parts: list[str] = []
        self.current_course_parts: list[str] = []
        self.in_course = False
        self.links: list[dict[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]):
        values = dict(attrs)
        if tag == "a":
            href = values.get("href") or ""
            parts = urlsplit(html.unescape(href))
            path = parts.path if parts.scheme or parts.netloc else href.split("?", 1)[0]
            if DETAIL_PATH_PATTERN.fullmatch(path):
                self.current_href = path
                self.current_parts = []
                self.current_course_parts = []
        elif tag == "p" and self.current_href:
            self.in_course = True

    def handle_endtag(self, tag: str):
        if tag == "p":
            self.in_course = False
        elif tag == "a" and self.current_href:
            text = normalize_space("".join(self.current_parts))
            course = normalize_space("".join(self.current_course_parts))
            date_match = re.search(r"\b(20\d{2}-\d{2}-\d{2})\b", text)
            status = next(
                (
                    label
                    for label in ("已预约", "排队中", "候补中", "已上课", "已完成", "已取消")
                    if label in text
                ),
                "",
            )
            self.links.append(
                {
                    "detailPath": self.current_href,
                    "sourceRecordId": self.current_href.rsplit("/", 1)[-1],
                    "courseName": course,
                    "date": date_match.group(1) if date_match else "",
                    "status": status,
                    "text": text,
                }
            )
            self.current_href = None
            self.current_parts = []
            self.current_course_parts = []

    def handle_data(self, data: str):
        if self.current_href:
            self.current_parts.append(data)
            if self.in_course:
                self.current_course_parts.append(data)


class AttendanceSummaryParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack: list[set[str]] = []
        self.current: dict[str, list[str]] | None = None
        self.root_depth = 0
        self.section: str | None = None
        self.rows: list[dict[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]):
        classes = set((dict(attrs).get("class") or "").split())
        self.stack.append(classes)
        if self.current is None and "weui-cell" in classes:
            self.current = {"course": [], "date": []}
            self.root_depth = len(self.stack)
        elif self.current is not None:
            if "weui-cell__bd" in classes:
                self.section = "course"
            elif "weui-cell__ft" in classes:
                self.section = "date"

    def handle_endtag(self, tag: str):
        if not self.stack:
            return
        classes = self.stack[-1]
        if self.current is not None:
            if "weui-cell__bd" in classes or "weui-cell__ft" in classes:
                self.section = None
            if len(self.stack) == self.root_depth:
                course = normalize_space("".join(self.current["course"]))
                date_text = normalize_space("".join(self.current["date"]))
                date_match = re.fullmatch(r"(20\d{2}-\d{2}-\d{2})", date_text)
                if not course or not date_match:
                    raise SyncFailure("source_changed")
                try:
                    date.fromisoformat(date_match.group(1))
                except ValueError:
                    raise SyncFailure("source_changed")
                self.rows.append(
                    {
                        "courseName": course,
                        "date": date_match.group(1),
                        "summaryOnly": "true",
                    }
                )
                self.current = None
                self.root_depth = 0
                self.section = None
        self.stack.pop()

    def handle_data(self, data: str):
        if self.current is not None and self.section:
            self.current[self.section].append(data)


class DetailCellParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.div_stack: list[set[str]] = []
        self.current: dict[str, list[str]] | None = None
        self.root_depth = 0
        self.section: str | None = None
        self.cells: list[tuple[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]):
        if tag != "div":
            return
        classes = set((dict(attrs).get("class") or "").split())
        self.div_stack.append(classes)
        if self.current is None and "weui-cell" in classes:
            self.current = {"label": [], "value": []}
            self.root_depth = len(self.div_stack)
        elif self.current is not None:
            if "weui-cell__bd" in classes:
                self.section = "label"
            elif "weui-cell__ft" in classes:
                self.section = "value"

    def handle_endtag(self, tag: str):
        if tag != "div" or not self.div_stack:
            return
        classes = self.div_stack[-1]
        if self.current is not None:
            if "weui-cell__bd" in classes or "weui-cell__ft" in classes:
                self.section = None
            if len(self.div_stack) == self.root_depth:
                label = normalize_space("".join(self.current["label"]))
                value = normalize_space("".join(self.current["value"]))
                if label:
                    self.cells.append((label, value))
                self.current = None
                self.root_depth = 0
                self.section = None
        self.div_stack.pop()

    def handle_data(self, data: str):
        if self.current is not None and self.section:
            self.current[self.section].append(data)


class MembershipCardParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.current_href: str | None = None
        self.current_parts: list[str] = []
        self.cards: list[list[str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]):
        if tag != "a":
            return
        href = html.unescape(dict(attrs).get("href") or "")
        path = urlsplit(href).path if href else ""
        if re.fullmatch(
            rf"/gm/weixin/my/mycardone/{STORE_ID}/[1-9][0-9]{{0,19}}",
            path,
        ):
            self.current_href = path
            self.current_parts = []

    def handle_endtag(self, tag: str):
        if tag == "a" and self.current_href:
            parts = [
                normalize_space(value)
                for value in self.current_parts
                if normalize_space(value)
            ]
            if parts:
                self.cards.append(parts)
            self.current_href = None
            self.current_parts = []

    def handle_data(self, data: str):
        if self.current_href:
            self.current_parts.append(data)


def is_timetable_avatar(value: Any) -> bool:
    if not isinstance(value, str):
        return False
    if TIMETABLE_AVATAR_URL.fullmatch(value):
        return True
    if not value.startswith(INLINE_AVATAR_PREFIX) or len(value) > 16_384:
        return False
    try:
        jpeg = base64.b64decode(value[len(INLINE_AVATAR_PREFIX):], validate=True)
    except binascii.Error:
        return False
    return jpeg.startswith(b"\xff\xd8\xff") and jpeg.endswith(b"\xff\xd9")


class TimetableParser(HTMLParser):
    def __init__(self, *, include_avatars: bool = False):
        super().__init__()
        self.include_avatars = include_avatars
        self.avatar_urls: list[str] = []
        self.div_stack: list[dict[str, Any]] = []
        self.current_nodes: list[dict[str, Any]] | None = None
        self.courses: list[dict[str, Any]] = []
        self.selector_dates: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]):
        if tag == "img" and self.include_avatars and self.current_nodes is not None:
            src = dict(attrs).get("src")
            if (
                len(self.avatar_urls) < MAX_TIMETABLE_AVATARS
                and any(node.get("avatar_roster") for node in self.div_stack)
                and is_timetable_avatar(src)
            ):
                self.avatar_urls.append(src)
        if tag != "div":
            return
        values = dict(attrs)
        classes = set((values.get("class") or "").split())
        node = {"classes": classes, "parts": []}
        self.div_stack.append(node)
        if "dateslide" in classes:
            raw_date = normalize_space(values.get("date") or "")
            if re.fullmatch(r"20\d{2}-\d{2}-\d{2}", raw_date):
                self.selector_dates.append(raw_date)
        if self.current_nodes is None and "classtable" in classes:
            self.current_nodes = [node]
        elif self.current_nodes is not None:
            if self.include_avatars and "collapse" in classes:
                node["avatar_roster"] = bool(re.fullmatch(r"collapse_[0-9]+", values.get("id") or ""))
            self.current_nodes.append(node)

    def handle_endtag(self, tag: str):
        if tag != "div" or not self.div_stack:
            return
        node = self.div_stack.pop()
        if self.current_nodes is not None and "classtable" in node["classes"]:
            course = self._parse_course(self.current_nodes)
            if self.avatar_urls:
                course["bookedAvatarUrls"] = self.avatar_urls
                self.avatar_urls = []
            self.courses.append(course)
            self.current_nodes = None

    def handle_data(self, data: str):
        if self.current_nodes is None:
            return
        for node in self.div_stack:
            node["parts"].append(data)

    @staticmethod
    def _node_text(node: dict[str, Any]) -> str:
        return normalize_space("".join(node["parts"]))

    def _parse_course(self, nodes: list[dict[str, Any]]) -> dict[str, Any]:
        def first_with_class(class_name: str) -> str:
            return next(
                (
                    self._node_text(node)
                    for node in nodes
                    if class_name in node["classes"] and self._node_text(node)
                ),
                "",
            )

        root_text = self._node_text(nodes[0])
        time_text = first_with_class("timelinear")
        course_name = first_with_class("coursediv")
        time_match = re.fullmatch(
            r"([01]\d|2[0-3]):([0-5]\d)\s*[~～—–-]\s*"
            r"([01]\d|2[0-3]):([0-5]\d)",
            time_text,
        )
        if not course_name or not time_match:
            raise SyncFailure("parse_error")
        start_minutes = int(time_match.group(1)) * 60 + int(time_match.group(2))
        end_minutes = int(time_match.group(3)) * 60 + int(time_match.group(4))
        if end_minutes < start_minutes:
            end_minutes += 24 * 60
        duration = end_minutes - start_minutes
        if not 0 < duration <= 8 * 60:
            raise SyncFailure("parse_error")

        fields: dict[str, str] = {}
        for node in nodes:
            if not {"form_row", "small"}.issubset(node["classes"]):
                continue
            value = self._node_text(node)
            for label in ("老师/教练", "教室/场地"):
                if value.startswith(label):
                    fields[label] = normalize_space(value[len(label) :])

        capacity_match = re.search(r"(?<!\d)(\d+)\s*/\s*(\d+)(?!\d)", root_text)
        waitlist_match = re.search(r"(?:排队\s*)?Wait\s*(\d+)", root_text, re.IGNORECASE)
        if "未满人数已取消" in root_text or "已取消" in root_text:
            availability = "cancelled"
        elif "您已预约" in root_text:
            availability = "booked"
        elif "过期" in root_text:
            availability = "past"
        elif any(marker in root_text for marker in ("您已排队", "排队中", "等候中")):
            availability = "waitlist"
        elif "排队" in root_text:
            availability = "queue_available"
        elif "已满" in root_text:
            availability = "full"
        else:
            availability = "available"

        course_type, level = classify_course(course_name)
        return {
            "courseName": course_name,
            "courseType": course_type,
            "level": level,
            "startTime": f"{time_match.group(1)}:{time_match.group(2)}",
            "endTime": f"{time_match.group(3)}:{time_match.group(4)}",
            "durationMinutes": duration,
            "teacher": fields.get("老师/教练", ""),
            "venue": fields.get("教室/场地", ""),
            "bookedCount": int(capacity_match.group(1)) if capacity_match else None,
            "capacity": int(capacity_match.group(2)) if capacity_match else None,
            "waitlistCount": int(waitlist_match.group(1)) if waitlist_match else None,
            "availability": availability,
        }


def parse_index(text: str, kind: str) -> list[dict[str, str]]:
    parser = DetailLinkParser()
    try:
        parser.feed(text)
    except Exception:
        raise SyncFailure("parse_error")
    unique: dict[str, dict[str, str]] = {}
    for item in parser.links:
        source_id = item["sourceRecordId"]
        if source_id in unique:
            raise SyncFailure("duplicate_key")
        unique[source_id] = item

    return list(unique.values())


def parse_booking_pagination_contract(
    text: str,
) -> tuple[int, str] | None:
    if "newbookrecord" not in text.lower():
        return None
    endpoint = re.search(
        r"url\s*:\s*['\"](?:"
        + re.escape(BASE_URL)
        + r")?"
        + re.escape(BOOKING_MORE_PREFIX)
        + r"['\"]\s*\+\s*totalbook\b",
        text,
        re.IGNORECASE,
    )
    total_match = re.search(
        r"\btotalbook\s*<\s*(0|[1-9][0-9]{0,2})\b",
        text,
        re.IGNORECASE,
    )
    customer_match = re.search(
        r"['\"]?customerid['\"]?\s*:\s*['\"]?([1-9][0-9]{0,19})['\"]?",
        text,
        re.IGNORECASE,
    )
    if not endpoint or not total_match or not customer_match:
        raise SyncFailure("source_changed")
    total = int(total_match.group(1))
    if total > MAX_BOOKING_RECORDS:
        raise SyncFailure("source_changed")
    return total, customer_match.group(1)


def fetch_active_booking_index(
    source: WendaSource | FixtureSource,
) -> list[dict[str, str]]:
    html_text = source.request(BOOKING_PATH, "约课记录")
    first_page = parse_index(html_text, "booking")
    contract = parse_booking_pagination_contract(html_text)
    if contract is None:
        if len(first_page) >= 10 and hasattr(source, "request_booking_page"):
            raise SyncFailure("source_changed")
        all_records = first_page
    else:
        total, customer_id = contract
        if len(first_page) > total:
            raise SyncFailure("source_changed")
        loaded_count = len(first_page)
        pages = 0
        unique = {item["sourceRecordId"]: item for item in first_page}
        while loaded_count < total:
            pages += 1
            if pages > MAX_BOOKING_PAGES:
                raise SyncFailure("source_changed")
            page_text = source.request_booking_page(loaded_count, customer_id)
            page_records = parse_index(page_text, "booking")
            if not page_records:
                raise SyncFailure("source_changed")
            loaded_count += len(page_records)
            if loaded_count > total:
                raise SyncFailure("source_changed")
            for item in page_records:
                source_id = item["sourceRecordId"]
                existing = unique.get(source_id)
                if existing is not None and existing != item:
                    raise SyncFailure("source_changed")
                unique.setdefault(source_id, item)
        if loaded_count != total:
            raise SyncFailure("source_changed")
        all_records = list(unique.values())
    return [
        item
        for item in all_records
        if item.get("status") in {"已预约", "排队中", "候补中"}
    ]


def parse_attendance_total(text: str) -> int:
    total_match = re.search(r"共\s*(\d+)\s*次", text)
    if not total_match:
        raise SyncFailure("source_changed")
    total = int(total_match.group(1))
    if total > MAX_ATTENDANCE_RECORDS:
        raise SyncFailure("source_changed")
    return total


def parse_attendance_pagination_contract(text: str) -> str:
    endpoint = re.escape(BASE_URL + ATTENDANCE_MORE_PREFIX)
    if not re.search(
        rf"url\s*:\s*['\"]{endpoint}['\"]\s*\+\s*totalcheck\b",
        text,
        re.IGNORECASE,
    ):
        raise SyncFailure("source_changed")
    if not re.search(
        r"(?:type|method)\s*:\s*['\"]post['\"]", text, re.IGNORECASE
    ):
        raise SyncFailure("source_changed")
    customer_match = re.search(
        r"['\"]?customerid['\"]?\s*:\s*['\"]?([1-9][0-9]{0,19})['\"]?",
        text,
        re.IGNORECASE,
    )
    if not customer_match:
        raise SyncFailure("source_changed")
    return customer_match.group(1)


def parse_attendance_summary_page(text: str) -> list[dict[str, str]]:
    parser = AttendanceSummaryParser()
    try:
        parser.feed(text)
    except SyncFailure:
        raise
    except Exception:
        raise SyncFailure("parse_error")
    if not parser.rows:
        raise SyncFailure("source_changed")
    return parser.rows


def fetch_attendance_index(
    source: WendaSource | FixtureSource,
) -> list[dict[str, str]]:
    html_text = source.request(ATTENDANCE_PATH, "上课记录")
    details = parse_index(html_text, "attendance")
    total = parse_attendance_total(html_text)
    if len(details) > total:
        raise SyncFailure("source_changed")
    if len(details) == total:
        return details

    customer_id = parse_attendance_pagination_contract(html_text)
    rows: list[dict[str, str]] = list(details)
    pages = 0
    while len(rows) < total:
        pages += 1
        if pages > MAX_ATTENDANCE_PAGES:
            raise SyncFailure("source_changed")
        page_text = source.request_attendance_page(len(rows), customer_id)
        summaries = parse_attendance_summary_page(page_text)
        if len(rows) + len(summaries) > total:
            raise SyncFailure("source_changed")
        rows.extend(summaries)
    if len(rows) != total:
        raise SyncFailure("source_changed")
    return rows


def resolve_attendance_summaries(
    index: list[dict[str, str]], ledger_records: list[dict[str, Any]]
) -> list[dict[str, str]]:
    represented_ids = {
        item["sourceRecordId"] for item in index if item.get("sourceRecordId")
    }
    resolved: list[dict[str, str]] = []
    for item in index:
        if item.get("summaryOnly") != "true":
            resolved.append(item)
            continue
        candidates = []
        for record in ledger_records:
            source_id = str((record.get("source") or {}).get("attendanceRecordId") or "")
            if (
                not source_id
                or source_id in represented_ids
                or record.get("keySource") == "manual"
                or record.get("date") != item.get("date")
                or normalize_space(str(record.get("courseName") or ""))
                != normalize_space(item.get("courseName") or "")
            ):
                continue
            candidates.append(source_id)
        if len(candidates) != 1:
            raise SyncFailure("source_changed")
        source_id = candidates[0]
        represented_ids.add(source_id)
        resolved.append({**item, "sourceRecordId": source_id})
    return resolved


def parse_detail(text: str, source_record_id: str) -> dict[str, Any]:
    parser = DetailCellParser()
    try:
        parser.feed(text)
    except Exception:
        raise SyncFailure("parse_error")
    fields = {normalize_space(label): normalize_space(value) for label, value in parser.cells}
    aliases = {
        "courseName": ("课程名称",),
        "dateText": ("课程日期",),
        "timeText": ("课程时间",),
        "teacher": ("教师名称", "老师名称"),
        "venue": ("场地名称", "教室名称"),
        "studio": ("门店名称", "门店"),
        "bookingStatus": ("预约状态",),
        "bookedAt": ("预约时间",),
        "attendedAt": ("上课时间", "签到时间"),
        "cancelDeadline": ("取消时间",),
    }
    result: dict[str, Any] = {"sourceRecordId": source_record_id}
    # Only the per-lesson card can establish the special rate. Never infer it
    # from the cards currently in the wallet or publish the raw field.
    if [value for label, value in parser.cells if label == "卡项名称"] == ["2026特别年卡"]:
        result["specialAnnualCard"] = True
    for target, candidates in aliases.items():
        result[target] = next(
            (fields[candidate] for candidate in candidates if candidate in fields),
            "",
        )

    date_match = re.search(r"\b(20\d{2}-\d{2}-\d{2})\b", result["dateText"])
    if not result["courseName"] or not date_match:
        raise SyncFailure("parse_error")
    result["date"] = date_match.group(1)
    try:
        date.fromisoformat(result["date"])
    except ValueError:
        raise SyncFailure("parse_error")

    time_match = re.search(
        r"([01]\d|2[0-3]):([0-5]\d)\s*[~～—–-]\s*([01]\d|2[0-3]):([0-5]\d)",
        result["timeText"],
    )
    if time_match:
        start_minutes = int(time_match.group(1)) * 60 + int(time_match.group(2))
        end_minutes = int(time_match.group(3)) * 60 + int(time_match.group(4))
        if end_minutes < start_minutes:
            end_minutes += 24 * 60
        duration = end_minutes - start_minutes
        if not 0 < duration <= 8 * 60:
            raise SyncFailure("parse_error")
        result["startTime"] = f"{time_match.group(1)}:{time_match.group(2)}"
        result["endTime"] = f"{time_match.group(3)}:{time_match.group(4)}"
        result["durationMinutes"] = duration
    else:
        result["startTime"] = ""
        result["endTime"] = ""
        result["durationMinutes"] = None
    return result


def parse_membership(text: str) -> list[dict[str, Any]]:
    parser = MembershipCardParser()
    try:
        parser.feed(text)
    except Exception:
        raise SyncFailure("parse_error")
    cards: list[dict[str, Any]] = []
    for parts in parser.cards:
        combined = normalize_space(" ".join(parts))
        card_status = next(
            (
                status
                for label, status in (("使用中", "active"), ("已失效", "expired"), ("未激活", "unactivated"))
                if any(normalize_space(part) == label for part in parts)
            ),
            None,
        )
        validity = re.search(
            r"有效期\s*[:：]?\s*(20\d{2}-\d{2}-\d{2})"
            r"\s*[~～—–]\s*(20\d{2}-\d{2}-\d{2})",
            combined,
        )
        balance = re.search(
            r"卡内余\s*[:：]?\s*(\d+)\s*次\s*/\s*总\s*(\d+)\s*次",
            combined,
        )
        remaining_balance = re.search(
            r"卡内余\s*[:：]?\s*(\d+)\s*次",
            combined,
        )
        name = next(
            (
                part
                for part in parts
                if "有效期" not in part
                and "卡内余" not in part
                and normalize_space(part) not in {"使用中", "已失效", "未激活"}
            ),
            "",
        )
        blank_unactivated_validity = card_status == "unactivated" and any(
            re.fullmatch(r"有效期\s*[:：]?\s*[~～—–]", normalize_space(part))
            for part in parts
        )
        if not name or (not validity and not blank_unactivated_validity) or not remaining_balance:
            raise SyncFailure("source_changed")
        if card_status is None:
            card_status = "active" if balance else None
        if card_status is None or (card_status == "active" and not balance):
            raise SyncFailure("source_changed")
        valid_from, valid_through = validity.groups() if validity else (None, None)
        remaining = int(remaining_balance.group(1))
        total = int(balance.group(2)) if balance else None
        used = total - remaining if total is not None else None
        try:
            if validity:
                date.fromisoformat(valid_from)
                date.fromisoformat(valid_through)
        except ValueError:
            raise SyncFailure("parse_error")
        if (
            (validity is not None and valid_through < valid_from)
            or remaining < 0
            or (total is not None and (total <= 0 or remaining > total))
        ):
            raise SyncFailure("parse_error")
        cards.append(
            {
                "name": name,
                "cardStatus": card_status,
                "validFrom": valid_from,
                "validThrough": valid_through,
                "remainingClasses": remaining,
                "totalClasses": total,
                "usedClasses": used,
            }
        )
    return cards


def parse_timetable(text: str, course_date: str, *, include_avatars: bool = False) -> dict[str, Any]:
    try:
        parsed_date = date.fromisoformat(course_date)
    except ValueError:
        raise SyncFailure("configuration_error")
    parser = TimetableParser(include_avatars=include_avatars)
    try:
        parser.feed(text)
    except SyncFailure:
        raise
    except Exception:
        raise SyncFailure("parse_error")
    records = [
        {
            **record,
            "date": parsed_date.isoformat(),
        }
        for record in parser.courses
    ]
    records.sort(
        key=lambda item: (
            item["startTime"],
            item["endTime"],
            item["courseName"],
            item["teacher"],
            item["venue"],
        )
    )
    selector_dates = sorted(set(parser.selector_dates))
    return {
        "date": parsed_date.isoformat(),
        "records": records,
        "selectorDates": selector_dates,
    }


def parse_cancellation_rule(
    raw_value: str,
    course_date: str,
    start_time: str,
) -> dict[str, Any]:
    rule_text = normalize_space(raw_value)
    result = {
        "cancelRuleText": rule_text,
        "cancelHoursBefore": None,
        "cancelDeadlineAt": None,
    }
    match = re.search(r"课前\s*(\d+)\s*小时(?:前)?可取消", rule_text)
    if not match or not start_time:
        return result
    hours_before = int(match.group(1))
    if not 0 < hours_before <= 168:
        return result
    try:
        starts_at = datetime.fromisoformat(f"{course_date}T{start_time}").replace(
            tzinfo=TIMEZONE
        )
    except ValueError:
        return result
    result["cancelHoursBefore"] = hours_before
    result["cancelDeadlineAt"] = (
        starts_at - timedelta(hours=hours_before)
    ).isoformat(timespec="minutes")
    return result


def classify_course(course_name: str) -> tuple[str, str]:
    normalized = normalize_course_name(course_name)
    if any(
        marker in normalized
        for marker in ("软开", "柔韧", "前后腿", "横叉", "竖叉")
    ):
        course_type = "soft_open"
    elif "芭蕾" in normalized:
        course_type = "ballet"
    elif any(marker in normalized for marker in ("肌肉素质", "体能", "力量")):
        course_type = "conditioning"
    elif any(marker in normalized for marker in ("技术技巧", "足尖", "技巧专项")):
        course_type = "technique"
    else:
        course_type = "other"

    compact = re.sub(r"\s+", "", normalized)
    if re.search(r"L1[.]5(?!\d)", compact):
        level = "L1.5"
    else:
        level_match = re.search(r"L([1-5])(?![.\d])", compact)
        level = f"L{level_match.group(1)}" if level_match else "none"
    return course_type, level


def stable_key(record: dict[str, Any]) -> tuple[str, bool]:
    source_id = str(record.get("sourceRecordId", "")).strip()
    if source_id:
        return f"attendance:{source_id}", False
    course_instance_id = str(record.get("courseInstanceId", "")).strip()
    if course_instance_id:
        return f"class:{course_instance_id}", False
    components = [
        normalize_space(str(record.get("studio", ""))).lower(),
        str(record.get("date", "")),
        str(record.get("startTime", "")),
        str(record.get("endTime", "")),
        normalize_course_name(str(record.get("courseName", ""))),
        normalize_space(str(record.get("teacher", ""))).lower(),
    ]
    if not all(components[1:5]):
        raise SyncFailure("parse_error")
    digest = hashlib.sha256("\x1f".join(components).encode("utf-8")).hexdigest()
    return f"fallback:{digest}", True


def normalize_attendance(
    detail: dict[str, Any],
    observed_at: str,
    existing: dict[str, Any] | None = None,
) -> dict[str, Any]:
    status = normalize_space(detail.get("bookingStatus", ""))
    if status not in {"已上课", "已完成"}:
        raise SyncFailure("source_changed")
    course_type, level = classify_course(detail["courseName"])
    teacher = attendance_teacher(detail)
    key, fallback = stable_key({**detail, "teacher": teacher})
    record = {
        "stableKey": key,
        "keySource": "fallback" if fallback else "source_record_id",
        "source": {
            "attendanceRecordId": detail.get("sourceRecordId") or None,
            "courseInstanceId": detail.get("courseInstanceId") or None,
        },
        "courseName": normalize_space(detail["courseName"]),
        "courseType": course_type,
        "level": level,
        "date": detail["date"],
        "startTime": detail.get("startTime") or "",
        "endTime": detail.get("endTime") or "",
        "durationMinutes": detail.get("durationMinutes"),
        "teacher": teacher,
        "venue": normalize_space(detail.get("venue", "")),
        "studio": normalize_space(detail.get("studio", "")),
        "attendanceStatus": "attended",
        "specialAnnualCard": detail.get("specialAnnualCard") is True,
        "bookedAt": normalize_space(detail.get("bookedAt", "")),
        "attendedAt": normalize_space(detail.get("attendedAt", "")),
        "firstSeenAt": (existing or {}).get("firstSeenAt") or observed_at,
        "lastSeenAt": observed_at,
        "missingFullSyncCount": 0,
        "recordState": "active",
    }
    return record


def attendance_teacher(record: dict[str, Any]) -> str:
    override_key = (
        str(record.get("date", "")),
        str(record.get("startTime", "")),
        str(record.get("endTime", "")),
        normalize_course_name(str(record.get("courseName", ""))),
    )
    return (
        ATTENDANCE_TEACHER_OVERRIDES.get(override_key)
        or normalize_space(str(record.get("teacher", "")))
        or DEFAULT_ATTENDANCE_TEACHER
    )


def is_attendance_excluded(record: dict[str, Any]) -> bool:
    exclusion_key = (
        str(record.get("date", "")),
        str(record.get("startTime", "")),
        str(record.get("endTime", "")),
        normalize_course_name(str(record.get("courseName", ""))),
        normalize_space(str(record.get("venue", ""))),
    )
    return exclusion_key in ATTENDANCE_EXCLUSIONS


def normalize_manual_attendance(
    detail: dict[str, Any], observed_at: str
) -> dict[str, Any]:
    course_name = normalize_space(str(detail.get("courseName", "")))
    day = str(detail.get("date", ""))
    start_time = str(detail.get("startTime", ""))
    end_time = str(detail.get("endTime", ""))
    teacher = normalize_space(str(detail.get("teacher", "")))
    if (
        not course_name
        or not teacher
        or not re.fullmatch(r"20\d{2}-\d{2}-\d{2}", day)
        or not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", start_time)
        or not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", end_time)
    ):
        raise SyncFailure("configuration_error")
    try:
        date.fromisoformat(day)
    except ValueError:
        raise SyncFailure("configuration_error")
    start_minutes = int(start_time[:2]) * 60 + int(start_time[3:])
    end_minutes = int(end_time[:2]) * 60 + int(end_time[3:])
    duration = end_minutes - start_minutes
    if not 0 < duration <= 8 * 60:
        raise SyncFailure("configuration_error")
    course_type, level = classify_course(course_name)
    components = [day, start_time, end_time, normalize_course_name(course_name), teacher]
    digest = hashlib.sha256("\x1f".join(components).encode("utf-8")).hexdigest()
    return {
        "stableKey": f"manual:{digest}",
        "keySource": "manual",
        "source": {"manual": True},
        "courseName": course_name,
        "courseType": course_type,
        "level": level,
        "date": day,
        "startTime": start_time,
        "endTime": end_time,
        "durationMinutes": duration,
        "teacher": teacher,
        "venue": normalize_space(str(detail.get("venue", ""))),
        "studio": normalize_space(str(detail.get("studio", ""))),
        "attendanceStatus": "attended",
        "bookedAt": "",
        "attendedAt": "",
        "firstSeenAt": observed_at,
        "lastSeenAt": observed_at,
        "missingFullSyncCount": 0,
        "recordState": "active",
    }


def normalize_manual_plan(detail: dict[str, Any], observed_at: str) -> dict[str, Any]:
    record = normalize_manual_attendance(detail, observed_at)
    record["recordState"] = "planned"
    record["attendanceStatus"] = "planned"
    return record


def normalize_upcoming(detail: dict[str, Any]) -> dict[str, Any] | None:
    raw_status = normalize_space(detail.get("bookingStatus", ""))
    statuses = {
        "已预约": "booked",
        "排队中": "waitlist",
        "候补中": "waitlist",
    }
    normalized_status = (
        "waitlist" if raw_status.startswith("等候中") else statuses.get(raw_status)
    )
    if normalized_status is None:
        return None
    queue_match = re.search(
        r"排队序号\s*(\d+)",
        raw_status,
    )
    cancellation = parse_cancellation_rule(
        detail.get("cancelDeadline", ""),
        detail["date"],
        detail.get("startTime") or "",
    )
    course_type, level = classify_course(detail["courseName"])
    key = "booking:" + str(detail.get("sourceRecordId") or "")
    return {
        "stableKey": key,
        "source": {"bookingRecordId": detail.get("sourceRecordId") or None},
        "courseName": normalize_space(detail["courseName"]),
        "courseType": course_type,
        "level": level,
        "date": detail["date"],
        "startTime": detail.get("startTime") or "",
        "endTime": detail.get("endTime") or "",
        "durationMinutes": detail.get("durationMinutes"),
        "teacher": normalize_space(detail.get("teacher", "")),
        "venue": normalize_space(detail.get("venue", "")),
        "studio": normalize_space(detail.get("studio", "")),
        "bookingStatus": normalized_status,
        "specialAnnualCard": detail.get("specialAnnualCard") is True,
        "waitlistPosition": (
            int(queue_match.group(1))
            if normalized_status == "waitlist" and queue_match
            else None
        ),
        **cancellation,
    }


def fetch_active_bookings(
    source: Any,
    *,
    target_dates: set[str] | None = None,
    detail_cache: dict[str, dict[str, Any]] | None = None,
    max_records: int = MAX_BOOKING_RECORDS,
    max_workers: int = 1,
) -> list[dict[str, Any]]:
    if (
        not isinstance(max_records, int)
        or isinstance(max_records, bool)
        or max_records < 1
        or not isinstance(max_workers, int)
        or isinstance(max_workers, bool)
        or not 1 <= max_workers <= 8
    ):
        raise SyncFailure("configuration_error")
    active = [
        item
        for item in fetch_active_booking_index(source)
        if target_dates is None or item.get("date") in target_dates
    ]
    if len(active) > max_records:
        raise SyncFailure("source_changed")

    def load_detail(item: dict[str, str]) -> dict[str, Any] | None:
        source_id = item["sourceRecordId"]
        detail = detail_cache.get(source_id) if detail_cache is not None else None
        if detail is None:
            detail_html = source.request(item["detailPath"], "约课记录明细")
            detail = parse_detail(detail_html, source_id)
            if detail_cache is not None:
                detail_cache[source_id] = detail
        return normalize_upcoming(detail)

    if max_workers == 1 or len(active) < 2:
        records = [load_detail(item) for item in active]
    else:
        with ThreadPoolExecutor(
            max_workers=min(max_workers, len(active))
        ) as executor:
            records = list(executor.map(load_detail, active))
    normalized = [record for record in records if record is not None]
    normalized.sort(
        key=lambda item: (item["date"], item["startTime"], item["courseName"])
    )
    return normalized


def empty_ledger() -> dict[str, Any]:
    return {
        "schemaVersion": SCHEMA_VERSION,
        "timezone": "Asia/Shanghai",
        "classificationVersion": CLASSIFICATION_VERSION,
        "lastSuccessfulSyncAt": None,
        "lastFullSyncAt": None,
        "contentFingerprint": None,
        "records": [],
        "aliases": {},
    }


def empty_booking() -> dict[str, Any]:
    return {
        "schemaVersion": SCHEMA_VERSION,
        "timezone": "Asia/Shanghai",
        "dataAsOf": None,
        "ttlHours": CACHE_TTL_HOURS,
        "records": [],
    }


def empty_membership() -> dict[str, Any]:
    return {
        "schemaVersion": SCHEMA_VERSION,
        "timezone": "Asia/Shanghai",
        "dataAsOf": None,
        "cards": [],
    }


def empty_timetable() -> dict[str, Any]:
    return {
        "schemaVersion": SCHEMA_VERSION,
        "timezone": "Asia/Shanghai",
        "dataAsOf": None,
        "weekStart": None,
        "weekEnd": None,
        "displayMode": "current_week",
        "selectorFrom": None,
        "selectorThrough": None,
        "selectorDays": 0,
        "availableThrough": None,
        "days": [],
    }


def empty_sync_state() -> dict[str, Any]:
    return {
        "schemaVersion": SCHEMA_VERSION,
        "logicalDate": None,
        "lastAttemptAt": None,
        "lastSuccessAt": None,
        "lastDataChangeAt": None,
        "lastAttemptStatus": "never",
        "consecutiveFailures": 0,
        "errorCode": None,
        "errorMessage": None,
        "window": None,
        "sourceRecords": 0,
        "mergedRecords": 0,
        "changedRecords": 0,
        "requestsMade": 0,
        "sessionRotatedInMemory": False,
        "credentialVersion": None,
    }


def _business_record(record: dict[str, Any]) -> dict[str, Any]:
    return {
        key: value
        for key, value in record.items()
        if key not in {"firstSeenAt", "lastSeenAt", "missingFullSyncCount"}
    }


def content_fingerprint(records: list[dict[str, Any]]) -> str:
    payload = [_business_record(item) for item in records]
    text = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def validate_ledger(ledger: dict[str, Any]) -> None:
    if ledger.get("schemaVersion") != SCHEMA_VERSION:
        raise SyncFailure("parse_error")
    records = ledger.get("records")
    if not isinstance(records, list):
        raise SyncFailure("parse_error")
    keys: set[str] = set()
    fallback_keys: set[str] = set()
    for record in records:
        if not isinstance(record, dict):
            raise SyncFailure("parse_error")
        key = record.get("stableKey")
        if not isinstance(key, str) or key in keys:
            raise SyncFailure("duplicate_key")
        keys.add(key)
        if record.get("keySource") == "fallback":
            if key in fallback_keys:
                raise SyncFailure("duplicate_key")
            fallback_keys.add(key)
        duration = record.get("durationMinutes")
        if duration is not None and (
            isinstance(duration, bool)
            or not isinstance(duration, int)
            or not 0 < duration <= 480
        ):
            raise SyncFailure("parse_error")
        if record.get("courseType") not in COURSE_TYPE_ORDER:
            raise SyncFailure("parse_error")
        if record.get("level") not in LEVEL_ORDER:
            raise SyncFailure("parse_error")


def _period_bucket() -> dict[str, Any]:
    return {
        "classes": 0,
        "minutes": 0,
        "missingDurationClasses": 0,
        "byCourseType": {
            key: {"classes": 0, "minutes": 0} for key in COURSE_TYPE_ORDER
        },
        "byLevel": {key: {"classes": 0, "minutes": 0} for key in LEVEL_ORDER},
        "byLevelDisplay": {
            key: {"classes": 0, "minutes": 0} for key in LEVEL_DISPLAY_ORDER
        },
        "byTeacher": {},
    }


def _increment_breakdown(
    breakdown: dict[str, dict[str, Any]],
    key: str,
    label: str,
    duration: int | None,
) -> None:
    item = breakdown.setdefault(
        key,
        {"label": label, "classes": 0, "minutes": 0},
    )
    item["classes"] += 1
    if duration is not None:
        item["minutes"] += duration


def _add_to_bucket(bucket: dict[str, Any], record: dict[str, Any]) -> None:
    bucket["classes"] += 1
    duration = record.get("durationMinutes")
    if duration is None:
        bucket["missingDurationClasses"] += 1
    else:
        bucket["minutes"] += duration
    bucket["byCourseType"][record["courseType"]]["classes"] += 1
    bucket["byLevel"][record["level"]]["classes"] += 1
    level_display_key = (
        f"level:{record['level']}"
        if record["level"] != "none"
        else f"courseType:{record['courseType']}"
    )
    _increment_breakdown(
        bucket["byLevelDisplay"],
        level_display_key,
        LEVEL_DISPLAY_LABELS[level_display_key],
        duration,
    )
    teacher = attendance_teacher(record)
    _increment_breakdown(bucket["byTeacher"], teacher, teacher, duration)
    if duration is not None:
        bucket["byCourseType"][record["courseType"]]["minutes"] += duration
        bucket["byLevel"][record["level"]]["minutes"] += duration


def _display_bucket(period: str, bucket: dict[str, Any]) -> dict[str, Any]:
    return {
        "period": period,
        "classes": bucket["classes"],
        "minutes": bucket["minutes"],
        "hours": round(bucket["minutes"] / 60, 2),
        "missingDurationClasses": bucket["missingDurationClasses"],
        "byCourseType": [
            {
                "key": key,
                "label": COURSE_TYPE_LABELS[key],
                **bucket["byCourseType"][key],
            }
            for key in COURSE_TYPE_ORDER
        ],
        "byLevel": [
            {
                "key": key,
                "label": LEVEL_LABELS[key],
                **bucket["byLevel"][key],
            }
            for key in LEVEL_ORDER
        ],
        "byLevelDisplay": [
            {
                "key": key,
                "label": LEVEL_DISPLAY_LABELS[key],
                **bucket["byLevelDisplay"][key],
            }
            for key in LEVEL_DISPLAY_ORDER
        ],
        "byTeacher": [
            {
                "key": key,
                **value,
            }
            for key, value in sorted(
                bucket["byTeacher"].items(),
                key=lambda item: (
                    -item[1]["classes"],
                    item[1]["label"],
                ),
            )
        ],
    }


def _month_range(start: str, end: str) -> list[str]:
    year, month = map(int, start.split("-"))
    end_year, end_month = map(int, end.split("-"))
    values = []
    while (year, month) <= (end_year, end_month):
        values.append(f"{year:04d}-{month:02d}")
        month += 1
        if month == 13:
            year += 1
            month = 1
    return values


def compute_aggregates(
    records: list[dict[str, Any]], now: datetime
) -> tuple[dict[str, Any], dict[str, Any]]:
    active = [
        item
        for item in records
        if item.get("recordState") == "active"
        and item.get("attendanceStatus") == "attended"
        and not is_attendance_excluded(item)
    ]
    daily: dict[str, dict[str, Any]] = {}
    monthly: dict[str, dict[str, Any]] = {}
    yearly: dict[str, dict[str, Any]] = {}
    total = _period_bucket()
    for record in active:
        day = record["date"]
        month = day[:7]
        year = day[:4]
        daily.setdefault(day, _period_bucket())
        monthly.setdefault(month, _period_bucket())
        yearly.setdefault(year, _period_bucket())
        for bucket in (total, daily[day], monthly[month], yearly[year]):
            _add_to_bucket(bucket, record)

    if active:
        first_month = min(item["date"][:7] for item in active)
        current_month = now.astimezone(TIMEZONE).strftime("%Y-%m")
        for month in _month_range(first_month, max(first_month, current_month)):
            monthly.setdefault(month, _period_bucket())
        first_year = min(item["date"][:4] for item in active)
        current_year = now.astimezone(TIMEZONE).strftime("%Y")
        for year in range(int(first_year), max(int(first_year), int(current_year)) + 1):
            yearly.setdefault(str(year), _period_bucket())

    summary = _display_bucket("all", total)
    aggregates = {
        "daily": [_display_bucket(key, daily[key]) for key in sorted(daily)],
        "monthly": [_display_bucket(key, monthly[key]) for key in sorted(monthly)],
        "yearly": [_display_bucket(key, yearly[key]) for key in sorted(yearly)],
    }
    return summary, aggregates


def _cache_state(last_success: str | None, now: datetime) -> str:
    parsed = parse_iso(last_success)
    if not parsed:
        return "unavailable"
    age = now.astimezone(TIMEZONE) - parsed
    return "fresh" if age <= timedelta(hours=CACHE_TTL_HOURS) else "stale"


def _public_record(record: dict[str, Any]) -> dict[str, Any]:
    return {
        "specialAnnualCard": record.get("specialAnnualCard") is True,
        "courseName": record["courseName"],
        "courseType": record["courseType"],
        "level": record["level"],
        "date": record["date"],
        "startTime": record["startTime"],
        "endTime": record["endTime"],
        "durationMinutes": record["durationMinutes"],
        "teacher": attendance_teacher(record),
        "venue": record["venue"],
        "studio": record["studio"],
        "attendanceStatus": record["attendanceStatus"],
        "recordOrigin": (
            "manual" if record.get("keySource") == "manual" else "wenda"
        ),
    }


def _public_upcoming(record: dict[str, Any]) -> dict[str, Any]:
    return {
        "specialAnnualCard": record.get("specialAnnualCard") is True,
        "courseName": record["courseName"],
        "courseType": record["courseType"],
        "level": record["level"],
        "date": record["date"],
        "startTime": record["startTime"],
        "endTime": record["endTime"],
        "durationMinutes": record["durationMinutes"],
        "teacher": record["teacher"],
        "venue": record["venue"],
        "studio": record["studio"],
        "bookingStatus": record["bookingStatus"],
        "waitlistPosition": record.get("waitlistPosition"),
        "cancelRuleText": record.get("cancelRuleText") or "",
        "cancelHoursBefore": record.get("cancelHoursBefore"),
        "cancelDeadlineAt": record.get("cancelDeadlineAt"),
    }


def compute_week_summary(
    records: list[dict[str, Any]],
    upcoming: list[dict[str, Any]],
    now: datetime,
) -> dict[str, Any]:
    today = now.astimezone(TIMEZONE).date()
    week_start = today - timedelta(days=today.weekday())
    week_end = week_start + timedelta(days=6)

    def in_week(item: dict[str, Any]) -> bool:
        try:
            day = date.fromisoformat(str(item.get("date", "")))
        except ValueError:
            return False
        return week_start <= day <= week_end

    completed = [item for item in records if in_week(item)]
    booked = [
        item
        for item in upcoming
        if in_week(item) and item.get("bookingStatus") == "booked"
    ]
    waitlist = [
        item
        for item in upcoming
        if in_week(item) and item.get("bookingStatus") == "waitlist"
    ]

    def minutes(items: list[dict[str, Any]]) -> int:
        return sum(
            int(item["durationMinutes"])
            for item in items
            if item.get("durationMinutes") is not None
        )

    completed_minutes = minutes(completed)
    booked_minutes = minutes(booked)
    waitlist_minutes = minutes(waitlist)
    return {
        "weekStart": week_start.isoformat(),
        "weekEnd": week_end.isoformat(),
        "completedClasses": len(completed),
        "completedMinutes": completed_minutes,
        "bookedClasses": len(booked),
        "bookedMinutes": booked_minutes,
        "waitlistClasses": len(waitlist),
        "waitlistMinutes": waitlist_minutes,
        "expectedClassesMin": len(completed) + len(booked),
        "expectedClassesMax": len(completed) + len(booked) + len(waitlist),
        "expectedMinutesMin": completed_minutes + booked_minutes,
        "expectedMinutesMax": completed_minutes + booked_minutes + waitlist_minutes,
    }


def _round_pace(value: float) -> float:
    return round(value + 1e-9, 1)


def build_membership_view(
    membership: dict[str, Any],
    now: datetime,
) -> dict[str, Any]:
    today = now.astimezone(TIMEZONE).date()
    cards = []
    for card in membership.get("cards", []):
        if card.get("cardStatus") == "unactivated":
            cards.append({
                **card,
                "pace": {
                    "validityDays": None, "elapsedDays": None, "openDayNumber": None,
                    "remainingDays": None, "remainingWeeks": None,
                    "requiredClassesPerWeek": None, "recommendedWholeClassesPerWeek": None,
                    "plannedFinishDate": None, "plannedBufferDays": None,
                    "oneClassPerWeekProjectedRemaining": None,
                    "sampleMinimumDays": 28, "sampleSufficient": False,
                    "observedClassesPerWeek": None, "observedFinishDate": None,
                    "observedProjectedRemainingAtExpiry": None, "observedCanFinish": None,
                },
            })
            continue
        valid_from = date.fromisoformat(card["validFrom"])
        valid_through = date.fromisoformat(card["validThrough"])
        card_status = (
            "expired"
            if card.get("cardStatus") == "expired" or today > valid_through
            else "active"
        )
        validity_days = max(1, (valid_through - valid_from).days + 1)
        elapsed_days = (
            0
            if today < valid_from
            else min(validity_days, (today - valid_from).days + 1)
        )
        forecast_start = max(today, valid_from)
        remaining_days = max(0, (valid_through - forecast_start).days + 1)
        remaining_weeks = remaining_days / 7
        remaining_classes = int(card["remainingClasses"])
        used_classes = (
            int(card["usedClasses"])
            if card.get("usedClasses") is not None
            else None
        )
        planning_enabled = card_status == "active" and used_classes is not None
        required_rate = (
            remaining_classes / remaining_weeks
            if planning_enabled and remaining_classes and remaining_weeks > 0
            else 0
        )
        recommended_rate = math.ceil(required_rate) if required_rate > 0 else 0
        planned_days = (
            math.ceil(remaining_classes / recommended_rate * 7)
            if recommended_rate > 0
            else 0
        )
        planned_finish = (
            forecast_start + timedelta(days=max(0, planned_days - 1))
            if planned_days
            else None
        )
        sample_sufficient = planning_enabled and elapsed_days >= 28
        observed_rate = (
            used_classes / elapsed_days * 7
            if sample_sufficient and elapsed_days > 0 and used_classes is not None
            else None
        )
        observed_capacity = (
            observed_rate * remaining_weeks
            if observed_rate is not None
            else None
        )
        observed_finish = (
            forecast_start
            + timedelta(
                days=max(
                    0,
                    math.ceil(remaining_classes / observed_rate * 7) - 1,
                )
            )
            if observed_rate and remaining_classes
            else None
        )
        cards.append(
            {
                **card,
                "cardStatus": card_status,
                "pace": {
                    "validityDays": validity_days,
                    "elapsedDays": elapsed_days,
                    "openDayNumber": elapsed_days,
                    "remainingDays": remaining_days,
                    "remainingWeeks": _round_pace(remaining_weeks),
                    "requiredClassesPerWeek": _round_pace(required_rate),
                    "recommendedWholeClassesPerWeek": recommended_rate,
                    "plannedFinishDate": (
                        planned_finish.isoformat() if planned_finish else None
                    ),
                    "plannedBufferDays": (
                        max(0, (valid_through - planned_finish).days)
                        if planned_finish and planned_finish <= valid_through
                        else 0
                    ),
                    "oneClassPerWeekProjectedRemaining": max(
                        0,
                        remaining_classes
                        - math.floor(remaining_weeks + 0.5),
                    ),
                    "sampleMinimumDays": 28,
                    "sampleSufficient": sample_sufficient,
                    "observedClassesPerWeek": (
                        _round_pace(observed_rate)
                        if observed_rate is not None
                        else None
                    ),
                    "observedFinishDate": (
                        observed_finish.isoformat() if observed_finish else None
                    ),
                    "observedProjectedRemainingAtExpiry": (
                        max(
                            0,
                            remaining_classes
                            - math.floor((observed_capacity or 0) + 0.5),
                        )
                        if observed_capacity is not None
                        else None
                    ),
                    "observedCanFinish": (
                        remaining_classes == 0
                        or (
                            observed_capacity is not None
                            and observed_capacity + 1e-9 >= remaining_classes
                        )
                        if sample_sufficient
                        else None
                    ),
                },
            }
        )
    return {
        "dataAsOf": membership.get("dataAsOf"),
        "cards": cards,
    }


def build_read_model(
    ledger: dict[str, Any],
    booking: dict[str, Any],
    membership: dict[str, Any],
    timetable: dict[str, Any],
    state: dict[str, Any],
    now: datetime,
) -> dict[str, Any]:
    records = [
        item
        for item in ledger.get("records", [])
        if item.get("recordState") == "active"
        and not is_attendance_excluded(item)
    ]
    records.sort(
        key=lambda item: (item.get("date", ""), item.get("startTime", "")),
        reverse=True,
    )
    def identity(item: dict[str, Any]) -> tuple[str, ...]:
        return tuple(str(item.get(key, "")) for key in ("date", "startTime", "endTime", "teacher", "venue")) + (normalize_course_name(item.get("courseName", "")),)

    completed = {identity(item) for item in records}
    manual_plans = sorted(
        [item for item in ledger.get("records", [])
         if item.get("keySource") == "manual" and item.get("recordState") == "planned"
         and identity(item) not in completed],
        key=lambda item: (item.get("date", ""), item.get("startTime", "")),
    )
    summary, aggregates = compute_aggregates(records, now)
    upcoming = sorted(
        booking.get("records", []),
        key=lambda item: (item.get("date", ""), item.get("startTime", "")),
    )
    last_status = state.get("lastAttemptStatus") or "never"
    auth_status = (
        "needs_login"
        if last_status == "auth_required"
        else ("valid" if last_status == "success" else "unknown")
    )
    return {
        "schemaVersion": SCHEMA_VERSION,
        "timezone": "Asia/Shanghai",
        "dataAsOf": ledger.get("lastSuccessfulSyncAt"),
        "sync": {
            "logicalDate": state.get("logicalDate"),
            "lastAttemptAt": state.get("lastAttemptAt"),
            "lastSuccessAt": state.get("lastSuccessAt"),
            "lastDataChangeAt": state.get("lastDataChangeAt"),
            "lastAttemptStatus": last_status,
            "cacheState": _cache_state(state.get("lastSuccessAt"), now),
            "consecutiveFailures": state.get("consecutiveFailures", 0),
            "errorCode": state.get("errorCode"),
            "errorMessage": state.get("errorMessage"),
            "window": state.get("window"),
            "sourceRecords": state.get("sourceRecords", 0),
            "mergedRecords": state.get("mergedRecords", 0),
            "changedRecords": state.get("changedRecords", 0),
        },
        "classification": {
            "version": CLASSIFICATION_VERSION,
            "courseTypes": [
                {"key": key, "label": COURSE_TYPE_LABELS[key]}
                for key in COURSE_TYPE_ORDER
            ],
            "levels": [
                {"key": key, "label": LEVEL_LABELS[key]}
                for key in LEVEL_ORDER
            ],
        },
        "summary": summary,
        "records": [_public_record(item) for item in records],
        "transferredRecords": [
            {**_public_record(item), "attendanceStatus": "transferred"}
            for item in ledger.get("records", [])
            if is_attendance_excluded(item)
        ],
        "manualPlans": [_public_record(item) for item in manual_plans],
        "aggregates": aggregates,
        "upcoming": {
            "dataAsOf": booking.get("dataAsOf"),
            "ttlHours": booking.get("ttlHours", CACHE_TTL_HOURS),
            "records": [_public_upcoming(item) for item in upcoming],
        },
        "week": compute_week_summary(records, upcoming, now),
        "membership": build_membership_view(membership, now),
        "timetable": {key: value for key, value in timetable.items() if key != "rawDays"},
        "learningLogs": [],
        "authHealth": {
            "status": auth_status,
            "checkedAt": state.get("lastAttemptAt"),
            "message": (
                SAFE_ERROR_MESSAGES["auth_required"]
                if auth_status == "needs_login"
                else None
            ),
        },
        "automation": {
            "mode": "off",
            "nextRunAt": None,
            "lastResult": None,
        },
    }


def validate_read_model(model: dict[str, Any]) -> None:
    if model.get("schemaVersion") != SCHEMA_VERSION:
        raise SyncFailure("parse_error")
    summary = model.get("summary") or {}
    records = model.get("records")
    if not isinstance(records, list):
        raise SyncFailure("parse_error")
    if summary.get("classes") != len(records):
        raise SyncFailure("parse_error")
    expected_minutes = sum(
        int(item["durationMinutes"])
        for item in records
        if item.get("durationMinutes") is not None
    )
    if summary.get("minutes") != expected_minutes:
        raise SyncFailure("parse_error")
    plans = model.get("manualPlans", [])
    if not isinstance(plans, list):
        raise SyncFailure("parse_error")
    for plan in plans:
        if (not isinstance(plan, dict) or plan.get("recordOrigin") != "manual"
            or plan.get("attendanceStatus") != "planned"
            or not isinstance(plan.get("durationMinutes"), int)
            or not 0 < plan["durationMinutes"] <= 480):
            raise SyncFailure("parse_error")
    week = model.get("week")
    membership = model.get("membership")
    timetable = model.get("timetable")
    if (
        not isinstance(week, dict)
        or not isinstance(membership, dict)
        or not isinstance(timetable, dict)
    ):
        raise SyncFailure("parse_error")
    cards = membership.get("cards")
    if not isinstance(cards, list):
        raise SyncFailure("parse_error")
    for card in cards:
        if not isinstance(card, dict):
            raise SyncFailure("parse_error")
        card_status = card.get("cardStatus")
        if card_status not in {None, "active", "expired", "unactivated"}:
            raise SyncFailure("parse_error")
        remaining = card.get("remainingClasses")
        total = card.get("totalClasses")
        used = card.get("usedClasses")
        if isinstance(remaining, bool) or not isinstance(remaining, int) or remaining < 0:
            raise SyncFailure("parse_error")
        if total is None or used is None:
            if card_status not in {"expired", "unactivated"} or total is not None or used is not None:
                raise SyncFailure("parse_error")
        elif (
            isinstance(total, bool)
            or isinstance(used, bool)
            or not isinstance(total, int)
            or not isinstance(used, int)
            or total <= 0
            or used < 0
            or remaining + used != total
        ):
            raise SyncFailure("parse_error")
        if card_status == "unactivated":
            continue
        pace = card.get("pace")
        if (
            not isinstance(pace, dict)
            or not isinstance(pace.get("validityDays"), int)
            or not isinstance(pace.get("openDayNumber"), int)
            or pace["validityDays"] <= 0
            or not 0 <= pace["openDayNumber"] <= pace["validityDays"]
            or not isinstance(pace.get("sampleSufficient"), bool)
            or (
                not pace["sampleSufficient"]
                and pace.get("observedClassesPerWeek") is not None
            )
        ):
            raise SyncFailure("parse_error")
    timetable_days = timetable.get("days")
    if not isinstance(timetable_days, list) or len(timetable_days) > 8:
        raise SyncFailure("parse_error")
    display_mode = timetable.get("displayMode")
    if display_mode not in {"current_week", "sunday_plus_next_week"}:
        raise SyncFailure("parse_error")
    if timetable_days and (
        (display_mode == "current_week" and len(timetable_days) != 7)
        or (display_mode == "sunday_plus_next_week" and len(timetable_days) != 8)
        or timetable.get("weekStart") != timetable_days[0].get("date")
        or timetable.get("weekEnd") != timetable_days[-1].get("date")
    ):
        raise SyncFailure("parse_error")
    previous_date = ""
    for timetable_day in timetable_days:
        if not isinstance(timetable_day, dict):
            raise SyncFailure("parse_error")
        day_date = timetable_day.get("date")
        day_records = timetable_day.get("records")
        try:
            date.fromisoformat(day_date)
        except (TypeError, ValueError):
            raise SyncFailure("parse_error")
        if day_date <= previous_date or not isinstance(day_records, list):
            raise SyncFailure("parse_error")
        previous_date = day_date
        for record in day_records:
            if (
                not isinstance(record, dict)
                or record.get("date") != day_date
                or not record.get("courseName")
                or not re.fullmatch(r"\d{2}:\d{2}", record.get("startTime", ""))
                or not re.fullmatch(r"\d{2}:\d{2}", record.get("endTime", ""))
                or record.get("availability")
                not in {
                    "available",
                    "booked",
                    "waitlist",
                    "queue_available",
                    "full",
                    "cancelled",
                    "past",
                }
            ):
                raise SyncFailure("parse_error")
            avatars = record.get("bookedAvatarUrls", [])
            if (
                not isinstance(avatars, list)
                or len(avatars) > MAX_TIMETABLE_AVATARS
                or not all(is_timetable_avatar(avatar) for avatar in avatars)
            ):
                raise SyncFailure("parse_error")
            waitlist_count = record.get("waitlistCount")
            if (
                waitlist_count is not None
                and (
                    isinstance(waitlist_count, bool)
                    or not isinstance(waitlist_count, int)
                    or waitlist_count < 0
                )
            ):
                raise SyncFailure("parse_error")
    serialized = json.dumps(model, ensure_ascii=False)
    forbidden = (
        "PHPSESSID=",
        '"id":',
        '"source"',
        '"attendanceRecordId"',
        '"bookingRecordId"',
        '"courseInstanceId"',
        '"stableKey"',
    )
    if any(marker in serialized for marker in forbidden):
        raise SyncFailure("parse_error")


def _write_read_model(paths: SyncPaths, model: dict[str, Any]) -> None:
    validate_read_model(model)
    text = json.dumps(model, ensure_ascii=False, indent=2)
    atomic_write_text(paths.output, text + "\n", mode=0o644)
    atomic_write_text(
        paths.wrapper,
        f"window.{GLOBAL_NAME} = {text};\n",
        mode=0o644,
    )


def _logical_window(now: datetime, mode: str) -> dict[str, str]:
    logical_end = now.astimezone(TIMEZONE).date() - timedelta(days=1)
    if mode == "full":
        return {"mode": "full", "from": "all", "through": logical_end.isoformat()}
    logical_start = logical_end - timedelta(days=ROLLING_DAYS - 1)
    return {
        "mode": "rolling",
        "from": logical_start.isoformat(),
        "through": logical_end.isoformat(),
    }


def _index_fingerprint(item):
    return hashlib.sha256(json.dumps(item, sort_keys=True, ensure_ascii=False).encode()).hexdigest()


def reusable_timetable(snapshot, now):
    try:
        fetched = datetime.fromisoformat(snapshot["dataAsOf"])
        age = (now - fetched).total_seconds()
        if not 0 <= age < 300 or not snapshot.get("rawDays"):
            return False
        local = now.astimezone(TIMEZONE)
        today = local.date()
        week_start = today - timedelta(days=today.weekday())
        publish = local.replace(hour=14, minute=20, second=0, microsecond=0)
        if today.weekday() == 6 and local >= publish:
            if fetched < publish:
                return False
            expected = today if snapshot.get("displayMode") == "sunday_plus_next_week" else week_start
        else:
            expected = week_start
        return snapshot.get("weekStart") == expected.isoformat()
    except (KeyError, ValueError, TypeError):
        return False


def _needs_detail(
    index_item: dict[str, str],
    existing: dict[str, Any] | None,
    mode: str,
    window: dict[str, str],
    index_fingerprints: dict[str, str] | None = None,
) -> bool:
    if not existing or mode == "full":
        return True
    if mode == "smart":
        old_fingerprint = (index_fingerprints or {}).get(index_item["sourceRecordId"])
        return (
            existing.get("recordState") != "active"
            or normalize_course_name(index_item.get("courseName", "")) != normalize_course_name(existing.get("courseName", ""))
            or index_item.get("date") != existing.get("date")
            or index_item.get("status", "") not in ("", "已上课", "已完成")
            or (old_fingerprint is not None and old_fingerprint != _index_fingerprint(index_item))
        )
    if index_item.get("date") >= window["from"]:
        return True
    return (
        normalize_course_name(index_item.get("courseName", ""))
        != normalize_course_name(existing.get("courseName", ""))
        or index_item.get("date") != existing.get("date")
    )


def _make_failure_state(
    old_state: dict[str, Any],
    now: datetime,
    window: dict[str, str],
    failure: SyncFailure,
    request_count: int,
    session_rotated: bool,
    credential_version: str | None,
    merged_records: int,
) -> dict[str, Any]:
    state = {**empty_sync_state(), **old_state}
    state.update(
        {
            "logicalDate": (now.astimezone(TIMEZONE).date() - timedelta(days=1)).isoformat(),
            "lastAttemptAt": iso_now(now),
            "lastAttemptStatus": failure.code,
            "consecutiveFailures": int(old_state.get("consecutiveFailures", 0)) + 1,
            "errorCode": failure.code,
            "errorMessage": SAFE_ERROR_MESSAGES.get(
                failure.code, "芭蕾数据同步失败。"
            ),
            "window": window,
            "sourceRecords": 0,
            "mergedRecords": merged_records,
            "changedRecords": 0,
            "requestsMade": request_count,
            "sessionRotatedInMemory": session_rotated,
            "credentialVersion": credential_version,
        }
    )
    return state


def apply_timetable_bookings(days, upcoming):
    booking_states = {
        (
            item.get("date"),
            item.get("startTime"),
            item.get("endTime"),
            normalize_course_name(item.get("courseName", "")),
        ): {
            "bookingStatus": item.get("bookingStatus"),
            "waitlistPosition": item.get("waitlistPosition"),
        }
        for item in (upcoming or [])
        if item.get("bookingStatus") in {"booked", "waitlist"}
    }
    for day in days:
        for record in day["records"]:
            booking_state = booking_states.get(
                (
                    record.get("date"),
                    record.get("startTime"),
                    record.get("endTime"),
                    normalize_course_name(record.get("courseName", "")),
                )
            )
            if booking_state:
                record["availability"] = booking_state["bookingStatus"]
                if (
                    booking_state["bookingStatus"] == "waitlist"
                    and isinstance(booking_state.get("waitlistPosition"), int)
                    and booking_state["waitlistPosition"] > 0
                ):
                    record["waitlistPosition"] = booking_state["waitlistPosition"]



def build_timetable_snapshot(
    source: WendaSource | FixtureSource,
    now: datetime,
    observed_at: str,
    upcoming: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    today = now.astimezone(TIMEZONE).date()
    week_start = today - timedelta(days=today.weekday())
    current_week_end = week_start + timedelta(days=6)
    fetched_days: dict[date, dict[str, Any]] = {}
    selector_dates: set[str] = set()

    def read_day(course_date: date) -> dict[str, Any]:
        path = f"{TIMETABLE_PATH}/{course_date.isoformat()}"
        return parse_timetable(
            source.request(path, "dateswiper"), course_date.isoformat(), include_avatars=True,
        )

    def fetch_days(dates: list[date]) -> list[dict[str, Any]]:
        missing = [day for day in dates if day not in fetched_days]
        if missing:
            with ThreadPoolExecutor(max_workers=min(3, len(missing))) as executor:
                parsed_days = list(executor.map(read_day, missing))
            for day, parsed in zip(missing, parsed_days):
                selector_dates.update(parsed["selectorDates"])
                fetched_days[day] = {"date": parsed["date"], "records": parsed["records"]}
        return [fetched_days[day] for day in dates]

    display_mode = "current_week"
    days = []
    sunday_publish_time = now.astimezone(TIMEZONE).replace(
        hour=14,
        minute=20,
        second=0,
        microsecond=0,
    )
    if today.weekday() == 6 and now.astimezone(TIMEZONE) >= sunday_publish_time:
        next_week_start = current_week_end + timedelta(days=1)
        next_week_days = fetch_days([next_week_start + timedelta(days=offset) for offset in range(7)])
        if any(item["records"] for item in next_week_days):
            days = [*fetch_days([today]), *next_week_days]
            display_mode = "sunday_plus_next_week"

    if not days:
        days = fetch_days([week_start + timedelta(days=offset) for offset in range(7)])

    raw_days = copy.deepcopy(days)
    apply_timetable_bookings(days, upcoming)

    available_dates = [
        item["date"]
        for item in days
        if item["records"]
    ]
    sorted_selector = sorted(selector_dates)
    return {
        "schemaVersion": SCHEMA_VERSION,
        "timezone": "Asia/Shanghai",
        "dataAsOf": observed_at,
        "weekStart": days[0]["date"],
        "weekEnd": days[-1]["date"],
        "displayMode": display_mode,
        "selectorFrom": sorted_selector[0] if sorted_selector else None,
        "selectorThrough": sorted_selector[-1] if sorted_selector else None,
        "selectorDays": len(sorted_selector),
        "availableThrough": max(available_dates) if available_dates else None,
        "days": days,
        "rawDays": raw_days,
    }


def synchronize(
    paths: SyncPaths,
    source: WendaSource | FixtureSource,
    mode: str,
    now: datetime,
    dry_run: bool = False,
    credential_version: str | None = None,
) -> SyncResult:
    if mode not in {"rolling", "full", "smart"}:
        raise SyncFailure("configuration_error")
    if not dry_run:
        paths.state_dir.mkdir(mode=0o700, parents=True, exist_ok=True)
        if os.name != "nt":
            paths.state_dir.chmod(0o700)

    began = time.perf_counter()
    stage_started = began
    timings: dict[str, float] = {}
    def finish_stage(name: str) -> None:
        nonlocal stage_started
        current = time.perf_counter()
        timings[name] = round(current - stage_started, 3)
        stage_started = current

    ledger = safe_read_json(paths.ledger, empty_ledger())
    booking = safe_read_json(paths.booking, empty_booking())
    membership = safe_read_json(paths.membership, empty_membership())
    timetable = safe_read_json(paths.timetable, empty_timetable())
    old_state = safe_read_json(paths.sync_state, empty_sync_state())
    validate_ledger(ledger)
    if mode == "smart":
        try:
            full_age = (now - datetime.fromisoformat(ledger["lastFullSyncAt"])).total_seconds()
        except (KeyError, ValueError, TypeError):
            full_age = -1
        if not 0 <= full_age < 7 * 86400:
            mode = "full"
    index_fingerprints = ledger.get("indexFingerprints", {})
    window = _logical_window(now, mode)
    observed_at = iso_now(now)

    background_executor = ThreadPoolExecutor(max_workers=2)
    timetable_cached = mode == "smart" and reusable_timetable(timetable, now)
    def read_timetable():
        started = time.perf_counter()
        if timetable_cached:
            snapshot = copy.deepcopy(timetable)
            snapshot["days"] = copy.deepcopy(snapshot["rawDays"])
        else:
            snapshot = build_timetable_snapshot(source, now, observed_at)
        return snapshot, round(time.perf_counter() - started, 3)
    def read_bookings():
        started = time.perf_counter()
        # Keep this cache private: history merging may fill its own cache concurrently.
        upcoming = fetch_active_bookings(source, max_workers=3)
        return upcoming, round(time.perf_counter() - started, 3)
    timetable_future = background_executor.submit(read_timetable)
    booking_future = background_executor.submit(read_bookings)
    try:
        attendance_index = resolve_attendance_summaries(
            fetch_attendance_index(source), ledger.get("records", [])
        )
        existing_by_id = {
            str((item.get("source") or {}).get("attendanceRecordId")): item
            for item in ledger.get("records", [])
            if (item.get("source") or {}).get("attendanceRecordId")
        }
        detail_cache: dict[str, dict[str, Any]] = {}
        merged_by_key = {
            item["stableKey"]: dict(item) for item in ledger.get("records", [])
        }
        seen_keys: set[str] = set()
        changed_records = 0

        finish_stage("attendance_index")
        detail_items = [item for item in attendance_index
                        if item.get("summaryOnly") != "true"
                        and _needs_detail(item, existing_by_id.get(item["sourceRecordId"]), mode, window, index_fingerprints)]
        def read_attendance_detail(item):
            source_id = item["sourceRecordId"]
            return source_id, parse_detail(source.request(item["detailPath"], "约课记录明细"), source_id)
        if detail_items:
            with ThreadPoolExecutor(max_workers=min(3, len(detail_items))) as executor:
                detail_cache.update(executor.map(read_attendance_detail, detail_items))

        for item in attendance_index:
            source_id = item["sourceRecordId"]
            existing = existing_by_id.get(source_id)
            if item.get("summaryOnly") == "true":
                if not existing:
                    raise SyncFailure("source_changed")
                normalized = dict(existing)
                normalized["lastSeenAt"] = observed_at
                normalized["missingFullSyncCount"] = 0
                normalized["recordState"] = "active"
            elif _needs_detail(item, existing, mode, window, index_fingerprints):
                detail = detail_cache[source_id]
                normalized = normalize_attendance(detail, observed_at, existing)
            elif existing:
                normalized = dict(existing)
                normalized["lastSeenAt"] = observed_at
                normalized["missingFullSyncCount"] = 0
                normalized["recordState"] = "active"
            else:
                raise SyncFailure("parse_error")

            key = normalized["stableKey"]
            if key in seen_keys:
                raise SyncFailure("duplicate_key")
            seen_keys.add(key)
            previous = merged_by_key.get(key)
            if previous is None or _business_record(previous) != _business_record(normalized):
                changed_records += 1
            merged_by_key[key] = normalized

        if mode == "full":
            for key, record in list(merged_by_key.items()):
                if key in seen_keys or record.get("keySource") == "manual":
                    continue
                missing = int(record.get("missingFullSyncCount", 0)) + 1
                updated = dict(record)
                updated["missingFullSyncCount"] = missing
                if missing >= 2:
                    updated["recordState"] = "tombstone"
                if _business_record(updated) != _business_record(record):
                    changed_records += 1
                merged_by_key[key] = updated

        merged_records = sorted(
            merged_by_key.values(),
            key=lambda item: (
                item.get("date", ""),
                item.get("startTime", ""),
                item.get("stableKey", ""),
            ),
        )
        proposed_ledger = {
            **ledger,
            "schemaVersion": SCHEMA_VERSION,
            "timezone": "Asia/Shanghai",
            "classificationVersion": CLASSIFICATION_VERSION,
            "lastSuccessfulSyncAt": observed_at,
            "lastFullSyncAt": (
                observed_at if mode == "full" else ledger.get("lastFullSyncAt")
            ),
            "records": merged_records,
            "indexFingerprints": {item["sourceRecordId"]: _index_fingerprint(item) for item in attendance_index if item.get("summaryOnly") != "true"},
        }
        fingerprint = content_fingerprint(merged_records)
        proposed_ledger["contentFingerprint"] = fingerprint
        validate_ledger(proposed_ledger)

        finish_stage("attendance_details_and_merge")
        upcoming, booking_seconds = booking_future.result()
        finish_stage("bookings_join")
        timings["bookings_wall"] = booking_seconds
        proposed_booking = {
            "schemaVersion": SCHEMA_VERSION,
            "timezone": "Asia/Shanghai",
            "dataAsOf": observed_at,
            "ttlHours": CACHE_TTL_HOURS,
            "records": upcoming,
        }

        membership_html = source.request(MEMBERSHIP_PATH, "我的会员卡")
        proposed_membership = {
            "schemaVersion": SCHEMA_VERSION,
            "timezone": "Asia/Shanghai",
            "dataAsOf": observed_at,
            "cards": parse_membership(membership_html),
        }
        finish_stage("membership")
        proposed_timetable, timetable_seconds = timetable_future.result()
        if timetable_cached:
            current_keys = {(item["date"], item["startTime"], item["endTime"], normalize_course_name(item["courseName"])) for item in upcoming}
            cancelled_cache = any(
                record.get("availability") in ("booked", "waitlist")
                and (record["date"], record["startTime"], record["endTime"], normalize_course_name(record["courseName"])) not in current_keys
                for day in proposed_timetable["rawDays"] for record in day["records"]
            )
            if cancelled_cache:
                proposed_timetable = build_timetable_snapshot(source, now, observed_at)
                timetable_cached = False
        apply_timetable_bookings(proposed_timetable["days"], proposed_booking["records"])
        finish_stage("timetable_join")
        timings["timetable_wall"] = timetable_seconds
        last_data_change = old_state.get("lastDataChangeAt")
        previous_business = {
            "attendance": ledger.get("contentFingerprint"),
            "upcoming": booking.get("records", []),
            "membership": membership.get("cards", []),
            "timetable": timetable.get("days", []),
        }
        proposed_business = {
            "attendance": fingerprint,
            "upcoming": proposed_booking["records"],
            "membership": proposed_membership["cards"],
            "timetable": proposed_timetable["days"],
        }
        if previous_business != proposed_business:
            last_data_change = observed_at
        state = {
            **empty_sync_state(),
            "logicalDate": (now.astimezone(TIMEZONE).date() - timedelta(days=1)).isoformat(),
            "lastAttemptAt": observed_at,
            "lastSuccessAt": observed_at,
            "lastDataChangeAt": last_data_change,
            "lastAttemptStatus": "success",
            "consecutiveFailures": 0,
            "errorCode": None,
            "errorMessage": None,
            "window": window,
            "sourceRecords": len(attendance_index),
            "mergedRecords": len(merged_records),
            "changedRecords": changed_records,
            "requestsMade": source.request_count,
            "sessionRotatedInMemory": source.session_rotated,
            "credentialVersion": credential_version,
        }
        model = build_read_model(
            proposed_ledger,
            proposed_booking,
            proposed_membership,
            proposed_timetable,
            state,
            now,
        )
        validate_read_model(model)
        if not dry_run:
            atomic_write_json(paths.ledger, proposed_ledger, mode=0o600)
            atomic_write_json(paths.booking, proposed_booking, mode=0o600)
            atomic_write_json(paths.membership, proposed_membership, mode=0o600)
            atomic_write_json(paths.timetable, proposed_timetable, mode=0o600)
            atomic_write_json(paths.sync_state, state, mode=0o600)
            _write_read_model(paths, model)
        finish_stage("publish")
        timings["total"] = round(time.perf_counter() - began, 3)
        return SyncResult(
            exit_code=0,
            status="success",
            timings=timings,
            requests_made=source.request_count,
            cache_metrics={"historyMode": mode, "historyDetailsRead": len(detail_items), "timetableReused": timetable_cached},
            connection_metrics=(dict(source.opener.metrics) if isinstance(source, WendaSource) else {}),
            source_records=len(attendance_index),
            merged_records=len(merged_records),
            changed_records=changed_records,
            session_rotated=source.session_rotated,
        )
    except SyncFailure as failure:
        state = _make_failure_state(
            old_state,
            now,
            window,
            failure,
            source.request_count,
            source.session_rotated,
            credential_version,
            len(ledger.get("records", [])),
        )
        model = build_read_model(ledger, booking, membership, timetable, state, now)
        if not dry_run:
            atomic_write_json(paths.sync_state, state, mode=0o600)
            _write_read_model(paths, model)
        exit_codes = {
            "auth_required": 2,
            "network_error": 3,
            "http_error": 3,
        }
        return SyncResult(
            exit_code=exit_codes.get(failure.code, 4),
            status=failure.code,
            source_records=0,
            merged_records=len(ledger.get("records", [])),
            changed_records=0,
            session_rotated=source.session_rotated,
        )
    finally:
        background_executor.shutdown(wait=True, cancel_futures=True)
        if isinstance(source, WendaSource):
            source.opener.close()


def build_paths(state_dir: Path, output: Path) -> SyncPaths:
    return SyncPaths(
        state_dir=state_dir,
        ledger=state_dir / "attendance-ledger.json",
        sync_state=state_dir / "sync-state.json",
        booking=state_dir / "booking-snapshot.json",
        membership=state_dir / "membership-snapshot.json",
        timetable=state_dir / "timetable-snapshot.json",
        output=output,
        wrapper=output.with_suffix(".js"),
    )


def parse_now(value: str | None) -> datetime:
    if not value:
        return datetime.now(TIMEZONE)
    try:
        parsed = datetime.fromisoformat(value)
    except ValueError:
        raise SyncFailure("configuration_error")
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=TIMEZONE)
    return parsed.astimezone(TIMEZONE)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Safely sync read-only Wenda ballet attendance data."
    )
    parser.add_argument(
        "--credential-file",
        type=Path,
        help="Restricted JSON containing only PHPSESSID and user_agent.",
    )
    parser.add_argument(
        "--credential-version-file",
        type=Path,
        help="Restricted non-secret credential generation token.",
    )
    parser.add_argument(
        "--state-dir",
        type=Path,
        default=DEFAULT_STATE_DIR,
        help="Private canonical-ledger directory.",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=DEFAULT_OUTPUT,
        help="Sanitized public read-model JSON.",
    )
    parser.add_argument("--mode", choices=("rolling", "full", "smart"), default="rolling")
    parser.add_argument(
        "--fixture-dir",
        type=Path,
        help="Use local synthetic HTML fixtures instead of the network.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Validate only; make no network request without --fixture-dir and write nothing.",
    )
    parser.add_argument(
        "--now",
        help=argparse.SUPPRESS,
    )
    return parser.parse_args()


def _safe_stdout(result: SyncResult, dry_run: bool) -> None:
    print(
        json.dumps(
            {
                "event": "ballet_sync_result",
                "dryRun": dry_run,
                "status": result.status,
                "sourceRecords": result.source_records,
                "mergedRecords": result.merged_records,
                "changedRecords": result.changed_records,
                "sessionRotatedInMemory": result.session_rotated,
                "phaseSeconds": result.timings,
                "requestsMade": result.requests_made,
                "connections": result.connection_metrics,
                "reuse": result.cache_metrics,
            },
            ensure_ascii=False,
            separators=(",", ":"),
        )
    )


def publish_preflight_failure(
    paths: SyncPaths,
    failure: SyncFailure,
    now: datetime,
    mode: str,
    credential_version: str | None = None,
) -> None:
    window = _logical_window(now, mode)
    existing_model = safe_read_json(paths.output, None)
    if not isinstance(existing_model, dict):
        return

    existing_sync = existing_model.get("sync") or {}
    last_success = existing_sync.get("lastSuccessAt") or existing_model.get("dataAsOf")
    failure_count = int(existing_sync.get("consecutiveFailures", 0)) + 1
    safe_message = SAFE_ERROR_MESSAGES.get(failure.code, "芭蕾数据同步失败。")
    merged_records = len(existing_model.get("records") or [])

    try:
        old_state = safe_read_json(paths.sync_state, empty_sync_state())
        state = _make_failure_state(
            old_state,
            now,
            window,
            failure,
            0,
            False,
            credential_version,
            merged_records,
        )
        atomic_write_json(paths.sync_state, state, mode=0o600)
        failure_count = state["consecutiveFailures"]
    except (OSError, SyncFailure):
        pass

    existing_model["sync"] = {
        **existing_sync,
        "logicalDate": (now.astimezone(TIMEZONE).date() - timedelta(days=1)).isoformat(),
        "lastAttemptAt": iso_now(now),
        "lastSuccessAt": last_success,
        "lastAttemptStatus": failure.code,
        "cacheState": _cache_state(last_success, now),
        "consecutiveFailures": failure_count,
        "errorCode": failure.code,
        "errorMessage": safe_message,
        "window": window,
        "sourceRecords": 0,
        "mergedRecords": merged_records,
        "changedRecords": 0,
    }
    existing_model["authHealth"] = {
        **(existing_model.get("authHealth") or {}),
        "status": "needs_login" if failure.code == "auth_required" else "unknown",
        "checkedAt": iso_now(now),
        "message": safe_message if failure.code == "auth_required" else None,
    }
    validate_read_model(existing_model)
    _write_read_model(paths, existing_model)


def main() -> int:
    args = parse_args()
    now: datetime | None = None
    paths: SyncPaths | None = None
    credential_version: str | None = None
    try:
        now = parse_now(args.now)
        paths = build_paths(args.state_dir, args.output)
        if args.fixture_dir:
            source: WendaSource | FixtureSource = FixtureSource(args.fixture_dir)
        elif args.dry_run:
            _safe_stdout(
                SyncResult(0, "configuration_valid", 0, 0, 0, False),
                dry_run=True,
            )
            return 0
        else:
            credential_path = args.credential_file
            if credential_path is None and os.environ.get("WENDA_CREDENTIAL_FILE"):
                credential_path = Path(os.environ["WENDA_CREDENTIAL_FILE"])
            version_path = args.credential_version_file
            if version_path is None:
                raise SyncFailure("configuration_error")
            credential_version = load_credential_version(version_path)
            if auth_retry_is_blocked(paths.sync_state, credential_version):
                _safe_stdout(
                    SyncResult(2, "auth_blocked", 0, 0, 0, False),
                    dry_run=False,
                )
                return 2
            if credential_path is None:
                raise SyncFailure("configuration_error")
            source = WendaSource(load_credentials(credential_path))
        result = synchronize(
            paths,
            source,
            args.mode,
            now,
            dry_run=args.dry_run,
            credential_version=(
                credential_version if not args.fixture_dir else None
            ),
        )
        _safe_stdout(result, dry_run=args.dry_run)
        return result.exit_code
    except SyncFailure as failure:
        reported_failure = failure
        if not args.dry_run and paths is not None and now is not None:
            try:
                publish_preflight_failure(
                    paths,
                    failure,
                    now,
                    args.mode,
                    credential_version,
                )
            except Exception:
                reported_failure = SyncFailure("write_error")
        _safe_stdout(
            SyncResult(
                4,
                reported_failure.code,
                0,
                0,
                0,
                False,
            ),
            dry_run=bool(args.dry_run),
        )
        return 4
    except Exception:
        failure = SyncFailure("write_error")
        if not args.dry_run and paths is not None and now is not None:
            try:
                publish_preflight_failure(
                    paths,
                    failure,
                    now,
                    args.mode,
                    credential_version,
                )
            except Exception:
                pass
        _safe_stdout(
            SyncResult(4, "write_error", 0, 0, 0, False),
            dry_run=bool(args.dry_run),
        )
        return 4


if __name__ == "__main__":
    raise SystemExit(main())
