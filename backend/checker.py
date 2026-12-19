"""
checker.py - WatchNepal monitoring engine (v2)

Follows the project deck:
  * A failure is retried and confirmed before it is reported
    (nobody is alerted after one failed request).
  * Security signals carry confidence levels. A site is only called
    "compromised" when two or more signals agree.
  * Passive checks only: one normal GET per site, no scanning.

Result keys (the old ones are unchanged, so api.py keeps working):
  ok, status, confidence, attempts, status_code, response_ms,
  content_hash, signals, issues (list of (type, details))

status is one of: up, degraded, down, suspected_compromise, compromised
"""
import hashlib
import re
import socket
import ssl
import time
from datetime import datetime, timezone
from urllib.parse import urljoin, urlparse

import requests

SLOW_MS = 3000
SSL_WARN_DAYS = 3
DEFAULT_TIMEOUT = 8
DEFAULT_RETRIES = 3
RETRY_DELAY = 2
MAX_BODY = 500_000
HEADERS = {"User-Agent": "WatchNepal/1.0 (passive uptime check)"}

# Failures worth retrying (they can be temporary). SSL problems are not retried.
RETRY_TYPES = {"dns_failure", "timeout", "connection_error", "server_error"}

# Phrases that often appear on defaced pages. Extend this list as you like.
DEFACE_PATTERNS = [
    r"hacked\s+by",
    r"defaced\s+by",
    r"pwned\s+by",
    r"(web)?site\s+(has\s+been|was)\s+hacked",
    r"cyber\s*army",
]

# url -> reference snapshot (hash, title, script hosts, IP addresses)
_snapshots = {}


def ssl_days_left(host, port=443, timeout=5):
    ctx = ssl.create_default_context()
    with socket.create_connection((host, port), timeout=timeout) as sock:
        with ctx.wrap_socket(sock, server_hostname=host) as s:
            cert = s.getpeercert()
    expires = datetime.strptime(cert["notAfter"], "%b %d %H:%M:%S %Y %Z")
    expires = expires.replace(tzinfo=timezone.utc)
    return (expires - datetime.now(timezone.utc)).days


def _resolve(host):
    """Return the set of IP addresses for host (works for localhost too)."""
    return {info[4][0] for info in socket.getaddrinfo(host, None)}


def _probe(url, host, timeout):
    """One attempt. Returns (problem, response, ms, ips); problem is (type, details) or None."""
    try:
        ips = _resolve(host)
    except socket.gaierror:
        return ("dns_failure", f"Cannot resolve {host}"), None, None, set()

    start = time.time()
    try:
        resp = requests.get(url, timeout=timeout, headers=HEADERS)
    except requests.exceptions.Timeout:
        return ("timeout", f"No response within {timeout}s"), None, None, ips
    except requests.exceptions.SSLError as e:
        if "expired" in str(e).lower():
            return ("ssl_expired", "Certificate has expired"), None, None, ips
        return ("ssl_error", "Certificate problem: " + str(e)[:150]), None, None, ips
    except requests.exceptions.RequestException as e:
        return ("connection_error", str(e)[:150]), None, None, ips

    ms = int((time.time() - start) * 1000)
    if resp.status_code >= 500:
        return ("server_error", f"HTTP {resp.status_code}"), resp, ms, ips
    return None, resp, ms, ips


def _make_snapshot(resp, url, ips, text):
    m = re.search(r"<title[^>]*>(.*?)</title>", text, re.I | re.S)
    title = " ".join(m.group(1).split())[:200] if m else ""
    hosts = set()
    for src in re.findall(r"<script[^>]+src\s*=\s*[\"']([^\"']+)[\"']", text, re.I):
        h = urlparse(urljoin(url, src)).hostname
        if h:
            hosts.add(h.lower())
    return {
        "hash": hashlib.sha256(resp.content).hexdigest(),
        "title": title,
        "script_hosts": hosts,
        "ips": ips,
    }


def _find_deface(text):
    for pattern in DEFACE_PATTERNS:
        m = re.search(pattern, text, re.I)
        if m:
            return m.group(0)
    return None


def _security_signals(current, baseline, last_hash, deface):
    """Independent signals that the site may have been tampered with."""
    signals = []
    if deface:
        signals.append(f"defacement text found: '{deface}'")
    if last_hash is not None:
        if baseline is not None:
            if current["hash"] != baseline["hash"]:
                detail = "page content changed"
                if current["title"] != baseline["title"]:
                    detail += f" (title '{baseline['title']}' -> '{current['title']}')"
                signals.append(detail)
            new_hosts = current["script_hosts"] - baseline["script_hosts"]
            if new_hosts:
                signals.append("new external script from " + ", ".join(sorted(new_hosts)))
            if baseline["ips"] and current["ips"] and not (baseline["ips"] & current["ips"]):
                signals.append("DNS now points to different addresses")
        elif current["hash"] != last_hash:
            signals.append("page content changed")
    return signals


def check_site(url, timeout=DEFAULT_TIMEOUT, last_hash=None,
               retries=DEFAULT_RETRIES, retry_delay=RETRY_DELAY):
    """
    Check one site.

    last_hash: content hash from an earlier good check. Pass it only for pages
    that normally stay the same (like the demo site); it switches on the
    content / script / DNS comparison. Leave it as None for normal sites.
    """
    result = {
        "url": url,
        "ok": False,
        "status": "down",
        "confidence": None,
        "attempts": 0,
        "status_code": None,
        "response_ms": None,
        "content_hash": None,
        "signals": [],
        "issues": [],
    }

    parsed = urlparse(url)
    host = parsed.hostname
    if parsed.scheme not in ("http", "https") or not host:
        result["issues"].append(("invalid_url", "URL must start with http:// or https://"))
        return result

    # 1. Probe, retrying temporary failures before we believe them
    problem = resp = ms = ips = None
    for attempt in range(1, retries + 1):
        problem, resp, ms, ips = _probe(url, host, timeout)
        result["attempts"] = attempt
        if problem is None or problem[0] not in RETRY_TYPES:
            break
        if attempt < retries:
            time.sleep(retry_delay)

    if resp is not None:
        result["status_code"] = resp.status_code
        result["response_ms"] = ms
        result["content_hash"] = hashlib.sha256(resp.content).hexdigest()

    # 2. Confirmed failure
    if problem is not None:
        kind, details = problem
        if kind in RETRY_TYPES:
            details += f" (confirmed after {result['attempts']} attempts)"
        result["issues"].append((kind, details))
        result["confidence"] = "high"
        return result

    # 3. The site answered: look for warnings
    if resp.status_code >= 400:
        result["issues"].append(("http_error", f"HTTP {resp.status_code}"))
    if ms > SLOW_MS:
        result["issues"].append(("slow_response", f"{ms} ms"))

    if parsed.scheme == "https":
        try:
            days = ssl_days_left(host, parsed.port or 443)
            if days <= SSL_WARN_DAYS:
                result["issues"].append(("ssl_expiring", f"Certificate expires in {days} days"))
        except (OSError, ValueError, KeyError):
            pass  # the request itself worked, so the certificate is valid

    # 4. Security signals (only on pages that loaded normally)
    if resp.status_code < 400:
        text = resp.content[:MAX_BODY].decode(resp.encoding or "utf-8", errors="ignore")
        current = _make_snapshot(resp, url, ips, text)
        deface = _find_deface(text)

        baseline = None
        if last_hash is None:
            if not deface:
                _snapshots[url] = current  # this check becomes the reference
        else:
            snap = _snapshots.get(url)
            if snap and snap["hash"] == last_hash:
                baseline = snap
            elif current["hash"] == last_hash:
                _snapshots[url] = current
                baseline = current

        signals = _security_signals(current, baseline, last_hash, deface)
        result["signals"] = signals
        n = len(signals)
        if n >= 2:
            result["confidence"] = "medium" if n == 2 else "high"
            result["issues"].append((
                "compromised",
                f"{result['confidence'].capitalize()} confidence, {n} signals: " + "; ".join(signals),
            ))
        elif n == 1:
            result["confidence"] = "low"
            result["issues"].append((
                "suspected_compromise",
                f"Low confidence, 1 signal: {signals[0]}",
            ))

    # 5. Overall status
    types = {t for t, _ in result["issues"]}
    if "compromised" in types:
        result["status"] = "compromised"
    elif "suspected_compromise" in types:
        result["status"] = "suspected_compromise"
    elif types:
        result["status"] = "degraded"
    else:
        result["status"] = "up"
    result["ok"] = not types
    return result


def show(res):
    print(res["url"])
    print(f"  status: {res['status']} | confidence: {res['confidence']} | "
          f"attempts: {res['attempts']} | http: {res['status_code']} | ms: {res['response_ms']}")
    for kind, details in res["issues"]:
        print("  ISSUE:", kind, "-", details)


def demo():
    """Walk through the demo site: normal -> defaced / broken."""
    url = "http://localhost:9000/"
    print("Step 1: checking the demo site while it is in NORMAL mode...")
    base = check_site(url)
    show(base)
    while True:
        mode = input("\nSwitch the demo site to 'defaced' or 'broken', then type the mode "
                     "(or press Enter to quit): ").strip()
        if not mode:
            break
        show(check_site(url, last_hash=base["content_hash"]))


TEST_URLS = [
    "https://example.com",
    "https://httpbin.org/status/500",
    "https://httpbin.org/delay/5",
    "https://expired.badssl.com",
    "https://thisdomaindoesnotexist12345.com",
    "http://localhost:9000",
]

if __name__ == "__main__":
    import sys

    if len(sys.argv) > 1 and sys.argv[1] == "demo":
        demo()
    else:
        for u in TEST_URLS:
            show(check_site(u))