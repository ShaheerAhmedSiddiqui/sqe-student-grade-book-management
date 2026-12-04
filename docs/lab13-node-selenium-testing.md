# Lab 13 – Selenium-Based Automated UI Testing

## Objective
Automate functional testing of the Student GradeBook browser interface with Selenium WebDriver, using the Page Object Model (POM) and explicit waits.

## Technology mapping
| Handout technology | Repository implementation |
|---|---|
| Python Selenium | Selenium WebDriver for Node.js |
| Flask UI server | Node.js built-in HTTP server |
| pytest-style UI tests | Jest test suite |
| `pages/student_page.py` | `pages/student_page.js` |
| Python WebDriverWait | Selenium JavaScript `driver.wait()` / expected conditions |
| Lab 12 REST API | Existing Node.js API in `src/gradebook/api-server.js` |

## Task 1 – Minimal front-end
Created `src/webapp/templates/index.html` with student registration, score addition, visible feedback and a student table. The page calls the existing API using `fetch()` and updates the table asynchronously without reloading the page. It is served by `src/webapp/server.js`.

## Task 2 – Page Object
Created `pages/student_page.js`. The class wraps browser navigation, student creation, score addition, row text, average display, feedback and row counts. UI tests are expressed in user actions.

## Task 3 – Explicit waits
The Page Object uses explicit state/element waits for asynchronously updated content. The production API has not been modified to inject artificial latency. The five-run fixed-sleep comparison is documented as pending measurement in `docs/selenium-notes.md`; actual local outcomes must be added after running the experiment.

## Task 4 – Critical user journeys
The UI suite covers:
1. Add a student and verify the new row.
2. Add a score and verify the displayed average changes.
3. Submit an empty name and verify visible validation with no student created.
4. Attempt a seventh score and verify the six-score limit message and unchanged row data.

## Task 5 – Headless
The Jest suite supports both headed and Chrome headless execution. Set `HEADLESS=1` for headless mode.

## Run
```bash
npm install
npm test
npm run ui:test
npm run ui:test:headless
```

A working Chrome/Chromium installation is required for Selenium execution.
