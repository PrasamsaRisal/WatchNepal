// Test/server.js — the "victim" on port 9000
const http = require("http");

let mode = "normal";

const NORMAL = `<!doctype html><html><head><title>WatchNepal Demo</title></head>
<body><h1>WatchNepal Demo</h1><script src="/app.js"></script></body></html>`;

const DEFACED = `<!doctype html><html><head><title>HACKED BY TEST-CREW</title></head>
<body><h1>Site has been hacked by test-crew</h1>
<script src="https://evil.example/x.js"></script></body></html>`;

http.createServer((req, res) => {
  // switch mode:  http://localhost:9000/mode?set=defaced
  if (req.url.startsWith("/mode")) {
    const m = new URL(req.url, "http://x").searchParams.get("set");
    if (["normal", "defaced", "broken"].includes(m)) mode = m;
    res.writeHead(200); res.end("mode = " + mode); return;
  }
  if (mode === "broken") {           // hard failure -> checker reports DOWN
    res.writeHead(500); res.end("boom"); return;
  }
  res.writeHead(200, { "Content-Type": "text/html" });
  res.end(mode === "defaced" ? DEFACED : NORMAL);
}).listen(9000, () =>
  console.log("Demo site: http://localhost:9000  (modes: /mode?set=normal|defaced|broken)")
);