
from fastapi import APIRouter
from pydantic import BaseModel, HttpUrl

from backend.services.monitoring import check_website

router = APIRouter()


class WebsiteCheckRequest(BaseModel):
    url: HttpUrl


@router.post("/check")
async def check_website_endpoint(request: WebsiteCheckRequest):
    website_url = str(request.url)

    return await check_website(website_url)
