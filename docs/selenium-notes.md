# Lab 13 – Selenium UI Testing Notes (Node.js adaptation)

## Stack adaptation
The handout demonstrates Python Selenium and Flask. This repository is a Node.js project, so the same exercise is implemented with Selenium WebDriver for JavaScript, a minimal Node HTTP server for the browser page, and Jest for the UI regression suite. The existing Lab 12 API remains the system under test.

## Front-end and API integration
- UI page: `src/webapp/templates/index.html`
- UI server: `src/webapp/server.js` (port 3001 by default)
- GradeBook API: `src/gradebook/api-server.js` (port 3000 by default)
- API calls: `GET /students`, `POST /students`, and `POST /students/:rollNo/scores`
- The interface adds and displays students without a full page reload. It validates required name, positive roll number, and 1–6 initial scores before sending a request.

## Page Object Model
`pages/student_page.js` encapsulates browser locators and business actions. It provides `open()`, `addStudent()`, `addScore()`, `studentRowText()`, `getAverageDisplay()`, `messageText()`, and `studentCount()`. The tests call these methods rather than duplicating low-level Selenium interactions.

## Explicit waits vs fixed sleeps
The Page Object and UI journeys use Selenium's explicit wait API (`driver.wait` with element/condition checks) for asynchronously-rendered rows and updated averages. No production API delay was added: the project API is kept unchanged so that the Lab 12 API contract and prior tests remain stable.

### Required five-run timing experiment
The handout asks for a deliberate one-second delay on score POST and five repeated comparisons of explicit waits against a 0.2-second fixed sleep. This is a timing experiment and must be recorded from actual local browser runs. It has not been represented as executed in this repository snapshot. Use a temporary test-only delay (do not commit it to the production API), run the controlled experiment five times, and enter the observed outcomes below.

| Run | Explicit wait result | Fixed 0.2 s sleep result | Observation |
|---|---|---|---|
| 1 | Not yet measured | Not yet measured | Record local execution |
| 2 | Not yet measured | Not yet measured | Record local execution |
| 3 | Not yet measured | Not yet measured | Record local execution |
| 4 | Not yet measured | Not yet measured | Record local execution |
| 5 | Not yet measured | Not yet measured | Record local execution |

Expected interpretation: explicit waits wait for the application state and should remain reliable when the response takes longer; a fixed 0.2-second sleep can finish before the delayed response and therefore can fail intermittently. Replace the table with actual pass/fail observations before claiming the experiment is complete.

## Critical UI journeys
| ID | Journey | Expected result |
|---|---|---|
| UJ-01 | Add a student | The new student row appears with name, roll number, scores, average and grade |
| UJ-02 | Add a score | The row average updates after the asynchronous API response |
| UJ-03 | Submit an empty name | A visible validation message appears and no student row is created (the UI prevents the API request) |
| UJ-04 | Submit a seventh score | The API rejects the score and the UI displays the six-score limit message; the row remains unchanged |

## Headless execution
The test suite supports Chrome headless mode via `HEADLESS=1`. Use the same four journeys in headed and headless runs.

## Commands
```bash
npm install
npm test
npm run ui:test
npm run ui:test:headless
```

The test suite requires Google Chrome or Chromium. Selenium Manager resolves the matching driver when the browser is available.
