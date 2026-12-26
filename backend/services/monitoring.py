
import asyncio
import time

import httpx


def classify_status(status_code: int) -> str:
    """Classify a website based on its HTTP response code."""

    if 200 <= status_code < 400:
        return "UP"
    elif 400 <= status_code < 500:
        return "DEGRADED"
    else:
        return "DOWN"


async def check_website(url: str, max_attempts: int = 3) -> dict:
    """Check website availability with retries for temporary failures."""

    start_time = time.perf_counter()

    status = "DOWN"
    status_code = None
    error = None
    attempts = 0

    async with httpx.AsyncClient(
        timeout=10.0,
        follow_redirects=True
    ) as client:

        for attempt in range(1, max_attempts + 1):
            attempts = attempt

            try:
                response = await client.get(url)
                status_code = response.status_code

                # Retry server errors (5xx)
                if status_code >= 500 and attempt < max_attempts:
                    await asyncio.sleep(1)
                    continue

                status = classify_status(status_code)

                if status_code >= 500:
                    error = f"Server returned HTTP {status_code}"

                break

            except httpx.TimeoutException:
                error = "Request timed out"

            except httpx.RequestError as exception:
                error = str(exception)

            # Retry connection errors and timeouts
            if attempt < max_attempts:
                await asyncio.sleep(1)

    response_time = round(
        (time.perf_counter() - start_time) * 1000,
        2
    )

    return {
        "url": url,
        "status": status,
        "status_code": status_code,
        "response_time_ms": response_time,
        "attempts": attempts,
        "error": error
    }
