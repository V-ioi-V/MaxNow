"""Publish only local health signals. No SchoolPal client or network access."""
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import subprocess
import tempfile


SOURCE = Path("/var/lib/maxnow-schoolpal-probe/status.json")
TARGET = Path("/var/lib/maxnow-cloud-status/cloud-status.json")
SYNC_SOURCE = Path("/var/lib/maxnow-yiruiyun/sync-state.json")
UNIT = "maxnow-schoolpal-session-probe.service"
CST = timezone(timedelta(hours=8))


def instant(value):
    date = datetime.fromisoformat(value)
    if date.tzinfo is None:
        raise ValueError("ambiguous timestamp")
    return date.astimezone(CST)


def count(value):
    if type(value) is not int or value < 0:
        raise ValueError("invalid count")
    return value


def failure_category(reason):
    if reason in ("TimeoutError", "URLError", "ConnectionError", "ConnectionResetError"):
        return "network"
    if reason in ("authentication_required", "authentication_or_source_failed", "identity_invalid", "identity_changed",
                  "organization_mismatch", "course_organization_mismatch"):
        return "verification"
    if reason in ("course_schema_invalid", "JSONDecodeError", "response_invalid"):
        return "response"
    return "other"


def schoolpal(record, active):
    status = record["status"]
    if status not in ("running", "stopped", "completed"):
        raise ValueError("unknown state")
    if status == "running" and not active:
        status = "interrupted"
    start = instant(record["startedAt"])
    duration = record["durationSeconds"]
    end = start + timedelta(seconds=count(duration)) if duration is not None else None
    interval = count(record["intervalSeconds"])
    samples = count(record["samples"])
    last = instant(record["lastSuccessAt"]) if samples else None
    if (interval not in (1200, 3600) or (end is not None and end <= start)
            or (last and (last < start or (end is not None and last > end)))):
        raise ValueError("invalid check times")
    if status == "running" and not last:
        raise ValueError("no successful check")
    result = {
        "status": status, "startedAt": start.isoformat(), "plannedEndAt": end.isoformat() if end else None,
        "intervalSeconds": interval, "samples": samples,
        "lastSuccessAt": last.isoformat() if last else None,
        "verifiedSeconds": count(record.get("observedAliveSeconds", 0)),
    }
    if status == "stopped":
        result["reason"] = failure_category(record.get("reason"))
    if status in ("completed", "stopped"):
        result["endedAt"] = instant(record["endedAt"]).isoformat()
    return result


def snapshot():
    data = {"updatedAt": datetime.now(CST).isoformat(timespec="seconds"),
            "schoolpal": None}
    try:
        flags = os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0) | getattr(os, "O_NONBLOCK", 0)
        with os.fdopen(os.open(SOURCE, flags), encoding="utf-8") as source:
            record = json.loads(source.read(8192))
        active = subprocess.run(
            ["/usr/bin/systemctl", "is-active", "--quiet", UNIT], timeout=5,
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        ).returncode == 0
        data["schoolpal"] = schoolpal(record, active)
        with os.fdopen(os.open(SYNC_SOURCE, flags), encoding="utf-8") as source:
            result = json.loads(source.read(2048))
        if result["status"] in ("auth", "success", "error"):
            data["schoolpal"]["courseSync"] = result["status"]
    except (KeyError, ValueError, OSError, TypeError, OverflowError, subprocess.TimeoutExpired):
        pass
    return data


def publish(data, target=TARGET):
    with tempfile.NamedTemporaryFile(mode="w", dir=target.parent, delete=False) as stream:
        json.dump(data, stream)
    temporary = Path(stream.name)
    temporary.chmod(0o644)
    temporary.replace(target)


if __name__ == "__main__":
    publish(snapshot())
