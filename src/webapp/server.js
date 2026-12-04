const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

function createUiServer({ apiBaseUrl = process.env.API_BASE_URL || "http://127.0.0.1:3000" } = {}) {
  const htmlPath = path.join(__dirname, "templates", "index.html");
  const html = fs.readFileSync(htmlPath, "utf8");
  let apiRequestCount = 0;

  const server = http.createServer((req, res) => {
    if (req.method === "GET" && (req.url === "/" || req.url === "/index.html")) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(html);
    }
    if (req.method === "GET" && req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ status: "ok" }));
    }

    // Proxy API calls through the UI origin so browser fetch() is not blocked by CORS.
    if (req.url.startsWith("/students")) {
      apiRequestCount += 1;
      const target = new URL(req.url, apiBaseUrl);
      const proxyReq = http.request(target, {
        method: req.method,
        headers: { ...req.headers, host: target.host }
      }, proxyRes => {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
        proxyRes.pipe(res);
      });
      proxyReq.on("error", error => {
        res.writeHead(502, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ error: `GradeBook API unavailable: ${error.message}` }));
      });
      req.pipe(proxyReq);
      return;
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  });
  server.getApiRequestCount = () => apiRequestCount;
  return server;
}

if (require.main === module) {
  const server = createUiServer();
  const port = Number(process.env.WEB_PORT) || 3001;
  server.listen(port, "127.0.0.1", () => {
    console.log(`GradeBook UI listening on http://127.0.0.1:${port}`);
    console.log(`Using GradeBook API at ${process.env.API_BASE_URL || "http://127.0.0.1:3000"}`);
  });
}

module.exports = { createUiServer };
