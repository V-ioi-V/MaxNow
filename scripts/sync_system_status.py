import argparse
import json
import shutil
import ssl
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlparse


ROOT = Path(__file__).resolve().parents[1]
DASHBOARD_JSON = ROOT / "dash" / "data" / "dashboard.json"
DASHBOARD_JS = ROOT / "dash" / "data" / "dashboard.js"
WIKI_TODOS_JSON = ROOT / "dash" / "data" / "wiki-todos.json"
GLOBAL_NAME = "MAXNOW_DASHBOARD_DATA"
DEFAULT_SITE_URL = "https://dash.maxnow.cn/"
METADATA_BASE_URL = "http://metadata.tencentyun.com/latest/meta-data"
LOG_DIR = ROOT / "logs"
SYNC_LOG = LOG_DIR / "maxnow-sync.log"
DATA_SOURCE_SPECS = [
    ("wiki", "Wiki", "dash/data/wiki-todos.json", ("synced_at", "updated_at"), ("tasks",), 72),
    ("token", "Token", "dash/data/token-usage.json", ("updatedAt",), ("days",), 72),
    ("weather", "天气", "dash/data/dashboard.json", ("weather.updatedAt",), ("weather.condition",), 72),
    ("market", "市场", "dash/data/market-indices.json", ("updatedAt",), ("indices",), 72),
    ("last30", "Last-30", "dash/data/last-30.json", ("updatedAt",), ("today.items", "week.items", "last30.mainlines"), 168),
    ("version", "版本", "dash/data/project-meta.json", ("updatedAt",), ("version",), 72),
    ("roadmap", "Roadmap", "dash/data/project-status.json", ("generatedAt",), ("mainlines", "actions"), 168),
    ("ballet", "芭蕾", "dash/data/ballet.json", ("sync.lastSuccessAt",), ("records",), 36),
    ("ricky", "同行记", "dash/data/ricky.json", ("synced_at", "updated_at"), ("places", "records"), 72),
    ("life", "生活", "dash/data/life-foods.json", ("synced_at", "updated_at"), ("sections",), 72),
]
AUTOMATION_LOG_SPECS = [
    ("Dashboard runtime", "maxnow-sync.log", "maxnow dashboard sync start", "maxnow dashboard sync ok"),
    ("AI Last-30", "ai-last30.log", "maxnow ai-last30 sync start", "maxnow ai-last30 sync ok"),
    ("Token sources", "token-source-refresh.log", "token source refresh start", "token source refresh ok"),
    ("Token ledger", "token-usage-refresh.log", "token usage server refresh start", "token usage server refresh ok"),
    ("Ballet sync", "ballet-sync.log", "maxnow ballet sync start", '"status":"success"'),
]
CONSECUTIVE_FAILURE_THRESHOLD = 3
CRON_MARKER = "MAXNOW-DASHBOARD-SYNC"
KNOWN_TIMER_UNITS = [
    "maxnow-wiki-todos.timer",
    "maxnow-system-status.timer",
    "maxnow-dashboard-sync.timer",
    "maxnow-ballet-sync.timer",
    "maxnow-ballet-full-sync.timer",
]
KNOWN_SERVICE_UNITS = [
    "maxnow-wiki-todos.service",
    "maxnow-system-status.service",
    "maxnow-dashboard-sync.service",
    "maxnow-ballet-sync.service",
    "maxnow-ballet-full-sync.service",
]
GENERATED_DATA_PATHS = {
    "dash/data/dashboard.json",
    "dash/data/dashboard.js",
    "dash/data/ai-news.json",
    "dash/data/ai-news.js",
    "dash/data/last-30.json",
    "dash/data/last-30.js",
    "dash/data/wiki-todos.json",
    "dash/data/wiki-todos.js",
    "dash/data/openclaw-usage.json",
    "dash/data/openclaw-usage.js",
    "dash/data/codex-usage.json",
    "dash/data/codex-usage.js",
    "dash/data/codex-macos-usage.json",
    "dash/data/codex-macos-usage.js",
    "dash/data/codex-server-usage.json",
    "dash/data/codex-server-usage.js",
    "dash/data/token-usage.json",
    "dash/data/token-usage.js",
    "dash/data/ballet.json",
    "dash/data/ballet.js",
    "dash/data/market-indices.json",
    "dash/data/market-indices.js",
    "dash/data/project-meta.json",
    "dash/data/project-meta.js",
    "dash/data/project-status.json",
    "dash/data/project-status.js",
    "dash/data/ricky.json",
    "dash/data/ricky.js",
    "dash/data/life-foods.json",
    "dash/data/life-foods.js",
}


def now_text():
    return datetime.now(timezone.utc).astimezone().strftime("%Y-%m-%d %H:%M")


def format_local_datetime(timestamp):
    return datetime.fromtimestamp(timestamp, timezone.utc).astimezone().strftime("%Y-%m-%d %H:%M")


def nested_value(data, path):
    value = data
    for key in path.split("."):
        if not isinstance(value, dict):
            return None
        value = value.get(key)
    return value


def parse_data_time(value):
    if not value:
        return None
    text = str(value).strip().replace("Z", "+00:00")
    try:
        parsed = datetime.fromisoformat(text)
    except ValueError:
        return None
    if parsed.tzinfo is None:
        parsed = parsed.astimezone()
    return parsed


def data_source_health_state():
    now = datetime.now(timezone.utc).astimezone()
    sources = []

    for key, label, rel_path, timestamp_paths, content_paths, stale_after_hours in DATA_SOURCE_SPECS:
        path = ROOT / rel_path
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as error:
            sources.append({
                "key": key,
                "label": label,
                "status": "failed",
                "statusLabel": "读取失败",
                "updatedAt": "",
                "staleAfterHours": stale_after_hours,
                "error": str(error)[:120],
            })
            continue

        updated_at = next((nested_value(data, item) for item in timestamp_paths if nested_value(data, item)), "")
        parsed = parse_data_time(updated_at)
        has_content = any(bool(nested_value(data, item)) for item in content_paths)
        ballet_attempt = str(
            nested_value(data, "sync.lastAttemptStatus") or ""
        ).strip().lower()
        ballet_auth_required = (
            key == "ballet"
            and ballet_attempt in {"auth_required", "auth_blocked"}
        )
        ballet_sync_failed = (
            key == "ballet"
            and ballet_attempt
            not in {"", "success", "never", "waiting", "pending", "idle", "disabled"}
        )
        if ballet_auth_required:
            status, status_label = "failed", "需要重新登录"
        elif ballet_sync_failed:
            status, status_label = "failed", "更新失败"
        elif not parsed:
            status, status_label = "unsynced", "尚未同步"
        elif now - parsed.astimezone(now.tzinfo) > timedelta(hours=stale_after_hours):
            status, status_label = "stale", "数据过期"
        elif not has_content:
            status, status_label = "empty", "暂无记录"
        else:
            status, status_label = "fresh", "已同步"
        sources.append({
            "key": key,
            "label": label,
            "status": status,
            "statusLabel": status_label,
            "updatedAt": str(updated_at),
            "staleAfterHours": stale_after_hours,
            "error": (
                str(nested_value(data, "sync.errorMessage") or "")[:120]
                if ballet_auth_required or ballet_sync_failed
                else ""
            ),
        })

    unhealthy = [item for item in sources if item["status"] in {"failed", "stale", "unsynced"}]
    failed = [item for item in unhealthy if item["status"] == "failed"]
    note = "关键数据源已刷新" if not unhealthy else "；".join(
        f"{item['label']} {item['statusLabel']}" for item in unhealthy[:3]
    )
    item = {
        "key": "data-health",
        "name": "数据源",
        "value": f"{len(sources) - len(unhealthy)}/{len(sources)} 正常",
        "note": note,
        "sources": sources,
    }
    return item, False if failed else (None if unhealthy else True)


def consecutive_failure_count(path, start_marker, success_marker):
    if not path.exists():
        return 0
    lines = path.read_text(encoding="utf-8", errors="replace").splitlines()[-4000:]
    starts = [index for index, line in enumerate(lines) if start_marker in line]
    if not starts:
        return 0
    outcomes = []
    completed_failures = []
    for position, start in enumerate(starts):
        end = starts[position + 1] if position + 1 < len(starts) else len(lines)
        segment = lines[start:end]
        outcomes.append(any(success_marker in line for line in segment))
        completed_failures.append(any(
            marker in line.lower()
            for line in segment
            for marker in ("[fail]", "traceback", "error", "failed")
        ))
    if outcomes and not outcomes[-1] and not completed_failures[-1] and time.time() - path.stat().st_mtime < 20 * 60:
        outcomes.pop()
    count = 0
    for succeeded in reversed(outcomes):
        if succeeded:
            break
        count += 1
    return count


def automation_failures_state():
    failures = []
    unavailable = []
    for label, filename, start_marker, success_marker in AUTOMATION_LOG_SPECS:
        try:
            count = consecutive_failure_count(LOG_DIR / filename, start_marker, success_marker)
        except OSError:
            unavailable.append(label)
            continue
        if count >= CONSECUTIVE_FAILURE_THRESHOLD:
            failures.append((label, count))
    if failures:
        label, count = failures[0]
        return {
            "key": "automation-failures",
            "name": "连续失败",
            "value": "Alert",
            "note": f"{label} 已连续失败 {count} 次",
        }, False
    if unavailable:
        return {
            "key": "automation-failures",
            "name": "连续失败",
            "value": "部分未知",
            "note": f"{'、'.join(unavailable)} 日志暂不可读，其余未达告警阈值",
        }, None
    return {
        "key": "automation-failures",
        "name": "连续失败",
        "value": "Clear",
        "note": f"关键任务连续失败少于 {CONSECUTIVE_FAILURE_THRESHOLD} 次",
    }, True


def run_command(args, timeout=5):
    try:
        result = subprocess.run(
            args,
            cwd=ROOT,
            capture_output=True,
            check=False,
            text=True,
            encoding="utf-8",
            timeout=timeout,
        )
        return result.returncode, result.stdout.strip(), result.stderr.strip()
    except FileNotFoundError:
        return 127, "", f"{args[0]} not found"
    except subprocess.TimeoutExpired:
        return 124, "", "command timed out"


def read_version():
    path = ROOT / "VERSION"
    if not path.exists():
        return "0.0.0.00"
    return path.read_text(encoding="utf-8").strip() or "0.0.0.00"


def git_state():
    _, status, _ = run_command(["git", "status", "--short"])
    changed_paths = []
    for line in status.splitlines():
        if len(line) < 3:
            continue
        path = line[2:].strip().replace("\\", "/")
        if "__pycache__/" in path or path.endswith(".pyc"):
            continue
        changed_paths.append(path)
    dirty = any(path not in GENERATED_DATA_PATHS for path in changed_paths)
    value = f"v{read_version()}"
    return {
        "key": "deploy",
        "name": "MaxNow \u7248\u672c",
        "value": value,
        "note": "",
    }, not dirty


def nginx_state():
    code, active, _ = run_command(["systemctl", "is-active", "nginx"])
    if code == 0 and active:
        return {
            "key": "nginx",
            "name": "nginx",
            "value": "Active",
            "note": "systemctl reports nginx is active",
        }, True
    if code == 127:
        return {
            "key": "nginx",
            "name": "nginx",
            "value": "Unknown",
            "note": "systemctl is not available in this environment",
        }, None
    return {
        "key": "nginx",
        "name": "nginx",
        "value": "Check",
        "note": active or "nginx is not active",
    }, False


def site_state(url):
    try:
        request = urllib.request.Request(url, headers={"User-Agent": "MaxNow status check"})
        with urllib.request.urlopen(request, timeout=8) as response:
            status = response.status
            final_url = response.geturl()
        if urlparse(final_url).path == "/login":
            return {
                "key": "https",
                "name": "HTTPS",
                "value": "Login",
                "note": "MaxNow session authentication is enabled and responding",
            }, True
        ok = 200 <= status < 400
        return {
            "key": "https",
            "name": "HTTPS",
            "value": str(status),
            "note": final_url if final_url != url else url,
        }, ok
    except urllib.error.HTTPError as error:
        if error.code == 401 and error.headers.get("WWW-Authenticate"):
            return {
                "key": "https",
                "name": "HTTPS",
                "value": "401 Auth",
                "note": "Basic Auth is enabled and responding",
            }, True
        return {
            "key": "https",
            "name": "HTTPS",
            "value": str(error.code),
            "note": str(error.reason),
        }, False
    except (urllib.error.URLError, TimeoutError) as error:
        return {
            "key": "https",
            "name": "HTTPS",
            "value": "Fail",
            "note": str(getattr(error, "reason", error)),
        }, False


def certificate_state(url):
    parsed = urlparse(url)
    hostname = parsed.hostname
    if parsed.scheme != "https" or not hostname:
        return {
            "key": "certificate",
            "name": "证书",
            "value": "Unknown",
            "note": "site URL is not HTTPS",
        }, None

    try:
        context = ssl.create_default_context()
        with socket.create_connection((hostname, 443), timeout=6) as sock:
            with context.wrap_socket(sock, server_hostname=hostname) as wrapped:
                cert = wrapped.getpeercert()
        expires_raw = cert.get("notAfter")
        expires = datetime.strptime(expires_raw, "%b %d %H:%M:%S %Y %Z").replace(tzinfo=timezone.utc)
        remaining_days = (expires - datetime.now(timezone.utc)).days
        return {
            "key": "certificate",
            "name": "证书",
            "value": f"{remaining_days}d",
            "note": f"expires {expires.astimezone().strftime('%Y-%m-%d %H:%M')}",
        }, remaining_days >= 14
    except Exception as error:
        return {
            "key": "certificate",
            "name": "证书",
            "value": "Check",
            "note": str(error),
        }, False


def metadata_value(path):
    try:
        url = f"{METADATA_BASE_URL}/{path}"
        request = urllib.request.Request(url, headers={"User-Agent": "MaxNow status check"})
        with urllib.request.urlopen(request, timeout=2) as response:
            return response.read().decode("utf-8").strip()
    except (urllib.error.URLError, TimeoutError, UnicodeDecodeError):
        return ""


def cloud_location_state():
    instance_id = metadata_value("instance-id")
    public_ip = metadata_value("public-ipv4")
    region = metadata_value("placement/region")
    zone = metadata_value("placement/zone")

    if not any([instance_id, public_ip, region, zone]):
        return {
            "key": "cloud-location",
            "name": "云位置",
            "value": "Unknown",
            "note": "Tencent Cloud metadata is not available",
        }, None

    value = zone or region or "Tencent Cloud"
    note_parts = []
    if region:
        note_parts.append(f"region {region}")
    if instance_id:
        note_parts.append(f"instance {instance_id}")
    if public_ip:
        note_parts.append(f"public IP {public_ip}")
    return {
        "key": "cloud-location",
        "name": "云位置",
        "value": value,
        "note": "; ".join(note_parts),
    }, True


def billing_state():
    charge_type = metadata_value("payment/charge-type")
    termination_time = metadata_value("payment/termination-time")
    create_time = metadata_value("payment/create-time")

    if not any([charge_type, termination_time, create_time]):
        return {
            "key": "billing",
            "name": "计费/有效期",
            "value": "Unknown",
            "note": "Tencent Cloud payment metadata is not available",
        }, None

    if charge_type == "POSTPAID_BY_HOUR":
        value = "按量计费"
    elif charge_type:
        value = charge_type
    else:
        value = "Unknown"

    note_parts = []
    if termination_time and termination_time != "null":
        note_parts.append(f"expires {termination_time}")
    elif charge_type == "POSTPAID_BY_HOUR":
        note_parts.append("no fixed expiry")
    elif termination_time == "null":
        note_parts.append("termination time null")
    if create_time:
        note_parts.append(f"created {create_time}")

    return {
        "key": "billing",
        "name": "计费/有效期",
        "value": value,
        "note": "; ".join(note_parts),
    }, value != "Unknown"


def disk_state():
    usage = shutil.disk_usage(ROOT)
    used_pct = round((usage.used / usage.total) * 100)
    free_gb = usage.free / (1024 ** 3)
    total_gb = usage.total / (1024 ** 3)
    mount = ROOT.anchor or "/"
    note = f"{free_gb:.1f} / {total_gb:.1f} GB available"
    if mount != "/":
        note = f"{note} on {mount}"
    ok = used_pct < 85
    return {
        "key": "disk",
        "name": "磁盘",
        "value": f"{used_pct}%",
        "note": note,
    }, ok


def read_cpu_totals():
    stat = Path("/proc/stat")
    if not stat.exists():
        return None
    first_line = stat.read_text(encoding="utf-8").splitlines()[0]
    parts = first_line.split()
    if not parts or parts[0] != "cpu":
        return None
    values = [int(part) for part in parts[1:]]
    idle = values[3] + (values[4] if len(values) > 4 else 0)
    total = sum(values)
    return total, idle


def cpu_state():
    first = read_cpu_totals()
    if first is None:
        return {
            "key": "cpu",
            "name": "CPU",
            "value": "Unknown",
            "note": "CPU info is only collected on Linux",
        }, None

    time.sleep(0.25)
    second = read_cpu_totals()
    if second is None:
        return {
            "key": "cpu",
            "name": "CPU",
            "value": "Unknown",
            "note": "could not read /proc/stat twice",
        }, None

    total_delta = second[0] - first[0]
    idle_delta = second[1] - first[1]
    usage_pct = 0 if total_delta <= 0 else round(((total_delta - idle_delta) / total_delta) * 100)

    cores = "unknown cores"
    core_count = None
    code, stdout, _ = run_command(["nproc"], timeout=2)
    if code == 0 and stdout:
        core_text = stdout.strip()
        cores = f"{core_text} cores"
        if core_text.isdigit() and int(core_text) > 0:
            core_count = int(core_text)

    loadavg = Path("/proc/loadavg")
    load_text = "1/5/15 min load unavailable"
    if loadavg.exists():
        loads = loadavg.read_text(encoding="utf-8").split()[:3]
        if len(loads) == 3 and core_count:
            load_pcts = [f"{round((float(load) / core_count) * 100)}%" for load in loads]
            load_text = f"1/5/15 min load {' / '.join(load_pcts)}"
        elif len(loads) == 3:
            load_text = f"1/5/15 min load {' / '.join(loads)}"

    return {
        "key": "cpu",
        "name": "CPU",
        "value": f"{usage_pct}%",
        "note": f"{cores}; {load_text}",
    }, usage_pct < 85


def memory_state():
    meminfo = Path("/proc/meminfo")
    if not meminfo.exists():
        return {
            "key": "memory",
            "name": "内存",
            "value": "Unknown",
            "note": "memory info is only collected on Linux",
        }, None

    values = {}
    for line in meminfo.read_text(encoding="utf-8").splitlines():
        if ":" not in line:
            continue
        key, rest = line.split(":", 1)
        number = rest.strip().split()[0]
        if number.isdigit():
            values[key] = int(number)

    total = values.get("MemTotal")
    available = values.get("MemAvailable")
    if not total or available is None:
        return {
            "key": "memory",
            "name": "内存",
            "value": "Unknown",
            "note": "MemTotal or MemAvailable missing",
        }, None

    used_pct = round(((total - available) / total) * 100)
    available_gb = available / (1024 ** 2)
    total_gb = total / (1024 ** 2)
    return {
        "key": "memory",
        "name": "内存",
        "value": f"{used_pct}%",
        "note": f"{available_gb:.1f} / {total_gb:.1f} GB available",
    }, used_pct < 90


def uptime_state():
    uptime_path = Path("/proc/uptime")
    if uptime_path.exists():
        seconds = float(uptime_path.read_text(encoding="utf-8").split()[0])
        return {
            "key": "uptime",
            "name": "运行时间",
            "value": format_uptime(seconds),
            "note": "持续运行",
        }, True

    return {
        "key": "uptime",
        "name": "运行时间",
        "value": "Unknown",
        "note": "uptime is not available",
    }, None


def format_uptime(seconds):
    minutes = int(seconds // 60)
    days = minutes // (24 * 60)
    hours = (minutes % (24 * 60)) // 60
    mins = minutes % 60

    if days:
        return f"{days} 天 {hours} 小时" if hours else f"{days} 天"
    if hours:
        return f"{hours} 小时 {mins} 分钟" if mins else f"{hours} 小时"
    return f"{mins} 分钟"


def git_pull_state():
    fetch_head = ROOT / ".git" / "FETCH_HEAD"
    if not fetch_head.exists():
        return {
            "key": "git-pull",
            "name": "最近拉取",
            "value": "Unknown",
            "note": ".git/FETCH_HEAD is missing",
        }, None

    timestamp = fetch_head.stat().st_mtime
    return {
        "key": "git-pull",
        "name": "最近拉取",
        "value": format_local_datetime(timestamp),
        "note": "from .git/FETCH_HEAD mtime",
    }, True


def unit_state(unit):
    code, stdout, _ = run_command(["systemctl", "is-enabled", unit], timeout=2)
    enabled = stdout if code == 0 and stdout else "not-enabled"
    code, stdout, _ = run_command(["systemctl", "is-active", unit], timeout=2)
    active = stdout if stdout else "inactive"
    return enabled, active


def timer_state():
    code, crontab, _ = run_command(["crontab", "-l"], timeout=2)
    if code == 0 and CRON_MARKER in crontab:
        return {
            "key": "timers",
            "name": "定时同步",
            "value": "Cron 10m",
            "note": f"{CRON_MARKER} active; runs update_data.py runtime every 10 minutes",
        }, True

    code, _, _ = run_command(["systemctl", "--version"], timeout=2)
    if code == 127:
        return {
            "key": "timers",
            "name": "定时任务",
            "value": "Unknown",
            "note": "systemctl is not available",
        }, None

    states = []
    found = 0
    for unit in KNOWN_TIMER_UNITS:
        enabled, active = unit_state(unit)
        if enabled != "not-enabled" or active == "active":
            found += 1
        states.append(f"{unit}:{enabled}/{active}")

    value = f"{found} active" if found else "Not set"
    note = "; ".join(states) if states else "no known timer units"
    return {
        "key": "timers",
        "name": "定时任务",
        "value": value,
        "note": note,
    }, bool(found)


def is_success_log_line(line):
    lowered = line.lower()
    return line.startswith("[ok]") or " sync ok" in lowered or " refresh ok" in lowered


def failure_log_state():
    candidates = [
        LOG_DIR / "ai-last30.log",
        LOG_DIR / "wiki-todos.log",
        LOG_DIR / "weather.log",
        LOG_DIR / "market-indices.log",
        LOG_DIR / "token-source-refresh.log",
        LOG_DIR / "token-usage-refresh.log",
        LOG_DIR / "ballet-sync.log",
        LOG_DIR / "system-status.log",
        SYNC_LOG,
    ]
    existing = [path for path in candidates if path.exists()]
    if not existing:
        return {
            "key": "failure-log",
            "name": "失败日志",
            "value": "No log",
            "note": f"expected logs under {LOG_DIR}",
        }, True

    failure_markers = ("[fail]", "error", "traceback", "failed")
    failure_lines = []
    timestamps = {}
    for path in existing:
        try:
            lines = path.read_text(encoding="utf-8", errors="replace").splitlines()
            timestamps[path] = path.stat().st_mtime
        except OSError:
            continue
        recent_lines = lines[-160:]
        for index in range(len(recent_lines) - 1, -1, -1):
            if "maxnow dashboard sync start" in recent_lines[index]:
                recent_lines = recent_lines[index:]
                break
        for line in reversed(recent_lines):
            lowered = line.lower()
            # Ignore this script's own summary line; otherwise "2 checks failed"
            # keeps re-triggering the failure-log check after the original cause is gone.
            if "[ok] status " in line or ("status " in lowered and "checks failed" in lowered) or ("status " in lowered and "checks unknown" in lowered):
                continue
            if is_success_log_line(line):
                break
            if any(marker in lowered for marker in failure_markers):
                failure_lines.append(f"{path.name}: {line}")
                break
    if failure_lines:
        return {
            "key": "failure-log",
            "name": "失败日志",
            "value": "Check",
            "note": failure_lines[-1][:140],
        }, False

    if len(timestamps) != len(existing):
        return {
            "key": "failure-log",
            "name": "失败日志",
            "value": "Unknown",
            "note": "部分日志暂不可读",
        }, None
    latest = max(timestamps, key=timestamps.get)
    return {
        "key": "failure-log",
        "name": "失败日志",
        "value": "Clear",
        "note": f"latest {latest.relative_to(ROOT)} at {format_local_datetime(timestamps[latest])}",
    }, True


def wiki_todos_state():
    try:
        data = json.loads(WIKI_TODOS_JSON.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {
            "key": "wiki-todos",
            "name": "wiki 待办",
            "value": "Missing",
            "note": "dash/data/wiki-todos.json does not exist",
        }, False
    except json.JSONDecodeError as error:
        return {
            "key": "wiki-todos",
            "name": "wiki 待办",
            "value": "Invalid",
            "note": str(error),
        }, False

    tasks = data.get("tasks") if isinstance(data, dict) else []
    open_count = len([
        task for task in tasks or []
        if not task.get("completed_at") and str(task.get("status", "")).lower() not in {"done", "completed", "closed"}
    ])
    synced_at = data.get("synced_at") or data.get("updated_at") or "unknown"
    return {
        "key": "wiki-todos",
        "name": "wiki 待办",
        "value": f"{open_count} open",
        "note": f"synced {synced_at}",
    }, True


def server_identity():
    return {
        "key": "server",
        "name": "服务器",
        "value": socket.gethostname(),
        "note": f"site root {ROOT}",
    }


def build_status(site_url):
    checks = []
    nginx, nginx_ok = nginx_state()
    site, site_ok = site_state(site_url)
    certificate, certificate_ok = certificate_state(site_url)
    deploy, deploy_ok = git_state()
    git_pull, git_pull_ok = git_pull_state()
    timers, timers_ok = timer_state()
    wiki_todos, wiki_todos_ok = wiki_todos_state()
    failure_log, failure_log_ok = failure_log_state()
    data_health, data_health_ok = data_source_health_state()
    automation_failures, automation_failures_ok = automation_failures_state()
    cloud_location, cloud_location_ok = cloud_location_state()
    billing, billing_ok = billing_state()
    cpu, cpu_ok = cpu_state()
    disk, disk_ok = disk_state()
    memory, memory_ok = memory_state()
    uptime, uptime_ok = uptime_state()

    named_checks = [
        ("nginx", nginx_ok),
        ("site", site_ok),
        ("certificate", certificate_ok),
        ("deploy", deploy_ok),
        ("git-pull", git_pull_ok),
        ("timers", timers_ok),
        ("wiki-todos", wiki_todos_ok),
        ("failure-log", failure_log_ok),
        ("data-health", data_health_ok),
        ("automation-failures", automation_failures_ok),
        ("cloud-location", cloud_location_ok),
        ("billing", billing_ok),
        ("cpu", cpu_ok),
        ("disk", disk_ok),
        ("memory", memory_ok),
        ("uptime", uptime_ok),
    ]
    failed = [name for name, ok in named_checks if ok is False]
    unknown = [name for name, ok in named_checks if ok is None]

    if failed:
        status = "异常"
    elif unknown:
        status = "注意"
    else:
        status = "正常"

    summary_parts = [
        f"nginx {nginx['value']}",
        f"cert {certificate['value']}",
        f"deploy {deploy['value']}",
        f"CPU {cpu['value']}",
        f"disk {disk['value']}",
        f"memory {memory['value']}",
    ]
    if failed:
        summary_parts.append(f"{len(failed)} checks failed: {', '.join(failed)}")
    elif unknown:
        summary_parts.append(f"{len(unknown)} checks unknown: {', '.join(unknown)}")

    return {
        "automation": {
            "status": status,
            "summary": "；".join(summary_parts),
            "lastRun": now_text(),
        },
        "system": [
            nginx,
            certificate,
            deploy,
            cpu,
            disk,
            memory,
            uptime,
            data_health,
            automation_failures,
        ],
    }


def write_dashboard(next_status):
    data = json.loads(DASHBOARD_JSON.read_text(encoding="utf-8"))
    data["automation"] = next_status["automation"]
    data["system"] = next_status["system"]

    DASHBOARD_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    DASHBOARD_JS.write_text(
        f"window.{GLOBAL_NAME} = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    return data


def main():
    parser = argparse.ArgumentParser(description="Update MaxNow machine-collected system status.")
    parser.add_argument("--site-url", default=DEFAULT_SITE_URL, help="Public site URL to check.")
    parser.add_argument("--dry-run", action="store_true", help="Print collected status without writing files.")
    args = parser.parse_args()

    next_status = build_status(args.site_url)
    if args.dry_run:
        print(json.dumps(next_status, ensure_ascii=False, indent=2))
        return

    write_dashboard(next_status)
    print(f"[ok] updated {DASHBOARD_JSON.relative_to(ROOT)}")
    print(f"[ok] updated {DASHBOARD_JS.relative_to(ROOT)}")
    print(f"[ok] status {next_status['automation']['status']}: {next_status['automation']['summary']}")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"[fail] {error}", file=sys.stderr)
        sys.exit(1)
