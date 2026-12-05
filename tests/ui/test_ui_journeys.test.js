const { Builder, By } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const { createApi } = require("../../src/gradebook/api-server");
const { createUiServer } = require("../../src/webapp/server");
const { StudentPage } = require("../../pages/student_page");

jest.setTimeout(30000);

const HEADLESS = process.env.HEADLESS !== "0";
let apiServer;
let uiServer;
let driver;
let page;

beforeAll(async () => {
  const options = new chrome.Options();
  if (process.env.CHROME_BIN) options.setChromeBinaryPath(process.env.CHROME_BIN);
  if (HEADLESS) {
    options.addArguments("--headless=new", "--no-sandbox", "--disable-dev-shm-usage");
  }
  options.addArguments("--window-size=1365,900");
  driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build();
});

beforeEach(async () => {
  const api = createApi({
    scorePostDelayMs: Number(process.env.SCORE_POST_DELAY_MS || 0)
  });

  apiServer = api.server;
  await new Promise(resolve => apiServer.listen(0, "127.0.0.1", resolve));

  const apiBaseUrl = `http://127.0.0.1:${apiServer.address().port}`;
  uiServer = createUiServer({ apiBaseUrl });
  await new Promise(resolve => uiServer.listen(0, "127.0.0.1", resolve));

  page = new StudentPage(driver);
  await page.open(`http://127.0.0.1:${uiServer.address().port}/`);
});

async function closeServer(server) {
  if (!server || !server.listening) return;

  // Stop accepting new connections, then close sockets kept open by Chrome.
  const closed = new Promise(resolve => {
    server.close(() => resolve());
  });

  if (typeof server.closeAllConnections === "function") {
    server.closeAllConnections();
  }

  await closed;
}

afterEach(async () => {
  // Leave the page before stopping its servers so no browser fetch is in flight.
  if (driver) {
    try {
      await driver.get("about:blank");
    } catch {
      // Continue cleanup even if Chrome has already lost the session.
    }
  }

  await closeServer(uiServer);
  await closeServer(apiServer);
});

afterAll(async () => {
  if (driver) {
    await driver.quit();
    driver = null;
  }
});

describe("Lab 13 - Selenium GradeBook UI journeys", () => {
  test("UJ-01 adds a student and confirms the row appears", async () => {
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
    await driver.wait(async () => {
      return (await page.getAverageDisplay(9102)) === "90.00";
    }, 10000);

    expect(await page.getAverageDisplay(9102)).toBe("90.00");
  });

  test("UJ-03 empty name shows validation and does not call the API", async () => {
    const requestCountBefore = uiServer.getApiRequestCount();

    await page.addStudent("", 9103, [80]);

    await driver.wait(async () => {
      return /name is required/i.test(await page.messageText());
    }, 5000);

    expect(await page.messageText()).toMatch(/name is required/i);
    expect(uiServer.getApiRequestCount()).toBe(requestCountBefore);
    expect(await page.studentCount()).toBe(0);
  });

  test("UJ-04 blocks a seventh score after six existing scores", async () => {
    await page.addStudent("Six Score Student", 9104, [60, 70, 80, 90, 75, 85]);
    const originalRow = await page.studentRowText(9104);

    await page.addScore(9104, 95);

    await driver.wait(async () => {
      return /more than 6 scores/i.test(await page.messageText());
    }, 5000);

    expect(await page.messageText()).toMatch(/more than 6 scores/i);
    expect(await page.studentRowText(9104)).toBe(originalRow);
  });
});
