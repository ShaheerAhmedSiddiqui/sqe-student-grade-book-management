const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const API_BASE = process.env.API_BASE_URL || "http://127.0.0.1:3000";
const PORT = Number(process.env.WEB_PORT) || 3001;
const htmlPath = path.join(__dirname, "templates", "index.html");

const server = http.createServer((req, res) => {
  if (req.method === "GET" && (req.url === "/" || req.url === "/index.html")) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(fs.readFileSync(htmlPath));
  }
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ status: "ok" }));
  }
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found");
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`GradeBook UI listening on http://127.0.0.1:${PORT}`);
  console.log(`Using GradeBook API at ${API_BASE}`);
});

module.exports = server;
