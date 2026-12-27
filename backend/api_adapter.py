import asyncio
import time
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from backend.services.monitoring import check_website

router = APIRouter()


class CheckRequest(BaseModel):
    urls: list[str]
    watch_content: bool = False


def _classify_error(message: str, status_code: object) -> tuple[str, str]:
    msg = message.lower()

    if "name or service not known" in msg or "getaddrinfo" in msg or "nxdomain" in msg:
        return "dns_error", f"DNS lookup failed ({message})"
    if "connection refused" in msg or "winerror 10061" in msg:
        return "connection_refused", f"Connection refused ({message})"
    if "timed out" in msg or "timeout" in msg:
        return "timeout", f"Request timed out ({message})"
    if "ssl" in msg or "certificate" in msg:
        return "ssl_expiring", f"TLS/SSL issue ({message})"
    if isinstance(status_code, int) and status_code >= 400:
        return "http_error", f"HTTP {status_code}: {message}"

    return "check_error", message


def _normalize_result(url: str, raw: object, elapsed_ms: int) -> dict:
    if isinstance(raw, dict):
        status_code = raw.get("status_code")
        issues = raw.get("issues")

        if not isinstance(issues, list):
            err = raw.get("error") or raw.get("detail") or raw.get("message")
            if err:
                issue_type, details = _classify_error(str(err), status_code)
                issues = [{"type": issue_type, "details": details}]
            elif isinstance(status_code, int) and status_code >= 400:
                issues = [{"type": "http_error", "details": f"HTTP {status_code}"}]
            else:
                issues = []

        ok = raw.get("ok")
        if ok is None:
            ok = (
                isinstance(status_code, int)
                and 200 <= status_code < 400
                and len(issues) == 0
            )

        return {
            "url": raw.get("url", url),
            "ok": bool(ok),
            "status_code": status_code,
            "response_ms": raw.get("response_ms", elapsed_ms),
            "issues": issues,
        }

    return {
        "url": url,
        "ok": bool(raw),
        "status_code": None,
        "response_ms": elapsed_ms,
        "issues": [],
    }


async def _check_one(url: str) -> dict:
    start = time.perf_counter()
    try:
        raw = await check_website(url)
        elapsed_ms = int((time.perf_counter() - start) * 1000)
        return _normalize_result(url, raw, elapsed_ms)
    except Exception as exc:
        elapsed_ms = int((time.perf_counter() - start) * 1000)
        issue_type, details = _classify_error(str(exc), None)
        return {
            "url": url,
            "ok": False,
            "status_code": None,
            "response_ms": elapsed_ms,
            "issues": [{"type": issue_type, "details": details}],
        }


@router.post("/check")
async def check_domains(payload: CheckRequest):
    tasks = [_check_one(url) for url in payload.urls]
    return await asyncio.gather(*tasks)


@router.post("/baseline/reset")
def reset_baseline():
    return {"status": "reset"}


@router.post("/stress")
def run_stress():
    raise HTTPException(status_code=501, detail="Stress test endpoint not implemented yet")


@router.post("/ddos")
def run_ddos():
    raise HTTPException(status_code=501, detail="DDoS simulation endpoint not implemented yet")