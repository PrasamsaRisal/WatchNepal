from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import checker
import subprocess
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])

last_hashes = {}  # url -> hash of last good page (for content-change watch)

class CheckRequest(BaseModel):
    urls: list[str]
    watch_content: bool = False

@app.post("/api/check")
def check(req: CheckRequest):
    out = []
    for url in req.urls:
        res = checker.check_site(
            url,
            last_hash=last_hashes.get(url) if req.watch_content else None,
        )
        if res["ok"] and res["content_hash"]:
            last_hashes[url] = res["content_hash"]
        # frontend expects issues as {type, details} objects, not tuples
        res["issues"] = [{"type": t, "details": d} for t, d in res["issues"]]
        out.append(res)
    return out

@app.post("/api/baseline/reset")
def reset():
    checker._snapshots.clear()
    last_hashes.clear()
    return {"ok": True}
@app.post("/api/ddos")
def launch_ddos_sim():
    # Runs the DDoS simulator in the background
    subprocess.Popen(["node", "../Test/ddos-test.js"], cwd="backend")
    return {"message": "🤖 DDoS Botnet Simulation launched!"}