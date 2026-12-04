const { By, until } = require("selenium-webdriver");

class StudentPage {
  constructor(driver) {
    this.driver = driver;
  }

  async open(url) {
    await this.driver.get(url);
    await this.driver.wait(until.elementLocated(By.id("student-form")), 5000);
    await this.driver.wait(async () => {
      const rows = await this.driver.findElements(By.css("#students-body tr"));
      const message = await this.messageText();
      return rows.length > 0 || message.length > 0;
    }, 7000);
  }

  async addStudent(name, rollNo, scores = [80, 90, 70]) {
    await this.driver.findElement(By.id("name-input")).sendKeys(name);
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

  async studentRowText(rollNo) {
    const row = await this.driver.wait(until.elementLocated(By.id(`row-${rollNo}`)), 7000);
    await this.driver.wait(async () => (await row.getText()).length > 0, 7000);
    return row.getText();
  }

  async getAverageDisplay(rollNo) {
    const row = await this.driver.wait(until.elementLocated(By.id(`row-${rollNo}`)), 7000);
    const cells = await row.findElements(By.css("td"));
    return cells[3].getText();
  }

  async messageText() {
    return this.driver.findElement(By.id("message")).getText();
  }

  async studentCount() {
    return (await this.driver.findElements(By.css("#students-body tr"))).length;
  }
}

module.exports = { StudentPage };
