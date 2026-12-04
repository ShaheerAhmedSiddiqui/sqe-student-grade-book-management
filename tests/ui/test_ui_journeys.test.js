const { Builder } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const { createApi } = require("../../src/gradebook/api-server");
const { StudentPage } = require("../../pages/student_page");

const UI_URL = process.env.UI_URL || "http://127.0.0.1:3001";
const HEADLESS = process.env.HEADLESS === "1";

let apiServer;
let webServer;
let driver;
let page;
let apiBaseUrl;

async function waitForServer(url, attempts = 40) {
  for (let i = 0; i < attempts; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch { /* server is still starting */ }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error(`Server did not become ready: ${url}`);
}

beforeAll(async () => {
  ({ server: apiServer } = createApi());
  await new Promise(resolve => apiServer.listen(0, "127.0.0.1", resolve));
  apiBaseUrl = `http://127.0.0.1:${apiServer.address().port}`;

  // Start the static UI server on an isolated test port.
  process.env.API_BASE_URL = apiBaseUrl;
  process.env.WEB_PORT = "0";
  const http = require("node:http");
  const fs = require("node:fs");
  const path = require("node:path");
  const html = fs.readFileSync(path.join(__dirname, "../../src/webapp/templates/index.html"), "utf8")
    .replace('http://127.0.0.1:3000', apiBaseUrl);
  webServer = http.createServer((req, res) => {
    if (req.url === "/" || req.url === "/index.html") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(html);
    }
    res.writeHead(404); res.end("Not found");
  });
  await new Promise(resolve => webServer.listen(0, "127.0.0.1", resolve));

  const options = new chrome.Options();
  if (HEADLESS) options.addArguments("--headless=new", "--no-sandbox", "--disable-dev-shm-usage");
  options.addArguments("--window-size=1365,900");
  driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build();
});

beforeEach(async () => {
  // Each Jest test uses a fresh API instance to isolate in-memory GradeBook state.
  if (apiServer.listening) await new Promise(resolve => apiServer.close(resolve));
  const fresh = createApi();
  apiServer = fresh.server;
  await new Promise(resolve => apiServer.listen(0, "127.0.0.1", resolve));
  apiBaseUrl = `http://127.0.0.1:${apiServer.address().port}`;

  // Update the test page's API base by serving a fresh document for this test.
  const fs = require("node:fs");
  const path = require("node:path");
  const html = fs.readFileSync(path.join(__dirname, "../../src/webapp/templates/index.html"), "utf8")
    .replace('http://127.0.0.1:3000', apiBaseUrl);
  webServer.removeAllListeners("request");
  webServer.on("request", (req, res) => {
    if (req.url === "/" || req.url === "/index.html") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(html);
    }
    res.writeHead(404); res.end("Not found");
  });
  page = new StudentPage(driver);
  await page.open(`http://127.0.0.1:${webServer.address().port}/`);
});

afterAll(async () => {
  if (driver) await driver.quit();
  if (webServer && webServer.listening) await new Promise(resolve => webServer.close(resolve));
  if (apiServer && apiServer.listening) await new Promise(resolve => apiServer.close(resolve));
});

describe("Lab 13 - Selenium GradeBook UI journeys", () => {
  test("UJ-01 adds a student and displays the row", async () => {
    await page.addStudent("UI Student One", 9101, [70, 80, 90]);
    const row = await page.studentRowText(9101);
    expect(row).toContain("UI Student One");
    expect(row).toContain("9101");
    expect(row).toContain("80.00");
  });

  test("UJ-02 adds a score and waits for the displayed average to update", async () => {
    await page.addStudent("UI Student Two", 9102, [80, 90]);
    expect(await page.getAverageDisplay(9102)).toBe("85.00");
    await page.addScore(9102, 100);
    await driver.wait(async () => (await page.getAverageDisplay(9102)) === "90.00", 7000);
    expect(await page.getAverageDisplay(9102)).toBe("90.00");
  });

  test("UJ-03 empty student name shows validation and does not call the API", async () => {
    const before = await page.studentCount();
    await page.addStudent("", 9103, [80]);
    expect(await page.messageText()).toMatch(/name is required/i);
    expect(await page.studentCount()).toBe(before);
    expect(await driver.findElements(require("selenium-webdriver").By.id("row-9103"))).toHaveLength(0);
  });

  test("UJ-04 blocks a seventh score after the six-score limit", async () => {
    await page.addStudent("Six Score Student", 9104, [60, 70, 80, 90, 75, 85]);
    await page.addScore(9104, 95);
    expect(await page.messageText()).toMatch(/more than 6 scores/i);
    const row = await page.studentRowText(9104);
    expect(row).toContain("60, 70, 80, 90, 75, 85");
    expect(row).not.toContain("95");
  });
});
