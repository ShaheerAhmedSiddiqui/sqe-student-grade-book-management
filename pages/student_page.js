class StudentPage {
  constructor(driver) {
    this.driver = driver;
    this.by = require("selenium-webdriver").By;
    this.until = require("selenium-webdriver").until;
  }

  async open(url) {
    await this.driver.get(url);
    await this.driver.wait(this.until.elementLocated(this.by.id("student-form")), 5000);
    await this.driver.wait(async () => {
      const message = await this.driver.findElement(this.by.id("message")).getText();
      return message.length > 0 || (await this.driver.findElements(this.by.css("#students-body tr"))).length >= 0;
    }, 5000);
  }

  async addStudent(name, rollNo, scores = [80, 90, 70]) {
    await this.driver.findElement(this.by.id("name-input")).sendKeys(name);
    await this.driver.findElement(this.by.id("roll-input")).sendKeys(String(rollNo));
    await this.driver.findElement(this.by.id("scores-input")).clear();
    await this.driver.findElement(this.by.id("scores-input")).sendKeys(scores.join(", "));
    await this.driver.findElement(this.by.id("add-btn")).click();
  }

  async addScore(rollNo, score) {
    const rollInput = this.driver.findElement(this.by.id("score-roll-input"));
    await rollInput.clear();
    await rollInput.sendKeys(String(rollNo));
    const scoreInput = this.driver.findElement(this.by.id("score-value-input"));
    await scoreInput.clear();
    await scoreInput.sendKeys(String(score));
    await this.driver.findElement(this.by.id("add-score-btn")).click();
  }

  async studentRowText(rollNo) {
    const row = await this.driver.wait(
      this.until.elementLocated(this.by.id(`row-${rollNo}`)),
      7000
    );
    await this.driver.wait(async () => (await row.getText()).length > 0, 7000);
    return row.getText();
  }

  async getAverageDisplay(rollNo) {
    const row = await this.driver.wait(
      this.until.elementLocated(this.by.id(`row-${rollNo}`)),
      7000
    );
    const cells = await row.findElements(this.by.css("td"));
    return cells[3].getText();
  }

  async messageText() {
    return this.driver.findElement(this.by.id("message")).getText();
  }

  async studentCount() {
    return (await this.driver.findElements(this.by.css("#students-body tr"))).length;
  }
}

module.exports = { StudentPage };
