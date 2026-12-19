
import time

import httpx
from fastapi import APIRouter
from pydantic import BaseModel, HttpUrl

router = APIRouter()


class WebsiteCheckRequest(BaseModel):
    url: HttpUrl


def classify_status(status_code: int) -> str:
    """Classify a website based on its HTTP response code."""

    if 200 <= status_code < 400:
        return "UP"

    elif 400 <= status_code < 500:
        return "DEGRADED"

    else:
        return "DOWN"


@router.post("/check")
async def check_website(request: WebsiteCheckRequest):
    website_url = str(request.url)

    start_time = time.perf_counter()

    try:
        async with httpx.AsyncClient(
            timeout=10.0,
            follow_redirects=True
        ) as client:

            response = await client.get(website_url)

        response_time = round(
            (time.perf_counter() - start_time) * 1000,
            2
        )

        status = classify_status(response.status_code)

        return {
            "url": website_url,
            "status": status,
            "status_code": response.status_code,
            "response_time_ms": response_time,
            "error": None
        }

    except httpx.TimeoutException:
        return {
            "url": website_url,
            "status": "DOWN",
            "status_code": None,
            "response_time_ms": round(
                (time.perf_counter() - start_time) * 1000,
                2
            ),
            "error": "Request timed out"
        }

    except httpx.RequestError as error:
        return {
            "url": website_url,
            "status": "DOWN",
            "status_code": None,
            "response_time_ms": round(
                (time.perf_counter() - start_time) * 1000,
                2
            ),
            "error": str(error)
        }
