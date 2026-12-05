const { By, until } = require("selenium-webdriver");

class StudentPage {
  constructor(driver) {
    this.driver = driver;
  }

  async open(url) {
    await this.driver.get(url);
    await this.driver.wait(until.elementLocated(By.id("student-form")), 5000);
    await this.driver.wait(
      () => this.driver.executeScript("return window.__initialLoadDone === true"),
      7000
    );
  }

  async addStudent(name, rollNo, scores = [80, 90, 70]) {
    if (name) {
      await this.driver.findElement(By.id("name-input")).sendKeys(name);
    }

    await this.driver.findElement(By.id("roll-input")).sendKeys(String(rollNo));

    const scoresInput = this.driver.findElement(By.id("scores-input"));
    await scoresInput.clear();
    await scoresInput.sendKeys(scores.join(", "));

    await this.driver.findElement(By.id("add-btn")).click();
  }

  async addScore(rollNo, score) {
    const rollInput = this.driver.findElement(By.id("score-roll-input"));
    await rollInput.clear();
    await rollInput.sendKeys(String(rollNo));

    const scoreInput = this.driver.findElement(By.id("score-value-input"));
    await scoreInput.clear();
    await scoreInput.sendKeys(String(score));

    await this.driver.findElement(By.id("add-score-btn")).click();
  }

  // Read text directly from the current DOM instead of keeping a WebElement.
  // The UI replaces all table rows after each successful API request.
  async studentRowText(rollNo) {
    const rowId = `row-${Number(rollNo)}`;

    return this.driver.wait(async () => {
      return this.driver.executeScript(
        "const row = document.getElementById(arguments[0]); return row ? row.innerText.trim() : null;",
        rowId
      );
    }, 7000, `Student row ${rowId} was not displayed`);
  }

  // Query the live DOM on every poll. This avoids StaleElementReferenceError
  // when loadStudents() replaces tbody contents during an asynchronous update.
  async getAverageDisplay(rollNo) {
    const selector = `#row-${Number(rollNo)} td:nth-child(4)`;

    return this.driver.wait(async () => {
      return this.driver.executeScript(
        "const cell = document.querySelector(arguments[0]); return cell ? cell.textContent.trim() : null;",
        selector
      );
    }, 7000, `Average for roll number ${rollNo} was not displayed`);
  }

  async messageText() {
    return this.driver.findElement(By.id("message")).getText();
  }

  async studentCount() {
    return this.driver.executeScript(
      "return document.querySelectorAll('#students-body tr').length;"
    );
  }
}

module.exports = { StudentPage };
