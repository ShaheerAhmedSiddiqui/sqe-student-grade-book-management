const { Builder, By } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const { createApi } = require("../src/gradebook/api-server");
const { createUiServer } = require("../src/webapp/server");
const { StudentPage } = require("../pages/student_page");

const DELAY_MS = 1000;
const FIXED_SLEEP_MS = 200;
const RUNS = 5;

async function startServers() {
  const { server: apiServer } = createApi({ scorePostDelayMs: DELAY_MS });
  await new Promise(resolve => apiServer.listen(0, "127.0.0.1", resolve));
  const apiBaseUrl = `http://127.0.0.1:${apiServer.address().port}`;
  const uiServer = createUiServer({ apiBaseUrl });
  await new Promise(resolve => uiServer.listen(0, "127.0.0.1", resolve));
  return { apiServer, uiServer, url: `http://127.0.0.1:${uiServer.address().port}/` };
}

async function closeServer(server) {
  if (server && server.listening) await new Promise(resolve => server.close(resolve));
}

async function main() {
  const options = new chrome.Options();
  const binary = process.env.CHROME_BIN || (process.platform === "linux" ? "/usr/bin/chromium" : null);
  if (binary) options.setChromeBinaryPath(binary);
  options.addArguments("--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--window-size=1365,900");
  const driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build();
  const results = [];

  try {
    for (let run = 1; run <= RUNS; run++) {
      const servers = await startServers();
      const page = new StudentPage(driver);
      try {
        await page.open(servers.url);

        const explicitRoll = 9600 + run * 2;
        await page.addStudent(`Explicit Wait ${run}`, explicitRoll, [80, 90]);
        await page.studentRowText(explicitRoll);
        await page.addScore(explicitRoll, 100);
        await driver.wait(async () => (await page.getAverageDisplay(explicitRoll)) === "90.00", 7000);
        const explicitResult = await page.getAverageDisplay(explicitRoll) === "90.00";

        const sleepRoll = explicitRoll + 1;
        await page.addStudent(`Fixed Sleep ${run}`, sleepRoll, [80, 90]);
        await page.studentRowText(sleepRoll);
        await page.addScore(sleepRoll, 100);
        await new Promise(resolve => setTimeout(resolve, FIXED_SLEEP_MS));
        const row = await driver.findElement(By.id(`row-${sleepRoll}`));
        const cells = await row.findElements(By.css("td"));
        const valueAfterSleep = await cells[3].getText();
        const fixedSleepResult = valueAfterSleep === "90.00";

        // Let the delayed request finish before closing the API server.
        await driver.wait(async () => (await page.getAverageDisplay(sleepRoll)) === "90.00", 7000);
        results.push({
          run,
          explicitWait: explicitResult ? "PASS" : "FAIL",
          fixed200msSleep: fixedSleepResult ? "PASS" : "FAIL",
          fixedSleepAverageAfter200ms: valueAfterSleep
        });
      } finally {
        await closeServer(servers.uiServer);
        await closeServer(servers.apiServer);
      }
    }
    console.log(JSON.stringify({ delayMs: DELAY_MS, fixedSleepMs: FIXED_SLEEP_MS, results }, null, 2));
  } finally {
    await driver.quit();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
