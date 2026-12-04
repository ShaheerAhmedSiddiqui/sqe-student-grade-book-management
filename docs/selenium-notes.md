# Lab 13 – Selenium UI Testing Notes (Node.js adaptation)

## Technology adaptation
The handout uses Python Selenium and Flask. This repository implements the same browser-testing outcomes with Selenium WebDriver for JavaScript, a minimal Node.js HTTP web server, and Jest. The existing Lab 12 API remains in place.

## Front-end and API integration
- Browser page: `src/webapp/templates/index.html`
- UI server: `src/webapp/server.js` (port 3001 by default)
- GradeBook API: `src/gradebook/api-server.js` (port 3000 by default)
- API calls: `GET /students`, `POST /students`, and `POST /students/:rollNo/scores`
- The UI server proxies API requests on the same origin, avoiding browser CORS errors.
- The interface adds students and refreshes the table without reloading the page.

## Page Object Model
`pages/student_page.js` encapsulates browser navigation, form actions, row lookups, average display, feedback and student count. Test cases use business-level actions rather than repeating Selenium locators.

## Explicit waits vs fixed sleeps
UI synchronization uses Selenium explicit waits (`driver.wait` and expected conditions) rather than arbitrary delays. The API supports an optional `scorePostDelayMs` setting, used only to inject delay when requested; it defaults to zero and does not change normal API behaviour.

To conduct the required timing exercise, run the UI suite with `SCORE_POST_DELAY_MS=1000` and compare an explicit-wait assertion against a deliberately weak fixed 0.2-second wait. Repeat the comparison five times. Do not substitute expected behaviour for observed results.

| Run | Explicit wait result | Fixed 0.2 s sleep result | Observation |
|---|---|---|---|
| 1 | Not measured | Not measured | Record the real local run |
| 2 | Not measured | Not measured | Record the real local run |
| 3 | Not measured | Not measured | Record the real local run |
| 4 | Not measured | Not measured | Record the real local run |
| 5 | Not measured | Not measured | Record the real local run |

Expected interpretation: an explicit wait should tolerate the artificial response delay because it waits for the updated UI state. A 0.2-second fixed sleep may finish before the one-second response and fail. The table remains unfilled until the five actual runs are performed.

## Critical user journeys
| ID | Journey | Expected result |
|---|---|---|
| UJ-01 | Add a student | The row appears with name, roll number, scores and calculated average |
| UJ-02 | Add a score | The displayed average changes after the API response |
| UJ-03 | Submit an empty name | A visible validation error appears and the UI makes no API request |
| UJ-04 | Add a seventh score | A visible six-score limit message appears and the displayed row stays unchanged |

## Headless execution
Chrome headless is enabled by default for repeatable test runs. Set `HEADLESS=0` to run with a visible browser window.

## Commands
```bash
npm install
npm test
npm run ui:test
npm run ui:test:headed
npm run ui:test:headless
```

A local Chrome/Chromium installation is required. Selenium Manager resolves the matching driver when possible.
