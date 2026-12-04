# Lab 13 – Selenium-Based Automated UI Testing

## Objective
Automate functional testing of the Student GradeBook interface using Selenium WebDriver and the Page Object Model.

## Technology mapping
| Handout technology | Node.js implementation |
|---|---|
| Python Selenium | Selenium WebDriver for JavaScript |
| Flask UI server | Node.js HTTP UI server |
| Python page object | `pages/student_page.js` |
| pytest-style UI tests | Jest tests in `tests/ui/` |
| WebDriverWait | Selenium JavaScript explicit waits |
| Lab 12 backend API | Existing Node.js GradeBook API |

## Task 1 – Minimal front-end
Implemented a student registration and score form, validation feedback, and a student table in `src/webapp/templates/index.html`. The page uses `fetch()` to call the Lab 12 API. `src/webapp/server.js` serves the page and proxies API calls through the same origin. The table refreshes without a page reload.

## Task 2 – Page Object
Implemented `pages/student_page.js` with methods for opening the page, adding a student, adding a score, reading a student row, reading its displayed average, and reading visible messages.

## Task 3 – Explicit waits
The page object and UI journeys wait for rendered rows and updated averages using explicit waits. An optional score endpoint delay can be enabled for the experiment. The five-run comparison of explicit waits and fixed 0.2-second sleeps must be recorded from actual local runs in `docs/selenium-notes.md`; it is not reported as completed without that evidence.

## Task 4 – Critical user journeys
The Jest/Selenium suite contains four UI journeys:
1. Add a student and verify the student row.
2. Add a score and verify the displayed average changes.
3. Submit an empty name and verify a visible error and no API request.
4. Add six scores, attempt a seventh, and verify the limit message and unchanged student row.

## Task 5 – Headless execution
Headless Chrome is enabled by default. The same four journeys can be run in headed mode by setting `HEADLESS=0`.

## Run
```bash
npm install
npm test
npm run ui:test
npm run ui:test:headed
npm run ui:test:headless
```

Google Chrome or Chromium is required for Selenium execution. Execution results are recorded separately from implementation details.
